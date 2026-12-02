# Testing Report — NAM'S WIRED (Subahibi Complete Visual Overhaul)

**Date:** 2026-12-03  
**Build Version:** `v1.0.0-wired` (Wonderful Everyday Edition)  
**Production URL:** https://namuhibi.pages.dev/ (Backup: https://nams-wired.pages.dev/)

---

## 1. Automated Asset & Code Validation

| Check | Command | Result | Details |
| :--- | :--- | :--- | :--- |
| Asset Acquisition | `npm run download-assets` | **PASS** | Acquired 12 Wikimedia Commons scenery photos (`CC0`, `Public domain`, `CC BY 2.0/3.0/4.0`, `CC BY-SA 2.0/4.0`) with SHA-256 deduplication and contact sheet (`asset-staging/contact-sheets/scenery-contact-sheet.png`). |
| Asset Optimization | `npm run optimize-assets` | **PASS** | Converted 12 scenes to optimized WebP backgrounds/thumbnails/banners + 3 multi-frame GIF89a animated pixel decorations (`new-blink.gif`, `sparkle.gif`, `cloud-drift.gif`). |
| Asset Licensing Gate | `npm run validate-assets` | **PASS** | Verified 31 licensed WebP production files in `public/assets/subahibi/`; confirmed `asset-staging/` is excluded from Git and `dist/`. |
| Secret & Credential Scan | `npm run check:secrets` | **PASS** | 0 exposed secrets or forbidden `.env`/key files detected. |
| TypeScript & Astro Check | `npm run check` | **PASS** | `astro check && tsc --noEmit` completed with **0 errors, 0 warnings, 0 hints** across 37 files. |
| Production Build + Pagefind | `npm run build` | **PASS** | Built **34 static HTML pages** + `rss.xml` + `sitemap-index.xml`; Pagefind indexed **34 pages** (`1264` words). |
| Broken Internal Links | `npm run check:links` | **PASS** | Verified **0 broken internal links** across all 34 built HTML files. |

---

## 2. Headless Browser & Multi-Viewport Verification (`scripts/verify-ui.mjs`)

- **Viewports Tested (`0` horizontal overflow, `0` broken images, `0` character overlap):**
  - `1920x1080` (`desktop-1920x1080.png`)
  - `1366x768` (`desktop-1366x768.png`)
  - `1024x768` (`desktop-1024x768.png`)
  - `390x844` (`mobile-390x844.png`)
- **4 Dynamic Atmospheres Tested:**
  - `wonderful-everyday` (`素晴らしき日々`)
  - `down-the-rabbit-hole` (`月と兎の物語`)
  - `looking-glass-insects` (`鏡の中の虫`)
  - `its-my-own-invention` (`僕自身の発明`)
- **Visual Novel Mode & Hidden Sanctuary:**
  - Verified VN Mode typewriter dialogue, `Next`, `Auto`, `Skip`, `Backlog`, `Close`, and ambient audio toggle (`vn-mode.png`).
  - Verified `/wonderful-everyday` sky scenery switcher and character slot switcher (`wonderful-everyday-sanctuary.png`).
- **Existing Features Preserved:**
  - Verified `/projects` (10 records + forum/gallery toggle), `/projects/televault`, `/projects/tam-an-pet` (`https://tamanpet.vn`), `/lab`, `/diary`, `/2d`, `/archive`, `/about`, `/wired`, `/guestbook` (graceful disabled fallback when Turnstile keys are unset), `/search?q=Televault`, and Konami code sandboxed terminal.
- **Visual Refinement Passes:**
  - **Pass 1:** Fixed `loading="lazy"` badge timing on `390x844` mobile; upgraded character SVG silhouettes, portraits, and dynamic sidebar character Japanese names (`#sidebar-char-jp`).
  - **Pass 2:** Fixed GIF89a LZW bit-width expansion in `scripts/optimize-assets.mjs` so `new-blink.gif`, `sparkle.gif`, and `cloud-drift.gif` render cleanly without stacked or garbled frames.
