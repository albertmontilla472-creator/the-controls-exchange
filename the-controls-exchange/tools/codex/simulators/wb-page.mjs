// Builds the page of a simulator that uses the shared Workbench window (wb-ui.js): one self-contained file under the site's strict browser policy.
import fs from 'node:fs';
import {contentSecurityPolicy,normalizeLf} from '../security.mjs';
import {THEME_BOOT} from '../theme.mjs';
import {OWN_ICONS_CSS,withOwnIcons} from './own-icons.mjs';
import {NOTICE_CSS,NOTICE_JS,noticeDialog,simulatorDescription,simulatorHeading,simulatorLine,simulatorName} from './notice.mjs';
import {MODE_SWITCH_CSS,modeSwitch} from '../mode-switch.mjs';

const BASE='https://albertmontilla472-creator.github.io/the-controls-exchange/';
const read=file=>normalizeLf(fs.readFileSync(new URL(file,import.meta.url),'utf8'));
const MARK='<svg class="cx" viewBox="0 0 128 128" aria-hidden="true"><path class="cx-c" d="M83 25H47L23 49V79L47 103H83" fill="none" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path class="cx-x" d="M76 47L108 79M108 47L76 79" fill="none" stroke-width="11" stroke-linecap="round"/></svg>';

export function buildWorkbenchPage({version,file,id,about,blocksName='Blocks',scripts,styles=[]}){
 const title=simulatorName(id),description=simulatorDescription(id,about);
 const css=OWN_ICONS_CSS+['irm-sim.css','wb.css',...styles].map(read).join('\n')+'\n/* The marks of links to other sheets, when their block is selected. */\n.knob.sel rect:not(.hit){fill:#e02b1d}\n'+MODE_SWITCH_CSS+'\n'+NOTICE_CSS,js='(()=>{\n'+withOwnIcons(scripts.map(read).join('\n'))+'})();\n'+NOTICE_JS,csp=contentSecurityPolicy({scripts:[THEME_BOOT,js],styles:[css]});
 if(/<\/script/i.test(js))throw Error('The simulator script would end its own tag');
 const close=(id,label)=>`<button type="button" class="tool" data-close="${id}" aria-label="Hide ${label}" title="Hide ${label}"><svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path class="p-s2" d="M4 4l8 8M12 4l-8 8"/></svg></button>`;
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#d52e24"><meta name="robots" content="index,follow"><title>${title} | The Controls Exchange</title><meta name="description" content="${description}"><link rel="canonical" href="${BASE}${file}"><meta property="og:type" content="website"><meta property="og:site_name" content="The Controls Exchange"><meta property="og:title" content="${title} | Free BAS Learning"><meta property="og:description" content="${description}"><meta property="og:url" content="${BASE}${file}"><meta property="og:image" content="${BASE}controls-exchange-share-2.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="An open control panel with four lit controllers next to the words The Controls Exchange, Free BAS learning, by Smarty.ctrl."><meta name="twitter:card" content="summary_large_image"><meta name="twitter:card" content="summary_large_image"><link rel="icon" type="image/svg+xml" href="controls-exchange-mark.svg?v=${version}"><script>${THEME_BOOT}</script><style>${css}</style></head><body>
<a class="skip" href="#canvas">Skip to the wire sheet</a>
<div id="app" class="app" data-pane="sheet">
 <header class="title">${MARK}${simulatorHeading(id)}<p>${simulatorLine(id)}</p>${modeSwitch}<a href="./" aria-label="The Controls Exchange"><span class="long">The Controls Exchange</span><span class="short">Home</span></a></header>
 <div class="menus"><nav id="menubar" aria-label="Menu"></nav><div class="find"><svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path class="p-s2" d="M6.8 11.2a4.4 4.4 0 1 1 0-8.8 4.4 4.4 0 0 1 0 8.8zM10.2 10.2 14 14"/></svg><input id="find" type="search" placeholder="Quick Search" aria-label="Quick Search: blocks and help pages" autocomplete="off" spellcheck="false"><div id="found" role="listbox" aria-label="Search results" hidden></div></div></div>
 <div id="toolbar" role="toolbar" aria-label="Tools"></div>
 <div class="where"><nav id="locator" aria-label="Location"></nav><button type="button" id="view" aria-haspopup="menu" title="Views"><svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path class="p-f" d="M11.2 1.8 14.2 4.8 5.4 13.6 1.6 14.4 2.4 10.6z"/></svg><span></span></button></div>
 <main class="work">
  <div id="left"><section class="pane" id="nav-pane" aria-label="Nav"><div class="pane-head"><h2>Nav</h2>${close('nav','Nav')}</div><div class="tree" id="nav-tree" role="tree" aria-label="Nav tree"></div></section><div class="split flat" id="split-nav" role="separator" aria-orientation="horizontal" aria-label="Resize Nav and Palette" tabindex="0"></div><section class="pane" id="palette-pane" aria-label="Palette"><div class="pane-head"><h2>Palette</h2>${close('palette','Palette')}</div><div class="jar"><svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path class="p-f" d="M5.4 1.4h5.2v2H5.4zM4 4.4h8v8.2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/></svg><select id="palette-pick" aria-label="Palette to show"></select></div><div class="tree" id="palette-tree" role="tree" aria-label="Palette"></div></section></div>
  <div class="split" id="split-left" role="separator" aria-orientation="vertical" aria-label="Resize the left panes" tabindex="0"></div>
  <section id="center" aria-label="Program"><div class="tabs-row"><div id="pages" role="tablist" aria-label="Open views"></div><span id="program-name"></span><span id="saved"></span><button type="button" class="tool" id="close-tab" aria-label="Close this tab" title="Close this tab"><svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path class="p-s2" d="M4 4l8 8M12 4l-8 8"/></svg></button></div><div class="state-row"><span id="state" role="status"></span></div><div class="view-tab"><span id="sheet-tab">Wire Sheet</span></div>
   <div id="sheet-view"><div id="scroll" tabindex="-1"><div id="sizer"><div id="canvas" tabindex="-1"><svg id="wires" aria-label="Links"></svg><div id="blocks"></div><svg id="rubber-layer" aria-hidden="true"><path id="rubber" hidden/></svg><div id="frame" hidden></div></div></div></div><div id="overview" aria-hidden="true"><svg></svg></div></div>
   <div id="prop" hidden></div><div id="dock" hidden></div></section>
  <div class="split" id="split-right" role="separator" aria-orientation="vertical" aria-label="Resize the right pane" tabindex="0"></div>
  <aside id="right" aria-label="Simulator"><div class="pane"><div class="pane-head"><h2>Simulator</h2>${close('practice','this pane')}</div><div class="run-row"><button type="button" class="tool" id="run"></button><div id="speeds" role="group" aria-label="Speed"><button type="button" data-speed="1">1x</button><button type="button" data-speed="10">10x</button><button type="button" data-speed="60">60x</button></div><button type="button" id="clock" title="Set the controller clock"></button></div><div id="tabs" role="tablist" aria-label="Simulator"></div><div id="panel" role="tabpanel" tabindex="0"></div></div></aside>
 </main>
 <nav id="phone" aria-label="Panes">${[['nav','Nav','M8 5v3M3.6 11V8h8.8v3M6 1.6h4v3.6H6zM1.6 10.8h4v3.6h-4zM10.4 10.8h4v3.6h-4z'],['palette',blocksName,'M2.4 2.4h4.8v4.8H2.4zM8.8 2.4h4.8v4.8H8.8zM2.4 8.8h4.8v4.8H2.4zM11.2 9v4.6M8.9 11.3h4.6'],['sheet','Wire Sheet','M1.6 3h4.6v4.6H1.6zM9.8 8.4h4.6V13H9.8zM6.2 5.2h2v5.4h1.6'],['tool','Simulator','M2 2.6h12v8.4H2zM5 13.6h6M4.4 8.4 7 5.6l2 1.6 2.6-2.4']].map(([id,label,d])=>`<button type="button" data-pane-go="${id}"><svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path class="p-s" d="${d}"/></svg>${label}</button>`).join('')}</nav>
</div>
<div id="menu" role="menu" hidden></div><div id="submenu" role="menu" hidden></div><div id="toast" role="status" hidden></div><input type="file" id="file" accept=".json,application/json" aria-label="Open a program file" hidden>
${noticeDialog(id)}
<noscript><p>The simulator needs JavaScript. It runs only in your browser and sends nothing anywhere.</p></noscript>
<script>${js}</script></body></html>
`;
}
