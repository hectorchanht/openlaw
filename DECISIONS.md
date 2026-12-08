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
- **Pack 2 windows (2026-12-08):** *a family member dies* → **180 days**: the cards carry money thresholds (Hong Kong's HK$50,000 / HK$150,000 small-estate limits) and court procedure that moves (Alberta's Surrogate forms package was reissued 2026-06-01; filing fees change by regulation, so the card does not print them). *Questioned by police* → **365 days**: the rights come from the Charter, the Criminal Code and Hong Kong ordinances that change rarely, and the cards print no fees. First re-checks due: death by 2027-06-06, police by 2027-12-08.

- **Pack 3 windows (2026-12-08):** *marriage or divorce* → **365 days**: the grounds (one year apart; Hong Kong's one-year bar and five facts), residence rules and Alberta's 2-year property limit come from ordinances and Acts that change rarely, and the cards print no court fees. *A sales dispute* → **180 days**: the cards print money limits that move by regulation (Hong Kong Small Claims Tribunal HK$75,000; Alberta Court of Justice $100,000), and the official Consumer Protection Act consolidation read this step is current as of 2026-09-01 — it is revised often. First re-checks due: sale by 2027-06-06, marriage by 2027-12-08.

## D5 — Pack 2 (step 4, 2026-12-08): two new source hosts, and bridges
- **Sources:** `justice.gc.ca` (Government of Canada — the official Charter and Criminal Code text) and `legalaid.ab.ca` (Legal Aid Alberta, the public legal-aid body that runs the free 24/7 Brydges line) were added to `OFFICIAL_HOSTS`. Why: the Alberta police card rests on federal law, which no Alberta host publishes, and the free-lawyer route is Legal Aid Alberta's own service. Not added: `scc-csc.ca` / CanLII case pages — they could not be read by script, so no case law is cited (the review's gaps say so).
- **Bridges (`related`):** a card may link to another card on the page (`#hk-will`) or to a sibling Dawn product (`*.dawnstudio.app`). A bridge is never a source — sources stay official. The death cards link to the will cards and to OpenHealth's end-of-life hall (`openhealth.dawnstudio.app/#hall-si`).
- **Enforced by:** `relatedProblems` in `law.js` refuses any other host, http, or missing 繁中; `test.js` checks every in-page bridge points at a shipped card, and `--live` checks the OpenHealth page answers and still renders `hall-si`.

## D6 — Pack 3 (step 5, 2026-12-08): the seven life events are covered
- **What shipped:** marriage or divorce, and a sales dispute — Hong Kong + Alberta, 4 cards. With it the brief's seven life events exist in both places, which is the condition D1 set before any new place.
- **Sources:** no new host. Alberta divorce rests on the federal Divorce Act (`justice.gc.ca`, already allowed) and CPLEA's family site (`family.cplea.ca`, a subdomain of the allowed `cplea.ca`). The Hong Kong Consumer Council's own site was not added: CLIC describes its role, and adding a host for one fact is not worth the review surface.
- **Section numbers (D2):** Alberta cards cite the sections read in the official text this step (Divorce Act ss. 3(1), 8; Family Property Act ss. 6, 7(4); Sale of Goods Act s. 16; Consumer Protection Act ss. 2(1), 6, 7(1), 7(3), 13). Hong Kong cards cite ordinance level — elegislation.gov.hk is not script-readable; CLIC names sections, but CLIC is not the ordinance text.
- **Bridges (D5):** each marriage card links its place's will card — Hong Kong: marriage revokes a will, divorce makes gifts to the ex lapse; Alberta: marriage does not revoke, divorce cancels gifts to the ex. Each sales card links the deposit card in the same place (the same small-claims route).
- **Also fixed this step:** `sectionsEn` now reads plural cites ("ss. 99 and 100") so a plural cannot slip a section past D2; `readState` no longer throws on a malformed escape (`?utm=%`), which used to stop the page script.
- **Next (D1 reopens):** a second round of grilling (a third place, or more depth). Answered 2026-12-08 by D7–D9.
- **Enforced by:** `test.js` — all seven situations present, still only `hk` / `ab`, marriage cards link the will cards, sales cards state the small-claims limit in EN and 繁中, windows 365 / 180.

## Step 6 grilling round 2 — 2026-12-08

**How these were decided:** D6 completed the seven life events, so D1 had to be answered again. The three questions went out under Hector's standing order for seeds; the todo said to apply the recommended answer where the choice is reversible and Hector has not answered. All three are reversible (a test line, a derived field, a host already allowed). D4 (lawyer review) is still **not** decided. Any of these can be reopened by editing this file and the code it names.

