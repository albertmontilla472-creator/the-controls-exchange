// Tests the air handler in HVAC control sequences and the small motions of edition 6.13. Takes about 40 seconds.
// node the-controls-exchange/tools/test-air-handler.js     Needs Playwright, like smoke-test.js.
const http = require('http'), fs = require('fs'), path = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const ROOT = path.resolve(__dirname, '../..'), TYPES = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1) || 'index.html'); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let passed = 0; const failed = [], ok = (condition, name, info) => { if (condition) passed++; else failed.push(name + (info === undefined ? '' : ' (' + JSON.stringify(info) + ')')); };
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + server.address().port + '/', browser = await chromium.launch(), problems = [];
  const open = async (hash, options = {}) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options }), page = await context.newPage(); page.setDefaultTimeout(8000);
    page.on('pageerror', e => problems.push(e.message)); page.on('console', m => { if (m.type() === 'error') problems.push(m.text()); }); await page.goto(base + 'index.html' + hash); await page.waitForTimeout(400); return page;
  };
  const still = { reducedMotion: 'reduce' };   // without motion every change is final at once, so the numbers can be checked
  const set = (page, { outside, fault }) => page.evaluate(([outside, fault]) => { const go = (id, value, type) => { const n = document.getElementById(id); n.value = value; n.dispatchEvent(new Event(type)); }; if (outside !== undefined) go('ahu-outside', outside, 'input'); if (fault !== undefined) go('ahu-fault', fault, 'change'); }, [outside, fault]);
  const read = page => page.evaluate(() => ({ ...Object.fromEntries([...document.querySelectorAll('#ahu-tags [data-tag]')].map(t => [t.dataset.tag, t.querySelector('b').textContent.replace(/\u00a0/g, ' ')])), says: document.getElementById('ahu-status').textContent.replace(/\u00a0/g, ' ') }));
  const run = async (name, work) => { try { await work(); } catch (e) { failed.push(name + ': ' + e.message.split('\n')[0]); } };
  await run('place', async () => {
    const p = await open('#library/home'); ok(!await p.locator('#ahu-card').isVisible(), 'not on Home'); let asked = 0; p.on('request', r => { if (/air-handler/.test(r.url())) asked++; }); await p.waitForTimeout(300); ok(asked === 0, 'Home loads none of its pictures');
    for (const [id, there] of [['general-bas-sequences', true], ['general-bas-sequences-air-handlers', true], ['general-bas-sequences-economizers-and-outdoor-air', true], ['general-bas-wiring', false], ['general-bas-sequences-chilled-water-plants', false]]) { await p.evaluate(id => { location.hash = 'library/' + id; }, id); await p.waitForTimeout(250); ok(await p.locator('#ahu-card').isVisible() === there, 'card in ' + id); }
    await p.context().close();
  });
  await run('program', async () => {
    const p = await open('#air-handler', still); ok(await p.locator('#ahu-dialog').evaluate(d => d.open), 'the direct link opens the large view'); ok(await p.evaluate(() => location.hash) === '#library/general-bas-sequences', 'and lands in its folder'); const see = async (state, wanted) => { await set(p, state); const got = await read(p); for (const [key, value] of Object.entries(wanted)) ok(value instanceof RegExp ? value.test(got[key]) : got[key] === value, JSON.stringify(state) + ' ' + key, got[key]); };
    await see({ outside: 45, fault: 'none' }, { oat: '45 °F', oa: '53 %', ea: '38 %', mixed: '59 °F', hw: '0 %', cw: '0 %', supply: '60 °F', fan: '62 %', pressure: '1.50 in.', filter: '0.35 in.', says: /^Free cooling/ });
    await see({ outside: 88 }, { oa: '25 %', ea: '0 %', mixed: /^7[78] °F/, hw: '0 %', supply: '55 °F', says: /Too warm for free cooling/ });
    await see({ outside: 65 }, { oa: '100 %', ea: '100 %', mixed: '65 °F', supply: '55 °F', hw: '0 %', says: /cooling valve does the rest/ });
    await see({ outside: 10 }, { oa: '25 %', cw: '0 %', mixed: '58 °F', supply: '65 °F', says: /Cold outside/ });
    for (let outside = 0; outside <= 100; outside += 4) { await set(p, { outside }); const r = await read(p), want = outside >= 60 ? 55 : outside <= 30 ? 65 : 55 + (60 - outside) / 3; ok(Math.abs(parseFloat(r.supply) - want) <= 1, 'supply holds its setpoint at ' + outside, r.supply); ok(!(parseFloat(r.hw) > 0 && parseFloat(r.cw) > 0), 'never heats and cools at ' + outside); ok(parseFloat(r.oa) >= 25, 'minimum outside air at ' + outside, r.oa); }
    await see({ outside: 45, fault: 'filter' }, { filter: '1.20 in.', fan: '86 %', pressure: '1.50 in.', supply: '60 °F', says: /loaded filter takes 1.20 in/ });
    await see({ fault: 'belt' }, { fan: 'No status', pressure: '0.00 in.', oa: '0 %', says: /no proof that it runs/ });
    await see({ outside: 100, fault: 'stuck' }, { oa: '25 %', cw: '100 %', mixed: '89 °F', says: /stands wide open.*not enough/ });
    await see({ outside: 20, fault: 'water' }, { hw: '11 %', says: /air does not get warmer/ });
    await see({ outside: 45, fault: 'leak' }, { cw: '0 %', supply: '60 °F', mixed: /^6[67] °F/, says: /still gets 8 °F colder/ });
    ok(await p.locator('#ahu-reset').isHidden(), 'no reset before a trip');
    await see({ outside: 0, fault: 'water' }, { fan: '0 %', oa: '0 %', hw: '100 %', says: /low limit found air below 38/ }); ok(await p.locator('#ahu-reset').isVisible(), 'reset after a trip'); ok(await p.locator('#ahu').evaluate(n => n.classList.contains('has-alarm')), 'marked as an alarm');
    await set(p, { outside: 60, fault: 'none' }); ok((await read(p)).fan === '0 %', 'the low limit stays tripped until someone resets it'); await p.click('#ahu-reset'); ok((await read(p)).fan === '62 %', 'runs again after the reset', await read(p));
    await p.click('#ahu-fan'); const off = await read(p); ok(off.fan === '0 %' && off.oa === '0 %' && off.pressure === '0.00 in.' && /fan is off/.test(off.says), 'fan off closes everything', off); await see({ outside: 20, fault: 'stuck' }, { says: /stays open/ }); await p.context().close();
  });
  await run('explanations', async () => {
    const p = await open('#library/general-bas-sequences'); await p.click('#ahu-open'); await p.waitForTimeout(400); const box = await p.locator('#ahu-dialog').boundingBox(); ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= 1440 && box.y + box.height <= 900, 'the large view fits', box);
    const names = await p.locator('#ahu-index button').evaluateAll(b => b.map(x => x.dataset.topic)); ok(names.length === 19, '19 parts', names.length);
    for (const name of names) { await p.click('#ahu-index [data-topic="' + name + '"]'); const lessons = await p.locator('#ahu-card-text .panel-lessons a').evaluateAll(a => a.map(x => x.href)); ok(lessons.length >= 2 && lessons.every(u => /^https:/.test(u)), 'lessons for ' + name, lessons.length); ok(await p.locator('#ahu-card-text .panel-job').count() === 1, 'tip for ' + name); ok(await p.locator('#ahu-card-text [data-open-folder]').count() === 1, 'folder for ' + name); ok(await p.locator('.scene-spot.is-shown').count() >= 1, 'marked in the picture: ' + name); }
    await p.locator('#ahu-spots [data-topic="fan"]').click({ position: { x: 40, y: 30 } }); ok(await p.textContent('#ahu-part-title') === 'Supply fan', 'a click in the picture explains the part'); await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    ok(!await p.locator('#ahu-dialog').evaluate(d => d.open) && await p.locator('#ahu-card #ahu-stage').isVisible(), 'Escape puts the picture back'); ok(await p.evaluate(() => document.activeElement.id) === 'ahu-open', 'focus returns to the button');
    await p.locator('#ahu-stage').click({ position: { x: 300, y: 130 } }); ok(await p.locator('#ahu-dialog').evaluate(d => d.open), 'a click on the small picture opens it'); await p.locator('#ahu-index [data-topic="valves"]').click(); await p.click('#ahu-card-text [data-open-folder]'); await p.waitForTimeout(200); ok(await p.evaluate(() => location.hash) === '#library/general-bas-wiring-outputs-and-actuators', 'the folder button goes to the folder'); await p.context().close();
  });
  if (process.env.CONTROLS_EXCHANGE_AXE) await run('accessibility', async () => {
    for (const dark of [false, true]) { const p = await open('#library/general-bas-sequences', still); if (dark) { await p.evaluate(() => localStorage.setItem('controls-exchange-theme-v1', 'dark')); await p.reload(); await p.waitForTimeout(400); }
      await p.evaluate(fs.readFileSync(process.env.CONTROLS_EXCHANGE_AXE, 'utf8'));
      const card = await p.evaluate(async () => (await axe.run('#ahu-card')).violations.map(v => v.id + ' ' + v.nodes[0].html.slice(0, 90))); ok(card.length === 0, 'card without accessibility problems, dark ' + dark, card); await p.click('#ahu-open'); await p.click('#ahu-index [data-topic="mixed"]'); await p.waitForTimeout(300);
      const view = await p.evaluate(async () => (await axe.run('#ahu-dialog')).violations.map(v => v.id + ' ' + v.nodes[0].html.slice(0, 90))); ok(view.length === 0, 'large view without accessibility problems, dark ' + dark, view); await p.context().close(); }
  });
  await run('running', async () => {
    const p = await open('#library/general-bas-sequences'); await p.waitForTimeout(900); const picture = () => p.locator('#ahu-live').evaluate(c => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 0; i < d.length; i += 4) s = (s * 31 + d[i] + d[i + 1] * 3 + d[i + 3] * 7) >>> 0; return s; });
    const a = await picture(); await p.waitForTimeout(300); ok(a !== await picture(), 'it moves'); await p.click('#ahu-pause'); await p.waitForTimeout(100); const b = await picture(); await p.waitForTimeout(300); ok(b === await picture(), 'pause stops it'); ok(await p.getAttribute('#ahu-pause', 'aria-label') === 'Run the air handler', 'the button says what it does next');
    await set(p, { outside: 90 }); ok(/Too warm/.test((await read(p)).says) && b !== await picture(), 'paused it still answers the slider'); await p.click('#ahu-pause'); await p.focus('#ahu-outside'); await p.keyboard.press('ArrowRight'); ok(await p.textContent('#ahu-outside-value') === '91\u00a0°F', 'arrow keys move the temperature'); await p.context().close();
    const q = await open('#library/general-bas-sequences', still); await q.waitForTimeout(600); const c = await q.locator('#ahu-pause').getAttribute('aria-label'); ok(c === 'Run the air handler', 'less motion: it waits'); await q.context().close();
  });
  await run('search and links', async () => {
    const p = await open('#library/home'); await p.keyboard.press('/'); ok(await p.evaluate(() => document.activeElement.id) === 'quick-search', 'the slash key opens the search');
    for (const words of ['air handler', 'AHU', 'air handler 3d', 'economizer 3d', 'freezestat 3d']) { await p.fill('#quick-search', words); await p.waitForTimeout(120); const list = await p.locator('#quick-results [data-quick-result]').allTextContents(), at = list.findIndex(t => /Air handler \(AHU\) in 3D/.test(t)); ok(at >= 0 && at < 6, 'search "' + words + '"', at); }
    await p.fill('#quick-search', 'air handler (ahu) in 3d'); await p.waitForTimeout(120); await p.keyboard.press('Enter'); await p.waitForTimeout(400); ok(await p.locator('#ahu-dialog').evaluate(d => d.open), 'the search opens the large view'); await p.keyboard.press('Escape');
    await p.fill('#quick-search', 'control panel in 3d'); await p.waitForTimeout(120); await p.keyboard.press('Enter'); await p.waitForTimeout(500); ok(await p.locator('#panel-dialog').evaluate(d => d.open), 'the search opens the control panel'); await p.keyboard.press('Escape');
    await p.evaluate(() => { location.hash = 'air-handler'; }); await p.waitForTimeout(500); ok(await p.locator('#ahu-dialog').evaluate(d => d.open), 'a link inside the page opens it too'); await p.context().close();
    const q = await open('#control-panel'); ok(await q.locator('#panel-dialog').evaluate(d => d.open), 'the direct link opens the control panel'); await q.context().close();
  });
  await run('small motions', async () => {
    const p = await open('#library/general-bas-sequences'); await p.evaluate(() => { document.getElementById('sort').value = 'title'; document.getElementById('sort').dispatchEvent(new Event('change')); }); ok(await p.evaluate(() => document.getAnimations().filter(a => a.effect.target?.matches?.('.resource-row')).length) === 0, 'no motion without the mouse');
    await p.mouse.click(700, 330); await p.evaluate(() => { document.getElementById('sort').value = 'shortest'; document.getElementById('sort').dispatchEvent(new Event('change')); }); ok(await p.evaluate(() => document.getAnimations().filter(a => a.effect.target?.matches?.('.resource-row')).length) > 0, 'sorted lessons move to their place');
    ok(await p.locator('.folder-progress').count() === 0, 'no progress before the first studied lesson'); const id = await p.locator('#cards .resource-row').first().getAttribute('data-resource');
    await p.evaluate(id => localStorage.setItem('albert-controls-study-v1', JSON.stringify({ [id]: { saved: false, studied: true, note: '' } })), id); await p.reload(); await p.waitForTimeout(400); const key = await p.evaluate(() => Object.keys(localStorage)); await p.evaluate(() => { document.getElementById('folder-browser').open = true; }); ok(await p.locator('#folder-container .folder-progress').count() >= 1, 'studied lessons show on their folder', key); await p.context().close();
  });
  await run('phone', async () => {
    const p = await open('#air-handler', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); const wide = await p.evaluate(() => document.documentElement.scrollWidth); ok(wide <= 390, 'no sideways scrolling', wide); ok(await p.locator('#ahu-tags').isVisible(), 'the readings stand below the picture'); const small = await p.locator('#ahu-dialog button:visible,#ahu-dialog select:visible,#ahu-dialog input:visible').evaluateAll(n => n.filter(x => !x.classList.contains('scene-spot')).map(x => [x.id || x.textContent, Math.round(x.getBoundingClientRect().height)]).filter(x => x[1] < 36)); ok(small.length === 0, 'everything is big enough to tap', small); await p.context().close();
  });
  ok(problems.length === 0, 'no script errors', problems.slice(0, 3)); await browser.close(); server.close(); console.log(passed + ' passed, ' + failed.length + ' failed'); for (const f of failed) console.log('FAIL ' + f); process.exit(failed.length ? 1 : 0);
})();
