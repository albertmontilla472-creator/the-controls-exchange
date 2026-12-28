// Builds the EC-gfxProgram simulator: one self-contained page under the site's strict browser policy.
import fs from 'node:fs';
import {contentSecurityPolicy,normalizeLf} from '../security.mjs';
import {THEME_BOOT} from '../theme.mjs';
import {NOTICE_CSS,NOTICE_JS,noticeDialog,simulatorDescription,simulatorHeading,simulatorLine,simulatorName} from './notice.mjs';

export const GFX_FILE='distech-gfx-simulator.html';
const BASE='https://albertmontilla472-creator.github.io/the-controls-exchange/',read=file=>normalizeLf(fs.readFileSync(new URL(file,import.meta.url),'utf8'));
const MARK='<svg class="cx" viewBox="0 0 128 128" aria-hidden="true"><path class="cx-c" d="M83 25H47L23 49V79L47 103H83" fill="none" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path class="cx-x" d="M76 47L108 79M108 47L76 79" fill="none" stroke-width="11" stroke-linecap="round"/></svg>';
const PHONE=[['sheet','Sheet','M2.4 2.4h11.2v11.2H2.4zM4.4 5h3v2h-3zM8.8 9h3v2h-3zM7.4 6h.8v4h.6'],['box','Toolbox','M13 3.6a3 3 0 0 1-4 3.8l-5 5.2-1.6-1.6 5.2-5A3 3 0 0 1 11.4 2L9.8 3.8l1.4 1.4z'],['tool','Properties','M2 3.4h12M2 8h12M2 12.6h12M5 1.8v3.2M10.6 6.4v3.2M7 11v3.2'],['low','Output','M2.4 3h11.2v10H2.4zM4.4 5.6l2 2-2 2M7.6 10h3.6']];
export const GFX_SCRIPTS=['irm-icons.js','wb-core.js','irm-route.js','gfx-engine.js','gfx-blocks.js','gfx-draw.js','gfx-icons.js','gfx-programs.js','gfx-help.js','gfx-state.js','gfx-board.js','gfx-panels.js','gfx-dialogs.js','gfx-ui.js'];

