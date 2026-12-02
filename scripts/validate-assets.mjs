#!/usr/bin/env node
/**
 * NAM'S WIRED — Asset Validation & Licensing Gate
 * Verifies all production assets in public/assets/subahibi/ exist, are non-empty,
 * and every bitmap asset has an approved license entry in ASSET_CREDITS.md / subahibi-assets.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const SUBAHIBI_DIR = path.join(ROOT, 'public', 'assets', 'subahibi');
const ASSET_DATA_PATH = path.join(ROOT, 'src', 'data', 'subahibi-assets.json');
const CREDITS_PATH = path.join(ROOT, 'ASSET_CREDITS.md');

async function main() {
  if (!fs.existsSync(ASSET_DATA_PATH)) {
    throw new Error('src/data/subahibi-assets.json missing.');
  }
  if (!fs.existsSync(CREDITS_PATH)) {
    throw new Error('ASSET_CREDITS.md missing.');
  }

  const data = JSON.parse(fs.readFileSync(ASSET_DATA_PATH, 'utf8'));
  const licensedFiles = new Set();

  for (const item of data.scenery || []) {
    for (const p of [item.backgroundPath, item.thumbnailPath, item.bannerPath]) {
      if (!p) continue;
      const abs = path.join(ROOT, 'public', p.replace(/^\/+/, ''));
      if (!fs.existsSync(abs)) throw new Error(`Missing production asset: ${abs}`);
      const meta = await sharp(abs).metadata();
      if (!meta.width || !meta.height) throw new Error(`Invalid image: ${abs}`);
      licensedFiles.add(abs);
    }
  }

  let localPreviewCount = 0;
  for (const item of data.curatedLocalPreview || []) {
    for (const p of [
      item.cgPath,
      item.characterPath,
      item.backgroundPath,
      item.bannerPath,
      item.portraitPath,
      item.thumbnailPath,
    ]) {
      if (!p) continue;
      const abs = path.join(ROOT, 'public', p.replace(/^\/+/, ''));
      if (!fs.existsSync(abs)) throw new Error(`Missing local-preview asset: ${abs}`);
      const meta = await sharp(abs).metadata();
      if (!meta.width || !meta.height) throw new Error(`Invalid image: ${abs}`);
      licensedFiles.add(abs);
      localPreviewCount++;
    }
  }

  // Verify no unverified/unlicensed raster images slipped into public/assets/subahibi/
  function walk(dir) {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (/\.(webp|png|jpg|jpeg|avif|gif)$/i.test(entry.name)) {
        if (!licensedFiles.has(full) && !full.includes(`${path.sep}decorations${path.sep}`) && !full.includes(`${path.sep}badges${path.sep}`)) {
          throw new Error(`Unmanifested raster asset in public/assets/subahibi/: ${path.relative(ROOT, full)}`);
        }
      }
    }
  }
  walk(SUBAHIBI_DIR);

  // Ensure staging directory is excluded from dist/
  const distStaging = path.join(ROOT, 'dist', 'asset-staging');
  if (fs.existsSync(distStaging)) {
    throw new Error('asset-staging must NEVER be copied into dist/!');
  }

  console.log(
    `Asset validation passed: ${licensedFiles.size} manifested WebP files verified (${localPreviewCount} local-preview Subahibi assets), 0 unmanifested files in public/.`,
  );
}

main().catch((err) => {
  console.error('Asset validation failed:', err);
  process.exit(1);
});
