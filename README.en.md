# OpenLaw

**[繁體中文](README.md) | [English](README.en.md)**

**The law everyone needs, in the plainest language.**

OpenLaw opens the law that touches ordinary life: plain language, ages 3 to 90, free to read, organised by the moment you need it — not by statute book. Education, not legal advice.

**Live:** https://openlaw.dawnstudio.app/

Founding brief: `~/openlaw-idea-2026-11-21.md` in the Dawn workspace (filed 2026-11-21). Single static page, no trackers, EN / 繁中 toggle.

## Status
Seed content pack live (2026-12-06): 6 situation cards — withheld rental deposit, being let go at work, making a will — each for Hong Kong and Alberta.
Space started (2026-12-06): a public review log on every card and one list on the page (`#reviews`) — when each card was checked, by whom, against which of its sources, what was corrected, and what was NOT verified. All checks so far are AI-assisted, not lawyer-reviewed, and the log says so. Grilling done (2026-12-07) — decisions in `DECISIONS.md`: depth before breadth (Hong Kong + Alberta first); section numbers only where a review read them; tenancy + employment re-checked every 180 days, wills every 365; lawyer review still open. Situation pack 2 live (2026-12-08): a family member dies, being questioned by police — Hong Kong + Alberta, 10 cards in all; death cards bridge to the will cards and OpenHealth (`related`). Situation pack 3 live (2026-12-08): marriage or divorce, a sales dispute — 14 cards in all; the brief's seven life events are covered in both places (`DECISIONS.md` D6). Grilling round 2 done (2026-12-08, D7–D9): depth again (a reading layer for ages 3 to 90 next, then Hong Kong section numbers via HKLII); no third place until every card has had its first re-check; each card shows its next-check date, published at `/review-due.json`. Reading layer live (2026-12-09, D10): every card has one plain line a child can follow (`kid`, EN + 繁中, "Said simply"); it restates only the card, and its wording check is logged without moving `checked` (it did not re-read the sources). Hong Kong section numbers live (2026-12-09, D11): the police and marriage-or-divorce cards cite sections read in HKLII's dated ordinance text, after a full source re-check (CLIC re-read too) that moved both cards' `checked` to 2026-12-09 and corrected two lines (custody "as soon as practicable"; divorce also ends the ex's role as executor). Situation pack 4 live (2026-12-09, D12): a debt collector is chasing me, and I have been sued (court papers arrived) — Hong Kong + Alberta, 18 cards in all, picked for reach, cost of a mistake and a free official route; Hong Kong sections read on HKLII, Alberta on the King's Printer text; re-checked every 180 days. Situation pack 5 live (2027-01-01, D13): a car accident — Hong Kong + Alberta, 20 cards in all; Alberta written under the Care-First system that took effect that day, from the government's pages and the legislature's bills, because the King's Printer site blocks scripts; what was not read is named in the card's log. The 60-day deadline to appeal to the Care-First Tribunal was added the same day (D14), from the standard policy and the Tribunal's Rules; the deadline to claim benefits is still not confirmed, and the card says so. Next: confirm that claim deadline in the regulation itself, then the first re-check of every card (from 2027-06-04).

## Files
- `cards.js` — the content: situations and cards (EN / 繁中). Plain data, no build.
- `law.js` — card core: validates every card, renders it, reads/writes URL state (`?place=hk|ab`, `?lang=zh`, `#<card-id>`).
- `prerender.js` — `node prerender.js` writes the cards and the review log into `index.html` so they show before any script runs.
- `review-due.json` — written by `prerender.js`: when each card's review window closes (D8), for schedulers to read.
- `scripts/make-icons.mjs` — `node scripts/make-icons.mjs` draws `favicon.svg`, `favicon.ico` and every app icon from the one mark in that file (no deps). `test/icons.test.mjs`, run by `test.js`, redraws them and fails on any difference, a second edge colour or a mark outside the launcher's circle crop.
- `DECISIONS.md` — product decisions (grilling): what, why, which code enforces it.
- `test.js` — `node test.js` (offline seams) · `node test.js --live` (also every source link answers 200; a site in `MANUAL_HOSTS` that refuses scripts is listed for a check by hand instead, and a dead link always fails). CI runs `--live` on every push and daily.

## Rules the tests enforce
- Every card names its place (`hk` / `ab`) and shows it — a card without a place is a defect and is not shown.
- Every source is https on an official or public-legal-information host (`OFFICIAL_HOSTS` in `law.js`).
- A card's optional `related` links go only to another card on the page (`#id`) or a sibling Dawn product (`*.dawnstudio.app`) — a bridge, never a source.
- Every field exists in EN and 繁中; every card shows "education, not legal advice" and its `checked` date.
- A card not re-checked within its situation's `reviewDays` fails the build — 180 for tenancy, employment, a death in the family, a sales dispute, a debt collector, being sued and a car accident, 365 (the default and maximum) for wills, police questioning and marriage or divorce (review cadence is part of the product).
- A section number in the provisions layer must have been read by the newest review (named in its `what` or `fixed`), and EN and 繁中 must cite the same sections; otherwise cite the Part or ordinance.
- Every card has a review log (`reviews`); each review names its date, who checked (`by`), what was checked (`what`), what was NOT verified (`gaps` — "nothing open" is an answer, silence is not), optional corrections (`fixed`), and `against` — sources that must be on the card. The newest review date must equal `checked`: no date without a review behind it.
- A card citing no section number says in its newest review that the section numbers were not read (D9). A review checked against HKLII names the HKLII version date it read and says the text is HKLII's consolidation, not the verified e-Legislation copy (D9, D11). No third place until every card has two reviews (D7). Cards due within 30 days show as CI warnings (D8).
- Every card has a child line (`kid`, EN + 繁中): EN ≤ 130 / 繁中 ≤ 50 characters, every figure in it already on the card (D10). A wording-only review (`scope: 'reading'`) names no source, admits the sources were not re-read, and never sets `checked` or counts as a re-check.
- A card on the list is a preview (T17, conv-463): its place, one line (clamped to 4 lines), child line and a one-line "checked · not legal advice" footer stay on the surface; the law, options, provisions, sources, review log and full disclaimer open in place under "Read the full card" / 「睇全張卡」. A `#card` link opens that card.
- STATUS states the real card count; the static pre-render (cards and review log) matches the data.

## Adding a card
Add it to `cards.js` with facts checked against the official sources you list, write its child line (`kid`, EN + 繁中), add a review entry to its `reviews` dated today (and set `checked` to the same date), then `node prerender.js && node test.js --live`, update STATUS, commit, push. Cloudflare Pages deploys `main` on push.
