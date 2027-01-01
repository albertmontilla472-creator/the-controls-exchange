// Builds the PPCL simulator: one self-contained page under the site's strict browser policy.
import fs from 'node:fs';
import {contentSecurityPolicy,normalizeLf} from '../security.mjs';
import {THEME_BOOT} from '../theme.mjs';
import {NOTICE_CSS,NOTICE_JS,noticeDialog,simulatorDescription,simulatorHeading,simulatorLine,simulatorName} from './notice.mjs';
import {MODE_SWITCH_CSS,modeSwitch} from '../mode-switch.mjs';

export const PPCL_FILE='siemens-ppcl-simulator.html';
const BASE='https://albertmontilla472-creator.github.io/the-controls-exchange/',read=file=>normalizeLf(fs.readFileSync(new URL(file,import.meta.url),'utf8'));
const MARK='<svg class="cx" viewBox="0 0 128 128" aria-hidden="true"><path class="cx-c" d="M83 25H47L23 49V79L47 103H83" fill="none" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path class="cx-x" d="M76 47L108 79M108 47L76 79" fill="none" stroke-width="11" stroke-linecap="round"/></svg>';
export const PPCL_SCRIPTS=['irm-icons.js','wb-core.js','ppcl-lang.js','ppcl-engine.js','ppcl-programs.js','ppcl-help.js','ppcl-term.js','ppcl-icons.js','ppcl-state.js','ppcl-edit.js','ppcl-assist.js','ppcl-points.js','ppcl-right.js','ppcl-ui.js'];
// The icons of the static parts come from the same drawings as the rest.
const ICONS=new Function(read('ppcl-icons.js')+';return PpclIcons')(),art=n=>ICONS.svg(n);
const bar=(name,label,icon)=>`<button type="button" class="bar" ${name?`data-nav="${name}" aria-expanded="false" aria-controls="sec-${name}"`:'disabled title="Not part of this simulator"'}>${art(icon)}${label}</button>`;
const tile=(label,icon,open)=>`<button type="button" ${open?`data-open="${open}"`:'disabled title="Not part of this simulator"'}>${art(icon)}${label}</button>`;
const button=(id,label,extra='')=>`<button type="button" class="b" id="btn-${id}"${extra}>${label}</button>`;

