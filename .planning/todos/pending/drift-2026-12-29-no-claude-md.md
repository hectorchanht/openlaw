---
created: 2026-12-29
class: drift
source: .planning/audits/drift-2026-12-29.md (finding 14)
severity: low
repo: hectorchanht/openlaw
---

# No CLAUDE.md, so agent rules live in comments and README history

## Evidence
- No CLAUDE.md or AGENTS.md at the root
- Rules are scattered: shared copies are not edited here (`functions/_middleware.js:4`, `.smoke/RESULTS.md`), allowlist sync (`.github/workflows/dawn-publish.yml:3`), `known()` meaning (`test.js:418-419`)

## Next step
Write a short CLAUDE.md per the owner's claude-md standard.

## Done when
- An agent finds these rules in one file.
