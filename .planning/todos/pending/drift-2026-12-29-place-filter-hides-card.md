---
created: 2026-12-29
class: drift
source: .planning/audits/drift-2026-12-29.md (finding 6)
severity: medium
repo: hectorchanht/openlaw
---

# A link to a card is ignored when the place filter hides that card

## Evidence
- `README.en.md:36`: a `#card` link opens that card
- `node test.js` KNOWN BUG (`test.js:803-805`): `?place=hk#ab-debt` shows no Alberta card and no message; the same happens from the review log with Hong Kong chosen
- `index.html:216-220`: the hashchange handler looks the card up but never changes the filter

## Next step
When the linked card belongs to another place, reset the filter to show it.

## Done when
- Both known-bug lines are `ok()`.
