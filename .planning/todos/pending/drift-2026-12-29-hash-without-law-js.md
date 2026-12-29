---
created: 2026-12-29
class: drift
source: .planning/audits/drift-2026-12-29.md (finding 12)
severity: low
repo: hectorchanht/openlaw
---

# Without `law.js`, following a card link throws

## Evidence
- `index.html:217` uses `OpenLaw` with no guard, while `index.html:194-195` guards it
- `node test.js` KNOWN BUG at `test.js:807`: the pre-rendered card then does not open

## Next step
Guard the handler the way the lines above it do.

## Done when
- The known-bug line is `ok()`.
