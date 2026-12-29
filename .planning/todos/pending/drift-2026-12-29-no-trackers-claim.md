---
created: 2026-12-29
class: drift
source: .planning/audits/drift-2026-12-29.md (finding 3)
severity: high
repo: hectorchanht/openlaw
---

# READMEs say "no trackers"; the page ships PostHog analytics

## Evidence
- `README.en.md:11` (no trackers) and `README.md:11` (沒有追蹤器)
- `index.html:233-565`: Dawn Analytics (PostHog), wired in `a7835de` on 2026-11-30. It sends page and outbound-link events to us.i.posthog.com (`index.html:275`)
- The page text (`index.html:181`) does not mention analytics either

## Next step
Replace the claim in both READMEs with what is collected and how to stop it.

## Done when
- README and page describe the analytics that actually run.
