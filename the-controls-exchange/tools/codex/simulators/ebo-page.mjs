// Builds schneider-ebo-simulator.html: one self-contained page from the files in this folder, under the site's strict browser policy.
import fs from 'node:fs';
import {contentSecurityPolicy,normalizeLf} from '../security.mjs';
import {THEME_BOOT} from '../theme.mjs';
import {NOTICE_CSS,NOTICE_JS,noticeDialog,simulatorDescription,simulatorHeading,simulatorLine,simulatorName} from './notice.mjs';

export const EBO_FILE='schneider-ebo-simulator.html';
const BASE='https://albertmontilla472-creator.github.io/the-controls-exchange/';
const TITLE=simulatorName('ebo'),DESCRIPTION=simulatorDescription('ebo','Practice Schneider EcoStruxure Building Operation programming in your browser: function block diagrams with simulation mode, Script (Plain English) with a debugger, bindings and binding templates, IO modules, schedules and alarms.');
const read=file=>normalizeLf(fs.readFileSync(new URL(file,import.meta.url),'utf8'));
export const EBO_ENGINE=['ebo-expr.js','ebo-blocks.js','ebo-program.js','ebo-script.js','ebo-station.js','ebo-binding.js','irm-route.js','ebo-draw.js','ebo-programs.js','ebo-examples.js'];
const FILES=[...EBO_ENGINE,'ebo-icons.js','ebo-core.js','ebo-help.js','ebo-bind.js','ebo-ws.js','ebo-fbe.js','ebo-se.js','ebo-side.js','ebo-app.js'];
const MARK='<svg class="cx" viewBox="0 0 128 128" aria-hidden="true"><path class="cx-c" d="M83 25H47L23 49V79L47 103H83" fill="none" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path class="cx-x" d="M76 47L108 79M108 47L76 79" fill="none" stroke-width="11" stroke-linecap="round"/></svg>';

export function buildEboPage({version}){
 const css=read('ebo-sim.css')+'\n'+NOTICE_CSS,js='(()=>{\n'+FILES.map(read).join('\n')+'})();\n'+NOTICE_JS,csp=contentSecurityPolicy({scripts:[THEME_BOOT,js],styles:[css]});
 if(/<\/script/i.test(js))throw Error('The simulator script would end its own tag');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#d52e24"><meta name="robots" content="index,follow"><title>${TITLE} | The Controls Exchange</title><meta name="description" content="${DESCRIPTION}"><link rel="canonical" href="${BASE}${EBO_FILE}"><meta property="og:type" content="website"><meta property="og:site_name" content="The Controls Exchange"><meta property="og:title" content="${TITLE} | Free BAS Learning"><meta property="og:description" content="${DESCRIPTION}"><meta property="og:url" content="${BASE}${EBO_FILE}"><meta property="og:image" content="${BASE}controls-exchange-share-2.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="An open control panel with four lit controllers next to the words The Controls Exchange, Free BAS learning, by Smarty.ctrl."><meta name="twitter:card" content="summary_large_image"><meta name="twitter:card" content="summary_large_image"><link rel="icon" type="image/svg+xml" href="controls-exchange-mark.svg?v=${version}"><script>${THEME_BOOT}</script><style>${css}</style></head><body data-win="ws" data-pane="work">
<a class="skip" href="#stage">Skip to the work area</a>
<header class="title">${MARK}${simulatorHeading('ebo')}<p>${simulatorLine('ebo')}</p><button type="button" class="tb" id="theme" aria-label="Switch between light and dark" title="Light or dark"><svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path class="i-f steel" d="M13.4 9.8A6 6 0 0 1 6.2 2.6 6 6 0 1 0 13.4 9.8z"/></svg></button><a href="./" aria-label="The Controls Exchange"><span class="long">The Controls Exchange</span><span class="short">Home</span></a></header>
<div class="taskrow"><nav id="taskbar" aria-label="Open windows"></nav><button type="button" id="side-open" aria-pressed="true" title="Simulator pane: I/O and Help">Simulator</button></div>
<main id="work"><div id="stage" tabindex="-1"><section class="win" id="win-ws" aria-label="WorkStation"></section><section class="win" id="win-fbe" aria-label="Function Block Editor" hidden></section><section class="win" id="win-se" aria-label="Script Editor" hidden></section></div><div class="split" id="side-split" role="separator" aria-orientation="vertical" aria-label="Resize the Simulator pane" tabindex="0"></div><aside id="side" aria-label="Simulator"></aside></main>
<nav id="phone" aria-label="Panes">${[['tree','Tree','M3 2v11h4M3 6h4M7 4.4h6.6v3.2H7zM7 11.4h6.6v3.2H7z'],['work','Work Area','M1.8 2.6h12.4v10.8H1.8zM1.8 5.4h12.4'],['side','Simulator','M2 2.6h12v8.4H2zM5 13.6h6M4.4 8.4 7 5.6l2 1.6 2.6-2.4']].map(([id,label,d])=>`<button type="button" data-go="${id}" aria-pressed="${id==='work'}"><svg class="ic" viewBox="0 0 16 16" aria-hidden="true"><path class="i-s cur" d="${d}"/></svg>${label}</button>`).join('')}</nav>
<div id="menu" role="menu" hidden></div><div id="submenu" role="menu" hidden></div><dialog id="dialog" aria-labelledby="dlg-title"></dialog><div id="toast" role="status" hidden></div><input type="file" id="file" accept=".json,application/json" aria-label="Open a practice file" hidden>
${noticeDialog('ebo')}
<noscript><p>The simulator needs JavaScript. It runs only in your browser and sends nothing anywhere.</p></noscript>
<script>${js}</script></body></html>
`;
}
