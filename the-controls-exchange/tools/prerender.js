// Puts the finished Home page into index.html, so visitors see it at once while the program is still loading (edition 6.42).
//   node the-controls-exchange/tools/prerender.js [folder of the site]           writes the parts that differ
//   node the-controls-exchange/tools/prerender.js [folder of the site] --check   only compares, exit code 1 when a part is out of date
// build-edition.sh runs it after every build. The program compares its own result (data-made) and does not draw a part again that is right.
const fs = require('fs'), path = require('path'), { pathToFileURL } = require('url'), { chromium } = require('playwright');
const args = process.argv.slice(2), check = args.includes('--check'), root = path.resolve(args.find(a => !a.startsWith('--')) || path.join(__dirname, '../..')), file = path.join(root, 'index.html');
// Boxes whose whole content comes from the program: id and the tag that closes them.
const BOXES = ['track-nav', 'home-learning-links'], TEXTS = ['workspace-count', 'status-selection', 'footer-release'];
(async () => {
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await page.goto(pathToFileURL(file).href, { waitUntil: 'domcontentloaded' });
  const made = await page.evaluate(([boxes, texts]) => ({ boxes: boxes.map(id => [id, document.getElementById(id).dataset.made, document.getElementById(id).innerHTML]), texts: texts.map(id => [id, document.getElementById(id).textContent]) }), [BOXES, TEXTS]);
  await browser.close();
  let html = fs.readFileSync(file, 'utf8'); const before = html;
  const put = (id, pattern, next) => { const parts = html.match(pattern); if (!parts || html.split('id="' + id + '"').length !== 2) throw Error('index.html has no single place for ' + id); html = html.replace(pattern, () => next(parts)); };
  for (const [id, mark, inside] of made.boxes) {
    if (!mark || / style="| on[a-z]+="/.test(inside)) throw Error(id + ' can not stand in the page');
    put(id, new RegExp('<div id="' + id + '" class="([^"]*)"[^>]*>(?:[\\s\\S]*?</div><!--' + id + '-->|</div>)'), parts => `<div id="${id}" class="${parts[1]}" data-made="${mark}">${inside}</div><!--${id}-->`);
  }
  for (const [id, text] of made.texts) put(id, new RegExp('<span id="' + id + '"[^>]*>[^<]*</span>'), () => `<span id="${id}">${text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</span>`);
  if (html === before) console.log('Home in the page is up to date');
  else if (check) { console.log('Home in the page is out of date: node the-controls-exchange/tools/prerender.js'); process.exit(1); }
  else { fs.writeFileSync(file, html); console.log('Home in the page renewed'); }
})().catch(error => { console.error(String(error.message || error)); process.exit(1); });
