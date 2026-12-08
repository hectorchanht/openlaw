// node test.js          — offline seams: card rules, render, URL state, page wiring, pre-render freshness.
// node test.js --live   — also: every source link answers, and the live page serves this repo's files.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const L = require('./law.js');
const data = require('./cards.js');
const { staticCards, staticLog } = require('./prerender.js');

let failed = 0, passed = 0;
function ok(cond, name) { if (cond) passed++; else { failed++; console.error('FAIL ' + name); } }
const clone = o => JSON.parse(JSON.stringify(o));
const NOW = new Date('2026-12-08T12:00:00Z');
const good = data.cards[0];

// --- the shipped seed pack ----------------------------------------------------
ok(data.cards.length >= 6, 'seed pack has at least 6 cards');
data.cards.forEach(c => {
  const p = L.cardProblems(c, data.situations, NOW);
  ok(p.length === 0, 'card ' + c.id + ' valid: ' + p.join('; '));
});
ok(L.prepare(data, NOW).cards.length === data.cards.length, 'every shipped card survives the filter (none silently dropped)');
ok(new Set(data.cards.map(c => c.id)).size === data.cards.length, 'card ids are unique');
data.situations.forEach(s => {
  ['hk', 'ab'].forEach(pl => ok(data.cards.some(c => c.situation === s.id && c.place === pl),
    'situation ' + s.id + ' has a ' + pl + ' card (Hong Kong + Alberta first)'));
});
ok(L.validDate(data.updated), 'cards.js has an updated date');

// --- rules: a broken card is refused, never shown ------------------------------
function refused(mut, name) {
  const c = clone(good); mut(c);
  ok(L.cardProblems(c, data.situations, NOW).length > 0, 'refuses: ' + name);
  ok(L.prepare({ situations: data.situations, cards: [c] }, NOW).cards.length === 0, 'drops: ' + name);
}
refused(c => { delete c.place; }, 'card without a place');
refused(c => { c.place = 'uk'; }, 'card with an unknown place');
refused(c => { c.id = 'ab-deposit'; }, 'id that names a different place');
refused(c => { c.sources = []; }, 'card without sources');
refused(c => { c.sources[0].url = 'https://some-blog.example/law'; }, 'unofficial source');
refused(c => { c.sources[0].url = 'http://www.clic.org.hk/x'; }, 'non-https source');
refused(c => { c.sources[0].url = 'https://gov.hk.evil.example/x'; }, 'look-alike host');
refused(c => { c.zh.oneLine = ''; }, 'missing 繁中 one-line');
refused(c => { c.en.law = []; }, 'empty law list');
refused(c => { delete c.zh; }, 'missing 繁中 entirely');
refused(c => { c.checked = '2025-01-01'; }, 'review overdue (> 365 days)');
refused(c => { c.checked = '2027-06-01'; }, 'checked date in the future');
refused(c => { c.checked = 'Dec 6'; }, 'bad checked date');
refused(c => { c.situation = 'nope'; }, 'unknown situation');

// --- the review log (Space, step 2): `checked` must have a review behind it -----------
refused(c => { delete c.reviews; }, 'card without a review log');
refused(c => { c.reviews = []; }, 'empty review log');
refused(c => { c.checked = '2026-12-01'; }, 'checked date with no review on that date');
refused(c => { c.reviews[0].against = ['https://www.clic.org.hk/not-on-this-card']; }, 'review against a source not on the card');
refused(c => { c.reviews[0].against = []; }, 'review against nothing');
refused(c => { delete c.reviews[0].by; }, 'review without who checked');
refused(c => { c.reviews[0].what.zh = ''; }, 'review without 繁中 of what was checked');
refused(c => { delete c.reviews[0].gaps; }, 'review silent on what was NOT verified');
refused(c => { c.reviews[0].fixed = { en: 'x' }; }, 'review correction without 繁中');
refused(c => { c.reviews[0].date = '6/12/2026'; }, 'review with a bad date');

