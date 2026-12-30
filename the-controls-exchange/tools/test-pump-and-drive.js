// Tests the pump and its drive in Chilled water plants (edition 6.74). Takes about 50 seconds.
// node the-controls-exchange/tools/test-pump-and-drive.js     Needs Playwright, like smoke-test.js.
const http = require('http'), fs = require('fs'), path = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const ROOT = path.resolve(process.env.CX_ROOT || path.join(__dirname, '../..')), TYPES = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1) || 'index.html'); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let passed = 0; const failed = [], ok = (condition, name, info) => { if (condition) passed++; else failed.push(name + (info === undefined ? '' : ' (' + JSON.stringify(info) + ')')); };
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + server.address().port + '/', browser = await chromium.launch(), problems = [], ROOM = 'general-bas-sequences-chilled-water-plants';
  const open = async (hash, options = {}) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options }), page = await context.newPage(); page.setDefaultTimeout(8000);
    page.on('pageerror', e => problems.push(e.message)); page.on('console', m => { if (m.type() === 'error') problems.push(m.text()); }); await page.goto(base + 'index.html' + hash); await page.waitForTimeout(400); return page;
  };
  const still = { reducedMotion: 'reduce' };   // without motion every change is final at once, so the numbers can be checked
  const set = (page, wanted) => page.evaluate(({ water, fault, auto, speed }) => { const go = (id, value, type) => { const n = document.getElementById(id); n.value = value; n.dispatchEvent(new Event(type)); }; const b = document.getElementById('pump-auto'); if (auto !== undefined && (b.getAttribute('aria-checked') === 'true') !== auto) b.click(); if (water !== undefined) go('pump-water', water, 'input'); if (speed !== undefined) go('pump-speed', speed, 'input'); if (fault !== undefined) go('pump-fault', fault, 'change'); }, wanted);
  const plain = text => text.replace(/\u00a0/g, ' '), read = page => page.evaluate(() => ({ ...Object.fromEntries([...document.querySelectorAll('#pump-tags [data-tag]')].map(t => [t.dataset.tag, t.querySelector('b').textContent.replace(/\u00a0/g, ' ')])), says: document.getElementById('pump-status').textContent.replace(/\u00a0/g, ' '), alarm: document.getElementById('pump').classList.contains('has-alarm'), full: document.getElementById('pump-kw-full').textContent.replace(/\u00a0/g, ' ') }));
  const n = text => parseFloat(text.replace(/,/g, '')), run = async (name, work) => { try { await work(); } catch (e) { failed.push(name + ': ' + e.message.split('\n')[0]); } };
  const parts = {
    place: async () => {
      const p = await open('#library/home'); let asked = 0; p.on('request', r => { if (/icons\/pump-/.test(r.url())) asked++; }); await p.waitForTimeout(300); ok(!await p.locator('#pump-card').isVisible() && asked === 0, 'not on Home, and no pictures loaded there', asked);
      for (const [id, there] of [[ROOM, true], ['general-bas-sequences', false], ['general-bas-sequences-hot-water-plants', false]]) { await p.evaluate(id => { location.hash = 'library/' + id; }, id); await p.waitForTimeout(250); ok(await p.locator('#pump-card').isVisible() === there, 'card in ' + id); }
      await p.context().close();
    },
    // the drive follows the water: more water, more speed and more power, and always less than without a drive
    automatic: async () => {
      const p = await open('#pump-and-drive', still); ok(await p.locator('#pump-dialog').evaluate(d => d.open), 'the direct link opens the large view'); ok(await p.evaluate(() => history.state.folderId) === ROOM, 'its folder lies behind it');
      let last = null; for (const water of [30, 60, 90, 120, 150, 180, 210, 240, 270, 300]) {
        await set(p, { water }); const r = await read(p), at = ' at ' + water; ok(Math.abs(n(r.flow) - water) <= 3, 'the rooms get their water' + at, r.flow); ok(!r.alarm, 'no alarm' + at, r.says); ok(water < 60 || Math.abs(n(r.dp) - 10) < .5, 'the pressure is held' + at, r.dp);
        ok(n(r.power) <= n(r.full) + .05, 'never more power than without a drive' + at, [r.power, r.full]); ok(n(r.v1) <= n(r.v3) + 1, 'the first valve closes further than the last' + at, [r.v1, r.v3]); if (last) ok(n(r.speed) >= n(last.speed) && n(r.power) >= n(last.power), 'more water, more speed and power' + at, [last.speed, r.speed]); last = r;
      }
      ok(n(last.speed) >= 59 && n(last.v3) > 95, 'at the most water the pump is at its limit', last); await set(p, { water: 150 }); let r = await read(p); ok(n(r.power) < n(r.full) * .55, 'at half the water the drive saves about half or more', [r.power, r.full]);
      const before = n(r.power); for (let i = 0; i < 8; i++) if (await p.locator('#pump-down').isEnabled()) await p.click('#pump-down'); r = await read(p); ok(await p.locator('#pump-down').isDisabled() && plain(await p.textContent('#pump-point')) === '4 psi' && n(r.power) < before && Math.abs(n(r.flow) - 150) <= 3, 'a lower setpoint saves more and is still enough', r); await set(p, { water: 300 }); r = await read(p); ok(/too little/.test(r.says) && n(r.flow) < 290, 'but it is too little for the most water', r);
      for (let i = 0; i < 14; i++) if (await p.locator('#pump-up').isEnabled()) await p.click('#pump-up'); r = await read(p); ok(plain(await p.textContent('#pump-point')) === '16 psi' && /full speed/.test(r.says), 'the highest setpoint is more than the pump can give', r); await p.context().close();
    },
    byhand: async () => {
      const p = await open('#pump-and-drive', still); await set(p, { water: 150, speed: 60 }); let r = await read(p); ok(await p.getAttribute('#pump-auto', 'aria-checked') === 'false' && /By hand at 60 Hz/.test(r.says), 'moving the speed switches Automatic off', r.says); ok(n(r.v3) < 65 && Math.abs(n(r.flow) - 150) <= 3 && n(r.power) > 3.5, 'at full speed the valves hold the water back', r);
      await set(p, { water: 300, speed: 40 }); r = await read(p); ok(/too low/.test(r.says) && n(r.v3) > 95 && n(r.flow) < 250, 'too slow, and the last coil runs short', r); await p.click('#pump-auto'); await p.waitForTimeout(100); r = await read(p); ok(n(r.speed) > 57 && /drive holds|full speed/.test(r.says), 'back in automatic it recovers', r);
      await p.click('#pump-index [data-topic="dp"]'); ok(/setpoint is/.test(await p.textContent('#pump-state')), 'the sensor tells its setpoint', await p.textContent('#pump-state')); const chart = await p.evaluate(() => { const c = document.getElementById('pump-trend'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let used = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) used++; return used / (d.length / 4); }); ok(chart > .01, 'the chart is drawn', chart); await p.context().close();
    },
    faults: async () => {
      const p = await open('#pump-and-drive', still); await set(p, { water: 150 }); const good = await read(p);
      const wanted = { shut: r => n(r.power) > n(good.power) && n(r.speed) > n(good.speed), strainer: r => n(r.power) > n(good.power), coupling: r => n(r.flow) < 3 && r.alarm && n(r.speed) > 55, reverse: r => n(r.power) > n(good.power) * 2 && n(r.speed) > 55, air: r => n(r.speed) > n(good.speed), sensor: r => n(r.power) > n(good.power) && Math.abs(n(r.flow) - 150) < 4 };
      for (const [fault, sign] of Object.entries(wanted)) { await set(p, { fault }); const r = await read(p); ok(sign(r), 'the readings show the fault ' + fault, r); ok(r.says !== good.says && r.says.length < 330, 'and the sentence says it: ' + fault, r.says); }
      await set(p, { fault: 'none' }); const r = await read(p); ok(Math.abs(n(r.power) - n(good.power)) < .11 && !r.alarm, 'without a fault all is as before', r); await p.click('#pump-reset').catch(() => {}); await p.context().close();
    },
    explanations: async () => {
      const p = await open('#library/' + ROOM); await p.click('#pump-open'); await p.waitForTimeout(400); const box = await p.locator('#pump-dialog').boundingBox(); ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= 1440 && box.y + box.height <= 900, 'the large view fits', box);
      const names = await p.locator('#pump-index button[data-topic]').evaluateAll(b => b.map(x => x.dataset.topic)); ok(names.length === 22, '22 parts', names.length);
      for (const name of names) { await p.click('#pump-index [data-topic="' + name + '"]'); const lessons = await p.locator('#pump-card-text .panel-lessons a').evaluateAll(a => a.map(x => x.href)); ok(lessons.length >= 1 && lessons.every(u => /^https:/.test(u)), 'lessons for ' + name, lessons.length); ok(await p.locator('#pump-card-text .panel-job').count() === 1, 'tip for ' + name); }
      await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok(await p.evaluate(() => document.activeElement.id) === 'pump-open' && await p.evaluate(() => location.hash) === '#library/' + ROOM, 'Escape puts the picture back');
      for (const words of ['pump', 'vfd', 'pump and drive', 'pump curve', 'impeller', 'dp sensor', 'cavitation']) { await p.fill('#quick-search', words); await p.waitForTimeout(200); const found = await p.locator('#quick-results [data-quick-result]').allTextContents(); ok(found.slice(0, 8).some(t => /Pump and drive( \(VFD\))?( in 3D)?/.test(t)), 'search: ' + words, found.slice(0, 8)); } await p.context().close();
    },
    covers: async () => {
      for (const options of [{}, still]) {
        const p = await open('#library/' + ROOM, options), look = () => p.evaluate(() => ({ off: document.getElementById('pump').classList.contains('is-bare'), says: document.getElementById('pump-panels').textContent, sheets: [...document.querySelectorAll('#pump-cover img')].filter(i => getComputedStyle(i).visibility !== 'hidden' && getComputedStyle(i).opacity > .9).length }));
        await p.waitForTimeout(300); let v = await look(); ok(!v.off && v.sheets === 3 && v.says === 'Take the covers off', 'opens with its covers on', v); await p.click('#pump-panels'); await p.waitForTimeout(600); v = await look(); ok(v.off && v.sheets === 0 && v.says === 'Put the covers back', 'the button takes them off', v);
        await p.click('#pump-panels'); await p.waitForTimeout(600); v = await look(); ok(!v.off && v.sheets === 3, 'and puts them back', v); await p.click('#pump-open'); await p.waitForTimeout(300); await p.click('#pump-index [data-topic="wheel"]'); await p.waitForTimeout(500); v = await look(); ok(v.off && v.sheets === 0, 'the list opens the unit for a part inside', v); await p.context().close();
      }
      const p = await open('#library/' + ROOM, still); const same = await p.evaluate(() => { const r = e => { const b = document.querySelector(e).getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(v => Math.round(v * 10)); }; return [r('#pump-picture'), ...[1, 2, 3].map(i => r('#pump-cover img:nth-child(' + i + ')'))].map(String); }); ok(new Set(same).size === 1, 'the covers fit the picture', same); await p.context().close();
    },
    motion: async () => {
      const p = await open('#library/' + ROOM), look = () => p.evaluate(() => { const c = document.getElementById('pump-live'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let sum = 0; for (let i = 0; i < d.length; i += 37) sum = (sum * 31 + d[i]) % 1000003; return sum; });
      await p.locator('#pump').scrollIntoViewIfNeeded(); await p.click('#pump-panels'); await p.waitForTimeout(1500); const a = await look(); await p.waitForTimeout(350); ok(a !== await look(), 'the water moves'); await p.click('#pump-pause'); await p.waitForTimeout(100); const b = await look(); await p.waitForTimeout(250); ok(b === await look(), 'the pause button stops it'); await p.context().close();
      const q = await open('#library/' + ROOM, still); await q.waitForTimeout(800); const c = await q.evaluate(() => document.getElementById('pump-live').toDataURL()); await q.waitForTimeout(300); ok(c === await q.evaluate(() => document.getElementById('pump-live').toDataURL()), 'nothing moves for visitors who turned motion off'); await q.context().close();
    },
    // a fault that is opened by its address shows itself at once
    addresses: async () => {
const signs = { shut: /half closed/, strainer: /full of dirt/, coupling: /coupling is broken/, reverse: /turns backwards/, air: /air in the pump/, sensor: /really/ };
      for (const [fault, sign] of Object.entries(signs)) { const p = await open('#pump-and-drive/fault-' + fault, still); await p.waitForTimeout(500); const r = await read(p); ok(sign.test(r.says) , 'the address of ' + fault + ' shows the fault', r.says); await p.context().close(); }
      const p = await open('#pump-and-drive/strainer', still); await p.waitForTimeout(300); const title = () => p.locator('#pump-part-title').textContent(), part = await title(); await p.locator('#pump-index [data-intro]').click(); await p.waitForTimeout(200); ok(part !== 'How it works' && await title() === 'How it works', 'back to the first text', part); await p.context().close();
    },
    phone: async () => {
      const p = await open('#pump-and-drive', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await p.waitForTimeout(300); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scrolling'); ok(await p.locator('#pump-dialog').evaluate(d => d.scrollWidth <= d.clientWidth + 1), 'the large view fits a phone');
      const wrong = await p.evaluate(() => { const all = [...document.querySelectorAll('#pump-spots .scene-spot')].filter(s => !s.hidden), title = () => document.getElementById('pump-part-title').textContent, bad = []; for (const s of all) { document.querySelector('#pump-dialog .scene-stage').scrollIntoView({ block: 'start' }); const b = s.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; if (document.elementFromPoint(x, y) === s && b.width * b.height < 2400) { s.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: x, clientY: y })); if (title() !== s.title) bad.push(s.dataset.topic); } } return bad; }); ok(!wrong.length, 'a finger finds the small parts', wrong);
      const small = await p.locator('#pump-dialog button:visible,#pump-dialog select:visible,#pump-dialog input:visible').evaluateAll(b => b.filter(x => !x.classList.contains('scene-spot')).map(x => [x.id || x.textContent, x.getBoundingClientRect().height]).filter(x => x[1] < 36)); ok(!small.length, 'buttons are large enough to tap', small); await p.context().close();
    },
  };
  if (process.env.CONTROLS_EXCHANGE_AXE) parts.accessibility = async () => {
    for (const dark of [false, true]) { const p = await open('#library/' + ROOM, still); if (dark) { await p.evaluate(() => localStorage.setItem('controls-exchange-theme-v1', 'dark')); await p.reload(); await p.waitForTimeout(500); } await p.evaluate(fs.readFileSync(process.env.CONTROLS_EXCHANGE_AXE, 'utf8'));
      for (const where of ['#pump-card', '#pump-dialog']) { if (where === '#pump-dialog') { await p.click('#pump-open'); await p.waitForTimeout(300); } const found = await p.evaluate(w => axe.run(w).then(r => r.violations.map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).slice(0, 3).join(', '))), where); ok(!found.length, (dark ? 'dark ' : 'light ') + where, found); } await p.context().close(); }
  };
  const names = Object.keys(parts); await Promise.all([0, 1].map(async lane => { for (let i = lane; i < names.length; i += 2) await run(names[i], parts[names[i]]); }));   // two pages at a time
  ok(!problems.length, 'no script errors', problems.slice(0, 5)); await browser.close(); server.close(); console.log('Pump and drive: ' + passed + ' passed, ' + failed.length + ' failed'); failed.forEach(f => console.log('  FAILED ' + f)); process.exit(failed.length ? 1 : 0);
})();
