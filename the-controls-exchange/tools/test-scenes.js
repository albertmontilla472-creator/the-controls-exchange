// Tests what all 3D scenes and the control panel share: window sizes, Back, a second scene, pictures that fail, form values, alarms (edition 6.16). Takes about 50 seconds.
// node the-controls-exchange/tools/test-scenes.js     Needs Playwright, like smoke-test.js.
const http = require('http'), fs = require('fs'), path = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const ROOT = path.resolve(__dirname, '../..'), TYPES = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1) || 'index.html'); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let passed = 0; const failed = [], ok = (condition, name, info) => { if (condition) passed++; else failed.push(name + (info === undefined ? '' : ' (' + JSON.stringify(info) + ')')); };
// address, id, a fault that needs a picture of its own, the biggest slider and a value for it
const SCENES = [['air-handler', 'ahu', 'belt', 'outside', '10'], ['vav-box', 'vav', 'stuck', 'load', '16000'], ['chilled-water-plant', 'plant', 'fan', 'load', '100'], ['mstp-bus', 'bus', 'noend', 'feet', '4000'], ['control-loop', 'loop', 'big', 'point', '95'], ['inputs-and-outputs', 'io', 'open', 'water', '40']];
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + server.address().port + '/', browser = await chromium.launch(), problems = [];
  const open = async (hash, options = {}, quiet = false) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options }), page = await context.newPage(); page.setDefaultTimeout(8000);
    page.on('pageerror', e => problems.push(e.message)); if (!quiet) page.on('console', m => { if (m.type() === 'error') problems.push(m.text()); }); await page.goto(base + 'index.html' + hash); await page.waitForTimeout(400); return page;
  };
  const large = page => page.evaluate(() => [...document.querySelectorAll('dialog[open]')].map(d => d.id).join()), go = async (page, hash) => { await page.evaluate(h => { location.hash = h; }, hash); await page.waitForTimeout(450); };
  const run = async (name, work) => { try { await work(); } catch (e) { failed.push(name + ': ' + e.message.split('\n')[0]); } };
  const layout = (page, id) => page.evaluate(id => {
    const box = n => n.getBoundingClientRect(), dialog = document.getElementById(id + '-dialog'), stage = box(document.getElementById(id === 'panel' ? 'home-panel-stage' : id + '-stage')), tags = [...document.querySelectorAll('#' + id + '-tags > *')], beside = tags.length && getComputedStyle(tags[0]).position === 'absolute', cut = [];
    if (beside) tags.forEach((a, i) => { const p = box(a); if (p.left < stage.left - 8 || p.right > stage.right + 8) cut.push(a.dataset.tag + ' leaves the picture'); tags.slice(i + 1).forEach(b => { const q = box(b); if (p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1) cut.push(a.dataset.tag + ' and ' + b.dataset.tag); }); });
    return { picture: Math.round(stage.width), beside, cut, sideways: dialog.scrollWidth - dialog.clientWidth, inside: box(dialog).left >= 0 && box(dialog).right <= innerWidth + 1 };
  }, id);
  await run('window sizes', async () => {
    const p = await open('#library/home'); for (const [width, height] of [[1920, 1080], [1440, 900], [1366, 768], [1366, 650], [1280, 500], [1200, 800], [1100, 700], [1024, 768], [980, 700], [932, 430], [905, 700], [844, 390], [768, 1024], [640, 360], [390, 844], [320, 600]]) {
      await p.setViewportSize({ width, height }); for (const [link, id] of [...SCENES, ['control-panel', 'panel']]) {
        await go(p, link); await p.waitForTimeout(200); const at = link + ' at ' + width + 'x' + height, r = await layout(p, id); ok(await large(p) === id + '-dialog', 'only one large view: ' + at, await large(p)); ok(r.picture >= Math.min(415, width - 60), 'the picture is large enough: ' + at, r.picture);
        ok(r.sideways <= 1 && r.inside, 'nothing to scroll sideways: ' + at, r); ok(!r.cut.length, 'the readings stand apart: ' + at, r.cut); if (width >= 1366 && height > 700 && id !== 'panel') ok(r.beside, 'the readings stand in the picture: ' + at);
      }
    } await p.context().close();
  });
  await run('back', async () => {
    const p = await open('#library/bacnet-basics'); await go(p, 'library/bas-basics'); await go(p, 'air-handler'); ok(await large(p) === 'ahu-dialog', 'the address opens it'); await p.goBack(); await p.waitForTimeout(450); ok(await large(p) === '', 'Back closes the large view', await large(p));
    await go(p, 'air-handler'); await go(p, 'vav-box'); ok(await large(p) === 'vav-dialog', 'another scene takes its place', await large(p)); await go(p, 'control-panel'); ok(await large(p) === 'panel-dialog', 'and the control panel too', await large(p)); await go(p, 'library/bas-basics'); ok(await large(p) === '', 'which also closes when the page changes', await large(p)); await go(p, 'library/home');
    await p.click('#home-panel-enlarge'); await p.waitForTimeout(400); await go(p, 'mstp-bus'); ok(await large(p) === 'bus-dialog' && await p.evaluate(() => document.getElementById('bus-dialog').contains(document.activeElement)), 'the control panel makes room, and the focus is in the scene'); await p.context().close();
  });
  await run('more in 3D', async () => {
    const p = await open('#library/home'), names = { 'control-panel': 'panel', ...Object.fromEntries(SCENES.map(s => [s[0], s[1]])) }; for (const [link, id] of Object.entries(names)) { await go(p, link); const others = await p.locator('#' + id + '-index .panel-more a').evaluateAll(a => a.map(x => x.getAttribute('href').slice(1))); ok(others.length === Object.keys(names).length - 1 && !others.includes(link) && others.every(o => names[o]), 'links to all other scenes: ' + link, others); }
    await go(p, 'vav-box'); await p.click('#vav-index .panel-more a[href="#control-loop"]'); await p.waitForTimeout(450); ok(await large(p) === 'loop-dialog', 'a link opens the other scene', await large(p)); await p.goBack(); await p.waitForTimeout(450); ok(await large(p) === '', 'Back closes it again', await large(p)); await p.context().close();
  });
  await run('parts lead to other scenes', async () => {
    const p = await open('#library/home'), names = { 'control-panel': 'panel', ...Object.fromEntries(SCENES.map(s => [s[0], s[1]])) }, found = [];
    for (const [link, id] of Object.entries(names)) { await go(p, link); const parts = await p.locator('#' + id + '-index [data-topic]').evaluateAll((all, id) => all.map(n => { n.click(); const b = document.querySelector('#' + id + '-dialog [data-open-scene]'); return b ? [n.dataset.topic, b.dataset.openScene] : null; }).filter(Boolean), id); ok(parts.length > 0 && parts.every(x => names[x[1]] && x[1] !== link), 'the links of ' + link, parts); found.push(...parts.map(x => [link, id, ...x])); }
    const goals = new Set(found.map(f => f[3])); ok(Object.keys(names).every(n => goals.has(n)), 'every scene is reached from a part of another one', [...goals]);
    for (const [link, id, part, goal] of found.filter((f, i) => found.findIndex(g => g[0] === f[0] && g[3] === f[3]) === i)) { await go(p, link); await p.click('#' + id + '-index [data-topic="' + part + '"]'); await p.click('#' + id + '-dialog [data-open-scene]'); await p.waitForTimeout(450); ok(await large(p) === names[goal] + '-dialog', part + ' of ' + link + ' opens ' + goal, await large(p)); } await p.context().close();
  });
  await run('Explore in 3D', async () => {
    const names = ['control-panel', ...SCENES.map(s => s[0])], p = await open('#library/general-bas-3d'), tiles = p.locator('#scene-gallery .scene-tile'); ok((await tiles.evaluateAll(all => all.map(n => n.dataset.scene))).sort().join() === [...names].sort().join(), 'one tile for every scene');
    ok(await p.locator('#cards .resource-row').count() === 0 && await p.locator('#folder-browser').isHidden(), 'only the tiles in this folder'); ok(/^\d+ 3D scenes$/.test(await p.textContent('#result-count')), 'it counts the scenes', await p.textContent('#result-count'));
    ok(await tiles.locator('img').evaluateAll(all => Promise.all(all.map(async n => { n.loading = 'eager'; await n.decode(); return n.naturalWidth === 640 && n.naturalHeight === 400; })).then(r => r.length && r.every(Boolean))), 'every tile has its two pictures');
    const tile = p.locator('.scene-tile[data-scene="vav-box"]'), mix = () => tile.locator('img').last().evaluate(n => Number(getComputedStyle(n).opacity)), box = await tile.boundingBox(); ok(await mix() === 0, 'the first setting shows'); await p.mouse.move(box.x + 6, box.y + 60); await p.mouse.move(box.x + box.width - 8, box.y + 60, { steps: 4 }); await p.waitForTimeout(600); ok(await mix() > .98, 'the pointer on the right shows the second setting', await mix()); await p.mouse.move(2, 2); await p.waitForTimeout(600); ok(await mix() === 0, 'and without the pointer the first one again', await mix());
    for (const link of names) { await go(p, 'library/general-bas-3d'); await p.click('.scene-tile[data-scene="' + link + '"]'); await p.waitForTimeout(500); ok(await large(p) === ({ 'control-panel': 'panel', ...Object.fromEntries(SCENES.map(s => [s[0], s[1]])) })[link] + '-dialog', 'the tile opens ' + link, await large(p)); await p.keyboard.press('Escape'); }
    await go(p, 'library/home'); ok(await p.locator('#scene-gallery').isHidden(), 'the tiles stay in their folder'); await p.keyboard.press('/'); await p.keyboard.type('3d scenes'); await p.waitForTimeout(400); ok(/Explore in 3D/.test(await p.locator('.quick-result').first().textContent()), 'the search finds the folder first', await p.locator('.quick-result').first().textContent()); await p.context().close();
    const q = await open('#library/general-bas-3d', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }); await q.waitForTimeout(1200); ok(await q.locator('.scene-tile').first().evaluate(n => n.classList.contains('is-swept')), 'on a phone a tile shows its second setting by itself'); ok(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nothing to scroll sideways'); await q.context().close();
    const r = await open('#library/general-bas-3d', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' }); await r.waitForTimeout(800); ok(await r.locator('.scene-tile.is-swept').count() === 0, 'nothing moves by itself with less motion'); await r.context().close();
  });
  await run('clicks beside it', async () => {
    const p = await open('#air-handler'), text = await p.locator('#ahu-card-text p').first().boundingBox(), box = await p.locator('#ahu-dialog').boundingBox(), right = box.x + box.width;
    await p.mouse.move(text.x + 40, text.y + 8); await p.mouse.down(); await p.mouse.move(right + 6, text.y + 30, { steps: 5 }); await p.mouse.up(); await p.waitForTimeout(150); ok(await large(p) === 'ahu-dialog', 'selecting text up to the edge does not close it'); await p.mouse.click(right + 6, text.y + 30); await p.waitForTimeout(150); ok(await large(p) === '', 'a click beside it does'); await p.context().close();
  });
  for (const [link, id, fault, slider, value] of SCENES) await run(link, async () => {
    // a picture that does not arrive: the model runs on
    const p = await open('#library/home', {}, true); let blocked = 0; await p.route(/icons\/.*\.webp/, r => { if (new RegExp('^(ahu|vav|plant|bus|loop|io)$').test(id) && /(loose-tube|copier|tubes|clamp|no-term|swapped|broken|same|third|sun|filter|hub|tower-fan|valve-body|broken-wire|io-board-fan)/.test(r.request().url())) { blocked++; r.abort(); } else r.continue(); }); await go(p, link); await p.waitForTimeout(900);
    const sum = () => p.evaluate(id => { const c = document.getElementById(id + '-live'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 0; i < d.length; i += 97) s = (s * 31 + d[i]) % 1e9; return s; }, id), a = await sum(); await p.waitForTimeout(250); ok(blocked && a !== await sum(), 'it moves although a picture is missing: ' + link, blocked);
    await p.unroute(/icons\/.*\.webp/); await p.context().close();
    // the browser does not put old values back into the list and the slider
    const q = await open('#' + link); await q.locator('#' + id + '-' + slider).fill(value); await q.selectOption('#' + id + '-fault', fault); await q.goto(base + 'privacy.html'); await q.goBack(); await q.waitForTimeout(700); const r = await q.evaluate(([id, slider]) => [document.getElementById(id + '-fault').value, document.getElementById(id + '-' + slider).value, document.getElementById(id + '-' + slider).getAttribute('value')], [id, slider]); ok(r[0] === 'none' && r[1] === r[2], 'list and slider start fresh: ' + link, r); await q.context().close();
  });
  await run('alarms are read out', async () => {
    const p = await open('#air-handler'), heard = () => p.textContent('#ahu-dialog-live'); await p.selectOption('#ahu-fault', 'belt'); const first = await heard(); await p.waitForTimeout(5500); const later = await heard(); ok(/^Alarm/.test(later) && later !== first, 'the missing fan status is announced when it comes', [first, later]); await p.context().close();
  });
  await run('sentences', async () => {
    const p = await open('#library/home', { reducedMotion: 'reduce' }), say = async (id, values) => { await p.evaluate(([id, values]) => { for (const [part, value] of Object.entries(values)) { const n = document.getElementById(id + '-' + part); if (typeof value === 'boolean') { if ((n.getAttribute('aria-checked') === 'true') !== value) n.click(); } else { n.value = value; n.dispatchEvent(new Event(n.tagName === 'SELECT' ? 'change' : 'input')); } } }, [id, values]); return (await p.textContent('#' + id + '-status')).replace(/\u00a0/g, ' '); };
    for (const link of ['air-handler', 'vav-box', 'chilled-water-plant']) await go(p, link); let s;
    s = await say('ahu', { fault: 'stuck', outside: 62 }); ok(/wants it open anyway/.test(s), 'damper stuck open while it should be open', s); s = await say('ahu', { outside: 10 }); ok(/stands wide open/.test(s), 'damper stuck open in winter', s);
    s = await say('vav', { fault: 'leak', load: 0, busy: false }); ok(!/needs more air/.test(s), 'a leaking valve without cooling', s); s = await say('vav', { fault: 'none', load: 0, busy: true }); ok(!/loses heat/.test(s), 'no load is no heat loss', s); s = await say('vav', { load: -4000 }); ok(/loses heat/.test(s), 'a cold day is', s);
    s = await say('plant', { fault: 'humid', load: 60, wet: 65, resets: false }); ok(/nobody sees it/.test(s), 'the humidity sensor without resets', s); s = await say('plant', { resets: true, wet: 80 }); ok(/humidity sensor/.test(s) && !/nobody sees/.test(s), 'and with them', s); s = await say('plant', { fault: 'fan', load: 20, wet: 75 }); ok(!/air is cool/.test(s), 'no cool air at 75 °F wet bulb', s);
    s = await say('plant', { fault: 'tubes', load: 100, wet: 80 }); ok(!/fan first/.test(s), 'dirty tubes are not blamed on the fan', s); await p.context().close();
  });
  ok(!problems.length, 'no script errors', problems.slice(0, 5)); await browser.close(); server.close(); console.log('All scenes: ' + passed + ' passed, ' + failed.length + ' failed'); failed.forEach(f => console.log('  FAILED ' + f)); process.exit(failed.length ? 1 : 0);
})();
