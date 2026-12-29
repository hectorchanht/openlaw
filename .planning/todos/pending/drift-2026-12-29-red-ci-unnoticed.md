---
created: 2026-12-29
class: drift
source: .planning/audits/drift-2026-12-29.md (finding 2)
severity: high
repo: hectorchanht/openlaw
---

# A red daily run reaches nobody, and one failing step hides the next

## Evidence
- 14 red runs in 8 days while 5 more pushes landed on main; no todo or commit mentions it
- README relies on that signal: `README.en.md:24` (CI runs `--live` on every push and daily) and `DECISIONS.md` D3 (an overdue card turns the build red). While CI is already red, an overdue card or a dead link changes nothing visible
- `.github/workflows/test.yml:15-17`: the Dawn Chrome check runs after the live test, so it was skipped in the failed runs inspected. It passes locally today

## Next step
Split offline tests, live links and the chrome check into separate jobs, and send a failed scheduled run to the agent board.

## Done when
- A blocked source host no longer hides the offline tests or the chrome check, and a red daily run opens a todo.
