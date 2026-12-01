#!/usr/bin/env node
/**
 * NAM'S WIRED — End-to-End Browser Verification & Screenshot Generator
 * Serves built dist/ over localhost, checks routes, themes, search, project pages,
 * guestbook fallback, Konami terminal, console errors, basic a11y landmarks,
 * and saves desktop + mobile screenshots to docs/screenshots/.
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

async function main() {
  if (!fs.existsSync(DIST)) throw new Error('dist/ missing. Run npm run build first.');
  const { server, baseUrl } = await startStaticServer();
  const executablePath = findBrowser();
  const browser = await chromium.launch({ executablePath, headless: true });

  const consoleErrors = [];
  const pageErrors = [];
  const results = [];

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    const page = await context.newPage();

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => pageErrors.push(err.message));

    // 1. Homepage + 5 Themes
    await page.goto(baseUrl + '/', { waitUntil: 'networkidle' });
    const title = await page.title();
    results.push(`Homepage loaded: "${title}"`);

    // Check landmarks
    const hasMain = (await page.locator('main#main-content').count()) === 1;
    const hasNav = (await page.locator('nav.main-nav').count()) === 1;
    const hasH1 = (await page.locator('h1').count()) >= 1;
    if (!hasMain || !hasNav || !hasH1) throw new Error('Missing accessibility landmarks on /');
    results.push('A11y landmarks check passed (main, nav, h1)');

    await page.screenshot({ path: path.join(SHOT_DIR, 'desktop-home-vns.png'), fullPage: false });

    // Switch through all 5 themes
    for (const themeId of ['wired-terminal', 'windows-xp', 'wonderful-everyday', 'sakura', 'vns-classic']) {
      await page.selectOption('#theme-select', themeId);
      const active = await page.getAttribute('html', 'data-theme');
      if (active !== themeId) throw new Error(`Theme switch failed for ${themeId}`);
      if (themeId === 'wired-terminal') {
        await page.screenshot({ path: path.join(SHOT_DIR, 'desktop-home-wired.png'), fullPage: false });
      }
      if (themeId === 'wonderful-everyday') {
        await page.screenshot({ path: path.join(SHOT_DIR, 'desktop-home-wonderful.png'), fullPage: false });
      }
    }
    results.push('All 5 themes verified');

    // 2. Projects Archive + Filter + Gallery toggle
    await page.goto(baseUrl + '/projects', { waitUntil: 'networkidle' });
    const projRows = await page.locator('.proj-item').count();
    if (projRows !== 10) throw new Error(`Expected 10 projects, found ${projRows}`);
    await page.click('#view-gallery-btn');
    const galleryHidden = await page.getAttribute('#gallery-view', 'hidden');
    if (galleryHidden !== null) throw new Error('Gallery toggle failed');
    await page.click('#view-forum-btn');
    await page.screenshot({ path: path.join(SHOT_DIR, 'desktop-projects.png'), fullPage: false });
    results.push(`Projects archive verified (${projRows} records, forum + gallery toggle)`);

    // 3. Project Detail Page (/projects/televault & /projects/tam-an-pet)
    await page.goto(baseUrl + '/projects/televault', { waitUntil: 'networkidle' });
    const televaultHeading = await page.locator('h2').first().textContent();
    if (!televaultHeading?.includes('Televault')) throw new Error('Televault detail failed');
    await page.screenshot({ path: path.join(SHOT_DIR, 'desktop-project-detail.png'), fullPage: false });

    await page.goto(baseUrl + '/projects/tam-an-pet', { waitUntil: 'networkidle' });
    const hasTamanUrl = (await page.locator('a[href="https://tamanpet.vn"]').count()) >= 1;
    if (!hasTamanUrl) throw new Error('Tâm An Pet verified URL missing');
    results.push('Project detail pages verified');

    // 4. Lab, Diary, 2D Corner, Archive, Guestbook, Search, Wired, 404
    for (const route of ['/lab', '/diary', '/diary/ghi-chu-kien-truc-viet-nam', '/2d', '/archive', '/about', '/wired']) {
      const resp = await page.goto(baseUrl + route, { waitUntil: 'networkidle' });
      if (!resp || resp.status() !== 200) throw new Error(`Route failed: ${route}`);
    }
    await page.goto(baseUrl + '/lab', { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(SHOT_DIR, 'desktop-lab.png'), fullPage: false });
    await page.goto(baseUrl + '/2d', { waitUntil: 'networkidle' });
    await page.screenshot({ path: path.join(SHOT_DIR, 'desktop-2d.png'), fullPage: false });

    // Guestbook static disabled check
    await page.goto(baseUrl + '/guestbook', { waitUntil: 'networkidle' });
    const submitDisabled = await page.isDisabled('#gb-submit-btn');
    if (!submitDisabled) throw new Error('Guestbook submit should be disabled when D1 backend is absent');
    results.push('Guestbook graceful disabled state verified');

    // Search test
    await page.goto(baseUrl + '/search?q=Televault', { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);
    const searchText = await page.locator('#search-results').textContent();
    if (!searchText?.includes('Televault')) throw new Error('Search did not return Televault');
    results.push('Search verified (Pagefind + static fallback)');

    // Konami code / Sandboxed Terminal test
    await page.goto(baseUrl + '/', { waitUntil: 'networkidle' });
    for (const key of ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']) {
      await page.keyboard.press(key);
    }
    const termHidden = await page.getAttribute('#wired-terminal-overlay', 'hidden');
    if (termHidden !== null) throw new Error('Konami code did not open sandboxed terminal');
    await page.fill('#wired-terminal-input', 'whoami');
    await page.keyboard.press('Enter');
    const termBody = await page.locator('#wired-terminal-output').textContent();
    if (!termBody?.includes('namu // personal internet archivist')) throw new Error('Terminal command failed');
    await page.click('#terminal-close-btn');
    results.push('Konami code + Sandboxed Terminal verified');

    // Mobile responsive viewport + screenshots
    const mobileCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const mPage = await mobileCtx.newPage();
    await mPage.goto(baseUrl + '/', { waitUntil: 'networkidle' });
    const overflow = await mPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
    if (overflow) throw new Error('Horizontal overflow detected on mobile homepage');
    await mPage.screenshot({ path: path.join(SHOT_DIR, 'mobile-home.png'), fullPage: false });

    await mPage.goto(baseUrl + '/projects', { waitUntil: 'networkidle' });
    await mPage.screenshot({ path: path.join(SHOT_DIR, 'mobile-projects.png'), fullPage: false });
    results.push('Mobile responsiveness (390x844, zero horizontal overflow) + screenshots verified');
    await mobileCtx.close();

    // Check console/page errors (ignore expected 404 fetch on /api/stats & /api/guestbook in static preview)
    const unexpectedErrors = consoleErrors.filter(
      (msg) => !msg.includes('404') && !msg.includes('Failed to load resource'),
    );
    if (unexpectedErrors.length > 0 || pageErrors.length > 0) {
      throw new Error(`Console/Page errors: ${JSON.stringify({ unexpectedErrors, pageErrors })}`);
    }

    console.log('UI VERIFICATION PASSED:');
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
