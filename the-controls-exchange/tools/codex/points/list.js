// What belongs to a list: used by the page and by its builder.
const Points=(()=>{
 const start=system=>new Set(system.options.filter(o=>o[2]).map(o=>o[0]));
 // "a|b" one of both, "a&b" both, "!a" not a
 const fits=(rule,on)=>!rule||rule.split('|').some(part=>part.split('&').every(o=>o[0]==='!'?!on.has(o.slice(1)):on.has(o)));
 const places=(system,on)=>system.places.map(p=>({...p,rows:p.rows.filter(r=>fits(r[6],on))})).filter(p=>p.rows.length);
 const count=list=>{const n={AI:0,BI:0,AO:0,BO:0,built:0};for(const p of list)for(const r of p.rows)r[7]?n.built++:n[r[2]]++;return n;};
 const name=(front,end)=>front?front+'_'+end:end;
 return {start,fits,places,count,name};
})();
