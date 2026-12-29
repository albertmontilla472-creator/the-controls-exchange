// Albert's own page with the visit numbers (visits.html, edition 6.59). GoatCounter is played by this file with invented numbers. Nothing leaves this machine.
//   node test-visits-page.js            the checks
//   node test-visits-page.js <folder>   pictures as well
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const ROOT = path.join(__dirname, '../..'), HOST = 'https://albertmontilla472-creator.github.io', PAGE = HOST + '/the-controls-exchange/visits.html', API = 'https://controls-exchange.goatcounter.com/api/v0/', KEY = 'test-key-1234', OUT = process.argv[2];
let passed = 0, failed = 0; const check = (name, ok, more) => { if (ok) passed++; else { failed++; console.log('FAIL ' + name, more === undefined ? '' : JSON.stringify(more).slice(0, 400)); } };
const TYPES = { '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' }, ZONE = 'America/New_York', FIRST = '2026-12-28';
const day = (d, n = 0) => new Date(Date.UTC(...d.split('-').map((v, i) => v - (i === 1 ? 1 : 0))) + n * 864e5).toISOString().slice(0, 10);
const local = t => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: ZONE, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit' }).formatToParts(t).map(x => [x.type, x.value])); return [p.year + '-' + p.month + '-' + p.day, +p.hour]; };
const NOON = new Date('2027-05-12T18:20:00Z');   // 2:20 in the afternoon, 135 days after the start
const visits = d => d < FIRST || d > '2027-05-12' ? 0 : 6 + (Date.parse(d) / 864e5 * 7) % 23 + Math.floor((Date.parse(d) - Date.parse(FIRST)) / 864e5 / 6);
const stat = d => { const n = Math.floor(visits(d)), hourly = Array(24).fill(0), last = d === '2027-05-12' ? 15 : 24; for (let i = 0; i < n; i++) hourly[(7 + i * 5 % 13) % last]++; return { day: d, hourly, daily: n }; };
const answer = (url, mode) => { const q = url.searchParams, a = local(new Date(q.get('start')))[0], b = local(new Date(q.get('end')))[0], what = url.pathname.replace('/api/v0/', ''), names = (q.get('include_paths') || '').split(',');
  if (mode === 'empty') return what === 'stats/total' ? { total: 0, stats: [{ day: a, hourly: Array(24).fill(0), daily: 0 }] } : what === 'stats/hits' ? { hits: [], total: 0 } : { stats: [] };
  if (what === 'stats/total') { const stats = [stat(day(a, -1))]; for (let d = a; d <= b; d = day(d, 1)) stats.push(stat(d)); return { total: 0, stats }; }
  if (what === 'stats/hits' && names[0].startsWith('now-')) return { hits: names.map((path, i) => ({ path, event: true, count: [2, 3, 5, 4, 6, 8, 7, 9, 8, 10, 11, 12, 6][i] })), total: 19 };
  if (what === 'stats/hits') return { hits: [['/', 'Home', 211], ['/folder/track-niagara', 'Niagara', 96], ['/folder/general-bas-3d', '', 74], ['/air-handler', '', 61], ['/wiring-diagrams.html', 'Wiring diagrams for building automation', 40], ['/folder/x', '<img src=x onerror=alert(1)>', 12], ['now-3', '', 9]].map(([path, title, count]) => ({ path, title, count, event: path[0] !== '/' })), total: 494 };
  if (what === 'stats/toprefs') return { stats: [['', 120], ['www.linkedin.com', 88], ['https://www.google.com/', 41]].map(([name, count]) => ({ name, count })) };
  if (what === 'stats/locations') return { stats: [['United States', 160], ['Canada', 31], ['', 4], ['Spain', 0]].map(([name, count]) => ({ name, count })) };
  return { stats: [['Windows', 130], ['iOS', 78], ['Android', 41]].map(([name, count]) => ({ name, count })) }; };
