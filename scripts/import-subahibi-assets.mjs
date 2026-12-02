#!/usr/bin/env node
/**
 * NAM'S WIRED — Curated Subahibi Asset Optimizer (Read-Only Source Import)
 * Reads selected artwork from Z:\Subahibi without ever modifying, moving, or deleting
 * source files, and produces optimized WebP assets under public/assets/subahibi/.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const SOURCE_DIR = 'Z:\\Subahibi';
const ROOT = process.cwd();
const OUT_BASE = path.join(ROOT, 'public', 'assets', 'subahibi');

const SUBDIRS = ['backgrounds', 'banners', 'characters', 'portraits', 'cgs', 'thumbnails'];
for (const d of SUBDIRS) {
  fs.mkdirSync(path.join(OUT_BASE, d), { recursive: true });
}

// Curated selection (excluding unsuitable/non-artwork files: _♡.jpg, ig_ @aubpohl _subahibi.jpg, ౨ৎ.jpg, ྀི ̩͙۫ 🚬.jpg)
const CURATED = [
  {
    id: 'subahibi-hero-logo',
    file: 'subahibi yuki minakami.jpg',
    character: 'Minakami Yuki',
    category: 'banner',
    atmosphere: 'wonderful-everyday',
    cropBanner: { left: 0, top: 10, width: 735, height: 280 },
    cropPortrait: { left: 140, top: 40, width: 220, height: 220 },
  },
  {
    id: 'yuki-clover-sky',
    file: 'Yuki Minakami.jpg',
    character: 'Minakami Yuki',
    category: 'wallpaper',
    atmosphere: 'wonderful-everyday',
    cropBanner: { left: 0, top: 0, width: 735, height: 270 },
    cropPortrait: { left: 100, top: 10, width: 300, height: 300 },
  },
  {
    id: 'kagami-tsukasa-sky',
    file: '素晴らしき日々 〜不連続存在〜[2010] VN (SCA-自)_.jpg',
    character: 'Wakatsuki Kagami & Tsukasa',
    category: 'wallpaper',
    atmosphere: 'down-the-rabbit-hole',
    cropBanner: { left: 0, top: 55, width: 736, height: 320 },
    cropPortrait: { left: 145, top: 45, width: 290, height: 290 },
  },
  {
    id: 'yuki-rooftop-sky',
    file: '1001558404658465443.jpg',
    character: 'Minakami Yuki',
    category: 'character',
    atmosphere: 'down-the-rabbit-hole',
    cropBanner: { left: 0, top: 120, width: 736, height: 320 },
    cropPortrait: { left: 95, top: 175, width: 370, height: 370 },
  },
  {
    id: 'yuki-wind-clouds',
    file: '×.jpg',
    character: 'Minakami Yuki',
    category: 'cg',
    atmosphere: 'down-the-rabbit-hole',
    cropBanner: { left: 0, top: 20, width: 735, height: 300 },
    cropPortrait: { left: 205, top: 35, width: 310, height: 310 },
  },
  {
    id: 'yuki-piano-amber',
    file: 'Minakami Yuki - Subarashiki hibi.jpg',
    character: 'Minakami Yuki',
    category: 'cg',
    atmosphere: 'wonderful-everyday',
    cropBanner: { left: 0, top: 20, width: 736, height: 310 },
    cropPortrait: { left: 110, top: 35, width: 360, height: 360 },
  },
  {
    id: 'yuki-sunset-smile',
    file: '♡.jpg',
    character: 'Minakami Yuki',
    category: 'wallpaper',
    atmosphere: 'looking-glass-insects',
    cropWideBg: { left: 0, top: 55, width: 736, height: 470 },
    cropBanner: { left: 0, top: 70, width: 736, height: 320 },
    cropPortrait: { left: 305, top: 80, width: 350, height: 350 },
  },
  {
    id: 'zakuro-sunset-rooftop',
    file: 'subahibi.jpg',
    character: 'Takashima Zakuro',
    category: 'character',
    atmosphere: 'looking-glass-insects',
    cropWideBg: { left: 0, top: 45, width: 719, height: 480 },
    cropBanner: { left: 0, top: 55, width: 719, height: 320 },
    cropPortrait: { left: 130, top: 75, width: 370, height: 370 },
  },
  {
    id: 'ayana-night-rooftop',
    file: '942307922018694256.jpg',
    character: 'Otonashi Ayana',
    category: 'wallpaper',
    atmosphere: 'its-my-own-invention',
    cropWideBg: { left: 0, top: 20, width: 736, height: 480 },
    cropBanner: { left: 0, top: 25, width: 736, height: 310 },
    cropPortrait: { left: 305, top: 120, width: 350, height: 350 },
  },
  {
    id: 'ayana-corridor',
    file: 'Otonashi Ayana - Subarashiki hibi.jpg',
    character: 'Otonashi Ayana',
    category: 'character',
    atmosphere: 'its-my-own-invention',
    cropBanner: { left: 0, top: 30, width: 736, height: 310 },
    cropPortrait: { left: 170, top: 55, width: 380, height: 380 },
  },
  {
    id: 'kimika-sky',
    file: 'Tachibana Kimika - Subarashiki hibi.jpg',
    character: 'Tachibana Kimika',
    category: 'character',
    atmosphere: 'down-the-rabbit-hole',
    cropPortrait: { left: 165, top: 40, width: 385, height: 385 },
  },
];

async function main() {
  if (!fs.existsSync(SOURCE_DIR)) {
    throw new Error(`Source directory not found: ${SOURCE_DIR}`);
  }

  const manifestEntries = [];

  for (const item of CURATED) {
    const srcPath = path.join(SOURCE_DIR, item.file);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Missing source file: ${srcPath}`);
    }

    const meta = await sharp(srcPath).metadata();

    // 1. Full artwork in cgs/ (native aspect ratio, crisp WebP q=90)
    const cgRel = `assets/subahibi/cgs/${item.id}.webp`;
    await sharp(srcPath).webp({ quality: 90 }).toFile(path.join(ROOT, 'public', cgRel));

    // 2. Character artwork in characters/ (for character slots & showcases)
    const charRel = `assets/subahibi/characters/${item.id}.webp`;
    await sharp(srcPath)
      .resize({ width: 736, withoutEnlargement: true })
      .webp({ quality: 90 })
      .toFile(path.join(ROOT, 'public', charRel));

    // 3. Background / wide wallpaper in backgrounds/
    let bgRel = null;
    if (item.cropWideBg) {
      bgRel = `assets/subahibi/backgrounds/subahibi-${item.id}.webp`;
      await sharp(srcPath)
        .extract(item.cropWideBg)
        .resize({ width: 1280, kernel: sharp.kernel.lanczos3 })
        .webp({ quality: 88 })
        .toFile(path.join(ROOT, 'public', bgRel));
    } else if (meta.width >= meta.height) {
      bgRel = `assets/subahibi/backgrounds/subahibi-${item.id}.webp`;
      await sharp(srcPath)
        .resize({ width: 1280, kernel: sharp.kernel.lanczos3 })
        .webp({ quality: 88 })
        .toFile(path.join(ROOT, 'public', bgRel));
    }

    // 4. Panoramic banner in banners/
    let bannerRel = null;
    if (item.cropBanner) {
      bannerRel = `assets/subahibi/banners/subahibi-${item.id}-banner.webp`;
      await sharp(srcPath)
        .extract(item.cropBanner)
        .resize({ width: 1040, kernel: sharp.kernel.lanczos3 })
        .webp({ quality: 88 })
        .toFile(path.join(ROOT, 'public', bannerRel));
    }

    // 5. Square 180x180 portrait in portraits/
    let portraitRel = null;
    if (item.cropPortrait) {
      portraitRel = `assets/subahibi/portraits/${item.id}-portrait.webp`;
      await sharp(srcPath)
        .extract(item.cropPortrait)
        .resize(180, 180, { fit: 'cover' })
        .webp({ quality: 90 })
        .toFile(path.join(ROOT, 'public', portraitRel));
    }

    // 6. Thumbnail 320x200 in thumbnails/
    const thumbRel = `assets/subahibi/thumbnails/subahibi-${item.id}-thumb.webp`;
    await sharp(srcPath)
      .resize(320, 200, { fit: 'cover', position: 'north' })
      .webp({ quality: 84 })
      .toFile(path.join(ROOT, 'public', thumbRel));

    manifestEntries.push({
      id: item.id,
      character: item.character,
      category: item.category,
      atmosphere: item.atmosphere,
      sourceFile: item.file,
      scope: 'local-preview',
      cgPath: '/' + cgRel,
      characterPath: '/' + charRel,
      backgroundPath: bgRel ? '/' + bgRel : null,
      bannerPath: bannerRel ? '/' + bannerRel : null,
      portraitPath: portraitRel ? '/' + portraitRel : null,
      thumbnailPath: '/' + thumbRel,
    });
  }

  // Merge into src/data/subahibi-assets.json preserving existing Wikimedia scenery metadata
  const assetJsonPath = path.join(ROOT, 'src', 'data', 'subahibi-assets.json');
  const existing = JSON.parse(fs.readFileSync(assetJsonPath, 'utf8'));
  existing.generatedAt = new Date().toISOString();
  existing.curatedLocalPreview = manifestEntries;
  fs.writeFileSync(assetJsonPath, JSON.stringify(existing, null, 2) + '\n', 'utf8');

  console.log(`Imported & optimized ${manifestEntries.length} curated Subahibi artworks into public/assets/subahibi/ (local-preview scope).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
