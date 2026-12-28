// The top search: names, spellings and nicknames that must find their entry among the first three.
//   node the-controls-exchange/tools/test-search.js
// test-search-words.json holds groups of [pattern the result must match, [words people type]]. Add a line for every new feature.
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../..'), types = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
const server = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1) || 'index.html'); if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + server.address().port + '/', browser = await chromium.launch(), failed = []; let passed = 0;
  const ok = (good, name) => { if (good) passed++; else failed.push(name); };
  const open = async hash => { const p = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage(); p.on('pageerror', e => failed.push(e.message)); p.on('console', m => { if (m.type() === 'error') failed.push(m.text()); }); await p.goto(base + (hash || '')); await p.waitForTimeout(500); return p; };
  const all = JSON.parse(fs.readFileSync(path.join(__dirname, 'test-search-words.json'), 'utf8')).flatMap(([pattern, words]) => words.map(q => [pattern, q])), pages = await Promise.all([open(), open(), open()]), p = pages[0];
  await Promise.all(pages.map(async (p, k) => { for (const [pattern, q] of all.filter((_, i) => i % 3 === k)) {
    await p.fill('#quick-search', q); await p.waitForTimeout(60); const names = await p.locator('#quick-results .quick-result strong').allTextContents(); ok(names.slice(0, 3).some(n => new RegExp(pattern, 'i').test(n)), q + ': ' + names.slice(0, 3).join(' | '));
  } }));
  // a typing mistake is said openly, a right word is left alone, and nonsense finds nothing
  for (const [q, want] of [['thermister', /Nothing is called “thermister”.*for “thermistor”/], ['thermistor', /^\d+ matches across the library/], ['qqqqzz', /^No names match/], ['zzzz valve', /^No names match/]]) { await p.fill('#quick-search', q); await p.waitForTimeout(80); const said = await p.textContent('#quick-status'); ok(want.test(said), q + ' says: ' + said); }
  // a plain word leads to the general folder whose own name shows it, and the 3D scene stands right behind it
  for (const [q, first, second] of [['vav', /VAV boxes/, /VAV box in 3D/], ['ahu', /air handlers/, /in 3D/], ['chiller', /^Chilled water plants/, /in 3D/], ['boiler', /^Hot water plants/, /in 3D/], ['sensor', /^Sensors and inputs/, /in 3D/], ['relay', /^Relays/, /./], ['pump', /water plants/, /in 3D/]]) { await p.fill('#quick-search', q); await p.waitForTimeout(80); const names = await p.locator('#quick-results .quick-result strong').allTextContents(); ok(first.test(names[0]) && second.test(names[1]), 'first for ' + q + ': ' + names.slice(0, 2).join(' | ')); }
  // the ways into a program simulator: Enter in the search, a direct link, Ctrl and click, the Home tile and the Learning palette
  await p.fill('#quick-search', 'irm simulator'); await p.waitForTimeout(60); await p.keyboard.press('Enter'); await p.waitForURL('**/honeywell-irm-simulator.html'); ok(true, 'Enter'); await p.goBack(); await p.waitForTimeout(400); ok(p.url().startsWith(base), 'Back');
  const d = await open('#library/simulator-honeywell-irm'), row = d.locator('#folder-container [data-folder=simulator-honeywell-irm]'); ok(/simulator-honeywell$/.test(d.url()), 'a direct link shows the folder');
  const [w] = await Promise.all([d.context().waitForEvent('page'), row.click({ modifiers: ['Control'] })]); await w.waitForLoadState(); ok(/honeywell-irm-simulator/.test(w.url()), 'Ctrl and click opens a new tab'); await row.click(); await d.waitForURL('**/honeywell-irm-simulator.html'); ok(true, 'a click opens the simulator');
  const h = await open(); await h.locator('[data-home-folder=program-simulators]').click(); await h.waitForTimeout(250); ok(/program-simulators$/.test(h.url()), 'the Home tile'); await h.goto(base + '#news'); await h.waitForTimeout(300); await h.locator('.learning-palette a', { hasText: 'Program Simulators' }).click(); await h.waitForTimeout(300); ok(/program-simulators$/.test(h.url()), 'the Learning palette');
  await browser.close(); server.close(); console.log('Search: ' + passed + ' passed, ' + failed.length + ' failed'); failed.forEach(f => console.log('  FAILED ' + f)); process.exit(failed.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
