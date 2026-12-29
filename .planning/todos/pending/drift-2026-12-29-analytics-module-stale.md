---
created: 2026-12-29
class: drift
source: .planning/audits/drift-2026-12-29.md (finding 8)
severity: medium
repo: hectorchanht/openlaw
---

# Inlined Dawn Analytics is v1.3.0; the shared source is v1.5.0, and no gate notices

## Evidence
- `index.html:342` `$lib_version: '1.3.0'`; the current dawn-analytics `browser/dawn-analytics.js` has v1.5.0 changes
- dawn-analytics `scripts/check-inline.mjs index.html`: FAIL, stale or edited copy, exit 1
- Copied shared module. Reuse: dawn-analytics `browser/dawn-analytics.js`, byte for byte. The chrome and publish tools have a CI check; this copy has none

## Next step
Run `check-inline.mjs --write index.html`, keep the site wrapper, and run the check in CI.

## Done when
- `check-inline.mjs` passes, and CI turns red when the copy is old.
