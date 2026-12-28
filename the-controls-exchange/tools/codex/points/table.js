// One body of the table: a place with its number, and the points that are wired there.
const Table=(system,list,front,check)=>{
 const e=v=>String(v??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])).replace(/(\d) (?=(V|mA|°F)(\W|$))/g,'$1\u00a0');
 const test=r=>{const all=Checks[system.id];return all[r[1]+'/'+r[2]]||all[r[1]];};
 return '<tbody>'+list.map((p,i)=>p.rows.map((r,j)=>{
  const full=Points.name(front,r[1]);
  return `<tr data-place="${p.id}"${j?'':' class="first"'}>${j?'':`<th scope="rowgroup" rowspan="${p.rows.length}"><b${p.x==null?' class="off"':''}>${i+1}</b><span>${e(p.name)}</span></th>`}<td class="point">${e(r[0])}</td><td class="name"><a href="bas-words.html#name=${encodeURIComponent(full)}">${e(full).replace(/_/g,'_<wbr>')}</a></td><td class="type"><abbr class="kind ${r[2][1]==='I'?'in':'out'}" title="${Kinds[r[2]][0]}">${r[2]}</abbr></td>${check?`<td class="how">${e(test(r)[0])}${test(r)[2]?' <strong class="stops">Stops equipment.</strong>':''}</td><td class="good">${e(test(r)[1])}</td><td class="fill"></td><td class="fill small"></td><td class="fill"></td></tr>`:`<td class="signal">${r[4]?`<a href="wiring-diagrams.html#${r[4]}">${e(r[3])}<span class="sr-only">, how to wire it</span></a>`:e(r[3])}</td><td class="why">${e(r[5])}</td></tr>`}`;
 }).join('')).join('')+'</tbody>';
};
