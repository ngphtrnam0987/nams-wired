# Testing Report — NAM'S WIRED

**Date:** 2026-12-02  
**Build Version:** `v1.0.0-wired`

---

## 1. Automated Checks Run

| Check | Command | Result | Details |
| :--- | :--- | :--- | :--- |
| Secret & Credential Scan | `npm run check:secrets` | **PASS** | 0 exposed secrets or forbidden `.env`/key files detected across `src/`, `functions/`, `scripts/`, `public/`, `db/`. |
| TypeScript & Astro Check | `npm run check` | **PASS** | `astro check && tsc --noEmit` completed with **0 errors, 0 warnings, 0 hints** across 31 files. |
| Production Build + Pagefind | `npm run build` | **PASS** | `astro build` built **33 static HTML pages** + `rss.xml` + `sitemap-index.xml` in `1.91s`; Pagefind indexed **33 pages** (`1150` words) in `0.321s`. |
| Broken Internal Links | `npm run check:links` | **PASS** | Checked all 33 built HTML files in `dist/`: **0 broken internal links**. |

---

## 2. Headless Browser Verification (`scripts/verify-ui.mjs`)

Verified against the built `dist/` bundle served over HTTP using `playwright-core` (Chromium/Chrome):

- **Homepage (`/`)**: Loaded `"NAM'S WIRED — Personal Internet Archive"`, verified accessibility landmarks (`main#main-content`, `nav.main-nav`, `h1`).
- **All 5 Retro Themes**: Switched via `#theme-select` (`vns-classic`, `wired-terminal`, `windows-xp`, `wonderful-everyday`, `sakura`) and verified `<html data-theme="...">` updates cleanly.
- **Projects Archive (`/projects`)**: Verified 10 project records rendered in default Forum List mode and toggled cleanly to Retro Thumbnail Gallery mode.
- **Project Detail Pages (`/projects/televault`, `/projects/tam-an-pet`)**: Verified thread-style metadata tables and verified live link (`https://tamanpet.vn`) on Tâm An Pet.
- **All Secondary Routes**: Verified HTTP 200 on `/lab`, `/diary`, `/diary/ghi-chu-kien-truc-viet-nam`, `/2d`, `/archive`, `/about`, and `/wired`.
- **Guestbook Fallback (`/guestbook`)**: Verified submit button is safely disabled (`disabled = true`) and D1/Turnstile setup instructions are displayed when no Cloudflare D1 backend is active.
- **Search (`/search?q=Televault`)**: Verified search returns `Televault` using Pagefind / static fallback index.
- **Easter Eggs**: Triggered Konami code (`↑ ↑ ↓ ↓ ← → ← → B A`), verified sandboxed Wired Terminal opened and responded to `whoami`.
- **Mobile Responsiveness (`390x844`)**: Verified zero horizontal overflow (`scrollWidth <= innerWidth + 2`) on mobile homepage and projects page.
- **Console & Page Errors**: 0 unexpected console or uncaught page errors (ignoring expected `404` on `/api/stats` and `/api/guestbook` when running pure static preview without Cloudflare Pages Functions).

---

## 3. Generated Screenshots (`docs/screenshots/`)

- `desktop-home-vns.png` (1280x860, VNS Classic)
- `desktop-home-wired.png` (1280x860, Wired Terminal)
- `desktop-home-wonderful.png` (1280x860, Wonderful Everyday)
- `desktop-projects.png` (1280x860, Forum List)
- `desktop-project-detail.png` (1280x860, `/projects/televault`)
- `desktop-lab.png` (1280x860, `/lab`)
- `desktop-2d.png` (1280x860, `/2d`)
- `mobile-home.png` (390x844)
- `mobile-projects.png` (390x844)
