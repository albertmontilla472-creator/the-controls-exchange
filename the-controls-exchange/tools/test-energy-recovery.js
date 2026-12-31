// Tests the energy recovery ventilator in Air handlers (edition 6.78). Takes about 50 seconds.
// node the-controls-exchange/tools/test-energy-recovery.js     Needs Playwright, like smoke-test.js.
const http = require('http'), fs = require('fs'), path = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const ROOT = path.resolve(process.env.CX_ROOT || path.join(__dirname, '../..')), TYPES = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1) || 'index.html'); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let passed = 0; const failed = [], ok = (condition, name, info) => { if (condition) passed++; else failed.push(name + (info === undefined ? '' : ' (' + JSON.stringify(info) + ')')); };
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + server.address().port + '/', browser = await chromium.launch(), problems = [], ROOM = 'general-bas-sequences-air-handlers';
  const open = async (hash, options = {}) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options }), page = await context.newPage(); page.setDefaultTimeout(8000);
    page.on('pageerror', e => problems.push(e.message)); page.on('console', m => { if (m.type() === 'error') problems.push(m.text()); }); await page.goto(base + 'index.html' + hash); await page.waitForTimeout(400); return page;
  };
  const still = { reducedMotion: 'reduce' };   // without motion every change is final at once, so the numbers can be checked
  const set = (page, wanted) => page.evaluate(({ outside, humid, fault }) => { const go = (id, value, type) => { const n = document.getElementById(id); n.value = value; n.dispatchEvent(new Event(type)); }; if (outside !== undefined) go('erv-outside', outside, 'input'); if (humid !== undefined) go('erv-humid', humid, 'input'); if (fault !== undefined) go('erv-fault', fault, 'change'); }, wanted);
  const plain = text => text.replace(/\u00a0/g, ' '), read = page => page.evaluate(() => { const text = id => document.getElementById(id).textContent.replace(/\u00a0/g, ' '); return { ...Object.fromEntries([...document.querySelectorAll('#erv-tags [data-tag]')].map(t => [t.dataset.tag, t.querySelector('b').textContent.replace(/\u00a0/g, ' ')])), says: text('erv-status'), alarm: document.getElementById('erv').classList.contains('has-alarm'), now: text('erv-heat-now'), full: text('erv-heat-full') }; });
  const n = text => parseFloat(text.replace(/,/g, '')), run = async (name, work) => { try { await work(); } catch (e) { failed.push(name + ': ' + e.message.split('\n')[0]); } };
  const parts = {
    place: async () => {
      const p = await open('#library/home'); let asked = 0; p.on('request', r => { if (/icons\/erv-/.test(r.url())) asked++; }); await p.waitForTimeout(300); ok(!await p.locator('#erv-card').isVisible() && asked === 0, 'not on Home, and no pictures loaded there', asked);
      for (const [id, there] of [[ROOM, true], ['general-bas-sequences', false], ['general-bas-sequences-hot-water-plants', false]]) { await p.evaluate(id => { location.hash = 'library/' + id; }, id); await p.waitForTimeout(250); ok(await p.locator('#erv-card').isVisible() === there, 'card in ' + id); }
      await p.context().close();
    },
    // the wheel follows the weather: slower in frost, full speed, slower when it is mild, off, and full speed in the heat
    weather: async () => {
      const p = await open('#energy-recovery', still); ok(await p.locator('#erv-dialog').evaluate(d => d.open), 'the direct link opens the large view'); ok(await p.evaluate(() => history.state.folderId) === ROOM, 'its folder lies behind it');
      for (let outside = -10; outside <= 100; outside += 5) {
        await set(p, { outside }); const r = await read(p), at = ' at ' + outside, sa = n(r.sa), speed = n(r.wheel); ok(!r.alarm, 'no alarm' + at, r.says); ok(n(r.now) <= n(r.full), 'never more heat than without the wheel' + at, [r.now, r.full]); ok(Math.min(outside, 72) - 1 <= sa && sa <= Math.max(outside, 72) + 1, 'the fresh air lies between outside and room' + at, sa); ok(r.fresh === '1,200 cfm' && r.old === '1,200 cfm', 'as much air in as out' + at, [r.fresh, r.old]);
        if (outside > 5 && outside < 44) ok(speed === 100 && Math.abs(sa - (72 - .25 * (72 - outside))) < 1.1, 'full speed gives three quarters back' + at, r); if (outside < 5) ok(speed < 100 && speed > 10 && /frost/.test(r.says), 'frost control slows it' + at, r);
        if (outside >= 45 && outside < 65) ok(speed < 100 && Math.abs(sa - 65) <= 1, 'mild weather: the setpoint is held' + at, r); if (outside >= 65 && outside <= 70) ok(speed === 0 && Math.abs(sa - outside) <= 1, 'the wheel rests' + at, r); if (outside >= 75) ok(speed === 100 && sa <= outside && sa > 71, 'and cools in the heat' + at, r);
      }
      await set(p, { outside: 90 }); ok(/Cooling needed/.test(await p.textContent('#erv-need')), 'in summer the bars show cooling'); await set(p, { outside: 20 }); ok(/Heating needed/.test(await p.textContent('#erv-need')), 'in winter they show heating'); await p.context().close();
    },
    frost: async () => {
      const p = await open('#energy-recovery', still); await set(p, { outside: 0, humid: 30 }); let r = await read(p); const good = n(r.sa); ok(!/Frost grows/.test(r.says) && !r.alarm && good >= 50, 'the setpoint of 5 °F keeps the wheel free', r.says); await set(p, { humid: 50 }); r = await read(p); ok(/low limit/.test(r.says) && /Frost had blocked/.test(r.says) && /15 °F/.test(r.says), 'more humidity in the rooms needs an earlier start, and it says which', r.says);
      for (let i = 0; i < 2; i++) await p.click('#erv-up'); await p.click('#erv-reset'); r = await read(p); ok(plain(await p.textContent('#erv-point')) === '15 °F' && !/Frost/.test(r.says) && n(r.old) === 1200 && !r.alarm, 'and that setpoint helps', r); await set(p, { humid: 30, outside: 25 }); for (let i = 0; i < 8; i++) if (await p.locator('#erv-up').isEnabled()) await p.click('#erv-up'); r = await read(p); ok(await p.locator('#erv-up').isDisabled() && /too early/.test(r.says), 'too high a setpoint is called too early', r.says); await p.context().close();
    },
    // empty rooms: both dampers and both fans rest. With motion the damper opens before the fans start
    occupied: async () => {
      const p = await open('#energy-recovery', still); await p.click('#erv-on'); let r = await read(p); ok(r.fresh === '0 cfm' && r.old === '0 cfm' && r.wheel === '0%' && r.sa === 'No air' && /unit is off/.test(r.says), 'off with empty rooms', r); await p.click('#erv-on'); r = await read(p); ok(r.fresh === '1,200 cfm', 'and on again', r); await p.context().close();
      const q = await open('#energy-recovery'); await q.click('#erv-on'); await q.waitForFunction(() => /Both dampers are closed/.test(document.getElementById('erv-status').textContent)); await q.click('#erv-on'); await q.waitForTimeout(900); r = await read(q); ok(/dampers open/.test(r.says) && n(r.fresh) < 100, 'the damper opens first', r); await q.waitForFunction(() => /1,1\d\d|1,200/.test(document.querySelector('#erv-tags [data-tag=fresh] b').textContent)); ok(true, 'then the fans start'); await q.context().close();
    },
    faults: async () => {
      const p = await open('#energy-recovery', still); await set(p, { outside: 45 }); const warm = await read(p); await set(p, { outside: 20 }); const cold = await read(p);
      const wanted = { belt: [45, r => r.wheel === '0%' && n(r.sa) === 45 && r.alarm], hand: [45, r => r.wheel === '0%' && n(r.sa) === 45 && !r.alarm], exhaust: [45, r => r.old === '0 cfm' && n(r.sa) === 45 && r.alarm && n(r.wheel) > 0], frost: [20, r => n(r.sa) < n(cold.sa) - 5 && !r.alarm && n(r.wheel) < 60], dirty: [20, r => n(r.sa) < n(cold.sa) - 8 && r.wheel === '100%' && !r.alarm], filter: [20, r => n(r.sa) > n(cold.sa) && n(r.fresh) < 750 && r.alarm] };
      for (const [fault, [outside, sign]] of Object.entries(wanted)) { await set(p, { outside, fault }); const r = await read(p); ok(sign(r), 'the readings show the fault ' + fault, r); ok(r.says !== warm.says && r.says !== cold.says && r.says.length < 330, 'and the sentence says it: ' + fault, r.says); await set(p, { fault: 'none' }); }
      const r = await read(p); ok(r.says === cold.says && r.sa === cold.sa && plain(await p.textContent('#erv-point')) === '5 °F', 'without a fault all is as before', r); await p.context().close();
    },
    // air below 38 °F behind the wheel stops the unit until somebody resets it
    lowlimit: async () => {
      const p = await open('#energy-recovery', still); await set(p, { outside: 20, fault: 'hand' }); let r = await read(p); ok(r.fresh === '0 cfm' && /low limit/.test(r.says) && r.alarm && await p.isVisible('#erv-reset'), 'the low limit stops the unit', r); await p.click('#erv-reset'); r = await read(p); ok(/low limit/.test(r.says), 'it trips again while the cause is there', r.says);
      await set(p, { fault: 'none' }); r = await read(p); ok(/low limit/.test(r.says), 'and stays off until the reset', r.says); await p.click('#erv-reset'); r = await read(p); ok(r.fresh === '1,200 cfm' && !r.alarm && !await p.isVisible('#erv-reset'), 'then it runs', r); const chart = await p.evaluate(() => { const c = document.getElementById('erv-trend'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let used = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) used++; return used / (d.length / 4); }); ok(chart > .01, 'the chart is drawn', chart); await p.context().close();
    },
    explanations: async () => {
      const p = await open('#library/' + ROOM); await p.click('#erv-open'); await p.waitForTimeout(400); const box = await p.locator('#erv-dialog').boundingBox(); ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= 1440 && box.y + box.height <= 900, 'the large view fits', box);
      const names = await p.locator('#erv-index button[data-topic]').evaluateAll(b => b.map(x => x.dataset.topic)); ok(names.length === 22, '22 parts', names.length);
      for (const name of names) { await p.click('#erv-index [data-topic="' + name + '"]'); const lessons = await p.locator('#erv-card-text .panel-lessons a').evaluateAll(a => a.map(x => x.href)); ok(lessons.length >= 1 && lessons.every(u => /^https:/.test(u)), 'lessons for ' + name, lessons.length); ok(await p.locator('#erv-card-text .panel-job').count() === 1, 'tip for ' + name); }
      await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok(await p.evaluate(() => document.activeElement.id) === 'erv-open' && await p.evaluate(() => location.hash) === '#library/' + ROOM, 'Escape puts the picture back');
      for (const words of ['erv', 'energy recovery', 'hrv', 'energy wheel', 'enthalpy wheel', 'heat wheel', 'frost control', 'heat recovery ventilator']) { await p.fill('#quick-search', words); await p.waitForTimeout(200); const found = await p.locator('#quick-results [data-quick-result]').allTextContents(); ok(found.slice(0, 8).some(t => /Energy recovery ventilator/.test(t)), 'search: ' + words, found.slice(0, 8)); } await p.context().close();
    },
    covers: async () => {
      for (const options of [{}, still]) {
        const p = await open('#library/' + ROOM, options), look = () => p.evaluate(() => ({ off: document.getElementById('erv').classList.contains('is-bare'), says: document.getElementById('erv-panels').textContent, sheets: [...document.querySelectorAll('#erv-cover img')].filter(i => getComputedStyle(i).visibility !== 'hidden' && getComputedStyle(i).opacity > .9).length }));
        await p.waitForTimeout(300); let v = await look(); ok(!v.off && v.sheets === 3 && v.says === 'Take the covers off', 'opens with its covers on', v); await p.click('#erv-panels'); await p.waitForTimeout(600); v = await look(); ok(v.off && v.sheets === 0 && v.says === 'Put the covers back', 'the button takes them off', v);
        await p.click('#erv-panels'); await p.waitForTimeout(600); v = await look(); ok(!v.off && v.sheets === 3, 'and puts them back', v); await p.click('#erv-open'); await p.waitForTimeout(300); await p.click('#erv-index [data-topic="wheel"]'); await p.waitForTimeout(500); v = await look(); ok(v.off && v.sheets === 0, 'the list opens the unit for a part inside', v); await p.context().close();
      }
      const p = await open('#library/' + ROOM, still); const same = await p.evaluate(() => { const r = e => { const b = document.querySelector(e).getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(v => Math.round(v * 10)); }; return [r('#erv-picture'), ...[1, 2, 3].map(i => r('#erv-cover img:nth-child(' + i + ')'))].map(String); }); ok(new Set(same).size === 1, 'the covers fit the picture', same); await p.context().close();
    },
    motion: async () => {
      const p = await open('#library/' + ROOM), look = () => p.evaluate(() => { const c = document.getElementById('erv-live'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let sum = 0; for (let i = 0; i < d.length; i += 37) sum = (sum * 31 + d[i]) % 1000003; return sum; });
      await p.locator('#erv').scrollIntoViewIfNeeded(); await p.click('#erv-panels'); await p.waitForTimeout(1500); const a = await look(); await p.waitForTimeout(350); ok(a !== await look(), 'the air moves'); await p.click('#erv-pause'); await p.waitForTimeout(100); const b = await look(); await p.waitForTimeout(250); ok(b === await look(), 'the pause button stops it'); await p.context().close();
      const q = await open('#library/' + ROOM, still); await q.waitForTimeout(800); const c = await q.evaluate(() => document.getElementById('erv-live').toDataURL()); await q.waitForTimeout(300); ok(c === await q.evaluate(() => document.getElementById('erv-live').toDataURL()), 'nothing moves for visitors who turned motion off'); await q.context().close();
    },
    // a fault that is opened by its address shows itself at once
    addresses: async () => {
      const signs = { belt: /belt/, hand: /held the wheel at 0%/, frost: /too early/, dirty: /Dust covers/, filter: /Alarm: the outdoor air filter is full/, exhaust: /exhaust fan/ };
      for (const [fault, sign] of Object.entries(signs)) { const p = await open('#energy-recovery/fault-' + fault, still); await p.waitForTimeout(500); const r = await read(p); ok(sign.test(r.says) , 'the address of ' + fault + ' shows the fault', r.says); await p.context().close(); }
      const p = await open('#energy-recovery/filter', still); await p.waitForTimeout(300); const title = () => p.locator('#erv-part-title').textContent(), part = await title(); await p.locator('#erv-index [data-intro]').click(); await p.waitForTimeout(200); ok(part !== 'How it works' && await title() === 'How it works', 'back to the first text', part); await p.context().close();
    },
    phone: async () => {
      const p = await open('#energy-recovery', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await p.waitForTimeout(300); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scrolling'); ok(await p.locator('#erv-dialog').evaluate(d => d.scrollWidth <= d.clientWidth + 1), 'the large view fits a phone');
      const wrong = await p.evaluate(() => { const all = [...document.querySelectorAll('#erv-spots .scene-spot')].filter(s => !s.hidden), title = () => document.getElementById('erv-part-title').textContent, bad = []; for (const s of all) { document.querySelector('#erv-dialog .scene-stage').scrollIntoView({ block: 'start' }); const b = s.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2; if (document.elementFromPoint(x, y) === s && b.width * b.height < 2400) { s.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: x, clientY: y })); if (title() !== s.title) bad.push(s.dataset.topic); } } return bad; }); ok(!wrong.length, 'a finger finds the small parts', wrong);
      const small = await p.locator('#erv-dialog button:visible,#erv-dialog select:visible,#erv-dialog input:visible').evaluateAll(b => b.filter(x => !x.classList.contains('scene-spot')).map(x => [x.id || x.textContent, x.getBoundingClientRect().height]).filter(x => x[1] < 36)); ok(!small.length, 'buttons are large enough to tap', small); await p.context().close();
    },
  };
  if (process.env.CONTROLS_EXCHANGE_AXE) parts.accessibility = async () => {
    for (const dark of [false, true]) { const p = await open('#library/' + ROOM, still); if (dark) { await p.evaluate(() => localStorage.setItem('controls-exchange-theme-v1', 'dark')); await p.reload(); await p.waitForTimeout(500); } await p.evaluate(fs.readFileSync(process.env.CONTROLS_EXCHANGE_AXE, 'utf8'));
      for (const where of ['#erv-card', '#erv-dialog']) { if (where === '#erv-dialog') { await p.click('#erv-open'); await p.waitForTimeout(300); } const found = await p.evaluate(w => axe.run(w).then(r => r.violations.map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).slice(0, 3).join(', '))), where); ok(!found.length, (dark ? 'dark ' : 'light ') + where, found); } await p.context().close(); }
  };
  const names = Object.keys(parts); await Promise.all([0, 1].map(async lane => { for (let i = lane; i < names.length; i += 2) await run(names[i], parts[names[i]]); }));   // two pages at a time
  ok(!problems.length, 'no script errors', problems.slice(0, 5)); await browser.close(); server.close(); console.log('Energy recovery ventilator: ' + passed + ' passed, ' + failed.length + ' failed'); failed.forEach(f => console.log('  FAILED ' + f)); process.exit(failed.length ? 1 : 0);
})();
