// Tests the control panel, the simulator buttons and the click motion on Home (edition 6.0). Takes about 40 seconds.
// node the-controls-exchange/tools/test-home.js     Needs Playwright, like smoke-test.js.
const http = require('http'), fs = require('fs'), path = require('path');
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const ROOT = path.resolve(__dirname, '../..'), TYPES = { '.html': 'text/html; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp' };
const server = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).slice(1) || 'index.html'); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
let passed = 0; const failed = [], ok = (condition, name, info) => { if (condition) passed++; else { failed.push(name + (info === undefined ? '' : ' (' + JSON.stringify(info) + ')')); } };
(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + server.address().port + '/', browser = await chromium.launch(), problems = [];
  const open = async ({ first = false, dark = false, ...options } = {}, hash = '') => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options }), page = await context.newPage(); page.setDefaultTimeout(8000);
    page.on('pageerror', e => problems.push(e.message)); page.on('console', m => { if (m.type() === 'error') problems.push(m.text()); });
    if (dark) await page.addInitScript(() => localStorage.setItem('controls-exchange-theme-v1', 'dark'));
    await page.goto(base + 'index.html' + hash); if (!first) await page.reload(); await page.waitForTimeout(250); return page;
  };
  const status = page => page.textContent('#home-panel-status'), part = (page, name) => page.locator('.home-panel-part[aria-label^="' + name + '"]');
  const says = async (page, wanted, ms = 14000) => { try { await page.waitForFunction(([source]) => new RegExp(source).test(document.getElementById('home-panel-status').textContent), [wanted.source], { timeout: ms, polling: 40 }); return true; } catch (e) { return false; } };
  const run = async (name, work) => { try { await work(); } catch (e) { failed.push(name + ': ' + e.message.split('\n')[0]); } };
  await Promise.all([
    run('network', async () => { // token order, a read, a pulled connector, the retry, Poll For Master
      const p = await open(); ok(await says(p, /Token: MAC 0 → MAC 4/), 'token 0 to 4'); ok(await says(p, /Token: MAC 4 → MAC 9/), 'token 4 to 9'); ok(await says(p, /Token: MAC 9 → MAC 12/), 'token 9 to 12'); ok(await says(p, /Token: MAC 12 → MAC 0/), 'token 12 to 0');
      ok(await says(p, /MAC 0 asks MAC \d+: /), 'the supervisor reads'); ok(await says(p, /MAC \d+ answers: /), 'the controller answers');
      await part(p, 'Unplug CX-T35').click(); await p.mouse.move(5, 5); ok(await part(p, 'Unplug CX-T35').getAttribute('aria-pressed') === 'true', 'the T35 is unplugged'); ok(await p.locator('.home-panel-changed.is-on').count() === 1, 'the picture shows the pulled connector');
      ok(await says(p, /MAC 9 does not answer. One retry/), 'one retry'); ok(await says(p, /MAC 9 \(CX-T35\) is off the bus/), 'the T35 drops out'); ok(await says(p, /Token: MAC 4 → MAC 12/), 'the ring closes without the T35');
      await part(p, 'Unplug CX-T35').click(); await p.mouse.move(5, 5); ok(await says(p, /polls for MAC 9/), 'polls for the T35'); ok(await says(p, /MAC 9 \(CX-T35\) answers and joins/), 'the T35 joins again'); ok(await says(p, /Token: MAC 9 → MAC 12/), 'the T35 passes the token');
    }),
    run('power', async () => { // breakers, lost token, new token, everything off
      const p = await open(); await says(p, /Token/); await part(p, 'CB1').click(); await p.mouse.move(5, 5); ok(await part(p, 'CB1').getAttribute('aria-checked') === 'false', 'CB1 is off');
      ok(await says(p, /Token: MAC 4 → MAC (9|12)|Token: MAC 12 → MAC 4/, 20000), 'the field controllers go on without the supervisor');
      await part(p, 'CB2').click(); await p.mouse.move(5, 5); ok(await says(p, /Power is off/), 'power is off'); ok(await p.locator('.home-panel-light.is-on').count() === 0, 'no light without power'); ok(await p.locator('.home-panel-live>g').filter({ hasText: 'SET' }).getAttribute('opacity').catch(() => '0') === '0', 'the screen is dark');
      await part(p, 'CB1').click(); await p.mouse.move(5, 5); ok(await says(p, /MAC 0 makes a new token/), 'the supervisor makes a new token'); ok(await says(p, /MAC 0 is alone on the bus/), 'it is alone');
      await part(p, 'CB2').click(); await p.mouse.move(5, 5); ok(await says(p, /MAC \d+ \(CX-\w+\) answers and joins/), 'the field controllers join again');
    }),
    run('door and knob', async () => {
      const p = await open(); await says(p, /Token/); await part(p, 'Zone setpoint').click(); await p.waitForTimeout(80); ok(await part(p, 'Zone setpoint').getAttribute('aria-valuenow') === '73', 'a click on the knob adds one degree'); await part(p, 'Zone setpoint').hover(); await p.mouse.wheel(0, -100); await p.waitForTimeout(80); ok(await part(p, 'Zone setpoint').getAttribute('aria-valuenow') === '74', 'the wheel turns the knob'); ok(/SET 74/.test(await p.locator('.home-panel-live').textContent()), 'the screen shows the setpoint');
      await part(p, 'Close the panel door').click(); await p.mouse.move(5, 5); await p.waitForTimeout(1300); ok(/closed/.test(await status(p)), 'the door is closed', await status(p)); ok(await p.locator('.home-panel-part:visible').count() === 1, 'only the door can be clicked'); ok(await p.locator('.home-panel-room.is-on').count() === 1 && await p.locator('.home-panel-open-door').evaluate(n => n.style.visibility) === 'hidden', 'the closed door shows');
      await part(p, 'Open the panel door').click(); await p.mouse.move(5, 5); await p.waitForTimeout(1600); ok(await p.locator('.home-panel-room.is-on').count() === 0 && await p.locator('.home-panel-open-door').isVisible(), 'the door is open again'); ok(await says(p, /Token|MAC/), 'the network goes on');
    }),
    run('enlarged', async () => { // the dialog by keyboard, Escape, pause
      const p = await open({ viewport: { width: 1366, height: 768 } }); await p.focus('#home-panel-enlarge'); await p.keyboard.press('Enter'); await p.waitForTimeout(450); const box = await p.locator('#panel-dialog').boundingBox(); ok(box.y >= 0 && box.y + box.height <= 768.5, 'the enlarged panel fits the window', box); ok(await p.evaluate(() => { const d = document.getElementById('panel-dialog'); return d.scrollHeight <= d.clientHeight + 1; }), 'it needs no scrolling');
      const names = []; for (let i = 0; i < 10; i++) { await p.keyboard.press('Tab'); names.push(await p.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.tagName)); } for (const n of ['Unplug CX-9000', 'Unplug CX-F18', 'Unplug CX-T35', 'Unplug CX-U24', 'CB1', 'CB2', 'Zone setpoint', 'Close the panel door']) ok(names.some(x => x.startsWith(n)), 'Tab reaches ' + n, names);
      await part(p, 'Zone setpoint').focus(); await p.keyboard.press('ArrowUp'); ok(await part(p, 'Zone setpoint').getAttribute('aria-valuetext') === '73 °F', 'arrow keys turn the knob'); await part(p, 'CB2').focus(); await p.keyboard.press('Space'); ok(await part(p, 'CB2').getAttribute('aria-checked') === 'false', 'the space bar flips a breaker'); ok(/CB2.*off/.test(await p.textContent('#panel-dialog-live')), 'a screen reader hears it');
      await p.click('#home-panel-pause'); await p.waitForTimeout(150); const a = await status(p); await p.waitForTimeout(1500); ok(a === await status(p) && !await p.locator('#home-panel.is-running').count(), 'pause stops everything'); ok(await p.getAttribute('#home-panel-pause', 'aria-label') === 'Run the control panel', 'the button now says Run'); await p.click('#home-panel-pause'); await p.waitForTimeout(100); ok(await p.locator('#home-panel.is-running').count() === 1, 'it runs again');
      await p.keyboard.press('Escape'); await p.waitForTimeout(150); ok(await p.locator('.home-campus #home-panel').count() === 1 && await p.evaluate(() => document.activeElement.id) === 'home-panel-enlarge', 'Escape puts the panel back');
    }),
    run('first visit', async () => {
      const p = await open({ first: true }); await p.waitForTimeout(150); ok(await p.locator('.home-panel-room.is-on').count() === 1, 'the door starts closed'); await p.waitForTimeout(2600); ok(await p.locator('.home-panel-room.is-on').count() === 0 && await p.locator('#home-panel.is-running').count() === 1, 'it opens and the panel runs');
      await p.locator('#nav-home').click(); await p.evaluate(() => { location.hash = 'news'; }); await p.waitForTimeout(200); ok(await p.locator('#home-panel.is-running').count() === 0, 'it stops when Home is not on screen');
    }),
    run('less motion', async () => {
      const p = await open({ first: true, reducedMotion: 'reduce' }); const a = await status(p); await p.waitForTimeout(1500); ok(a === 'Four controllers on the BACnet MS/TP bus' && a === await status(p), 'nothing moves by itself', a); ok(await p.locator('.home-panel-room.is-on').count() === 0, 'no door intro'); ok(await p.evaluate(() => document.getAnimations().filter(x => x.playState === 'running').length) === 0, 'no running animation');
      await p.locator('[data-home-folder=track-niagara]').click(); ok(await p.locator('.cx-fly,.cx-glide').count() === 0 && await p.locator('#workspace-title').textContent() === 'Niagara', 'a click changes the page at once');
    }),
    run('phone', async () => {
      const p = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); ok(await p.locator('#home-panel.is-small').count() === 1 && await p.locator('.home-panel-part:visible').count() === 0, 'the small picture has no small targets'); ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'the phone page fits');
      const sims = await p.locator('.home-sim').evaluateAll(list => list.map(n => n.getBoundingClientRect()).map(r => [r.width, r.height])); ok(sims.length === 9 && sims.every(([w, h]) => w >= 44 && h >= 44), 'simulator buttons are large enough to tap', sims);
      await p.locator('#home-panel').tap(); await p.waitForTimeout(450); ok(await p.locator('#panel-dialog[open]').count() === 1, 'a tap opens it large'); const box = await p.locator('#panel-dialog').boundingBox(); ok(box.x >= 0 && box.x + box.width <= 390, 'it fits the phone'); await part(p, 'Unplug CX-F18').tap(); ok(await part(p, 'Unplug CX-F18').getAttribute('aria-pressed') === 'true', 'a tap pulls a connector'); await p.locator('#panel-dialog-close').tap(); ok(await p.locator('#panel-dialog[open]').count() === 0, 'close works');
    }),
    run('motion and simulators', async () => {
      const p = await open(); const links = await p.locator('.home-sim').evaluateAll(list => list.map(n => [n.textContent.trim(), n.getAttribute('href')])); ok(links.length === 9 && links.every(([name, href]) => name && fs.existsSync(path.join(ROOT, href))), 'nine simulator buttons lead to pages', links);
      await p.locator('[data-home-folder=track-niagara]').click(); ok(await p.locator('.cx-fly').count() === 1, 'the icon moves to the heading'); await p.waitForTimeout(450); ok(await p.locator('.cx-fly,.cx-glide,.is-gliding').count() === 0 && await p.locator('#workspace-icon').evaluate(n => n.style.opacity) === '', 'nothing stays behind');
      await p.locator('#track-nav [data-disclosure=platform]').click(); await p.waitForTimeout(300); ok(await p.locator('#track-nav details[data-branch=platform]').evaluate(n => n.open && n.getAnimations().length === 0 && n.style.height === ''), 'a branch opens');
      const dark = () => p.evaluate(() => document.documentElement.getAttribute('data-theme')); await p.locator('.titlebar .mode-switch').click(); await p.waitForTimeout(700); ok(await dark() === 'dark' && await p.evaluate(() => !document.documentElement.classList.contains('cx-reveal')), 'the switch turns dark mode on'); await p.locator('.titlebar .mode-switch').click(); await p.waitForTimeout(700); ok(await dark() === null, 'and off');
      await p.locator('#nav-home').click(); await p.waitForTimeout(250); await p.locator('.home-sim', { hasText: 'PPCL' }).click(); await p.waitForURL('**/siemens-ppcl-simulator.html'); ok(true, 'a simulator button opens the simulator'); await p.goBack(); await p.waitForTimeout(500); ok(await p.locator('.home-panel-room.is-on').count() === 0, 'no door intro on the way back');
    })
  ]);
  ok(problems.length === 0, 'no page errors', problems.slice(0, 4)); await browser.close(); server.close();
  console.log(failed.map(f => 'FAIL ' + f).join('\n') + (failed.length ? '\n' : '') + passed + ' passed, ' + failed.length + ' failed'); process.exit(failed.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
