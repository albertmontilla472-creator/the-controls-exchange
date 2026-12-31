// Builds the troubleshooting guide (edition 6.51): pick what you see, answer one question after the other, the first no is the cause.
import fs from 'node:fs';
import {contentSecurityPolicy,normalizeLf,safeExternalUrl} from '../security.mjs';
import {withDark,THEME_BOOT} from '../theme.mjs';
import {toolHeader,TOOL_FIND_CSS} from '../tool-frame.mjs';
import {iconMarkup,ICON_DEFS} from '../icons.mjs';
import {PROBLEMS,GROUPS,GUIDE_LESSONS} from './problems.mjs';
import {PATTERNS} from '../trends/patterns.mjs';
import {CASES} from '../command/cases.mjs';
import {CALCULATORS} from '../calculators/calc-page.mjs';
import {WORDS as WIRES} from '../wiring/wiring-words.mjs';
import {SYSTEMS} from '../points/points.mjs';
import {withWords,usedTips,TIPS_CSS,TIPS_JS} from '../words/tips.mjs';

export const GUIDE_FILE='troubleshooting.html';
const BASE='https://albertmontilla472-creator.github.io/the-controls-exchange/',read=file=>normalizeLf(fs.readFileSync(new URL(file,import.meta.url),'utf8'));
const e=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Numbers and their units stay on one line.
const units=line=>e(line).replace(/(\d) (?=V\b|°F|psi|Hz|ohms|percent|feet|inches|minutes|ppm)/g,'$1\u00a0');
export const SCENES={ahu:['air-handler','air-handler',452,'Air handler'],rtu:['rooftop-unit','rooftop-unit',612,'Rooftop unit'],vav:['vav-box','vav-box',570,'VAV box and its room'],fcu:['fan-coil','fan-coil',570,'Fan coil unit and its room'],erv:['energy-recovery','erv',558,'Energy recovery ventilator'],plant:['chilled-water-plant','water-plant',570,'Chilled water plant'],pump:['pump-and-drive','pump',570,'Pump and drive'],hot:['hot-water-plant','hot-plant',575,'Hot water plant'],bus:['mstp-bus','mstp-bus',575,'MS/TP bus'],loop:['control-loop','control-loop',575,'Control loop'],io:['inputs-and-outputs','io-board',575,'Input and output board'],net:['building-network','building-network',600,'Building network']};
// places.json comes from the 3D trainers: node the-controls-exchange/tools/word-places.js
export const {places:PLACES,faults:FAULTS}=JSON.parse(read('places.json'));
const SCENE_ICONS={ahu:'seq-ahu',rtu:'rooftop-unit',vav:'seq-zone',fcu:'fan-coil',erv:'seq-ahu',plant:'seq-chiller',pump:'seq-chiller',hot:'seq-boiler',bus:'wire-bus',loop:'prog-loop',io:'wire-sensor',net:'net-ip'};
export const IDS=GROUPS.flatMap(g=>g[1]);
export function linkOf(key){
 const [kind,rest]=key.split(':'),[scene,part]=rest.split('/'),need=(value)=>{if(!value)throw new Error('Troubleshooting guide: unknown link '+key);return value;};
 if(kind==='fault')return [SCENE_ICONS[scene],'See this fault in 3D: '+need(FAULTS[scene]?.[part]),`index.html#${SCENES[scene][0]}/fault-${part}`];
 if(kind==='wire')return ['wiring-diagrams','Wiring diagram: '+need(WIRES[rest]).name,'wiring-diagrams.html#'+rest];
 if(kind==='slot')return ['command-rack','Who is in command: '+need(CASES[rest]).name,'who-is-in-command.html#'+rest];
 if(kind==='trend')return ['trend-patterns','Trend pattern: '+need(PATTERNS[rest]).name,'trend-patterns.html#'+rest];
 if(kind==='calc')return ['field-calc','Calculator: '+need(CALCULATORS[rest]).name,'field-calculators.html#'+rest];
 if(kind==='test')return ['points-list','How to test it: '+need(SYSTEMS.find(s=>s.id===scene)?.places.find(p=>p.id===part)).name,`points-list.html#${scene}/checkout/${part}`];
 if(kind==='go')return ['troubleshooting','Go to: '+need(PROBLEMS[rest]).name,'#'+rest];
 throw new Error('Troubleshooting guide: unknown kind of link '+key);
}
const TICK='<svg class="tick" viewBox="0 0 28 28" aria-hidden="true"><path d="M8 14.5l4.2 4.2L20 10"/></svg>';
export function buildGuidePage({version,items}){
 const title='Troubleshooting guide',description='A room is too cold, the fan does not run or a controller is offline. Pick what you see and answer one question after the other. A 3D picture shows where to look, and the first no is the cause.';
 const used=[...new Set(Object.values(PROBLEMS).flatMap(p=>p.steps.map(s=>s[3])))],places={};for(const at of used){const [scene,part]=at.split('/'),s=PLACES[scene]?.[part];if(!s)throw new Error('Troubleshooting guide: unknown place '+at);(places[scene]??={})[part]=s;}
 const css=withDark(read('guide.css')+TIPS_CSS+TOOL_FIND_CSS,read('dark.css')),script=marked=>'(()=>{\nconst Title='+JSON.stringify(title+' for HVAC and building automation | The Controls Exchange')+',Places='+JSON.stringify(places)+',Links='+JSON.stringify(Object.fromEntries(Object.entries(SCENES).map(([id,s])=>[id,s[0]])))+',Tips='+JSON.stringify(usedTips(marked))+';\n'+read('ui.js')+TIPS_JS+'})();',byId=new Map(items.map(r=>[r.id,r]));
 const lesson=id=>{const r=byId.get(id);if(!r)throw new Error('Troubleshooting guide: unknown lesson '+id);return `<li><a href="${e(safeExternalUrl(r.url))}" target="_blank" rel="noopener noreferrer">${e(r.title)}<span class="sr-only"> (opens in a new tab)</span></a> <span>${e(r.provider)}</span></li>`;};
 const links=keys=>keys.length?`<ul class="links">${keys.map(linkOf).map(([icon,text,href])=>`<li><a href="${href}">${iconMarkup(icon)}<span>${e(text)}</span></a></li>`).join('')}</ul>`:'';
 const pictures={'Rooms':'vav-box','Air handler':'air-handler','Rooftop unit':'rooftop-unit','Fan coil unit':'fan-coil','Energy recovery ventilator':'energy-recovery','Chilled and hot water':'hot-water-plant','Controller and network':'mstp-bus'};
 const start=GROUPS.map(([name,ids])=>`<section class="group"><img src="icons/scene-${pictures[name]}-s.webp" width="168" height="106" alt=""><div><h2>${name}</h2><ul>${ids.map(id=>`<li><a id="link-${id}" href="#${id}">${e(PROBLEMS[id].name)}</a></li>`).join('')}</ul></div></section>`).join('');
 const problems=IDS.map(id=>{
  const p=PROBLEMS[id],scenes=[...new Set(p.steps.map(s=>s[3].split('/')[0]))],first=scenes[0];
  const frames=scenes.map(s=>{const [,file,h,name]=SCENES[s];return `<div class="frame" data-scene="${s}" data-ratio="${(1000/h).toFixed(3)}"><img src="icons/${file}-1000.webp" srcset="icons/${file}-1000.webp 1000w, icons/${file}-2000.webp 2000w" sizes="(max-width:859px) 160vw, 950px" width="1000" height="${h}" alt="${e(name)}" loading="lazy" decoding="async"><span class="ring" aria-hidden="true"></span></div>`;}).join('');
  // A word is marked once in a problem, at the first question that needs it.
  const mark=withWords(p.name,{},12);
  const steps=p.steps.map((s,i)=>`<li class="step" data-at="${s[3]}">${TICK}<h3>${e(s[0])}</h3><button type="button" class="back" hidden>Look again<span class="sr-only"> at question ${i+1}</span></button><p class="how">${mark(units(s[1]))}</p><div class="answers"><button type="button" data-answer="yes">Yes</button><button type="button" data-answer="no" aria-pressed="false">No</button></div><div class="cause"><h4>${/^Do this first\. /.test(s[2])?'Do this first':'If not, this is the cause'}</h4><p>${mark(units(s[2].replace(/^Do this first\. /,'')))}</p>${links(s[4])}<button type="button" data-answer="yes" class="on">${i<p.steps.length-1?'Not solved? Go to the next question':'Not solved? See what is left'}</button></div></li>`).join('');
  return `<article class="problem" id="${id}" data-id="${id}"><p class="up"><a href="#">All problems</a></p><h2>${e(p.name)}</h2><p class="about">${e(p.about)}</p>${p.safe?`<p class="safe"><strong>Stay safe.</strong> ${units(p.safe)}</p>`:''}<div class="work"><div class="seen"><div class="view" data-first="${first}">${frames}</div><p class="caption"><a class="place" href="index.html#${SCENES[first][0]}">${e(SCENES[first][3])} in 3D</a></p></div><div class="ask"><ol class="steps">${steps}</ol><section class="end">${TICK}<h3>Still not solved?</h3><p>${units(p.end)}</p></section><p class="tools"><button type="button" data-again hidden>Start again</button><button type="button" data-print>Print all questions</button></p></div></div></article>`;
 }).join('');
 // Without scripts every problem stands on the page. With them the problems are hidden from the first moment, so that a slow phone does not fetch pictures nobody sees.
 const early="{const r=document.documentElement;r.classList.add('is-early');addEventListener('load',()=>r.classList.remove('is-early'))}";
 const js=script(problems),csp=contentSecurityPolicy({scripts:[THEME_BOOT,early,js],styles:[css]});
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#d52e24"><meta name="robots" content="index,follow"><title>${title} for HVAC and building automation | The Controls Exchange</title><meta name="description" content="${description}"><link rel="canonical" href="${BASE}${GUIDE_FILE}"><meta property="og:type" content="website"><meta property="og:site_name" content="The Controls Exchange"><meta property="og:title" content="${title} | Free BAS Learning"><meta property="og:description" content="${description}"><meta property="og:url" content="${BASE}${GUIDE_FILE}"><meta property="og:image" content="${BASE}controls-exchange-share-2.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="An open control panel with four lit controllers next to the words The Controls Exchange, Free BAS learning, by Smarty.ctrl."><meta name="twitter:card" content="summary_large_image"><link rel="icon" type="image/svg+xml" href="controls-exchange-mark.svg?v=${e(version)}"><script>${THEME_BOOT}</script><script>${early}</script><style>${css}</style></head><body>${ICON_DEFS}<a class="skip-link" href="#main">Skip to the guide</a>${toolHeader('troubleshooting.html',version)}<main class="page" id="main"><h1>${iconMarkup('troubleshooting')}Troubleshooting guide</h1><p class="lead" id="lead">Pick what you see. Then answer one question after the other. The picture shows where to look, and the first no is the cause.</p><div class="start" id="start" tabindex="-1">${start}</div>${problems}<h2 class="lessons-title">Learn more about it</h2><ul class="lessons">${GUIDE_LESSONS.map(lesson).join('')}</ul><p class="made">These are the usual causes in a typical system. The drawings, the manuals of the makers and the safety rules of your job come first. Nothing you choose is saved or sent.</p></main><footer class="foot"><p>Independent learning directory by Smarty.ctrl.</p><nav aria-label="Site notices"><a href="index.html#library/home">Home</a><a href="field-calculators.html">Field calculators</a><a href="wiring-diagrams.html">Wiring diagrams</a><a href="points-list.html">Points list</a><a href="trend-patterns.html">Trend patterns</a><a href="bas-words.html">BAS words</a><a href="collections.html">All collections</a><a href="privacy.html">Privacy</a><a href="terms.html">Terms and notices</a></nav></footer><script>${js}</script></body></html>`;
}
