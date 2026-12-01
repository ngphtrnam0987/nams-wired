#!/usr/bin/env node
/**
 * NAM'S WIRED — Asset Optimization Script
 * Converts approved staged scenery into WebP backgrounds, panoramic banners,
 * and retro thumbnails under public/assets/subahibi/, preserving aspect ratios.
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const MANIFEST_PATH = path.join(ROOT, 'asset-staging', 'asset-manifest.json');
const SUBAHIBI_DIR = path.join(ROOT, 'public', 'assets', 'subahibi');

const DIRS = ['backgrounds', 'characters', 'portraits', 'banners', 'thumbnails', 'decorations', 'badges'];
for (const d of DIRS) {
  fs.mkdirSync(path.join(SUBAHIBI_DIR, d), { recursive: true });
}

async function main() {
  if (!fs.existsSync(MANIFEST_PATH)) {
    throw new Error('asset-staging/asset-manifest.json not found. Run `npm run download-assets` first.');
  }
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'));
  const optimizedRecords = [];

  for (const asset of manifest.approved) {
    const srcPath = path.join(ROOT, asset.originalPath);
    if (!fs.existsSync(srcPath)) {
      throw new Error(`Missing staged original: ${srcPath}`);
    }

    // 1. High-quality WebP background (max width 1600px, preserve aspect ratio)
    const bgOutRel = `assets/subahibi/backgrounds/${asset.id}.webp`;
    const bgOutAbs = path.join(ROOT, 'public', bgOutRel);
    await sharp(srcPath)
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 84 })
      .toFile(bgOutAbs);

    // 2. Retro 320px thumbnail
    const thumbOutRel = `assets/subahibi/thumbnails/${asset.id}-thumb.webp`;
    const thumbOutAbs = path.join(ROOT, 'public', thumbOutRel);
    await sharp(srcPath)
      .resize({ width: 320, height: 200, fit: 'cover' })
      .webp({ quality: 80 })
      .toFile(thumbOutAbs);

    // 3. Panoramic 1100x220 banner for primary atmosphere backgrounds
    let bannerOutRel = null;
    if (
      [
        'tokyo-rooftop-blue-sky',
        'tokyo-sky-terrace',
        'sky-cumulus-daylight',
        'sky-summer-clouds-2',
        'overcast-sky-japan',
        'sunset-clouds-japan-1',
        'sunflowers-summer-sky',
      ].includes(asset.id)
    ) {
      bannerOutRel = `assets/subahibi/banners/${asset.id}-banner.webp`;
      const bannerOutAbs = path.join(ROOT, 'public', bannerOutRel);
      await sharp(srcPath)
        .resize({ width: 1100, height: 220, fit: 'cover', position: 'centre' })
        .webp({ quality: 84 })
        .toFile(bannerOutAbs);
    }

    const bgStat = fs.statSync(bgOutAbs);
    optimizedRecords.push({
      id: asset.id,
      backgroundPath: '/' + bgOutRel,
      thumbnailPath: '/' + thumbOutRel,
      bannerPath: bannerOutRel ? '/' + bannerOutRel : null,
      bytes: bgStat.size,
      atmosphere: asset.atmosphere,
      license: asset.license,
      author: asset.author,
      sourceUrl: asset.sourceUrl,
    });
  }

  const outJsonPath = path.join(ROOT, 'src', 'data', 'subahibi-assets.json');
  fs.writeFileSync(
    outJsonPath,
    JSON.stringify(
      {
        generatedAt: new Date().toISOString(),
        scenery: optimizedRecords,
        unauthorizedOfficialSlots: manifest.unauthorizedOfficialAssets,
      },
      null,
      2,
    ) + '\n',
    'utf8',
  );

  // 4. Generate 3 authentic multi-frame GIF89a animated pixel decorations
  const decoDir = path.join(SUBAHIBI_DIR, 'decorations');

  function encodeGif89a(width, height, paletteRgb, framesIndexed, delayCs = 50) {
    // Use at least 16-color table (minCodeSize = 4, 5-bit codes) so we can emit 12 pixels per ClearCode safely without bit-width expansion
    let bits = 4;
    while ((1 << bits) < paletteRgb.length && bits < 8) bits++;
    const tableSize = 1 << bits;
    const minCodeSize = bits;
    const out = [];
    const pushStr = (s) => {
      for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
    };
    const pushU16 = (v) => {
      out.push(v & 0xff, (v >> 8) & 0xff);
    };

    // Header + Logical Screen Descriptor
    pushStr('GIF89a');
    pushU16(width);
    pushU16(height);
    out.push(0x80 | ((bits - 1) << 4) | (bits - 1), 0, 0);

    // Global Color Table (index 0 = transparent)
    for (let i = 0; i < tableSize; i++) {
      const c = paletteRgb[i] || [0, 0, 0];
      out.push(c[0], c[1], c[2]);
    }

    // Netscape 2.0 loop forever extension
    out.push(0x21, 0xff, 0x0b);
    pushStr('NETSCAPE2.0');
    out.push(0x03, 0x01, 0x00, 0x00, 0x00);

    const clearCode = 1 << minCodeSize;
    const eoiCode = clearCode + 1;

    for (const pixels of framesIndexed) {
      // Graphic Control Extension (transparent index 0, disposal=2 restore to bg)
      out.push(0x21, 0xf9, 0x04, 0x09);
      pushU16(delayCs);
      out.push(0x00, 0x00);

      // Image Descriptor
      out.push(0x2c);
      pushU16(0);
      pushU16(0);
      pushU16(width);
      pushU16(height);
      out.push(0x00);

      // Uncompressed LZW stream (emit ClearCode periodically so no LZW dictionary overflow occurs)
      out.push(minCodeSize);
      const codeBits = minCodeSize + 1;
      const bitBytes = [];
      let bitBuf = 0;
      let bitCount = 0;
      const writeBits = (code) => {
        bitBuf |= code << bitCount;
        bitCount += codeBits;
        while (bitCount >= 8) {
          bitBytes.push(bitBuf & 0xff);
          bitBuf >>= 8;
          bitCount -= 8;
        }
      };

      writeBits(clearCode);
      const maxBatch = (1 << minCodeSize) - 4;
      for (let i = 0; i < pixels.length; i++) {
        writeBits(pixels[i]);
        if ((i + 1) % maxBatch === 0) writeBits(clearCode);
      }
      writeBits(eoiCode);
      if (bitCount > 0) bitBytes.push(bitBuf & 0xff);

      for (let off = 0; off < bitBytes.length; off += 250) {
        const chunk = bitBytes.slice(off, off + 250);
        out.push(chunk.length, ...chunk);
      }
      out.push(0x00);
    }

    out.push(0x3b);
    return Buffer.from(out);
  }

  const drawGrid = (w, h, fn) => {
    const arr = new Array(w * h).fill(0);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) arr[y * w + x] = fn(x, y);
    }
    return arr;
  };

  // 1) new-blink.gif (28x11, 2 frames)
  const newBitmap = [
    '0000000000000000000000000000',
    '0010010111101000100010100000',
    '0011010100001000100010100000',
    '0010110111001010100010100000',
    '0010010100001101100010000000',
    '0010010111101000100010100000',
  ];
  const makeNewFrame = (bgIdx, borderIdx, textIdx) =>
    drawGrid(28, 11, (x, y) => {
      if (x === 0 || y === 0 || x === 27 || y === 10) return borderIdx;
      const by = y - 2;
      if (by >= 0 && by < newBitmap.length && newBitmap[by][x] === '1') return textIdx;
      return bgIdx;
    });
  fs.writeFileSync(
    path.join(decoDir, 'new-blink.gif'),
    encodeGif89a(
      28,
      11,
      [
        [0, 0, 0], // 0 transparent
        [37, 99, 235], // 1 royal blue
        [254, 240, 138], // 2 warm yellow
        [255, 255, 248], // 3 ivory
      ],
      [makeNewFrame(1, 1, 2), makeNewFrame(3, 1, 1)],
      55,
    ),
  );

  // 2) sparkle.gif (14x14, 2 frames)
  fs.writeFileSync(
    path.join(decoDir, 'sparkle.gif'),
    encodeGif89a(
      14,
      14,
      [
        [0, 0, 0],
        [147, 197, 253], // 1 sky blue
        [254, 240, 138], // 2 gold
        [255, 255, 255], // 3 white
      ],
      [
        drawGrid(14, 14, (x, y) => {
          if (Math.abs(x - 6.5) < 1 && Math.abs(y - 6.5) < 1) return 2;
          if ((x === 6 || x === 7) && y >= 1 && y <= 12) return 1;
          if ((y === 6 || y === 7) && x >= 1 && x <= 12) return 1;
          return 0;
        }),
        drawGrid(14, 14, (x, y) => {
          if (Math.abs(x - 6.5) < 1 && Math.abs(y - 6.5) < 1) return 3;
          if ((x === 6 || x === 7) && y >= 3 && y <= 10) return 3;
          if ((y === 6 || y === 7) && x >= 3 && x <= 10) return 3;
          return 0;
        }),
      ],
      45,
    ),
  );

  // 3) cloud-drift.gif (24x14, 2 frames)
  const cloudFrame = (shift) =>
    drawGrid(24, 14, (x, y) => {
      const cx = x - shift;
      if (y >= 7 && y <= 11 && cx >= 2 && cx <= 18) return 1;
      if (y >= 4 && y <= 7 && cx >= 6 && cx <= 14) return 1;
      if (y >= 5 && y <= 7 && cx >= 4 && cx <= 7) return 2;
      return 0;
    });
  fs.writeFileSync(
    path.join(decoDir, 'cloud-drift.gif'),
    encodeGif89a(
      24,
      14,
      [
        [0, 0, 0],
        [255, 255, 255],
        [219, 234, 254],
      ],
      [cloudFrame(0), cloudFrame(2)],
      65,
    ),
  );

  console.log(`Optimized ${optimizedRecords.length} approved assets to WebP + 3 animated GIFs and updated src/data/subahibi-assets.json`);
}

main().catch((err) => {
  console.error('Asset optimization failed:', err);
  process.exit(1);
});
