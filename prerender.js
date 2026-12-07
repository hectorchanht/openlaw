// node prerender.js — writes the cards and the review log (EN, all places) into index.html between their markers,
// so the page shows real cards before any script runs. test.js fails if this output is stale.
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
module.exports = { staticCards, staticLog, inject };

if (require.main === module) {
  const p = path.join(__dirname, 'index.html');
  fs.writeFileSync(p, inject(fs.readFileSync(p, 'utf8')));
  console.log('prerendered', L.prepare(data).cards.length, 'cards into index.html');
}
