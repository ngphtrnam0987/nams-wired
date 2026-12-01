# Content Maintenance Guide — NAM'S WIRED

All site content is stored in portable **Markdown / MDX** (`src/content/`) and **JSON** (`src/data/`) files. No proprietary CMS is required.

---

## 1. Using the Content CLI (`scripts/content-cli.mjs`)

Run `npm run content -- --help` to see all commands:

- **Add a project**:
  ```bash
  npm run content -- add-project --title "My Tool" --category "Developer Tools" --status "In Development"
  ```
- **Update a project's status**:
  ```bash
  npm run content -- update-status --slug "televault" --status "Active"
  ```
- **Create a Development Diary post (English or Vietnamese)**:
  ```bash
  npm run content -- add-diary --title "Hành trình tối ưu Vite" --lang vi --tags "tieng-viet,build"
  ```
- **Add an Archive snapshot**:
  ```bash
  npm run content -- add-archive --title "v1.1 Update" --year 2026 --kind "Website Version"
  ```
- **Add a 2D Corner bookmark**:
  ```bash
  npm run content -- add-bookmark --name "Neocities" --url "https://neocities.org" --category "Indie Web"
  ```
- **Update your personal profile (`src/data/profile.json`)**:
  ```bash
  npm run content -- update-profile --playing "Subarashiki Hibi" --status "Online"
  ```

---

## 2. Automatic Project Discovery (`scripts/discover-projects.mjs`)

Import metadata from an **explicitly authorized local project directory** or **public GitHub repository**:

```bash
# Local directory
npm run discover -- --dir "Z:\Projects\Televault" --category "Cloud Storage / Telegram"

# Public GitHub repo
npm run discover -- --github "owner/repo" --category "Web Application"
```

### Safety Guarantees

- Only scans the exact directory or public repo you specify.
- Generates a **draft** file (`src/content/projects/<slug>.draft.md`) with `draft: true` and `needsReview: true`. Drafts are hidden from the published site until you review them and set `draft: false`.
- Automatically aborts if secret patterns (private keys, API keys, PATs) are detected in `README.md`.

---

## 3. Adding Screenshots

1. Save screenshots under `public/assets/projects/<slug>/` (e.g. `public/assets/projects/televault/home.png`).
2. Update the `screenshots` array in `src/content/projects/<slug>.md`:
   ```yaml
   screenshots:
     - src: "/assets/projects/televault/home.png"
       alt: "Televault main file browser"
       caption: "Televault web UI"
   ```

---

## 4. Editing 2D Corner & Personal Profile

- **Profile, Announcements, Milestones, Quotes, Secret Room Notes**: edit `src/data/profile.json`.
- **2D Corner (Anime, VNs, Manga, Vocaloid, Wallpapers, Bookmarks)**: edit `src/data/corner2d.json`.

---

## 5. Pre-Publish Checks

Before committing or deploying:

```bash
npm run check:secrets
npm run check
npm run build
npm run check:links
```
