// Drawings of the gfx simulator: blocks on a grid of 12 with a 24 high head, rows of 12 for the ports and a foot, plus tags, constants, icons and links. Our own drawing.
const GfxDraw=(()=>{
 const G=GfxEngine,L=GFX,U=12,CH=4.95,esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
 // [fill, line] of every kind of block.
 const HUES={compare:['#fcf79c','#a8a03c'],logic:['#fff269','#b3a500'],general:['#4e9f63','#275032'],math:['#a08e66','#5a4e30'],time:['#bbb497','#6f684a'],value:['#ffb04d','#b36200'],custom:['#786fca','#38317e'],getter:['#a7d777','#5c8f2c'],setter:['#62aaf5','#1f5fa8'],io:['#8fb85c','#50712a'],net:['#8fb85c','#50712a'],room:['#d26a95','#87305a'],vav:['#9370c1','#4d3280'],hvac:['#7db7d3','#2d6684'],psy:['#8cc6b4','#33705e'],tool:['#a9a9a9','#4f4f4f'],const:['#ffffff','#000000']};
 // ---- Icons: 16 by 16, lines in the color of the text ----
 const W=(t,size=7)=>`<text x="8" y="${(8+size*0.36).toFixed(1)}" font-size="${size}">${esc(t)}</text>`,P=d=>`<path d="${d}"/>`,CLOCK='M11.2 7.4a2.6 2.6 0 1 1 0 5.2 2.6 2.6 0 0 1 0-5.2zM11.2 8.7V10l.9.7',NODES='M3.4 3.6h3.4v3H3.4zM3.4 9.4h3.4v3H3.4zM9.6 6.4H13v3H9.6zM6.8 5.1h1.4v5.8H6.8M8.2 7.9h1.4';
 const ART={
  between:P('M4 4v8M12 4v8M5.6 8h4.8M7 6.6 5.6 8 7 9.4M9 6.6 10.4 8 9 9.4'),eq:P('M4.6 6.4h6.8M4.6 9.6h6.8'),ge:W('≥',10),gt:W('>',10),le:W('≤',10),lt:W('<',10),ne:W('≠',10),isnull:P('M8 4.4a3.6 3.6 0 1 1 0 7.2 3.6 3.6 0 0 1 0-7.2zM5 11.6 11 4.4'),
  av:P('M5.6 3h4.8L13 5.6v4.8L10.4 13H5.6L3 10.4V5.6z')+W('A',6.4),bv:P('M5.6 3h4.8L13 5.6v4.8L10.4 13H5.6L3 10.4V5.6z')+W('B',6.4),msv:P('M5.6 3h4.8L13 5.6v4.8L10.4 13H5.6L3 10.4V5.6z')+W('M',6.4),ic:W('C',9),iv:W('V',9),null:P('M8 4.4a3.6 3.6 0 1 1 0 7.2 3.6 3.6 0 0 1 0-7.2zM5 11.6 11 4.4'),
  cond:P('M3.4 3.6h3.4v3H3.4zM3.4 9.4h3.4v3H3.4zM6.8 5.1h1.4v5.8H6.8M9.2 8.2l1.5 2.2L13 5.2'),custom:P(NODES),expin:P('M3.6 3.4h5.6v9.2H3.6M7 8h5.8M10.6 5.8 12.8 8l-2.2 2.2'),expout:P('M12.4 3.4H6.8v9.2h5.6M3.2 8h6M7.2 6 9.2 8l-2 2'),for:P('M5 12a4.6 4.6 0 1 1 5.6.2M10.4 9.6l.2 2.7-2.7.2'),loopinfo:P('M4.6 11.6a4.4 4.4 0 1 1 5.4 1M8 7.4V11M8 5.4v.7'),
  colordec:P('M3.4 8h3M6.4 8l3.4-3.6M6.4 8h3.4M6.4 8l3.4 3.6M11 3.6h1.6v1.6H11zM11 7.2h1.6v1.6H11zM11 10.8h1.6v1.6H11z'),colorenc:P('M12.6 8h-3M9.6 8 6.2 4.4M9.6 8H6.2M9.6 8l-3.4 3.6M3.4 3.6H5v1.6H3.4zM3.4 7.2H5v1.6H3.4zM3.4 10.8H5v1.6H3.4z'),ctd:W('−1',7.6),ctu:W('+1',7.6),devinfo:P('M8 3.4a4.6 4.6 0 1 1 0 9.2 4.6 4.6 0 0 1 0-9.2zM8 7.4v3M8 5.4v.7'),digfault:P('M8 3.2 13.2 12H2.8zM8 6v3M8 10.2v.6'),numfault:P('M8 3.2 13.2 12H2.8zM6.4 10.4l1.2-3.6 1 2.4.9-1.4'),fall:P('M3 4.4h5v7.2h5M6.4 7.6 8 9.4l1.6-1.8'),risee:P('M3 11.6h5V4.4h5M6.4 8.4 8 6.6l1.6 1.8'),
  hyst:P('M2.8 5.2h10.4M2.8 10.8h10.4M6 5.2v5.6M10 5.2v5.6'),latch:P('M4.6 7.4h6.8v5H4.6zM6 7.4V5.6a2 2 0 0 1 4 0v1.8'),lcd:P('M3 4h10v8H3zM5 6h6v2.6H5z'),limit:P('M3 11.4h3l4-6.8h3M3 4.6h2.4M10.6 11.4H13'),linear:P('M3.4 3.4v9.2h9.2M4.6 11 12 4.6'),notif:P('M5 11V7.4a3 3 0 0 1 6 0V11M3.8 11h8.4M7.2 12.6h1.6'),pid:W('PID',6),ramp:P('M3 11.8h1.6L9.4 5H13'),startup:P('M8 3.2v4.4M5.4 5a4.2 4.2 0 1 0 5.2 0'),toggle:P('M3.6 6h7.6M9.4 4.2 11.2 6 9.4 7.8M12.4 10.2H4.8M6.6 8.4l-1.8 1.8L6.6 12'),
  gav:W('A*',7.4),gbv:W('B*',7.4),gmsv:W('M*',7.4),giv:W('V*',7.4),ghi:W('I*',7.4),gho:W('O*',7.4),gnv:W('N*',7.4),gnl:W('n*',7.4),
  astage:P('M3 12.4 6.2 9H9.6L13 4'),dstage:P('M3 12.4h2.6V9.6h2.6V6.8h2.6V4H13'),dstaged:P('M3 12.4h2V9.8h2V7M3 4.6h5')+P(CLOCK),optimum:P('M3 12.4 8 4.4h5M8 4.4v8M3 12.4h10'),smart:P('M3.4 12.4V8M6.4 12.4V5.4M9.4 6.6a2.4 2.4 0 1 1 .4 3.4M9.2 4.6v2.2h2.2'),modstage:P('M3 12.4 5.6 9v3.4L8.4 9v3.4L11 9M3 7h2.6V5.2h2.8V3.4H13'),tstat:P('M7 9.6V4.4a1.2 1.2 0 0 1 2.4 0v5.2a2.2 2.2 0 1 1-2.4 0zM11.4 5h1.6M11.4 7h1.2'),
  ble:P('M4 3.4h5.6v9.2H4zM5.6 5.4h2.4M5.6 7.2h2.4M11 6.2q1.4 1.8 0 3.6M12.6 5q2.2 3 0 6'),com:P('M3.4 3.4h9.2v9.2H3.4zM5.2 5.2h5.6v3H5.2zM5.4 10.4h1M7.6 10.4h1M9.8 10.4h1'),hi:P('M4 4l3 3M4 4h2.4M4 4v2.4M7 7l5 5M10.4 12H12v-1.6M9 5.4 11 3.6M10.8 7.2l1.8-1.8'),ho:P('M3.4 8h6M7.4 5.8 9.6 8l-2.2 2.2M11.4 4v8'),multi:P('M8 4a4 4 0 0 1 4 4H4a4 4 0 0 1 4-4zM5.4 10l-.8 2M8 10v2.4M10.6 10l.8 2'),nv:P('M8 3.4a4.6 4.6 0 1 1 0 9.2 4.6 4.6 0 0 1 0-9.2zM3.4 8h9.2M8 3.4q-3.4 4.6 0 9.2M8 3.4q3.4 4.6 0 9.2'),wireless:P('M8 12.6V8M5.4 9.6q-1.6-2.4 0-4.6M10.6 9.6q1.6-2.4 0-4.6M3.6 11q-2.6-3.6 0-7.4M12.4 11q2.6-3.6 0-7.4'),
  and:P('M4 4.4h4a3.6 3.6 0 0 1 0 7.2H4z'),mux:P('M5 3.4 11 5.6v4.8L5 12.6zM3 6h2M3 10h2M11 8h2'),not:P('M4 4 10 8l-6 4zM10.4 8a1 1 0 1 0 2 0 1 1 0 0 0-2 0z'),or:P('M3.8 4.4h3q3.6.4 5.4 3.6-1.8 3.2-5.4 3.6h-3q1.8-3.6 0-7.2z'),switch:P('M3 4.6h2.4M3 11.4h2.4L11 6.2M10.6 8H13M5.4 3.8v1.6'),xor:P('M5 4.4h2.2q3.4.4 5.2 3.6-1.8 3.2-5.2 3.6H5q1.8-3.6 0-7.2zM3 4.4q1.8 3.6 0 7.2'),
  band:W('&01',5.6),bor:W('|01',5.6),shl:W('«',10),shr:W('»',10),
  abs:W('|x|',6.6),add:W('+',11),avg:W('x̄',9),ceil:W('⌈x⌉',6.6),cos:W('cos',5.6),div:W('÷',11),floor:W('⌊x⌋',6.6),acos:W('acos',4.8),asin:W('asin',4.8),atan:W('atan',4.8),ln:W('ln',7.6),log:W('log',6),max:W('max',5.4),mma:W('m/M',5.4),min:W('min',5.4),mod:W('mod',5.4),muldiv:W('×÷',7.4),mul:W('×',11),pow:W('xʸ',8),round:W('≈',10),sin:W('sin',6),sqrt:W('√x',7.4),sub:W('−',11),summ:W('Σ',9),tan:W('tan',6),
  nlc:W('nC',7),nld:W('nD',7),nlp:W('nP',7),dew:P('M8 3.2q3.4 4.2 3.4 6.2a3.4 3.4 0 0 1-6.8 0q0-2 3.4-6.2z'),enth:W('h',9),wetb:W('wb',7),
  minoff:P('M2.8 4.6h2.4v6.8M5.2 11.4h2.4')+P(CLOCK),minon:P('M2.8 11.4h1.6V4.6h4.8')+P(CLOCK),minonoff:P('M2.8 11.4h1.4V4.6h3v6.8h.8')+P(CLOCK),rtc:P('M8 3.4a4.6 4.6 0 1 1 0 9.2 4.6 4.6 0 0 1 0-9.2zM8 5.4V8l1.8 1.2'),sch:P('M3 4h10v8.4H3zM3 6.4h10M3 8.4h10M3 10.4h10M5.6 4v8.4M8 6.4v6M10.4 6.4v6'),sdelay:P('M2.8 11.4h3V4.6h6.4')+P(CLOCK),ssdelay:P('M2.8 9.6h2V4.6H9v2')+P(CLOCK),odelay:P('M2.8 4.6h3.4v6.8h1.4')+P(CLOCK),timer:P('M8 4.8a3.9 3.9 0 1 1 0 7.8 3.9 3.9 0 0 1 0-7.8zM8 8.7V6.4M6.8 3h2.4M8 3v1.8'),
  trend:P('M3.4 3.4v9.2h9.2M4.8 10.6 7 7.4l2 1.8 3.2-4.4'),monitor:P('M3 4h10v6.4H3zM6 12.4h4M8 10.4v2'),ref:P('M3 5.4h6.8L13 8l-3.2 2.6H3L5 8z'),hub:P('M3 5.4h6.8L13 8l-3.2 2.6H3L5 8zM7 6.6v2.8M8.6 6.6v2.8'),text:W('T',9),
  act:P('M3.4 4v8M12.6 4v8M4.6 11 11.4 5M8 8m-.8 0a.8.8 0 1 0 1.6 0 .8.8 0 1 0-1.6 0'),dp:P('M3 5.6q1.7-1.6 3.4 0t3.4 0 3.2 0M3 8.4q1.7-1.6 3.4 0t3.4 0 3.2 0M3 11.2q1.7-1.6 3.4 0t3.4 0 3.2 0'),flow:P('M3 5.6q1.7-1.6 3.4 0t3.4 0M3 9.8h9.4M10.2 7.8l2.4 2-2.4 2'),
 };
 const icon=(t,x=0,y=0)=>`<g class="g-ic" transform="translate(${x} ${y})"><rect x=".9" y=".9" width="14.2" height="14.2" rx="1.6"/>${ART[t]||''}</g>`;
 const chip=t=>`<svg viewBox="0 0 16 16" class="g-chip" aria-hidden="true" focusable="false">${icon(t)}</svg>`;
 // ---- Sizes ----
 const clip=(text,room)=>{const n=Math.floor(room/CH);text=String(text);return text.length<=n?text:n<4?text.slice(0,Math.max(1,n)):text.slice(0,Math.ceil((n-1)/2)).trimEnd()+'…'+text.slice(text.length-Math.floor((n-1)/2)).trimStart();};
 const flatOf=i=>{const d=L.types[i.t];return d.flat==='always'||(d.flat===true&&!!i.flat);};
 function box(prog,i){
  const d=L.types[i.t],{ins,outs}=G.seen(L,prog,i),flat=flatOf(i),pins={};let w=i.w,h,split=0;
  if(d.bare==='text'){const p=G.params(L,i);w=w||240;const rows=p.style==='note'?wrap(p.text,w):[p.text];h=p.style==='title'?36:p.style==='sub'?24:Math.max(12,Math.ceil((rows.length*12+4)/12)*12);return {w,h,pins,flat:true,rows,ins,outs};}
  if(flat){w=Math.max(24,w||d.w||120);h=U;for(const q of ins.slice(0,1))pins['in:'+q.id]={...q,x:0,y:6};for(const q of outs.slice(0,1))pins['out:'+q.id]={...q,x:w,y:6};return {w,h,pins,flat,ins,outs};}
  const long=l=>Math.max(0,...l.map(q=>q.name.length))*CH+14,a=long(ins),b=long(outs),need=Math.ceil(Math.max(a+b,ins.length?0:b*1.6,outs.length?0:a*1.6)/U)*U;w=Math.max(60,w||Math.max(d.w||120,need));
  split=Math.round(a>w/2?Math.min(a,w-b):b>w/2?Math.max(w-b,a):w/2);const rows=Math.max(1,ins.length,outs.length);h=24+rows*U+U;
  ins.forEach((q,k)=>{pins['in:'+q.id]={...q,x:0,y:24+k*U+6};});outs.forEach((q,k)=>{pins['out:'+q.id]={...q,x:w,y:24+k*U+6};});return {w,h,pins,split,rows,flat,ins,outs};
 }
 function wrap(text,w){const n=Math.max(4,Math.floor((w-6)/CH)),out=[];for(const para of String(text).split('\n')){let line='';for(const word of para.split(' ')){if(line&&(line+' '+word).length>n){out.push(line);line=word;}else line=line?line+' '+word:word;}out.push(line);}return out;}
 const spot=(prog,id,p,side)=>{const i=G.get(prog,id),q=i&&box(prog,i).pins[side+':'+p];return q?{x:i.x+q.x,y:i.y+q.y}:null;};
 // ---- One block ----
 // o: {sel: 'first'|'more', red: Set of inputs without a link, run, bad}
 function draw(prog,i,o={}){
  const d=L.types[i.t],b=box(prog,i),{w,h}=b,p=G.params(L,i),name=G.nameOf(L,prog,i),r=d.res?G.resource(L,prog,d.res,i.n):null,[fill,line]=HUES[d.look]||HUES.tool,out=[],white=d.look==='const',css=`g-b k-${d.look||'tool'}${o.sel?' on '+o.sel:''}${o.bad?' bad':''}`;
  if(d.bare==='text'){if(p.style==='note')out.push(`<rect class="g-hit" width="${w}" height="${h}"/>`,...b.rows.map((t,k)=>`<text class="g-note" x="3" y="${9.4+k*12}">${esc(t)}</text>`));else{const big=p.style==='title';out.push(`<rect x=".5" y=".5" width="${w-1}" height="${h-1}" fill="${big?'#808080':'#a9a9a9'}" stroke="#3c3c3c"/><text class="g-title" x="5" y="${big?25:17.4}" font-size="${big?21:15}">${esc(clip(p.text,w*(big?0.46:0.66)))}</text>`);}}
  else if(b.flat){
   const label=d.bare==='null'?'null':d.bare==='monitor'?'':d.res==='ic'?G.show(r.v,L.res.ic.facet(r),false):d.res?name+' ('+L.res[d.res].abbr+i.n+')':name||'?';let shape;
   if(d.look==='getter')shape=d.tag?`M.5 .5H${w-8}L${w-.5} 6 ${w-8} 11.5H.5L7 6z`:`M.5 .5H${w-8}L${w-.5} 6 ${w-8} 11.5H.5z`;else if(d.look==='setter')shape=d.tag?`M.5 .5H${w-8}L${w-.5} 6 ${w-8} 11.5H.5L7 6z`:`M8 .5H${w-.5}V11.5H8L.5 6z`;else shape=`M.5 .5H${w-.5}V11.5H.5z`;
   const at=d.look==='getter'&&!d.tag?['end',w-11]:d.look==='setter'&&!d.tag?['start',11]:['middle',w/2];
   out.push(`<path d="${shape}"${white?' class="g-white"':` fill="${fill}" stroke="${line}"`}/><text class="${white?'g-plain':'g-dark'}${d.bare==='monitor'?' g-mon':''}" x="${at[1]}" y="9.2" text-anchor="${at[0]}"${d.bare==='monitor'?' data-mon="1"':''}>${esc(clip(label,w-(white||d.res?6:18)))}</text>`);
  }else{
   const foot=d.foot?.(p,r)||'',type=d.res?L.res[d.res].name+' '+i.n:d.name;
   out.push(`<rect class="g-paper" width="${w}" height="${h}"/><path d="M0 0H${w}V24H0zM0 ${h-12}H${w}V${h}H0z" fill="${fill}"/>`,icon(i.t,5,4),`<text class="g-dark g-name" x="27" y="11">${esc(clip(name,(w-30)*0.88))}</text><text class="g-dark" x="27" y="20">${esc(clip(type,w-30))}</text>`);
   let grid=`M${b.split+.5} 24V${h-12}`;b.ins.forEach((q,k)=>{if(k<b.ins.length-1||b.ins.length<b.rows)grid+=`M1 ${24+(k+1)*12-.5}H${b.split}`;});b.outs.forEach((q,k)=>{if(k<b.outs.length-1||b.outs.length<b.rows)grid+=`M${b.split} ${24+(k+1)*12-.5}H${w-1}`;});
   out.push(`<path class="g-grid" d="${grid}" stroke="${fill}"/>`);
   b.ins.forEach((q,k)=>{const y=24+k*12,red=o.red?.has(q.id);out.push(`<text class="g-ink" x="3" y="${y+9}">${esc(clip(q.name,b.split-(d.res?4:11)))}</text>`,red?`<rect class="g-need" x="${b.split-6}" y="${y+4}" width="3" height="5"/>`:d.res?'':`<rect class="g-mark" x="${b.split-6}" y="${y+4}" width="3" height="5" rx=".8" stroke="${line==='#b3a500'||line==='#a8a03c'?'#d8cc3a':fill}"/>`);});
   b.outs.forEach((q,k)=>{const y=24+k*12;out.push(`<text class="g-ink" x="${w-3}" y="${y+9}" text-anchor="end">${esc(clip(q.name,w-b.split-(d.res?4:11)))}</text>`,d.res?'':`<rect class="g-mark" x="${b.split+4}" y="${y+4}" width="3" height="5" rx=".8" stroke="${line==='#b3a500'||line==='#a8a03c'?'#d8cc3a':fill}"/>`);});
   if(foot)out.push(`<text class="g-dark" x="${w/2}" y="${h-3}" text-anchor="middle">${esc(clip(foot,w-6))}</text>`);
   out.push(`<rect class="g-edge" x=".5" y=".5" width="${w-1}" height="${h-1}" stroke="${line}"/>`);
  }
  if(o.sel)out.push(`<rect class="g-sel" x="-1" y="-1" width="${w+2}" height="${h+2}"/>`);
  if(!o.still)for(const [k,q]of Object.entries(b.pins)){const side=q.side,x=side==='in'?-6:w+6-0;out.push(`<circle class="g-dot" cx="${side==='in'?-3:w+3}" cy="${q.y}" r="2.6"/>`,`<rect class="g-port" data-side="${side}" data-port="${esc(q.id)}" x="${side==='in'?-9:w-5}" y="${q.y-6}" width="14" height="12"/>`);if(side==='out'&&o.run&&d.bare!=='null'&&d.res!=='ic')out.push(`<text class="g-val" data-val="${esc(q.id)}" x="${x+2}" y="${q.y+3.2}"></text>`);}
  return `<g class="${css}" data-id="${i.id}" transform="translate(${i.x} ${i.y})" tabindex="-1" role="group" aria-label="${esc((name||d.name)+(name!==d.name&&!d.bare?', '+d.name:''))}">${out.join('')}</g>`;
 }
 // ---- Links ----
 function paths(prog,page,quick=null){
  const items=prog.items.filter(i=>i.page===page),boxes=new Map(items.map(i=>[i.id,box(prog,i)])),walls=items.filter(i=>L.types[i.t].bare!=='text').map(i=>({x:i.x,y:i.y,w:boxes.get(i.id).w,h:boxes.get(i.id).h})),list=[];
  for(const l of prog.links){const a=boxes.get(l.a.i)?.pins['out:'+l.a.p],z=boxes.get(l.z.i)?.pins['in:'+l.z.p];if(!a||!z)continue;const A=G.get(prog,l.a.i),Z=G.get(prog,l.z.i);list.push({id:l.id,source:l.a.i+'.'+l.a.p,x1:A.x+a.x,y1:A.y+a.y,x2:Z.x+z.x,y2:Z.y+z.y});}
  if(!quick)return new Map([...WireRouter.route(walls,list,U,true)].map(([id,p])=>[id,WireRouter.squeeze(p)]));
  // While something moves, links that hang on it take a simple shape. The rest stays where it was.
  const out=new Map();for(const w of list){const old=quick.get(w.id);if(old&&old[0][0]===w.x1&&old[0][1]===w.y1&&old.at(-1)[0]===w.x2&&old.at(-1)[1]===w.y2){out.set(w.id,old);continue;}out.set(w.id,plainPath(w));}return out;
 }
 function plainPath({x1,y1,x2,y2}){const m=Math.max(x1+U,(x1+x2)/2);return x2>=x1+U?WireRouter.squeeze([[x1,y1],[m,y1],[m,y2],[x2,y2]]):WireRouter.squeeze([[x1,y1],[x1+U,y1],[x1+U,(y1+y2)/2],[x2-U,(y1+y2)/2],[x2-U,y2],[x2,y2]]);}
 const line=pts=>'M'+pts.map(p=>p.join(' ')).join('L');
 return {U,HUES,icon,chip,box,flatOf,spot,draw,paths,plainPath,line,esc,clip};
})();
