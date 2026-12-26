// Draws logic diagrams the way the tool does: tags, blocks, state tables, lines and numbered marks for hidden lines. Everything is SVG.
const CCTDraw=(()=>{
 const T=CCT.types,G=CCTEngine,B=CCTBuild,{SIZE,isIn,isOut,isTag,sizeOf,portsOf,dy}=B,PV=G.PV,esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const pen=document.createElement('canvas').getContext('2d'),width=(t,px,bold)=>{pen.font=(bold?'bold ':'')+px+'px Arial,"Liberation Sans",Helvetica,sans-serif';return pen.measureText(t).width;};
 const cut=(t,px,max)=>{if(width(t,px)<=max)return t;let n=t.length;while(n>1&&width(t.slice(0,n)+'..',px)>max)n--;return t.slice(0,n).trimEnd()+'..';};
 const W=SIZE.w,mid=W/2,xIn=-7,xOut=W+7;
 // Where a line leaves or enters a block.
 const at=(b,port,input)=>{const y=(b.y||0)+dy(b,port,input),x=b.x||0;return isTag(b)||b.t==='state'?[x+(input?0:SIZE.edgeW),y]:[x+(input?xIn:xOut),y];};
 // ---- Warnings that the tool marks with a yellow triangle ----
 function flags(b){const t=T[b.t],out=[];if(!t)return out;
  if(t.table){const n=CCT.open(b);if(n)out.push('The table is underspecified: '+n+' combination'+(n===1?'':'s')+' without a row.');}
  return out;}
 // ---- One block ----
 // o: {linked(port,side), sel, def, green(port,side), value(port), on, active, trace}
 function block(b,o={}){
  const t=T[b.t],cls=['cb',o.sel?'sel':'',o.trace?'tr':'',o.dim?'off':''].filter(Boolean).join(' '),open=`<g class="${cls}" data-id="${esc(b.id)}" transform="translate(${b.x||0} ${b.y||0})">`,[w,h]=sizeOf(b),lit=(p,s)=>o.green?.(p,s);
  if(b.t==='text')return open+`<rect class="hit" x="-4" y="-4" width="${w+8}" height="${h+4}"/>`+(b.text||'').split('\n').map((l,k)=>`<text class="t-lab start" x="0" y="${16+k*20}">${esc(l)}</text>`).join('')+'</g>';
  if(isTag(b)){const side=isIn(b)?'o':'i',name=b.name||'',black=o.def;return open+`<path class="tag ${black?'def':isIn(b)?'yel':'cya'}${lit(PV,side)?' go':''}" d="M0 0H${w-20}L${w} ${h/2}L${w-20} ${h}H0Z"/><text class="t-tag${black?' inv':''}" x="6" y="19.5">${esc(cut(name,17.5,w-26))}</text>${isIn(b)?'':`<rect class="tip" data-port="${b.t==='pout'?PV:'Input'}" data-side="i" width="28" height="${h}"/>`}${b.t==='pout'?'':`<rect class="tip" data-port="${PV}" data-side="o" x="${w-28}" width="28" height="${h}"/>`}</g>`;}
  if(b.t==='state'){const list=CCT.sets[b.s]?.[1]||[];let s=open+`<rect class="st${o.state==='e'?' cur':''}" data-state="e" x=".5" y=".5" width="${w-1}" height="${SIZE.row}"/><text class="t-lab" x="${w/2}" y="17">${esc(cut(o.stateName||'State',17.5,w-8))}</text>`;list.forEach((n,k)=>{const y=SIZE.row*(k+1);s+=`<rect class="st${o.state===k?' cur':''}" data-state="${k}" x="7.5" y="${y+.5}" width="${w-15}" height="${SIZE.row}"/><text class="t-lab start" x="14" y="${y+17}">${esc(cut(n,17.5,w-(o.active===k?44:28)))}</text>${o.active===k?`<path class="live" d="M${w-24} ${y+7}l8 5-8 5z"/>`:''}`;});return s+'</g>';}
  const {i,o:outs}=portsOf(b),name=G.labelOf(b),warn=o.noFlags?[]:flags(b);let s=open+`<rect class="body${G.isBox(b)?' box':''}" x=".5" y=".5" width="${w-1}" height="${h-1}"/><rect class="head" x=".5" y=".5" width="${w-1}" height="${SIZE.head-1}"/><text class="t-lab" x="${mid}" y="16">${esc(name)}</text>`;
  if(warn.length)s+=`<path class="warn" d="M${w-15} ${h-4}l6-11 6 11z"><title>${esc(warn.join(' '))}</title></path>`;
  for(const p of i){const y=dy(b,p.name,true),on=o.linked?.(p.name,'i')||b.auto?.[p.name];s+=`<path class="port ${lit(p.name,'i')?'go':on?'yel':'ora'}" data-port="${esc(p.name)}" data-side="i" d="M${xIn} ${y-7}H${mid-9}L${mid} ${y}L${mid-9} ${y+7}H${xIn}Z"/><text class="t-port" x="${xIn+3}" y="${y+3}">${esc(cut(p.name,8.6,58))}</text>`;}
  for(const p of outs){const y=dy(b,p.name,false);s+=`<path class="port ${lit(p.name,'o')?'go':o.main===p.name?'def':'cya'}" data-port="${esc(p.name)}" data-side="o" d="M${mid} ${y-7}H${xOut-9}L${xOut} ${y}L${xOut-9} ${y+7}H${mid}Z"/><text class="t-port${o.main===p.name?' inv':''}" x="${mid+3}" y="${y+3}">${esc(cut(p.name,8.6,58))}</text>`;}
  return s+'</g>';
 }
 // ---- Lines ----
 // Three straight pieces, as in the tool. All lines of one output share the piece that goes up and down.
 function route(blocks,wires){
  const by=new Map(blocks.map(b=>[b.id,b])),groups=new Map(),paths=new Map();
  for(const w of wires){if(w.hide||!by.has(w.f[0])||!by.has(w.t[0]))continue;const k=w.f.join('|');if(!groups.has(k))groups.set(k,{from:at(by.get(w.f[0]),w.f[1],false),to:[]});groups.get(k).to.push([w,at(by.get(w.t[0]),w.t[1],true)]);}
  const rects=blocks.map(b=>{const [w,h]=sizeOf(b);return [b.x-9,b.y-2,b.x+w+9,b.y+h+2];}),vert=[],hor=[],list=[...groups.values()].sort((a,b)=>a.from[0]-b.from[0]||a.from[1]-b.from[1]);
  for(const g of list){hor.push([g.from[0],g.from[0]+8,g.from[1],g]);for(const [,p]of g.to)hor.push([p[0]-8,p[0],p[1],g]);}
  for(const g of list){
   const [x1,y1]=g.from,ahead=g.to.filter(([,p])=>p[0]>x1+20),back=g.to.filter(([,p])=>p[0]<=x1+20),bent=ahead.filter(([,p])=>Math.abs(p[1]-y1)>1);
   if(bent.length){const lo=x1+10,hi=Math.min(...bent.map(([,p])=>p[0]))-10,ys=[y1,...bent.map(([,p])=>p[1])],a=Math.min(...ys),z=Math.max(...ys),want=lo+(hi-lo)*.42;let best=want,cost=Infinity;
    for(let x=lo;x<=hi;x+=6){let c=Math.abs(x-want)*.06;for(const v of vert)if(Math.abs(v[0]-x)<5&&v[1]<z+2&&v[2]>a-2)c+=60;for(const r of rects)if(x>r[0]&&x<r[2]&&a<r[3]&&z>r[1])c+=40;for(const q of hor)if(q[3]!==g){if(q[2]>a&&q[2]<z&&q[0]<x&&q[1]>x)c+=3;if(Math.abs(q[2]-y1)<2&&q[0]<x&&q[1]>x1)c+=30;for(const [,p]of bent)if(Math.abs(q[2]-p[1])<2&&q[1]>x&&q[0]<p[0])c+=30;}if(c<cost){cost=c;best=x;}}
    vert.push([best,a,z]);hor.push([x1,best,y1,g]);for(const [w,p]of bent){hor.push([best,p[0],p[1],g]);paths.set(w.id,[[x1,y1],[best,y1],[best,p[1]],p]);}}
   for(const [w,p]of ahead)if(!paths.has(w.id))paths.set(w.id,[[x1,y1],[p[0],y1],p]);
   // A line that has to go back runs below or above both blocks.
   for(const [w,p]of back){const A=by.get(w.f[0]),Z=by.get(w.t[0]),ha=sizeOf(A)[1],hz=sizeOf(Z)[1],y=A.y+ha<Z.y-12?(A.y+ha+Z.y)/2:Z.y+hz<A.y-12?(Z.y+hz+A.y)/2:Math.max(A.y+ha,Z.y+hz)+14;let xa=x1+12,xz=p[0]-12;while(vert.some(v=>Math.abs(v[0]-xa)<5))xa+=6;while(vert.some(v=>Math.abs(v[0]-xz)<5))xz-=6;vert.push([xa,Math.min(y,y1),Math.max(y,y1)],[xz,Math.min(y,p[1]),Math.max(y,p[1])]);paths.set(w.id,[[x1,y1],[xa,y1],[xa,y],[xz,y],[xz,p[1]],p]);}
  }
  return paths;
 }
 // Numbers of the hidden lines: one per output, in the order from top to bottom.
 function marks(blocks,wires){const by=new Map(blocks.map(b=>[b.id,b])),m=new Map();for(const w of wires)if(w.hide&&by.has(w.f[0])&&by.has(w.t[0])){const k=w.f.join('|');if(!m.has(k))m.set(k,{from:by.get(w.f[0]),port:w.f[1],list:[]});m.get(k).list.push(w);}let n=0;for(const g of [...m.values()].sort((a,b)=>a.from.x-b.from.x||a.from.y+dy(a.from,a.port,false)-b.from.y-dy(b.from,b.port,false))){n++;g.tag=g.list.find(w=>w.tag)?.tag||String(n);}return m;}
 const pill=(x,y,text,right,cls,data)=>{const w=Math.max(18,width(text,15)+8),left=right?x:x-w;return `<g class="pill ${cls}" ${data}><rect x="${left+.5}" y="${y-8.5}" width="${w}" height="17" rx="8.5"/><text x="${left+w/2+.5}" y="${y+5.2}">${esc(text)}</text></g>`;};
 const poly=p=>'M'+p.map(q=>q.map(v=>Math.round(v*10)/10).join(' ')).join('L');
 // ---- The whole diagram ----
 // v: {blocks, wires, sel:Set, wsel, trace:Set, def, state, active, stateName, green, value(wire)->text}
 // plan: where the lines run. It only changes when blocks or lines do.
 const plan=v=>({paths:route(v.blocks,v.wires),hid:marks(v.blocks,v.wires),by:new Map(v.blocks.map(b=>[b.id,b]))});
 const uneven=(w,by)=>{const a=by.get(w.f[0]),z=by.get(w.t[0]);if(!a||!z)return false;const p=G.portOf(a,w.f[1],'out'),q=G.portOf(z,w.t[1],'in');return !!(p&&q&&((p.t==='e'&&q.t==='e'&&p.set&&q.set&&p.set!==q.set)||(p.t==='f'&&q.t==='f'&&p.unit&&q.unit&&p.unit!==q.unit)));};
 function lines(v,P){let s='';for(const w of v.wires){const p=P.paths.get(w.id);if(!p)continue;const cls=v.wsel===w.id?'wire sel':v.trace?.has(w.id)?'wire tr':'wire',d=poly(p);s+=`<path class="grab" data-wire="${esc(w.id)}" d="${d}"/><path class="${cls}" d="${d}"/>`;if(uneven(w,P.by)){const a=p.at(-2),z=p.at(-1);s+=`<circle class="uneven" cx="${(a[0]+z[0])/2}" cy="${z[1]}" r="5"><title>The units or enumeration sets of the two ends do not match</title></circle>`;}}return s;}
 function pills(v,P){let s='';for(const g of P.hid.values()){const cls=(isIn(g.from)?'y':'g')+(g.list.some(w=>v.wsel===w.id)?' sel':g.list.some(w=>v.trace?.has(w.id))?' tr':''),[x1,y1]=at(g.from,g.port,false);s+=pill(x1+1,y1,g.tag+(g.list.length>1?':'+g.list.length:''),true,cls,`data-wire="${esc(g.list.at(-1).id)}" data-from="1"`);for(const w of g.list){const [x2,y2]=at(P.by.get(w.t[0]),w.t[1],true);s+=pill(x2-1,y2,g.tag,false,cls,`data-wire="${esc(w.id)}"`);}}return s;}
 // Values in the running system: just above the line, next to where it ends.
 function vals(v,P){
  if(!v.value)return '';let s='';for(const w of v.wires){const p=P.paths.get(w.id);if(!p)continue;const text=v.value(w);if(!text)continue;const a=p.at(-2),z=p.at(-1),long=z[0]-a[0];s+=`<text class="t-val${long<20?' end':''}" x="${long<20?z[0]-2:long>150?z[0]-52:(a[0]+z[0])/2}" y="${z[1]-3.5}">${esc(text)}</text>`;}
  for(const g of P.hid.values()){const [x1,y1]=at(g.from,g.port,false),one=v.value(g.list[0],true);if(one)s+=`<text class="t-val start" x="${x1+4}" y="${y1-10.5}">${esc(one)}</text>`;for(const w of g.list){const t=v.value(w);if(!t)continue;const [x2,y2]=at(P.by.get(w.t[0]),w.t[1],true);s+=`<text class="t-val end" x="${x2-Math.max(18,width(g.tag,15)+8)-3}" y="${y2+3}">${esc(t)}</text>`;}}
  return s;
 }
 function blocks(v){const used=new Set(v.wires.map(w=>w.t.join('|')));return v.blocks.map(b=>block(b,{sel:v.sel?.has(b.id),trace:v.trace?.has(b.id),linked:(p,s)=>used.has(b.id+'|'+p),def:v.def&&b.name===v.def&&isOut(b)&&!T[b.t].point,main:b.def||'',state:v.state,active:v.active,stateName:v.stateName,green:v.green?(p,s)=>v.green(b,p,s):null,noFlags:v.noFlags})).join('');}
 function diagram(v,P=plan(v)){return `<g class="lines">${lines(v,P)}</g><g class="blocks">${blocks(v)}</g><g class="pills">${pills(v,P)}</g><g class="vals">${vals(v,P)}</g>`;}
 const box=blocks=>{if(!blocks.length)return [0,0,600,300];let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const x of blocks){const [w,h]=sizeOf(x),over=isTag(x)||x.t==='text'||x.t==='state'?0:Math.max(0,(width(G.labelOf(x),17.5)-w)/2);a=Math.min(a,x.x-Math.max(over,28));b=Math.min(b,x.y);c=Math.max(c,x.x+w+Math.max(over,28));d=Math.max(d,x.y+h);}return [a,b,c-a,d-b];};
 return {diagram,plan,lines,pills,vals,blocks,block,route,marks,at,box,cut,width,flags,esc,poly};
})();
