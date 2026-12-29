---
created: 2026-12-29
class: drift
source: .planning/audits/drift-2026-12-29.md (finding 11)
severity: low
repo: hectorchanht/openlaw
---

# `validDate` accepts dates that do not exist, such as 2026-02-30

## Evidence
- `law.js:176-178` relies on `Date.parse`, which rolls the date over
- `node test.js` KNOWN BUG (`test.js:713-716`): a card checked on "2026-11-31" is shown with that date
- openhealth has the same bug in its own copy of the function (its drift audit of the same day, finding 11)

## Next step
Compare the parsed date with the input string; fix both repos together.

## Done when
- Both known-bug lines are `ok()`.
