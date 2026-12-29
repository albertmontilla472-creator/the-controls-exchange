// The search field in the band of the tool pages and the learning collections (edition 6.60). Names come up at once, Enter opens the full search on the main page.
import fs from 'node:fs';
import {normalizeLf} from '../security.mjs';
import {normalizeControlsSearch,controlsTermMatches} from '../search-matching.mjs';
const read=file=>normalizeLf(fs.readFileSync(new URL(file,import.meta.url),'utf8')),NAMES=JSON.parse(read('names.json'));
// The kind of a name and the first part of its address are written once.
const KINDS=[],SHORT=NAMES.map(([name,kind,to,also])=>{const from=to.match(/^[a-z-]+\.html(?:#(?:library\/|docs\/)?)?/)[0],key=kind+'|'+from;if(!KINDS.includes(key))KINDS.push(key);return [name,KINDS.indexOf(key),to.slice(from.length),...(also?[also]:[])];});
export const FIND_MARK='<div class="site-find" role="search">';
const GLASS='<svg viewBox="0 0 20 20" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M12.7 12.7 17 17"/></svg>';
export const SITE_FIND=FIND_MARK+'<button type="button" class="find-open" aria-expanded="false" aria-controls="site-find-box">'+GLASS+'<span class="sr-only">Search the whole site</span></button><div class="find-box" id="site-find-box">'+GLASS+'<input id="site-find" type="search" role="combobox" aria-label="Search the whole site" aria-expanded="false" aria-controls="site-find-list" aria-autocomplete="list" placeholder="Search the whole site" maxlength="80" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search"><div class="find-list" id="site-find-list" role="listbox" aria-label="Matches" hidden></div></div></div>';
export const SITE_FIND_JS='(()=>{\n'+normalizeControlsSearch+'\n'+controlsTermMatches+'\nconst Names='+JSON.stringify(SHORT).replace(/</g,'\\u003c')+',Kinds='+JSON.stringify(KINDS.map(key=>key.split('|')))+';\n'+read('ui.js')+'})();';
export const SITE_FIND_CSS=`
.site-find{position:relative;flex:0 1 228px;min-width:150px;margin-left:auto}.site-find~.tool-row{flex:none;flex-wrap:nowrap}.find-box{position:relative}.site-find input{width:100%;height:34px;padding:0 10px 0 34px;border:1px solid #87919b;border-radius:4px;background:#fff;color:var(--ink);font:inherit;font-size:13px}.site-find input::placeholder{color:#5b6670;opacity:1}
.find-box>svg{position:absolute;left:11px;top:50%;width:15px;height:15px;margin-top:-7.5px;color:#5b6670;pointer-events:none}
.find-open{display:none;align-items:center;justify-content:center;width:40px;height:36px;padding:0;border:1px solid #aab3bc;border-radius:4px;background:#fff;color:var(--ink);cursor:pointer}
.find-list{position:absolute;z-index:30;right:0;top:calc(100% + 6px);width:380px;max-width:calc(100vw - 32px);max-height:min(430px,70vh);overflow:auto;padding:5px 0;border:1px solid #aab3bc;border-radius:6px;background:#fff;box-shadow:0 6px 18px rgba(0,0,0,.22)}.find-list a{display:block;padding:8px 14px;color:var(--ink);text-decoration:none;font-size:14px;line-height:1.35}.find-list strong{display:block;font-weight:600}.find-list small{display:block;font-size:12px;color:#5b6670}.find-list a:hover{background:#f3f6f9}.find-list [aria-selected=true]{background:#e2ebf5;box-shadow:inset 3px 0 0 var(--red)}.find-list .find-all{position:sticky;bottom:-5px;border-top:1px solid #dfe3e7;background:#fff}.find-list .find-all:hover{background:#f3f6f9}.find-list .find-all[aria-selected=true]{background:#e2ebf5}.find-all strong{font-weight:400}
@media(max-width:1239px){.site-find{flex:none;min-width:0}.find-open{display:flex}.site-find .find-box{display:none;position:absolute}.is-finding .site-find{position:static}.is-finding .brand-inner{position:relative;padding-bottom:58px}.is-finding .site-find .find-box{display:block;left:24px;right:24px;bottom:10px}.site-find input{width:100%;height:40px;font-size:16px}.find-list{left:0;right:auto;width:100%;max-width:none}}
@media(max-width:959px){.brand-inner{gap:10px}}
@media(max-width:859px){.is-finding .site-find .find-box{left:16px;right:16px}}
@media(max-width:350px){.site-find~.tool-menu summary{padding:0 10px}.brand img{display:none!important}}
@media print{.site-find{display:none}}
`;
