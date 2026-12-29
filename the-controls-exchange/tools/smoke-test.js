#!/usr/bin/env node
// Browser smoke test for The Controls Exchange.
//
//   node the-controls-exchange/tools/smoke-test.js [screenshot-dir]
//
// Serves the repository root on a local port, opens every page in headless Chromium
// (desktop and phone widths) and fails on any console error, page error or blocked
// resource (a CSP hash mismatch shows up here as a console error).
// Requires Playwright with Chromium installed: npm i -g playwright && npx playwright install chromium
// Or set CONTROLS_EXCHANGE_CHROMIUM_PATH to an existing trusted Chrome/Chromium executable.
// Optional accessibility pass (edition 5.48): set CONTROLS_EXCHANGE_AXE to a local axe.min.js
// (npm install axe-core outside the repository) to also run WCAG 2.1 AA checks on key views.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..', '..');
const shotDir = process.argv[2];
const types = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webp': 'image/webp', '.md': 'text/markdown; charset=utf-8', '.xml': 'application/xml', '.txt': 'text/plain' };

const server = http.createServer((req, res) => {
  const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html';
  // The page for a wrong address names its picture with the address the live site has.
  const file = path.join(root, rel.replace(/^the-controls-exchange\/icons\//, 'icons/'));
  if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}/`;
  const pages = fs.readdirSync(root).filter(f => f.endsWith('.html')).sort();
  const executablePath = process.env.CONTROLS_EXCHANGE_CHROMIUM_PATH;
  const browser = await chromium.launch(executablePath ? { executablePath } : {});
  let failures = 0;
  // Three pages at a time (edition 5.71). Each job returns its lines, so the report keeps its order.
  const pool = async jobs => {
    const out = []; let next = 0;
    await Promise.all([0, 1, 2].map(async () => { while (next < jobs.length) { const k = next++; out[k] = await jobs[k](); } }));
    for (const lines of out) for (const line of lines) console.log(line);
  };
  const loads = [];
  for (const [label, viewport] of [['desktop', { width: 1440, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
    for (const file of pages) loads.push(async () => {
      const page = await browser.newPage({ viewport });
      const problems = [];
      page.on('console', m => { if (m.type() === 'error') problems.push(m.text()); });
      page.on('pageerror', e => problems.push('pageerror: ' + e.message));
      page.on('requestfailed', r => problems.push('request failed: ' + r.url()));
      page.on('response', r => { if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`); });
      await page.goto(base + file, { waitUntil: 'networkidle' });
      await page.waitForTimeout(300);
      let detail = '';
      if (file === 'index.html') {
        const info = await page.evaluate(() => ({
          folders: document.querySelectorAll('#track-nav [data-folder]').length,
          status: (document.querySelector('.statusbar')?.innerText || '').replace(/\s+/g, ' ').trim()
        }));
        detail = ` | ${info.folders} nav folders | ${info.status}`;
        if (!info.folders) problems.push('navigation tree did not render');
        if (shotDir) await page.screenshot({ path: path.join(shotDir, `home-${label}.png`) });
      }
      if (problems.length) failures++;
      await page.close();
      return [`${problems.length ? 'FAIL' : 'ok  '} ${label.padEnd(7)} ${file}${detail}`, ...problems.map(p => '      ' + p)];
    });
  }
  await pool(loads);
  const axePath = process.env.CONTROLS_EXCHANGE_AXE;
  if (axePath) {
    // Separate context: axe is injected, so CSP is bypassed only here, never in the load checks above.
    const axe = fs.readFileSync(axePath, 'utf8');
    const views = ['index.html#library/home', 'index.html#library/protocol-lon-ft10', 'index.html#news/news', 'index.html#events/events',
      'index.html#software/downloads', 'index.html#recommended/recommended', 'index.html#programming/programming',
      'niagara-4.html', 'privacy.html', 'lon-ft10-field-checklist.html', '404.html', 'field-calculators.html', 'bas-words.html', 'trend-patterns.html', 'wiring-diagrams.html', 'points-list.html', 'troubleshooting.html', 'brand-translator.html', 'who-is-in-command.html', 'sequence-reader.html', 'honeywell-irm-simulator.html', 'schneider-ebo-simulator.html', 'honeywell-spyder-simulator.html', 'niagara-kitcontrol-simulator.html', 'carrier-snap-simulator.html', 'jci-cct-simulator.html', 'distech-gfx-simulator.html', 'siemens-ppcl-simulator.html', 'honeywell-qronox-simulator.html'];
    const audits = [], contexts = [];
    for (const [label, viewport, isMobile] of [['desktop', { width: 1440, height: 900 }, false], ['phone', { width: 390, height: 844 }, true]]) {
      const context = await browser.newContext({ viewport, isMobile, hasTouch: isMobile, bypassCSP: true });
      contexts.push(context);
      for (const view of views) audits.push(async () => {
        const page = await context.newPage();
        await page.goto(base + view, { waitUntil: 'networkidle' });
        await page.waitForTimeout(300);
        await page.addScriptTag({ content: axe });
        const violations = await page.evaluate(async () => (await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa'] } }))
          .violations.map(v => `${v.id} ×${v.nodes.length}: ${v.nodes.slice(0, 2).map(n => n.target.join(' ')).join(', ')}`));
        if (violations.length) failures++;
        await page.close();
        return [`${violations.length ? 'FAIL' : 'ok  '} a11y ${label.padEnd(7)} ${view}`, ...violations.map(v => '      ' + v)];
      });
    }
    await pool(audits);
    for (const context of contexts) await context.close();
  }
  await browser.close();
  server.close();
  console.log(failures ? `${failures} page load(s) with problems` : 'All pages loaded without errors');
  process.exit(failures ? 1 : 0);
})().catch(err => { console.error(err); server.close(); process.exit(1); });
