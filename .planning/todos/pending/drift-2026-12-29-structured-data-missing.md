---
created: 2026-12-29
class: drift
source: .planning/audits/drift-2026-12-29.md (finding 13)
severity: low
repo: hectorchanht/openlaw
---

# No structured data on the public page

## Evidence
- `index.html` has no `application/ld+json`
- The board consistency template (conv-680) asks for it on every public page

## Next step
Add JSON-LD that says this is legal education, not a legal service.

## Done when
- The page carries valid JSON-LD and a test covers it.
