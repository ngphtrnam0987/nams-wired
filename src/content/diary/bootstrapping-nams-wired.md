---
title: "Bootstrapping NAM'S WIRED: Why Build a 2010-Era Personal Archive Today"
slug: "bootstrapping-nams-wired"
date: "2026-12-02 01:25"
lang: "en"
tags: ["architecture", "astro", "retro-web", "meta"]
summary: "Technical log documenting the initial build of NAM'S WIRED using Astro 5 Content Collections, CSS custom-property themes, and static-first search."
mood: "Wired / Focused"
listening: "WebAudio Synth (Optional)"
isTemplate: false
---

Today we initialized **NAM'S WIRED — Personal Internet Archive** (`v1.0.0-wired`) as a static-first Astro + TypeScript website.

### Design Constraints We Followed

1. **Three-column fixed-width desktop shell (`1140px`)** inspired by 2008–2014 Vietnamese anime forums (like VnSharing), Japanese personal homepages, and classic phpBB/vBulletin layouts.
2. **Five hot-swappable themes** (`VNS Classic`, `Wired Terminal`, `Windows XP`, `Wonderful Everyday`, and `Sakura`) powered strictly by CSS custom properties so the layout never drifts.
3. **Honest metadata**: Projects without attached local repositories intentionally display `Unknown` instead of fabricated dates, metrics, or fake repository URLs.

### Example Theme Switching Snippet

```ts
const THEME_KEY = 'nams_wired_theme';
export function applyTheme(themeId: string) {
  document.documentElement.setAttribute('data-theme', themeId);
  localStorage.setItem(THEME_KEY, themeId);
}
```

### Next Steps

- Connect real local project directories using `npm run discover -- --dir <path>`
- Review generated draft project files before flipping `draft: false`
- Configure Cloudflare D1 and Turnstile when deploying `/guestbook`
