# OoTR Spoiler Race Tracker

A manual-entry helper for Ocarina of Time Randomizer **spoiler log races**. You
read your spoiler file by hand and type a compact summary of the seed; the tool
works out which items you need to chase, folds each dungeon's entrance-access
requirements into the dungeon behind it, and gives you draggable, checkable chips
to plan and track your route. No file parsing — fully manual, per race rules.

## Develop

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build to dist/
npm test         # unit tests for parsing + item logic
```

## Input formats

All inputs are 2-letter codes, concatenated or space/comma separated.

- **Dungeons:** `de` Deku · `do` Dodongo · `ja` Jabu · `fo` Forest · `fi` Fire ·
  `wa` Water · `sh` Shadow · `sp` Spirit · `bo` Well · `ic` Ice · `ge` GTG
- **Rewards (9 slots: Free, Deku, Dodongo, Jabu, Forest, Fire, Water, Shadow,
  Spirit):** `st` Stone · `fo/fi/wa/sh/sp/li` the six medallions

**Layout boxes are positionally paired:** entry *i* of the *entrances* box is the
entrance that leads to the dungeon at entry *i* of the *dungeons* box.

A dungeon is **required** when its reward is a medallion. Turn on **All Dungeons**
when stones are also required. Boss items (Magic, Bow, Light Arrows) are always
required.

## Hosting

Pushing to `main` deploys to GitHub Pages via `.github/workflows/deploy.yml`. The
Vite `base` defaults to `/ootrspoiler/`; override with `BASE_PATH=/ npm run build`
for a root domain or Netlify. (Enable Pages → "GitHub Actions" in repo settings.)

State is saved per-browser in `localStorage`; use **Export/Import** to move a race
between devices.
