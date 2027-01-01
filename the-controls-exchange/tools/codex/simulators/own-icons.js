// The icons of The Controls Exchange for what stands in the Nav tree of the site as well: Station, Config, Drivers, Alarms and Schedules
// (Albert, December 31, 2026). Everything else keeps its own icon. own-icons.mjs fills in the places of the sheets with the twelve steps.
const OwnIcons=(()=>{
 const PLACE={/* places */},calm=matchMedia('(prefers-reduced-motion: reduce)'),kept=new Map(),{make}=SimIcons;
 // A row that is drawn again (slot) keeps its picture, so that nothing flickers and a movement goes on.
 function art(name,slot){
  if(kept.has(slot))return kept.get(slot);const svg=make('svg',{viewBox:'0 0 16 16',class:'ic own','aria-hidden':'true',focusable:'false'});
  svg.append(make('image',{href:'icons/icon-'+name+'.webp',width:16,height:16,'data-n':PLACE[name]}));if(slot)kept.set(slot,svg);return svg;
 }
 // Once, when you point at the row or tap it: the same twelve steps as on the site.
 function play(svg){
  const rest=svg?.firstChild;if(!rest||calm.matches||rest.nextSibling)return;const n=+rest.dataset.n,move=make('image',{href:'icons/nav-icons-'+(Math.floor(n/20)+1)+'.webp',x:-.5-17*(n%20),y:-.5,width:340,height:204});
  move.addEventListener('load',()=>{rest.style.visibility='hidden';const run=move.animate([{transform:'none'},{transform:'translateY(-204px)'}],{duration:960,easing:'steps(12)',id:'i-steps'});run.onfinish=run.oncancel=()=>{rest.style.visibility='';move.remove();};},{once:true});
  move.addEventListener('error',()=>move.remove(),{once:true});rest.after(move);
 }
 const HOST='.row,.doc-tab';let over=null,wait=0;
 document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const host=e.target.closest?.(HOST),key=host?.dataset.key||host;if(key===over)return;over=key;clearTimeout(wait);if(host)wait=setTimeout(()=>play(host.querySelector('.own')),70);},{passive:true});
 document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')play(e.target.closest?.(HOST)?.querySelector('.own'));},{passive:true});
 return {art};
})();
