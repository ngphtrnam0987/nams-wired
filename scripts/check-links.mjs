#!/usr/bin/env node
/**
 * NAM'S WIRED — Built Static Link & Asset Checker
 * Verifies every internal href/src inside dist/*.html resolves cleanly.
 */
import fs from 'node:fs';
import path from 'node:path';

const DIST = path.resolve(process.cwd(), 'dist');
if (!fs.existsSync(DIST)) {
  console.error('dist/ not found. Run `npm run build` first.');
  process.exit(1);
}

const htmlFiles = [];
function collectHtml(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectHtml(full);
    else if (entry.name.endsWith('.html')) htmlFiles.push(full);
  }
}
collectHtml(DIST);

function targetExists(rawRef) {
  const clean = rawRef.split('#')[0].split('?')[0];
  if (!clean || clean === '/') return fs.existsSync(path.join(DIST, 'index.html'));
  const rel = clean.replace(/^\/+/, '');
  const direct = path.join(DIST, rel);
  const asIndex = path.join(DIST, rel, 'index.html');
  const asHtml = path.join(DIST, `${rel}.html`);
  return fs.existsSync(direct) || fs.existsSync(asIndex) || fs.existsSync(asHtml);
}

const broken = [];
const attrRegex = /(?:href|src)=["'](\/[^"']*)["']/g;

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  let match;
  while ((match = attrRegex.exec(html)) !== null) {
    const ref = match[1];
    // Skip dynamic Pagefind bundle if checking astro-only build, or verify it exists after full build
    if (ref.startsWith('//')) continue;
    if (!targetExists(ref)) {
      broken.push({ file: path.relative(DIST, file), ref });
    }
  }
}

if (broken.length > 0) {
  console.error(`BROKEN INTERNAL LINKS (${broken.length}):`);
  for (const b of broken) console.error(` - ${b.file} -> ${b.ref}`);
  process.exit(1);
}

console.log(`Link check passed across ${htmlFiles.length} HTML files: 0 broken internal links.`);
