#!/usr/bin/env node
// A phone held sideways: the whole picture of a 3D trainer stays in view, its controls and texts scroll next to it.
// Also: the window with the control panel, and nothing lies over the small panel on Home.
// Run: node the-controls-exchange/tools/test-sideways.js
const path = require('path'); const { chromium } = require('playwright');
const BASE = 'file://' + path.resolve(__dirname, '../..') + '/index.html';
const TRAINERS = { 'air-handler': 'belt', 'rooftop-unit': 'comp', 'vav-box': 0, 'fan-coil': 'cool', 'energy-recovery': 0, 'chilled-water-plant': 0, 'pump-and-drive': 0, 'hot-water-plant': 0, 'mstp-bus': 0, 'control-loop': 0, 'inputs-and-outputs': 0, 'building-network': 0 };
let passed = 0, failed = 0; const ok = (name, good, detail = '') => { if (good) passed++; else { failed++; console.log('FAIL', name, typeof detail === 'string' ? detail : JSON.stringify(detail)); } };
(async () => {
  const browser = await chromium.launch(), errors = [];
  for (const [w, h] of [[667, 375], [750, 331], [844, 390], [915, 412]]) {
    const context = await browser.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    for (const [name, part] of Object.entries(TRAINERS)) {
      const page = await context.newPage(), at = `${name} at ${w} x ${h}`; page.on('pageerror', e => errors.push(at + ': ' + e.message));
      await page.goto(BASE + '#' + name); await page.waitForSelector('.scene-dialog[open] .scene-stage'); await page.waitForTimeout(150);
      const look = () => page.evaluate(() => {
        const d = document.querySelector('.scene-dialog[open]'), box = n => { const r = n.getBoundingClientRect(); return { x: r.x, y: r.y, right: r.right, bottom: r.bottom, w: r.width, h: r.height }; };
        const parts = [...d.querySelectorAll('.scene-controls button,.scene-controls input,.scene-controls select,.scene-status,.panel-side')].filter(n => n.offsetParent && n.getBoundingClientRect().width).map(n => [n.id || n.className, box(n)]), walk = box(d.querySelector('.panel-walk'));
        return { dialog: box(d), stage: box(d.querySelector('.scene-stage')), bar: box(d.querySelector('.theme-dialog-title')), parts, title: box(d.querySelector('.panel-side h3')), walk, walkWords: d.querySelector('.panel-walk p').getClientRects().length, wide: [d.scrollWidth, d.clientWidth], top: d.scrollTop, ih: innerHeight, iw: innerWidth };
      });
      const a = await look();
      ok(at + ': the window fills the phone', a.dialog.w >= w - 1 && a.dialog.h >= h - 1 && a.dialog.x === 0, a.dialog);
      ok(at + ': the whole picture is in view', a.stage.y >= a.bar.bottom && a.stage.bottom <= a.ih, a.stage);
      ok(at + ': the picture is large', a.stage.w >= w * .5 || a.stage.h >= h - 80, a.stage);
      ok(at + ': controls and texts stand next to the picture', a.parts.length > 4 && a.parts.every(([, r]) => r.x >= a.stage.right - 1 && r.right <= a.iw + 1), a.parts.filter(([, r]) => r.x < a.stage.right - 1 || r.right > a.iw + 1));
      ok(at + ': the first control needs no scrolling', a.parts.some(([, r]) => r.y > a.bar.bottom && r.bottom < a.ih), a.parts[0]);
      ok(at + ': nothing is wider than the window', a.wide[0] <= a.wide[1], a.wide);
      await page.evaluate(() => { const d = document.querySelector('.scene-dialog[open]'); d.scrollTop = d.scrollHeight; }); const b = await look();
      ok(at + ': at the end of the texts the picture and the bar are still there', b.top > 200 && Math.abs(b.stage.y - a.stage.y) < 2 && Math.abs(b.bar.y) < 1, [b.top, b.stage.y, a.stage.y]);
      // a part from the list, then one with its own address
      await page.locator('.scene-dialog[open] .panel-index button[data-topic]').nth(3).tap(); await page.waitForTimeout(120); const c = await look();
      ok(at + ': the text of a part starts under its bar', c.title.y >= c.walk.bottom - 1 && c.title.y < c.walk.bottom + 40 && c.title.bottom < c.ih, [c.walk, c.title]);
      ok(at + ': the bar of the parts has one line', c.walk.h <= 56 && c.walk.right <= c.iw, c.walk);
      if (part) { await page.goto('about:blank'); await page.goto(BASE + '#' + name + '/' + part); await page.waitForSelector('.scene-dialog[open] .scene-spot.is-shown', { state: 'attached' }); await page.waitForTimeout(200); const d = await look(); ok(at + ': the address of a part shows its text', d.title.y >= d.walk.bottom - 1 && d.title.bottom < d.ih, d.title); }
      await page.locator('.scene-dialog[open] .theme-dialog-title button').tap(); ok(at + ': it closes', await page.locator('.scene-dialog[open]').count() === 0); await page.close();
    }
    const page = await context.newPage(), at = `Home at ${w} x ${h}`; page.on('pageerror', e => errors.push(at + ': ' + e.message)); await page.goto(BASE); await page.waitForSelector('#home-panel-bar:not([hidden])', { state: 'attached' });
    ok(at + ': no words over the small panel', await page.evaluate(() => { const r = document.querySelector('#home-panel-enlarge .panel-words').getBoundingClientRect(); return !document.querySelector('.home-panel.is-small') || r.width <= 1; }));
    await page.locator('#home-panel-enlarge').tap(); await page.waitForSelector('#panel-dialog[open]'); await page.waitForTimeout(200);
    const p = await page.evaluate(() => { const box = n => { const r = n.getBoundingClientRect(); return [r.x, r.y, r.right, r.bottom].map(Math.round); }, d = document.querySelector('#panel-dialog'); const before = [box(d.querySelector('.home-panel')), box(d.querySelector('.panel-side'))]; d.scrollTop = 200; return { before, after: box(d.querySelector('.home-panel')), link: d.querySelector('#home-panel-enlarge').getBoundingClientRect().width, wide: [d.scrollWidth, d.clientWidth], ih: innerHeight }; });
    ok(at + ': the whole panel is in view', p.before[0][3] <= p.ih && p.after[1] === p.before[0][1], p); ok(at + ': its texts stand next to it', p.before[1][0] >= p.before[0][2] - 1 && p.wide[0] <= p.wide[1], p); ok(at + ': no link to open what is open', p.link === 0, p.link);
    await context.close();
  }
  // Home on phones held sideways: no number lies over the name of a tile
  for (const [w, h] of [[667, 375], [844, 390], [915, 412], [932, 430], [956, 440], [1000, 460]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true }); await page.goto(BASE); await page.waitForTimeout(300);
    const over = await page.evaluate(() => { const out = []; for (const tile of document.querySelectorAll('.home-system-map button,.home-system-map a')) { if (!tile.offsetParent) continue; const r = [], walk = document.createTreeWalker(tile, 4); let n; while ((n = walk.nextNode())) { if (!n.data.trim()) continue; const g = document.createRange(); g.selectNodeContents(n); for (const q of g.getClientRects()) if (q.width > 2) r.push([q, n.data.trim()]); } for (const [i, [a, x]] of r.entries()) for (const [c, y] of r.slice(i + 1)) if (x !== y && Math.min(a.right, c.right) - Math.max(a.left, c.left) > 1 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 3) out.push(x + ' / ' + y); } return out; });
    ok(`Home at ${w} x ${h}: no number over a name`, !over.length, over.slice(0, 5)); await page.close();
  }
  // upright and on a computer everything stays as it was
  for (const [w, h, phone] of [[390, 844, true], [1280, 800, false]]) { const page = await browser.newPage({ viewport: { width: w, height: h }, isMobile: phone, hasTouch: phone }); await page.goto(BASE + '#air-handler'); await page.waitForSelector('.scene-dialog[open]'); const d = await page.evaluate(() => { const r = document.querySelector('.scene-dialog[open]').getBoundingClientRect(); return [r.x, r.width]; }); ok(`${w} x ${h} keeps its own layout`, d[0] > 4 && d[1] < w, d); await page.close(); }
  ok('no errors in the pages', !errors.length, errors); await browser.close(); console.log(`sideways: ${passed} passed, ${failed} failed`); process.exit(failed ? 1 : 0);
})().catch(e => { console.log('FAIL test ran', e.message); process.exit(1); });
