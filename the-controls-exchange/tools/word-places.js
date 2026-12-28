// The places of the parts in the pictures of four 3D trainers, in percent of the picture, for the reader of the BAS words.
// Run it after a trainer picture or its parts have changed: NODE_PATH=$(npm root -g) node the-controls-exchange/tools/word-places.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = path.join(__dirname, 'codex/words/spots.json'), SCENES = [['ahu', 'air-handler'], ['vav', 'vav-box'], ['plant', 'chilled-water-plant'], ['hot', 'hot-water-plant']];
async function places(browser) {
  const out = {};
  await Promise.all(SCENES.map(async ([id, link]) => { const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }); await p.goto('file://' + ROOT + '/index.html#' + link); await p.waitForFunction(id => document.querySelector('#' + id + '-spots')?.children.length, id, { timeout: 20000 });
    out[id] = await p.evaluate(id => { const round = x => Math.round(parseFloat(x) * 10) / 10, all = {}; for (const b of document.querySelector('#' + id + '-spots').children) { const key = b.dataset.topic; if (!key || all[key]) continue; all[key] = { x: round(b.style.left), y: round(b.style.top), w: round(b.style.width), h: round(b.style.height), name: document.querySelector('#' + id + '-index [data-topic="' + key + '"]')?.textContent || '' }; } return all; }, id); await p.close(); }));
  return Object.fromEntries(SCENES.map(([id]) => [id, out[id]]));
}
module.exports = { places, OUT };
if (require.main === module) (async () => { const b = await chromium.launch(), all = await places(b); await b.close(); fs.writeFileSync(OUT, JSON.stringify(all) + '\n'); console.log(Object.entries(all).map(([id, parts]) => id + ' ' + Object.keys(parts).length).join(', ')); })();
