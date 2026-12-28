// Builds the Snap/EIKON simulator: one self-contained page under the site's strict browser policy.
import fs from 'node:fs';
import {contentSecurityPolicy,normalizeLf} from '../security.mjs';
import {THEME_BOOT} from '../theme.mjs';
import {NOTICE_CSS,NOTICE_JS,noticeDialog,simulatorDescription,simulatorHeading,simulatorLine,simulatorName} from './notice.mjs';

export const SNAP_FILE='carrier-snap-simulator.html';
const BASE='https://albertmontilla472-creator.github.io/the-controls-exchange/',read=file=>normalizeLf(fs.readFileSync(new URL(file,import.meta.url),'utf8'));
const MARK='<svg class="cx" viewBox="0 0 128 128" aria-hidden="true"><path class="cx-c" d="M83 25H47L23 49V79L47 103H83" fill="none" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path class="cx-x" d="M76 47L108 79M108 47L76 79" fill="none" stroke-width="11" stroke-linecap="round"/></svg>';
const X='<svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path class="p-s2" d="M4 4l8 8M12 4l-8 8"/></svg>',close=(id,label)=>`<button type="button" class="tool" id="${id}" aria-label="${label}" title="${label}">${X}</button>`;
const PHONE=[['sheet','Workspace','M1.6 3h4.6v4.6H1.6zM9.8 8.4h4.6V13H9.8zM6.2 5.2h2v5.4h1.6'],['palette','Microblocks','M2.4 2.4h4.8v4.8H2.4zM8.8 2.4h4.8v4.8H8.8zM2.4 8.8h4.8v4.8H2.4zM11.2 9v4.6M8.9 11.3h4.6'],['tool','Properties','M2 3.4h12M2 8h12M2 12.6h12M5 1.8v3.2M10.6 6.4v3.2M7 11v3.2']];

export function buildSnapPage({version}){
 const title=simulatorName('snap'),description=simulatorDescription('snap','Practice Carrier Snap and ALC EIKON control programs for free. Place microblocks, draw wires, use labels, run the simulator and see the i-Vu page. Every microblock has a Help page.');
 const css=['irm-sim.css','wb.css','snap.css'].map(read).join('\n')+'\n'+NOTICE_CSS,js='(()=>{\n'+['irm-icons.js','wb-core.js','irm-route.js','snap-engine.js','snap-ocl.js','snap-blocks.js','snap-draw.js','snap-programs.js','snap-help.js','snap-state.js','snap-board.js','snap-props.js','snap-dialogs.js','snap-ui.js'].map(read).join('\n')+'})();\n'+NOTICE_JS,csp=contentSecurityPolicy({scripts:[THEME_BOOT,js],styles:[css]});
 if(/<\/script/i.test(js))throw Error('The simulator script would end its own tag');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#d52e24"><meta name="robots" content="index,follow"><title>${title} | The Controls Exchange</title><meta name="description" content="${description}"><link rel="canonical" href="${BASE}${SNAP_FILE}"><meta property="og:type" content="website"><meta property="og:site_name" content="The Controls Exchange"><meta property="og:title" content="${title} | Free BAS Learning"><meta property="og:description" content="${description}"><meta property="og:url" content="${BASE}${SNAP_FILE}"><meta property="og:image" content="${BASE}controls-exchange-share-2.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="An open control panel with four lit controllers next to the words The Controls Exchange, Free BAS learning, by Smarty.ctrl."><meta name="twitter:card" content="summary_large_image"><meta name="twitter:card" content="summary_large_image"><link rel="icon" type="image/svg+xml" href="controls-exchange-mark.svg?v=${version}"><script>${THEME_BOOT}</script><style>${css}</style></head><body>
<a class="skip" href="#scroll">Skip to the workspace</a>
<div id="app" class="app" data-pane="sheet">
 <header class="title">${MARK}${simulatorHeading('snap')}<span id="doc-title"></span><p>${simulatorLine('snap')}</p><button type="button" class="tool" id="theme" aria-label="Switch between light and dark" title="Light or dark"><svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path class="p-f" d="M13.4 9.8A6 6 0 0 1 6.2 2.6 6 6 0 1 0 13.4 9.8z"/></svg></button><a href="./" aria-label="The Controls Exchange"><span class="long">The Controls Exchange</span><span class="short">Home</span></a></header>
 <div class="menus"><nav id="menubar" aria-label="Menu"></nav><div class="find"><svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path class="p-s2" d="M6.8 11.2a4.4 4.4 0 1 1 0-8.8 4.4 4.4 0 0 1 0 8.8zM10.2 10.2 14 14"/></svg><input id="find" type="search" placeholder="Quick Search" aria-label="Quick Search: microblocks and help pages" autocomplete="off" spellcheck="false"><div id="found" role="listbox" aria-label="Search results" hidden></div></div></div>
 <div id="toolbar" role="toolbar" aria-label="Tools"></div>
 <main class="work">
  <section id="center" aria-label="Control program"><div id="simbar" role="toolbar" aria-label="Simulator" hidden></div>
   <div id="sheet"><div id="stage"><nav id="crumbs" aria-label="Location" hidden></nav><div id="scroll" tabindex="0" role="region" aria-label="Workspace"><svg id="board" role="group" aria-label="Control program"><defs><pattern id="grid" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0h1v1H0z" fill="#4a4e54"/></pattern></defs><rect id="dots" width="100%" height="100%" fill="url(#grid)"/><g id="figs"></g><g id="wires"></g><g id="blocks"></g><g id="over"></g></svg></div><div id="glow" hidden></div></div><div id="strip" role="toolbar" aria-orientation="vertical" aria-label="Microblock palette"></div></div>
   <section id="results" aria-label="Results" hidden><div class="pane-head"><h2 id="results-title"></h2>${close('results-close','Hide the results')}</div><div id="results-list"></div></section>
  </section>
  <div class="split" id="split-right" role="separator" aria-orientation="vertical" aria-label="Resize the right pane" tabindex="0"></div>
  <aside id="right" aria-label="Properties"><div class="pane"><div class="pane-head" id="right-head"><h2>Property Editor</h2>${close('right-close','Hide the Property Editor')}</div><div id="tabs" role="tablist" aria-label="Properties, I/O and Help"></div><div id="panel" role="tabpanel" tabindex="0" aria-label="Properties"></div></div></aside>
 </main>
 <div id="status"><span id="note" role="status"></span><span id="ctype"></span><button type="button" id="errs" title="Show the errors"></button><span id="cursor" aria-hidden="true">(--,--)</span></div>
 <nav id="phone" aria-label="Panes">${PHONE.map(([id,label,d])=>`<button type="button" data-pane-go="${id}"><svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path class="p-s" d="${d}"/></svg>${label}</button>`).join('')}</nav>
</div>
<div id="tip" hidden></div><div id="menu" role="menu" hidden></div><div id="submenu" role="menu" hidden></div><div id="toast" role="status" hidden></div><input type="file" id="file" accept=".json,application/json" aria-label="Open a program or a symbol" hidden>
${noticeDialog('snap')}
<noscript><p>The simulator needs JavaScript. It runs only in your browser and sends nothing anywhere.</p></noscript>
<script>${js}</script></body></html>
`;
}
