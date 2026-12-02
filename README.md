# NAM'S WIRED — Personal Internet Archive

> *"The Internet was once a place, not a feed."*

**NAM'S WIRED** (`https://namuhibi.pages.dev/`, backup at `https://nams-wired.pages.dev/`) is a static-first personal website, project archive, experimental laboratory, bilingual development diary, and nostalgic 2008–2012 Japanese visual novel fan homepage built with **Astro 5**, **TypeScript**, **Markdown/MDX**, **Pagefind**, and **Cloudflare Pages + D1 + Turnstile**.

---

## Key Features

- **Authentic 2008–2014 Retro Aesthetics**:
  - Centered fixed-width 3-column desktop shell (`1140px`), responsive on tablet & mobile.
  - Classic forum tables, thin borders, subtle background patterns, 88x31 pixel badges, live digital clock, pixel mascot (`Wired-tan`), and forum-style breadcrumbs.
  - Optional **CRT Scanline Mode** and optional **WebAudio Retro Synth** (disabled by default).
- **Five Selectable Themes** (persisted in `localStorage`):
  1. `VNS Classic` — Blue & gray classic forum
  2. `Wired Terminal` — Dark green phosphor & black
  3. `Windows XP` — Luna-inspired interface
  4. `Wonderful Everyday` — Clear blue summer sky & VN box
  5. `Sakura` — Pastel pink anime aesthetic
- **Complete Sections & Routes**:
  - `/` — Homepage (Welcome, Announcements, Featured Projects, Recent Projects, Diary, Statistics, Milestones, Random Quote)
  - `/projects` & `/projects/[slug]` — Project Archive (Forum list default + Gallery toggle, filters, search, sorting, 10 initial records)
  - `/lab` — Experimental Laboratory (`EXP-001` through `EXP-003`)
  - `/diary` — Bilingual English & Vietnamese Markdown/MDX Development Diary with tags, monthly archives, search, and `/rss.xml`
  - `/2d` — 2D Corner (Anime, Visual Novels, Manga, Vocaloid, Music, Characters, Reviews, Nostalgia, Original Wallpaper Gallery, Bookmarks)
  - `/archive` — Chronological Digital Time Capsule by year
  - `/guestbook` — Cloudflare Pages Functions + D1 + Turnstile guestbook (automatically disables submissions with clear setup instructions when unconfigured)
  - `/search` — Pagefind static search + instant static JSON index fallback
  - `/about` — Colophon & 88x31 link-me badge
  - `/wired` & `/404` — Hidden Layer 07 secret room & classic 404 page
- **Easter Eggs**:
  - Konami Code (`↑ ↑ ↓ ↓ ← → ← → B A`) or `[>_]` button opens a **sandboxed visual Wired Terminal**
  - Collectible browser badges (`5/5`), replayable retro boot sequence, and interactive mascot quips

---

## Project Structure

```text
├── .github/workflows/ci.yml   # Automated secret scan, typecheck, build, and link check
├── db/schema.sql              # Cloudflare D1 schema for guestbook & visitor stats
├── functions/api/             # Cloudflare Pages Functions (/api/guestbook, /api/stats)
├── public/assets/             # Original pixel SVG avatars, 88x31 badges, mascot, wallpapers
├── scripts/
│   ├── discover-projects.mjs  # Authorized local/GitHub draft project importer
│   ├── content-cli.mjs        # Lightweight content management CLI
│   ├── check-secrets.mjs      # Secret & credential scanner
│   ├── check-links.mjs        # Built HTML internal link checker
│   └── verify-ui.mjs          # Headless browser verification + screenshot generator
├── src/
│   ├── components/            # Sidebars, StatusBadge, CalloutBox, RetroScripts
│   ├── content/               # Astro Content Collections (projects, lab, diary, archive)
│   ├── data/                  # Editable JSON configs (profile.json, corner2d.json)
│   ├── layouts/BaseLayout.astro
│   ├── pages/                 # All Astro routes + rss.xml.ts
│   └── styles/                # themes.css (5 themes) & global.css
├── .env.example
└── wrangler.toml
```

---

## Quick Start

```bash
npm install
npm run dev
```

### Verification & Production Build

```bash
npm run check:secrets   # Scan for exposed keys/tokens/.env files
npm run check           # astro check && tsc --noEmit
npm run build           # astro build && pagefind --site dist
npm run check:links     # Verify 0 broken internal links in dist/
```

---

## Cloudflare Pages + D1 + Turnstile Setup (Optional Guestbook & Live Stats)

The website runs 100% statically out of the box. When no Cloudflare D1 binding is present, `/guestbook` disables submissions safely and explains the configuration steps.

To enable live guestbook submissions and D1 visitor statistics:

1. Create a D1 database:
   ```bash
   npx wrangler d1 create nams_wired_db
   ```
2. Apply the schema:
   ```bash
   npx wrangler d1 execute nams_wired_db --file=./db/schema.sql
   ```
3. Uncomment the `[[d1_databases]]` block in `wrangler.toml` and insert your `database_id`.
4. Configure Cloudflare Turnstile keys in Cloudflare Pages (`TURNSTILE_SITE_KEY` as variable, `TURNSTILE_SECRET_KEY` as secret — see `.env.example`).
5. Deploy:
   ```bash
   npm run deploy         # builds and deploys to https://namuhibi.pages.dev
   npm run deploy:backup  # optional: deploy to backup https://nams-wired.pages.dev
   ```

---

## License & Asset Policy

All 88x31 badges, avatars, mascot art, and wallpapers in `public/assets/` are original vector pixel graphics created for this project. No copyrighted anime artwork or unauthorized assets are redistributed.
