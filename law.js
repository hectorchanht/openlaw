/* OpenLaw card core — validates cards.js and renders situation cards.
 * Rules (test.js fails if any breaks):
 *  - Jurisdiction is a truth label: every card names its place (hk / ab), shown on the card.
 *  - Every source is https on an official or public-legal-information host (OFFICIAL_HOSTS).
 *  - Every card has EN + 繁中 for every field, and a `checked` date inside the review window.
 *  - A card that breaks a rule is not shown (and the tests go red), never shown half-checked.
 *  - Every card says "education, not legal advice".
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
  var OFFICIAL_HOSTS = ['gov.hk', 'judiciary.hk', 'clic.org.hk', 'hklii.hk',
    'alberta.ca', 'albertacourts.ca', 'canlii.org', 'cplea.ca'];

  var REVIEW_DAYS = 365; // a card older than this is overdue for re-checking

  var TEXT_FIELDS = ['oneLine', 'mistake'];
  var LIST_FIELDS = ['law', 'options', 'advanced'];

  var UI = {
    en: { all: 'All places', law: 'What the law says', options: 'What you can do', mistake: 'What people get wrong',
      advanced: 'The actual provisions', sources: 'Check it yourself', checked: 'Checked against official sources',
      notAdvice: 'Education, not legal advice. For your own case — especially if a deadline, money or your home is at stake — speak to a lawyer or the bodies listed above.',
      link: 'Link to this card', filter: 'Show cards for', none: 'No cards for this place yet.' },
    zh: { all: '所有地方', law: '法律點講', options: '你可以點做', mistake: '人哋通常錯喺邊',
      advanced: '真正條文', sources: '自己核實', checked: '已對照官方來源核實',
      notAdvice: '係教育，唔係法律意見。你自己嘅個案 — 尤其涉及限期、金錢或者住屋 — 請搵律師或者上面列出嘅機構。',
      link: '連結到呢張卡', filter: '顯示邊度嘅卡', none: '呢個地方暫時未有卡。' }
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
    if (situations && !situations.some(function (s) { return s.id === card.situation; })) p.push('unknown situation');
    if (!validDate(card.checked)) p.push('checked must be YYYY-MM-DD');
    else {
      var age = ((now || new Date()) - Date.parse(card.checked + 'T00:00:00Z')) / 86400000;
      if (age < -1) p.push('checked date is in the future');
      if (age > REVIEW_DAYS) p.push('review overdue: checked ' + card.checked);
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
  function readState(search, hash) {
    var q = {};
    String(search || '').replace(/^\?/, '').split('&').forEach(function (kv) {
      if (!kv) return;
      var i = kv.indexOf('=');
      var k = decodeURIComponent(i < 0 ? kv : kv.slice(0, i));
      q[k] = decodeURIComponent(i < 0 ? '' : kv.slice(i + 1));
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

  function renderCard(card, lang, open) {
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
      '<p class="checked">' + esc(u.checked) + ' · <time datetime="' + esc(card.checked) + '">' + esc(card.checked) + '</time></p>' +
      '<p class="not-advice">' + esc(u.notAdvice) + '</p>' +
      '</article>';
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
        cards.map(function (c) { return renderCard(c, lang, state.card === c.id); }).join('') + '</div></div>';
    });
    return out || '<p class="none">' + esc(UI[lang].none) + '</p>';
  }

  var API = {
    PLACES: PLACES, OFFICIAL_HOSTS: OFFICIAL_HOSTS, REVIEW_DAYS: REVIEW_DAYS, UI: UI,
    isOfficialSource: isOfficialSource, validDate: validDate, cardProblems: cardProblems, prepare: prepare,
    readState: readState, writeSearch: writeSearch, renderCard: renderCard, renderFilter: renderFilter,
    renderSituations: renderSituations, esc: esc
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  else root.OpenLaw = API;
})(typeof window !== 'undefined' ? window : this);
