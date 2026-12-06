# OpenLaw

**The law everyone needs, in the plainest language.**

OpenLaw opens the law that touches ordinary life: plain language, ages 3 to 90, free to read, organised by the moment you need it — not by statute book. Education, not legal advice.

**Live:** https://openlaw.dawnstudio.app/

Founding brief: `~/openlaw-idea-2026-11-21.md` in the Dawn workspace (filed 2026-11-21). Single static page, no trackers, EN / 繁中 toggle.

Status: Founding — direction set, grilling not yet done. No content cards are published yet; the seed content pack is the next step.

## Status
Seed content pack live (2026-12-06): 6 situation cards — withheld rental deposit, being let go at work, making a will — each for Hong Kong and Alberta. Next: Space, then grilling (jurisdiction order, depth, review cadence).

## Files
- `cards.js` — the content: situations and cards (EN / 繁中). Plain data, no build.
- `law.js` — card core: validates every card, renders it, reads/writes URL state (`?place=hk|ab`, `?lang=zh`, `#<card-id>`).
- `prerender.js` — `node prerender.js` writes the cards into `index.html` so they show before any script runs.
- `test.js` — `node test.js` (offline seams) · `node test.js --live` (also every source link answers 200). CI runs `--live` on every push and daily.

## Rules the tests enforce
- Every card names its place (`hk` / `ab`) and shows it — a card without a place is a defect and is not shown.
- Every source is https on an official or public-legal-information host (`OFFICIAL_HOSTS` in `law.js`).
- Every field exists in EN and 繁中; every card shows "education, not legal advice" and its `checked` date.
- A card not re-checked within 365 days fails the build (review cadence is part of the product).
- STATUS states the real card count; the static pre-render matches the data.

## Adding a card
Add it to `cards.js` with facts checked against the official sources you list, set `checked` to today, then `node prerender.js && node test.js --live`, update STATUS, commit, push. Cloudflare Pages deploys `main` on push.
