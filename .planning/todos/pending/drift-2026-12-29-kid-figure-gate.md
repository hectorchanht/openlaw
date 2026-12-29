---
created: 2026-12-29
class: drift
source: .planning/audits/drift-2026-12-29.md (finding 5)
severity: medium
repo: hectorchanht/openlaw
---

# The child-line figure check does not know eight number words

## Evidence
- Rule: `README.en.md:35`, every figure in the child line is already on the card (D10)
- `law.js:96` leaves out thirteen, fourteen, sixteen to nineteen, seventy and eighty
- `node test.js` KNOWN BUG (`test.js:668-670`): "eighteen days" is accepted on a card that never says 18

## Next step
Complete the word list and turn the two `known()` lines into `ok()`.

## Done when
- Both known-bug lines are `ok()`.
