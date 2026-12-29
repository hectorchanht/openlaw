---
created: 2026-12-29
class: coverage
source: .planning/audits/coverage-2026-12-29.md (gap G2)
severity: medium
repo: hectorchanht/openlaw
---

# The red run for an overdue card does not name the card

## Evidence
- `node test.js` with the clock at 2027-06-05 exits 1, but the failures are "static pre-render is fresh (run: node prerender.js)" and similar. No line says "overdue" or which card
- The card rules at the top of `test.js` use a fixed date (`NOW`, 2026-12-08), so they never see a card become overdue
- Following the printed advice removes the overdue card from the page instead of prompting a re-check
- The `RE-CHECK DUE` line in the same output does list the card, as a warning
- `node test.js` KNOWN BUG "D3 alarm"; first due date is 2027-06-04 (four cards)

## Next step
In `test.js`, also run `cardProblems` with today's date and print the overdue message for each card.

## Done when
- With the clock past a due date the failure names the card and its window, and the known-bug line is `ok()`.
