// Public-only adapter for the original Codex rendering modules. Node built-ins only.
// Reads the current checkout, never the private archive; all writes require an
// explicit destination outside the checkout. Running without flags checks only.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {FIND_MARK,SITE_FIND_JS} from './site-search/site-search.mjs';
import {contentSecurityPolicy, normalizeLf, validatePublicData, validatePublicationFile} from './security.mjs';
import {buildCollectionPages} from './collection-pages.mjs';
import {withDark,stripDark,THEME_BOOT} from './theme.mjs';
import {toolHeader,TOOL_FRAME_CSS} from './tool-frame.mjs';
import {ICON_ASSETS,singleIcons} from './icons.mjs';
import {ICON_MOTION_CSS} from './icon-motion.mjs';
import {MODE_SWITCH_CSS,SKY} from './mode-switch.mjs';
import {SIMULATOR_FILE,buildSimulatorPage} from './simulators/irm-page.mjs';
import {EBO_FILE,buildEboPage} from './simulators/ebo-page.mjs';
import {SPYDER_FILE,buildSpyderPage} from './simulators/spy-page.mjs';
import {KIT_FILE,buildKitPage} from './simulators/kit-page.mjs';
import {SNAP_FILE,buildSnapPage} from './simulators/snap-page.mjs';
import {CCT_FILE,buildCctPage} from './simulators/cct-page.mjs';
import {GFX_FILE,buildGfxPage} from './simulators/gfx-page.mjs';
import {PPCL_FILE,buildPpclPage} from './simulators/ppcl-page.mjs';
import {CALC_FILE,buildCalcPage} from './calculators/calc-page.mjs';
import {WORDS_FILE,buildWordsPage} from './words/words-page.mjs';
import {TRENDS_FILE,buildTrendsPage} from './trends/trends-page.mjs';
import {WIRING_FILE,buildWiringPage} from './wiring/wiring-page.mjs';
import {POINTS_FILE,buildPointsPage} from './points/points-page.mjs';
import {GUIDE_FILE,buildGuidePage} from './guide/guide-page.mjs';
import {BRANDS_FILE,buildBrandsPage} from './brands/brands-page.mjs';
import {COMMAND_FILE,buildCommandPage} from './command/command-page.mjs';
import {SEQUENCE_FILE,buildSequencePage} from './sequence/sequence-page.mjs';
import {QX_FILE,buildQxPage} from './simulators/qx-page.mjs';
import {VISITS_JS,VISITS_CONNECT} from './visits.mjs';
import {VISITS_FILE,buildVisitsPage} from './visits-page/visits-page.mjs';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../../..');
const args=process.argv.slice(2);
const supported=new Set(['--check','--source-dir','--extract-dir','--output-dir']);
const options={};
for(let i=0;i<args.length;i++){
 const flag=args[i];if(!supported.has(flag))throw Error('Unknown option: '+flag);
 if(flag==='--check'){options.check=true;continue;}
 if(!args[i+1]||args[i+1].startsWith('--'))throw Error(flag+' needs a directory');
 options[flag.slice(2)]=path.resolve(args[++i]);
}
const read=file=>normalizeLf(fs.readFileSync(file,'utf8'));
function outsideCheckout(directory){
 const destination=path.resolve(directory),relative=path.relative(root,destination);
 if(relative===''||(!relative.startsWith('..'+path.sep)&&relative!=='..'&&!path.isAbsolute(relative)))throw Error('Output must be outside the checkout');
 fs.mkdirSync(destination,{recursive:true});
 const actual=fs.realpathSync(destination),actualRelative=path.relative(fs.realpathSync(root),actual);
 if(actualRelative===''||(!actualRelative.startsWith('..'+path.sep)&&actualRelative!=='..'&&!path.isAbsolute(actualRelative)))throw Error('Output resolves inside the checkout');
 return actual;
}
const html=read(path.join(root,'index.html'));
const style=html.match(/<style>([\s\S]*?)<\/style>/);
const dataBlock=html.match(/<script id="library-data" type="application\/json">([\s\S]*?)<\/script>/);
const appBlock=[...html.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g)].at(-1);
if(!style||!dataBlock||!appBlock)throw Error('Expected the current public workbench structure');
let template=html.replace(style[1],'CX_PUBLIC_STYLES').replace(dataBlock[1],'CX_PUBLIC_DATA').replace(appBlock[1],'CX_PUBLIC_APP');
template=template.replace(/(<meta http-equiv="Content-Security-Policy" content=")[^"]*(")/,'$1CX_PUBLIC_CSP$2');
// Edition 5.48: the head script that applies a saved dark theme before the page paints comes from theme.mjs.
template=template.replace(/(<script id="theme-boot">)[\s\S]*?(<\/script>)/,'$1CX_THEME_BOOT$2');
let css=stripDark(style[1]),js=appBlock[1],data=JSON.parse(dataBlock[1]);
if(options['source-dir']){
 const source=options['source-dir'];template=read(path.join(source,'index.template.html'));
 css=stripDark(read(path.join(source,'styles.css')));js=read(path.join(source,'app.js'));
 data=JSON.parse(read(path.join(source,'data.json')));
}
validatePublicData(data);
if(!css.includes(MODE_SWITCH_CSS)||!template.includes(SKY))throw Error('The dark mode switch of Home and the one in mode-switch.mjs differ');
if(!css.includes(ICON_MOTION_CSS.trim()))throw Error('The icon motion rules of the workbench differ from icon-motion.mjs');
if(data.items.some(resource=>Object.hasOwn(resource,'verification')||!resource.publicFree))throw Error('Use public resource data only');
if(options['extract-dir']){
 const output=outsideCheckout(options['extract-dir']);
 for(const [file,content]of [['index.template.html',template],['styles.css',css],['app.js',js],['data.json',JSON.stringify(data,null,2)+'\n']])fs.writeFileSync(path.join(output,file),content);
 console.log('Extracted public template, CSS, app and data to '+output);
}
const compact=JSON.stringify(data).replaceAll('<','\\u003c');
// Light rules from the source, then the generated dark theme (theme.mjs).
const pageCss=withDark(css);
// Edition 6.42: the page as delivered is Home. A link to another place shows "Opening" until the program has put that place there.
const PAGE_BOOT=THEME_BOOT+"(function(){var d=document.documentElement,f=function(){if(!d.hasAttribute('data-ready'))d.toggleAttribute('data-opening',!/^(#((library|home)\\/)?home)?$/.test(location.hash))};f();addEventListener('hashchange',f);var u=document.createElement('i');u.style.cssText='position:absolute;visibility:hidden;zoom:2;width:50vw;height:1px';d.append(u);if(u.getBoundingClientRect().width<innerWidth*.75)d.dataset.units='window';u.remove();"
 // Edition 6.67: what somebody taps before the program is there is remembered and done as soon as it is. After a second the page says that it is still loading.
 +"var tap=null;addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button');if(!b||d.hasAttribute('data-ready'))return;if(tap)tap.removeAttribute('aria-busy');tap=b;b.setAttribute('aria-busy','true')},true);"
 +"setTimeout(function(){if(!d.hasAttribute('data-ready'))d.setAttribute('data-loading','')},1000);"
 +"window.cxReady=function(){var b=tap;tap=null;d.removeAttribute('data-loading');if(b){b.removeAttribute('aria-busy');if(b.isConnected)b.click()}}})();";
const csp=contentSecurityPolicy({scripts:[PAGE_BOOT+VISITS_JS,compact,js],styles:[pageCss],connect:VISITS_CONNECT});
const index=template.replace(/\?v=\d+\.\d+/g,'?v='+data.release.version)
 .replace('CX_PUBLIC_CSP',()=>csp).replace('CX_PUBLIC_STYLES',()=>pageCss).replace('CX_THEME_BOOT',()=>PAGE_BOOT+VISITS_JS)
 .replace('CX_PUBLIC_DATA',()=>compact).replace('CX_PUBLIC_APP',()=>js);
const e=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const site=data.publicSite,release=data.release;
const emailLink=()=>`<a href="mailto:${e(site.creator.email)}" aria-label="Email Smarty.ctrl">${e(site.creator.email)}</a>`;
// Edition 5.48: privacy and terms use only the rules they need (legal.css), not the full workbench stylesheet.
const legalCss=withDark(read(path.join(root,'the-controls-exchange','tools','codex','legal.css'))+TOOL_FRAME_CSS);
const legalCsp=contentSecurityPolicy({scripts:[THEME_BOOT],styles:[legalCss]});
const legalPage=(kind,title)=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${legalCsp}"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer"><meta name="theme-color" content="#d52e24"><title>${e(title)} | The Controls Exchange</title><link rel="icon" type="image/svg+xml" href="controls-exchange-mark.svg?v=${e(release.version)}"><script>${THEME_BOOT}</script><style>${legalCss}</style></head><body>${toolHeader('',release.version)}<main class="legal-main"><h1>${e(title)}</h1><p class="intro-text">Updated ${e(site.updated)}</p>${site[kind].map(section=>`<section${section.id?` id="${e(section.id)}"`:""}><h2>${e(section.title)}</h2><p>${e(section.text)}</p>${section.email?`<p>${emailLink()}</p>`:""}${(section.links||[]).map(([name,url])=>`<p><a href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(name)}</a></p>`).join('')}</section>`).join('')}<footer class="footer"><span>© 2026 The Controls Exchange. Original resources belong to their publishers.</span><span><a href="privacy.html">Privacy</a> <a href="terms.html">Terms & notices</a></span></footer></main></body></html>`;
const pages=new Map([['index.html',index],['privacy.html',legalPage('privacy','Privacy notice')],['terms.html',legalPage('terms','Terms & notices')],...buildCollectionPages({data}),[SIMULATOR_FILE,buildSimulatorPage({version:data.release.version})],[EBO_FILE,buildEboPage({version:data.release.version})],[SPYDER_FILE,buildSpyderPage({version:data.release.version})],[KIT_FILE,buildKitPage({version:data.release.version})],[SNAP_FILE,buildSnapPage({version:data.release.version})],[CCT_FILE,buildCctPage({version:data.release.version})],[GFX_FILE,buildGfxPage({version:data.release.version})],[PPCL_FILE,buildPpclPage({version:data.release.version})],[QX_FILE,buildQxPage({version:data.release.version})],[CALC_FILE,buildCalcPage({version:data.release.version})],[WORDS_FILE,buildWordsPage({version:data.release.version})],[TRENDS_FILE,buildTrendsPage({version:data.release.version,items:data.items})],[WIRING_FILE,buildWiringPage({version:data.release.version,items:data.items})],[POINTS_FILE,buildPointsPage({version:data.release.version,items:data.items})],[GUIDE_FILE,buildGuidePage({version:data.release.version,items:data.items})],[BRANDS_FILE,buildBrandsPage({version:data.release.version})],[COMMAND_FILE,buildCommandPage({version:data.release.version,items:data.items})],[SEQUENCE_FILE,buildSequencePage({version:data.release.version,items:data.items})],[VISITS_FILE,buildVisitsPage({version:data.release.version})]]);
for(const [file,content]of pages)if(file.endsWith('.html')&&file!=='index.html')pages.set(file,singleIcons(file,content));
// Edition 6.58: every page counts its visits (visits.mjs), except the privacy page, the terms and Albert's own page with the numbers.
for(const [file,content]of pages)if(file.endsWith('.html')&&!['index.html','privacy.html','terms.html',VISITS_FILE].includes(file)){
 const start=THEME_BOOT+VISITS_JS+(content.includes(FIND_MARK)?SITE_FIND_JS:''),hash=text=>contentSecurityPolicy({scripts:[text]}).match(/script-src ('sha256-[^']+')/)[1],parts=[["<script>"+THEME_BOOT+"</script>","<script>"+start+"</script>"],[hash(THEME_BOOT),hash(start)],["connect-src 'none'","connect-src "+VISITS_CONNECT]];
 let page=content;for(const [from,to]of parts){if(page.split(from).length!==2)throw Error(file+' has no single place for the visit counter');page=page.replace(from,()=>to);}pages.set(file,page);
}
for(const [file,content]of pages)validatePublicationFile(file,content);
if(!options['output-dir']||options.check){
 const changed=[...pages].filter(([file,content])=>read(path.join(root,file))!==content).map(([file])=>file);
 if(changed.length)throw Error('Generated output differs; review before applying: '+changed.join(', '));
 console.log('All '+pages.size+' generated public files match the current checkout; no writes.');
}
if(options['output-dir']){
 const output=outsideCheckout(options['output-dir']);
 for(const [file,content]of pages)fs.writeFileSync(path.join(output,file),content);
 const assets=['favicon.svg','controls-exchange-icon.svg','controls-exchange-mark.svg','controls-exchange-mark-clear.svg','controls-exchange-mark-clear-dark.svg','controls-exchange-logo.svg','controls-exchange-logo-dark.svg','controls-exchange-share-2.jpg','SECURITY.md','README.md','.nojekyll',...Object.keys(ICON_ASSETS),...data.downloads.map(item=>'downloads/'+item.file)];
 for(const file of assets){
  const bytes=fs.readFileSync(path.join(root,file));
  validatePublicationFile(file,/\.(?:png|webp|jpg)$/.test(file)?bytes:bytes.toString('utf8'));
  const destination=path.join(output,file);fs.mkdirSync(path.dirname(destination),{recursive:true});fs.writeFileSync(destination,bytes);
 }
 console.log('Wrote '+(pages.size+assets.length)+' reviewed public files to '+output+'; publication is a separate step.');
}
