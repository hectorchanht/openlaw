# OpenLaw

**The law everyone needs, in the plainest language.**

OpenLaw opens the law that touches ordinary life: plain language, ages 3 to 90, free to read, organised by the moment you need it — not by statute book. Education, not legal advice.

**Live:** https://openlaw.dawnstudio.app/

Founding brief: `~/openlaw-idea-2026-11-21.md` in the Dawn workspace (filed 2026-11-21). Single static page, no trackers, EN / 繁中 toggle.

Status: Founding — direction set, grilling not yet done. No content cards are published yet; the seed content pack is the next step.

## Status
Seed content pack live (2026-12-06): 6 situation cards — withheld rental deposit, being let go at work, making a will — each for Hong Kong and Alberta.
Space started (2026-12-06): a public review log on every card and one list on the page (`#reviews`) — when each card was checked, by whom, against which of its sources, what was corrected, and what was NOT verified. All checks so far are AI-assisted, not lawyer-reviewed, and the log says so. Next: grilling (jurisdiction order, depth, review cadence).

## Files
- `cards.js` — the content: situations and cards (EN / 繁中). Plain data, no build.
- `law.js` — card core: validates every card, renders it, reads/writes URL state (`?place=hk|ab`, `?lang=zh`, `#<card-id>`).
- `prerender.js` — `node prerender.js` writes the cards and the review log into `index.html` so they show before any script runs.
- `test.js` — `node test.js` (offline seams) · `node test.js --live` (also every source link answers 200). CI runs `--live` on every push and daily.

## Rules the tests enforce
- Every card names its place (`hk` / `ab`) and shows it — a card without a place is a defect and is not shown.
- Every source is https on an official or public-legal-information host (`OFFICIAL_HOSTS` in `law.js`).
- Every field exists in EN and 繁中; every card shows "education, not legal advice" and its `checked` date.
- A card not re-checked within 365 days fails the build (review cadence is part of the product).
- Every card has a review log (`reviews`); each review names its date, who checked (`by`), what was checked (`what`), what was NOT verified (`gaps` — "nothing open" is an answer, silence is not), optional corrections (`fixed`), and `against` — sources that must be on the card. The newest review date must equal `checked`: no date without a review behind it.
- STATUS states the real card count; the static pre-render (cards and review log) matches the data.

## Adding a card
Add it to `cards.js` with facts checked against the official sources you list, add a review entry to its `reviews` dated today (and set `checked` to the same date), then `node prerender.js && node test.js --live`, update STATUS, commit, push. Cloudflare Pages deploys `main` on push.