(async () => {
  const b = await chromium.launch();
  const open = async (o = {}, mode = '', setup) => { const c = await b.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: ZONE, locale: 'en-US', ...o }), asked = [], other = [], errors = [], state = { mode };
    if (setup) await c.addInitScript(setup, KEY);
    await c.route('**/*', async route => { const r = route.request(), u = new URL(r.url()), cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': 'Authorization, Content-Type' };
      if (r.url().startsWith(API)) { if (r.method() === 'OPTIONS') return route.fulfill({ status: 200, headers: cors }); const key = r.headers().authorization; asked.push({ url: u, key, at: Date.now() });
        if (state.mode === 'down') return route.abort(); if (state.mode === 'slow down') { state.mode = ''; return route.fulfill({ status: 429, headers: cors, body: '{}' }); }
        return key === 'Bearer ' + KEY ? route.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: JSON.stringify(answer(u, state.mode)) }) : route.fulfill({ status: 401, headers: cors, body: '{"error":"no"}' }); }
      if (u.origin !== HOST) { other.push(r.url()); return route.abort(); }
      const file = path.join(ROOT, u.pathname.replace('/the-controls-exchange/', '')); return fs.existsSync(file) ? route.fulfill({ body: fs.readFileSync(file), contentType: TYPES[path.extname(file)] || 'text/plain' }) : route.fulfill({ status: 404, body: '' }); });
    const p = await c.newPage(); await p.clock.install({ time: NOON }); p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && !/401|429|ERR_FAILED/.test(m.text()) && errors.push(m.text())); await p.goto(PAGE); return { c, p, asked, other, errors, state }; };
  const text = (s, id) => s.p.textContent('#' + id), saved = key => localStorage.setItem('controls-exchange-visits-key', key), ready = s => s.p.waitForFunction(() => document.querySelectorAll('#systems li').length > 0, null, { timeout: 15000 });
  const run = async s => { for (let i = 0; i < 60 && !await s.p.evaluate(() => document.querySelectorAll('#systems li').length > 0 && !document.getElementById('board').hasAttribute('aria-busy')); i++) { await s.p.clock.runFor(400); await s.p.waitForTimeout(25); } };
  // without the key the page is empty
  let s = await open(OUT ? { deviceScaleFactor: 2 } : {}); check('without a key only the question for the key shows', await s.p.isVisible('#door') && !await s.p.isVisible('#board') && !s.asked.length); if (OUT) await s.p.screenshot({ path: OUT + '/door.png' });
  await s.p.fill('#key', 'wrong'); await s.p.click('#open'); for (let i = 0; i < 20 && !/not accept/.test(await text(s, 'door-error')); i++) { await s.p.clock.runFor(400); await s.p.waitForTimeout(25); }
  check('a wrong key is refused in plain words and not kept', /did not accept/.test(await text(s, 'door-error')) && await s.p.evaluate(() => localStorage.length) === 0, await text(s, 'door-error'));
  await s.p.fill('#key', ' ' + KEY + ' '); await s.p.keyboard.press('Enter'); await run(s); check('the right key opens the numbers and is kept', await s.p.isVisible('#board') && !await s.p.isVisible('#door') && await s.p.evaluate(() => localStorage.getItem('controls-exchange-visits-key')) === KEY);
  check('the field forgets the key', await s.p.inputValue('#key') === '');
  // the numbers
  const T = d => Math.floor(visits(day('2027-05-12', -d))), sum = (a, n) => Array.from({ length: n }, (_, i) => T(a + i)).reduce((x, y) => x + y, 0), num = async id => +(await text(s, id)).replace(/,/g, '');
  check('today and yesterday', await num('today') === T(0) && await num('yesterday') === T(1), [await num('today'), T(0)]); check('seven and thirty days', await num('week') === sum(0, 7) && await num('month') === sum(0, 30), [await num('week'), sum(0, 7)]); check('all visits since the start', await num('all') === sum(0, 136), [await num('all'), sum(0, 136)]);
  check('people on the site now: the larger of the last two counts', /On the site now\s*12$/.test(await s.p.innerText('#now')), await s.p.innerText('#now')); check('the screen draws the last hour and ends with the number shown', await s.p.evaluate(() => { const y = document.querySelector('#hour .edge').getAttribute('d').slice(1).split('L').map(q => +q.split(' ')[1]); return y.length === 13 && y.at(-1) === Math.min(...y) && y.every(v => v >= 4 && v <= 42); }), await s.p.getAttribute('#hour .edge', 'd'));
  const slot = Math.floor(NOON / 300000) % 144, nowAsk = s.asked.find(a => (a.url.searchParams.get('include_paths') || '').startsWith('now-')).url.searchParams.get('include_paths'); check('it asks for the right five minutes', nowAsk.split(',').length === 13 && [0, 1].includes(+nowAsk.split('-').at(-1) - slot), [nowAsk, slot]);
  check('the start day is asked in local time', s.asked.some(a => a.url.searchParams.get('start') === '2026-12-28T05:00:00.000Z'), s.asked.map(a => a.url.searchParams.get('start')));
  // the chart
  const bars = () => s.p.evaluate(() => document.querySelectorAll('#chart .bar').length), rows = () => s.p.evaluate(() => [...document.querySelectorAll('#table-body tr')].map(r => r.textContent));
  check('thirty days, thirty bars', await bars() === 30 && (await rows()).length === 30, await bars()); check('the line under the title tells the sum', await text(s, 'readout') === sum(0, 30).toLocaleString('en-US') + ' visits in 30 days', await text(s, 'readout'));
  const box = await s.p.locator('#chart').boundingBox(); await s.p.mouse.move(box.x + box.width - 8, box.y + 90); check('pointing at a bar tells its day', await text(s, 'readout') === 'Wednesday, May 12: ' + T(0) + ' visits so far', await text(s, 'readout')); await s.p.mouse.move(5, 5);
  await s.p.focus('#chart'); await s.p.keyboard.press('ArrowLeft'); await s.p.keyboard.press('ArrowLeft'); check('the arrow keys read the bars', (await text(s, 'readout')).startsWith('Tuesday, May 11: ' + T(1)), await text(s, 'readout'));
  if (OUT) { await s.p.mouse.move(5, 5); await s.p.evaluate(() => document.activeElement.blur()); await s.p.screenshot({ path: OUT + '/desktop.png', fullPage: true }); }
  for (const [name, n, total] of [['Today', 24, T(0)], ['6 months', 26, sum(0, 136)], ['1 year', 12, sum(0, 136)]]) { await s.p.click(`#ranges button:text-is("${name}")`); const r = await rows(), got = r.map(x => +x.match(/\d+$/)[0]).reduce((a, c) => a + c, 0); check(name + ' has its bars and the right sum', (name === 'Today' ? r.length === 15 : r.length === n) && (await text(s, 'readout')).startsWith(total.toLocaleString('en-US') + ' visits') , [r.length, got, total, await text(s, 'readout')]); check(name + ' is marked', await s.p.getAttribute(`#ranges button:text-is("${name}")`, 'aria-pressed') === 'true'); }
  // the lists
  const items = id => s.p.evaluate(i => [...document.querySelectorAll('#' + i + ' li')].map(l => l.querySelector('span')?.textContent), id);
  check('pages have names, the markers of the counter are left out', (await items('pages')).join('|') === 'Home|Niagara|3D|Air handler|Wiring diagrams for building automation|<img src=x onerror=alert(1)>', await items('pages')); check('a name from outside is text, never code', await s.p.evaluate(() => document.querySelectorAll('#board img').length) === 0);
  check('websites are short', (await items('refs')).join('|') === 'Typed the address, a saved link or an app|linkedin.com|google.com', await items('refs')); check('countries without a visit are left out', (await items('lands')).join('|') === 'United States|Canada|Not known', await items('lands'));
  // fresh numbers, a slow answer, no answer
  const before = s.asked.length; for (let i = 0; i < 70; i++) { await s.p.clock.runFor(400); if (i % 5 === 0) await s.p.waitForTimeout(15); } check('it asks again by itself', s.asked.length > before, [before, s.asked.length]);
  s.state.mode = 'slow down'; for (let i = 0; i < 70; i++) { await s.p.clock.runFor(400); if (i % 5 === 0) await s.p.waitForTimeout(15); } check('a request to slow down is followed', !/did not answer/.test(await text(s, 'status')), await text(s, 'status'));
  s.state.mode = 'down'; for (let i = 0; i < 70; i++) { await s.p.clock.runFor(400); if (i % 5 === 0) await s.p.waitForTimeout(15); } check('without an answer the last numbers stay, and the page says so', /last ones that arrived/.test(await text(s, 'status')) && await s.p.isVisible('#board') && await num('yesterday') === T(1), await text(s, 'status'));
  await s.p.check('#out'); check('this browser can stay out of the count', await s.p.evaluate(() => localStorage.getItem('umami.disabled')) === '1'); await s.p.uncheck('#out'); check('and count again', await s.p.evaluate(() => localStorage.getItem('umami.disabled')) === null);
  await s.p.click('#forget'); check('the key can be removed', await s.p.isVisible('#door') && await s.p.evaluate(() => localStorage.getItem('controls-exchange-visits-key')) === null);
  check('the key went to GoatCounter only, and only as a header', s.asked.every(a => !a.url.href.includes(KEY)) && !s.other.length, s.other); check('no errors', !s.errors.length, s.errors); await s.c.close();
  // the first day, before any visit
  s = await open({}, 'empty', saved); await run(s); check('a start without visits reads well', await text(s, 'today') === '0' && /On the site now\s*0$/.test(await s.p.innerText('#now')) && /^Nothing opened/.test(await text(s, 'pages')), await text(s, 'pages')); if (OUT) await s.p.screenshot({ path: OUT + '/empty.png', fullPage: true }); await s.c.close();
  // phone, small phone, tablet, dark
  for (const [name, o, dark] of [['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }], ['small phone, dark', { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true }, true], ['tablet', { viewport: { width: 820, height: 1100 } }], ['desktop, dark', {}, true]]) {
    s = await open(o, '', saved); if (dark) { await s.p.evaluate(() => localStorage.setItem('controls-exchange-theme-v1', 'dark')); await s.p.reload(); } await run(s);
    check(name + ': nothing is wider than the screen', await s.p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), await s.p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]));
    check(name + ': buttons are large enough', await s.p.evaluate(() => [...document.querySelectorAll('#board button')].every(x => { const r = x.getBoundingClientRect(); return r.height >= (innerWidth < 701 ? 36 : 24) && r.width >= 24; }))); check(name + ': no errors', !s.errors.length && !s.other.length, [s.errors, s.other]);
    check(name + ': the number stays on the screen', await s.p.evaluate(() => { const a = document.getElementById('now').getBoundingClientRect(), b = document.querySelector('.screen').getBoundingClientRect(); return a.left >= b.left && a.right <= b.right + 1 && a.bottom <= b.bottom; }));
    if (OUT) await s.p.screenshot({ path: OUT + '/' + name.replace(/\W+/g, '-') + '.png', fullPage: true }); await s.c.close(); }
  // nobody finds it by accident
  const all = fs.readdirSync(ROOT).filter(f => /\.(html|xml|txt)$/.test(f) && f !== 'visits.html'), links = all.filter(f => fs.readFileSync(path.join(ROOT, f), 'utf8').includes('visits.html')); check('no page, search or sitemap leads to it', !links.length, links);
  const html = fs.readFileSync(path.join(ROOT, 'visits.html'), 'utf8'); check('search engines are asked to leave it out', /noindex,nofollow/.test(html)); check('it can talk to the numbers and to nothing else', /connect-src https:\/\/controls-exchange\.goatcounter\.com\/api\/v0\/;/.test(html));
  await b.close(); console.log('visits page: ' + passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
