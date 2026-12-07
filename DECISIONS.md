# OpenLaw — decisions

One record per product decision. Each says what was decided, why (from the base facts, not habit), how the code enforces it, and who can reopen it.

## Step 3 grilling — 2026-12-07

**How these were decided:** the questions were put to Hector on the agent board (2026-12-06/07) under his standing order for seeds ("auto-start and develop, one shippable step at a time"). No answer came, so — per the grilling rule — the recommended answer was applied for D1–D3 (each is reversible: one data field or one rule). D4 involves money and is **not** decided; it stays open for Hector. Any of these can be reopened by editing this file and the code it names.

## D1 — Jurisdiction order: depth before breadth
- **Question:** after Hong Kong + Alberta, add more places, or more situations in these two first?
- **Decision:** more situations in Hong Kong + Alberta first. No new place until the brief's seven life events (deposit, let go, will, a family member dies, police questioning, marriage/divorce, a sales dispute) are covered in both.
- **Why:** every card must be re-checked on a schedule (D3). Each new place multiplies that review cost across every situation; each new situation adds only two cards. Three situations is a seed — a reader who finds their situation missing gets nothing, whatever place they are in. A "general principles" layer was rejected: it is easily read as local law, which breaks "jurisdiction is a truth label".
- **Enforced by:** `test.js` still requires every situation to have a `hk` and an `ab` card; `PLACES` in `law.js` stays `hk` / `ab`.

## D2 — Depth: next situations, and the provisions layer
- **Next situations:** a family member dies (pairs with "make a will"; the bridge to OpenHealth) and being questioned by police (highest stakes; most needs the "find a lawyer" route). Each × Hong Kong + Alberta = 4 cards — situation pack 2.
- **Provisions layer ("The actual provisions"):** a section number appears only where the newest review read that section in the official text; otherwise the card cites the Part or the ordinance. EN and 繁中 must cite the same sections.
- **Why:** a wrong card is worse than no card. A section number looks authoritative; one nobody read is the most likely silent error.
- **Enforced by:** `sectionProblems` in `law.js` — every `s. N` in `en.advanced` must appear in the newest review's `what` or `fixed`, and the `第 N 條` set in `zh.advanced` must match. Tests: "refuses: section number the review did not read", "refuses: EN and 繁中 cite different sections", "refuses: Cap. 57 section number while the review says sections were not read". Known limit: sections are matched by number, not by Act — a card citing two Acts needs the review to name both numbers (hk-will does).

## D3 — Review cadence
- **Decision:** tenancy and employment cards are re-checked every **180 days**; wills every **365 days**. Default and maximum window: 365; minimum 30.
- **Why:** money limits and statutory figures in tenancy and employment (tribunal limits, notice and termination pay, minimum wage) change by regulation, often yearly; wills law changes rarely. An AI-assisted re-check is cheap; a stale figure on a "checked" card costs the reader real money. 90 days for all was rejected: four times the work for areas that do not move.
- **Enforced by:** `reviewDays` per situation in `cards.js`; `cardProblems` refuses a card older than its situation's window; CI runs daily, so an overdue card turns the build red. First re-checks due: deposit + let go by 2027-06-04, wills by 2027-12-06.

## D4 — Path to a human legal reviewer — OPEN (Hector's call)
- **Question:** "not yet reviewed by a lawyer" — does it need a path to review by a qualified lawyer?
- **Options:** (a) keep the honest label, no lawyer review yet — no cost; (b) pay a Hong Kong solicitor and an Alberta lawyer to review each card — real money per card per review cycle; (c) seek a pro-bono or law-school-clinic partner (e.g. Hong Kong university law clinics, Alberta's public legal education bodies) — no fee, but outreach is a message sent on Hector's behalf.
- **Status:** not decided — it spends money (b) or sends messages as Hector (c). Until decided, every review says "not yet reviewed by a lawyer" (test-enforced) and the ROADMAP lists it as open.
