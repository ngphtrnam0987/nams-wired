#!/usr/bin/env node
/**
 * NAM'S WIRED — Authorized Asset Acquisition Script
 * Downloads ONLY verified CC0 / Public Domain / CC-BY / CC-BY-SA Wikimedia Commons scenery,
 * validates HTTP responses, MIME types, image integrity, dimensions, transparency, SHA-256 deduplication,
 * generates a visual contact sheet, and logs unauthorized official assets as replacement slots.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const ROOT = process.cwd();
const STAGING = path.join(ROOT, 'asset-staging');
const ORIGINALS_DIR = path.join(STAGING, 'originals');
const CONTACT_DIR = path.join(STAGING, 'contact-sheets');
const MANIFEST_PATH = path.join(STAGING, 'asset-manifest.json');

fs.mkdirSync(ORIGINALS_DIR, { recursive: true });
fs.mkdirSync(CONTACT_DIR, { recursive: true });

const APPROVED_WIKIMEDIA_SCENERY = [
  {
    id: 'sky-cumulus-daylight',
    commonsFile: 'File:Sky Clouds Sea.jpg',
    targetCategory: 'backgrounds',
    scene: 'Blue summer sky & white cumulus clouds over open horizon',
    atmosphere: 'down-the-rabbit-hole',
    placement: 'Main background & Down the Rabbit-Hole header',
  },
  {
    id: 'sky-summer-clouds-2',
    commonsFile: 'File:Cute summer cloud over Tuntorp, Brastad.jpg',
    targetCategory: 'backgrounds',
    scene: 'Bright summer sky with towering white clouds',
    atmosphere: 'down-the-rabbit-hole',
    placement: 'VN Mode & /wonderful-everyday alternate sky',
  },
  {
    id: 'sky-morning-forest',
    commonsFile: 'File:Sky Forest Clouds.jpg',
    targetCategory: 'backgrounds',
    scene: 'Peaceful pale blue morning sky & soft clouds',
    atmosphere: 'wonderful-everyday',
    placement: 'Wonderful Everyday morning background',
  },
  {
    id: 'sunflowers-summer-sky',
    commonsFile: 'File:The carpet of sunflowers. - Flickr - skyseeker.jpg',
    targetCategory: 'backgrounds',
    scene: 'Sunflower field under clear summer blue sky (Japan)',
    atmosphere: 'wonderful-everyday',
    placement: 'Wonderful Everyday scenic banner & /wonderful-everyday sanctuary',
  },
  {
    id: 'tokyo-rooftop-blue-sky',
    commonsFile:
      'File:Marunouchi Central Plaza with blue sky, Tokyo station and Shin-Marunouchi Building, panoramic view from JP Tower, Tokyo, Japan.jpg',
    targetCategory: 'backgrounds',
    scene: 'Panoramic rooftop terrace view over Tokyo under blue sky',
    atmosphere: 'down-the-rabbit-hole',
    placement: 'Header panoramic rooftop scenery & Today Sky',
  },
  {
    id: 'tokyo-sky-terrace',
    commonsFile: 'File:View from DiverCity Tokyo Plaza rooftop Sky Terrace 2.jpg',
    targetCategory: 'backgrounds',
    scene: 'Tokyo rooftop sky terrace overlooking cityscape',
    atmosphere: 'wonderful-everyday',
    placement: 'Cityscape & rooftop background',
  },
  {
    id: 'japanese-classroom-1',
    commonsFile: 'File:Japanese high school classroom.jpg',
    targetCategory: 'backgrounds',
    scene: 'Traditional Japanese high school classroom interior',
    atmosphere: 'wonderful-everyday',
    placement: 'VN Mode school scene & project archive scenery',
  },
  {
    id: 'japanese-classroom-2',
    commonsFile: 'File:Hitane Elementary School classroom 2.jpg',
    targetCategory: 'backgrounds',
    scene: 'Wooden desks and sunny Japanese classroom windows',
    atmosphere: 'wonderful-everyday',
    placement: 'VN Mode classroom scene',
  },
  {
    id: 'overcast-sky-japan',
    commonsFile: 'File:Cloudy Sky2.JPG',
    targetCategory: 'backgrounds',
    scene: 'Overcast muted gray-blue sky in Japan',
    atmosphere: 'its-my-own-invention',
    placement: "It's My Own Invention dark overcast background",
  },
  {
    id: 'sunset-clouds-japan-1',
    commonsFile: 'File:Clouds at sunset - Takeshi DSC 8981 (5198543798).jpg',
    targetCategory: 'backgrounds',
    scene: 'Warm amber & violet sunset clouds in Amagasaki, Japan',
    atmosphere: 'looking-glass-insects',
    placement: 'Looking-glass Insects sunset background & footer panorama',
  },
  {
    id: 'sunset-clouds-japan-2',
    commonsFile: 'File:Cloudy Sunset in Japan (9222332810).jpg',
    targetCategory: 'backgrounds',
    scene: 'Melancholic amber-purple sunset sky in Japan',
    atmosphere: 'looking-glass-insects',
    placement: 'Looking-glass Insects VN Mode & banner',
  },
  {
    id: 'tokyo-night-skyline',
    commonsFile: 'File:Minato City, Tokyo, Japan (Night).jpg',
    targetCategory: 'backgrounds',
    scene: 'Tokyo Minato City night skyline',
    atmosphere: 'its-my-own-invention',
    placement: "It's My Own Invention night cityscape",
  },
];

const UNAUTHORIZED_OFFICIAL_SLOTS = [
  {
    id: 'yuki-official-sprite',
    character: 'Minakami Yuki (水上 由岐)',
    source: 'KeroQ / Makura Official Site (https://www.keromakura.net/) & Frontwing International Release',
    status: 'unauthorized-for-redistribution',
    reason:
      'KeroQ / Makura & Frontwing copyright guidelines permit personal desktop use only and prohibit redistributing, altering, or publicly hosting official game sprites, CGs, or promotional wallpapers on third-party websites without explicit permission.',
    replacementSlot: '/assets/subahibi/characters/yuki-slot.svg',
    portraitSlot: '/assets/subahibi/portraits/yuki-portrait.svg',
  },
  {
    id: 'ayana-official-sprite',
    character: 'Otonashi Ayana (音無 彩名)',
    source: 'KeroQ / Makura Official Site (https://www.keromakura.net/)',
    status: 'unauthorized-for-redistribution',
    reason: 'Copyrighted commercial visual novel character artwork; redistribution not authorized.',
    replacementSlot: '/assets/subahibi/characters/ayana-slot.svg',
    portraitSlot: '/assets/subahibi/portraits/ayana-portrait.svg',
  },
  {
    id: 'zakuro-official-sprite',
    character: 'Takashima Zakuro (高島 ざくろ)',
    source: 'KeroQ / Makura Official Site (https://www.keromakura.net/)',
    status: 'unauthorized-for-redistribution',
    reason: 'Copyrighted commercial visual novel character artwork; redistribution not authorized.',
    replacementSlot: '/assets/subahibi/characters/zakuro-slot.svg',
    portraitSlot: '/assets/subahibi/portraits/zakuro-portrait.svg',
  },
  {
    id: 'tsukasa-official-sprite',
    character: 'Wakatsuki Tsukasa (若槻 司)',
    source: 'KeroQ / Makura Official Site (https://www.keromakura.net/)',
    status: 'unauthorized-for-redistribution',
    reason: 'Copyrighted commercial visual novel character artwork; redistribution not authorized.',
    replacementSlot: '/assets/subahibi/characters/tsukasa-slot.svg',
    portraitSlot: '/assets/subahibi/portraits/tsukasa-portrait.svg',
  },
  {
    id: 'kagami-official-sprite',
    character: 'Wakatsuki Kagami (若槻 鏡)',
    source: 'KeroQ / Makura Official Site (https://www.keromakura.net/)',
    status: 'unauthorized-for-redistribution',
    reason: 'Copyrighted commercial visual novel character artwork; redistribution not authorized.',
    replacementSlot: '/assets/subahibi/characters/kagami-slot.svg',
    portraitSlot: '/assets/subahibi/portraits/kagami-portrait.svg',
  },
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function stripHtml(str) {
  return String(str || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

async function fetchCommonsMetadata(commonsFile) {
  const url =
    'https://commons.wikimedia.org/w/api.php?action=query&titles=' +
    encodeURIComponent(commonsFile) +
    '&prop=imageinfo&iiprop=url|mime|size|sha1|extmetadata&iiurlwidth=1920&format=json';
  const res = await fetch(url, {
    headers: { 'User-Agent': 'NamsWiredAssetCurator/1.0 (https://nams-wired.pages.dev)' },
  });
  if (!res.ok) throw new Error(`Commons API HTTP ${res.status} for ${commonsFile}`);
  const data = await res.json();
  const page = Object.values(data.query?.pages || {})[0];
  const ii = page?.imageinfo?.[0];
  if (!ii) throw new Error(`No imageinfo returned for ${commonsFile}`);

  const license = stripHtml(ii.extmetadata?.LicenseShortName?.value || 'Unknown');
  const allowedLicenses = ['CC0', 'Public domain', 'CC BY 2.0', 'CC BY 3.0', 'CC BY 4.0', 'CC BY-SA 2.0', 'CC BY-SA 3.0', 'CC BY-SA 4.0'];
  const isAllowed = allowedLicenses.some((l) => license.toLowerCase().includes(l.toLowerCase()));
  if (!isAllowed) {
    throw new Error(`License "${license}" is not in approved open-license list for ${commonsFile}`);
  }

  return {
    pageUrl: `https://commons.wikimedia.org/wiki/${encodeURIComponent(commonsFile.replace(/ /g, '_'))}`,
    downloadUrl: ii.thumburl || ii.url,
    originalUrl: ii.url,
    license,
    author: stripHtml(ii.extmetadata?.Artist?.value || 'Wikimedia Commons Contributor'),
    mime: ii.mime,
  };
}

async function downloadAndValidate(item) {
  const existingJson = fs.existsSync(MANIFEST_PATH)
    ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
    : null;
  const cached = existingJson?.approved?.find((a) => a.id === item.id);
  if (cached && fs.existsSync(path.join(ROOT, cached.originalPath))) {
    return cached;
  }

  const meta = await fetchCommonsMetadata(item.commonsFile);
  await sleep(1100); // Respect Wikimedia rate limit

  const res = await fetch(meta.downloadUrl, {
    headers: { 'User-Agent': 'NamsWiredAssetCurator/1.0 (https://nams-wired.pages.dev)' },
  });
  if (!res.ok) throw new Error(`Download HTTP ${res.status} for ${item.id}`);

  const contentType = res.headers.get('content-type') || '';
  if (!contentType.startsWith('image/')) {
    throw new Error(`Invalid MIME type "${contentType}" for ${item.id}`);
  }

  const buf = Buffer.from(await res.arrayBuffer());
  const imgMeta = await sharp(buf).metadata();
  if (!imgMeta.width || !imgMeta.height) {
    throw new Error(`Corrupted image file for ${item.id}`);
  }

  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  const ext = imgMeta.format === 'png' ? 'png' : 'jpg';
  const relOrig = path.posix.join('asset-staging/originals', `${item.id}.${ext}`);
  const absOrig = path.join(ROOT, relOrig);

  // Never overwrite existing original assets
  if (!fs.existsSync(absOrig)) {
    fs.writeFileSync(absOrig, buf);
  }

  return {
    id: item.id,
    commonsFile: item.commonsFile,
    sourceUrl: meta.pageUrl,
    downloadUrl: meta.downloadUrl,
    author: meta.author,
    license: meta.license,
    attributionRequired: !['CC0', 'Public domain'].includes(meta.license),
    targetCategory: item.targetCategory,
    scene: item.scene,
    atmosphere: item.atmosphere,
    placement: item.placement,
    originalPath: relOrig,
    sha256,
    width: imgMeta.width,
    height: imgMeta.height,
    aspectRatio: Number((imgMeta.width / imgMeta.height).toFixed(3)),
    hasAlpha: Boolean(imgMeta.hasAlpha),
    format: imgMeta.format,
    status: 'approved',
  };
}

async function generateContactSheet(entries) {
  const cols = 3;
  const thumbW = 360;
  const thumbH = 220;
  const rows = Math.ceil(entries.length / cols);
  const sheetW = cols * thumbW;
  const sheetH = rows * thumbH;

  const composites = [];
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    const col = i % cols;
    const row = Math.floor(i / cols);
    const thumbBuf = await sharp(path.join(ROOT, e.originalPath))
      .resize(thumbW - 8, thumbH - 36, { fit: 'cover' })
      .toBuffer();

    const labelSvg = Buffer.from(
      `<svg width="${thumbW}" height="32" xmlns="http://www.w3.org/2000/svg">
        <rect width="${thumbW}" height="32" fill="#0f172a"/>
        <text x="6" y="14" font-family="Arial,sans-serif" font-size="11" font-weight="bold" fill="#f8fafc">${e.id} (${e.width}x${e.height})</text>
        <text x="6" y="27" font-family="Arial,sans-serif" font-size="10" fill="#93c5fd">${e.atmosphere} | ${e.license}</text>
      </svg>`,
    );

    composites.push({ input: thumbBuf, left: col * thumbW + 4, top: row * thumbH + 4 });
    composites.push({ input: labelSvg, left: col * thumbW, top: row * thumbH + thumbH - 32 });
  }

  const outPath = path.join(CONTACT_DIR, 'scenery-contact-sheet.png');
  await sharp({
    create: { width: sheetW, height: sheetH, channels: 3, background: { r: 15, g: 23, b: 42 } },
  })
    .composite(composites)
    .png()
    .toFile(outPath);

  return outPath;
}

async function main() {
  const approved = [];
  const seenHashes = new Set();

  for (const item of APPROVED_WIKIMEDIA_SCENERY) {
    console.log(`Acquiring ${item.id} (${item.commonsFile})...`);
    const record = await downloadAndValidate(item);
    if (seenHashes.has(record.sha256)) {
      console.warn(`Duplicate image skipped: ${item.id}`);
      continue;
    }
    seenHashes.add(record.sha256);
    approved.push(record);
    await sleep(600);
  }

  const sheetPath = await generateContactSheet(approved);
  const manifest = {
    generatedAt: new Date().toISOString(),
    approvedCount: approved.length,
    approved,
    unauthorizedOfficialAssets: UNAUTHORIZED_OFFICIAL_SLOTS,
  };

  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  console.log(`Manifest written: ${MANIFEST_PATH} (${approved.length} approved scenery images)`);
  console.log(`Contact sheet generated: ${sheetPath}`);
}

main().catch((err) => {
  console.error('Asset download failed:', err);
  process.exit(1);
});
