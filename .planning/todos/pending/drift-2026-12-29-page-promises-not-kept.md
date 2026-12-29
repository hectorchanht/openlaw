---
created: 2026-12-29
class: drift
source: .planning/audits/drift-2026-12-29.md (finding 9)
severity: medium
repo: hectorchanht/openlaw
---

# "What it is" and the guardrail promise things the cards do not have

## Evidence
- `index.html:181` lists "general principles" as a place label. D1 rejected that layer because it reads as local law, and `law.js` accepts only `hk` / `ab`
- `index.html:181` promises "case anchors" in the advanced version. D5 says no case law is cited, and a search of `cards.js` found no case citation
- `index.html:181` says high-stakes cards tell you what a lawyer should cost. A review on the Hong Kong police card says legal fees are not shown (`cards.js:822`)
- The 繁中 text makes the same three promises

## Next step
Remove the three promises in EN and 繁中, or decide to build them.

## Done when
- Every promise on the page matches a card or is marked as planned.
