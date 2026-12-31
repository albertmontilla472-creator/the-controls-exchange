// The places of the parts in the pictures of the 3D trainers, in percent of the picture: six systems for the reader of the BAS words, all ten for the troubleshooting guide, with the names of the faults.
// Run it after a trainer picture or its parts have changed: NODE_PATH=$(npm root -g) node the-controls-exchange/tools/word-places.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = path.join(__dirname, 'codex/words/spots.json'), GUIDE = path.join(__dirname, 'codex/guide/places.json');
const SCENES = [['ahu', 'air-handler'], ['rtu', 'rooftop-unit'], ['vav', 'vav-box'], ['fcu', 'fan-coil'], ['erv', 'energy-recovery'], ['plant', 'chilled-water-plant'], ['pump', 'pump-and-drive'], ['hot', 'hot-water-plant']], MORE = [['bus', 'mstp-bus'], ['loop', 'control-loop'], ['io', 'inputs-and-outputs'], ['net', 'building-network']];
async function read(browser, scenes) {
  const out = {};
  await Promise.all(scenes.map(async ([id, link]) => { const p = await browser.newPage({ viewport: { width: 1440, height: 900 } }); await p.goto('file://' + ROOT + '/index.html#' + link); await p.waitForFunction(id => document.querySelector('#' + id + '-spots')?.children.length, id, { timeout: 20000 });
    out[id] = await p.evaluate(id => { const round = x => Math.round(parseFloat(x) * 10) / 10, all = {}; for (const b of document.querySelector('#' + id + '-spots').children) { const key = b.dataset.topic; if (!key || all[key]) continue; all[key] = { x: round(b.style.left), y: round(b.style.top), w: round(b.style.width), h: round(b.style.height), name: document.querySelector('#' + id + '-index [data-topic="' + key + '"]')?.textContent || '' }; } return { places: all, faults: Object.fromEntries([...document.getElementById(id + '-fault').options].filter(o => o.value !== 'none').map(o => [o.value, o.textContent])) }; }, id); await p.close(); }));
  return out;
}
const places = async browser => { const all = await read(browser, SCENES); return Object.fromEntries(SCENES.map(([id]) => [id, all[id].places])); };
const guide = async browser => { const all = await read(browser, [...SCENES, ...MORE]), pick = what => Object.fromEntries([...SCENES, ...MORE].map(([id]) => [id, all[id][what]])); return { places: pick('places'), faults: pick('faults') }; };
module.exports = { places, guide, OUT, GUIDE };
if (require.main === module) (async () => { const b = await chromium.launch(), all = await guide(b); await b.close(); fs.writeFileSync(OUT, JSON.stringify(Object.fromEntries(SCENES.map(([id]) => [id, all.places[id]]))) + '\n'); fs.writeFileSync(GUIDE, JSON.stringify(all) + '\n'); console.log(Object.entries(all.places).map(([id, parts]) => id + ' ' + Object.keys(parts).length).join(', ')); })();
