---
created: 2026-12-29
class: drift
source: .planning/audits/drift-2026-12-29.md (finding 15)
severity: low
repo: hectorchanht/openlaw
---

# Ten finished worktrees remain, and they distort the duplicate-code sweep

## Evidence
- `git worktree list`: 10 under `.claude/worktrees/` before this sweep, all clean, every branch already merged into main. `origin/dawn-chrome` is merged too
- There is no `.gitignore`, so `.claude/` shows as untracked in the main checkout
- The sweep run in the main checkout counts them: 202 clones, 29183 duplicated lines. In a clean worktree it is 0

## Next step
Remove the merged worktrees and branches after a last clean check, and add a `.gitignore`. Also ask agent-board to add `.claude/worktrees` to the sweep's ignore list.

## Done when
- The sweep in the main checkout reports the same numbers as a clean clone.
