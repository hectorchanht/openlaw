/* OpenLaw card core — validates cards.js and renders situation cards.
 * Rules (test.js fails if any breaks):
 *  - Jurisdiction is a truth label: every card names its place (hk / ab), shown on the card.
 *  - Every source is https on an official or public-legal-information host (OFFICIAL_HOSTS).
 *  - Every card has EN + 繁中 for every field, and a `checked` date inside its situation's review window
 *    (`reviewDays`, default and max 365; tenancy + employment 180).
 *  - Section numbers in the provisions layer only where the newest review read them; EN and 繁中 cite the same ones.
 *  - A card that breaks a rule is not shown (and the tests go red), never shown half-checked.
 *  - Every card says "education, not legal advice".
 *  - Every card carries its public review log (`reviews`): when, by whom, against which of its own
 *    sources, what was checked and what was NOT verified. Its newest review date IS `checked` —
 *    a `checked` date with no review behind it is refused.
 *  - URL is state: ?place=hk|ab filters, ?lang=zh picks the language, #<card-id> opens a card.
 * Plain script, no build, no dependencies. Exposes window.OpenLaw and module.exports.
 */
(function (root) {
  'use strict';

  var PLACES = {
    hk: { en: 'Hong Kong', zh: '香港', cls: 'pl-hk' },
    ab: { en: 'Alberta, Canada', zh: '加拿大 Alberta', cls: 'pl-ab' }
  };

  // Hosts a source may live on. Subdomains count too.
  // justice.gc.ca = Government of Canada (Charter, Criminal Code); legalaid.ab.ca = Legal Aid Alberta (added step 4, DECISIONS.md D5).
  var OFFICIAL_HOSTS = ['gov.hk', 'judiciary.hk', 'clic.org.hk', 'hklii.hk',
    'alberta.ca', 'albertacourts.ca', 'canlii.org', 'cplea.ca', 'justice.gc.ca', 'legalaid.ab.ca'];

  // Bridges (`related`): links to another card on this page (#id) or to a sibling Dawn product.
  // Never a source — sources stay official; a bridge says "this connects to", not "this proves".
  var BRIDGE_HOSTS = ['dawnstudio.app'];

  var REVIEW_DAYS = 365; // default and longest review window; a card older than its window is overdue
  var MIN_REVIEW_DAYS = 30;

  // Review window for a situation: fast-moving areas (tenancy, employment) set a shorter `reviewDays`
  // in cards.js (decision 2026-12-07, DECISIONS.md D3). Never longer than REVIEW_DAYS.
  function reviewDays(situation) {
    return situation && situation.reviewDays !== undefined ? situation.reviewDays : REVIEW_DAYS;
  }
  // Decision 2026-12-08 (DECISIONS.md D8): the date a card's review window closes = checked + reviewDays.
  // One owner: computed from cards.js, never stored. Shown on the card, published as review-due.json.
  function reviewDue(card, situations) {
    if (!card || !validDate(card.checked)) return null;
    var sit = (situations || []).filter(function (s) { return s && s.id === card.situation; })[0];
    return new Date(Date.parse(card.checked + 'T00:00:00Z') + reviewDays(sit) * 86400000).toISOString().slice(0, 10);
  }
  // Cards whose window closes within `days` (default 30) of `now`, soonest first — the re-check lead time.
  function dueSoon(data, now, days) {
    var lead = days === undefined ? 30 : days, t = (now || new Date()).getTime();
    return ((data && data.cards) || []).map(function (c) { return { id: c.id, due: reviewDue(c, data.situations) }; })
      .filter(function (x) { return x.due && (Date.parse(x.due + 'T00:00:00Z') - t) / 86400000 <= lead; })
      .sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : (a.id < b.id ? -1 : 1); });
  }
  function situationProblems(s) {
    var p = [];
    if (!s || !/^[a-z]+$/.test(s.id || '')) p.push('situation id must be lowercase letters');
    if (s && s.reviewDays !== undefined && !(s.reviewDays === Math.floor(s.reviewDays) && s.reviewDays >= MIN_REVIEW_DAYS && s.reviewDays <= REVIEW_DAYS))
      p.push('situation ' + (s && s.id) + ': reviewDays must be a whole number from ' + MIN_REVIEW_DAYS + ' to ' + REVIEW_DAYS);
    return p;
  }

  // Section numbers cited in the "actual provisions" layer (EN "s. 46(2)", 繁中 "第 46(2) 條" / "第 55(2)、56 條").
  // Plural "ss. 99 and 100" / "ss. 21, 22(1) & 23" counts every number in the list, so a plural cite
  // cannot slip a section past the D2 rule.
  function sectionsEn(text) {
    var N = '\\d+[A-Z]?(?:\\(\\d+\\))?', out = [], m;
    var re = new RegExp('\\b(ss?)\\.\\s*(' + N + '(?:\\s*(?:,|and|&|–|-)\\s*' + N + ')*)', 'g');
    while ((m = re.exec(text))) {
      if (m[1] === 's') { out.push(new RegExp('^' + N).exec(m[2])[0]); re.lastIndex = m.index + 2; continue; }
      m[2].split(/\s*(?:,|and|&|–|-)\s*/).forEach(function (x) { if (x) out.push(x); });
    }
    return out;
  }
  function sectionsZh(text) {
    var out = [], re = /第\s*([0-9A-Z()、\s]+?)\s*條/g, m;
    while ((m = re.exec(text))) m[1].split('、').forEach(function (x) { x = x.trim(); if (x) out.push(x); });
    return out;
  }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }).sort(); }

  // Decision 2026-12-07 (DECISIONS.md D2): a section number is shown only where the newest review read it
  // in the official text (named in that review's `what` or `fixed`); otherwise cite the Part / ordinance.
  function sectionProblems(card) {
    var p = [];
    if (!card.en || !card.zh || !Array.isArray(card.en.advanced) || !Array.isArray(card.zh.advanced) || !Array.isArray(card.reviews)) return p;
    var en = uniq(sectionsEn(card.en.advanced.join(' '))), zh = uniq(sectionsZh(card.zh.advanced.join(' ')));
    if (en.join('|') !== zh.join('|')) p.push('advanced: EN and 繁中 cite different sections (' + en.join(', ') + ' vs ' + zh.join(', ') + ')');
    var newest = card.reviews.slice().sort(function (a, b) { return a && b && a.date < b.date ? 1 : -1; })[0];
    var read = newest ? sectionsEn([(newest.what || {}).en, (newest.fixed || {}).en].join(' ')) : [];
    en.forEach(function (x) { if (read.indexOf(x) < 0) p.push('advanced cites s. ' + x + ' but the newest review did not read it — cite the Part or ordinance instead'); });
    // D9 (2026-12-08): a card that cites no section number must say so in its newest review's gaps (EN + 繁中) —
    // ordinance-level citing is allowed, silence about it is not.
    if (!en.length && newest && newest.gaps && !(/section/i.test(newest.gaps.en || '') && /not read/i.test(newest.gaps.en || '') && /條號/.test(newest.gaps.zh || '') && /未/.test(newest.gaps.zh || '')))
      p.push('advanced cites no section number, so the newest review gaps must say the section numbers were not read (EN "section … not read", 繁中 "條號 … 未")');
    return p;
  }

  var TEXT_FIELDS = ['oneLine', 'mistake'];
  var LIST_FIELDS = ['law', 'options', 'advanced'];

  var UI = {
    en: { all: 'All places', law: 'What the law says', options: 'What you can do', mistake: 'What people get wrong',
      advanced: 'The actual provisions', sources: 'Check it yourself', checked: 'Checked against official sources',
      notAdvice: 'Education, not legal advice. For your own case — especially if a deadline, money or your home is at stake — speak to a lawyer or the bodies listed above.',
      link: 'Link to this card', filter: 'Show cards for', none: 'No cards for this place yet.',
      howChecked: 'How this was checked', reviewN: function (n) { return n === 1 ? '1 review' : n + ' reviews'; },
      by: 'Checked by', against: 'Against', what: 'What was checked', fixed: 'Corrected in this check', gaps: 'Not verified',
      logNone: 'No reviews yet.', colon: ': ', related: 'Related', next: 'Next check due by' },
    zh: { all: '所有地方', law: '法律點講', options: '你可以點做', mistake: '人哋通常錯喺邊',
      advanced: '真正條文', sources: '自己核實', checked: '已對照官方來源核實',
      notAdvice: '係教育，唔係法律意見。你自己嘅個案 — 尤其涉及限期、金錢或者住屋 — 請搵律師或者上面列出嘅機構。',
      link: '連結到呢張卡', filter: '顯示邊度嘅卡', none: '呢個地方暫時未有卡。',
      howChecked: '點樣核實', reviewN: function (n) { return n + ' 次覆核'; },
      by: '核實者', against: '對照', what: '核實咗咩', fixed: '今次更正咗', gaps: '未核實',
      logNone: '暫時未有覆核紀錄。', colon: '：', related: '相關', next: '下次核實限期' }
  };

  function host(u) {
    if (typeof u !== 'string') return null;
    var m = /^https:\/\/([a-z0-9.-]+)(?:[/?#]|$)/i.exec(u);
    return m ? m[1].toLowerCase().replace(/^www\./, '') : null;
  }

  function isOfficialSource(u) {
    var h = host(u);
    if (!h) return false;
    for (var i = 0; i < OFFICIAL_HOSTS.length; i++) {
      var o = OFFICIAL_HOSTS[i];
      if (h === o || h.slice(-(o.length + 1)) === '.' + o) return true;
    }
    return false;
  }

  function validDate(s) {
    return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s + 'T00:00:00Z'));
  }

  function nonEmpty(s) { return typeof s === 'string' && s.trim().length > 0; }

  // Problems with one card; empty list = card may be shown. `now` is a Date (tests pass one).
  function cardProblems(card, situations, now) {
    var p = [];
    if (!card || typeof card !== 'object') return ['not an object'];
    if (!/^[a-z]+-[a-z0-9-]+$/.test(card.id || '')) p.push('id must look like place-topic');
    if (!PLACES.hasOwnProperty(card.place)) p.push('place must be hk or ab');
    else if (card.id && card.id.indexOf(card.place + '-') !== 0) p.push('id must start with its place');
    var sit = situations && situations.filter(function (s) { return s && s.id === card.situation; })[0];
    if (situations && !sit) p.push('unknown situation');
    else if (sit) situationProblems(sit).forEach(function (x) { p.push(x); });
    var days = reviewDays(sit);
    if (!validDate(card.checked)) p.push('checked must be YYYY-MM-DD');
    else {
      var age = ((now || new Date()) - Date.parse(card.checked + 'T00:00:00Z')) / 86400000;
      if (age < -1) p.push('checked date is in the future');
      if (age > days) p.push('review overdue: checked ' + card.checked + ' (window ' + days + ' days)');
    }
    ['en', 'zh'].forEach(function (l) {
      var t = card[l];
      if (!t || typeof t !== 'object') { p.push(l + ' text missing'); return; }
      TEXT_FIELDS.forEach(function (f) { if (!nonEmpty(t[f])) p.push(l + '.' + f + ' missing'); });
      LIST_FIELDS.forEach(function (f) {
        if (!Array.isArray(t[f]) || !t[f].length || !t[f].every(nonEmpty)) p.push(l + '.' + f + ' must be a non-empty list');
      });
    });
    if (!Array.isArray(card.sources) || !card.sources.length) p.push('needs at least one source');
    else card.sources.forEach(function (s, i) {
      if (!s || !isOfficialSource(s.url)) p.push('source ' + i + ' is not an official https source');
      if (!s || !nonEmpty(s.en) || !nonEmpty(s.zh)) p.push('source ' + i + ' needs en + zh label');
    });
    reviewProblems(card).forEach(function (x) { p.push(x); });
    relatedProblems(card).forEach(function (x) { p.push(x); });
    sectionProblems(card).forEach(function (x) { p.push(x); });
    return p;
  }

  function isBridge(href) {
    if (typeof href !== 'string') return false;
    if (/^#[a-z]+-[a-z0-9-]+$/.test(href)) return true;
    var h = host(href);
    return !!h && BRIDGE_HOSTS.some(function (o) { return h === o || h.slice(-(o.length + 1)) === '.' + o; });
  }
  // `related` is optional; when present every entry needs an allowed href and EN + 繁中 text.
  function relatedProblems(card) {
    if (card.related === undefined) return [];
    if (!Array.isArray(card.related) || !card.related.length) return ['related, if present, must be a non-empty list'];
    var p = [];
    card.related.forEach(function (r, i) {
      if (!r || !isBridge(r.href)) p.push('related ' + i + ' must link to #<card-id> or https on ' + BRIDGE_HOSTS.join(', '));
      if (!r || !nonEmpty(r.en) || !nonEmpty(r.zh)) p.push('related ' + i + ' needs en + zh text');
    });
    return p;
  }

  function bothLangs(o) { return o && typeof o === 'object' && nonEmpty(o.en) && nonEmpty(o.zh); }

  // The review log: the trust record behind `checked`.
  function reviewProblems(card) {
    var p = [], urls = (Array.isArray(card.sources) ? card.sources : []).map(function (s) { return s && s.url; });
    if (!Array.isArray(card.reviews) || !card.reviews.length) return ['needs a review log (reviews)'];
    var newest = '';
    card.reviews.forEach(function (r, i) {
      var n = 'review ' + i + ' ';
      if (!r || typeof r !== 'object') { p.push(n + 'not an object'); return; }
      if (!validDate(r.date)) p.push(n + 'date must be YYYY-MM-DD');
      else if (r.date > newest) newest = r.date;
      if (!bothLangs(r.by)) p.push(n + 'needs who checked (by, en + zh)');
      if (!bothLangs(r.what)) p.push(n + 'needs what was checked (en + zh)');
      if (!bothLangs(r.gaps)) p.push(n + 'must say what was NOT verified (gaps, en + zh) — "nothing open" is an answer, silence is not');
      if (r.fixed !== undefined && !bothLangs(r.fixed)) p.push(n + 'fixed, if present, needs en + zh');
      if (!Array.isArray(r.against) || !r.against.length) p.push(n + 'needs the sources it was checked against');
      else r.against.forEach(function (u) { if (urls.indexOf(u) < 0) p.push(n + 'checked against a source not on the card: ' + u); });
    });
    if (newest && validDate(card.checked) && newest !== card.checked) p.push('checked (' + card.checked + ') must equal the newest review date (' + newest + ')');
    return p;
  }

  // Keep only cards that pass every rule.
  function prepare(data, now) {
    var sit = (data && data.situations) || [];
    var seen = {};
    var cards = ((data && data.cards) || []).filter(function (c) {
      if (cardProblems(c, sit, now).length) return false;
      if (seen[c.id]) return false;
      seen[c.id] = true;
      return true;
    });
    return { situations: sit, cards: cards, updated: data && data.updated };
  }

  // ---- URL state ------------------------------------------------------------
  function decode(x) { try { return decodeURIComponent(x); } catch (e) { return x; } }
  function readState(search, hash) {
    var q = {};
    String(search || '').replace(/^\?/, '').split('&').forEach(function (kv) {
      if (!kv) return;
      var i = kv.indexOf('=');
      // A malformed escape (?utm=%) must not throw: the page script calls this at top level.
      var k = decode(i < 0 ? kv : kv.slice(0, i));
      q[k] = decode(i < 0 ? '' : kv.slice(i + 1));
    });
    return {
      place: PLACES.hasOwnProperty(q.place) ? q.place : 'all',
      lang: q.lang === 'zh' ? 'zh' : (q.lang === 'en' ? 'en' : null),
      card: /^#[a-z]+-[a-z0-9-]+$/.test(hash || '') ? hash.slice(1) : null
    };
  }

  function writeSearch(state) {
    var parts = [];
    if (state.place && state.place !== 'all') parts.push('place=' + state.place);
    if (state.lang === 'zh') parts.push('lang=zh');
    return parts.length ? '?' + parts.join('&') : '';
  }

  // ---- render (pure: returns HTML strings) ------------------------------------
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function list(items) {
    return '<ul>' + items.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
  }

  function renderCard(card, lang, open, situations) {
    var t = card[lang], u = UI[lang], pl = PLACES[card.place];
    return '<article class="law-card" id="' + esc(card.id) + '" data-place="' + esc(card.place) + '">' +
      '<div class="law-top"><span class="place ' + pl.cls + '" data-place-label="' + esc(card.place) + '">' + esc(pl[lang]) + '</span>' +
      '<a class="permalink" href="#' + esc(card.id) + '" aria-label="' + esc(u.link) + '">#</a></div>' +
      '<p class="one-line">' + esc(t.oneLine) + '</p>' +
      '<h4>' + esc(u.law) + '</h4>' + list(t.law) +
      '<h4>' + esc(u.options) + '</h4>' + list(t.options) +
      '<h4>' + esc(u.mistake) + '</h4><p class="mistake">' + esc(t.mistake) + '</p>' +
      '<details' + (open ? ' open' : '') + '><summary>' + esc(u.advanced) + '</summary>' + list(t.advanced) + '</details>' +
      '<h4>' + esc(u.sources) + '</h4><ul class="sources">' + card.sources.map(function (s) {
        return '<li><a href="' + esc(s.url) + '" rel="noopener" target="_blank">' + esc(s[lang]) + '</a></li>';
      }).join('') + '</ul>' +
      renderRelated(card, lang) +
      renderReviews(card, lang) +
      '<p class="checked">' + esc(u.checked) + ' · <time datetime="' + esc(card.checked) + '">' + esc(card.checked) + '</time>' +
      (situations && reviewDue(card, situations) ? '<span class="next-check"> · ' + esc(u.next) + ' <time datetime="' + esc(reviewDue(card, situations)) + '" data-next-check="' + esc(reviewDue(card, situations)) + '">' + esc(reviewDue(card, situations)) + '</time></span>' : '') + '</p>' +
      '<p class="not-advice">' + esc(u.notAdvice) + '</p>' +
      '</article>';
  }

  function renderRelated(card, lang) {
    if (!card.related) return '';
    return '<h4>' + esc(UI[lang].related) + '</h4><ul class="sources related">' + card.related.map(function (r) {
      var ext = r.href.charAt(0) !== '#';
      return '<li><a href="' + esc(r.href) + '"' + (ext ? ' rel="noopener"' : '') + ' data-related="' + esc(r.href) + '">' + esc(r[lang]) + '</a></li>';
    }).join('') + '</ul>';
  }

  function sortedReviews(card) {
    return card.reviews.slice().sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
  }

  function sourceLabel(card, url, lang) {
    for (var i = 0; i < card.sources.length; i++) if (card.sources[i].url === url) return card.sources[i][lang];
    return url;
  }

  function renderReviews(card, lang) {
    var u = UI[lang], rs = sortedReviews(card);
    return '<details class="review-log"><summary>' + esc(u.howChecked) + ' · ' + esc(u.reviewN(rs.length)) + '</summary><ol class="reviews">' +
      rs.map(function (r) {
        return '<li class="review" data-review-date="' + esc(r.date) + '"><p class="review-head"><time datetime="' + esc(r.date) + '">' + esc(r.date) + '</time> · ' +
          esc(u.by) + esc(u.colon) + esc(r.by[lang]) + '</p>' +
          '<dl><dt>' + esc(u.what) + '</dt><dd>' + esc(r.what[lang]) + '</dd>' +
          (r.fixed ? '<dt>' + esc(u.fixed) + '</dt><dd>' + esc(r.fixed[lang]) + '</dd>' : '') +
          '<dt>' + esc(u.gaps) + '</dt><dd class="gaps">' + esc(r.gaps[lang]) + '</dd>' +
          '<dt>' + esc(u.against) + '</dt><dd><ul>' + r.against.map(function (x) {
            return '<li><a href="' + esc(x) + '" rel="noopener" target="_blank">' + esc(sourceLabel(card, x, lang)) + '</a></li>';
          }).join('') + '</ul></dd></dl></li>';
      }).join('') + '</ol></details>';
  }

  // The whole review log, newest first, one row per review — the Space's public trust record.
  function renderReviewLog(prepared, lang) {
    var u = UI[lang], rows = [];
    prepared.cards.forEach(function (c) {
      var sit = prepared.situations.filter(function (s) { return s.id === c.situation; })[0];
      c.reviews.forEach(function (r) { rows.push({ c: c, r: r, sit: sit }); });
    });
    rows.sort(function (a, b) { return a.r.date < b.r.date ? 1 : a.r.date > b.r.date ? -1 : (a.c.id < b.c.id ? -1 : 1); });
    if (!rows.length) return '<p class="none">' + esc(u.logNone) + '</p>';
    return '<ol class="review-log-all">' + rows.map(function (x) {
      return '<li data-log-card="' + esc(x.c.id) + '"><time datetime="' + esc(x.r.date) + '">' + esc(x.r.date) + '</time> ' +
        '<span class="place ' + PLACES[x.c.place].cls + '">' + esc(PLACES[x.c.place][lang]) + '</span> ' +
        '<a href="#' + esc(x.c.id) + '">' + esc(x.sit ? x.sit[lang] : x.c.id) + '</a>' +
        '<span class="log-by">' + esc(u.by) + esc(u.colon) + esc(x.r.by[lang]) + '</span>' +
        '<span class="log-by log-gaps">' + esc(u.gaps) + esc(u.colon) + esc(x.r.gaps[lang]) + '</span></li>';
    }).join('') + '</ol>';
  }

  function renderFilter(state, lang) {
    var u = UI[lang];
    var opts = [['all', u.all]].concat(Object.keys(PLACES).map(function (k) { return [k, PLACES[k][lang]]; }));
    return '<div class="place-filter" role="group" aria-label="' + esc(u.filter) + '">' + opts.map(function (o) {
      return '<a href="' + writeSearch({ place: o[0], lang: lang }) + '#situations" data-place-filter="' + o[0] + '" aria-pressed="' + (state.place === o[0]) + '">' + esc(o[1]) + '</a>';
    }).join('') + '</div>';
  }

  function renderSituations(prepared, state, lang) {
    var out = '';
    prepared.situations.forEach(function (s) {
      var cards = prepared.cards.filter(function (c) {
        return c.situation === s.id && (state.place === 'all' || c.place === state.place);
      });
      if (!cards.length) return;
      out += '<div class="situation" data-situation="' + esc(s.id) + '"><h3>' + esc(s[lang]) + '</h3><div class="pair">' +
        cards.map(function (c) { return renderCard(c, lang, state.card === c.id, prepared.situations); }).join('') + '</div></div>';
    });
    return out || '<p class="none">' + esc(UI[lang].none) + '</p>';
  }

  var API = {
    PLACES: PLACES, OFFICIAL_HOSTS: OFFICIAL_HOSTS, REVIEW_DAYS: REVIEW_DAYS, UI: UI, reviewDays: reviewDays, reviewDue: reviewDue, dueSoon: dueSoon,
    situationProblems: situationProblems, sectionProblems: sectionProblems, sectionsEn: sectionsEn, sectionsZh: sectionsZh,
    isOfficialSource: isOfficialSource, isBridge: isBridge, relatedProblems: relatedProblems, BRIDGE_HOSTS: BRIDGE_HOSTS, validDate: validDate, cardProblems: cardProblems, reviewProblems: reviewProblems, prepare: prepare,
    readState: readState, writeSearch: writeSearch, renderCard: renderCard, renderFilter: renderFilter,
    renderSituations: renderSituations, renderReviews: renderReviews, renderReviewLog: renderReviewLog, esc: esc
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.OpenLaw = API;
})(typeof window !== 'undefined' ? window : this);
