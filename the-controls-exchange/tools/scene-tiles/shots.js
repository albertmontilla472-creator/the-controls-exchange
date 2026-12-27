// Takes the two pictures of a 3D scene for the folder "Explore in 3D", on a clear background.
//   node the-controls-exchange/tools/scene-tiles/shots.js <address> "<control=value ...:seconds>" "<control=value ...:seconds>" <out folder>
// Example: shots.js hot-water-plant "hot-out=55:16" "hot-out=5:26" ../tiles
// A control is the id of a slider or list in the scene. A name with ! at its end presses that button: shots.js air-handler "ahu-outside=45:6" "ahu-panels!:6" ../tiles. The seconds give the animation time to settle.
// Then: python3 the-controls-exchange/tools/scene-tiles/bake.py <address> <out folder>, and copy the two WebP files to icons/.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const [, , address, first, second, out] = process.argv, root = path.resolve(__dirname, '../../..');
if (!out) { console.error('usage: shots.js <address> "<control=value:seconds>" "<control=value:seconds>" <out folder>'); process.exit(2); }
const types = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1) || 'index.html'); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const CLEAR = 'html,body,dialog,dialog *:not(img):not(canvas):not(svg):not(svg *),.scene-stage{background:transparent!important;box-shadow:none!important;border-color:transparent!important}dialog::backdrop{background:transparent!important;backdrop-filter:none!important}body>*:not(dialog){visibility:hidden!important}body dialog{visibility:visible!important}.scene-tags,.scene-tags *{visibility:hidden!important}';
(async () => {
  fs.mkdirSync(out, { recursive: true }); await new Promise(r => server.listen(0, '127.0.0.1', r));
  const browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, bypassCSP: true })).newPage(); page.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
  await page.goto('http://127.0.0.1:' + server.address().port + '/index.html#' + address); await page.waitForTimeout(1200); await page.addStyleTag({ content: CLEAR });
  for (const [name, text] of [['a', first], ['b', second]]) {
    const [settings, seconds] = text.split(':');
    for (const pair of settings.split(' ').filter(Boolean)) if (pair.endsWith('!')) await page.click('#' + pair.slice(0, -1)); else await page.evaluate(([id, value]) => { const n = document.getElementById(id); if (!n) throw new Error('no control ' + id); n.value = value; n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new Event('change', { bubbles: true })); }, pair.split('='));
    await page.waitForTimeout(1000 * (seconds || 5)); await page.locator('dialog[open] .scene-stage').first().screenshot({ path: path.join(out, name + '.png'), omitBackground: true });
  }
  await browser.close(); server.close(); console.log('saved a.png and b.png in ' + out);
})().catch(e => { console.error(e); process.exit(1); });
