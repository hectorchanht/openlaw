// node prerender.js — writes the cards and the review log (EN, all places) into index.html between their markers,
// so the page shows real cards before any script runs, and writes review-due.json (DECISIONS.md D8: when each
// card's review window closes — derived from cards.js, published so a scheduler can read it instead of copying dates).
// test.js fails if either output is stale.
'use strict';
const fs = require('fs');
const path = require('path');
const L = require('./law.js');
const data = require('./cards.js');

function staticCards(now) {
  return L.renderSituations(L.prepare(data, now), { place: 'all', card: null }, 'en');
}
function staticLog(now) {
  return L.renderReviewLog(L.prepare(data, now), 'en');
}
function inject(html, now) {
  return html
    .replace(/<!--cards:start-->[\s\S]*<!--cards:end-->/, () => '<!--cards:start-->' + staticCards(now) + '<!--cards:end-->')
    .replace(/<!--reviews:start-->[\s\S]*<!--reviews:end-->/, () => '<!--reviews:start-->' + staticLog(now) + '<!--reviews:end-->');
}
function reviewDueJson() {
  const rows = data.cards.map(c => {
    const sit = data.situations.find(s => s.id === c.situation);
    return { id: c.id, place: c.place, situation: c.situation, checked: c.checked, reviewDays: L.reviewDays(sit), due: L.reviewDue(c, data.situations), url: 'https://openlaw.dawnstudio.app/#' + c.id };
  }).sort((a, b) => a.due < b.due ? -1 : a.due > b.due ? 1 : (a.id < b.id ? -1 : 1));
  return JSON.stringify({ source: 'https://openlaw.dawnstudio.app/cards.js', leadDays: 30, cards: rows }, null, 2) + '\n';
}
module.exports = { staticCards, staticLog, inject, reviewDueJson };

if (require.main === module) {
  const p = path.join(__dirname, 'index.html');
  fs.writeFileSync(p, inject(fs.readFileSync(p, 'utf8')));
  fs.writeFileSync(path.join(__dirname, 'review-due.json'), reviewDueJson());
  console.log('prerendered', L.prepare(data).cards.length, 'cards into index.html');
}
