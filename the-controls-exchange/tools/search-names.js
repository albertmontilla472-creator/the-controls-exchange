// The names that the search field of the separate pages suggests (edition 6.60): folders, 3D trainers, tools, words and problems, read from the search of the main page.
// Run it after folders, trainers, words or tools have changed: NODE_PATH=$(npm root -g) node the-controls-exchange/tools/search-names.js
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..'), OUT = path.join(__dirname, 'codex/site-search/names.json');
const PAGES = { 'calc:': 'field-calculators.html', 'word:': 'bas-words.html', 'trend:': 'trend-patterns.html', 'points:': 'points-list.html', 'wire:': 'wiring-diagrams.html', 'fix:': 'troubleshooting.html', 'brand:': 'brand-translator.html', 'slot:': 'who-is-in-command.html', 'seq:': 'sequence-reader.html' };
const KIND = { 'calc:': 'Calculator', 'word:': 'BAS word', 'trend:': 'Trend pattern', 'points:': 'Points list', 'wire:': 'Wiring diagram', 'fix:': 'Troubleshooting', 'brand:': 'Brand translator', 'slot:': 'BACnet priorities', 'seq:': 'Sequence of operation' };
async function names(browser) {
  const c = await browser.newContext({ bypassCSP: true }), p = await c.newPage(), html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), at = '\n prepareSearch();';
  if (html.split(at).length !== 2) throw new Error('The search of the main page has changed');
  await p.route('**/index.html', r => r.fulfill({ contentType: 'text/html', body: html.replace(at, () => '\n window.cxNames=()=>{for(const link of [...sceneWaiting.keys()])wakeTrainer(link);return quickIndex.map(x=>{const n=folders.get(x.folder);return {name:x.name,detail:x.detail,folder:x.folder,target:x.target,resource:x.resource,command:x.command||"",also:x.more||(/^(fix|calc|slot|points|part|wire|trend):/.test(x.command||"")?x.matchKey:""),page:n?.page||"",view:n?.view||"",label:n?.label||"",above:folders.get(n?.parent)?.label||"",searchAlso:n?.searchAlso||"",scene:Boolean(x.scene),system:x.system||null,check:Boolean(x.check)};});};' + at) }));
  await p.goto('file://' + ROOT + '/index.html'); await p.waitForFunction(() => window.cxNames && document.documentElement.hasAttribute('data-ready'));
  const all = await p.evaluate(() => window.cxNames()); await c.close(); const out = [], seen = new Set();
  for (const x of all) {
    if (x.resource || x.target || x.folder === 'home' && !x.command || /^(theme|looks|name:)/.test(x.command)) continue;
    const part = x.command.startsWith('part:'), kind = Object.keys(PAGES).find(k => x.command.startsWith(k)), to = part ? 'index.html#' + x.command.slice(5) : kind ? PAGES[kind] + '#' + x.command.slice(kind.length) : x.command ? 'index.html#' + x.command : x.page || 'index.html#' + x.view + '/' + x.folder;
    // A folder that is only called Videos or Documentation says nothing in a short list.
    if (seen.has(to) || !x.command && /^(Videos|Documentation|Collections|Guides)$/.test(x.label)) continue; seen.add(to);
    out.push([x.name, part ? x.detail : kind ? KIND[kind] : x.command ? '3D trainer' : x.page ? 'Page' : x.above && !/^(?:My Host|Station|Config$)/.test(x.above) ? 'Folder in ' + x.above : 'Folder', to, x.command ? x.also : [x.searchAlso, x.also].filter(Boolean).join(' ')]);
  }
  // A part with the name of a word or a diagram would only stand there twice.
  for (let i = out.length - 1; i >= 0; i--) if (/ in 3D$/.test(out[i][1]) && out.some(x => !/ in 3D$/.test(x[1]) && x[0] === out[i][0])) out.splice(i, 1);
  // Words that most entries of a kind share ("glossary", "wiring") would put every one of them into the list. They stay with the page itself.
  for (const kind of new Set(out.map(x => x[1]))) { const mine = out.filter(x => x[1] === kind), n = {}; if (mine.length < 5) continue; for (const x of mine) for (const w of new Set(x[3].toLowerCase().split(/[\s,]+/))) n[w] = (n[w] || 0) + 1; for (const x of mine) x[3] = x[3].split(/[\s,]+/).filter(w => n[w.toLowerCase()] <= mine.length / 2).join(' '); }
  // A word once, and none that the name already has.
  for (const x of out) { const name = new Set(x[0].toLowerCase().split(/[^a-z0-9.]+/)); x[3] = [...new Set(x[3].split(' '))].filter(w => !name.has(w.toLowerCase())).join(' '); }
  return out.map(x => x[3] ? x : x.slice(0, 3));
}
const text = list => '[\n' + list.map(x => JSON.stringify(x)).join(',\n') + '\n]\n';
module.exports = { names, text, OUT };
if (require.main === module) (async () => { const b = await chromium.launch(), list = await names(b); await b.close(); fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, text(list)); console.log(list.length + ' names, ' + text(list).length + ' bytes'); })();