export function buildPpclPage({version}){
 const title=simulatorName('ppcl'),description=simulatorDescription('ppcl','Practice Siemens PPCL for free. Write programs line by line, enable the lines, watch the trace bits and command points on a simulated panel. Every statement has a Help page.');
 const css=['irm-sim.css','wb.css','ppcl.css'].map(read).join('\n')+'\n'+MODE_SWITCH_CSS+'\n'+NOTICE_CSS,js='(()=>{\n'+PPCL_SCRIPTS.map(read).join('\n')+'})();\n'+NOTICE_JS,csp=contentSecurityPolicy({scripts:[THEME_BOOT,js],styles:[css]});
 if(/<\/script/i.test(js))throw Error('The simulator script would end its own tag');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#d52e24"><meta name="robots" content="index,follow"><title>${title} | The Controls Exchange</title><meta name="description" content="${description}"><link rel="canonical" href="${BASE}${PPCL_FILE}"><meta property="og:type" content="website"><meta property="og:site_name" content="The Controls Exchange"><meta property="og:title" content="${title} | Free BAS Learning"><meta property="og:description" content="${description}"><meta property="og:url" content="${BASE}${PPCL_FILE}"><meta property="og:image" content="${BASE}controls-exchange-share-2.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="An open control panel with four lit controllers next to the words The Controls Exchange, Free BAS learning, by Smarty.ctrl."><meta name="twitter:card" content="summary_large_image"><meta name="twitter:card" content="summary_large_image"><link rel="icon" type="image/svg+xml" href="controls-exchange-mark.svg?v=${version}"><script>${THEME_BOOT}</script><style>${css}</style></head><body>
<a class="skip" href="#source">Skip to the program</a>
<div id="app" class="app" data-pane="code">
 <header id="head">${MARK}${simulatorHeading('ppcl')}<p class="own">${simulatorLine('ppcl')}</p><div id="lamps" role="toolbar" aria-label="Status"></div><div id="who"><span>Logged in as Visitor | <span id="date"></span></span><div><button type="button" class="lnk" id="silence" disabled title="Not part of this simulator">Silence</button><button type="button" class="lnk" id="setup">Setup</button>${modeSwitch}<a href="./"><span class="long">The Controls Exchange</span><span class="short">Home</span></a></div></div></header>
 <main class="work">
  <section id="side" aria-label="Navigation">${bar('points','Device/Points','devices')}<div class="sec" id="sec-points"><label class="find1">Search:<input id="nav-find" type="search" placeholder="Name or type" autocomplete="off" spellcheck="false"></label><div id="nav" class="tree" role="tree" aria-label="Devices and points"></div></div>${bar('','Graphics','graphics')}${bar('','Reporting','reporting')}${bar('','Trending','trending')}${bar('','Scheduling','scheduling')}${bar('create','Create/Edit','create')}<div class="sec" id="sec-create" hidden><div class="tiles">${tile('PPCL','program','ppcl')}${tile('Point','ana','points')}${tile('HMI Terminal','terminal','term')}${tile('Trend','trending')}${tile('Schedule','scheduling')}${tile('Calendar','time')}${tile('Command','command')}${tile('Notification Class','warn')}</div></div>${bar('','System Configuration','config')}</section>
  <div class="split" id="split-1" role="separator" aria-orientation="vertical" aria-label="Resize the navigation" tabindex="0"></div>
  <section id="main" aria-label="Editors"><div id="views" role="group" aria-label="Open editors"></div>
   <div class="view" id="view-ppcl" role="region" aria-label="PPCL Editor"><div id="ed-left"><button type="button" id="dev-head" aria-expanded="true" aria-controls="dev-tree"><span></span></button><div id="dev-tree" class="tree" role="tree" aria-label="Device"></div><div class="pls" id="progs" role="group" aria-label="Programs"></div><div class="pm"><button type="button" class="b" id="prog-add" aria-label="New program" title="New program">+</button><button type="button" class="b" id="prog-del" aria-label="Delete the marked programs" title="Delete the marked programs">−</button></div></div>
    <div class="split" id="split-2" role="separator" aria-orientation="vertical" aria-label="Resize the program list" tabindex="0"></div>
    <div id="ed"><div id="ed-top"><div><h2>PPCL Editor</h2><p id="now"></p></div><div class="r"><input type="search" id="prog-find" placeholder="Search PPCL program…" aria-label="Search PPCL program" autocomplete="off" spellcheck="false"><label><span>Priority:</span><input id="prio" readonly tabindex="-1" aria-label="Priority of the program"></label></div></div>
     <div id="tools">${button('side','Programs',' aria-expanded="false"')}${button('refresh','Refresh')}<span class="grow"></span>${button('enable','Enable')}${button('disable','Disable')}${button('delete','Delete')}${button('trace','Clear Trace')}${button('import','Import')}${button('export','Export')}${button('print','Print')}${button('find','Find/Replace')}${button('settings','Settings')}</div>
     <div id="ed-body"><div id="ed-refs"><button type="button" class="bar" id="bar-refs" aria-controls="box-refs">Referenced Points</button><div id="box-refs" role="group" aria-label="Referenced Points"></div><button type="button" class="bar" id="bar-cmds" aria-controls="box-cmds">Commands</button><div id="box-cmds" class="tree" role="tree" aria-label="Commands" hidden></div></div>
      <div class="split" id="split-3" role="separator" aria-orientation="vertical" aria-label="Resize the referenced points" tabindex="0"></div>
      <div id="ed-main"><div id="code"><span id="probe" aria-hidden="true">0000000000000000000000000000000000000000</span><div id="code-box"><div id="gut-box"><div id="gutter" aria-hidden="true"></div><button type="button" id="bubble" aria-label="PPCL Assist" title="PPCL Assist">${art('bubble')}</button></div><div id="text"><pre id="paint" aria-hidden="true"></pre><textarea id="source" aria-label="Program text" wrap="off" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea></div></div></div>
       <div class="split flat" id="split-5" role="separator" aria-orientation="horizontal" aria-label="Resize the error list" tabindex="0"></div>
       <div id="err-box" tabindex="0" role="region" aria-label="Errors"><table class="grid"><thead><tr><th>PPCL Line</th><th>Error</th><th>Row:Column</th></tr></thead><tbody id="errors"></tbody></table></div></div></div>
     <div id="rowcol" aria-label="Row and column">1:1</div><div id="ed-foot"><button type="button" class="b" disabled title="Not part of this simulator">Update</button>${button('save','Save')}</div></div></div>
   <div class="view" id="view-points" role="region" aria-label="Point Editor" hidden></div><div class="view" id="view-term" role="region" aria-label="HMI Terminal" hidden></div><div class="view" id="no-view" hidden><p class="dim">Open an editor under Create/Edit.</p></div></section>
  <div class="split" id="split-4" role="separator" aria-orientation="vertical" aria-label="Resize the right side" tabindex="0"></div>
  <aside id="right" aria-label="I/O, Examples and Help"><div id="tabs" role="tablist" aria-label="I/O, Examples and Help"></div><div id="panel" role="tabpanel" tabindex="0"></div></aside>
 </main>
 <nav id="phone" aria-label="Panes">${[['nav','Points','devices'],['code','Editor','program'],['io','I/O','io'],['help','Help','help']].map(([id,label,icon])=>`<button type="button" data-pane-go="${id}">${art(icon)}${label}</button>`).join('')}</nav>
</div>
<div id="print"></div><div id="found" hidden></div><div id="tip" hidden></div><div id="menu" role="menu" hidden></div><div id="submenu" role="menu" hidden></div><div id="toast" role="status" hidden></div><input type="file" id="file" accept=".pcl,.txt,text/plain" aria-label="Import a PPCL program" hidden>
${noticeDialog('ppcl')}
<noscript><p>The simulator needs JavaScript. It runs only in your browser and sends nothing anywhere.</p></noscript>
<script>${js}</script></body></html>
`;
}
