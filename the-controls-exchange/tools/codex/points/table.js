// One body of the table: a place with its number, and the points that are wired there.
const Table=(system,list,front,check,done={})=>{
 const e=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/(\d) (?=(V|mA|°F)(\W|$))/g,'$1\u00a0');
 const test=r=>{const all=Checks[system.id];return all[r[1]+'/'+r[2]]||all[r[1]];};
 // what somebody typed stays exactly as it is
 const word={1:'Passed',0:'Failed'},own=v=>String(v).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const result=(r,name)=>{const key=r[1]+'/'+r[2],[ok='',value='',note='']=done[key]||[],on=ok!==''||value||note;
  return `<td class="result${on?' is-open':''}" data-key="${e(key)}"><div class="ok" role="group" aria-label="${e(name)}">${[[1,'Passed'],[0,'Failed']].map(([v,t])=>`<button type="button" data-ok="${v}" aria-pressed="${ok===v}">${t}</button>`).join('')}</div><textarea data-found="1" rows="1" maxlength="80" autocomplete="off" aria-label="Value found, ${e(name)}" placeholder="Value found">${own(value)}</textarea><textarea data-found="2" rows="1" maxlength="500" autocomplete="off" aria-label="Note, ${e(name)}" placeholder="Note">${own(note)}</textarea></td><td class="fill">${own(value)}</td><td class="fill small${ok===0?' is-bad':''}">${word[ok]||''}</td><td class="fill notes">${own(note)}</td>`;};
 return '<tbody>'+list.map((p,i)=>p.rows.map((r,j)=>{
  const full=Points.name(front,r[1]);
  return `<tr data-place="${p.id}"${j?'':' class="first"'}>${j?'':`<th scope="rowgroup" rowspan="${p.rows.length}"><b${p.x==null?' class="off"':''}>${i+1}</b><span>${e(p.name)}</span></th>`}<td class="point">${e(r[0])}</td><td class="name"><a href="bas-words.html#name=${encodeURIComponent(full)}">${e(full).replace(/_/g,'_<wbr>')}</a></td><td class="type"><abbr class="kind ${r[2][1]==='I'?'in':'out'}" title="${Kinds[r[2]][0]}">${r[2]}</abbr></td>${check?`<td class="how">${e(test(r)[0])}${test(r)[2]?' <strong class="stops">Stops equipment.</strong>':''}</td><td class="good">${e(test(r)[1])}</td>${result(r,r[0])}</tr>`:`<td class="signal">${r[4]?`<a href="wiring-diagrams.html#${r[4]}">${e(r[3])}<span class="sr-only">, how to wire it</span></a>`:e(r[3])}</td><td class="why">${e(r[5])}</td></tr>`}`;
 }).join('')).join('')+'</tbody>';
};
