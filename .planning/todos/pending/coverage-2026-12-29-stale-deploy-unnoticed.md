---
created: 2026-12-29
class: coverage
source: .planning/audits/coverage-2026-12-29.md (gap G1)
severity: high
repo: hectorchanht/openlaw
---

# No CI check compares the live files with the repo

## Evidence
- `test.js --live` compares MD5s of seven live files, but the result counts only with `--deployed`. `.github/workflows/test.yml` does not pass it, so those seven checks always pass in CI
- `dawn-publish live` compares status codes only, and `.smoke/check-site.py` checks that the page is complete, not that it is current
- If Cloudflare Pages stops deploying, readers keep an old card (an old deadline, a withdrawn line) and all three workflows can stay green
- `node test.js` KNOWN BUG "live gate: CI runs ... without --deployed" (the whole `--live` run is repeated against a stubbed stale site)
- `DECISIONS.md` D8 names `--deployed` as the check on the live `review-due.json`

## Next step
Run `node test.js --live --deployed` in the daily run and, on a push to main, after the Pages deploy has finished. Not on branches: their files differ from the live site by design.

## Done when
- A stale live file turns a workflow red, and the known-bug line is `ok()`.
