---
created: 2026-12-29
class: drift
source: .planning/audits/drift-2026-12-29.md (finding 10)
severity: medium
repo: hectorchanht/openlaw
---

# README file list and add-a-file steps predate the publish allowlist

## Evidence
- `README.en.md:18-24` omits `functions/`, `_routes.json`, `dawn-publish.json`, `dawn-chrome.json`, `platform-stores.json`, `scripts/dawn-chrome.mjs`, `.smoke/` and `404.html`
- Since `d74428d` a new site file answers 404 until it is in `_routes.json` (`functions/_middleware.js:1-4`); neither README says so
- `law.js:6` still says only tenancy and employment have the 180-day window; `README.en.md:31` lists six situations

## Next step
Add the missing files and one line on the allowlist to both READMEs; correct the `law.js` comment.

## Done when
- Every tracked file or folder has a line, and the allowlist step is written down.
