---
created: 2026-12-29
class: drift
source: .planning/audits/drift-2026-12-29.md (finding 7)
severity: medium
repo: hectorchanht/openlaw
---

# The analytics comment promises an opt-out control that does not exist

## Evidence
- `index.html:233` says "opt-out in footer/settings"; nothing outside the module calls `DA.setOptOut` (`index.html:523`)
- Only Do Not Track stops collection (`index.html:314`). `node test.js` KNOWN BUG at `test.js:853`

## Next step
Add a footer control through the shared chrome or analytics module, not a local one-off.

## Done when
- A reader can turn analytics off on the page, and the known-bug line is `ok()`.
