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
const failedNames = [];
function ok(cond, name) { if (cond) passed++; else { failed++; failedNames.push(name); console.error('FAIL ' + name); } }
const clone = o => JSON.parse(JSON.stringify(o));
const NOW = new Date('2027-01-01T12:00:00Z');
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
ok(aged('hk-deposit', '2026-06-15').some(p => /overdue/.test(p)), 'refuses: tenancy card 200 days old (window 180)');
ok(aged('ab-fired', '2026-06-15').some(p => /overdue/.test(p)), 'refuses: employment card 200 days old (window 180)');
ok(aged('hk-will', '2026-06-15').length === 0, 'will card 200 days old is still inside its 365-day window');
ok(aged('hk-deposit', '2026-07-16').length === 0, 'tenancy card 169 days old is inside its window');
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
  ok(aged('hk-sale', '2026-06-15').some(p => /overdue/.test(p)), 'refuses: sales card 200 days old (window 180)');
  ok(aged('ab-marriage', '2026-06-15').length === 0, 'marriage card 200 days old is still inside its 365-day window');
})();

const P0 = L.prepare(data, NOW);
// --- grilling round 2 (step 6, DECISIONS.md D7–D9) ------------------------------------
// D7: no third place until every shipped card has been through one re-check (two reviews in its log).
// D10: only reviews against the sources count — a reading (wording-only) review is not a re-check.
ok(Object.keys(L.PLACES).length <= 2 || data.cards.every(c => new Set(L.sourceReviews(c).map(r => r.date)).size >= 2), // a second review on the same day (D14) is not a re-check
  'D7: a third place waits until every Hong Kong + Alberta card has had its first re-check (2 source reviews)');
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
ok(!L.renderCard(good, 'en', false).includes('data-next-check'), 'renderCard without situations renders no next-check (no guessed window)');
(() => {
  const j = JSON.parse(fs.readFileSync(path.join(__dirname, 'review-due.json'), 'utf8'));
  ok(fs.readFileSync(path.join(__dirname, 'review-due.json'), 'utf8') === require('./prerender.js').reviewDueJson(), 'review-due.json is fresh (run: node prerender.js)');
  ok(j.cards.length === data.cards.length && j.cards.every(r => r.due === L.reviewDue(data.cards.find(c => c.id === r.id), data.situations)), 'review-due.json lists every card with its derived due date');
  ok(j.cards.every((r, i) => !i || j.cards[i - 1].due <= r.due), 'review-due.json is soonest first');
})();
// D9: a card citing no section number must say so in its newest review gaps (EN + 繁中).
const HK_SECTIONED = ['hk-will', 'hk-police', 'hk-marriage', 'hk-debt', 'hk-sued', 'hk-accident'];
data.cards.filter(c => c.place === 'hk' && !HK_SECTIONED.includes(c.id)).forEach(c => ok(L.sectionsEn(c.en.advanced.join(' ')).length === 0, 'D9: ' + c.id + ' cites ordinance level (no section read yet)'));
(() => { const c = clone(data.cards.find(k => k.id === 'hk-death')); L.newestSourceReview(c).gaps = { en: 'Nothing open.', zh: '冇未核實項目。' };
  ok(L.cardProblems(c, data.situations, NOW).some(p => /cites no section number/.test(p)), 'D9 refuses: ordinance-level card whose gaps do not admit sections were not read'); })();
(() => { const c = clone(data.cards.find(k => k.id === 'hk-death')); const g = L.newestSourceReview(c).gaps; g.zh = 'x';
  ok(L.cardProblems(c, data.situations, NOW).length > 0, 'D9 refuses: the admission in EN only, not 繁中'); })();
ok(L.isOfficialSource('https://www.hklii.hk/en/legis/ord/232'), 'D9: HKLII (the script-readable ordinance text) is an allowed host');

// --- step 8: Hong Kong section numbers for the police and divorce cards, read from HKLII (D7 item 2, D9) ----------
const NOW8 = new Date('2026-12-09T12:00:00Z');
const SECTIONS8 = {
  'hk-police': ['101A', '17B', '17C', '50', '52(1)', '54', '8'],
  'hk-marriage': ['11', '11A', '11B', '12', '14', '15', '15(5)', '18', '21(4)', '3', '6', '7', '9(1)']
};
Object.keys(SECTIONS8).forEach(id => {
  const c = data.cards.find(k => k.id === id), want = SECTIONS8[id].join('|');
  const en = [...new Set(L.sectionsEn(c.en.advanced.join(' ')))].sort().join('|'), zh = [...new Set(L.sectionsZh(c.zh.advanced.join(' ')))].sort().join('|');
  ok(en === want && zh === want, 'step 8: ' + id + ' cites its sections in EN + 繁中 (' + en + ')');
  ok(L.cardProblems(c, data.situations, NOW8).length === 0 && L.prepare({ situations: data.situations, cards: [c] }, NOW8).cards.length === 1, 'step 8: ' + id + ' passes every rule and is shown');
  const r = L.newestSourceReview(c);
  ok(r.date === '2026-12-09' && c.checked === '2026-12-09' && !r.scope, 'step 8: ' + id + ' newest review is a source review dated 2026-12-09, and checked moved to it');
  ok(L.sourceReviews(c).length === 2, 'step 8 / D7: ' + id + ' now has two source reviews (its first re-check)');
  const hklii = c.sources.filter(s => /^https:\/\/www\.hklii\.hk\/en\/legis\/ord\/\d+$/.test(s.url)).map(s => s.url);
  ok(hklii.length === 4 && hklii.every(u => r.against.includes(u)), 'step 8: ' + id + ' lists its four HKLII ordinances as sources, and the review was checked against them');
  ok(c.sources.filter(s => /clic\.org\.hk/.test(s.url)).every(s => r.against.includes(s.url)), 'step 8: ' + id + ' review re-read every CLIC source too (a full source review, not HKLII only)');
  ok(/HKLII versions?: .*\d{4}-\d{2}-\d{2}/.test(r.what.en) && /HKLII 版本：.*\d{4}-\d{2}-\d{2}/.test(r.what.zh), 'D9: ' + id + ' review names the HKLII version dates it read');
  ok(/consolidation/.test(r.gaps.en) && /e-Legislation/.test(r.gaps.en) && /電子版香港法例/.test(r.gaps.zh), 'D9: ' + id + ' gaps say HKLII’s consolidation is not the verified e-Legislation copy');
  ok(L.kidProblems(c).length === 0, 'D10: ' + id + ' child line still holds (no figure that is not on the card)');
  // Refuse a section the new review did not read (EN + 繁中 both cite it, so only D2 can catch it).
  const k = clone(c); k.en.advanced.push('Also s. 999.'); k.zh.advanced.push('另見第 999 條。');
  ok(L.cardProblems(k, data.situations, NOW8).some(p => /s\. 999 but the newest review did not read it/.test(p)), 'step 8 refuses: ' + id + ' citing a section the new review did not read');
  ok(L.prepare({ situations: data.situations, cards: [k] }, NOW8).cards.length === 0, 'step 8 drops: ' + id + ' with an unread section');
  // Refuse a cited section the review stops naming.
  const k2 = clone(c); const r2 = L.newestSourceReview(k2); const drop = SECTIONS8[id][0];
  r2.what.en = r2.what.en.split('s. ' + drop).join('a section');
  ok(L.cardProblems(k2, data.situations, NOW8).some(p => p.includes('s. ' + drop + ' but the newest review did not read it')), 'step 8 refuses: ' + id + ' when the review no longer names s. ' + drop);
  // Refuse: EN and 繁中 cite different sections.
  const k3 = clone(c); k3.zh.advanced[0] = k3.zh.advanced[0].replace(/第 (\d+[A-Z]?(?:\(\d+\))?) 條/, '第 998 條');
  ok(L.cardProblems(k3, data.situations, NOW8).some(p => /EN and 繁中 cite different sections/.test(p)), 'step 8 refuses: ' + id + ' with EN and 繁中 citing different sections');
  // D9 HKLII honesty: version date and the e-Legislation admission are required, in both languages.
  const hk = (mut, name) => { const x = clone(c); mut(L.newestSourceReview(x)); ok(L.cardProblems(x, data.situations, NOW8).some(p => /HKLII/.test(p)), 'D9 refuses: ' + id + ' ' + name); };
  hk(r => { r.what.en = r.what.en.replace(/HKLII versions?:[^.]*\./, 'Sections read on HKLII.'); }, 'review without the HKLII version date (EN)');
  hk(r => { r.what.zh = r.what.zh.replace(/HKLII 版本：[^。]*。/, '喺 HKLII 讀。'); }, 'review without the HKLII version date (繁中)');
  hk(r => { r.gaps.en = 'Nothing open.'; }, 'gaps that do not say HKLII is not the verified copy (EN)');
  hk(r => { r.gaps.zh = r.gaps.zh.replace('電子版香港法例', '網上'); }, 'gaps that do not say HKLII is not the verified copy (繁中)');
});
ok(L.hkliiProblems({ against: ['https://www.clic.org.hk/x'], what: {}, gaps: {} }).length === 0, 'D9: the HKLII rule applies only to reviews that read HKLII');
ok(/as soon as practicable/.test(data.cards.find(c => c.id === 'hk-police').en.law[3]) && data.cards.find(c => c.id === 'hk-police').zh.law[3].includes('切實可行範圍內盡快'), 'step 8 fix: hk-police custody line says "as soon as practicable" (s. 52(1)), not only 48 hours');
ok(/executor/.test(data.cards.find(c => c.id === 'hk-marriage').en.mistake) && data.cards.find(c => c.id === 'hk-marriage').zh.mistake.includes('遺囑執行人'), 'step 8 fix: hk-marriage says divorce also ends the former spouse’s role as executor (Cap. 30 s. 15)');
// review-due.json moves for these two cards only: a pinned snapshot of every card's due date.
(() => {
  const DUE = { 'ab-deposit': '2027-06-04', 'ab-fired': '2027-06-04', 'hk-deposit': '2027-06-04', 'hk-fired': '2027-06-04',
    'ab-death': '2027-06-06', 'hk-death': '2027-06-06', 'ab-sale': '2027-06-06', 'hk-sale': '2027-06-06',
    'ab-will': '2027-12-06', 'hk-will': '2027-12-06', 'ab-police': '2027-12-08', 'ab-marriage': '2027-12-08',
    'hk-police': '2027-12-09', 'hk-marriage': '2027-12-09',
    'ab-debt': '2027-06-07', 'hk-debt': '2027-06-07', 'ab-sued': '2027-06-07', 'hk-sued': '2027-06-07', // step 9 (D12): pack 4, 2026-12-09 + 180
    'ab-accident': '2027-06-30', 'hk-accident': '2027-06-30' }; // step 10 (D13): pack 5, 2027-01-01 + 180
  const j = JSON.parse(fs.readFileSync(path.join(__dirname, 'review-due.json'), 'utf8'));
  ok(j.cards.length === Object.keys(DUE).length && j.cards.every(r => DUE[r.id] === r.due), 'step 8: review-due.json moved hk-police + hk-marriage to 2027-12-09 and no other card (' + j.cards.filter(r => DUE[r.id] !== r.due).map(r => r.id + '=' + r.due).join() + ')');
})();

