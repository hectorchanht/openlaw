---
created: 2026-12-29
class: drift
source: .planning/audits/drift-2026-12-29.md (finding 1)
severity: high
repo: hectorchanht/openlaw
---

# CI `test` has been red since 2026-12-21: kings-printer.alberta.ca now blocks scripts

## Evidence
- Every `test` run from `b1c0cb4` (2026-12-21 23:18 UTC) to `8218ce1` (2026-12-29) failed: 14 in a row, 7 pushes and 7 daily runs. The failing step is `node test.js --live`. Last green: `19c0582`
- `node test.js --live` here on 2026-12-29: 1314 passed, 10 failed. A separate probe of all 98 source links found the same 10: every `kings-printer.alberta.ca` PDF answers 403 with a Cloudflare block page
- These are 8 of the 9 Alberta cards (all but ab-police). The links were not opened in a browser, so whether readers can open them is unconfirmed
- The host is not in `MANUAL_HOSTS` (`test.js:966-970`). CI log text was not readable without a login, so "same cause in CI" is inferred from the local result
- Repeated pitfall: the same thing happened on 2026-12-12 with justice.gc.ca and was handled in `ccf4d76`

## Next step
Open the 10 PDFs in a browser. If they load, add the host to `MANUAL_HOSTS` with today's date and reason; if not, find another official link.

## Done when
- The `test` workflow is green on main, and each of the 10 links has been opened once by a person or browser.

## Update 2027-01-01 (step 10, D13)
- `kings-printer.alberta.ca` was added to `MANUAL_HOSTS`: its 403s are now a "check by hand" warning on every run, not a failure. A 404 / 410 / 5xx still fails.
- Still open: nobody has opened the 10 PDFs in a browser, so whether readers can open them is unconfirmed. Do that, or replace the links.

## Update 2027-01-01 (step 11, D14)
- Re-probed by script: still 403 (canlii.org too). The block was not worked around, and no browser was used, so the 10 PDFs are still unopened.
- Open them in the same sitting as the Automobile Insurance Administration Regulation (claim deadline), which step 11 also left unread.

## Update 2027-01-02 (D15)
- The CI half of "done when" is met: `test` on main passed on `aab93d2` (run 53258798793). `open.alberta.ca` and `www.albertacourts.ca` joined `MANUAL_HOSTS`; 404 / 410 / 5xx and a vanished domain still fail.
- Each CI run now prints one warning per refusing host with all its links. Before, the 10 King's Printer and Justice Laws links used up GitHub's 10 warnings per step, so a silent `www.elegislation.gov.hk` was never shown there.
- Still open, unchanged: nobody has opened the 10 King's Printer PDFs in a browser.
