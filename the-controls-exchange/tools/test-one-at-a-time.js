// The pages that show one thing at a time (edition 6.65): the next one starts at its heading, an address lands at its heading, and no button has the name of an address.
// NODE_PATH=$(npm root -g) node the-controls-exchange/tools/test-one-at-a-time.js
const { chromium } = require('playwright'), path = require('path'), ROOT = path.resolve(__dirname, '../..');
let good = 0, bad = 0; const check = (name, ok, info = '') => { if (ok) good++; else { bad++; console.log('FAIL ' + name, info); } };
// file, the sections, the link at the end
const PAGES = [['who-is-in-command.html', '.case', '#next'], ['wiring-diagrams.html', '.circuit', '#wire-next'], ['trend-patterns.html', '.pattern', '#trend-next'], ['field-calculators.html', '.calc', null]];
(async () => {
  const b = await chromium.launch(), errors = [];
  for (const [width, height] of [[1366, 700], [390, 780]]) {
    const c = await b.newContext({ viewport: { width, height }, isMobile: width < 500, hasTouch: width < 500, reducedMotion: 'reduce' }), p = await c.newPage(); p.on('pageerror', e => errors.push(e.message));
    const head = part => p.evaluate(part => { const s = [...document.querySelectorAll(part)].find(x => !x.hidden && x.offsetParent), h = s?.querySelector('h2'), r = h?.getBoundingClientRect(); return r ? { id: s.id, top: Math.round(r.top), in: r.top >= 0 && r.bottom <= innerHeight } : {}; }, part);
    for (const [file, part, next] of PAGES) {
      const at = file + ' at ' + width + ' ', url = 'file://' + ROOT + '/' + file; await p.goto(url); const ids = await p.evaluate(part => [...document.querySelectorAll(part)].map(s => s.id.replace(/^[a-z]+-/, '')), part); check(at + 'has its sections', ids.length > 9, ids.length);
      check(at + 'no element has the name of an address', !await p.evaluate(ids => ids.filter(id => document.getElementById(id)).join(), ids));
      for (const id of [ids[0], ids[Math.floor(ids.length / 2)], ids.at(-1)]) {
        await p.goto('about:blank'); await p.goto(url + '#' + id); await p.waitForTimeout(150); let h = await head(part); check(at + '#' + id + ' lands at its heading', h.id?.endsWith('-' + id) && h.in, JSON.stringify(h));
        if (!next) { await p.evaluate(() => scrollTo(0, document.body.scrollHeight)); const to = ids.find(x => x !== id); await p.evaluate(to => { location.hash = to; }, to); await p.waitForTimeout(150); h = await head(part); check(at + 'from ' + id + ' to ' + to + ' starts at its heading', h.id?.endsWith('-' + to) && h.in, JSON.stringify(h)); continue; }
        const link = p.locator(next); await link.scrollIntoViewIfNeeded(); const to = (await link.getAttribute('href')).slice(1); await link.click(); await p.waitForTimeout(200); h = await head(part); check(at + 'next after ' + id + ' starts at its heading', h.id?.endsWith('-' + to) && h.in, JSON.stringify(h));
      }
    }
    // the sequence reader: the explanation of a sentence begins with its heading, on a wide screen next to the text and on a phone below the sentence
    const url = 'file://' + ROOT + '/sequence-reader.html'; for (const id of ['ahu', 'rtu', 'vav', 'fcu']) {
      await p.goto('about:blank'); await p.goto(url + '#' + id); await p.waitForTimeout(150); const lines = await p.locator('#spec-' + id + ' [data-line]').evaluateAll(all => all.map(a => a.dataset.line));
      for (const line of lines.filter((x, i) => i % 3 === 2)) { const a = p.locator('[data-line="' + line + '"]'); await a.scrollIntoViewIfNeeded(); await a.click(); await p.waitForTimeout(220); const h = await p.evaluate(() => { const r = document.getElementById('line-name').getBoundingClientRect(), t = document.getElementById('line-plain').getBoundingClientRect(); return { top: Math.round(r.top), plain: Math.round(t.bottom), high: innerHeight }; }); check('sequence reader at ' + width + ' ' + line + ' shows its heading and its explanation', h.top >= 0 && h.plain <= h.high, JSON.stringify(h)); }
      if (width > 1000) { await p.waitForTimeout(800); await p.mouse.move(900, 400); for (let i = 0; i < 12; i++) { await p.mouse.wheel(0, 120); await p.waitForTimeout(30); } const low = await p.evaluate(() => { const s = document.querySelector('.side').getBoundingClientRect(); return { bottom: Math.round(s.bottom), high: innerHeight, end: Math.round(scrollY + innerHeight) >= document.documentElement.scrollHeight - 2 }; }); check('sequence reader ' + id + ' scrolls to the end of the explanation', low.bottom <= low.high + 2 || low.end, JSON.stringify(low)); }
    }
    await c.close();
  }
  check('no errors', !errors.length, errors.slice(0, 3).join(' | ')); await b.close(); console.log(`one at a time: ${good} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
})();
