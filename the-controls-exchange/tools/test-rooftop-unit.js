// Tests the rooftop unit in Air handlers (edition 6.63). Takes about 60 seconds.
// node the-controls-exchange/tools/test-rooftop-unit.js     Needs Playwright, like smoke-test.js.
const http = require('http'), fs = require('fs'), path = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const ROOT = path.resolve(process.env.CX_ROOT || path.join(__dirname, '../..')), TYPES = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1) || 'index.html'); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let passed = 0; const failed = [], ok = (condition, name, info) => { if (condition) passed++; else failed.push(name + (info === undefined ? '' : ' (' + JSON.stringify(info) + ')')); };
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + server.address().port + '/', browser = await chromium.launch(), problems = [], AIR = 'general-bas-sequences-air-handlers';
  const open = async (hash, options = {}) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options }), page = await context.newPage(); page.setDefaultTimeout(8000);
    page.on('pageerror', e => problems.push(e.message)); page.on('console', m => { if (m.type() === 'error') problems.push(m.text()); }); await page.goto(base + 'index.html' + hash); await page.waitForTimeout(400); return page;
  };
  const still = { reducedMotion: 'reduce' };   // without motion every change is final at once, so the numbers can be checked
  const set = (page, wanted) => page.evaluate(({ outside, sun, fault, busy }) => { const go = (id, value, type) => { const n = document.getElementById(id); n.value = value; n.dispatchEvent(new Event(type)); }; if (sun !== undefined) go('rtu-sun', sun, 'input'); if (outside !== undefined) go('rtu-outside', outside, 'input'); if (fault !== undefined) go('rtu-fault', fault, 'change'); const b = document.getElementById('rtu-busy'); if (busy !== undefined && (b.getAttribute('aria-checked') === 'true') !== busy) b.click(); }, wanted);
  const read = page => page.evaluate(() => ({ ...Object.fromEntries([...document.querySelectorAll('#rtu-tags [data-tag]')].map(t => [t.dataset.tag, t.querySelector('b').textContent.replace(/\u00a0/g, ' ')])), says: document.getElementById('rtu-status').textContent.replace(/\u00a0/g, ' '), alarm: document.getElementById('rtu').classList.contains('has-alarm') }));
  const n = text => parseFloat(text.replace(/,/g, '')), run = async (name, work) => { try { await work(); } catch (e) { failed.push(name + ': ' + e.message.split('\n')[0]); } };
  const parts = {
    place: async () => {
      const p = await open('#library/home'); let asked = 0; p.on('request', r => { if (/rooftop-unit/.test(r.url())) asked++; }); await p.waitForTimeout(300); ok(!await p.locator('#rtu-card').isVisible() && asked === 0, 'not on Home, and no pictures loaded there', asked);
      for (const [id, there] of [[AIR, true], ['general-bas-sequences', false], ['general-bas-sequences-zones-and-vav-boxes', false]]) { await p.evaluate(id => { location.hash = 'library/' + id; }, id); await p.waitForTimeout(250); ok(await p.locator('#rtu-card').isVisible() === there, 'card in ' + id); }
      await p.context().close();
    },
    weather: async () => {
      const p = await open('#rooftop-unit', still); ok(await p.locator('#rtu-dialog').evaluate(d => d.open), 'the direct link opens the large view'); ok(await p.evaluate(() => history.state.folderId) === AIR, 'its folder lies behind it');
      for (const outside of [-10, 5, 20, 35, 50, 58, 64, 70, 80, 88, 96, 105, 110]) {
        await set(p, { outside }); const r = await read(p), at = ' at ' + outside + ' °F'; ok(n(r.room) > 67 && n(r.room) < 78, 'the room stays comfortable' + at, r); ok(!r.alarm && !/^Alarm/.test(r.says), 'no alarm' + at, r.says);
        const lo = Math.min(outside, n(r.room)) - 2, hi = Math.max(outside, n(r.room)) + 2; ok(n(r.mixed) >= lo && n(r.mixed) <= hi, 'the mixed air lies between both' + at, r); ok(n(r.coil) <= n(r.mixed) + .6, 'the coil never warms' + at, r); ok(outside >= 65 || n(r.coil) >= Math.min(34, n(r.mixed) - 1), 'the coil adds no cold of its own' + at, r); ok(n(r.oa) >= 19 && n(r.oa) <= 100, 'always some outside air' + at, r.oa);
        ok(outside <= 65 || n(r.oa) <= 32, 'little outside air when it is warm' + at, r.oa); ok(!(/fire/.test(r.gas) && /^[12] of/.test(r.comp)), 'never heats and cools together' + at, r); ok(outside > 48 || r.comp === '0 of 2 on', 'no compressor in the cold' + at, r.comp); ok(outside < 66 || r.gas === 'Off', 'no gas when it is warm' + at, r.gas);
      }
      await set(p, { outside: 58, sun: 60 }); let r = await read(p); ok(n(r.oa) > 45 && r.comp === '0 of 2 on', 'cools with outside air alone', r); await set(p, { outside: 105 }); r = await read(p); ok(/^[12] of 2 on/.test(r.comp) && n(r.supply) < 66, 'cools with its compressors', r); await set(p, { outside: 0, sun: 0 }); r = await read(p); ok(/fire/.test(r.gas) && n(r.supply) > n(r.mixed) + 20, 'heats with gas', r);
      await set(p, { outside: 88, sun: 30 }); for (let i = 0; i < 9; i++) if (await p.locator('#rtu-up').isEnabled()) await p.click('#rtu-up'); ok((await p.textContent('#rtu-point')).replace(/\u00a0/g, ' ') === '78 °F' && await p.locator('#rtu-up').isDisabled(), 'the setpoint ends at 78'); r = await read(p); ok(n(r.room) > 79 && n(r.room) < 83, 'the room follows the setpoint', r.room);
      await p.click('#rtu-index [data-topic="stat"]'); const says = (await p.textContent('#rtu-state')).replace(/\u00a0/g, ' ').match(/cooling setpoint is ([\d.]+) °F, the heating setpoint ([\d.]+) °F/); ok(says && says[1] - says[2] >= 5, 'five degrees between cooling and heating', says && says[0]);
      await set(p, { outside: 60, busy: false }); r = await read(p); ok(r.oa === '0 %' && n(r.filter) === 0, 'an empty room needs no fan and no outside air', r);
      ok(await p.evaluate(() => { const c = document.getElementById('rtu-trend'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let seen = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) seen++; return seen > 2000; }), 'the trend is drawn'); await p.context().close();
    },
    faults: async () => {
      const p = await open('#rooftop-unit', still), look = async wanted => { await set(p, { fault: 'none' }); await set(p, wanted); return read(p); };
      let r = await look({ outside: 75, sun: 10, fault: 'filter' }); ok(!r.alarm && /low speed/.test(r.says), 'loaded filters hide at low fan speed', r);
      r = await look({ outside: 96, sun: 60, fault: 'filter' }); ok(r.alarm && n(r.filter) < 6200 && /filter/i.test(r.says), 'loaded filters', r);
      r = await look({ outside: 88, fault: 'belt' }); ok(r.alarm && n(r.filter) === 0 && r.fan === 'No airflow' && /belt/.test(r.says) && r.comp === '0 of 2 on', 'broken belt', r); ok(await p.locator('#rtu-reset').isVisible(), 'the alarm offers its reset');
      r = await look({ outside: 58, sun: 60, fault: 'shut' }); ok(r.oa === '0 %' && r.alarm, 'damper stuck closed', r); r = await look({ outside: 5, sun: 0, fault: 'open' }); ok(r.oa === '100 %' && r.alarm && n(r.mixed) < 12, 'damper stuck open in the cold', r);
      r = await look({ outside: 60, sun: 60, fault: 'sensor' }); ok(n(r.oat) === 74 && n(r.oa) <= 32 && /sensor/i.test(r.says), 'sun on the outside air sensor', r);
      r = await look({ outside: 100, sun: 40, fault: 'condenser' }); ok(r.alarm && /high pressure/.test(r.says), 'dirty condenser', r); r = await look({ outside: 95, sun: 40, fault: 'gasout' }); ok(r.alarm && /low pressure/.test(r.says) && r.comp !== '2 of 2 on', 'refrigerant leaked out', r);
      r = await look({ outside: 10, sun: 0, fault: 'gas' }); ok(r.alarm && r.gas === 'Locked out' && n(r.room) < 66 && /three tries/.test(r.says), 'gas valve shut', r); await set(p, { fault: 'none' }); if (await p.locator('#rtu-reset').isVisible()) await p.click('#rtu-reset'); r = await read(p); ok(!r.alarm && /fire/.test(r.gas), 'after the repair and a reset it heats again', r); await p.context().close();
    },
    explanations: async () => {
      const p = await open('#library/' + AIR); await p.click('#rtu-open'); await p.waitForTimeout(400); const box = await p.locator('#rtu-dialog').boundingBox(); ok(box.x >= 0 && box.y >= 0 && box.x + box.width <= 1440 && box.y + box.height <= 900, 'the large view fits', box);
      const names = await p.locator('#rtu-index button[data-topic]').evaluateAll(b => b.map(x => x.dataset.topic)); ok(names.length === 27, '27 parts', names.length);
      for (const name of names) { await p.click('#rtu-index [data-topic="' + name + '"]'); const lessons = await p.locator('#rtu-card-text .panel-lessons a').evaluateAll(a => a.map(x => x.href)); ok(lessons.length >= 1 && lessons.every(u => /^https:/.test(u)), 'lessons for ' + name, lessons.length); ok(await p.locator('#rtu-card-text .panel-job').count() === 1, 'tip for ' + name); ok(await p.locator('#rtu-card-text [data-open-folder]').count() === 1, 'folder for ' + name); ok(await p.locator('#rtu-spots .is-shown').count() >= 1, 'marked in the picture: ' + name); }
      await p.locator('#rtu-spots [data-topic="burner"]').click(); ok(/burner/i.test(await p.textContent('#rtu-part-title')), 'a click in the picture explains the part'); await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok(await p.evaluate(() => document.activeElement.id) === 'rtu-open' && await p.evaluate(() => location.hash) === '#library/' + AIR, 'Escape puts the picture back');
      for (const words of ['rooftop unit', 'rtu', 'roof top unit', 'packaged unit', 'rooftop unit 3d', 'economizer 3d']) { await p.fill('#quick-search', words); await p.waitForTimeout(200); const found = await p.locator('#quick-results [data-quick-result]').allTextContents(); ok(found.slice(0, 4).some(t => /Rooftop unit in 3D/.test(t)), 'search: ' + words, found.slice(0, 4)); } await p.context().close();
    },
    panels: async () => {
      for (const options of [{}, still]) {
        const p = await open('#library/' + AIR, options), look = () => p.evaluate(() => ({ off: document.getElementById('rtu').classList.contains('is-bare'), says: document.getElementById('rtu-panels').textContent, sheets: [...document.querySelectorAll('#rtu-cover img')].filter(i => getComputedStyle(i).visibility !== 'hidden' && getComputedStyle(i).opacity > .9).length, inside: !document.querySelector('#rtu-spots [data-topic="fan"]').hidden }));
        await p.waitForTimeout(300); let v = await look(); ok(!v.off && v.sheets === 3 && v.says === 'Take the panels off' && !v.inside, 'opens with its panels on', v); const readings = await read(p); await p.click('#rtu-panels'); await p.waitForTimeout(600); v = await look(); ok(v.off && v.sheets === 0 && v.says === 'Put the panels back' && v.inside, 'the button takes them off', v); if (options === still) ok(JSON.stringify(readings) === JSON.stringify(await read(p)), 'the panels change no reading');
        await p.click('#rtu-panels'); await p.waitForTimeout(600); v = await look(); ok(!v.off && v.sheets === 3, 'and puts them back', v); await p.click('#rtu-open'); await p.waitForTimeout(300); await p.click('#rtu-index [data-topic="belt"]'); await p.waitForTimeout(500); v = await look(); ok(v.off && v.sheets === 0, 'the list opens the unit for a part inside', v); await p.click('#rtu-panels'); await p.click('#rtu-index [data-topic="disconnect"]'); await p.waitForTimeout(500); ok(!(await look()).off, 'a part outside leaves the panels on'); await p.context().close();
      }
      const p = await open('#library/' + AIR, still); const same = await p.evaluate(() => { const r = e => { const b = document.querySelector(e).getBoundingClientRect(); return [b.left, b.top, b.width, b.height].map(v => Math.round(v * 10)); }; return [r('#rtu-picture'), ...[1, 2, 3].map(i => r('#rtu-cover img:nth-child(' + i + ')'))].map(String); }); ok(new Set(same).size === 1, 'the panels fit the picture', same); await p.context().close();
    },
    motion: async () => {
      const p = await open('#library/' + AIR), look = () => p.evaluate(() => { const c = document.getElementById('rtu-live'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let sum = 0; for (let i = 0; i < d.length; i += 37) sum = (sum * 31 + d[i]) % 1000003; return sum; });
      await p.locator('#rtu').scrollIntoViewIfNeeded(); await p.waitForTimeout(1500); const a = await look(); await p.waitForTimeout(350); ok(a !== await look(), 'the air moves'); await p.click('#rtu-pause'); await p.waitForTimeout(100); const b = await look(); await p.waitForTimeout(250); ok(b === await look(), 'the pause button stops it'); await p.context().close();
      const q = await open('#library/' + AIR, still); await q.waitForTimeout(800); const c = await q.evaluate(() => document.getElementById('rtu-live').toDataURL()); await q.waitForTimeout(300); ok(c === await q.evaluate(() => document.getElementById('rtu-live').toDataURL()), 'nothing moves for visitors who turned motion off'); await q.context().close();
    },
    // a fault that is opened by its address shows itself at once, and the first text comes back (edition 6.65)
    addresses: async () => {
      const signs = { belt: /belt/, condenser: /condenser coil/, filter: /filters are loaded/, gas: /gas line/, gasout: /refrigerant/, open: /stands wide open|stuck open/, sensor: /misses free cooling/, shut: /stays closed/ };
      for (const [fault, sign] of Object.entries(signs)) { const p = await open('#rooftop-unit/fault-' + fault, still); await p.waitForTimeout(500); const r = await read(p); ok(sign.test(r.says) && !/nobody notices/.test(r.says), 'the address of ' + fault + ' shows the fault', r.says); await p.context().close(); }
      const p = await open('#rooftop-unit/belt', still); await p.waitForTimeout(300); const title = () => p.locator('#rtu-part-title').textContent(), part = await title(); await p.locator('#rtu-index [data-intro]').click(); await p.waitForTimeout(200); ok(part !== 'How it works' && await title() === 'How it works' && /heats, cools/.test(await p.locator('#rtu-card-text').textContent()) && !await p.locator('#rtu-index [aria-pressed=true]').count(), 'back to the first text', part);
      await p.context().close();
    },
    phone: async () => {
      const p = await open('#rooftop-unit', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await p.waitForTimeout(300); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no sideways scrolling'); ok(await p.locator('#rtu-dialog').evaluate(d => d.scrollWidth <= d.clientWidth + 1), 'the large view fits a phone');
      // a tap 10 pixels beside a small sensor finds it, and a tap on a part always finds that part
      const taps = await p.evaluate(async () => { const all = [...document.querySelectorAll('#rtu-spots .scene-spot')].filter(s => !s.hidden), title = () => document.getElementById('rtu-part-title').textContent, wrong = []; let beside = 0;
        const tap = (x, y) => document.elementFromPoint(x, y)?.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: x, clientY: y })), rect = s => { document.querySelector('#rtu-dialog .scene-stage').scrollIntoView({ block: 'start' }); return s.getBoundingClientRect(); };
        for (const s of all) { let b = rect(s); const x = b.left + b.width / 2, y = b.top + b.height / 2; if (document.elementFromPoint(x, y) === s && b.width * b.height < 2400) { tap(x, y); if (title() !== s.title) wrong.push(s.dataset.topic); }
          if (b.width < 18 && b.height < 18) { b = rect(s); const side = b.left + b.width / 2 + b.width / 2 + 5, high = b.top + b.height / 2, hit = document.elementFromPoint(side, high), h = hit?.getBoundingClientRect(); if (hit?.matches('.scene-spot') && h.width * h.height < 2400) continue; tap(side, high); if (title() === s.title) beside++; } }
        return { wrong, beside }; }); ok(!taps.wrong.length && taps.beside > 1, 'a finger finds the small parts', taps);
      const small = await p.locator('#rtu-dialog button:visible,#rtu-dialog select:visible,#rtu-dialog input:visible').evaluateAll(b => b.filter(x => !x.classList.contains('scene-spot')).map(x => [x.id || x.textContent, x.getBoundingClientRect().height]).filter(x => x[1] < 36)); ok(!small.length, 'buttons are large enough to tap', small); await p.context().close();
    },
  };
  if (process.env.CONTROLS_EXCHANGE_AXE) parts.accessibility = async () => {
    for (const dark of [false, true]) { const p = await open('#library/' + AIR, still); if (dark) { await p.evaluate(() => localStorage.setItem('controls-exchange-theme-v1', 'dark')); await p.reload(); await p.waitForTimeout(500); } await p.evaluate(fs.readFileSync(process.env.CONTROLS_EXCHANGE_AXE, 'utf8'));
      for (const where of ['#rtu-card', '#rtu-dialog']) { if (where === '#rtu-dialog') { await p.click('#rtu-open'); await p.waitForTimeout(300); } const found = await p.evaluate(w => axe.run(w).then(r => r.violations.map(v => v.id + ': ' + v.nodes.map(n => n.target.join(' ')).slice(0, 3).join(', '))), where); ok(!found.length, (dark ? 'dark ' : 'light ') + where, found); } await p.context().close(); }
  };
  const names = Object.keys(parts); await Promise.all([0, 1].map(async lane => { for (let i = lane; i < names.length; i += 2) await run(names[i], parts[names[i]]); }));   // two pages at a time
  ok(!problems.length, 'no script errors', problems.slice(0, 5)); await browser.close(); server.close(); console.log('rooftop unit: ' + passed + ' passed, ' + failed.length + ' failed'); failed.forEach(f => console.log('  FAILED ' + f)); process.exit(failed.length ? 1 : 0);
})();
