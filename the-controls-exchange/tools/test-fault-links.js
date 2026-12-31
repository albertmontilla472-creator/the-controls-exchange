// Edition 6.75: a fault picked in a 3D trainer leads to its steps in the troubleshooting guide, or to its picture in a trend.
//   node the-controls-exchange/tools/test-fault-links.js        (about 15 seconds)
const fs = require('fs'), path = require('path'), { chromium } = require('playwright'), { pathToFileURL } = require('url');
const root = path.join(__dirname, '..', '..'), HOME = pathToFileURL(path.join(root, 'index.html')).href, SCENES = { 'air-handler': 'ahu', 'rooftop-unit': 'rtu', 'vav-box': 'vav', 'fan-coil': 'fcu', 'energy-recovery': 'erv', 'chilled-water-plant': 'plant', 'pump-and-drive': 'pump', 'hot-water-plant': 'hot', 'mstp-bus': 'bus', 'control-loop': 'loop', 'inputs-and-outputs': 'io', 'building-network': 'net' };
const NONE = ['io/ct', 'net/loop'];   // no problem and no pattern fits these two
let passed = 0; const failed = [], ok = (c, name, info) => { if (c) passed++; else failed.push(name + (info === undefined ? '' : ' (' + JSON.stringify(info) + ')')); };
(async () => {
  const { PROBLEMS } = await import(pathToFileURL(path.join(__dirname, 'codex/guide/problems.mjs'))), trends = fs.readFileSync(path.join(root, 'trend-patterns.html'), 'utf8'), known = {};
  for (const [id, p] of Object.entries(PROBLEMS)) for (const step of p.steps) for (const l of step[4] || []) if (l.startsWith('fault:')) (known[l.slice(6)] ??= []).push(id);
  const browser = await chromium.launch(), p = await browser.newPage({ viewport: { width: 1366, height: 900 }, reducedMotion: 'reduce' }), errors = []; p.on('pageerror', e => errors.push(e.message)); await p.goto(HOME); await p.waitForTimeout(400);
  for (const [link, id] of Object.entries(SCENES)) {
    await p.evaluate(h => { location.hash = h; }, link); await p.waitForFunction(id => document.getElementById(id + '-dialog').open, id);
    const link_ = p.locator('#' + id + '-status .scene-find'), faults = await p.locator('#' + id + '-fault option').evaluateAll(all => all.map(o => o.value));
    await p.waitForTimeout(150); ok(await link_.isHidden(), 'no link without a fault: ' + link);
    for (const fault of faults.filter(f => f !== 'none')) {
      await p.selectOption('#' + id + '-fault', fault); const name = id + '/' + fault; let r;
      await p.waitForFunction(([id, last]) => { const a = document.querySelector('#' + id + '-status .scene-find'); return (a.hidden ? '' : a.getAttribute('href')) !== last; }, [id, r], { timeout: 1000 }).catch(() => {}); await p.waitForTimeout(60);
      r = await link_.evaluate(a => a.hidden ? '' : a.getAttribute('href')); const [page, at] = r.split('#');
      if (NONE.includes(name)) { ok(!r, 'nothing fits, so there is no link: ' + name, r); continue; }
      ok(page === 'troubleshooting.html' ? PROBLEMS[at] : page === 'trend-patterns.html' && new RegExp('id="' + at + '"|data-id="' + at + '"|#' + at + '"').test(trends), 'the link leads somewhere: ' + name, r);
      if (known[name]) ok(known[name].includes(at), 'the problem really names this fault: ' + name, [at, known[name]]);
      ok(await link_.textContent() === (page === 'trend-patterns.html' ? 'See it in a trend' : 'Find it step by step'), 'the words say where it leads: ' + name);
    }
    await p.selectOption('#' + id + '-fault', 'none'); await p.waitForTimeout(150); ok(await link_.isHidden(), 'the link goes away with the fault: ' + link); await p.keyboard.press('Escape'); await p.waitForFunction(() => !document.querySelector('dialog[open]')); await p.waitForTimeout(250);
  }
  await p.evaluate(() => { location.hash = 'air-handler/fault-belt'; }); await p.waitForTimeout(600); await p.click('#ahu-status .scene-find'); await p.waitForTimeout(500);
  ok(/troubleshooting\.html#fan$/.test(p.url()) && await p.locator('h1, h2').filter({ hasText: 'The fan does not run' }).first().isVisible(), 'the link opens the problem', p.url());
  await p.goBack(); await p.waitForTimeout(700); ok(await p.evaluate(() => document.getElementById('ahu-dialog').open && document.getElementById('ahu-fault').value) === 'belt', 'Back returns to the trainer with the same fault');
  ok(!errors.length, 'no script errors', errors); await browser.close(); console.log('Fault links: ' + passed + ' passed, ' + failed.length + ' failed'); failed.forEach(f => console.log('  FAILED ' + f)); process.exit(failed.length ? 1 : 0);
})();
