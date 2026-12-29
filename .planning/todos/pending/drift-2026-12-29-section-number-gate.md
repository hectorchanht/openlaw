---
created: 2026-12-29
class: drift
source: .planning/audits/drift-2026-12-29.md (finding 4)
severity: high
repo: hectorchanht/openlaw
---

# The "no unread section number" gate misses common ways to write a section

## Evidence
- Rule: `README.en.md:32` and D2 in `DECISIONS.md`. Code: `law.js:69-94`
- `node test.js` KNOWN BUG (`test.js:678-684`): "section 12", "sections 13, 14", 「第十二條」 and 「第 22(1) 及 23 條」 are not fully read. A card with an unread "section 12" passes every rule
- This is the error D2 calls the most likely silent one. The tests show the hole with an altered card. A quick search of the shipped cards found one such cite, 「第十一條」 on hk-police, which D11 records as read

## Next step
Extend `sectionsEn` / `sectionsZh`, then turn the four `known()` lines into `ok()`.

## Done when
- The four known-bug lines are `ok()` and all shipped cards still pass.
