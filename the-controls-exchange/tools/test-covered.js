// Nothing may lie over a control of a 3D trainer (edition 6.57). In the VAV trainer the click area of the window covered the Room load slider.
// Points all over every button, slider and list are tried with the covers on and off, at six window sizes. Every part keeps a free place in its picture,
// and the window fits the screen (on tablets it was too tall, and its close button stood outside).
// node the-controls-exchange/tools/test-covered.js     Needs Playwright, like smoke-test.js. CX_ROOT tests another copy of the site. Takes about 40 seconds.
const http = require('http'), fs = require('fs'), path = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const ROOT = path.resolve(process.env.CX_ROOT || path.join(__dirname, '../..')), TYPES = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1) || 'index.html'); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
const SCENES = { 'air-handler': 'ahu', 'rooftop-unit': 'rtu', 'vav-box': 'vav', 'fan-coil': 'fcu', 'energy-recovery': 'erv', 'chilled-water-plant': 'plant', 'pump-and-drive': 'pump', 'hot-water-plant': 'hot', 'mstp-bus': 'bus', 'control-loop': 'loop', 'inputs-and-outputs': 'io', 'building-network': 'net', 'control-panel': 'panel' };
const FOLDERS = { ahu: 'general-bas-sequences', rtu: 'general-bas-sequences-air-handlers', vav: 'general-bas-sequences-zones-and-vav-boxes', fcu: 'general-bas-sequences-zones-and-vav-boxes', erv: 'general-bas-sequences-air-handlers', plant: 'general-bas-sequences-chilled-water-plants', pump: 'general-bas-sequences-chilled-water-plants', hot: 'general-bas-sequences-hot-water-plants', bus: 'protocol-bacnet-mstp', loop: 'general-bas-sequences-resets-and-control-loops', io: 'general-bas-wiring', net: 'general-bas-networks' };
const look = selector => {
  const root = document.querySelector(selector), found = [], seen = n => { const b = n.getBoundingClientRect(); return b.width > 1 && b.height > 1 && n.checkVisibility() && getComputedStyle(n).visibility !== 'hidden'; }; if (!root) return { controls: 0, found: [selector + ' is missing'] };
  // the parts of the control panel lie close together in its picture; they are tested in test-parts.js
  const controls = [...root.querySelectorAll('button,input,select,a[href]')].filter(n => !n.matches('.scene-spot,.home-panel-part') && !n.closest('[aria-hidden=true]') && seen(n));
  for (const n of controls) {
    let best = null; for (const block of ['center', 'end', 'start']) {   // what the title bar hides in one place is free in another
      n.scrollIntoView({ block }); const b = n.getBoundingClientRect(), over = new Set(); let miss = 0, tried = 0;
      for (const fx of [.05, .2, .35, .5, .65, .8, .95]) for (const fy of [.15, .5, .85]) { const x = b.left + b.width * fx, y = b.top + b.height * fy; if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue; tried++; const hit = document.elementFromPoint(x, y); if (!hit || hit === n || n.contains(hit) || hit.contains(n) || (n.labels && [...n.labels].some(l => l.contains(hit)))) continue; miss++; over.add(hit.dataset?.topic || hit.id || hit.className || hit.tagName); }
      if (tried && (!best || tried - miss > best.tried - best.miss)) best = { tried, miss, over: [...over] }; if (tried === 21 && !miss) break;
    }
    const name = n.id || n.textContent.trim().slice(0, 30) || n.className; if (!best) found.push(name + ' is out of reach'); else if (best.miss > 3) found.push(name + ' under ' + best.over.join(', '));
  }
  if (root.open) { const b = root.getBoundingClientRect(); if (Math.min(b.left, b.top, innerWidth - b.right, innerHeight - b.bottom) < 0) found.push('the window is larger than the screen'); }
  const stage = root.querySelector('.scene-stage'); if (stage) {
    stage.scrollIntoView({ block: 'nearest' }); const free = {};
    for (const spot of root.querySelectorAll('.scene-spot')) { if (!seen(spot)) continue; spot.scrollIntoView({ block: 'center' }); const s = stage.getBoundingClientRect(), b = spot.getBoundingClientRect(), key = spot.dataset.topic; if (b.left < s.left - 1 || b.top < s.top - 1 || b.right > s.right + 1 || b.bottom > s.bottom + 1) found.push('the area of ' + key + ' leaves the picture'); free[key] ||= 0; for (let i = 0; i < 100; i++) if (document.elementFromPoint(b.left + b.width * (i % 10 + .5) / 10, b.top + b.height * (Math.floor(i / 10) + .5) / 10) === spot) free[key]++; }
    for (const [key, n] of Object.entries(free)) if (!n) found.push(key + ' lies behind other parts');
  }
  return { controls: controls.length, found };
};
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + server.address().port + '/index.html', browser = await chromium.launch(), failed = []; let passed = 0;
  const still = page => page.waitForFunction(() => !document.getAnimations().some(a => a.playState === 'running' && a.effect?.target?.matches?.('dialog,.scene-stage,#home-panel-stage')));
  await Promise.all([[1587, 950], [1024, 768], [768, 1024], [1180, 820], [844, 390], [390, 844]].map(async ([width, height]) => {
    const touch = width < 1000 || width === 1180, page = await (await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch, reducedMotion: 'reduce' })).newPage(), at = ' at ' + width + 'x' + height; page.setDefaultTimeout(8000); await page.goto(base + '#library/home'); await page.waitForTimeout(300);
    const judge = async (selector, name, least) => { const r = await page.evaluate(look, selector); if (r.controls >= least && !r.found.length) passed++; else failed.push(name + at + ': ' + (r.found.slice(0, 4).join('; ') || 'only ' + r.controls + ' controls')); };
    for (const [link, id] of Object.entries(SCENES)) for (const covers of ['', ', covers changed']) {
      if (!covers) { await page.evaluate(h => { location.hash = h; }, link); await page.waitForSelector('#' + id + '-dialog[open]'); }
      else if (!await page.evaluate(id => { const b = document.querySelector('#' + id + '-dialog .scene-panels'); b?.click(); return !!b; }, id)) continue;
      await page.waitForTimeout(80); await still(page); await judge('#' + id + '-dialog', link + covers, 12);
    }
    for (const [id, folder] of Object.entries(FOLDERS)) { await page.evaluate(h => { location.hash = h; }, 'library/' + folder); await page.waitForSelector('#' + id + '-card', { state: 'visible' }); await page.waitForTimeout(60); await judge('#' + id + '-card', 'the small ' + id, 3); }
    await page.context().close();
  }));
  await browser.close(); server.close(); for (const f of failed) console.log('FAILED: ' + f); console.log(passed + ' passed, ' + failed.length + ' failed'); process.exit(failed.length ? 1 : 0);
})();