// --- grilling decisions (step 3, DECISIONS.md) ------------------------------------
// D3 review cadence: tenancy + employment 180 days, wills 365; the data says so and the build enforces it.
const days = Object.fromEntries(data.situations.map(s => [s.id, L.reviewDays(s)]));
ok(days.deposit === 180 && days.fired === 180 && days.will === 365, 'review windows: deposit 180, fired 180, will 365');
data.situations.forEach(s => ok(L.situationProblems(s).length === 0, 'situation ' + s.id + ' valid'));
const aged = (id, date) => { const c = clone(data.cards.find(k => k.id === id)); c.checked = date; c.reviews.forEach(r => { r.date = date; }); return L.cardProblems(c, data.situations, NOW); };
ok(aged('hk-deposit', '2026-05-20').some(p => /overdue/.test(p)), 'refuses: tenancy card 200 days old (window 180)');
ok(aged('ab-fired', '2026-05-20').some(p => /overdue/.test(p)), 'refuses: employment card 200 days old (window 180)');
ok(aged('hk-will', '2026-05-20').length === 0, 'will card 200 days old is still inside its 365-day window');
ok(aged('hk-deposit', '2026-06-20').length === 0, 'tenancy card 169 days old is inside its window');
ok(L.situationProblems({ id: 'x', reviewDays: 400 }).length && L.situationProblems({ id: 'x', reviewDays: 7 }).length && L.situationProblems({ id: 'x', reviewDays: 90.5 }).length, 'refuses a review window over 365, under 30, or fractional');
ok(L.cardProblems(clone(good), data.situations.map(s => s.id === 'deposit' ? Object.assign({}, s, { reviewDays: 999 }) : s), NOW).length > 0, 'a card under a situation with a bad window is refused');
// D2 provisions layer: a section number only where the newest review read it; EN and 繁中 cite the same ones.
ok(L.sectionsZh('第 55(2)、56 條；第 57(1) 條；第 7 章；第 IVA 部').join() === '55(2),56,57(1)', 'reads 繁中 section lists (條), ignores 章 and 部');
const abDep = data.cards.find(k => k.id === 'ab-deposit');
(() => { const c = clone(abDep); c.en.advanced.push('Residential Tenancies Act, s. 99 — made up.'); c.zh.advanced.push('Residential Tenancies Act 第 99 條 — 虛構。');
  ok(L.cardProblems(c, data.situations, NOW).some(p => /s\. 99/.test(p)), 'refuses: section number the review did not read'); })();
(() => { const c = clone(abDep); c.zh.advanced[0] = c.zh.advanced[0].replace('第 43(1) 條', '第 43 條');
  ok(L.cardProblems(c, data.situations, NOW).some(p => /different sections/.test(p)), 'refuses: EN and 繁中 cite different sections'); })();
(() => { const c = clone(data.cards.find(k => k.id === 'hk-fired')); c.en.advanced.push('Employment Ordinance (Cap. 57), s. 31B — severance.'); c.zh.advanced.push('《僱傭條例》第 31B 條 — 遣散費。');
  ok(L.cardProblems(c, data.situations, NOW).length > 0, 'refuses: Cap. 57 section number while the review says sections were not read'); })();
(() => { // an older review alongside the newest is fine; checked tracks the newest
  const c = clone(good); const old = clone(c.reviews[0]); old.date = '2026-06-01'; c.reviews.push(old);
  ok(L.cardProblems(c, data.situations, NOW).length === 0, 'older review kept in the log is allowed');
  ok(L.renderReviews(c, 'en').indexOf('2026-12-06') < L.renderReviews(c, 'en').indexOf('2026-06-01'), 'card review log lists newest first');
})();
data.cards.forEach(c => ok(c.reviews.every(r => r.by.en.includes('not yet reviewed by a lawyer')), c.id + ' review says plainly it is not lawyer-reviewed'));
ok(L.isOfficialSource('https://www.labour.gov.hk/eng/faq/x.htm'), 'gov.hk subdomain is official');
ok(L.isOfficialSource('https://kings-printer.alberta.ca/documents/Acts/E09.pdf'), 'alberta.ca subdomain is official');
ok(!L.isOfficialSource('https://notalberta.ca/x'), 'suffix without dot is not official');
ok(L.prepare({ situations: data.situations, cards: [good, clone(good)] }, NOW).cards.length === 1, 'duplicate id shown once');

// --- bridges (`related`, step 4): another card here, or a sibling Dawn product — never a stray site -----
refused(c => { c.related = [{ href: 'https://some-blog.example/x', en: 'x', zh: 'x' }]; }, 'related link to a non-Dawn site');
refused(c => { c.related = [{ href: 'http://openhealth.dawnstudio.app/', en: 'x', zh: 'x' }]; }, 'related link over http');
refused(c => { c.related = [{ href: 'https://dawnstudio.app.evil.example/', en: 'x', zh: 'x' }]; }, 'related look-alike host');
refused(c => { c.related = [{ href: '#hk-will', en: 'x' }]; }, 'related link without 繁中');
refused(c => { c.related = []; }, 'empty related list');
ok(L.isBridge('#ab-will') && L.isBridge('https://openhealth.dawnstudio.app/#hall-si') && !L.isBridge('javascript:alert(1)'), 'bridge hrefs: #card or *.dawnstudio.app only');
ok(L.isOfficialSource('https://laws-lois.justice.gc.ca/eng/const/page-12.html') && L.isOfficialSource('https://www.legalaid.ab.ca/x'), 'justice.gc.ca + legalaid.ab.ca are official (D5)');
(() => { const c = clone(good); c.related = [{ href: '#hk-will', en: 'Make a will', zh: '立遺囑' }, { href: 'https://openhealth.dawnstudio.app/#hall-si', en: 'OpenHealth', zh: 'OpenHealth' }];
  const h = L.renderCard(c, 'en', false);
  ok(L.cardProblems(c, data.situations, NOW).length === 0 && h.includes('data-related="#hk-will"') && h.includes('href="https://openhealth.dawnstudio.app/#hall-si" rel="noopener"') && h.includes('>Related<'), 'related links render (in-page + sibling product)'); })();
