// The design rules in numbers (site-guide.md 7g): size of the text, length of the lines, size of the targets, headings, no dots or arrows, and a fast, quiet start.
//   node the-controls-exchange/tools/test-design.js
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '../..'), TYPES = { html: 'text/html; charset=utf-8', webp: 'image/webp', png: 'image/png', svg: 'image/svg+xml' };
const VIEWS = ['library/home', 'library/drivers', 'library/tool-niagara-niagara-station-schedules', 'library/general-bas-sequences', 'library/general-bas-3d', 'library/program-simulators', 'events', 'news', 'recommended', 'path', 'software', 'niagara5', 'saved/home', 'about', 'programming', 'air-handler'];
const WIDTHS = [[1440, 900, false], [390, 844, true]];
let passed = 0, failed = 0; const check = (name, ok, detail = '') => { ok ? passed++ : failed++; if (!ok) console.log('FAIL ' + name + (detail ? '  ' + detail : '')); };
function measure() {
  const zoom = parseFloat(getComputedStyle(document.body).zoom) || 1, small = new Set(), long = new Set(), targets = new Set(), marks = new Set();
  const seen = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && +s.opacity > 0 && !e.closest('.visually-hidden,[aria-hidden=true],[hidden]'); };
  const name = e => { let q = e; while (q && !q.id && !(typeof q.className === 'string' && q.className)) q = q.parentElement; return e.tagName.toLowerCase() + (q?.id ? '#' + q.id : '.' + (q?.className || '').split(' ')[0]); };
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let node;
  while ((node = walker.nextNode())) {
    const text = node.data.trim(), e = node.parentElement; if (text.length < 2 || !seen(e)) continue;
    const px = parseFloat(getComputedStyle(e).fontSize) * zoom; if (px < 11.95) small.add(name(e) + ' ' + px.toFixed(1));
    if (/ · |[→↗↓]/.test(text) && !e.closest('#maintenance-log,.path-steps,.practice-card')) marks.add(name(e) + ' "' + text.slice(0, 40) + '"');
    if (text.length > 90 && /^(P|LI|DD|SPAN|DIV)$/.test(e.tagName)) { const range = document.createRange(); range.selectNodeContents(node); const lines = new Set([...range.getClientRects()].map(r => Math.round(r.top / 4))).size, each = text.length / lines; if (lines > 1 && each > 88) long.add(name(e) + ' ' + Math.round(each)); }
  }
  // A target is 24 by 24 px or larger. The two dividers also work with the arrow keys; a tick is as large as its label.
  for (const e of document.querySelectorAll('a[href],button,input,select,summary,[role=button]')) {
    if (!seen(e) || e.closest('label')) continue; const r = e.getBoundingClientRect(); if (r.width >= 23.5 && r.height >= 23.5) continue;
    if (getComputedStyle(e).display === 'inline' && /^(P|LI|SPAN|DD)$/.test(e.parentElement.tagName) && e.parentElement.textContent.trim().length > e.textContent.trim().length + 12) continue;
    targets.add(name(e) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
  }
  const heads = [...document.querySelectorAll('h1,h2,h3,h4')].filter(e => e.offsetParent && !e.closest('dialog')), skips = []; heads.reduce((from, e) => { const to = +e.tagName[1]; if (to > from + 1) skips.push(e.textContent.slice(0, 30)); return to; }, 0);
  return { small: [...small], long: [...long], targets: [...targets], marks: [...marks], h1: heads.filter(e => e.tagName === 'H1').length, skips, sideways: document.documentElement.scrollWidth - innerWidth };
}
const server = http.createServer((q, r) => { let f = decodeURIComponent(q.url.split('?')[0]); if (f === '/') f = '/index.html'; fs.readFile(path.join(ROOT, f), (error, bytes) => { const head = { 'content-type': TYPES[f.split('.').pop()] || 'application/octet-stream' }; if (!error && /html|svg/.test(head['content-type'])) { head['content-encoding'] = 'gzip'; bytes = zlib.gzipSync(bytes); } r.writeHead(error ? 404 : 200, head); r.end(error ? '' : bytes); }); });
server.listen(0, '127.0.0.1', async () => {
  const base = 'http://127.0.0.1:' + server.address().port + '/', browser = await chromium.launch(), errors = [];
  await Promise.all(WIDTHS.map(async ([width, height, phone]) => {
    const context = await browser.newContext({ viewport: { width, height }, isMobile: phone, hasTouch: phone }), page = await context.newPage(); page.on('pageerror', e => errors.push(width + ' ' + e.message));
    for (const view of VIEWS) {
      await page.goto('about:blank'); await page.goto(base + '#' + view); await page.waitForTimeout(300); const r = await page.evaluate(measure), at = width + ' ' + view + ' ';
      check(at + 'text of 12 px or more', !r.small.length, r.small.slice(0, 4).join('; ')); check(at + 'lines of 88 characters or less', !r.long.length, r.long.slice(0, 4).join('; ')); check(at + 'targets of 24 px or more', !r.targets.length, r.targets.slice(0, 4).join('; '));
      check(at + 'no dots or arrows in the text', !r.marks.length, r.marks.slice(0, 3).join('; ')); check(at + 'one main title and no missing level', r.h1 === 1 && !r.skips.length, r.h1 + ' ' + r.skips.slice(0, 3).join('; ')); check(at + 'nothing wider than the screen', r.sideways <= 0, String(r.sideways));
    }
    await context.close();
  }));
  // Home stands in the page itself: without the program, and with a slow phone.
  { const context = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false }), page = await context.newPage(); await page.goto(base);
    const r = await page.evaluate(() => ({ title: document.getElementById('workspace-title').textContent, tiles: [...document.querySelectorAll('.home-system-node')].filter(e => e.offsetWidth).length, tree: document.querySelectorAll('#track-nav [data-folder]').length, other: [...document.querySelectorAll('#browse-options,#folder-browser,#inspector')].filter(e => e.offsetHeight).map(e => e.id) }));
    check('Home stands in the page before the program runs', r.title === 'Home' && r.tiles === 9 && r.tree > 5 && !r.other.length, JSON.stringify(r)); await context.close(); }
  { const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }), page = await context.newPage(), client = await context.newCDPSession(page);
    await client.send('Network.enable'); await client.send('Network.emulateNetworkConditions', { offline: false, latency: 100, downloadThroughput: 4e5, uploadThroughput: 1e5 });
    await page.addInitScript(() => { window.moved = 0; new PerformanceObserver(list => { for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.moved += entry.value; }).observe({ type: 'layout-shift', buffered: true }); });
    await page.goto(base); await page.waitForTimeout(900); const r = await page.evaluate(() => ({ first: performance.getEntriesByName('first-contentful-paint')[0]?.startTime, moved: window.moved, ready: document.documentElement.hasAttribute('data-ready') }));
    check('a slow phone shows the page within 1.8 seconds', r.first < 1800, String(r.first)); check('nothing jumps while Home gets ready', r.moved < .05, String(r.moved)); check('the program says when it is ready', r.ready);
    await context.close(); }
  { const page = await browser.newPage(); let hold; await page.route('**/*', route => route.continue()); await page.goto(base + '#news'); const r = await page.evaluate(() => ({ title: document.getElementById('workspace-title').textContent, opening: document.documentElement.hasAttribute('data-opening'), shown: getComputedStyle(document.querySelector('.workspace-heading>*')).visibility }));
    check('a link to another page ends there', /news/i.test(r.title) && !r.opening && r.shown === 'visible', JSON.stringify(r)); await page.close(); }
  // The beginner path: ticks are the same record as "Studied" in the properties, and the page says what is next.
  { const page = await browser.newPage(); await page.goto(base + '#path'); const read = () => page.evaluate(() => ({ count: document.getElementById('study-count').textContent, next: document.getElementById('study-next').textContent, done: document.querySelectorAll('.study-block.is-done').length, now: document.querySelector('.study-block.is-next')?.id, value: document.getElementById('study-progress').value, kept: Object.values(JSON.parse(localStorage.getItem('albert-controls-study-v1') || '{}')).filter(r => r.studied).length }));
    const first = await read(); check('the path starts with the first lesson', /^12 short lessons/.test(first.count) && /^Start with Day 1/.test(first.next) && first.now === 'find-study-0' && first.kept === 0, JSON.stringify(first));
    await page.locator('[data-study=B01]').check(); const then = await read(); check('a tick finishes the step and moves on', /^1 of 12/.test(then.count) && /^Continue with Day 2/.test(then.next) && then.done === 1 && then.now === 'find-study-1' && then.value === 1 && then.kept === 1, JSON.stringify(then));
    check('the focus stays on the tick', await page.evaluate(() => document.activeElement?.dataset.study === 'B01')); await page.locator('[data-study=B01]').uncheck(); check('the tick can be taken back', (await read()).kept === 0);
    await page.evaluate(() => [...document.querySelectorAll('[data-study]')].map(e => e.dataset.study).forEach(id => document.querySelector(`[data-study="${id}"]`).click())); const all = await read(); check('the end of the path', /^All 12 lessons studied/.test(all.count) && all.done === 7 && await page.locator('#study-next').isHidden(), JSON.stringify(all)); await page.close(); }
  // Edition 6.52: the search stays in view while the page scrolls, also on tablets and on a phone held sideways, and the button of a lesson stands in the middle of its row
  for (const [width, height, touch] of [[390, 844, true], [844, 390, true], [820, 1180, true], [700, 900, false], [1024, 768, true], [1440, 900, false]]) { const context = await browser.newContext({ viewport: { width, height }, isMobile: touch, hasTouch: touch, reducedMotion: 'reduce' }), page = await context.newPage(); page.on('pageerror', e => errors.push(e.message)); await page.goto(base + '#library/honeywell'); await page.waitForTimeout(500);
    const seen = await page.evaluate(async () => { const row = document.querySelectorAll('.resource-row')[12]; row.scrollIntoView({ block: 'center' }); await new Promise(r => setTimeout(r, 200)); const q = document.getElementById('quick-search').getBoundingClientRect(), hit = document.elementFromPoint(q.x + q.width / 2, q.y + q.height / 2), b = row.querySelector('.resource-actions').getBoundingClientRect(), r = row.getBoundingClientRect(); return { search: Boolean(hit?.closest('.quick-find')), off: Math.round(Math.abs(b.y + b.height / 2 - r.y - r.height / 2)), wide: document.documentElement.scrollWidth - innerWidth }; });
    check(width + 'x' + height + ' the search stays in view', seen.search && seen.wide <= 0, JSON.stringify(seen)); if (width > 650) check(width + 'x' + height + ' the button stands in the middle of its row', seen.off <= 3, JSON.stringify(seen)); await context.close(); }
  check('no script errors', !errors.length, errors.slice(0, 3).join('; ')); await browser.close(); server.close();
  try { execFileSync('node', [path.join(__dirname, 'prerender.js'), ROOT, '--check'], { stdio: 'pipe' }); check('Home in the page is up to date', true); } catch (error) { check('Home in the page is up to date', false, String(error.stdout)); }
  console.log(passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
});