export function buildGfxPage({version}){
 const title=simulatorName('gfx'),description=simulatorDescription('gfx','Practice Distech Controls EC-gfxProgram for free. Place blocks, draw links, use references, custom blocks and For Loops, then debug the code on a simulated ECLYPSE controller. Every block has a Help page.');
 const css=['irm-sim.css','wb.css','gfx.css'].map(read).join('\n')+'\n'+NOTICE_CSS,js='(()=>{\n'+GFX_SCRIPTS.map(read).join('\n')+'})();\n'+NOTICE_JS,csp=contentSecurityPolicy({scripts:[THEME_BOOT,js],styles:[css]});
 if(/<\/script/i.test(js))throw Error('The simulator script would end its own tag');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#d52e24"><meta name="robots" content="index,follow"><title>${title} | The Controls Exchange</title><meta name="description" content="${description}"><link rel="canonical" href="${BASE}${GFX_FILE}"><meta property="og:type" content="website"><meta property="og:site_name" content="The Controls Exchange"><meta property="og:title" content="${title} | Free BAS Learning"><meta property="og:description" content="${description}"><meta property="og:url" content="${BASE}${GFX_FILE}"><meta property="og:image" content="${BASE}controls-exchange-share-2.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="An open control panel with four lit controllers next to the words The Controls Exchange, Free BAS learning, by Smarty.ctrl."><meta name="twitter:card" content="summary_large_image"><meta name="twitter:card" content="summary_large_image"><link rel="icon" type="image/svg+xml" href="controls-exchange-mark.svg?v=${version}"><script>${THEME_BOOT}</script><style>${css}</style></head><body>
<a class="skip" href="#scroll">Skip to the programming sheet</a>
<div id="app" class="app" data-pane="sheet">
 <header class="title">${MARK}<div id="quick" role="toolbar" aria-label="Quick access"></div>${simulatorHeading('gfx')}<span id="doc-title"></span><p>${simulatorLine('gfx')}</p><button type="button" class="tool" id="theme" aria-label="Switch between light and dark" title="Light or dark"><svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path class="p-f" d="M13.4 9.8A6 6 0 0 1 6.2 2.6 6 6 0 1 0 13.4 9.8z"/></svg></button><a href="./" aria-label="The Controls Exchange"><span class="long">The Controls Exchange</span><span class="short">Home</span></a></header>
 <div id="ribbon-tabs" role="group" aria-label="Ribbon"><span class="grow"></span><div class="find"><svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path class="p-s2" d="M6.8 11.2a4.4 4.4 0 1 1 0-8.8 4.4 4.4 0 0 1 0 8.8zM10.2 10.2 14 14"/></svg><input id="find" type="search" placeholder="Quick Search" aria-label="Quick Search: blocks, help and preset programs" autocomplete="off" spellcheck="false"><div id="found" role="listbox" aria-label="Search results" hidden></div></div></div>
 <div id="ribbon" role="toolbar" aria-label="Tools"></div>
 <main class="work">
  <section id="left" aria-label="Toolbox and Code Library"><div class="pane"><div class="dock-head"><h2 id="left-title">Toolbox</h2></div><input id="box-find" type="search" placeholder="Search in all toolboxes" aria-label="Search in the toolbox" autocomplete="off" spellcheck="false"><div id="box-name"></div><div id="box" tabindex="-1"></div></div><div id="side-tabs" role="tablist" aria-label="Toolbox and Code Library"></div></section>
  <div class="split" id="split-left" role="separator" aria-orientation="vertical" aria-label="Resize the toolbox" tabindex="0"></div>
  <section id="center" aria-label="Code"><div id="doc-tabs" role="tablist" aria-label="Open sheets"></div>
   <div id="sheet"><div id="scroll" tabindex="0" role="region" aria-label="Programming sheet"><svg id="board" role="group" aria-label="Programming sheet"><defs><pattern id="grid" width="12" height="12" patternUnits="userSpaceOnUse"><path d="M0 0h1v1H0zM3 0h1v1H3zM6 0h1v1H6zM9 0h1v1H9zM0 3h1v1H0zM0 6h1v1H0zM0 9h1v1H0z"/></pattern></defs><rect id="page" width="100%" height="100%"/><rect id="dots" width="100%" height="100%" fill="url(#grid)"/><g id="wires"></g><g id="blocks"></g><g id="over"></g></svg></div><svg id="overview" aria-hidden="true" hidden></svg><p id="idle" hidden>This logic is not currently executed by the device</p></div>
   <div class="split flat" id="split-low" role="separator" aria-orientation="horizontal" aria-label="Resize the output panes" tabindex="0"></div>
   <section id="low" aria-label="Output panes"><div id="low-body" role="region" aria-label="Output" tabindex="0"></div><div id="low-tabs" role="tablist" aria-label="Output panes"></div></section>
  </section>
  <div class="split" id="split-right" role="separator" aria-orientation="vertical" aria-label="Resize the right pane" tabindex="0"></div>
  <aside id="right" aria-label="Properties, Project Explorer, I/O and Help"><div class="pane"><div id="tabs" role="tablist" aria-label="Properties, Project Explorer, I/O and Help"></div><div id="panel" role="tabpanel" tabindex="0" aria-label="Properties"></div></div></aside>
 </main>
 <div id="status"><span id="note" role="status"></span><span id="lamps"></span></div>
 <nav id="phone" aria-label="Panes">${PHONE.map(([id,label,d])=>`<button type="button" data-pane-go="${id}"><svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path class="p-s" d="${d}"/></svg>${label}</button>`).join('')}</nav>
</div>
<div id="tip" hidden></div><div id="menu" role="menu" hidden></div><div id="submenu" role="menu" hidden></div><div id="toast" role="status" hidden></div><input type="file" id="file" accept=".json,application/json" aria-label="Import a project or a piece of code" hidden>
${noticeDialog('gfx')}
<noscript><p>The simulator needs JavaScript. It runs only in your browser and sends nothing anywhere.</p></noscript>
<script>${js}</script></body></html>
`;
}
