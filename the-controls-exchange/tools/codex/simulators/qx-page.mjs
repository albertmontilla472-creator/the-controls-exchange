// Builds the QronoX simulator: one self-contained page under the site's strict browser policy.
import fs from 'node:fs';
import {contentSecurityPolicy,normalizeLf} from '../security.mjs';
import {THEME_BOOT} from '../theme.mjs';
import {NOTICE_CSS,NOTICE_JS,noticeDialog,simulatorDescription,simulatorHeading,simulatorLine,simulatorName} from './notice.mjs';

export const QX_FILE='honeywell-qronox-simulator.html';
const BASE='https://albertmontilla472-creator.github.io/the-controls-exchange/',read=file=>normalizeLf(fs.readFileSync(new URL(file,import.meta.url),'utf8'));
const MARK='<svg class="cx" viewBox="0 0 128 128" aria-hidden="true"><path class="cx-c" d="M83 25H47L23 49V79L47 103H83" fill="none" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path class="cx-x" d="M76 47L108 79M108 47L76 79" fill="none" stroke-width="11" stroke-linecap="round"/></svg>';
export const QX_SCRIPTS=['irm-icons.js','wb-core.js','qx-types.js','qx-parse.js','qx-lib.js','qx-graph.js','qx-compile.js','qx-io.js','qx-plc.js','qx-icons.js','qx-state.js','qx-online.js','qx-assist.js','qx-text.js','qx-nets.js','qx-cfc.js','qx-sfc.js','qx-decl.js','qx-programs.js','qx-help.js','qx-device.js','qx-find.js','qx-right.js','qx-ui.js'];
// The icons of the static parts come from the same drawings as the rest.
const ICONS=new Function(read('qx-icons.js')+';return QxIcons')(),art=n=>ICONS.svg(n);

export function buildQxPage({version}){
 const title=simulatorName('qronox'),description=simulatorDescription('qronox','Practice PLC programming for QronoX for free: Structured Text, FBD, Ladder, CFC and SFC as in IEC 61131-3. Write programs, plug I/O modules, log in to a simulated PCD3 controller, force values and set breakpoints. Every block has a Help page.');
 const css=['irm-sim.css','wb.css','qx.css'].map(read).join('\n')+'\n'+NOTICE_CSS,js='(()=>{\n'+QX_SCRIPTS.map(read).join('\n')+'})();\n'+NOTICE_JS,csp=contentSecurityPolicy({scripts:[THEME_BOOT,js],styles:[css]});
 if(/<\/script/i.test(js))throw Error('The simulator script would end its own tag');
 const split=(id,label,flat)=>`<div class="split${flat?' flat':''}" id="split-${id}" role="separator" aria-orientation="${flat?'horizontal':'vertical'}" aria-label="${label}" tabindex="0"></div>`;
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#d52e24"><meta name="robots" content="index,follow"><title>${title} | The Controls Exchange</title><meta name="description" content="${description}"><link rel="canonical" href="${BASE}${QX_FILE}"><meta property="og:type" content="website"><meta property="og:site_name" content="The Controls Exchange"><meta property="og:title" content="${title} | Free BAS Learning"><meta property="og:description" content="${description}"><meta property="og:url" content="${BASE}${QX_FILE}"><meta property="og:image" content="${BASE}controls-exchange-share-2.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="An open control panel with four lit controllers next to the words The Controls Exchange, Free BAS learning, by Smarty.ctrl."><meta name="twitter:card" content="summary_large_image"><meta name="twitter:card" content="summary_large_image"><link rel="icon" type="image/svg+xml" href="controls-exchange-mark.svg?v=${version}"><script>${THEME_BOOT}</script><style>${css}</style></head><body>
<a class="skip" href="#views">Skip to the editors</a>
<div id="app" class="app" data-pane="edit">
 <header id="head">${MARK}${simulatorHeading('qronox')}<p class="own">${simulatorLine('qronox')}</p><button type="button" id="theme" aria-label="Switch between light and dark" title="Light or dark"><svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path class="p-f" d="M13.4 9.8A6 6 0 0 1 6.2 2.6 6 6 0 1 0 13.4 9.8z"/></svg></button><a href="./"><span class="long">The Controls Exchange</span><span class="short">Home</span></a></header>
 <div id="win-t">${art('qx')}<span id="title-t"></span></div>
 <nav id="menubar" aria-label="Menu"></nav>
 <div class="tb-row" id="bar" role="toolbar" aria-label="Toolbar"></div><div class="tb-row" id="bar2" role="toolbar" aria-label="Tools of the editor" hidden></div>
 <main class="work">
  <section id="side" aria-labelledby="side-t"><div class="ph"><span id="side-t">Devices</span></div><div id="tree" class="tree" role="tree" aria-labelledby="side-t"></div><div class="btabs" id="side-tabs" role="group" aria-label="Trees"><button type="button" data-side="pous" aria-pressed="false">${art('project')}POUs</button><button type="button" data-side="devices" aria-pressed="true">${art('device')}Devices</button></div></section>
  ${split(1,'Resize the tree')}
  <section id="mid" aria-label="Editors"><div id="tabrow"><div id="tabs" role="group" aria-label="Open editors"></div><button type="button" id="tab-list" aria-label="List of open editors" title="List of open editors" aria-haspopup="menu"></button></div><div id="views" tabindex="-1"></div><p id="none" hidden>Double-click an object in the tree to open it.</p></section>
  ${split(2,'Resize the ToolBox')}
  <section id="box" aria-labelledby="box-t"><div class="ph"><span id="box-t">ToolBox</span><button type="button" id="box-x" aria-label="Close the ToolBox" title="Close">×</button></div><div id="box-body"></div></section>
  ${split(4,'Resize the lists at the bottom',true)}
  <section id="low" aria-labelledby="low-t"><div class="ph"><span id="low-t">Messages</span><button type="button" id="low-x" aria-label="Open or close the lists" aria-expanded="true"></button></div><div id="low-body"></div><div class="btabs" id="low-tabs" role="group" aria-label="Lists"></div></section>
  ${split(3,'Resize the right side')}
  <aside id="right" aria-label="I/O, Examples and Help"><div id="right-tabs" role="tablist" aria-label="I/O, Examples and Help"></div><div id="panel" role="tabpanel" tabindex="0"></div></aside>
 </main>
 <div id="foot"><div id="status" aria-label="Status bar" role="group"></div><select id="zoom" aria-label="Size of the drawing">${[25,50,75,100,125,150,200,300,400].map(z=>`<option value="${z}">${z} %</option>`).join('')}</select></div>
 <nav id="phone" aria-label="Panes">${[['tree','Tree','device'],['edit','Editor','prg'],['io','I/O','io'],['help','Help','help']].map(([id,label,icon])=>`<button type="button" data-pane-go="${id}">${art(icon)}${label}</button>`).join('')}</nav>
</div>
<div id="print"></div><div id="found" hidden></div><div id="pick" role="listbox" aria-label="Suggestions" hidden></div><div id="menu" role="menu" hidden></div><div id="submenu" role="menu" hidden></div><div id="toast" role="status" hidden></div><input type="file" id="file" accept=".json,application/json" aria-label="Open a project file" hidden>
${noticeDialog('qronox')}
<noscript><p>The simulator needs JavaScript. It runs only in your browser and sends nothing anywhere.</p></noscript>
<script>${js}</script></body></html>
`;
}