// Cards born after D10 (pack 4 on) carry `kid` from their first source review, so only the older cards need a wording check.
const bornBeforeD10 = c => L.sourceReviews(c).some(r => r.date < '2026-12-09');
// --- step 9: situation pack 4 — a debt collector + being sued, Hong Kong + Alberta (DECISIONS.md D12) ----------
(() => {
  const NOW9 = new Date('2026-12-09T12:00:00Z');
  const card = id => data.cards.find(c => c.id === id);
  ok(days.debt === 180 && days.sued === 180, 'D12: review windows — debt 180, sued 180 (money limits, deadlines, a 2026-amended regulation)');
  ['debt', 'sued'].forEach(s => ['hk', 'ab'].forEach(pl => {
    const c = card(pl + '-' + s);
    ok(c && c.situation === s && c.place === pl, 'D12: ' + pl + '-' + s + ' exists');
    ok(c && L.cardProblems(c, data.situations, NOW9).length === 0 && L.prepare({ situations: data.situations, cards: [c] }, NOW9).cards.length === 1, 'D12: ' + pl + '-' + s + ' passes every rule and is shown');
    ok(c && c.checked === '2026-12-09' && L.sourceReviews(c).length === 1 && !c.reviews.some(L.isReadingReview), 'D12: ' + pl + '-' + s + ' has one source review dated 2026-12-09 (its child line was written in it — no separate wording check)');
    ok(c && L.reviewDue(c, data.situations) === '2027-06-07', 'D12: ' + pl + '-' + s + ' next check due 2027-06-07');
    ok(c && /lawyer/.test(L.newestSourceReview(c).by.en) && /律師/.test(L.newestSourceReview(c).by.zh), 'D12: ' + pl + '-' + s + ' review says it is not lawyer-reviewed');
  }));
  ok(data.cards.filter(bornBeforeD10).length === 14, 'D10 scope: the 14 cards that predate the reading layer still need their wording check (the exemption covers only pack 4 on)');
  // Each debt card bridges to its place's sued card, and back.
  ['hk', 'ab'].forEach(pl => {
    ok(card(pl + '-debt').related.some(r => r.href === '#' + pl + '-sued') && card(pl + '-sued').related.some(r => r.href === '#' + pl + '-debt'), 'D12: ' + pl + '-debt and ' + pl + '-sued link to each other');
    ok(card(pl + '-sued').related.some(r => r.href === '#' + pl + '-sale'), 'D12: ' + pl + '-sued links the same-court sales card');
    // The trap on both debt cards: a part payment or a signed acknowledgment restarts the limitation clock.
    const d = card(pl + '-debt');
    ok(/part payment/.test(d.en.mistake) && /(again|restarts)/.test(d.en.mistake) && /部分還款/.test(d.zh.mistake) && /重新計/.test(d.zh.mistake), 'D12: ' + pl + '-debt warns that a part payment restarts the limitation clock (EN + 繁中)');
    ok(/court papers/.test(d.en.options.join(' ')) && /法庭文件/.test(d.zh.options.join(' ')), 'D12: ' + pl + '-debt says not to ignore court papers');
  });
  // The deadline is the whole point of the sued cards: in the one-line and the child line, EN + 繁中.
  [['hk', '14'], ['ab', '20']].forEach(([pl, n]) => {
    const c = card(pl + '-sued');
    ok(c.en.oneLine.includes(n + ' days') && c.zh.oneLine.includes(n + ' 日') && c.en.kid.includes(n + ' days') && c.zh.kid.includes(n + ' 日'), 'D12: ' + pl + '-sued states its ' + n + '-day deadline in the one-line and the child line (EN + 繁中)');
    ok(/free/i.test(c.en.options.join(' ')) && /免費/.test(c.zh.options.join(' ')), 'D12: ' + pl + '-sued names a free help route');
  });
  ok(card('hk-sued').en.law.join(' ').includes('HK$75,000') && card('hk-sued').zh.law.join(' ').includes('HK$75,000') && card('ab-sued').en.law.join(' ').includes('$100,000') && card('ab-sued').zh.law.join(' ').includes('$100,000'), 'D12: sued cards state the small-claims money limit (HK$75,000; $100,000) in EN + 繁中');
  ok(/7 in the morning to 10 at night/.test(card('ab-debt').en.kid) && card('ab-debt').zh.kid.includes('早上 7 時至晚上 10 時'), 'D12: ab-debt child line says morning and night (EN + 繁中), not a bare "7 to 10"');
  ok(card('ab-debt').en.law.join(' ').includes('between 7 a.m. and 10 p.m.') && card('ab-debt').zh.law.join(' ').includes('早上 7 時至晚上 10 時'), 'D12: ab-debt states the calling hours (Regulation s. 12(1))');
  // Sections: exactly what the review read (D2), EN = 繁中; HKLII honesty on the Hong Kong cards (D9/D11).
  const SECTIONS9 = { 'hk-debt': ['23(3)', '24', '24(1)', '4(1)'], 'hk-sued': ['17(1)', '19(1)', '4(1)', '8'],
    'ab-debt': ['110(2)', '111', '114', '12(1)', '3(1)', '8(2)', '9(1)'], 'ab-sued': ['3(1)'] };
  Object.keys(SECTIONS9).forEach(id => {
    const c = card(id), want = SECTIONS9[id].join('|');
    const en = [...new Set(L.sectionsEn(c.en.advanced.join(' ')))].sort().join('|'), zh = [...new Set(L.sectionsZh(c.zh.advanced.join(' ')))].sort().join('|');
    ok(en === want && zh === want, 'D12: ' + id + ' cites exactly its read sections in EN + 繁中 (' + en + ')');
    const k = clone(c); k.en.advanced.push('Also s. 999.'); k.zh.advanced.push('另見第 999 條。');
    ok(L.cardProblems(k, data.situations, NOW9).some(p => /s\. 999 but the newest review did not read it/.test(p)) && L.prepare({ situations: data.situations, cards: [k] }, NOW9).cards.length === 0, 'D12 refuses + drops: ' + id + ' citing a section its review did not read');
  });
  ['hk-debt', 'hk-sued'].forEach(id => {
    const r = L.newestSourceReview(card(id));
    ok(/HKLII versions?: .*\d{4}-\d{2}-\d{2}/.test(r.what.en) && /HKLII 版本：.*\d{4}-\d{2}-\d{2}/.test(r.what.zh) && /e-Legislation/.test(r.gaps.en) && /電子版香港法例/.test(r.gaps.zh), 'D9/D11: ' + id + ' names its HKLII versions and admits it is not the e-Legislation copy');
    const x = clone(card(id)); L.newestSourceReview(x).gaps.en = 'Nothing open.';
    ok(L.cardProblems(x, data.situations, NOW9).some(p => /HKLII/.test(p)), 'D9 refuses: ' + id + ' without the e-Legislation admission');
  });
  // A sued card past its 180-day window leaves the page.
  ok(aged('hk-sued', '2026-06-15').some(p => /overdue/.test(p)) && aged('ab-debt', '2026-06-15').some(p => /overdue/.test(p)), 'refuses: pack 4 cards 200 days old (window 180)');
  ok(Object.keys(L.PLACES).join() === 'hk,ab', 'D12 / D7: pack 4 adds situations, not a place');
})();

// --- step 10: situation pack 5 — a car accident, Hong Kong + Alberta (DECISIONS.md D13) ----------
(() => {
  const NOW10 = new Date('2027-01-01T12:00:00Z');
  const card = id => data.cards.find(c => c.id === id);
  const all = (c, l) => [c[l].oneLine, c[l].kid, c[l].mistake].concat(c[l].law, c[l].options, c[l].advanced).join(' ');
  ok(days.accident === 180, 'D13: review window — accident 180 (money limits, a brand-new Alberta system)');
  ok(data.cards.filter(c => c.situation === 'accident').map(c => c.place).sort().join() === 'ab,hk', 'D13: the accident situation exists in exactly Hong Kong + Alberta');
  const SECTIONS10 = { 'hk-accident': ['10(1)', '27(4)', '30(1)', '4(1)', '56(1)', '56(2)', '56(2A)', '56(3)', '57(1)', '6(1)'],
    'ab-accident': ['2(1)', '2.22(1)', '4', '54(1)', '73(1)', '80', '81(1)', '85(2)', '86'] }; // + 54(1), 73(1), 85(2) in D14
  Object.keys(SECTIONS10).forEach(id => {
    const c = card(id);
    ok(L.cardProblems(c, data.situations, NOW10).length === 0 && L.prepare({ situations: data.situations, cards: [c] }, NOW10).cards.length === 1, 'D13: ' + id + ' passes every rule and is shown');
    ok(c.checked === '2027-01-01' && L.sourceReviews(c).every(r => r.date === '2027-01-01') && L.sourceReviews(c).length === (id === 'ab-accident' ? 2 : 1) && !c.reviews.some(L.isReadingReview) && L.reviewDue(c, data.situations) === '2027-06-30', 'D13: ' + id + ' source review(s) dated 2027-01-01 (two for ab-accident, D14), next check due 2027-06-30');
    ok(/not yet reviewed by a lawyer/.test(L.newestSourceReview(c).by.en) && /未經律師覆核/.test(L.newestSourceReview(c).by.zh), 'D13: ' + id + ' review says it is not lawyer-reviewed');
    const want = SECTIONS10[id].join('|'), set = a => [...new Set(a)].sort().join('|');
    const en = set(L.sectionsEn(c.en.advanced.join(' '))), zh = set(L.sectionsZh(c.zh.advanced.join(' ')));
    ok(en === want && zh === want, 'D13: ' + id + ' cites exactly its read sections in EN + 繁中 (' + en + ' / ' + zh + ')');
    const k = clone(c); k.en.advanced.push('Also s. 999.'); k.zh.advanced.push('另見第 999 條。');
    ok(L.cardProblems(k, data.situations, NOW10).some(p => /s\. 999 but the newest review did not read it/.test(p)) && L.prepare({ situations: data.situations, cards: [k] }, NOW10).cards.length === 0, 'D13 refuses + drops: ' + id + ' citing a section its review did not read');
    ok(aged(id, '2026-06-15').some(p => /overdue/.test(p)), 'refuses: ' + id + ' past its 180-day window');
    ok(c.related.some(r => r.href === '#' + c.place + '-sued') && c.related.some(r => r.href === '#' + c.place + '-death'), 'D13: ' + id + ' links its place’s sued and death cards');
  });
  const hk = card('hk-accident'), ab = card('ab-accident'), rh = L.newestSourceReview(hk), ra = L.newestSourceReview(ab);
  ok(/HKLII versions?: .*\d{4}-\d{2}-\d{2}/.test(rh.what.en) && /HKLII 版本：.*\d{4}-\d{2}-\d{2}/.test(rh.what.zh), 'D9/D11: hk-accident names its HKLII versions');
  [['gaps', 'en'], ['gaps', 'zh'], ['what', 'en'], ['what', 'zh']].forEach(([f, l]) => { const x = clone(hk); L.newestSourceReview(x)[f][l] = l === 'en' ? 'Nothing open.' : '冇。';
    ok(L.cardProblems(x, data.situations, NOW10).some(p => /HKLII/.test(p)), 'D9 refuses: hk-accident without its HKLII honesty (' + f + '.' + l + ')'); });
  // The facts a reader acts on, in EN and 繁中.
  const both = (c, en, zh, name) => ok(en.test(all(c, 'en')) && zh.test(all(c, 'zh')), 'D13: ' + name + ' (EN + 繁中)');
  ok(/within 24 hours/.test(hk.en.oneLine) && /24 小時內/.test(hk.zh.oneLine) && /24 hours/.test(hk.en.kid) && /24 小時/.test(hk.zh.kid), 'D13: hk-accident states the 24-hour police report in the one-line and the child line (EN + 繁中)');
  both(hk, /3 years to sue/, /3 年時間起訴/, 'hk-accident states the 3-year injury limit (Cap. 347 s. 27)');
  ok(/6 months/.test(hk.en.oneLine) && /6 個月/.test(hk.zh.oneLine) && /2834 7472/.test(hk.en.options.join(' ')) && /2834 7472/.test(hk.zh.options.join(' ')), 'D13: hk-accident states the 6-month assistance deadline and where to ask (EN + 繁中)');
  both(hk, /Motor Insurers’ Bureau/, /香港汽車保險局/, 'hk-accident names the route for an uninsured or untraced driver');
  both(hk, /HK\$75,000/, /HK\$75,000/, 'hk-accident states the Small Claims Tribunal limit');
  both(ab, /\$6,000 or more \(it was \$5,000 before January 1, 2027\)/, /\$6,000 或以上（2027 年 1 月 1 日之前係 \$5,000）/, 'ab-accident uses the 2027 police-report threshold, not the old one');
  both(ab, /whoever caused/, /無論邊個造成/, 'ab-accident says benefits do not depend on fault');
  both(ab, /cannot sue/, /唔可以就(?:受傷|傷亡)起訴/, 'ab-accident says most injury lawsuits are gone');
  both(ab, /before January 1, 2027 stays under the old rules/, /2027 年 1 月 1 日之前嘅意外仍然跟舊規則/, 'ab-accident says older accidents keep the old rules');
  ok(/blocks scripts/.test(ra.gaps.en) && /regulations were not read/.test(ra.gaps.en) && /封鎖程式/.test(ra.gaps.zh) && /規例未讀/.test(ra.gaps.zh), 'D13: ab-accident admits the consolidated Act and regulations were not read (EN + 繁中)');
  ok(/what deadline applies to your claim/.test(ab.en.options.join(' ')) && /有咩限期/.test(ab.zh.options.join(' ')), 'D13: ab-accident sends the reader to ask for the claim deadline it could not read (EN + 繁中)');
  ok(L.isOfficialSource('https://docs.assembly.ab.ca/x.pdf') && !L.isOfficialSource('https://assembly.ab.ca.example.com/x.pdf'), 'D13: the Alberta legislature is an official host; a look-alike is not');
  // D2 gate: decimal and lettered numbers are read whole, so an unread one cannot pass as its parent section.
  ok(L.sectionsEn('s. 2.22(1); s. 56(2A). s. 24.').join() === '2.22(1),56(2A),24' && L.sectionsZh('第 2.22(1) 條；第 56(2A) 條').join() === '2.22(1),56(2A)', 'D2: decimal and lettered section numbers are read whole (EN + 繁中)');
  const d = clone(ab); d.en.advanced.push('s. 2.99(1)'); d.zh.advanced.push('第 2.99(1) 條');
  ok(L.cardProblems(d, data.situations, NOW10).some(p => /s\. 2\.99\(1\)/.test(p)), 'D2 refuses: an unread decimal section number');
  ok(Object.keys(L.PLACES).join() === 'hk,ab', 'D13 / D7: pack 5 adds a situation, not a place');
})();

