// Albert's own page with the visit numbers (edition 6.59): "an easy graphical way for me to access the counter live and total user visits historically".
// The address is public like every file here, but the page is empty without his GoatCounter key, which stays in his browser.
// No page links to it, it is not in the sitemap or the search, and it does not count itself.
import fs from 'node:fs';
import {contentSecurityPolicy,normalizeLf} from '../security.mjs';
import {withDark,THEME_BOOT} from '../theme.mjs';
import {toolHeader,TOOL_FRAME_CSS} from '../tool-frame.mjs';
import {GOAT_API,NOW_MINUTES,NOW_SLOTS} from '../visits.mjs';
export const VISITS_FILE='visits.html',VISITS_FIRST='2026-12-28';
const read=file=>normalizeLf(fs.readFileSync(new URL(file,import.meta.url),'utf8'));
export function buildVisitsPage({version}){
 const css=withDark(read('visits.css')+TOOL_FRAME_CSS,read('dark.css')),js='(()=>{\nconst Api='+JSON.stringify(GOAT_API)+',Minutes='+NOW_MINUTES+',Slots='+NOW_SLOTS+',First='+JSON.stringify(VISITS_FIRST)+';\n'+read('ui.js')+'})();',csp=contentSecurityPolicy({scripts:[THEME_BOOT,js],styles:[css],connect:GOAT_API});
 const sum=(id,name,wide)=>`<div${wide?' class="wide"':''}><dt>${name}</dt><dd id="${id}">0</dd></div>`,list=(id,name)=>`<section><h2>${name}</h2><ul id="${id}"></ul></section>`;
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#d52e24"><meta name="robots" content="noindex,nofollow"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="CX visits"><title>Visits | The Controls Exchange</title><link rel="icon" type="image/svg+xml" href="controls-exchange-icon.svg?v=${version}"><script>${THEME_BOOT}</script><style>${css}</style></head><body>${toolHeader('',version)}
<main class="page"><h1>Visits</h1>
<section id="door" class="door" hidden><p class="lead">This page shows the maintainer of The Controls Exchange how many people use it. It stays empty without the key.</p><label for="key">Key from GoatCounter</label><div><input id="key" type="password" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" id="open">Show the numbers</button></div><p id="door-error" role="status"></p><p>The key stays in this browser. It is sent only to GoatCounter.</p><label class="check"><input type="checkbox" id="door-out">Leave this browser out of the count</label><p>A browser with the key is left out by itself. Without the key, use this switch once on every device. On a phone, Safari and the icon on the Home Screen are two browsers.</p></section>
<div id="board" hidden>
<section class="first"><div class="screen"><p id="now" role="status"><span>On the site now</span><strong id="now-number">0</strong></p><svg id="hour" viewBox="0 0 264 44" preserveAspectRatio="none" aria-hidden="true"><path class="fill"/><path class="edge"/></svg><p class="ends" aria-hidden="true"><span>1 hour ago</span><span>Now</span></p></div>
<dl class="sums">${sum('today','Visits today')}${sum('yesterday','Yesterday')}${sum('week','Last 7 days')}${sum('month','Last 30 days')}${sum('all','Since December 28, 2026',true)}</dl></section>
<section><div class="top"><h2>History</h2><div id="ranges" role="group" aria-label="Time shown"><button type="button" data-range="day" aria-pressed="false">Today</button><button type="button" data-range="month" aria-pressed="true">30 days</button><button type="button" data-range="half" aria-pressed="false">6 months</button><button type="button" data-range="year" aria-pressed="false">1 year</button></div></div><p id="readout" aria-live="polite"></p><svg id="chart" role="img" tabindex="0" aria-label="Visits"></svg>
<details class="as-table"><summary>Show as a table</summary><table><thead><tr><th scope="col">Time</th><th scope="col">Visits</th></tr></thead><tbody id="table-body"></tbody></table></details></section>
<div class="lists">${list('pages','Most opened')}${list('refs','Where visitors come from')}${list('lands','Countries')}${list('systems','Devices')}</div>
<section class="state"><p id="status" role="status"></p><p>A visit is one person who opens the site, however many pages they open. The same person counts again after eight hours away. People with an ad blocker or Do Not Track are not counted, so the real number is higher.</p><div><label><input type="checkbox" id="out">Leave this browser out of the count</label><button type="button" id="forget">Remove the key from this browser</button></div></section>
</div></main><footer class="foot"><a href="index.html#library/home">Home</a><a href="privacy.html">Privacy</a></footer><script>${js}</script></body></html>
`;
}
