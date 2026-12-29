// Marks a sentence the way a technician does with a highlighter: when something happens, and the numbers to set.
const Marker=(()=>{
 const esc=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const NUMBER=/(?<![A-Za-z])((?:\d[\d.,]*\d|\d|two|five)(?: more)?)(?: (°F|psi|ppm|percent|cfm|inch(?:es)? of water|inch|inches|minutes|seconds|hours))?(?![\w])/g,FRONT=/^(?:When|If|Below|Above) .*?(?=, )/,BACK=/ (?:when|until) [^.]*(?=\.)/;
 const numbers=t=>esc(t).replace(NUMBER,(all,n,unit)=>unit?`<b class="num">${n.replace(' ','\u00a0')}\u00a0${unit.replace(/ /g,'\u00a0')}</b>`:/^\d/.test(n)&&!/more/.test(n)?`<b class="num">${n}</b>`:all);
 const split=t=>t.split(/(?<=\.) (?=[A-Z])/);
 // one sentence as parts: [text, is it a condition]
 function parts(line){
  const front=line.match(FRONT)?.[0]||'',rest=line.slice(front.length),back=rest.match(BACK);
  return [[front,1],...(back?[[rest.slice(0,back.index)+' ',0],[back[0].slice(1),1],[rest.slice(back.index+back[0].length),0]]:[[rest,0]])].filter(p=>p[0]);
 }
 const html=t=>split(t).map(line=>parts(line).map(([x,when])=>when?`<span class="when">${numbers(x)}</span>`:numbers(x)).join('')).join(' ');
 return {html,parts,split,esc};
})();