// --- step 11: the Care-First Tribunal deadline on ab-accident (DECISIONS.md D14) ----------
(() => {
  const NOW11 = new Date('2027-01-01T12:00:00Z');
  const ab = data.cards.find(c => c.id === 'ab-accident'), r = L.newestSourceReview(ab);
  const txt = l => ab[l].law.concat(ab[l].options).join(' ');
  ok(/Second review, the same day/.test(r.what.en) && r === ab.reviews[0], 'D14: the later of two same-day reviews is the one the section gate reads');
  ok(/60 days from the day you receive the decision to appeal/.test(txt('en')) && /由收到決定當日起計，你有 60 日時間向 .*審裁處）上訴/.test(txt('zh')), 'D14: ab-accident prints the 60-day Tribunal deadline and when it starts (EN + 繁中)');
  ok(/count 60 days from that first letter, even if you also ask for a review/.test(txt('en')) && /由第一封信起計 60 日，就算你同時要求覆核/.test(txt('zh')), 'D14: ab-accident does not let a reader think a review stops the clock (EN + 繁中)');
  ok(['780-415-4538', '$75', '$100'].every(x => txt('en').includes(x) && txt('zh').includes(x)) && /If you are late, appeal anyway/.test(txt('en')) && /遲咗都要照上訴/.test(txt('zh')), 'D14: ab-accident gives the Tribunal phone, the fee and the late-appeal route (EN + 繁中)');
  ok(/being charged is not enough/.test(txt('en')) && /只係被檢控並不足夠/.test(txt('zh')), 'D14: ab-accident says a charge alone does not open a lawsuit (EN + 繁中)');
  // The claim deadline was not read in an official text: the card must say so and print no number for it.
  ok(/We could not confirm it/.test(txt('en')) && /未能確認係幾耐/.test(txt('zh')) && /NOT confirmed/.test(r.gaps.en) && /未能確認/.test(r.gaps.zh), 'D14: ab-accident says the claim deadline is not confirmed (EN + 繁中)');
  const claim = l => txt(l).split(/(?<=[.。])\s*/).filter(s => l === 'en' ? /claim benefits|deadline applies/.test(s) : /申領福利|申索有咩限期/.test(s)).join(' ');
  ok(claim('en') && claim('zh') && !/\d/.test(claim('en') + claim('zh')), 'D14: no number stands beside the unconfirmed claim deadline');
  const urls = ab.sources.map(s => s.url).join(' ');
  ok(/spf-no-1-owners-automobile-policy\.pdf/.test(urls) && /ACT-Tribunal-Rules\.pdf/.test(urls), 'D14: both official texts behind the 60 days are linked on the card');
  ok(L.isOfficialSource('https://carefirsttribunal.ca/how-it-works/') && !L.isOfficialSource('https://getcarefirst.ca/x') && !L.isOfficialSource('https://carefirsttribunal.ca.example.com/x'), 'D14: the Tribunal is an official host; a look-alike or a private guide is not');
  const old = clone(ab); old.reviews.shift();
  ok(L.cardProblems(old, data.situations, NOW11).some(p => /s\. 73\(1\) but the newest review did not read it/.test(p)), 'D14 refuses: the new sections without the review that read them');
})();

// --- step 7: the reading layer for ages 3 to 90 (DECISIONS.md D10) -----------------------
data.cards.forEach(c => ['en', 'zh'].forEach(l => {
  ok(typeof c[l].kid === 'string' && c[l].kid.trim() && Array.from(c[l].kid).length <= L.KID_MAX[l], 'D10: ' + l + ' ' + c.id + ' has a child line within ' + L.KID_MAX[l] + ' characters');
  ok(L.renderCard(c, l, false).includes('<span class="kid-label">' + L.esc(L.UI[l].kid + L.UI[l].colon) + '</span>' + L.esc(c[l].kid) + '</p>'), 'D10: ' + l + ' ' + c.id + ' renders its child line');
}));
ok(L.KID_MAX.en <= 130 && L.KID_MAX.zh <= 50, 'D10: the child line stays short (EN ≤ 130, 繁中 ≤ 50 characters)');
ok(data.cards.every(c => { const h = L.renderCard(c, 'en', false); return h.indexOf('class="one-line"') < h.indexOf('class="kid"') && h.indexOf('class="kid"') < h.indexOf('<h4>'); }), 'D10: the child line sits under the one-line, above the law');
(() => {
  const kidRefused = (id, mut, name) => { const c = clone(data.cards.find(k => k.id === id)); mut(c);
    ok(L.cardProblems(c, data.situations, NOW).some(p => /kid/.test(p)), 'D10 refuses: ' + name);
    ok(L.prepare({ situations: data.situations, cards: [c] }, NOW).cards.length === 0, 'D10 drops: ' + name); };
  kidRefused('hk-deposit', c => { delete c.en.kid; }, 'card without an EN child line');
  kidRefused('hk-deposit', c => { c.zh.kid = ' '; }, 'card with a blank 繁中 child line');
  kidRefused('ab-fired', c => { c.en.kid = 'x'.repeat(L.KID_MAX.en + 1); }, 'EN child line over the length limit');
  kidRefused('ab-fired', c => { c.zh.kid = '字'.repeat(L.KID_MAX.zh + 1); }, '繁中 child line over the length limit');
  kidRefused('hk-deposit', c => { c.en.kid = 'You can claim up to HK$90,000 at a small court.'; }, 'EN child line with a money figure not on the card');
  kidRefused('hk-deposit', c => { c.zh.kid = '業主要喺 30 日內還按金。'; }, '繁中 child line with a day count not on the card');
  kidRefused('ab-deposit', c => { c.en.kid = 'The landlord has three weeks to pay you back.'; }, 'EN child line with a spelled-out number not on the card');
  kidRefused('ab-deposit', c => { c.zh.kid = '業主有三個星期還按金。'; }, '繁中 child line with a Chinese-numeral period not on the card');
  kidRefused('hk-sale', c => { c.en.kid = c.en.oneLine; }, 'child line that only repeats the one-line');
  const fine = clone(data.cards.find(k => k.id === 'hk-sale')); fine.en.kid = 'A small court can help with claims up to HK$75,000.';
  ok(L.kidProblems(fine).length === 0, 'D10: a figure already on the card is allowed in the child line');
  ok(L.figures('within 10 days, HK$75,000, two people', 'en').join() === '10,75000,two' && L.figures('14 日內、HK$75,000、分開一年', 'zh').join() === '14,75000,一年', 'D10: figures() reads digits, money and number words');
  const x = clone(good); x.en.kid = '<img src=x onerror=alert(1)>';
  ok(!L.renderCard(x, 'en', false).includes('<img'), 'D10: the child line is escaped');
})();
// D10: the wording review is logged, but it is not a source check: it does not move `checked`, the due date or the D7 count.
data.cards.forEach(c => {
  const reading = c.reviews.filter(L.isReadingReview);
  if (bornBeforeD10(c)) ok(reading.length >= 1 && reading.every(r => r.date >= '2026-12-09' && !r.against), 'D10: ' + c.id + ' logs the wording check (dated, no source claimed)');
  ok(L.newestSourceReview(c).date === c.checked && !L.isReadingReview(L.newestSourceReview(c)), 'D10: ' + c.id + ' checked date is its newest source review, not the wording check');
});
(() => {
  const c = clone(data.cards.find(k => k.id === 'hk-deposit'));
  ok(c.reviews.length === 2 && L.sourceReviews(c).length === 1, 'D10: a wording check does not count toward the D7 re-check (2 reviews, 1 source review)');
  ok(L.reviewDue(c, data.situations) === '2027-06-04', 'D10: the wording check does not restart the review window');
  const readRefused = (mut, name) => { const k = clone(c); const r = k.reviews.find(L.isReadingReview); mut(r, k);
    ok(L.cardProblems(k, data.situations, NOW).length > 0, 'D10 refuses: ' + name); };
  readRefused(r => { r.against = [c.sources[0].url]; }, 'a wording check that claims a source');
  readRefused(r => { r.gaps.en = 'Nothing open.'; }, 'a wording check that does not say the sources were not re-read (EN)');
  readRefused(r => { r.gaps.zh = '冇未核實項目。'; }, 'a wording check that does not say the sources were not re-read (繁中)');
  readRefused(r => { r.scope = 'skim'; }, 'a review with an unknown scope');
  readRefused(r => { r.date = '2027-01-10'; }, 'a wording check dated in the future');
  readRefused(r => { delete r.by; }, 'a wording check without who checked');
  readRefused((r, k) => { k.reviews = [r]; }, 'a card whose only review is a wording check');
  readRefused((r, k) => { k.checked = r.date; }, 'checked moved to the wording-check date');
  const asSource = clone(c); delete asSource.reviews.find(L.isReadingReview).scope;
  ok(L.cardProblems(asSource, data.situations, NOW).length > 0, 'D10 refuses: a wording check passed off as a source review (no against, no checked move)');
  ['en', 'zh'].forEach(l => { const h = L.renderCard(c, l, false);
    ok(h.includes('data-review-scope="reading"') && h.includes(L.esc(L.UI[l].reading)) && h.includes(L.esc(L.UI[l].ownText)), 'D10: ' + l + ' the wording check is labelled as such in the card log'); });
})();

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
ok(I.en.status.includes('a line a child can follow') && I.zh.status.includes('小朋友都睇得明'), 'STATUS pill names the reading layer (D10)');
ok(I.en.status.includes('next-check date') && I.zh.status.includes('下次核實限期'), 'STATUS pill names the next-check date (D8)');
ok(/Grilling was done on 2026-12-07/.test(I.en.statusBody) && I.zh.statusBody.includes('2026-12-07 完成'), 'STATUS body records the grilling decisions');
ok(I.en.statusBody.includes('every 180 days') && I.zh.statusBody.includes('每 180 日'), 'STATUS body states the review cadence the data enforces');
ok(/^Grilling — done 2026-12-07/.test(I.en.road[2]) && /^Grilling — 2026-12-07 完成/.test(I.zh.road[2]), 'ROADMAP item 3 (grilling) marked done');
ok(I.en.road.length === 12 && I.zh.road.length === 12 && /lawyer/.test(I.en.road[11]) && /律師/.test(I.zh.road[11]), 'ROADMAP keeps the open lawyer-review question last');
ok(/^Situation pack 2 — done 2026-12-08/.test(I.en.road[3]) && /^第二批處境 — 2026-12-08 完成/.test(I.zh.road[3]), 'ROADMAP item 4 (situation pack 2) marked done');
ok(/^Situation pack 3 — done 2026-12-08/.test(I.en.road[4]) && /^第三批處境 — 2026-12-08 完成/.test(I.zh.road[4]), 'ROADMAP item 5 (situation pack 3) marked done');
ok(/^Grilling round 2 — done 2026-12-08/.test(I.en.road[5]) && /^第二輪 grilling — 2026-12-08 完成/.test(I.zh.road[5]), 'ROADMAP item 6 (grilling round 2) marked done');
ok(/^Reading layer for ages 3 to 90 — done 2026-12-09/.test(I.en.road[6]) && /^3 至 90 歲閱讀層 — 2026-12-09 完成/.test(I.zh.road[6]), 'ROADMAP item 7 (reading layer) marked done');
ok(/^Hong Kong section numbers — done 2026-12-09/.test(I.en.road[7]) && /^香港條文編號 — 2026-12-09 完成/.test(I.zh.road[7]), 'ROADMAP item 8 (HK section numbers via HKLII, D7 item 2) marked done');
ok(/^Situation pack 4 — done 2026-12-09/.test(I.en.road[8]) && /^第四批處境 — 2026-12-09 完成/.test(I.zh.road[8]), 'ROADMAP item 9 (situation pack 4, D12) marked done');
ok(/^Situation pack 5 — done 2027-01-01/.test(I.en.road[9]) && /^第五批處境 — 2027-01-01 完成/.test(I.zh.road[9]), 'ROADMAP item 10 (situation pack 5, D13) marked done');
ok(/^Next — confirm the Care-First claim deadline/.test(I.en.road[10]) && /^下一步 — 喺規例原文確認 Care-First 申索限期/.test(I.zh.road[10]), 'ROADMAP names the next step (the Care-First claim deadline, then the first re-checks)');
ok(/Situation pack 5 went live on 2027-01-01/.test(I.en.statusBody) && I.zh.statusBody.includes('第五批處境已於 2027-01-01 上線') && /a car accident/.test(I.en.status) && I.zh.status.includes('交通意外'), 'STATUS records situation pack 5 (D13) as live');
ok(/Next: confirm the Care-First claim deadline/.test(I.en.statusBody) && I.zh.statusBody.includes('下一步：喺規例原文確認 Care-First 申索限期') && /gained the 60-day deadline/.test(I.en.statusBody) && I.zh.statusBody.includes('60 日限期') && !/Next: a car accident/.test(I.en.statusBody + I.en.status) && !/下一步：交通意外/.test(I.zh.status), 'STATUS names the next step, no longer "a car accident"');
ok(/Situation pack 4 went live on 2026-12-09/.test(I.en.statusBody) && I.zh.statusBody.includes('第四批處境已於 2026-12-09 上線') && /debt collector/.test(I.en.status) && I.zh.status.includes('收數公司'), 'STATUS records situation pack 4 (D12) as live');
ok(/section numbers went live on 2026-12-09/.test(I.en.statusBody) && I.zh.statusBody.includes('香港條文編號已於 2026-12-09 上線') && !/Next: Hong Kong section numbers/.test(I.en.statusBody) && !I.zh.statusBody.includes('下一步：經 HKLII 補香港'), 'STATUS records HK section numbers as live, no longer next');
ok(/cite sections/.test(I.en.status) && I.zh.status.includes('已引到條號'), 'STATUS pill names the HK section numbers');
ok(!/Next: the reading layer/.test(I.en.statusBody) && !I.zh.statusBody.includes('下一步：3 至 90 歲閱讀層') && /reading layer went live on 2026-12-09/.test(I.en.statusBody) && I.zh.statusBody.includes('閱讀層已於 2026-12-09 上線'), 'STATUS records the reading layer as live, no longer next');
ok(!/Next: a second round of grilling/.test(I.en.statusBody) && !I.zh.statusBody.includes('下一步：第二輪 grilling'), 'STATUS no longer lists grilling round 2 as next');
ok(/review-due\.json/.test(I.en.statusBody) && I.zh.statusBody.includes('review-due.json'), 'STATUS body points at the published due dates');
ok(!/Next: marriage or divorce/.test(I.en.statusBody) && !I.zh.statusBody.includes('下一步：結婚或離婚'), 'STATUS no longer lists pack 3 as only "next"');
const dec = fs.readFileSync(path.join(__dirname, 'DECISIONS.md'), 'utf8');
['D1', 'D2', 'D3', 'D4', 'D7', 'D8', 'D9', 'D10', 'D11', 'D12', 'D13', 'D14'].forEach(d => ok(new RegExp('^## ' + d + ' ', 'm').test(dec), 'DECISIONS.md records ' + d));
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
  const c = clone(good); c.sources[0].url = 'https://www.clic.org.hk/"onmouseover="alert(1)'; c.reviews.forEach(r => { if (r.against) r.against = r.against.map(u => u === good.sources[0].url ? c.sources[0].url : u); });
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