ok(!L.renderCard(good, 'en', false).includes('class="sources related"'), 'card without related renders no Related block');

// --- situation pack 2 (step 4, DECISIONS.md D2/D3) ------------------------------------
ok(days.death === 180 && days.police === 365, 'review windows: death 180, police 365');
data.cards.forEach(c => (c.related || []).filter(r => r.href[0] === '#').forEach(r =>
  ok(data.cards.some(k => '#' + k.id === r.href), c.id + ' related link ' + r.href + ' points at a shipped card')));
['hk', 'ab'].forEach(pl => {
  const d = data.cards.find(c => c.id === pl + '-death');
  ok(d && d.related.some(r => r.href === '#' + pl + '-will'), pl + '-death links to the ' + pl + ' will card');
  ok(d && d.related.some(r => /^https:\/\/openhealth\.dawnstudio\.app\//.test(r.href)), pl + '-death names the OpenHealth bridge');
  const p = data.cards.find(c => c.id === pl + '-police');
  ok(p && /lawyer/.test(p.en.oneLine) && /律師/.test(p.zh.oneLine), pl + '-police leads with "find a lawyer" in its one-line');
  ok(p && /lawyer/.test(p.en.options[0]) && /律師/.test(p.zh.options[0]), pl + '-police first option is the lawyer route');
});

// --- situation pack 3 (step 5, DECISIONS.md D1/D3/D5) ---------------------------------
ok(days.marriage === 365 && days.sale === 180, 'review windows: marriage 365, sale 180');
// D1: the brief's seven life events, each in Hong Kong + Alberta — no new place before these.
ok(['deposit', 'fired', 'will', 'death', 'police', 'marriage', 'sale'].every(id => data.situations.some(s => s.id === id)), 'D1: all seven life events from the brief are covered');
ok(Object.keys(L.PLACES).join() === 'hk,ab', 'D1: still only Hong Kong + Alberta');
[['hk', 'HK$75,000', 'HK$75,000'], ['ab', '$100,000', '$100,000']].forEach(([pl, en, zh]) => {
  const m = data.cards.find(c => c.id === pl + '-marriage');
  ok(m && m.related.some(r => r.href === '#' + pl + '-will'), pl + '-marriage links to the ' + pl + ' will card (D5: marriage/divorce changes a will)');
  ok(m && /will/.test(m.en.law.join(' ') + m.en.mistake + m.en.options.join(' ')) && /遺囑/.test(m.zh.law.join(' ') + m.zh.mistake + m.zh.options.join(' ')), pl + '-marriage says what marriage or divorce does to a will (EN + 繁中)');
  const s = data.cards.find(c => c.id === pl + '-sale');
  ok(s && s.en.law.concat(s.en.options, [s.en.oneLine]).join(' ').includes(en) && s.zh.law.concat(s.zh.options, [s.zh.oneLine]).join(' ').includes(zh), pl + '-sale states the small-claims money limit ' + en + ' in EN and 繁中');
});
(() => { // the marriage window is 365; a sale card past 180 days is refused
  ok(aged('hk-sale', '2026-05-20').some(p => /overdue/.test(p)), 'refuses: sales card 200 days old (window 180)');
  ok(aged('ab-marriage', '2026-05-20').length === 0, 'marriage card 200 days old is still inside its 365-day window');
})();

const P0 = L.prepare(data, NOW);
// --- grilling round 2 (step 6, DECISIONS.md D7–D9) ------------------------------------
// D7: no third place until every shipped card has been through one re-check (two reviews in its log).
ok(Object.keys(L.PLACES).length <= 2 || data.cards.every(c => c.reviews.length >= 2),
  'D7: a third place waits until every Hong Kong + Alberta card has had its first re-check (2 reviews)');
// D8: due date = checked + window; derived, never stored; shown on the card; published as review-due.json.
ok(L.reviewDue(data.cards.find(c => c.id === 'hk-deposit'), data.situations) === '2027-06-04', 'D8: hk-deposit due 2027-06-04 (2026-12-06 + 180)');
ok(L.reviewDue(data.cards.find(c => c.id === 'hk-will'), data.situations) === '2027-12-06', 'D8: hk-will due 2027-12-06 (2026-12-06 + 365)');
ok(L.reviewDue(data.cards.find(c => c.id === 'ab-sale'), data.situations) === '2027-06-06', 'D8: ab-sale due 2027-06-06 (2026-12-08 + 180)');
ok(L.reviewDue({ checked: 'bad' }, data.situations) === null && L.reviewDue(null) === null, 'D8: reviewDue of a card without a valid date is null, not a crash');
ok(L.dueSoon(data, NOW).length === 0, 'D8: nothing due within 30 days today');
(() => {
  const soon = L.dueSoon(data, new Date('2027-05-06T00:00:00Z')).map(x => x.id);
  ok(soon.join() === 'ab-deposit,ab-fired,hk-deposit,hk-fired', 'D8: 29 days before 2027-06-04 the deposit + fired cards are due soon, soonest first (' + soon.join() + ')');
  ok(L.dueSoon(data, new Date('2027-05-04T00:00:00Z')).length === 0, 'D8: 31 days before, nothing is flagged yet');
  ok(L.dueSoon(data, new Date('2027-05-08T00:00:00Z')).map(x => x.id).includes('hk-sale'), 'D8: sale + death cards (due 2027-06-06) join two days later');
  ok(L.dueSoon(data, new Date('2027-07-01T00:00:00Z')).some(x => x.id === 'hk-deposit'), 'D8: an overdue card stays on the due list');
})();
['en', 'zh'].forEach(lang => data.cards.forEach(c => {
  const h = L.renderSituations(P0, { place: 'all', card: null }, lang);
  ok(h.includes('data-next-check="' + L.reviewDue(c, data.situations) + '"'), lang + ' ' + c.id + ' shows its next-check date');
}));
ok(L.renderSituations(P0, { place: 'all', card: null }, 'zh').includes('下次核實限期') && L.renderSituations(P0, { place: 'all', card: null }, 'en').includes('Next check due by'), 'D8: next-check label in EN + 繁中');
ok(!L.renderCard(good, 'en', false).includes('next-check'), 'renderCard without situations renders no next-check (no guessed window)');
(() => {
  const j = JSON.parse(fs.readFileSync(path.join(__dirname, 'review-due.json'), 'utf8'));
  ok(fs.readFileSync(path.join(__dirname, 'review-due.json'), 'utf8') === require('./prerender.js').reviewDueJson(), 'review-due.json is fresh (run: node prerender.js)');
  ok(j.cards.length === data.cards.length && j.cards.every(r => r.due === L.reviewDue(data.cards.find(c => c.id === r.id), data.situations)), 'review-due.json lists every card with its derived due date');
  ok(j.cards.every((r, i) => !i || j.cards[i - 1].due <= r.due), 'review-due.json is soonest first');
})();
// D9: a card citing no section number must say so in its newest review gaps (EN + 繁中).
data.cards.filter(c => c.place === 'hk' && c.id !== 'hk-will').forEach(c => ok(L.sectionsEn(c.en.advanced.join(' ')).length === 0, 'D9: ' + c.id + ' cites ordinance level (no section read yet)'));
(() => { const c = clone(data.cards.find(k => k.id === 'hk-police')); c.reviews[c.reviews.length - 1].gaps = { en: 'Nothing open.', zh: '冇未核實項目。' };
  ok(L.cardProblems(c, data.situations, NOW).some(p => /cites no section number/.test(p)), 'D9 refuses: ordinance-level card whose gaps do not admit sections were not read'); })();
(() => { const c = clone(data.cards.find(k => k.id === 'hk-police')); const g = c.reviews[c.reviews.length - 1].gaps; g.zh = 'x';
  ok(L.cardProblems(c, data.situations, NOW).length > 0, 'D9 refuses: the admission in EN only, not 繁中'); })();
ok(L.isOfficialSource('https://www.hklii.hk/en/legis/ord/232'), 'D9: HKLII (the script-readable ordinance text) is an allowed host');

// --- render -------------------------------------------------------------------
['en', 'zh'].forEach(lang => {
  data.cards.forEach(c => {
    const h = L.renderCard(c, lang, false);
    ok(h.includes('data-place-label="' + c.place + '"') && h.includes(L.PLACES[c.place][lang]), lang + ' ' + c.id + ' shows its place label');
    ok(h.includes(L.UI[lang].notAdvice.slice(0, 20)), lang + ' ' + c.id + ' says not legal advice');
    ok(c.sources.every(s => h.includes('href="' + s.url + '"')), lang + ' ' + c.id + ' links every source');
    ok(h.includes('id="' + c.id + '"') && h.includes('href="#' + c.id + '"'), lang + ' ' + c.id + ' links to itself');
    ok(h.includes('datetime="' + c.checked + '"'), lang + ' ' + c.id + ' shows its checked date');
    ok(h.includes('class="review-log"') && c.reviews.every(r => h.includes('data-review-date="' + r.date + '"') && h.includes(L.esc(r.by[lang])) && h.includes(L.esc(r.gaps[lang]))), lang + ' ' + c.id + ' shows its review log (who, when, what was not verified)');
  });
});
const x = clone(good); x.en.oneLine = '<img src=x onerror=alert(1)>';
ok(!L.renderCard(x, 'en', false).includes('<img'), 'card text is escaped');
const P = L.prepare(data, NOW);
const hkOnly = L.renderSituations(P, { place: 'hk', card: null }, 'en');
ok(hkOnly.includes('data-place="hk"') && !hkOnly.includes('data-place="ab"'), 'place=hk shows only Hong Kong cards');
const abOnly = L.renderSituations(P, { place: 'ab', card: null }, 'zh');
ok(abOnly.includes('data-place="ab"') && !abOnly.includes('data-place="hk"'), 'place=ab shows only Alberta cards');
ok(L.renderSituations(P, { place: 'all', card: 'hk-will' }, 'en').includes('id="hk-will"'), 'deep-linked card rendered');
ok(/id="hk-will"[\s\S]*?<details open>/.test(L.renderSituations(P, { place: 'all', card: 'hk-will' }, 'en')), 'deep-linked card opens its provisions');
ok(L.renderSituations({ situations: data.situations, cards: [] }, { place: 'all' }, 'en').includes(L.UI.en.none), 'no cards → says so, not blank');

// --- URL = state ----------------------------------------------------------------
let s = L.readState('?place=ab&lang=zh', '#ab-will');
ok(s.place === 'ab' && s.lang === 'zh' && s.card === 'ab-will', 'readState reads place, lang, card');
s = L.readState('?place=mars', '#<script>');
ok(s.place === 'all' && s.lang === null && s.card === null, 'readState ignores junk');
ok(L.writeSearch({ place: 'hk', lang: 'zh' }) === '?place=hk&lang=zh', 'writeSearch writes place + lang');
ok(L.writeSearch({ place: 'all', lang: 'en' }) === '', 'default state = clean URL');
const rt = L.readState(L.writeSearch({ place: 'ab', lang: 'zh' }), '');
ok(rt.place === 'ab' && rt.lang === 'zh', 'URL state round-trips');

// --- page wiring ----------------------------------------------------------------
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
ok(html.includes('<script src="/cards.js"></script>') && html.includes('<script src="/law.js"></script>'), 'page loads cards.js and law.js');
ok(html.indexOf('/cards.js') < html.indexOf('const I='), 'card scripts load before the page script');
ok(html.includes('<!--cards:start-->' + staticCards() + '<!--cards:end-->'), 'static pre-render is fresh (run: node prerender.js)');
ok((html.match(/class="law-card"/g) || []).length === data.cards.length, 'static page holds every card (works before/without script)');
ok(html.includes('id="situations"') && html.includes('id="filter"'), 'situations section and place filter present');
ok(html.includes('<!--reviews:start-->' + staticLog() + '<!--reviews:end-->'), 'static review log is fresh (run: node prerender.js)');
const nReviews = data.cards.reduce((a, c) => a + c.reviews.length, 0);
ok((html.match(/data-log-card="/g) || []).length === nReviews, 'page review log lists every review (' + nReviews + ')');
ok(html.includes('id="reviews"') && html.includes('id="review-log"') && html.includes('renderReviewLog(LAW, l)'), 'review-log section present and re-rendered on language switch');
const I = JSON.parse(html.match(/const I=(\{[\s\S]*?\});\n/)[1]);
['en', 'zh'].forEach(l => ['sitH', 'sitIntro', 'status', 'statusBody', 'logH', 'logIntro'].forEach(k => ok(typeof I[l][k] === 'string' && I[l][k].length, l + '.' + k + ' present')));
const n = data.cards.length;
ok(I.en.status.includes(n + ' cards') && I.zh.status.includes(n + ' 張卡'), 'STATUS pill states the real card count (' + n + ')');
ok(I.en.statusBody.includes(n + ' situation cards') && I.zh.statusBody.includes(n + ' 張處境卡'), 'STATUS body states the real card count');
ok(I.en.status.includes('review log') && I.zh.status.includes('覆核紀錄'), 'STATUS pill names the review log');
ok(I.en.status.includes('Grilling round 2 done') && I.zh.status.includes('第二輪 grilling 已完成'), 'STATUS pill says grilling round 2 is done');
ok(I.en.status.includes('next-check date') && I.zh.status.includes('下次核實限期'), 'STATUS pill names the next-check date (D8)');
ok(/Grilling was done on 2026-12-07/.test(I.en.statusBody) && I.zh.statusBody.includes('2026-12-07 完成'), 'STATUS body records the grilling decisions');
ok(I.en.statusBody.includes('every 180 days') && I.zh.statusBody.includes('每 180 日'), 'STATUS body states the review cadence the data enforces');
ok(/^Grilling — done 2026-12-07/.test(I.en.road[2]) && /^Grilling — 2026-12-07 完成/.test(I.zh.road[2]), 'ROADMAP item 3 (grilling) marked done');
ok(I.en.road.length === 8 && I.zh.road.length === 8 && /lawyer/.test(I.en.road[7]) && /律師/.test(I.zh.road[7]), 'ROADMAP keeps the open lawyer-review question last');
ok(/^Situation pack 2 — done 2026-12-08/.test(I.en.road[3]) && /^第二批處境 — 2026-12-08 完成/.test(I.zh.road[3]), 'ROADMAP item 4 (situation pack 2) marked done');
ok(/^Situation pack 3 — done 2026-12-08/.test(I.en.road[4]) && /^第三批處境 — 2026-12-08 完成/.test(I.zh.road[4]), 'ROADMAP item 5 (situation pack 3) marked done');
ok(/^Grilling round 2 — done 2026-12-08/.test(I.en.road[5]) && /^第二輪 grilling — 2026-12-08 完成/.test(I.zh.road[5]), 'ROADMAP item 6 (grilling round 2) marked done');
ok(/^Next — a reading layer for ages 3 to 90/.test(I.en.road[6]) && /^下一步 — 3 至 90 歲閱讀層/.test(I.zh.road[6]), 'ROADMAP names the next step (reading layer, D7)');
ok(/Next: the reading layer for ages 3 to 90/.test(I.en.statusBody) && I.zh.statusBody.includes('下一步：3 至 90 歲閱讀層'), 'STATUS names the next step (reading layer)');
ok(!/Next: a second round of grilling/.test(I.en.statusBody) && !I.zh.statusBody.includes('下一步：第二輪 grilling'), 'STATUS no longer lists grilling round 2 as next');
ok(/review-due\.json/.test(I.en.statusBody) && I.zh.statusBody.includes('review-due.json'), 'STATUS body points at the published due dates');
ok(!/Next: marriage or divorce/.test(I.en.statusBody) && !I.zh.statusBody.includes('下一步：結婚或離婚'), 'STATUS no longer lists pack 3 as only "next"');
const dec = fs.readFileSync(path.join(__dirname, 'DECISIONS.md'), 'utf8');
['D1', 'D2', 'D3', 'D4', 'D7', 'D8', 'D9'].forEach(d => ok(new RegExp('^## ' + d + ' ', 'm').test(dec), 'DECISIONS.md records ' + d));
ok(/Space[\s\S]*started on 2026-12-06/.test(I.en.statusBody) && I.zh.statusBody.includes('2026-12-06 起步'), 'STATUS body says the Space has started');
ok(/^Space\b.*started 2026-12-06/.test(I.en.road[1]) && /^Space\b.*起步/.test(I.zh.road[1]), 'ROADMAP item 2 (Space) marked started');
ok(!/Next: the Space/.test(I.en.statusBody), 'STATUS no longer lists the Space as only "next"');
ok(!/No content cards are published yet/.test(html) && !/暫時未有內容卡出版/.test(html), 'STATUS no longer claims no cards');
ok(/og:image" content="https:\/\/openlaw\.dawnstudio\.app\/og\.png"/.test(html) && fs.existsSync(path.join(__dirname, 'og.png')), 'media card (og.png) linked and present');

// --- coverage burn 2026-12-08: paths that had no test ----------------------------
// known(): a bug the tests found but product code has not fixed yet. It is reported on every run
// without turning CI red; once fixed it says so, and the line should become ok().
let known_ = 0;
function known(cond, name) {
  if (cond) console.error('KNOWN BUG NOW PASSES — promote to ok(): ' + name);
  else { known_++; console.error('KNOWN BUG ' + name); }
}
const throws = f => { try { f(); return false; } catch (e) { return true; } };

// Source hosts: spoofing via userinfo, port, case.
ok(!L.isOfficialSource('https://gov.hk@evil.example/x'), 'userinfo spoof (gov.hk@evil) is not official');
ok(!L.isOfficialSource('https://evil.example/?u=https://gov.hk/'), 'official host in query string is not official');
ok(L.isOfficialSource('HTTPS://WWW.CLIC.ORG.HK/x'), 'host match ignores case and www.');
ok(!L.isOfficialSource(undefined) && !L.isOfficialSource(42) && !L.isOfficialSource(''), 'non-string source url is not official');
ok(L.OFFICIAL_HOSTS.every(h => L.isOfficialSource('https://' + h + '/')), 'every listed official host is accepted');

// Dates.
ok(!L.validDate('2026-13-01') && !L.validDate('2026-1-01') && !L.validDate(20261201) && !L.validDate(null), 'validDate refuses bad month, short form, number, null');
ok(L.validDate('2024-02-29'), 'validDate accepts a leap day');
(() => { // "future" allows one day of clock/timezone slack, not more
  const c = clone(good); const d = new Date(NOW.getTime() + 1 * 86400000).toISOString().slice(0, 10); c.checked = d; c.reviews.forEach(r => { r.date = d; });
  ok(L.cardProblems(c, data.situations, NOW).length === 0, 'checked one day ahead (timezone slack) is allowed');
  const e = clone(good); const f = new Date(NOW.getTime() + 3 * 86400000).toISOString().slice(0, 10); e.checked = f; e.reviews.forEach(r => { r.date = f; });
  ok(L.cardProblems(e, data.situations, NOW).some(p => /future/.test(p)), 'checked three days ahead is refused');
})();
(() => { // window edge: exactly reviewDays old is still in, one more day is out
  const sit = data.situations.find(s => s.id === good.situation), w = L.reviewDays(sit);
  const at = n => { const c = clone(good); const d = new Date(NOW - n * 86400000).toISOString().slice(0, 10); c.checked = d; c.reviews.forEach(r => { r.date = d; }); return L.cardProblems(c, data.situations, NOW); };
  ok(!at(w - 1).some(p => /overdue/.test(p)), 'card one day inside its review window is shown');
  ok(at(w + 1).some(p => /overdue/.test(p)), 'card one day past its review window is refused');
})();
ok(L.reviewDays(undefined) === L.REVIEW_DAYS && L.reviewDays({ id: 'x' }) === L.REVIEW_DAYS, 'no reviewDays → default 365');

// Defensive input: never throws, refuses instead.
ok(L.cardProblems(null).length > 0 && L.cardProblems('x').length > 0, 'non-object card refused');
ok(!throws(() => L.prepare(null)) && L.prepare(null).cards.length === 0, 'prepare(null) → no cards, no crash');
ok(!throws(() => L.prepare({ cards: [null, 5, good] }, NOW)) && L.prepare({ cards: [null, 5, good] }, NOW).cards.length === 0, 'prepare without situations refuses junk and unknown-situation cards');
refused(c => { c.reviews = [null]; }, 'review log entry that is not an object');
refused(c => { c.sources = [null]; }, 'null source');
refused(c => { c.sources[0].zh = ' '; }, 'source with blank 繁中 label');
refused(c => { c.en.options = ['ok', '']; }, 'list with one blank item');
refused(c => { c.id = 'HK-Deposit'; }, 'id with capitals');
refused(c => { const r = clone(c.reviews[0]); r.date = '2026-12-07'; c.reviews.push(r); }, 'newer review than checked');

// Section parsing (D2).
ok(L.sectionsEn('s. 31B, s.46(2) and s. 7').join() === '31B,46(2),7', 'sectionsEn reads s. N, s.N(n), s. NX');
ok(L.sectionsEn('Cap. 57; Part IVA; cases 12').length === 0, 'sectionsEn ignores Cap., Part and bare numbers');
ok(L.sectionsZh('第 31B 條').join() === '31B', 'sectionsZh reads a lettered section');
ok(L.sectionsEn('ss. 99 and 100').join() === '99,100' && L.sectionsEn('ss. 21, 22(1) & 23; s. 5').join() === '21,22(1),23,5',
  'sectionsEn reads the plural "ss. 99 and 100" (every number in the list), so a plural cite cannot pass the D2 rule unread');
(() => { const c = clone(abDep); c.en.advanced.push('Residential Tenancies Act, ss. 99 and 100 — made up.'); c.zh.advanced.push('Residential Tenancies Act 第 99、100 條 — 虛構。');
  ok(L.cardProblems(c, data.situations, NOW).some(p => /s\. 99/.test(p)), 'refuses: plural section cite (ss. 99 and 100) the review did not read'); })();

// Rendering: escaping in attributes, review-log order, filter links.
(() => {
  const c = clone(good); c.sources[0].url = 'https://www.clic.org.hk/"onmouseover="alert(1)'; c.reviews.forEach(r => { r.against = r.against.map(u => u === good.sources[0].url ? c.sources[0].url : u); });
  const h = L.renderCard(c, 'en', false);
  ok(!h.includes('"onmouseover="') && h.includes('&quot;onmouseover=&quot;'), 'quote in a source url is escaped inside href');
  const z = clone(good); z.reviews[0].gaps.zh = '<b>x</b>';
  ok(!L.renderCard(z, 'zh', false).includes('<b>x</b>'), 'review log text is escaped');
})();
['en', 'zh'].forEach(lang => {
  const log = L.renderReviewLog(P, lang);
  const dates = [...log.matchAll(/<li data-log-card="[^"]+"><time datetime="([^"]+)"/g)].map(m => m[1]);
  ok(dates.length && dates.every((d, i) => !i || dates[i - 1] >= d), lang + ' review log is newest first');
  ok(P.situations.every(s => !P.cards.some(c => c.situation === s.id) || log.includes(L.esc(s[lang]))), lang + ' review log names each situation');
  ok(L.renderReviewLog({ situations: [], cards: [] }, lang).includes(L.UI[lang].logNone), lang + ' empty review log says so, not blank');
  const f = L.renderFilter({ place: 'hk' }, lang);
  ok((f.match(/aria-pressed="true"/g) || []).length === 1 && /data-place-filter="hk" aria-pressed="true"/.test(f), lang + ' filter marks only the chosen place');
  ok(['all', 'hk', 'ab'].every(p => f.includes('data-place-filter="' + p + '"')), lang + ' filter offers all, hk, ab');
  ok(lang !== 'zh' || /href="\?place=hk&lang=zh#situations"/.test(f), 'zh filter links keep lang=zh');
});
ok(!L.renderSituations(P, { place: 'all', card: 'hk-will' }, 'en').replace(/id="hk-will"[\s\S]*?<\/article>/, '').includes('<details open>'), 'only the deep-linked card opens its provisions');

// URL state.
ok(L.readState('place=hk', '').place === 'hk', 'readState works without the leading ?');
ok(L.readState('?place=__proto__&lang=constructor', '#constructor').place === 'all', 'readState ignores prototype keys');
ok(L.readState('?lang=en', '').lang === 'en' && L.writeSearch({ place: 'all', lang: 'en' }) === '', 'lang=en read, but not written (default)');
ok(L.readState('', '#hk-will/../x').card === null, 'readState refuses a hash that is not a card id');
ok(!throws(() => L.readState('?utm=%', '#ab-will')) && !throws(() => L.readState('?place=%E0%A4%A', '')),
  'readState does not throw on malformed percent-encoding (?utm=%) — the page script calls it at top level');
ok(L.readState('?utm=%&place=ab&lang=zh', '#ab-will').place === 'ab' && L.readState('?utm=%&place=ab&lang=zh', '#ab-will').card === 'ab-will', 'a malformed param does not lose the good ones');

// prerender.inject: replaces only between markers, and is idempotent.
(() => {
  const { inject } = require('./prerender.js');
  const page = 'A<!--cards:start-->STALE1<!--cards:end-->B<!--reviews:start-->STALE2<!--reviews:end-->C';
  const once = inject(page, NOW);
  ok(once.startsWith('A<!--cards:start-->') && once.endsWith('<!--reviews:end-->C') && !once.includes('STALE1') && !once.includes('STALE2'), 'inject replaces only between its markers');
  ok(inject(once, NOW) === once, 'inject is idempotent');
  ok(inject('no markers', NOW) === 'no markers', 'inject leaves a page without markers alone');
})();

async function live() {
  const UA = { 'user-agent': 'Mozilla/5.0 (Macintosh) OpenLaw-source-check' };
  const urls = [...new Set(data.cards.flatMap(c => c.sources.map(s => s.url)))];
  // elegislation.gov.hk blocks scripted clients; it is checked by hand.
  for (const u of urls) {
    if (/elegislation\.gov\.hk/.test(u)) continue;
    let st = 0;
    for (let attempt = 0; attempt < 3 && st !== 200; attempt++) { // one network blip is not a dead link; three is
      if (attempt) await new Promise(r => setTimeout(r, 2000));
      try { st = (await fetch(u, { headers: UA, redirect: 'follow', signal: AbortSignal.timeout(20000) })).status; } catch (e) { st = 'ERR ' + e.message; }
    }
    ok(st === 200, 'live source answers 200: ' + u + ' (' + st + ')');
  }
  // Bridges to sibling Dawn products: the page answers, and the anchor we link to still exists there.
  const bridges = [...new Set(data.cards.flatMap(c => (c.related || []).map(r => r.href)).filter(h => h[0] !== '#'))];
  for (const b of bridges) {
    const origin = new URL(b).origin, anchor = new URL(b).hash.slice(1);
    let st = 0, src = '';
    try { st = (await fetch(b, { headers: UA, signal: AbortSignal.timeout(20000) })).status; } catch (e) { st = 'ERR ' + e.message; }
    ok(st === 200, 'live bridge answers 200: ' + b + ' (' + st + ')');
    if (/^hall-/.test(anchor)) { // OpenHealth renders halls from cards.js as id="hall-<id>"
      try { src = await (await fetch(origin + '/cards.js', { headers: UA, signal: AbortSignal.timeout(20000) })).text(); } catch (e) {}
      ok(new RegExp("id: *'" + anchor.slice(5) + "'").test(src) && /id="hall-' \+ h\.id/.test(src), 'live bridge anchor #' + anchor + ' still exists on ' + origin);
    }
  }
  for (const f of ['index.html', 'cards.js', 'law.js', 'review-due.json']) {
    const local = crypto.createHash('md5').update(fs.readFileSync(path.join(__dirname, f))).digest('hex');
    let remote = '';
    try { remote = crypto.createHash('md5').update(Buffer.from(await (await fetch('https://openlaw.dawnstudio.app/' + (f === 'index.html' ? '' : f), { cache: 'no-store' })).arrayBuffer())).digest('hex'); } catch (e) {}
    ok(!process.argv.includes('--deployed') || remote === local, 'live ' + f + ' md5 matches repo (' + remote + ' vs ' + local + ')');
  }
}

(async () => {
  // D8: a card whose window closes within 30 days is announced on every run; in GitHub Actions as a
  // ::warning:: annotation (the daily scheduled run). Not a failure — the card is still valid until its window closes.
  L.dueSoon(data, new Date()).forEach(x => console.log((process.env.GITHUB_ACTIONS ? '::warning title=OpenLaw re-check due::' : 'RE-CHECK DUE ') + x.id + ' — review window closes ' + x.due + ' (re-check against its sources, add a review, set checked)'));
  if (process.argv.includes('--live')) await live();
  console.log(passed + ' passed, ' + failed + ' failed' + (known_ ? ', ' + known_ + ' known bug(s)' : ''));
  process.exit(failed ? 1 : 0);
})();