## D7 — After the seven life events: depth again, and a gate on a third place
- **Question:** a third place (another Canadian province, UK, Taiwan), more situations in Hong Kong + Alberta, or the "ages 3 to 90" reading layer?
- **Decision:** depth first. Order: (1) **a reading layer for ages 3 to 90**: one plain line per card that a child can follow, EN + 繁中 (step 7); (2) Hong Kong section numbers for the police and divorce cards (D9); (3) more situations in Hong Kong + Alberta. **No third place until every shipped card has been through its first re-check**, i.e. has two reviews in its log. The first re-checks fall due 2027-06-04.
- **Why:** base facts. A new place adds 7 cards, each re-checked every 180 or 365 days (D3), plus new source hosts, and the 14-card review cycle has not run once yet. Multiplying a cost before paying it once is a guess. The reading layer adds no new law, no new sources and no new review windows: it restates facts already on the card, for 14 cards, and it is a promise the page already makes ("ages 3 to 90") but does not keep. Unkept promises break the truth-label rule as surely as a wrong place label. Each new situation adds only 2 cards, so it comes after.
- **Rejected:** Taiwan next (繁中 is already there, but it is a third legal system and a third review schedule on an untested cycle). UK (four jurisdictions under one name: the place label would mislead).
- **Enforced by:** `test.js` "D7: a third place waits until every Hong Kong + Alberta card has had its first re-check (2 reviews)". Adding a key to `PLACES` while any card has one review turns the build red. "D1: still only Hong Kong + Alberta" stays.

## D8 — Review automation: due dates derived, shown, published, and announced 30 days ahead
- **Question:** should a scheduled job open the re-check todo about 30 days before a window closes? (CI already turns red once a card is overdue.)
- **Decision:** yes. OpenLaw owns the due dates and publishes them. A scheduler reads them and does not copy them. Pieces:
  - `reviewDue(card, situations)` in `law.js` = `checked` + the situation's `reviewDays`. It is computed and never stored, so it cannot go stale.
  - Every card shows "Next check due by <date>" (繁中「下次核實限期」) next to its checked date. The reader sees when the card is next checked, not only when it was last checked.
  - `node prerender.js` writes `/review-due.json` (every card, soonest first, with its URL). It is live at https://openlaw.dawnstudio.app/review-due.json for any scheduler.
  - `dueSoon(data, now, 30)`: every test run lists cards whose window closes within 30 days. The daily CI run shows them as GitHub `::warning::` annotations. That is a warning, not a failure: the card is still valid until its window closes, when the existing overdue rule turns CI red.
- **Not done here:** the agent board opening a todo from `review-due.json`. That code lives in the agent-board repo, not here. It is filed there as its own todo. Until it ships, the CI warning and the daily overdue check still catch a missed re-check.
- **Why:** an AI-assisted re-check takes about a step of work. Finding a card overdue the morning CI goes red means the card leaves the page (the build refuses it) until someone re-checks it. A 30-day lead means a re-check is never a fire. One owner per fact: due dates come only from `cards.js`.
- **Enforced by:** `test.js`: due dates for deposit (2027-06-04), will (2027-12-06) and sale (2027-06-06); the 29-days-before / 31-days-before edge; an overdue card stays on the due list; every card renders `data-next-check` in EN + 繁中; `review-due.json` is fresh and soonest first; `--deployed` checks the live `review-due.json` md5.

## D9 — Hong Kong section numbers: ordinance level is allowed if it is admitted; HKLII is the route to sections
- **Question:** elegislation.gov.hk does not answer scripts, so Hong Kong cards cite ordinance level. Accept that, or read sections for the highest-stakes cards (police, divorce)?
- **Found this step:** HKLII (`hklii.hk`, already an allowed host) serves the dated consolidated ordinance text as JSON, section by section. Example: Police Force Ordinance (Cap. 232), version of 2025-08-24, s. 50 read by script. The "not script-readable" fact is true of elegislation only, not of the ordinance text.
- **Decision:** accept ordinance level for now, under a new honesty rule: **a card that cites no section number must say in its newest review's gaps (EN + 繁中) that the section numbers were not read.** Sections for the police and divorce cards are read from HKLII's dated text in a later step (D7 order, item 2). The review names the HKLII version date, and its gaps say the text is HKLII's consolidation, not the verified copy on e-Legislation. D2 does not change: a number shows only where the newest review read it.
- **Why:** ordinance-level citing is not wrong, only less precise; a section nobody read is the likely silent error (D2). A wrong card is worse than no card, and a card that hides how it was checked is worse than one that says it.
- **Enforced by:** `sectionProblems` in `law.js` (refuses a card with no section number whose gaps do not say "section … not read" and 「條號 … 未」); `test.js` "D9 refuses: …" (EN missing, 繁中 missing) and "D9: HKLII … is an allowed host".

## D4 — Path to a human legal reviewer — OPEN (Hector's call)
- **Question:** "not yet reviewed by a lawyer" — does it need a path to review by a qualified lawyer?
- **Options:** (a) keep the honest label, no lawyer review yet — no cost; (b) pay a Hong Kong solicitor and an Alberta lawyer to review each card — real money per card per review cycle; (c) seek a pro-bono or law-school-clinic partner (e.g. Hong Kong university law clinics, Alberta's public legal education bodies) — no fee, but outreach is a message sent on Hector's behalf.
- **Status:** not decided — it spends money (b) or sends messages as Hector (c). Until decided, every review says "not yet reviewed by a lawyer" (test-enforced) and the ROADMAP lists it as open.
