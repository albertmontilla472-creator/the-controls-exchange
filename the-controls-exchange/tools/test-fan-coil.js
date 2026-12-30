// Tests the fan coil unit in Zones and VAV boxes (edition 6.72). Takes about 50 seconds.
// node the-controls-exchange/tools/test-fan-coil.js     Needs Playwright, like smoke-test.js.
const http = require('http'), fs = require('fs'), path = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const ROOT = path.resolve(process.env.CX_ROOT || path.join(__dirname, '../..')), TYPES = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1) || 'index.html'); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let passed = 0; const failed = [], ok = (condition, name, info) => { if (condition) passed++; else failed.push(name + (info === undefined ? '' : ' (' + JSON.stringify(info) + ')')); };
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + server.address().port + '/', browser = await chromium.launch(), problems = [], ROOM = 'general-bas-sequences-zones-and-vav-boxes';
  const open = async (hash, options = {}) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options }), page = await context.newPage(); page.setDefaultTimeout(8000);
    page.on('pageerror', e => problems.push(e.message)); page.on('console', m => { if (m.type() === 'error') problems.push(m.text()); }); await page.goto(base + 'index.html' + hash); await page.waitForTimeout(400); return page;
  };
  const still = { reducedMotion: 'reduce' };   // without motion every change is final at once, so the numbers can be checked
  const set = (page, wanted) => page.evaluate(({ load, fault, busy }) => { const go = (id, value, type) => { const n = document.getElementById(id); n.value = value; n.dispatchEvent(new Event(type)); }; const b = document.getElementById('fcu-busy'); if (busy !== undefined && (b.getAttribute('aria-checked') === 'true') !== busy) b.click(); if (load !== undefined) go('fcu-load', load, 'input'); if (fault !== undefined) go('fcu-fault', fault, 'change'); }, wanted);
  const read = page => page.evaluate(() => ({ ...Object.fromEntries([...document.querySelectorAll('#fcu-tags [data-tag]')].map(t => [t.dataset.tag, t.querySelector('b').textContent.replace(/\u00a0/g, ' ')])), says: document.getElementById('fcu-status').textContent.replace(/\u00a0/g, ' '), alarm: document.getElementById('fcu').classList.contains('has-alarm') }));
  const n = text => text === 'Off' ? 0 : parseFloat(text.replace(/,/g, '')), run = async (name, work) => { try { await work(); } catch (e) { failed.push(name + ': ' + e.message.split('\n')[0]); } };
  const parts = {
    place: async () => {
      const p = await open('#library/home'); let asked = 0; p.on('request', r => { if (/icons\/fan-coil/.test(r.url())) asked++; }); await p.waitForTimeout(300); ok(!await p.locator('#fcu-card').isVisible() && asked === 0, 'not on Home, and no pictures loaded there', asked);
      for (const [id, there] of [[ROOM, true], ['general-bas-sequences', false], ['general-bas-sequences-air-handlers', false]]) { await p.evaluate(id => { location.hash = 'library/' + id; }, id); await p.waitForTimeout(250); ok(await p.locator('#fcu-card').isVisible() === there, 'card in ' + id); }
      await p.context().close();
    },
    loads: async () => {
      const p = await open('#fan-coil', still); ok(await p.locator('#fcu-dialog').evaluate(d => d.open), 'the direct link opens the large view'); ok(await p.evaluate(() => history.state.folderId) === ROOM, 'its folder lies behind it');
      let last = null;
      for (const load of [-6000, -4500, -3000, -1500, 0, 1500, 3000, 5000, 7000, 8000, 9000]) {
        await set(p, { load }); const r = await read(p), at = ' at ' + load; ok(n(r.room) > 69 && n(r.room) < 75.5, 'the room stays near its setpoint' + at, r); ok(!r.alarm && !/^Alarm/.test(r.says), 'no alarm' + at, r.says);
        ok(!(n(r.cool) > 0 && n(r.heat) > 0), 'never both valves' + at, r); ok(load < 2000 || n(r.cool) > 0 && n(r.dat) < 68, 'cools' + at, r); ok(load > -2500 || n(r.heat) > 0 && n(r.dat) > 80, 'heats' + at, r); ok(n(r.dat) >= 49 && n(r.dat) <= 100, 'the air stays in its limits' + at, r.dat); ok(n(r.fan) >= 40, 'the fan never stops while people are there' + at, r.fan);
        if (last && load > 3000) ok(n(r.fan) >= n(last.fan) && n(r.cool) >= n(last.cool) - 1, 'more load, more cooling' + at, [last, r]); last = r;
      }
      await set(p, { load: 3000 }); let r = await read(p); ok(n(r.fan) <= 43 && /chilled water valve (opens|is \d+ % open)/.test(r.says), 'first the valve', r); await set(p, { load: 8000 }); r = await read(p); ok(n(r.fan) > 60 && /the fan now gives more/.test(r.says) && Math.abs(n(r.dat) - 55) < 2, 'then more air', r);
      for (let i = 0; i < 9; i++) if (await p.locator('#fcu-up').isEnabled()) await p.click('#fcu-up'); r = await read(p); const top = (await p.textContent('#fcu-point')).replace(/\u00a0/g, ' '); ok(await p.locator('#fcu-up').isDisabled() && Math.abs(n(r.room) - n(top) - 1) < 1.2, 'the room follows the setpoint', [top, r.room]);
      await p.click('#fcu-index [data-topic="stat"]'); ok(/Cools above \d+/.test(await p.textContent('#fcu-state')), 'the room sensor tells its setpoints', await p.textContent('#fcu-state')); await p.context().close();
    },
    empty: async () => {
      const p = await open('#fan-coil', still); await set(p, { load: 1000, busy: false }); let r = await read(p); ok(r.fan === 'Off' && n(r.cool) === 0 && n(r.heat) === 0 && /guest is out/.test(r.says), 'an empty room rests', r);
      for (const [load, low, high] of [[9000, 76.5, 82], [-6000, 62.5, 68.5]]) { await set(p, { load }); r = await read(p); ok(n(r.room) > low && n(r.room) < high && !r.alarm, 'the room only drifts to its outer limit at ' + load, r); }
      ok(await p.evaluate(() => { const c = document.getElementById('fcu-trend'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let seen = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) seen++; return seen > 2000; }), 'the trend is drawn'); await p.context().close();
    },
    faults: async () => {
      const p = await open('#fan-coil', still), look = async wanted => { await set(p, { fault: 'none' }); if (await p.locator('#fcu-reset').isVisible()) await p.click('#fcu-reset'); await set(p, wanted); return read(p); };
      let r = await look({ load: 7000, fault: 'drain' }); ok(r.alarm && r.pan === 'Full' && r.fan === 'Off' && n(r.cool) === 0 && /float switch/.test(r.says), 'a clogged drain stops the unit', r); ok(await p.locator('#fcu-reset').isVisible(), 'the alarm offers its reset');
      await set(p, { fault: 'none' }); r = await read(p); ok(r.alarm && /presses Reset/.test(r.says), 'the repair alone does not start it', r); await p.click('#fcu-reset'); await p.waitForTimeout(150); r = await read(p); ok(!r.alarm && n(r.fan) >= 40 && !await p.locator('#fcu-reset').isVisible(), 'after the reset it cools again', r);
      r = await look({ load: 9000, fault: 'filter' }); ok(/full of dust/.test(r.says) && n(r.room) > 74.5, 'a dirty filter', r); r = await look({ load: 5000, fault: 'fan' }); ok(r.alarm && r.fan === 'Off' && n(r.cool) === 0 && /motor does not turn/.test(r.says), 'the fan motor', r);
      r = await look({ load: 0, fault: 'leak' }); ok(!r.alarm && n(r.cool) === 0 && n(r.heat) > 0 && /both waters cost money/.test(r.says), 'a leaking valve costs heat', r); r = await look({ load: 5000, fault: 'swap' }); ok(r.alarm && n(r.room) > 85 && n(r.heat) > 90 && /swapped/.test(r.says), 'swapped wires', r); r = await look({ load: -5000, fault: 'swap' }); ok(n(r.room) < 62 && n(r.cool) > 90, 'swapped wires in a cold room', r);
      r = await look({ load: -5000, fault: 'air' }); ok(r.alarm && n(r.heat) > 90 && n(r.room) < 69 && /trapped/.test(r.says), 'air in the coil', r); for (const [load, fault] of [[1000, 'drain'], [3000, 'air'], [0, 'swap']]) { await look({ load, fault: 'none' }); r = await look({ load, fault }); ok(/nobody notices/.test(r.says), 'the fault hides: ' + fault, r.says); } await p.context().close();
    },
    explanations: async () => {
      const p = await open('#library/' + ROOM); await p.click('#fcu-open'); await p.waitForTimeout(400); const box = await p.locator('#fcu-dialog').boundingBox(); ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= 1440 && box.y + box.height <= 900, 'the large view fits', box);
      const names = await p.locator('#fcu-index button[data-topic]').evaluateAll(b => b.map(x => x.dataset.topic)); ok(names.length === 20, '20 parts', names.length);
      for (const name of names) { await p.click('#fcu-index [data-topic="' + name + '"]'); const lessons = await p.locator('#fcu-card-text .panel-lessons a').evaluateAll(a => a.map(x => x.href)); ok(lessons.length >= 1 && lessons.every(u => /^https:/.test(u)), 'lessons for ' + name, lessons.length); ok(await p.locator('#fcu-card-text .panel-job').count() === 1, 'tip for ' + name); }
      await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok(await p.evaluate(() => document.activeElement.id) === 'fcu-open' && await p.evaluate(() => location.hash) === '#library/' + ROOM, 'Escape puts the picture back');
      for (const words of ['fan coil', 'fcu', 'fan coil unit', 'fan coil 3d', 'four pipe']) { await p.fill('#quick-search', words); await p.waitForTimeout(200); const found = await p.locator('#quick-results [data-quick-result]').allTextContents(); ok(found.slice(0, 4).some(t => /Fan coil unit in 3D/.test(t)), 'search: ' + words, found.slice(0, 4)); } await p.context().close();
    },
    covers: async () => {
      for (const options of [{}, still]) {
        const p = await open('#library/' + ROOM, options), look = () => p.evaluate(() => ({ off: document.getElementById('fcu').classList.contains('is-bare'), says: document.getElementById('fcu-panels').textContent, sheets: [...document.querySelectorAll('#fcu-cover img')].filter(i => getComputedStyle(i).visibility !== 'hidden' && getComputedStyle(i).opacity > .9).length }));
        await p.waitForTimeout(300); let v = await look(); ok(!v.off && v.sheets === 3 && v.says === 'Take the covers off', 'opens with its covers on', v); await p.click('#fcu-panels'); await p.waitForTimeout(600); v = await look(); ok(v.off && v.sheets === 0 && v.says === 'Put the covers back', 'the button takes them off', v);
        await p.click('#fcu-panels'); await p.waitForTimeout(600); v = await look(); ok(!v.off && v.sheets === 3, 'and puts them back', v); await p.click('#fcu-open'); await p.waitForTimeout(300); await p.click('#fcu-index [data-topic="cool"]'); await p.waitForTimeout(500); v = await look(); ok(v.off && v.sheets === 0, 'the list opens the unit for a part inside', v); await p.context().close();
      }
      const p = await open('#library/' + ROOM, still); const same = await p.evaluate(() => { const r = e => { const b = document.querySelector(e).getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(v => Math.round(v * 10)); }; return [r('#fcu-picture'), ...[1, 2, 3].map(i => r('#fcu-cover img:nth-child(' + i + ')'))].map(String); }); ok(new Set(same).size === 1, 'the covers fit the picture', same); await p.context().close();
    },
    motion: async () => {
      const p = await open('#library/' + ROOM), look = () => p.evaluate(() => { const c = document.getElementById('fcu-live'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let sum = 0; for (let i = 0; i < d.length; i += 37) sum = (sum * 31 + d[i]) % 1000003; return sum; });
      await p.locator('#fcu').scrollIntoViewIfNeeded(); await p.waitForTimeout(1500); const a = await look(); await p.waitForTimeout(350); ok(a !== await look(), 'the air moves'); await p.click('#fcu-pause'); await p.waitForTimeout(100); const b = await look(); await p.waitForTimeout(250); ok(b === await look(), 'the pause button stops it'); await p.context().close();
      const q = await open('#library/' + ROOM, still); await q.waitForTimeout(800); const c = await q.evaluate(() => document.getElementById('fcu-live').toDataURL()); await q.waitForTimeout(300); ok(c === await q.evaluate(() => document.getElementById('fcu-live').toDataURL()), 'nothing moves for visitors who turned motion off'); await q.context().close();
    },
    // a fault that is opened by its address shows itself at once
    addresses: async () => {
      const signs = { drain: /drain (is clogged|pan is full)/, filter: /full of dust/, fan: /motor does not turn/, leak: /does not close tightly|gets through/, swap: /wires are swapped/, air: /air is trapped/i };
      for (const [fault, sign] of Object.entries(signs)) { const p = await open('#fan-coil/fault-' + fault, still); await p.waitForTimeout(500); const r = await read(p); ok(sign.test(r.says) && !/nobody notices/.test(r.says), 'the address of ' + fault + ' shows the fault', r.says); await p.context().close(); }
      const p = await open('#fan-coil/float', still); await p.waitForTimeout(300); const title = () => p.locator('#fcu-part-title').textContent(), part = await title(); await p.locator('#fcu-index [data-intro]').click(); await p.waitForTimeout(200); ok(part !== 'How it works' && await title() === 'How it works', 'back to the first text', part); await p.context().close();
    },
    phone: async () => {
      const p = await open('#fan-coil', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await p.waitForTimeout(300); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scrolling'); ok(await p.locator('#fcu-dialog').evaluate(d => d.scrollWidth <= d.clientWidth + 1), 'the large view fits a phone');
      const wrong = await p.evaluate(() => { const all = [...document.querySelectorAll('#fcu-spots .scene-spot')].filter(s => !s.hidden), title = () => document.getElementById('fcu-part-title').textContent, bad = []; for (const s of all) { document.querySelector('#fcu-dialog .scene-stage').scrollIntoView({ block: 'start' }); const b = s.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; if (document.elementFromPoint(x, y) === s && b.width * b.height < 2400) { s.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: x, clientY: y })); if (title() !== s.title) bad.push(s.dataset.topic); } } return bad; }); ok(!wrong.length, 'a finger finds the small parts', wrong);
      const small = await p.locator('#fcu-dialog button:visible,#fcu-dialog select:visible,#fcu-dialog input:visible').evaluateAll(b => b.filter(x => !x.classList.contains('scene-spot')).map(x => [x.id || x.textContent, x.getBoundingClientRect().height]).filter(x => x[1] < 36)); ok(!small.length, 'buttons are large enough to tap', small); await p.context().close();
    },
  };
  if (process.env.CONTROLS_EXCHANGE_AXE) parts.accessibility = async () => {
    for (const dark of [false, true]) { const p = await open('#library/' + ROOM, still); if (dark) { await p.evaluate(() => localStorage.setItem('controls-exchange-theme-v1', 'dark')); await p.reload(); await p.waitForTimeout(500); } await p.evaluate(fs.readFileSync(process.env.CONTROLS_EXCHANGE_AXE, 'utf8'));
      for (const where of ['#fcu-card', '#fcu-dialog']) { if (where === '#fcu-dialog') { await p.click('#fcu-open'); await p.waitForTimeout(300); } const found = await p.evaluate(w => axe.run(w).then(r => r.violations.map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).slice(0, 3).join(', '))), where); ok(!found.length, (dark ? 'dark ' : 'light ') + where, found); } await p.context().close(); }
  };
  const names = Object.keys(parts); await Promise.all([0, 1].map(async lane => { for (let i = lane; i < names.length; i += 2) await run(names[i], parts[names[i]]); }));   // two pages at a time
  ok(!problems.length, 'no script errors', problems.slice(0, 5)); await browser.close(); server.close(); console.log('fan coil unit: ' + passed + ' passed, ' + failed.length + ' failed'); failed.forEach(f => console.log('  FAILED ' + f)); process.exit(failed.length ? 1 : 0);
})();
