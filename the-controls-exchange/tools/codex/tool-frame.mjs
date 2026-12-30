// The frame that the separate pages share: the band at the top with the way home and to the field tools.
// The tool pages have it since edition 6.52; the collections, privacy and terms (current = '') since 6.53.
import {SITE_FIND,SITE_FIND_CSS} from './site-search/site-search.mjs';
const e=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const TOOLS=[
 ['field-calculators.html','Field calculators','Calculators'],
 ['bas-words.html','BAS words','BAS words'],
 ['wiring-diagrams.html','Wiring diagrams','Wiring'],
 ['points-list.html','Points list and checkout','Points list'],
 ['sequence-reader.html','Sequence reader','Sequences'],
 ['trend-patterns.html','Trend patterns','Trends'],
 ['troubleshooting.html','Troubleshooting guide','Troubleshooting'],
 ['brand-translator.html','Brand translator','Brands'],
 ['who-is-in-command.html','Who is in command?','Priorities']
];
// wide screens show the short names in a row, narrow ones the full names in a menu
// find: the search field over the whole site, on the tool pages and the learning collections
export function toolHeader(current,version,find=Boolean(current)){
 if(current&&!TOOLS.some(([file])=>file===current))throw new Error('Unknown tool page: '+current);
 const list=name=>TOOLS.map(t=>`<a href="${t[0]}"${t[0]===current?' aria-current="page"':''}>${e(t[name])}</a>`).join('');
 return `<header class="brand-bar"><div class="brand-inner"><a class="brand" href="index.html#library/home"><img class="theme-light" src="controls-exchange-mark-clear.svg?v=${e(version)}" alt="" width="30" height="30"><img class="theme-dark" src="controls-exchange-mark-clear-dark.svg?v=${e(version)}" alt="" width="30" height="30">The Controls Exchange</a>${find?SITE_FIND:''}<nav class="tool-row" aria-label="Field tools"><a href="index.html#library/home">Home</a>${list(2)}</nav><details class="tool-menu"><summary>Tools</summary><nav aria-label="Field tools"><a href="index.html#library/home">Home</a>${list(1)}</nav></details></div></header>`;
}
export const TOOL_FRAME_CSS=`
@media print{.skip-link,.tool-menu,.tool-row,.site-find,.back,.next,.foot nav{display:none!important}.foot{padding:12px 16px 0!important}}
.brand{white-space:nowrap}
.tool-row{display:flex;flex-wrap:wrap;gap:1px;margin-right:-6px;font-size:13px}.tool-row a{padding:6px;border-radius:4px;color:var(--ink);text-decoration:none}.tool-row a:hover{background:#e4e8ec}.tool-row [aria-current]{font-weight:700;box-shadow:inset 0 -2px 0 var(--red);border-radius:0}
.brand-inner>.tool-menu{margin:0}.tool-menu{display:none;position:relative}.tool-menu summary{display:flex;align-items:center;gap:7px;min-height:36px;padding:0 12px;border:1px solid #aab3bc;border-radius:4px;background:#fff;font-size:14px;font-weight:600;cursor:pointer;list-style:none}.tool-menu summary::-webkit-details-marker{display:none}.tool-menu summary::after{content:"";width:7px;height:7px;margin-top:-4px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}.tool-menu[open] summary::after{margin-top:3px;transform:rotate(225deg)}
.tool-menu nav{position:absolute;z-index:20;right:0;top:calc(100% + 6px);width:max-content;max-width:calc(100vw - 32px);max-height:calc(100vh - 76px);overflow:auto;padding:6px 0;border:1px solid #aab3bc;border-radius:6px;background:#fff;box-shadow:0 6px 18px rgba(0,0,0,.22)}.tool-menu nav a{display:block;padding:11px 18px;color:var(--ink);text-decoration:none}.tool-menu nav a:hover{background:#f3f6f9}.tool-menu [aria-current]{font-weight:700;box-shadow:inset 3px 0 0 var(--red)}
@media(max-width:1239px){.tool-row{display:none}.tool-menu{display:block}.brand-inner{padding-top:8px;padding-bottom:8px}}
@media(max-width:384px){.brand-inner{gap:10px}.brand{font-size:14px}}
`;
export const TOOL_FIND_CSS=TOOL_FRAME_CSS+SITE_FIND_CSS;
