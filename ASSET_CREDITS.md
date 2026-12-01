# ASSET CREDITS & LICENSING LOG — NAM'S WIRED (Subahibi Edition)

This document lists **all visual assets** used in **NAM'S WIRED**, their verified open-source / Creative Commons licenses, authors, source URLs, and **all official copyrighted Subarashiki Hibi assets that were excluded** due to lack of redistribution permission.

---

## 1. Approved & Optimized Scenery Backgrounds (`public/assets/subahibi/`)

All photographs below were downloaded via the public Wikimedia Commons API (`scripts/download-assets.mjs`), verified for MIME type and integrity, and converted to WebP (`scripts/optimize-assets.mjs`).

| ID | Scene Description | Author | License | Source URL |
| :--- | :--- | :--- | :--- | :--- |
| `sky-cumulus-daylight` | Blue summer sky & white cumulus clouds over open horizon | Unknown author (Wikimedia Commons) | **CC0** | https://commons.wikimedia.org/wiki/File%3ASky_Clouds_Sea.jpg |
| `sky-summer-clouds-2` | Bright summer sky with towering white cumulus cloud | W.carter | **CC BY 4.0** | https://commons.wikimedia.org/wiki/File%3ACute_summer_cloud_over_Tuntorp%2C_Brastad.jpg |
| `sky-morning-forest` | Peaceful pale blue morning sky & soft clouds | Unknown author (Wikimedia Commons) | **CC0** | https://commons.wikimedia.org/wiki/File%3ASky_Forest_Clouds.jpg |
| `sunflowers-summer-sky` | Sunflower field under clear summer blue sky (Japan) | skyseeker | **CC BY 2.0** | https://commons.wikimedia.org/wiki/File%3AThe_carpet_of_sunflowers._-_Flickr_-_skyseeker.jpg |
| `tokyo-rooftop-blue-sky` | Panoramic rooftop terrace view over Tokyo under blue sky | Basile Morin | **CC BY-SA 4.0** | https://commons.wikimedia.org/wiki/File%3AMarunouchi_Central_Plaza_with_blue_sky%2C_Tokyo_station_and_Shin-Marunouchi_Building%2C_panoramic_view_from_JP_Tower%2C_Tokyo%2C_Japan.jpg |
| `tokyo-sky-terrace` | Tokyo rooftop sky terrace with wire fence overlooking cityscape | Syced | **CC0** | https://commons.wikimedia.org/wiki/File%3AView_from_DiverCity_Tokyo_Plaza_rooftop_Sky_Terrace_2.jpg |
| `japanese-classroom-1` | Traditional Japanese high school classroom interior | frwl | **CC BY-SA 2.0** | https://commons.wikimedia.org/wiki/File%3AJapanese_high_school_classroom.jpg |
| `japanese-classroom-2` | Wooden desks and sunny Japanese classroom windows | Douglas P Perkins | **CC BY 3.0** | https://commons.wikimedia.org/wiki/File%3AHitane_Elementary_School_classroom_2.jpg |
| `overcast-sky-japan` | Overcast muted gray-blue sky in Japan | ジダネ | **Public domain** | https://commons.wikimedia.org/wiki/File%3ACloudy_Sky2.JPG |
| `sunset-clouds-japan-1` | Warm amber & violet sunset clouds with rooftop wires (Amagasaki, Japan) | Takeshi Kuboki | **CC BY 2.0** | https://commons.wikimedia.org/wiki/File%3AClouds_at_sunset_-_Takeshi_DSC_8981_(5198543798).jpg |
| `sunset-clouds-japan-2` | Melancholic amber-purple sunset sky in Japan | halfrain | **CC BY-SA 2.0** | https://commons.wikimedia.org/wiki/File%3ACloudy_Sunset_in_Japan_(9222332810).jpg |
| `tokyo-night-skyline` | Tokyo Minato City night skyline | David Kernan | **CC BY 4.0** | https://commons.wikimedia.org/wiki/File%3AMinato_City%2C_Tokyo%2C_Japan_(Night).jpg |

---

## 2. Original Fallback & Replacement Slots (`public/assets/subahibi/`)

- **Character Slots (`characters/*.svg`) & Portraits (`portraits/*.svg`)**: Original vector illustrations created specifically for **NAM'S WIRED** representing *Minakami Yuki*, *Otonashi Ayana*, *Takashima Zakuro*, *Wakatsuki Tsukasa*, and *Wakatsuki Kagami* as clean **replacement slots**.
- **Retro 88x31 Badges (`badges/*.svg`) & Animated Pixel GIFs (`decorations/*.gif`)**: Original graphics generated for NAM'S WIRED.
- **2008–2014 General Badges & Avatars (`public/assets/`)**: Original SVG pixel graphics created for NAM'S WIRED.

---

## 3. Missing / Unauthorized Official Subarashiki Hibi Assets

Per copyright inspection of **KeroQ / Makura** (`https://www.keromakura.net/`) and **Frontwing** (*Wonderful Everyday* international release):

- Official game character sprites, CGs, promotional desktop wallpapers, and official soundtrack audio are copyright **KeroQ / Makura / Frontwing** and are **permitted for personal desktop use only** — public website redistribution, re-hosting, or modification is **not authorized**.
- Therefore, **no copyrighted KeroQ/Frontwing files were downloaded or published**. Each character position uses an original documented replacement slot (`src/data/subahibi-assets.json` → `unauthorizedOfficialSlots`), which can be swapped locally if official permission is ever obtained.