// --- T17 (conv-463): a card on the list is a preview; the full card opens in place ------------------
(() => {
  const surface = h => h.replace(/<details class="card-full"[\s\S]*<\/details>/, '');
  data.cards.forEach(c => ['en', 'zh'].forEach(l => {
    const h = L.renderCard(c, l, false, data.situations), u = L.UI[l], s = surface(h);
    ok(/<details class="card-full" data-card-full><summary>/.test(h) && h.includes('<summary>' + L.esc(u.full) + '</summary>'), 'T17: ' + l + ' ' + c.id + ' has a closed full-card control');
    ok(!/<h4>|class="sources|class="review-log"|class="not-advice"|data-next-check/.test(s), 'T17: ' + l + ' ' + c.id + ' keeps law, options, sources, review log and the long disclaimer behind the open control');
    ok(s.includes('class="one-line"') && (!c[l].kid || s.includes('data-kid')), 'T17: ' + l + ' ' + c.id + ' preview shows its one line and its child line');
    ok(s.includes('data-card-foot') && s.includes('datetime="' + c.checked + '"') && s.includes(L.esc(u.notAdviceShort)), 'T17: ' + l + ' ' + c.id + ' preview still shows its checked date and "not legal advice"');
    ok(!/card-foot[^"]*preview|class="[^"]*preview/.test(h), 'T17: ' + l + ' ' + c.id + ' uses no "preview" class (it would make design-lint judge the footer instead of the card)');
  }));
  const dl = L.renderSituations(P, { place: 'all', card: 'hk-debt' }, 'en');
  ok(/<article class="law-card is-open" id="hk-debt"/.test(dl) && /id="hk-debt"[\s\S]*?<details class="card-full" open/.test(dl), 'T17: a deep-linked card renders open (full card shown, one line unclamped)');
  ok((dl.match(/law-card is-open/g) || []).length === 1, 'T17: only the deep-linked card renders open');
  ok(/\.law-card details:not\(\[open\]\)>:not\(summary\)\{display:none\}/.test(html), 'T17: closed details hide their body with display:none (Chrome still reports text rects otherwise)');
  ok(/\.law-card:not\(\.is-open\) \.one-line\{[^}]*line-clamp:4[^}]*overflow:hidden/.test(html), 'T17: the preview one line is clamped to 4 lines');
  ok(/addEventListener\("toggle"[\s\S]{0,200}classList\.toggle\("is-open", d\.open\)/.test(html), 'T17: opening the full card unclamps the one line');
  ok(/querySelectorAll\("details:not\(\.review-log\)"\)/.test(html), 'T17: following a #card link opens that card');
})();

// --- T3 (conv-411): app icons — artwork ~66% centred on black, a maskable icon of its own ----------
// Made by scripts/make-icons.mjs. Decodes the PNGs here (8-bit RGB/RGBA, non-interlaced) so a hand-swapped
// full-bleed icon or a manifest that drops the maskable entry fails offline, not only in the fleet lint.
(() => {
  const zlib = require('zlib');
  function png(file) {
    const b = fs.readFileSync(path.join(__dirname, file));
    if (b.toString('latin1', 1, 4) !== 'PNG') return null;
    let o = 8, w, h, ch, idat = [];
    while (o < b.length) {
      const len = b.readUInt32BE(o), type = b.toString('latin1', o + 4, o + 8), d = b.subarray(o + 8, o + 8 + len);
      if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); if (d[8] !== 8 || d[12] !== 0) return { w, h }; ch = { 2: 3, 6: 4 }[d[9]]; if (!ch) return { w, h }; }
      if (type === 'IDAT') idat.push(d);
      o += 12 + len;
    }
    const raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * ch, px = Buffer.alloc(h * stride);
    for (let y = 0; y < h; y++) {
      const f = raw[y * (stride + 1)], row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
      for (let x = 0; x < stride; x++) {
        const a = x >= ch ? px[y * stride + x - ch] : 0, up = y ? px[(y - 1) * stride + x] : 0, c = y && x >= ch ? px[(y - 1) * stride + x - ch] : 0;
        const p = a + up - c, pr = Math.abs(p - a) <= Math.abs(p - up) && Math.abs(p - a) <= Math.abs(p - c) ? a : Math.abs(p - up) <= Math.abs(p - c) ? up : c;
        px[y * stride + x] = (row[x] + [0, a, up, (a + up) >> 1, pr][f]) & 255;
      }
    }
    const dark = (x, y) => { const i = y * stride + x * ch; return px[i] < 40 && px[i + 1] < 40 && px[i + 2] < 40 && (ch < 4 || px[i + 3] > 250); };
    let x0 = w, y0 = h, x1 = -1, y1 = -1, ring = 0, n = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!dark(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
      if (x === 0 || y === 0 || x === w - 1 || y === h - 1) { n++; if (dark(x, y)) ring++; }
    }
    return { w, h, ring: ring / n, cover: x1 < 0 ? 0 : Math.max((x1 - x0 + 1) / w, (y1 - y0 + 1) / h), off: x1 < 0 ? 0 : Math.max(Math.abs((x0 + x1) / 2 - w / 2) / w, Math.abs((y0 + y1) / 2 - h / 2) / h) };
  }
  let man = null;
  try { man = JSON.parse(fs.readFileSync(path.join(__dirname, 'site.webmanifest'), 'utf8')); } catch (e) {}
  ok(man && Array.isArray(man.icons), 'T3: site.webmanifest parses and lists icons');
  const icons = (man && man.icons) || [];
  const mask = icons.filter(i => /maskable/.test(i.purpose || '')), any = icons.filter(i => !/maskable/.test(i.purpose || ''));
  ok(mask.length > 0, 'T3: manifest lists an icon with purpose "maskable"');
  ok(mask.every(m => !any.some(a => a.src === m.src)), 'T3: the maskable icon is its own file, not the regular icon');
  ok(/rel="manifest" href="\/site\.webmanifest"/.test(fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8')), 'T3: index.html links the manifest');
  icons.concat([{ src: '/apple-touch-icon.png' }]).forEach(i => {
    const f = i.src.replace(/^\//, ''), kind = /maskable/.test(i.purpose || '') ? 'maskable' : 'any';
    const p = fs.existsSync(path.join(__dirname, f)) ? png(f) : null;
    ok(p && p.ring !== undefined, 'T3: ' + f + ' exists and decodes as an 8-bit PNG');
    if (!p || p.ring === undefined) return;
    if (i.sizes) ok(i.sizes === p.w + 'x' + p.h, 'T3: ' + f + ' is ' + i.sizes + ' as declared (' + p.w + 'x' + p.h + ')');
    const [lo, hi] = kind === 'maskable' ? [0.35, 0.8] : [0.5, 0.82];
    ok(p.ring >= 0.97, 'T3: ' + f + ' has a black surround (' + (p.ring * 100).toFixed(0) + '% of the edge)');
    ok(p.cover >= lo && p.cover <= hi, 'T3: ' + f + ' (' + kind + ') artwork covers ' + (p.cover * 100).toFixed(0) + '% (' + lo * 100 + '–' + hi * 100 + '%)');
    ok(p.off <= 0.05, 'T3: ' + f + ' artwork is centred (off by ' + (p.off * 100).toFixed(1) + '%)');
  });
})();

// --- coverage burn 2026-12-14: paths that had no test ----------------------------------------------
// The page boot script (index.html inline <script>) ran in no test: a syntax error or a broken call there
// leaves the static pre-render in place, so the page looks fine while the language switch, the place
// filter and deep links are dead. Here it runs in a vm against a minimal fake DOM with the real law.js + cards.js.
(() => {
  const vm = require('vm');
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  ok(inline.length >= 2, 'page: index.html has its inline boot + analytics scripts');
  inline.forEach((src, i) => ok(!throws(() => new vm.Script(src)), 'page: inline script ' + i + ' compiles (a syntax error kills the page script silently)'));
  const boot = inline.find(s => /OpenLaw\.prepare\(OPENLAW_CARDS\)/.test(s));
  ok(!!boot, 'page: the boot script is found');
  if (!boot) return;
  function run(search, hash, stored) {
    const els = {}, docHandlers = {};
    const el = id => els[id] || (els[id] = { id, innerHTML: '', textContent: '', attrs: {}, handlers: {}, scrolled: false,
      setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return this.attrs[k]; },
      addEventListener(t, f) { this.handlers[t] = f; }, querySelectorAll() { return []; }, scrollIntoView() { this.scrolled = true; } });
    const ids = ['filter', 'cards', 'review-log', 'what', 'road', 'btn-en', 'btn-zh'];
    const store = { 'openlaw-lang': stored }, urls = [];
    const ctx = {
      OpenLaw: L, OPENLAW_CARDS: clone(data),
      location: { search, hash, pathname: '/' },
      history: { replaceState(a, b, u) { urls.push(u); } },
      localStorage: { getItem: k => store[k] || null, setItem(k, v) { store[k] = v; } },
      document: {
        documentElement: { lang: '' },
        querySelectorAll: () => [],
        getElementById: id => ids.includes(id) || (els.cards && els.cards.innerHTML.includes('id="' + id + '"')) ? el(id) : null
      },
      addEventListener(t, f) { docHandlers[t] = f; }
    };
    ctx.window = ctx;
    vm.runInNewContext(boot, ctx);
    return { els, ctx, urls, store, docHandlers };
  }
  const en = run('', '', null);
  const cardsN = (en.els.cards.innerHTML.match(/<article class="law-card/g) || []).length;
  ok(cardsN === P.cards.length && cardsN > 0, 'page: boot renders every valid card (' + cardsN + ' of ' + P.cards.length + ')');
  ok(en.ctx.document.documentElement.lang === 'en' && en.els['btn-en'].attrs['aria-pressed'] === 'true' && en.els['btn-zh'].attrs['aria-pressed'] === 'false', 'page: default language is English, EN button pressed');
  ok(en.els.filter.innerHTML.includes('data-place-filter="hk"') && en.els['review-log'].innerHTML.includes('review-log-all'), 'page: boot renders the place filter and the review log');
  ok(en.urls[en.urls.length - 1] === '/', 'page: an English, all-places page keeps a clean URL');
  // Language: ?lang=zh beats the stored choice; the stored choice is used when the URL says nothing.
  const zh = run('?lang=zh', '', 'en');
  ok(zh.ctx.document.documentElement.lang === 'zh-Hant' && zh.els.cards.innerHTML.includes(L.esc(L.UI.zh.full)) && zh.store['openlaw-lang'] === 'zh', 'page: ?lang=zh renders 繁中, sets lang=zh-Hant and remembers it');
  ok(run('', '', 'zh').ctx.document.documentElement.lang === 'zh-Hant', 'page: a stored 繁中 choice is used when the URL names no language');
  ok(run('', '', 'fr').ctx.document.documentElement.lang === 'en', 'page: an unknown stored language falls back to English');
  // Language buttons switch the rendered cards.
  en.els['btn-zh'].handlers.click();
  ok(en.els.cards.innerHTML.includes(L.esc(L.UI.zh.full)) && en.urls[en.urls.length - 1] === '/?lang=zh', 'page: the 繁中 button re-renders the cards and writes ?lang=zh');
  en.els['btn-en'].handlers.click();
  ok(en.els.cards.innerHTML.includes(L.esc(L.UI.en.full)) && en.urls[en.urls.length - 1] === '/', 'page: the EN button switches back and drops lang from the URL');
  // Place filter click.
  let prevented = false;
  const a = { getAttribute: () => 'ab' };
  en.els.filter.handlers.click({ target: { closest: () => a }, preventDefault() { prevented = true; } });
  const abN = (en.els.cards.innerHTML.match(/data-place="ab"/g) || []).length, hkN = (en.els.cards.innerHTML.match(/data-place="hk"/g) || []).length;
  ok(prevented && abN === P.cards.filter(c => c.place === 'ab').length && hkN === 0, 'page: clicking the Alberta filter shows only Alberta cards');
  ok(en.urls[en.urls.length - 1] === '/?place=ab' && /data-place-filter="ab" aria-pressed="true"/.test(en.els.filter.innerHTML), 'page: the filter click writes ?place=ab and marks Alberta pressed');
  ok(!throws(() => en.els.filter.handlers.click({ target: { closest: () => null }, preventDefault() {} })), 'page: a click on the filter bar outside a button is ignored');
  // Deep link: ?place=hk#hk-debt opens that card and scrolls to it.
  const dl = run('?place=hk', '#hk-debt', null);
  ok(/<article class="law-card is-open" id="hk-debt"/.test(dl.els.cards.innerHTML) && dl.els['hk-debt'] && dl.els['hk-debt'].scrolled, 'page: a #card deep link renders that card open and scrolls to it');
  ok(dl.urls[dl.urls.length - 1] === '/?place=hk#hk-debt', 'page: the deep link keeps its place and hash in the URL');
  ok(!throws(() => run('?utm=%', '#nope-card', null)), 'page: boot survives a malformed query and a hash for a card that does not exist');
})();
(() => { // the boot script without law.js: the pre-rendered cards must not be wiped
  const vm = require('vm');
  const boot = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => /OpenLaw\.prepare\(OPENLAW_CARDS\)/.test(s));
  if (!boot) return;
  const els = {}, el = id => els[id] || (els[id] = { innerHTML: 'PRERENDERED', textContent: '', setAttribute() {}, getAttribute() {}, addEventListener() {}, querySelectorAll: () => [], scrollIntoView() {} });
  const ctx = { location: { search: '?place=ab', hash: '', pathname: '/' }, history: { replaceState() {} }, localStorage: { getItem: () => null, setItem() {} },
    document: { documentElement: {}, querySelectorAll: () => [], getElementById: el }, addEventListener() {} };
  ctx.window = ctx;
  let err = null;
  try { vm.runInNewContext(boot, ctx); } catch (e) { err = e; }
  ok(!err, 'page: boot without law.js does not throw (' + (err && err.message) + ')');
  ok(['cards', 'filter', 'review-log'].every(id => el(id).innerHTML === 'PRERENDERED'), 'page: without law.js the static pre-rendered cards, filter and review log are left in place');
})();

// D10 figures(): every English number word a child line could use must count as a figure, or the
// "no new figure" rule lets "eighteen" through when the card never says 18.
(() => {
  const words = ['thirteen', 'fourteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'seventy', 'eighty'];
  const missing = words.filter(w => L.figures('within ' + w + ' days', 'en').length === 0);
  known(missing.length === 0, 'D10: figures() does not count the English number words ' + missing.join(', ') + ' — a child line can state a figure the card never states');
  const c = clone(data.cards.find(k => k.id === 'hk-deposit')); c.en.kid = 'The landlord must give it back within eighteen days.';
  known(L.cardProblems(c, data.situations, NOW).some(p => /kid/.test(p)), 'D10: a child line saying "eighteen days" on a card that never says 18 is accepted (hk-deposit)');
  ok(L.figures('within 99 days', 'en').join() === '99', 'D10: a digit figure in a child line is still caught (control for the known bug above)');
})();

// D2 section rule: a section cited in words ("section 12") with a Chinese-numeral 繁中 cite (「第十二條」) is not
// parsed at all, so the card passes D2 (section must have been read) and D9 (its gaps say no section was read).
(() => {
  ok(L.sectionsEn('s. 12').join() === '12' && L.sectionsZh('第 12 條').join() === '12', 'D2: the abbreviated forms are parsed (control)');
  known(L.sectionsEn('section 12 and sections 13, 14').join() === '12,13,14', 'D2: sectionsEn ignores spelled-out "section 12" / "sections 13, 14"');
  known(L.sectionsZh('第十二條').join() === '12' || L.sectionsZh('第十二條').length > 0, 'D2: sectionsZh ignores a Chinese-numeral cite 「第十二條」');
  known(L.sectionsZh('第 22(1) 及 23 條').length === 2, 'D2: sectionsZh drops a cite joined with 及 (「第 22(1) 及 23 條」)');
  const c = clone(data.cards.find(k => k.id === 'hk-deposit'));
  c.en.advanced.push('Landlord and Tenant (Consolidation) Ordinance, section 12 — made up for this test.');
  c.zh.advanced.push('《業主與租客(綜合)條例》第十二條 — 本測試虛構。');
  known(L.cardProblems(c, data.situations, NOW).some(p => /section|s\. 12/.test(p)), 'D2: hk-deposit with an unread "section 12" / 「第十二條」 added passes every rule, while its newest review says no section was read');
})();

// Bridges: an allowed bridge host with a quote in its path must stay inert in the rendered href.
(() => {
  const c = clone(data.cards.find(k => Array.isArray(k.related) && k.related.length));
  c.related[0].href = 'https://dawnstudio.app/"onmouseover="alert(1)';
  ok(L.isBridge(c.related[0].href), 'bridge with a quote in its path is still a dawnstudio.app bridge (so escaping must hold)');
  const h = L.renderCard(c, 'en', false);
  ok(!h.includes('"onmouseover="') && h.includes('&quot;onmouseover=&quot;'), 'quote in a bridge href is escaped in href and data-related');
  ok(!L.isBridge('https://evil-dawnstudio.app/') && !L.isBridge('https://dawnstudio.app.evil.example/') && !L.isBridge('http://dawnstudio.app/') && !L.isBridge('#Hk-will'),
    'bridge refuses look-alike hosts, plain http and a #hash that is not a card id');
})();

// Reading review (D10) edges the rule set names but no test hit.
(() => {
  const base = clone(data.cards.find(k => k.reviews.some(L.isReadingReview)));
  const mut = f => { const c = clone(base); f(c.reviews.find(L.isReadingReview), c); return L.cardProblems(c, data.situations, NOW); };
  ok(mut(r => { r.scope = 'wording'; }).some(p => /scope/.test(p)), 'refuses: a review scope other than "reading"');
  ok(mut(r => { r.date = '2099-01-01'; }).some(p => /future/.test(p)), 'refuses: a reading review dated in the future');
  ok(mut(r => { r.fixed = { en: 'x' }; }).some(p => /fixed/.test(p)), 'refuses: a reading review whose fixed has no 繁中');
  ok(mut((r, c) => { c.reviews = c.reviews.filter(L.isReadingReview); }).some(p => /at least one review against its sources/.test(p)), 'refuses: a card whose only review is a reading review');
  ok(mut(r => { r.date = '2026-12-08'; }).every(p => !/checked .* must equal/.test(p)), 'a reading review newer than checked does not move checked');
})();

// --- coverage burn 2026-12-21: paths that had no test ----------------------------------------------
// Dates: a day that does not exist (30 February) is a typo, not a date. `checked` drives the review window.
(() => {
  ok(!L.validDate('2026-02-32') && !L.validDate('2026-00-10') && !L.validDate('2026-12-00'), 'validDate refuses day 32, month 0, day 0 (control)');
  known(!['2026-02-30', '2026-04-31', '2025-02-29'].some(L.validDate), 'validDate accepts days that do not exist (2026-02-30, 2026-04-31, 2025-02-29) — they roll over to the next month');
  const c = clone(data.cards.find(k => k.id === 'hk-deposit'));
  L.sourceReviews(c).forEach(r => { r.date = '2026-11-31'; }); c.checked = '2026-11-31';
  known(L.cardProblems(c, data.situations, NOW).some(p => /YYYY-MM-DD/.test(p)), 'a card checked on "2026-11-31" passes every rule and is shown with that date');
})();

// Rule branches no test reached.
(() => {
  ok(L.situationProblems({ id: 'Deposit 1' }).some(p => /lowercase/.test(p)) && L.situationProblems(null).length > 0, 'situation id with capitals / digits, or no situation, is a problem');
  const base = data.cards.find(k => k.reviews.some(L.isReadingReview));
  const src = f => { const c = clone(base); f(L.newestSourceReview(c), c); return L.cardProblems(c, data.situations, NOW); };
  const rd = f => { const c = clone(base); f(c.reviews.find(L.isReadingReview)); return L.cardProblems(c, data.situations, NOW); };
  ok(rd(r => { r.date = '9 Dec 2026'; }).some(p => /date must be/.test(p)), 'refuses: a reading review with a malformed date');
  ok(rd(r => { r.what = { en: 'x' }; }).some(p => /what was checked/.test(p)), 'refuses: a reading review whose what has no 繁中');
  ok(rd(r => { delete r.gaps; }).some(p => /sources were not re-read/.test(p)), 'refuses: a reading review with no gaps at all (no crash)');
  ok(src(r => { delete r.what; }).some(p => /what was checked/.test(p)), 'refuses: a source review with no what (no crash)');
  ok(src((r, c) => { delete c.sources; }).some(p => /at least one source/.test(p)), 'refuses: a card with no sources list (no crash)');
  const hk = L.hkliiProblems({ against: ['https://www.hklii.hk/en/legis/ord/232'] });
  ok(hk.length === 2, 'D9: an HKLII review with neither what nor gaps breaks both HKLII rules, without a crash');
  ok(L.dueSoon(null).length === 0 && L.dueSoon({ cards: [] }).length === 0, 'D8: dueSoon of no data is empty, not a crash');
  const all = L.dueSoon(data, NOW, 400);
  ok(all.length === data.cards.length && all.every((x, i) => !i || all[i - 1].due <= x.due), 'D8: dueSoon takes a longer lead time and stays soonest first');
  const c = clone(good); L.newestSourceReview(c).against = ['https://www.clic.org.hk/not-on-the-card'];
  ok(L.renderReviews(c, 'en').includes('>https://www.clic.org.hk/not-on-the-card</a>'), 'review log falls back to the URL when a source has no label');
})();

// In a browser there is no `module`: law.js and cards.js must set the two globals the page script reads.
(() => {
  const vm = require('vm'), ctx = {}; ctx.window = ctx;
  ['cards.js', 'law.js'].forEach(f => vm.runInNewContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), ctx));
  ok(ctx.OPENLAW_CARDS && ctx.OPENLAW_CARDS.cards.length === data.cards.length, 'browser: cards.js sets window.OPENLAW_CARDS');
  ok(ctx.OpenLaw && Object.keys(L).every(k => k in ctx.OpenLaw), 'browser: law.js sets window.OpenLaw with the whole API');
  ok(ctx.OpenLaw && ctx.OpenLaw.prepare(ctx.OPENLAW_CARDS, NOW).cards.length === data.cards.length, 'browser: the globals work together — every card is valid there too');
})();

// `node prerender.js` itself (the write step), run on a copy: a stale page and due list become the shipped ones.
(() => {
  if (process.env.OPENLAW_NESTED) return; // the parent run already did this; see selfGate()
  const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'openlaw-prerender-'));
  try {
    ['law.js', 'cards.js', 'prerender.js'].forEach(f => fs.copyFileSync(path.join(__dirname, f), path.join(dir, f)));
    fs.writeFileSync(path.join(dir, 'index.html'), html.replace(/(<!--cards:start-->)[\s\S]*(<!--cards:end-->)/, '$1STALE$2').replace(/(<!--reviews:start-->)[\s\S]*(<!--reviews:end-->)/, '$1STALE$2'));
    const r = require('child_process').spawnSync(process.execPath, ['prerender.js'], { cwd: dir, encoding: 'utf8' });
    ok(r.status === 0 && r.stdout.includes('prerendered ' + data.cards.length + ' cards'), 'prerender CLI exits 0 and reports the card count');
    ok(fs.readFileSync(path.join(dir, 'index.html'), 'utf8') === html, 'prerender CLI rebuilds index.html byte for byte from stale markers');
    ok(fs.readFileSync(path.join(dir, 'review-due.json'), 'utf8') === fs.readFileSync(path.join(__dirname, 'review-due.json'), 'utf8'), 'prerender CLI writes review-due.json');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
})();

const inlineScript = re => [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(s => re.test(s));
// Runs the analytics script for one fake visitor: { DA, win, doc, store }, with the page's own listeners in win and doc.
function visitor(src, store, { href, search, hash, navigator, fetch }) {
  const win = {}, doc = {}, host = 'openlaw.dawnstudio.app';
  const ctx = { URL, Date, setInterval: () => 1, clearInterval() {}, innerWidth: 1200, navigator, fetch,
    crypto: { randomUUID: () => crypto.randomUUID() },
    location: { href, origin: 'https://' + host, host, pathname: '/', search, hash },
    localStorage: { getItem: k => k in store ? store[k] : null, setItem(k, v) { store[k] = v; }, removeItem(k) { delete store[k]; } },
    Blob: function (parts) { this.text = parts.join(''); },
    document: { documentElement: { lang: 'en' }, visibilityState: 'visible', addEventListener(t, f) { doc[t] = f; } },
    addEventListener(t, f) { win[t] = f; } };
  ctx.window = ctx;
  require('vm').runInNewContext(src, ctx);
  return { DA: ctx.DA, win, doc, store };
}

// Page events the 2026-12-14 boot test did not fire: hashchange, opening a card, blocked storage.
(() => {
  const vm = require('vm'), boot = inlineScript(/OpenLaw\.prepare\(OPENLAW_CARDS\)/);
  if (!boot) return; // already failed above
  function page(search, hash, opt) {
    const els = {}, win = {}, o = opt || {};
    const el = id => els[id] || (els[id] = { id, innerHTML: '', attrs: {}, on: {}, scrolled: false,
      details: [{ open: false }, { open: false }], asked: null,
      setAttribute(k, v) { this.attrs[k] = String(v); }, addEventListener(t, f) { this.on[t] = f; },
      querySelectorAll(q) { this.asked = q; return this.details; }, scrollIntoView() { this.scrolled = true; } });
    const fixed = ['filter', 'cards', 'review-log', 'what', 'road', 'btn-en', 'btn-zh'];
    const ctx = { location: { search, hash, pathname: '/' }, history: { replaceState() { if (o.blocked) throw new Error('blocked'); } },
      localStorage: { getItem() { if (o.blocked) throw new Error('SecurityError'); return null; }, setItem() { if (o.blocked) throw new Error('SecurityError'); } },
      document: { documentElement: { lang: '' }, querySelectorAll: () => [],
        getElementById: id => fixed.includes(id) || (els.cards && els.cards.innerHTML.includes('id="' + id + '"')) ? el(id) : null },
      addEventListener(t, f) { win[t] = f; } };
    if (!o.noLaw) { ctx.OpenLaw = L; ctx.OPENLAW_CARDS = clone(data); }
    ctx.window = ctx;
    vm.runInNewContext(boot, ctx);
    return { els, win, ctx, el, go(h) { ctx.location.hash = h; win.hashchange(); } };
  }
  const p = page('', '');
  p.go('#hk-debt');
  ok(p.els['hk-debt'] && p.els['hk-debt'].details.every(d => d.open) && /:not\(\.review-log\)/.test(p.els['hk-debt'].asked), 'page: following a #card link opens that card (not its review log)');
  p.els['btn-zh'].on.click();
  ok(/<article class="law-card is-open" id="hk-debt"/.test(p.els.cards.innerHTML), 'page: the followed card stays open after a language switch');
  ok(!throws(() => p.go('#situations')) && !throws(() => p.go('#no-such-card')), 'page: a hash that is not a card is ignored');
  // The card's own toggle: only the full-card control moves is-open.
  const cls = {}, card = { classList: { toggle(k, v) { cls[k] = v; } } };
  const d = { open: true, matches: q => q === 'details.card-full', closest: q => q === '.law-card' ? card : null };
  p.els.cards.on.toggle({ target: d });
  ok(cls['is-open'] === true, 'page: opening the full card marks it is-open (one line unclamped)');
  d.open = false; p.els.cards.on.toggle({ target: d });
  ok(cls['is-open'] === false, 'page: closing it clamps the one line again');
  delete cls['is-open']; p.els.cards.on.toggle({ target: { open: true, matches: () => false, closest: () => card } });
  ok(!('is-open' in cls), 'page: opening the provisions or the review log does not touch is-open');
  let b = null; ok(!throws(() => { b = page('?lang=zh', '', { blocked: true }); }) && b.els.cards.innerHTML.includes(L.UI.zh.full), 'page: with storage and history blocked (private mode) the cards still render in 繁中');
  // A shared link or review-log link whose card the place filter hides.
  const f = page('?place=hk', '#ab-debt');
  ok(f.els['review-log'].innerHTML.includes('href="#ab-debt"'), 'page: the review log links Alberta cards whatever the place filter (control)');
  known(f.els.cards.innerHTML.includes('id="ab-debt"'), 'page: ?place=hk#ab-debt does not show the linked card — the place filter hides it and nothing says so');
  f.go('#ab-will');
  known(f.els.cards.innerHTML.includes('id="ab-will"'), 'page: with Hong Kong chosen, an Alberta link in the review log does nothing — the target card is not on the page');
  const n = page('', '', { noLaw: true });
  known(!throws(() => n.go('#hk-debt')), 'page: without law.js, following a #card link throws (hashchange uses OpenLaw unguarded), so the static card does not open');
})();

// Analytics: this page is about police, debt and divorce. What leaves the browser must not say which card was read.
(() => {
  const vm = require('vm'), src = inlineScript(/window\.DA = /);
  ok(!!src, 'analytics: the inline script is found');
  if (!src) return;
  function visit(store, nav) {
    const sent = [];
    return Object.assign(visitor(src, store, {
      href: 'https://openlaw.dawnstudio.app/?place=hk#hk-police', search: '?place=hk', hash: '#hk-police',
      navigator: Object.assign({ sendBeacon(u, b) { sent.push(...JSON.parse(b.text).batch); return true; } }, nav),
      fetch() { throw new Error('unexpected fetch'); } }), { sent });
  }
  const v = visit({}, {});
  const link = { href: 'https://www.clic.org.hk/en/topics/police?q=secret', getAttribute: () => null, parentNode: null, closest: () => link };
  v.doc.click({ target: link });
  v.DA.track('probe', { $ip: '1.2.3.4', $set: { name: 'x' }, ok: 1 });
  v.DA.flush();
  const names = v.sent.map(e => e.event), wire = JSON.stringify(v.sent);
  ok(['session_start', 'pageview', 'outbound'].every(e => names.includes(e)), 'analytics: a visit sends session_start, pageview and outbound (' + names.join() + ')');
  ok(!/hk-police|place=hk|secret|topics/.test(wire), 'analytics: no event says which card or place was open, or which page of a source was followed');
  ok(v.sent.length > 0 && v.sent.every(e => e.properties.$ip === '0.0.0.0' && e.properties.$geoip_disable === true && e.properties.$process_person_profile === false), 'analytics: every event masks the IP and makes no person profile');
  const probe = v.sent.find(e => e.event === 'probe');
  ok(probe && probe.properties.ok === 1 && !('$set' in probe.properties), 'analytics: $-prefixed props from a caller are dropped');
  v.win.error({ message: 'Uncaught Error: bad "my name" me@example.com 12345678', filename: 'https://openlaw.dawnstudio.app/law.js?token=abc', lineno: 3, colno: 4 });
  const err = v.sent.find(e => e.event === 'error');
  ok(err && !/my name|me@example|12345678|token/.test(JSON.stringify(err)) && err.properties.source === '/law.js', 'analytics: an error report carries no quoted text, e-mail, long number or URL query');
  v.win.pagehide();
  ok(v.sent.some(e => e.event === 'session_end'), 'analytics: leaving the page sends session_end');
  [['Do-Not-Track', {}, { doNotTrack: '1' }], ['a stored opt-out', { 'dawn-analytics-off': '1' }, {}]].forEach(([name, store, nav]) => {
    const q = visit(store, nav); q.DA.track('x'); q.DA.flush();
    ok(q.sent.length === 0 && !('dawn-anon-id' in q.store), 'analytics: ' + name + ' sends nothing and stores no ID');
  });
  const o = visit({}, {}); o.DA.setOptOut(true); const at = o.sent.length; o.DA.track('x'); o.DA.flush();
  ok(o.sent.length === at && !('dawn-anon-id' in o.store) && o.store['dawn-analytics-off'] === '1', 'analytics: opting out stops sending and deletes the ID');
  const outside = html.replace(/<script>[\s\S]*?<\/script>/g, '') + inlineScript(/OpenLaw\.prepare\(OPENLAW_CARDS\)/);
  known(/setOptOut|data-analytics-opt/.test(outside), 'analytics: the page comment promises an "opt-out in footer/settings", but no control on the page calls DA.setOptOut (only Do-Not-Track works)');
})();

// --- coverage burn 2026-12-28: paths that had no test ----------------------------------------------
// The publish gate (functions/_middleware.js + _routes.json) decides what the public can read. Too open and repo-only
// files are served; too closed and the site loses its scripts or its icons. CI checks the live answer after a push;
// this runs the function itself, offline. It is an ES module with JSON imports, so it is loaded here with those two
// imports handed in and `export` dropped.
async function publishGate() {
  const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
  const routes = JSON.parse(read('_routes.json')), config = JSON.parse(read('dawn-publish.json'));
  const src = read('functions/_middleware.js').replace(/^import .*$/gm, '').replace(/^export /gm, '');
  const load = cfg => new Function('routes', 'config', src + '\nreturn { isPublic, publish, onRequest };')(routes, cfg);
  const gate = load(config), HOST = 'https://openlaw.dawnstudio.app';
  async function ask(p, method, g) {
    let nexted = 0; const asked = [];
    const res = await (g || gate).onRequest({ request: new Request(HOST + p, { method: method || 'GET' }), next: () => { nexted++; return new Response('SITE'); },
      env: { ASSETS: { fetch: async u => { asked.push(String(u)); return new Response('NOT-FOUND-PAGE'); } } } });
    return { nexted, asked, status: res.status, headers: res.headers, body: await res.text() };
  }

  // Repo-only files, and the other spellings Pages would resolve to them.
  const repoOnly = ['/test.js', '/prerender.js', '/prerender', '/README.md', '/README.en.md', '/DECISIONS.md', '/DECISIONS', '/_routes.json', '/dawn-publish.json',
    '/functions/_middleware.js', '/scripts/make-icons.mjs', '/scripts/dawn-chrome.mjs', '/.smoke/check-site.py', '/.smoke/RESULTS.md', '/.github/workflows/test.yml', '/.git/config', '/.env',
    '/%74est.js', '/test%2Ejs', '//test.js', '/x/../test.js', '/law.js/../test.js', '/TEST.js', '/no-such-page', '/law.js.bak', '/cards'];
  for (const p of repoOnly) {
    const r = await ask(p);
    ok(r.nexted === 0 && r.status === 404 && r.body === 'NOT-FOUND-PAGE', 'publish gate: ' + p + ' answers 404 with the not-found page (' + r.status + ')');
  }
  const nf = await ask('/test.js?x=1');
  ok(nf.asked.join() === HOST + '/404', 'publish gate: the 404 body is the site\'s own /404 page, without the caller\'s query');
  ok(/^text\/html/.test(nf.headers.get('content-type')) && nf.headers.get('cache-control') === 'no-store' && nf.headers.get('x-content-type-options') === 'nosniff', 'publish gate: the 404 is HTML, not cached, nosniff');
  const head = await ask('/test.js', 'HEAD');
  ok(head.status === 404 && head.body === '' && head.nexted === 0, 'publish gate: HEAD on a repo-only file is a 404 with no body');

  // Published paths and their Pages spellings go through.
  for (const p of routes.exclude.concat(['/index.html', '/404.html', '/404/', '/?place=hk&lang=zh', '/law.js?v=2'])) {
    const r = await ask(p);
    ok(r.nexted === 1 && r.body === 'SITE' && r.asked.length === 0, 'publish gate: ' + p + ' is served');
  }
  const api = load({ functions: ['/api/*', '/hook'] });
  ok((await ask('/api/x', 'POST', api)).nexted === 1 && (await ask('/hook', 'POST', api)).nexted === 1 && (await ask('/apis', 'GET', api)).nexted === 0 && (await ask('/hooks', 'GET', api)).nexted === 0,
    'publish gate: a declared function route passes, a look-alike path does not');

  // The allowlist itself: every path not on it runs the gate, every entry is a real file, everything the site uses is on it.
  ok(routes.version === 1 && routes.include.join() === '/*', '_routes.json sends every path not on the allowlist through the gate');
  ok(routes.exclude.length + routes.include.length <= 100 && !routes.exclude.some(r => r.includes('*')), '_routes.json stays within the Pages limit of 100 rules and publishes no wildcard');
  const file = p => p === '/' ? 'index.html' : p === '/404' ? '404.html' : p.slice(1);
  routes.exclude.forEach(p => ok(fs.existsSync(path.join(__dirname, file(p))), '_routes.json: ' + p + ' is a file in the repo'));
  const noScript = html.replace(/<script>[\s\S]*?<\/script>/g, '');
  const used = [...noScript.matchAll(/(?:href|src)="(\/(?!\/)[^"#?]*)/g)].map(m => m[1])
    .concat([...html.matchAll(/content="https:\/\/openlaw\.dawnstudio\.app(\/[^"]*)"/g)].map(m => m[1]))
    .concat(JSON.parse(read('site.webmanifest')).icons.map(i => i.src), '/robots.txt', '/sitemap.xml', '/review-due.json');
  [...new Set(used)].forEach(p => ok(routes.exclude.includes(p), 'the page, the manifest or a crawler uses ' + p + ', so it is on the allowlist'));
}

// scripts/dawn-chrome.mjs is a CI gate: it must fail when the shared component cannot be fetched or never ran.
// `fetch` is stubbed by a preload, so nothing leaves the machine.
(() => {
  if (process.env.OPENLAW_NESTED) return; // the parent run already did this; see selfGate()
  const run = (status, component, cmd) => {
    const pre = 'globalThis.fetch=async()=>new Response(' + JSON.stringify(component) + ',{status:' + status + '});';
    return require('child_process').spawnSync(process.execPath, ['--import', 'data:text/javascript,' + encodeURIComponent(pre), path.join(__dirname, 'scripts', 'dawn-chrome.mjs')].concat(cmd || []), { encoding: 'utf8' });
  };
  const good_ = run(200, 'console.log("dawn-chrome: OK (v1)", process.argv[2], process.argv[3])');
  ok(good_.status === 0 && good_.stdout.includes('check ' + __dirname), 'dawn-chrome gate: passes when the component says OK; the default command is check, on this repo');
  const down = run(500, 'x');
  ok(down.status === 1 && /HTTP 500/.test(down.stderr), 'dawn-chrome gate: fails when the component cannot be fetched');
  ok(run(200, '').status === 1, 'dawn-chrome gate: fails when the component exits 0 without saying OK (no silent pass)');
  const drift = run(200, 'console.error("drift"); process.exit(3)');
  ok(drift.status === 3 && /drift/.test(drift.stderr), 'dawn-chrome gate: a component failure keeps its exit code and message');
  ok(run(200, 'process.kill(process.pid, "SIGKILL")').status === 1, 'dawn-chrome gate: a component that is killed is a failure');
  ok(run(200, 'if (process.argv[2] !== "sync") process.exit(9)', 'sync').status === 0, 'dawn-chrome gate: sync is passed on and needs no OK line');
})();

// scripts/make-icons.mjs: importing it draws nothing, and what it would write matches what the manifest declares.
async function iconMaker() {
  const M = await import(require('url').pathToFileURL(path.join(__dirname, 'scripts', 'make-icons.mjs')).href);
  const man = JSON.parse(fs.readFileSync(path.join(__dirname, 'site.webmanifest'), 'utf8'));
  man.icons.forEach(i => { const o = M.ICONS.find(x => '/' + x.file === i.src); ok(o && i.sizes === o.size + 'x' + o.size, 'icon maker: writes ' + i.src + ' at its declared size ' + i.sizes); });
  const r = require('child_process').spawnSync(process.execPath, ['--test', path.join(__dirname, 'test/icons.test.mjs')], { encoding: 'utf8' });
  ok(r.status === 0, 'icon maker: every icon file is the drawing in scripts/make-icons.mjs, inside the circle crop' + (r.status ? '\n' + r.stdout : ''));
}

// Page text: every data-i18n slot has words in both languages. A missing key is skipped by setLang without an error,
// so the slot would stay blank or stay in the other language.
(() => {
  const keys = [...new Set([...html.matchAll(/data-i18n="([^"]+)"/g)].map(m => m[1]))];
  ok(keys.length > 10, 'page text: data-i18n slots found (' + keys.length + ')');
  keys.forEach(k => ok(['en', 'zh'].every(l => typeof I[l][k] === 'string' && I[l][k].trim()), 'page text: "' + k + '" has EN and 繁中 text'));
  ok(Object.keys(I.en).sort().join() === Object.keys(I.zh).sort().join(), 'page text: EN and 繁中 have the same keys');
  ok(I.en.what.length === I.zh.what.length && ['en', 'zh'].every(l => I[l].what.every(x => x.length === 2 && x.every(Boolean))), 'page text: "What it is" has the same cards in both languages, each with title and body');
  ok(!/[這这]个|视频|信息|默认|网络/.test(JSON.stringify(I.zh)), 'page text: 繁中 copy has no Simplified terms');
})();

// Search engines: one address everywhere, the page may be indexed, the not-found page may not.
(() => {
  const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8'), HOME = 'https://openlaw.dawnstudio.app/';
  const canon = [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(m => m[1]);
  ok(canon.join() === HOME && html.includes('<meta property="og:url" content="' + HOME + '">'), 'SEO: one canonical URL, the same as og:url (' + canon.join() + ')');
  ok([...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]).includes(HOME), 'SEO: the sitemap lists the canonical URL');
  ok(read('robots.txt').includes('Sitemap: ' + HOME + 'sitemap.xml') && !/^Disallow:\s*\/\s*$/m.test(read('robots.txt')), 'SEO: robots.txt names the sitemap and does not block the site');
  ok(!/<meta name="robots"[^>]*noindex/i.test(html) && /<meta name="robots" content="noindex">/.test(read('404.html')), 'SEO: the page is indexable, the 404 page is not');
  const og = fs.readFileSync(path.join(__dirname, 'og.png'));
  ok(og.readUInt32BE(16) === 1200 && og.readUInt32BE(20) === 630, 'SEO: og.png is really 1200x630, as its meta tags say');
})();

// --- coverage burn 2026-12-29: found by breaking law.js one operator at a time and seeing which breaks stayed green ---
// A refused() case only proves that SOME rule refused the card. Several rules were hidden behind a neighbour (an unofficial
// source also broke "against"), so deleting them left the suite green. These name the rule they expect.
(() => {
  const probs = f => { const c = clone(good); f(c); return L.cardProblems(c, data.situations, NOW); };
  const names = (f, re, name) => ok(!throws(() => probs(f)) && probs(f).some(p => re.test(p)), 'rule: ' + name);
  const swap = url => c => { const was = c.sources[0].url; c.sources[0].url = url; c.reviews.forEach(r => { if (r.against) r.against = r.against.map(u => u === was ? url : u); }); };
  ['https://some-blog.example/law', 'http://www.clic.org.hk/x', 'https://gov.hk.evil.example/x'].forEach(u =>
    names(swap(u), /source 0 is not an official https source/, 'an unofficial source is refused even when the review names it too (' + u + ')'));
  names(c => { c.id = 'hk_deposit'; }, /id must look like place-topic/, 'a badly formed id is refused for its form');
  names(c => { c.checked = '2027-06-01'; }, /checked date is in the future/, 'a future checked date is refused as such');
  names(c => { c.reviews.push(null); }, /not an object/, 'a review that is not an object is refused beside a good one');
  names(c => { c.zh = 'text'; }, /zh text missing/, '繁中 given as a bare string is refused');
  names(c => { delete c.zh.advanced; }, /zh\.advanced must be a non-empty list/, 'a missing 繁中 provisions list is refused without a crash');
  names(c => { c.related = [{ href: '#hk-will', zh: 'x' }]; }, /related 0 needs en \+ zh/, 'a related link without English is refused');
  ok(!L.isBridge(undefined) && !L.isBridge(5), 'rule: a bridge without an href is refused');
  ok([30, 365].every(n => L.situationProblems({ id: 'x', reviewDays: n }).length === 0), 'rule: review windows of exactly 30 and 365 days are allowed');
  const two = { situations: [{ id: 'x', reviewDays: 30 }], cards: ['hk-b', 'hk-a'].map(id => ({ id, situation: 'x', checked: '2026-12-01' })) };
  ok(L.dueSoon(two, new Date('2026-12-21T00:00:00Z'), 10).map(x => x.id).join() === 'hk-a,hk-b', 'D8: a card due in exactly the lead time is listed; same-day cards are in id order');
  ok(L.dueSoon(two, new Date('2026-12-20T23:59:59Z'), 10).length === 0, 'D8: a second earlier it is not listed yet');
})();

// D10 child line, on small made-up cards so that one rule at a time decides.
(() => {
  const text = o => Object.assign({ oneLine: 'Base line.', law: ['a'], options: ['b'], mistake: 'c', advanced: ['d'], kid: 'Short.' }, o);
  const kid = (en, zh) => L.kidProblems({ en: text(en), zh: text(zh) });
  ok(kid({}).length === 0, 'D10: a plain short child line passes (control)');
  ok(kid({ kid: ' ' + 'a'.repeat(L.KID_MAX.en) + ' ' }, { kid: '字'.repeat(L.KID_MAX.zh) }).length === 0, 'D10: a child line of exactly the limit passes, outer spaces not counted');
  ok(kid({ kid: 'a'.repeat(L.KID_MAX.en + 1) }).length === 1 && kid({}, { kid: '字'.repeat(L.KID_MAX.zh + 1) }).length === 1, 'D10: one character over the limit is refused, in either language');
  ok(kid({ kid: ' Base line. ' }).some(p => /more simply/.test(p)) && kid({ oneLine: ' Short. ' }).some(p => /more simply/.test(p)), 'D10: a child line that only repeats the one line is refused, spaces ignored');
  ok(kid({ kid: 'Two weeks.' }).some(p => /"two"/.test(p)), 'D10: a capitalised number word is a figure too');
  [['oneLine', 'In 77 days.'], ['law', ['In 77 days.']], ['options', ['In 77 days.']], ['mistake', 'In 77 days.'], ['advanced', ['In 77 days.']]].forEach(([f, v]) =>
    ok(kid({ kid: 'Wait 77 days.', [f]: v }).length === 0, 'D10: a figure that is only in ' + f + ' may be used in the child line'));
  ok(kid({ kid: 'Wait 77 days.' }, { law: ['77 日'] }).some(p => /"77"/.test(p)), 'D10: a figure that only the other language states is still refused');
})();

// Card text is data: markup in any field must come out inert, in every place that prints it.
(() => {
  const RAW = '<i data-x="1">&';
  const taint = v => typeof v === 'string' ? v + RAW : Array.isArray(v) ? v.map(taint) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, taint(x)])) : v;
  const c = clone(data.cards.find(k => k.reviews.some(L.isReadingReview) && k.reviews.some(r => r.fixed) && k.related));
  ok(!!c, 'escaping: a shipped card has a reading review, a correction and related links to test with');
  if (!c) return;
  c.en = taint(c.en); c.zh = taint(c.zh); c.id += RAW;
  ['sources', 'related'].forEach(f => c[f].forEach(x => { x.en += RAW; x.zh += RAW; }));
  c.reviews.forEach(r => ['by', 'what', 'fixed', 'gaps'].forEach(f => { if (r[f]) r[f] = taint(r[f]); }));
  const sit = Object.assign(clone(data.situations.find(s => s.id === c.situation)), {}); sit.en += RAW; sit.zh += RAW;
  ['en', 'zh'].forEach(l => {
    const page = L.renderSituations({ situations: [sit], cards: [c] }, { place: 'all', card: null }, l), log = L.renderReviewLog({ situations: [sit], cards: [c] }, l);
    ok(!page.includes('<i data-x') && !log.includes('<i data-x'), 'escaping: ' + l + ' cards and review log print no markup from card text');
    const n = s => s.split('&lt;i data-x=&quot;1&quot;&gt;&amp;').length - 1, t = c[l];
    ok(n(page) >= 3 + t.law.length + t.options.length + t.advanced.length + c.sources.length + c.related.length && n(log) >= 3 * c.reviews.length, 'escaping: ' + l + ' the marked text was really printed, escaped (' + n(page) + ' + ' + n(log) + ' times)');
  });
})();

// A wrong number in one language is the costliest silent error here: a reader of that language gets another deadline or
// sum than the reviewed one. Digits must match line by line. The listed lines differ only in wording ("2 witnesses" /
// 「兩個」, "24/7" / 「24 小時」, a month name); each was read on 2026-12-29. Any other difference, or a change in these, fails.
(() => {
  const wording = { 'hk-fired.advanced.1': '|9', 'ab-will.law.1': '2|', 'ab-will.law.3': '|2', 'hk-death.law.1': '|2', 'hk-police.advanced.2': '11,2|', 'ab-police.oneLine.0': '7|' };
  const nums = t => [...new Set((String(t).match(/\d[\d,.]*\d|\d/g) || []).map(x => x.replace(/,/g, '')))];
  const diff = (a, b) => { const x = nums(a), y = nums(b); return x.filter(v => !y.includes(v)).join() + '|' + y.filter(v => !x.includes(v)).join(); };
  const seen = [];
  const check = c => ['oneLine', 'kid', 'law', 'options', 'mistake', 'advanced'].flatMap(f => {
    const en = [].concat(c.en[f]), zh = [].concat(c.zh[f]);
    if (en.length !== zh.length) return [c.id + '.' + f + ': ' + en.length + ' EN lines, ' + zh.length + ' 繁中'];
    return en.flatMap((x, i) => { const k = c.id + '.' + f + '.' + i, d = diff(x, zh[i]); if (d === (wording[k] || '|')) { if (wording[k]) seen.push(k); return []; } return [k + ' (' + d + ')']; });
  });
  data.cards.forEach(c => { const bad = check(c); ok(!bad.length, 'EN / 繁中 state the same numbers, line by line: ' + c.id + ' ' + bad.join('; ')); });
  ok(seen.length === Object.keys(wording).length, 'EN / 繁中 numbers: every listed wording difference still exists (drop stale entries)');
  const c = clone(data.cards.find(k => k.id === 'hk-sale')), i = c.zh.law.findIndex(x => /75,000/.test(x));
  if (i < 0) { c.zh.oneLine += ' 1'; } else c.zh.law[i] = c.zh.law[i].replace('75,000', '57,000');
  ok(check(c).length > 0, 'EN / 繁中 numbers: a changed sum in 繁中 only is caught (control)');
})();

// Analytics on this page: the click hook, the transport fallback and the error limits.
(() => {
  const vm = require('vm'), src = inlineScript(/window\.DA = /);
  if (!src) return; // already failed above
  function visit(store, nav) {
    const beacon = [], posted = [];
    return Object.assign(visitor(src, store, {
      href: 'https://openlaw.dawnstudio.app/',
      navigator: nav || { sendBeacon(u, b) { beacon.push(...JSON.parse(b.text).batch); return true; } },
      fetch(u, o) { posted.push(...JSON.parse(o.body).batch); return Promise.reject(new Error('offline')); } }), { beacon, posted });
  }
  const count = (list, e) => list.filter(x => x.event === e).length;
  const v = visit({});
  const own = { href: 'https://openlaw.dawnstudio.app/#hk-will', getAttribute: () => null, parentNode: null, closest() { return this; } };
  const cta = { getAttribute: () => 'start', parentNode: null, closest: () => null };
  v.doc.click({ target: own }); v.doc.click({ target: { getAttribute: () => null, parentNode: cta, closest: () => null } }); v.DA.flush();
  ok(count(v.beacon, 'outbound') === 0, 'analytics: following a card link on this site is not reported');
  ok(v.beacon.filter(e => e.event === 'cta_click').map(e => e.properties.cta_id).join() === 'start', 'analytics: a click inside a data-cta element is one cta_click');
  for (let i = 0; i < 9; i++) { v.win.error({ message: 'same', filename: '', lineno: 1 }); v.win.error({ message: 'other ' + i, filename: '', lineno: 1 }); }
  v.win.unhandledrejection({ reason: 'late' });
  ok(count(v.beacon, 'error') === 5, 'analytics: at most 5 error events per page load, the same error once (' + count(v.beacon, 'error') + ')');
  const w = visit({}); w.win.unhandledrejection({ reason: 'token for me@example.com' });
  ok(count(w.beacon, 'error') === 1 && !JSON.stringify(w.beacon).includes('me@example'), 'analytics: an unhandled rejection is reported once, without the e-mail in it');
  const before = v.store['dawn-anon-id'], next = v.DA.resetId();
  ok(before && next && next !== before && v.store['dawn-anon-id'] === next, 'analytics: resetId replaces the stored anonymous ID');
  [['no sendBeacon', {}], ['a refused sendBeacon', { sendBeacon: () => false }], ['a throwing sendBeacon', { sendBeacon() { throw new Error('x'); } }]].forEach(([name, nav]) => {
    const p = visit({}, nav); p.DA.flush();
    ok(count(p.posted, 'pageview') === 1, 'analytics: with ' + name + ' the events go out by fetch, and a failed fetch does not throw');
  });
  const r = visit({ 'dawn-anon-id': 'old', 'dawn-last-visit': String(Date.now() - 3 * 86400000) }); r.DA.flush();
  ok(r.beacon.filter(e => e.event === 'return_visit').map(e => e.properties.days_since_last).join() === '3', 'analytics: a second visit reports the days since the last one');
})();

// The not-found page must help without its remote script, and the monitors must stay wired: a deleted schedule or a
// dropped flag makes no noise of its own.
(() => {
  const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8'), bare = read('404.html').replace(/<script[\s\S]*?<\/script>/g, '');
  ok(/<h1>[^<]*找不到/.test(bare) && /<a href="\/">/.test(bare), '404: without its script the page still says so in both languages and links home');
  const wf = f => read('.github/workflows/' + f).replace(/^\s*#.*$/gm, '');
  const daily = y => /^  schedule:\s*\n\s+- cron: '\d+ \d+ \* \* \*'/m.test(y);
  ok(daily(wf('test.yml')) && /^  push:/m.test(wf('test.yml')) && /run: node test\.js .*--live/.test(wf('test.yml')) && /run: node scripts\/dawn-chrome\.mjs check/.test(wf('test.yml')), 'monitor: test.yml runs the live source check and the chrome check on push and daily');
  ok(daily(wf('smoke.yml')) && /run: python3 \.smoke\/check-site\.py\s*$/m.test(wf('smoke.yml')), 'monitor: smoke.yml checks the live site on push and daily');
  ok(/dawn-publish\.mjs" check \./.test(wf('dawn-publish.yml')) && /dawn-publish\.mjs" live \./.test(wf('dawn-publish.yml')), 'monitor: dawn-publish.yml checks the allowlist and the live 404s');
  ok(!/continue-on-error|\|\| true/.test(['test.yml', 'smoke.yml', 'dawn-publish.yml'].map(wf).join('\n')), 'monitor: no workflow step swallows its failure');
})();

// This file's own gates. `--live` and the due-date alarm decide whether CI goes red, and nothing tested them: here the
// whole file runs again in child processes with a stubbed network or a shifted clock. Nothing leaves the machine.
async function selfGate() {
  if (process.env.OPENLAW_NESTED) return;
  const { execFile } = require('child_process');
  const pre = `
    const fs = await import('node:fs'), o = JSON.parse(process.env.OPENLAW_NESTED), root = ${JSON.stringify(__dirname + '/')}, hits = {};
    const wait = globalThis.setTimeout; globalThis.setTimeout = (f, ms, ...a) => wait(f, ms >= 2000 ? 0 : ms, ...a);
    if (o.now) { const D = Date, off = D.parse(o.now) - D.now(); globalThis.Date = class extends D { constructor(...a) { if (a.length) super(...a); else super(D.now() + off); } static now() { return D.now() + off; } }; }
    globalThis.fetch = async url => {
      const u = String(url), n = hits[u] = (hits[u] || 0) + 1, seq = (o.answers || {})[u];
      if (seq) { const st = seq[Math.min(n, seq.length) - 1]; console.log('ASKED ' + n + ' ' + u); if (typeof st === 'string') throw new TypeError('fetch failed', { cause: { code: st } }); return new Response('x', { status: st }); }
      if (u.startsWith('https://openlaw.dawnstudio.app/')) return new Response(o.stale ? 'an older deploy' : fs.readFileSync(root + (u.slice(31) || 'index.html')));
      if (u.endsWith('/cards.js')) return new Response(o.noHalls ? '' : o.halls);
      return new Response('ok');
    };`;
  const urls = [...new Set(data.cards.flatMap(c => c.sources.map(s => s.url)))], open_ = urls.filter(u => !manualFor(u)), walls = urls.filter(manualFor);
  const anchors = [...new Set(data.cards.flatMap(c => (c.related || []).map(r => r.href)).filter(h => /#hall-/.test(h)).map(h => h.split('#hall-')[1]))];
  const halls = anchors.map(a => "{ id: '" + a + "' }").join() + ` 'id="hall-' + h.id + '"'`;
  const run = (args, o, env) => new Promise(res => execFile(process.execPath, ['--import', 'data:text/javascript,' + encodeURIComponent(pre), __filename].concat(args),
    { encoding: 'utf8', maxBuffer: 1 << 26, env: Object.assign({}, process.env, { GITHUB_ACTIONS: '' }, env, { OPENLAW_NESTED: JSON.stringify(Object.assign({ halls }, o)) }) },
    (e, out, err) => res({ code: e ? e.code : 0, out, fails: err.split('\n').filter(l => l.startsWith('FAIL ')) })));
  const [dead, flaky, refused, silent] = open_, [wall, wallGone] = walls;
  const on = h => urls.filter(u => new URL(u).host === h), oa = on('open.alberta.ca'), ac = on('www.albertacourts.ca');
  // As the runner saw it on 2027-01-02 (run 53245024405): open.alberta.ca refuses every page, one Alberta Courts page does not answer.
  const govDown = Object.assign(Object.fromEntries(oa.map(u => [u, [403]])), { [ac[0]]: ['ECONNRESET'] });
  const [gov, gone, clean, mixed, stale, staleCI, soon, late] = await Promise.all([
    run(['--live'], { answers: govDown }, { GITHUB_ACTIONS: 'true' }),
    run(['--live'], { answers: { [oa[0]]: [404], [ac[0]]: [404], [ac[1]]: ['ENOTFOUND'], [refused]: [403], [silent]: ['ECONNRESET'] } }),
    run(['--live', '--deployed'], {}),
    run(['--live'], { noHalls: true, answers: { [dead]: [404], [flaky]: [500, 500, 200], [wall]: [403], [wallGone]: [404] } }, { GITHUB_ACTIONS: 'true' }),
    run(['--live', '--deployed'], { stale: true }),
    run(['--live'], { stale: true }),
    run([], { now: '2027-05-10T12:00:00Z' }, { GITHUB_ACTIONS: 'true' }),
    run([], { now: '2027-06-05T12:00:00Z' }),
  ]);
  // Not counted: the 90-day re-probe alarm (its own test), and what this run has already reported itself.
  const own = r => r.fails.filter(l => !/manual-check host .* was re-probed/.test(l) && !failedNames.includes(l.slice(5)));
  ok(own(clean).length === 0 && / passed, /.test(clean.out), 'live gate: all sources up and the deploy current = no failure ' + own(clean).slice(0, 2).join('; '));
  ok(mixed.code === 1 && mixed.fails.some(l => l.includes(dead + ' (404)')), 'live gate: a dead source link turns the run red and is named');
  ok(mixed.out.includes('ASKED 3 ' + flaky) && !mixed.fails.some(l => l.includes(flaky)), 'live gate: two failed tries then an answer is not a dead link');
  const manualLines = r => r.out.split('\n').filter(l => l.startsWith('::warning title=OpenLaw source needs a manual check::'));
  ok(own(gov).length === 0 && oa.length > 1 && oa.every(u => manualLines(gov).some(l => l.includes(u + ' answered 403'))) && manualLines(gov).some(l => l.includes(ac[0] + ' answered ERR fetch failed ECONNRESET')), 'live gate: open.alberta.ca refusing the runner and a silent Alberta Courts page are announced, not failed ' + own(gov).slice(0, 2).join('; '));
  ok(manualLines(gov).length === 2, 'live gate: one warning per host, so GitHub (10 per step) never drops one unseen (' + manualLines(gov).length + ')');
  [[oa[0], '404'], [ac[0], '404'], [ac[1], 'ERR fetch failed ENOTFOUND'], [refused, '403'], [silent, 'ERR fetch failed ECONNRESET']].forEach(([u, st]) =>
    ok(gone.fails.some(l => l.includes(u + ' (' + st + ')')), 'live gate: still red: ' + u + ' (' + st + ')'));
  ok(manualLines(mixed).some(l => l.includes(wall + ' answered 403')) && !mixed.fails.some(l => l.includes(wall)) && !mixed.out.includes('ASKED 2 ' + wall), 'live gate: a walled link is asked once and announced for a manual check, not failed');
  ok(mixed.fails.some(l => l.includes(wallGone + ' (404)')), 'live gate: a 404 from a walled host is still a dead link');
  ok(mixed.out.includes('::error title=OpenLaw test failed::live source answers 200: ' + dead), 'live gate: in CI a dead link is named in an ::error:: annotation');
  ok(anchors.length > 0 && mixed.code === 1 && anchors.every(a => mixed.fails.some(l => l.includes('live bridge anchor #hall-' + a))), 'live gate: a bridge anchor that is gone from OpenHealth turns the run red');
  ok(stale.code === 1 && ['index.html', 'cards.js', 'law.js', 'review-due.json'].every(f => stale.fails.some(l => l.includes('live ' + f + ' md5'))), 'live gate: --deployed fails when the site serves older files');
  const args = (/run: node test\.js(.*)/.exec(fs.readFileSync(path.join(__dirname, '.github/workflows/test.yml'), 'utf8')) || [])[1] || '';
  known(/--deployed/.test(args) || own(staleCI).length > 0, 'live gate: CI runs `node test.js' + args + '` without --deployed, so a site stuck on an old deploy passes every check');
  const due = d => L.dueSoon(data, new Date(d)).map(x => x.id);
  ok(due('2027-05-10T12:00:00Z').length > 0 && due('2027-05-10T12:00:00Z').every(id => soon.out.includes('::warning title=OpenLaw re-check due::' + id + ' ')) && own(soon).length === 0, 'D8 alarm: cards due within 30 days are announced as CI warnings, without failing ' + own(soon).slice(0, 2).join('; '));
  ok(late.code === 1 && own(late).length > 0, 'D3 alarm: a card past its review window turns the run red');
  known(own(late).some(l => /hk-deposit/.test(l) && /overdue/.test(l)), 'D3 alarm: the red run for an overdue card does not say which card is overdue; it says: ' + (own(late)[0] || 'nothing').slice(0, 110));
}

// Hosts that wall off scripted clients. A walled answer from one of these (403 / 429 / timeout) is not a
// dead link: it is reported as "check by hand" on every --live run (one ::warning:: per host in GitHub Actions),
// never skipped silently. A 404 / 410 / 5xx, or a domain that no longer exists, still fails. Every entry names the date it was seen and why;
// an entry older than MANUAL_MAX_DAYS fails the offline tests, so someone re-probes the host and renews or drops it.
const MANUAL_HOSTS = [
  { host: 'www.elegislation.gov.hk', since: '2026-12-06', why: 'blocks scripted clients' },
  { host: 'laws-lois.justice.gc.ca', since: '2026-12-12', why: 'Cloudflare managed challenge (403, cf-mitigated: challenge) on every scripted fetch' },
  { host: 'kings-printer.alberta.ca', since: '2026-12-21', why: 'Cloudflare block page (403) on every scripted fetch; not yet confirmed in a browser that readers can open the PDFs (.planning/todos/pending/drift-2026-12-29-ci-red-kings-printer.md)' },
  { host: 'open.alberta.ca', since: '2027-01-02', why: 'Cloudflare refuses some GitHub runners (403 on all 4 pages in one try of run 53245024405, 200 in the next); 200 from elsewhere' },
  { host: 'www.albertacourts.ca', since: '2027-01-02', why: 'sometimes gives a GitHub runner no answer on one page (runs 53245024405, 53249694698) while its other pages answer 200' },
  { host: 'www.hklii.hk', since: '2026-12-12', why: 'some pages hang past 20 s for scripted clients while others answer 200 (throttling)' },
];
const MANUAL_MAX_DAYS = 90;
const manualFor = u => MANUAL_HOSTS.find(m => new URL(u).host === m.host);
const walled = st => st === 403 || st === 429 || (/^ERR /.test(String(st)) && !/ENOTFOUND/.test(st));
(() => {
  const hosts = new Set(data.cards.flatMap(c => c.sources.map(s => new URL(s.url).host)));
  MANUAL_HOSTS.forEach(m => {
    ok(/^\d{4}-\d{2}-\d{2}$/.test(m.since) && m.why && m.why.length > 10, 'manual-check host ' + m.host + ' has a date and a reason');
    ok(hosts.has(m.host), 'manual-check host ' + m.host + ' is still a source host (drop stale entries)');
    ok((new Date() - new Date(m.since)) / 864e5 <= MANUAL_MAX_DAYS, 'manual-check host ' + m.host + ' was re-probed within ' + MANUAL_MAX_DAYS + ' days (since ' + m.since + ') — re-run --live, renew or drop it');
  });
  ok(!walled(200) && !walled(404) && !walled(410) && !walled(500) && !walled('ERR fetch failed ENOTFOUND') && walled(403) && walled(429) && walled('ERR timeout') && walled('ERR fetch failed ECONNRESET'), 'only 403 / 429 / network errors count as walled; 404 / 410 / 5xx and a domain that is gone stay failures');
  ok(MANUAL_HOSTS.length < hosts.size, 'manual-check hosts are the exception: most source hosts are still checked by script');
})();

async function live() {
  const UA = { 'user-agent': 'Mozilla/5.0 (Macintosh) OpenLaw-source-check' };
  const urls = [...new Set(data.cards.flatMap(c => c.sources.map(s => s.url)))];
  const manual = new Map(); // host entry → its links that were refused or gave no answer
  for (const u of urls) {
    const m = manualFor(u);
    let st = 0;
    for (let attempt = 0; attempt < 3 && st !== 200; attempt++) { // one network blip is not a dead link; three is
      if (attempt) await new Promise(r => setTimeout(r, 2000 * attempt));
      try { st = (await fetch(u, { headers: UA, redirect: 'follow', signal: AbortSignal.timeout(20000) })).status; } catch (e) { st = 'ERR ' + e.message + (e.cause && e.cause.code ? ' ' + e.cause.code : ''); }
      if (m && walled(st)) break; // a wall does not lift on retry; do not hammer it
    }
    if (m && walled(st)) {
      manual.set(m, (manual.get(m) || []).concat(u + ' answered ' + st));
      continue;
    }
    ok(st === 200, 'live source answers 200: ' + u + ' (' + st + ')');
  }
  // One line per host: GitHub keeps only 10 warnings per step, so a line per link would drop some without a word.
  manual.forEach((links, m) => console.log((process.env.GITHUB_ACTIONS ? '::warning title=OpenLaw source needs a manual check::' : 'MANUAL CHECK ') + m.host + ' — ' + m.why + ' (since ' + m.since + '); open in a browser: ' + links.join(', ')));
  console.log([...manual.values()].flat().length + ' source link(s) walled off from scripts — listed above for a manual check');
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
  for (const f of ['index.html', 'cards.js', 'law.js', 'review-due.json', 'site.webmanifest', 'icon-512.png', 'icon-maskable-512.png']) {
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
  await publishGate();
  await iconMaker();
  await selfGate();
  if (process.argv.includes('--live')) await live();
  // In CI a red run names what failed in public annotations: the log itself needs a login to read.
  if (process.env.GITHUB_ACTIONS) failedNames.slice(0, 10).forEach(n => console.log('::error title=OpenLaw test failed::' + n));
  console.log(passed + ' passed, ' + failed + ' failed' + (known_ ? ', ' + known_ + ' known bug(s)' : ''));
  process.exit(failed ? 1 : 0);
})();
