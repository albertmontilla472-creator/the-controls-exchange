// The visit counter (edition 6.58): every page reports one visit, with nothing but the page name, the language and the website before. No message leaves this machine.
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), { pathToFileURL } = require('url');
const ROOT = path.join(__dirname, '../..'), HOST = 'https://albertmontilla472-creator.github.io', BASE = HOST + '/the-controls-exchange/', TO = 'https://gateway.umami.is/api/send';
let passed = 0, failed = 0; const check = (name, ok, more) => { if (ok) passed++; else { failed++; console.log('FAIL ' + name, more === undefined ? '' : JSON.stringify(more).slice(0, 400)); } };
const TYPES = { '.html': 'text/html', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg' };
(async () => {
  const b = await chromium.launch(), without = ['404.html', 'privacy.html', 'terms.html', 'bacnet-point-checkout.html', 'lon-ft10-field-checklist.html', 'programming-practice-workbook.html', 'signal-path-worksheet.html'];
  const open = async (options = {}, setup) => {   // the public address, answered from the files of the repository
    const c = await b.newContext({ viewport: { width: 1280, height: 850 }, ...options }), sent = [], other = [], errors = []; if (setup) await c.addInitScript(setup);
    await c.route('**/*', async route => { const r = route.request(), u = new URL(r.url());
      if (r.url() === TO) { if (r.method() === 'POST') sent.push({ body: JSON.parse(r.postData()), headers: await r.allHeaders() }); return route.fulfill({ status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, body: '{}' }); }
      if (u.origin !== HOST) { other.push(r.url()); return route.abort(); }
      const file = path.join(ROOT, decodeURIComponent(u.pathname.replace('/the-controls-exchange/', '')) || 'index.html'); return fs.existsSync(file) ? route.fulfill({ body: fs.readFileSync(file), contentType: TYPES[path.extname(file)] || 'text/plain' }) : route.fulfill({ status: 404 }); });
    const p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text())); return { c, p, sent, other, errors }; };
  const wait = async (s, n, ms = 6000) => { for (let t = 0; s.sent.length < n && t < ms; t += 50) await s.p.waitForTimeout(50); };
  // every page, four at a time
  const files = fs.readdirSync(ROOT).filter(f => f.endsWith('.html')), queue = [...files];
  await Promise.all([1, 2, 3, 4].map(async () => { for (let f; (f = queue.shift());) {
    const s = await open(); await s.p.goto(BASE + f, { waitUntil: 'load' }); await wait(s, 1, without.includes(f) ? 2200 : 8000); await s.p.waitForTimeout(300);
    check(f + (without.includes(f) ? ' does not count' : ' counts one visit'), s.sent.length === (without.includes(f) ? 0 : 1), s.sent.length); check(f + ' talks to nobody else and has no errors', !s.other.length && !s.errors.length, [s.other, s.errors]);
    if (s.sent[0]) { const { type, payload } = s.sent[0].body; check(f + ' sends its name and nothing more', type === 'event' && payload.url === (f === 'index.html' ? '/' : '/' + f) && Object.keys(payload).sort().join() === 'hostname,language,referrer,url,website' && payload.referrer === '' && payload.website === '1a31091c-970e-4bfc-b4d0-a134aefefabc', payload);
      check(f + ' sends no cookie and keeps nothing', !s.sent[0].headers.cookie && await s.p.evaluate(() => document.cookie + Object.keys(localStorage).filter(k => /umami|visit/i.test(k))) === ''); }
    await s.c.close(); } }));
  // the main page: folders and trainers count, quick steps and typed words do not
  let s = await open(); await s.p.goto(BASE + '#library/home', { referer: 'https://www.linkedin.com/feed/?secret=1' }); await wait(s, 1);
  check('only the website before is sent, without the page', s.sent[0]?.body.payload.referrer === 'https://www.linkedin.com/', s.sent[0]);
  await s.p.evaluate(() => { location.hash = 'library/track-carrier'; }); await s.p.waitForTimeout(300); await s.p.evaluate(() => { location.hash = 'library/track-niagara'; }); await wait(s, 2);
  check('a folder counts, one that was only passed does not', s.sent.length === 2 && s.sent[1].body.payload.url === '/folder/track-niagara' && s.sent[1].body.payload.referrer === '', s.sent.map(x => x.body.payload.url));
  await s.p.fill('#quick-search', 'my secret building 42'); await s.p.keyboard.press('Enter'); await s.p.waitForTimeout(1900); check('typed words are not sent, only the page that they open', /secret/.test(decodeURIComponent(s.p.url())) && s.sent.length === 3 && s.sent[2].body.payload.url === '/bas-words.html' && !/secret/i.test(JSON.stringify(s.sent)), s.sent.map(x => x.body.payload)); await s.c.close();
  s = await open(); await s.p.goto(BASE); await wait(s, 1); await s.p.evaluate(() => { location.hash = 'air-handler/belt'; }); await wait(s, 2); check('a trainer counts under its name', s.sent[1]?.body.payload.url === '/air-handler', s.sent.map(x => x.body.payload.url)); await s.c.close();
  s = await open(); await s.p.goto(BASE + 'bas-words.html#name=Secret-AHU-1'); await wait(s, 1); check('a point name in the address is not sent', s.sent.length === 1 && s.sent[0].body.payload.url === '/bas-words.html', s.sent[0]); await s.c.close();
  s = await open(); await s.p.goto(BASE + '#Secret-Words-Here/x'); await wait(s, 1); check('an unknown address is not sent, only the folder that opens', /^\/(folder\/[a-z-]+)?$/.test(s.sent[0]?.body.payload.url) && !/secret/i.test(JSON.stringify(s.sent)), s.sent[0]); await s.c.close();
  // the ways to stay out
  for (const [name, setup] of [['Do Not Track', () => Object.defineProperty(navigator, 'doNotTrack', { value: '1' })], ['Global Privacy Control', () => Object.defineProperty(navigator, 'globalPrivacyControl', { value: true })], ['the switch of Umami', () => localStorage.setItem('umami.disabled', '1')]]) { s = await open({}, setup); await s.p.goto(BASE); await s.p.waitForTimeout(2200); check(name + ' turns the count off', !s.sent.length); await s.c.close(); }
  const c = await b.newContext(), p = await c.newPage(), calls = []; p.on('request', r => /^https?:/.test(r.url()) && calls.push(r.url())); await p.goto(pathToFileURL(path.join(ROOT, 'index.html')).href); await p.waitForTimeout(2200); check('a local copy counts nothing', !calls.length, calls); await c.close();
  // a blocked or broken counter does not disturb the page
  s = await open(); await s.c.route(TO, r => r.abort()); await s.p.goto(BASE); await s.p.waitForTimeout(2200); check('the page works when the counter is blocked', await s.p.isVisible('#quick-search') && !s.errors.filter(x => !/Failed to load resource/.test(x)).length, s.errors); await s.c.close();
  const words = fs.readFileSync(path.join(ROOT, 'privacy.html'), 'utf8'); check('the Privacy page tells about the count', /How we count visits/.test(words) && /Umami/.test(words) && !/not added [^.]*analytics/.test(words));
  await b.close(); console.log('visits: ' + passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
