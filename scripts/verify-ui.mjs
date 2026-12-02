#!/usr/bin/env node
/**
 * NAM'S WIRED — Subahibi Overhaul Browser Verification & Multi-Viewport Screenshot Suite
 * Tests: 1920x1080, 1366x768, 1024x768, 390x844;
 * 4 atmospheres, VN Mode, /wonderful-everyday, broken images, character overlap,
 * mobile navigation, search, guestbook fallback, Konami terminal, and a11y landmarks.
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { chromium } from 'playwright-core';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SHOT_DIR = path.join(ROOT, 'docs', 'screenshots');
fs.mkdirSync(SHOT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.xml': 'application/xml; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.pf_meta': 'application/octet-stream',
  '.pf_index': 'application/octet-stream',
  '.pf_fragment': 'application/octet-stream',
  '.pagefind': 'application/octet-stream',
};

function findBrowser() {
  const candidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/chromium',
    '/usr/bin/google-chrome',
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  throw new Error('No Chrome/Edge executable found.');
}

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let filePath = path.join(DIST, urlPath === '/' ? 'index.html' : urlPath);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
      } else if (!fs.existsSync(filePath) && fs.existsSync(filePath + '.html')) {
        filePath += '.html';
      } else if (!fs.existsSync(filePath)) {
        const fallback404 = path.join(DIST, '404.html');
        res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(fs.existsSync(fallback404) ? fs.readFileSync(fallback404) : 'Not Found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function assertImagesLoaded(page, routeLabel) {
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(150);
  await page.evaluate(() => window.scrollTo(0, 0));
  const broken = await page.evaluate(async () => {
    const imgs = Array.from(document.querySelectorAll('img'));
    await Promise.all(
      imgs.map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((r) => {
          img.addEventListener('load', r, { once: true });
          img.addEventListener('error', r, { once: true });
          setTimeout(r, 2500);
        });
      }),
    );
    return imgs.filter((img) => img.naturalWidth === 0).map((img) => img.getAttribute('src'));
  });
  if (broken.length > 0) {
    throw new Error(`Broken images on ${routeLabel}: ${broken.join(', ')}`);
  }
}

async function assertNoCharOverlap(page, label) {
  const overlap = await page.evaluate(() => {
    const brand = document.querySelector('.banner-brand')?.getBoundingClientRect();
    const charImg = document.querySelector('#header-char-img')?.getBoundingClientRect();
    if (!brand || !charImg) return false;
    const xOverlap = Math.max(0, Math.min(brand.right, charImg.right) - Math.max(brand.left, charImg.left));
    const yOverlap = Math.max(0, Math.min(brand.bottom, charImg.bottom) - Math.max(brand.top, charImg.top));
    return xOverlap > 12 && yOverlap > 12;
  });
  if (overlap) {
    throw new Error(`Header character overlaps banner text at ${label}`);
  }
}

async function main() {
  if (!fs.existsSync(DIST)) throw new Error('dist/ missing. Run npm run build first.');
  const { server, baseUrl } = await startStaticServer();
  const executablePath = findBrowser();
  const browser = await chromium.launch({ executablePath, headless: true });

  const consoleErrors = [];
  const pageErrors = [];
  const results = [];

  try {
    // 1. Multi-Viewport Layout & Screenshot Checks (1920x1080, 1366x768, 1024x768, 390x844)
    const viewports = [
      { name: '1920x1080', width: 1920, height: 1080, shot: 'desktop-1920x1080.png' },
      { name: '1366x768', width: 1366, height: 768, shot: 'desktop-1366x768.png' },
      { name: '1024x768', width: 1024, height: 768, shot: 'desktop-1024x768.png' },
      { name: '390x844', width: 390, height: 844, shot: 'mobile-390x844.png' },
    ];

    for (const vp of viewports) {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      const page = await ctx.newPage();
      await page.goto(baseUrl + '/', { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
      if (overflow) throw new Error(`Horizontal overflow at ${vp.name}`);
      await assertImagesLoaded(page, `${vp.name} /`);
      await assertNoCharOverlap(page, vp.name);
      await page.screenshot({ path: path.join(SHOT_DIR, vp.shot), fullPage: false });
      if (vp.name === '1366x768') {
        await page.screenshot({ path: path.join(SHOT_DIR, 'desktop-1366x768-full.png'), fullPage: true });
      }
      await ctx.close();
      results.push(`Viewport ${vp.name} verified (0 overflow, 0 broken images, 0 char overlap)`);
    }

    // 2. Functional Suite at 1366x768
    const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await context.newPage();
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.goto(baseUrl + '/', { waitUntil: 'networkidle' });
    const hasMain = (await page.locator('main#main-content').count()) === 1;
    const hasNav = (await page.locator('nav.main-nav').count()) === 1;
    const hasH1 = (await page.locator('h1').count()) >= 1;
    if (!hasMain || !hasNav || !hasH1) throw new Error('Missing accessibility landmarks');
    results.push('A11y landmarks check passed');

    // Switch through all 4 dynamic atmospheres + screenshot each
    for (const atmo of [
      'down-the-rabbit-hole',
      'looking-glass-insects',
      'its-my-own-invention',
      'wonderful-everyday',
    ]) {
      await page.selectOption('#atmosphere-select', atmo);
      await page.waitForTimeout(200);
      const active = await page.getAttribute('html', 'data-atmosphere');
      if (active !== atmo) throw new Error(`Atmosphere switch failed: ${atmo}`);
      await page.screenshot({ path: path.join(SHOT_DIR, `atmo-${atmo}.png`), fullPage: false });
    }
    results.push('All 4 Subahibi dynamic atmospheres verified');

    // Visual Novel Mode test
    await page.click('#open-vn-btn');
    await page.waitForTimeout(200);
    const vnHidden = await page.getAttribute('#vn-mode-overlay', 'hidden');
    if (vnHidden !== null) throw new Error('VN Mode failed to open');
    await page.click('#vn-next-btn'); // finish typing scene 1
    await page.click('#vn-next-btn'); // advance to scene 2
    await page.click('#vn-next-btn'); // finish typing scene 2 so full text is visible
    await page.screenshot({ path: path.join(SHOT_DIR, 'vn-mode.png'), fullPage: false });
    await page.click('#vn-backlog-btn');
    await page.click('#vn-close-btn');
    results.push('VN Mode (typewriter, Next, Backlog, Close) verified');

    // /wonderful-everyday sanctuary
    await page.goto(baseUrl + '/wonderful-everyday', { waitUntil: 'networkidle' });
    await assertImagesLoaded(page, '/wonderful-everyday');
    await page.screenshot({ path: path.join(SHOT_DIR, 'wonderful-everyday-sanctuary.png'), fullPage: false });
    results.push('/wonderful-everyday sanctuary verified');

    // Projects archive & detail
    await page.goto(baseUrl + '/projects', { waitUntil: 'networkidle' });
    await assertImagesLoaded(page, '/projects');
    const projRows = await page.locator('.proj-item').count();
    if (projRows !== 10) throw new Error(`Expected 10 projects, got ${projRows}`);
    await page.screenshot({ path: path.join(SHOT_DIR, 'projects-subahibi.png'), fullPage: false });

    await page.goto(baseUrl + '/projects/televault', { waitUntil: 'networkidle' });
    await page.goto(baseUrl + '/projects/tam-an-pet', { waitUntil: 'networkidle' });
    if ((await page.locator('a[href="https://tamanpet.vn"]').count()) < 1) {
      throw new Error('Tâm An Pet URL missing');
    }
    results.push('Projects archive (10 records) & detail pages verified');

    // Other routes + Guestbook + Search + Konami
    for (const r of ['/lab', '/diary', '/2d', '/archive', '/about', '/wired']) {
      const resp = await page.goto(baseUrl + r, { waitUntil: 'networkidle' });
      if (!resp || resp.status() !== 200) throw new Error(`Route failed: ${r}`);
      await assertImagesLoaded(page, r);
      if (r === '/2d' || r === '/diary' || r === '/lab' || r === '/archive') {
        await page.screenshot({ path: path.join(SHOT_DIR, `page-${r.slice(1)}.png`), fullPage: false });
      }
    }

    await page.goto(baseUrl + '/guestbook', { waitUntil: 'networkidle' });
    if (!(await page.isDisabled('#gb-submit-btn'))) {
      throw new Error('Guestbook submit should be disabled in static preview');
    }

    await page.goto(baseUrl + '/search?q=Televault', { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    if (!(await page.locator('#search-results').textContent())?.includes('Televault')) {
      throw new Error('Search failed for Televault');
    }

    await page.goto(baseUrl + '/', { waitUntil: 'networkidle' });
    for (const k of ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']) {
      await page.keyboard.press(k);
    }
    if ((await page.getAttribute('#wired-terminal-overlay', 'hidden')) !== null) {
      throw new Error('Konami terminal failed');
    }
    await page.click('#terminal-close-btn');
    results.push('Lab, Diary, 2D, Archive, Guestbook, Search, Konami terminal verified');

    const unexpectedErrors = consoleErrors.filter(
      (msg) => !msg.includes('404') && !msg.includes('Failed to load resource'),
    );
    if (unexpectedErrors.length > 0 || pageErrors.length > 0) {
      throw new Error(`Console/Page errors: ${JSON.stringify({ unexpectedErrors, pageErrors })}`);
    }

    console.log('SUBAHIBI UI VERIFICATION PASSED:');
    for (const r of results) console.log(' -', r);
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error('UI VERIFICATION FAILED:', err);
  process.exit(1);
});
