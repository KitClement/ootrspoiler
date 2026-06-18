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

## Visual trackers

- **Dungeon Items** — one row per required dungeon (+ Ganon), showing the item
  icons it needs. Icons are greyed until obtained and light up when you check the
  item off in the route. `+` between icons means all of them together. A
  "this or that" group shows its options in parentheses; click the one you'll
  use (here or on its chip) and the group collapses to just that item — click it
  again to reopen the choice. Always-needed items show automatically; items that
  are only *sometimes* required appear once you turn them on per dungeon.
- **Chip dungeon tags** — each route chip lists the dungeons it's needed for in
  up to three groups: `needed for:` (always, fixed), `required (pick to use):`
  (this-or-that options — click to choose this item as that dungeon's option),
  and `sometimes (tap to add):` (toggle to add it to that dungeon for this seed).
  All of these drive what shows in the Dungeon Items tracker.
- **Entrance Layout** — the shuffled `entrance → dungeon` map, with the reward
  behind each entrance shown as a medallion/stone icon; required rows are
  highlighted.

## Icons

Item/reward art lives in `public/icons/{item,reward}/` as `<key>.png` (color) and
`<key>-bw.png` (greyed). Only the used subset is committed; regenerate from the
full source library with `bash scripts/copy-icons.sh` (reads `Resources/`).

## Hosting

Pushing to `main` deploys to GitHub Pages via `.github/workflows/deploy.yml`. The
Vite `base` defaults to `/ootrspoiler/`; override with `BASE_PATH=/ npm run build`
for a root domain or Netlify. (Enable Pages → "GitHub Actions" in repo settings.)

State is saved per-browser in `localStorage`. **Export** downloads a JSON backup
of your own notes/progress. There is intentionally **no import** of any external
file — race rules forbid loading spoiler data, so all entry is manual.
