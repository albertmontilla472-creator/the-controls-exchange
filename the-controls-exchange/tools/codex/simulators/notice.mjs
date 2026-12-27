// Names of the simulators and the notice that they are unofficial (Albert, December 27, 2026). Every simulator page takes its title, heading, header line and opening notice from here.
import fs from 'node:fs';
import {normalizeLf} from '../security.mjs';

const read=file=>normalizeLf(fs.readFileSync(new URL(file,import.meta.url),'utf8'));
// tool: what visitors practice. short: for narrow screens. makers: who did not make or approve the page.
export const SIMULATORS={
 irm:{tool:'Honeywell IRM',short:'IRM',makers:'Honeywell'},
 spyder:{tool:'Honeywell Spyder',short:'Spyder',makers:'Honeywell'},
 qronox:{tool:'Honeywell QronoX',short:'QronoX',makers:'Honeywell or Saia-Burgess Controls'},
 ebo:{tool:'Schneider EBO',short:'EBO',makers:'Schneider Electric'},
 kit:{tool:'Niagara kitControl',short:'kitControl',makers:'Tridium'},
 snap:{tool:'Carrier Snap and ALC EIKON',short:'Snap/EIKON',makers:'Carrier or Automated Logic'},
 cct:{tool:'Johnson Controls CCT',short:'CCT',makers:'Johnson Controls'},
 gfx:{tool:'Distech EC-gfxProgram',short:'EC-gfx',makers:'Distech Controls'},
 ppcl:{tool:'Siemens PPCL',short:'PPCL',makers:'Siemens'},
};
export const simulatorName=id=>`Practice simulator for ${SIMULATORS[id].tool} (unofficial)`;
export const simulatorHeading=id=>`<h1><span class="long">${simulatorName(id)}</span><span class="short">${SIMULATORS[id].short} (unofficial)</span></h1>`;
export const simulatorLine=id=>`Practice only. Not made or approved by ${SIMULATORS[id].makers}.`;
export const simulatorDescription=(id,text)=>`${text} Unofficial: not made or approved by ${SIMULATORS[id].makers}.`;
export const NOTICE_CSS=read('notice.css');
export const NOTICE_JS=read('notice.js');
export const noticeDialog=id=>`<dialog id="unofficial" aria-labelledby="unofficial-name" aria-describedby="unofficial-text"><svg viewBox="0 0 128 128" aria-hidden="true"><path class="nc" d="M83 25H47L23 49V79L47 103H83" fill="none" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path class="nx" d="M76 47L108 79M108 47L76 79" fill="none" stroke-width="11" stroke-linecap="round"/></svg><h2 id="unofficial-name">${simulatorName(id)}</h2><div id="unofficial-text"><p><strong>${SIMULATORS[id].makers.replace(' or ',' and ')} did not make or approve this page.</strong> The Controls Exchange made it so people can practice for free.</p><p>It runs only in your browser and never connects to a real controller. Product names belong to their owners.</p></div><div class="unofficial-foot"><a href="terms.html">Terms &amp; notices</a><button type="button" autofocus>Start practicing</button></div></dialog>`;
