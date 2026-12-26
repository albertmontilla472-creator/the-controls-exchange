// Draws microblocks, labels, figures and wires as SVG. Our own drawings: a color for each kind, solid nibs for analog and dashed ones for binary.
// Boxes sit on a grid of 8. The x of a microblock is the tip of its left nibs, and every nib is 4 below a grid line, where the wire router runs.
const SnapDraw=(()=>{
 const G=SnapEngine,L=SNAP,U=8,esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]),up=v=>Math.ceil(v/U)*U,wide=(t,s=5.7)=>String(t).length*s;
 const num=v=>String(Number(Number(v).toFixed(2))),mm=s=>{s=Math.round(s);const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=String(s%60).padStart(2,'0');return h?h+':'+String(m).padStart(2,'0')+':'+x:m+':'+x;},hm=m=>Math.floor(m/60)+':'+String(Math.round(m%60)).padStart(2,'0');
 const PILL=/^(point|net|rnet|sys|par|const|stat|text|port|log|alarm)$/;
 // The words a microblock shows: a tag, and one or two lines with its settings.
 function words(item){
  const d=L.types[item.t],p=G.params(L,item),two=[];
  if(/^if..c$/.test(item.t)){two.push(d.tag+' '+num(p.trip));if(p.hyst)two.push('hys '+num(p.hyst));}
  else if(/^if..v$/.test(item.t)){two.push('1 '+d.tag+' 2');if(p.hyst)two.push('hys '+num(p.hyst));}
  else if(item.t==='lin')two.push(num(p.a)+' = '+num(p.x),num(p.b)+' = '+num(p.y));
  else if(item.t==='swvar')two.push('on '+num(p.c));else if(item.t==='swcon')two.push('off '+num(p.c));
  else if(d.look==='math'&&d.par.some(f=>f.id==='c'))two.push(d.tag+' '+num(p.c));else if(d.look==='lim'&&d.par.some(f=>f.id==='c'))two.push(d.tag,num(p.c));
  else if(item.t==='minonoff')two.push('on '+mm(p.on),'off '+mm(p.off));else if(item.t==='cduty')two.push(num(p.pct)+' %',mm(p.cycle));else if(item.t==='vduty')two.push(mm(p.cycle));
  else if(item.t==='runmon')two.push(num(p.lim)+' h');else if(item.t==='proof')two.push(mm(p.t));else if(/^(dom|dob|maxon)$/.test(item.t))two.push(mm(p.t));
  else if(item.t==='ramp')two.push(num(p.up)+' / '+mm(p.upt));else if(item.t==='pid')two.push(p.type==='direct'?'direct':'reverse','P '+num(p.kp)+' I '+num(p.ki));
  else if(item.t==='setpoint')two.push(num(p.hs)+' - '+num(p.cs),num(p.uh)+' - '+num(p.uc));else if(item.t==='setcolorif')two.push(d.note(p));else if(item.t==='lead'&&p.byrun)two.push(num(p.hours)+' h');else if(/^(block|alock)$/.test(item.t))two.push(p.on?item.t==='block'?p.v?'On':'Off':num(p.v):'off');
  return two;
 }
 // The text of a pill: constants and parameters show their value, points their name.
 function pill(item){
  const d=L.types[item.t],p=G.params(L,item);if(d.look==='const')return item.t==='bcon'?p.v?'On':'Off':item.t==='tcon'?hm(p.v):num(p.v);
  if(item.t==='text')return p.kind==='line'?'Separator':(p.text||'Text').split('\n')[0];if(item.t==='version')return p.text;return d.note?d.note(p):item.name;
 }
 // Size and nib places, measured from the corner of the item.
 const memo=new WeakMap();
 function box(prog,item){
  const d=L.types[item.t],stamp=JSON.stringify([item.p,item.name,d.custom?prog.items.filter(i=>i.page===item.id).map(i=>[i.t,i.name]):0]),old=memo.get(item);if(old?.stamp===stamp)return old.box;
  const list=G.pins(L,prog,item),ins=list.filter(q=>q.k==='in'),outs=list.filter(q=>q.k==='out'),n=Math.max(ins.length,outs.length),pins={},at=(side,qs,w,y)=>qs.forEach((q,k)=>{pins[q.id]={...q,x:side==='l'?0:w,y:y(k,qs.length),side};});let w,h;
  if(d.figure){const p=G.params(L,item);if(item.t==='note'){const lines=p.text.split('\n');w=Math.max(16,...lines.map(t=>wide(t,p.size*0.56)));h=lines.length*p.size*1.25+4;}else{w=p.w;h=p.h;}}
  else if(d.label){w=up(28+wide(item.p.text||'?',6.4));h=24;for(const q of list)pins[q.id]={...q,x:q.k==='in'?0:w,y:12,side:q.k==='in'?'l':'r'};}
  else if(PILL.test(d.look)){const labels=list.some(q=>q.label);h=n>1?up(8+16*n):24;w=up(Math.min(264,Math.max(d.look==='const'?56:d.look==='port'?64:80,34+wide(d.tag,6.4)+wide(pill(item),d.look==='const'?6.6:5.9)+(d.look==='alarm'?18:0)+(labels?(outs.some(q=>q.label)?36:0)+(ins.some(q=>q.label)?wide(ins[0].label,5.6)+8:0):0))));at('l',ins,w,k=>12+16*k);at('r',outs,w,k=>12+16*k);}
  else{
   const t=words(item),left=Math.max(0,...ins.map(q=>wide(q.label,5.3))),right=Math.max(0,...outs.map(q=>wide(q.label,5.3))),head=/^(setpt|clock|custom|ctrl|pid|color|peak|mem)$/.test(d.look)&&(n>1||left+right>0),mid=Math.max(glyph[item.t]||(d.look==='math'&&t.length)?0:wide(d.look==='custom'?item.name:d.look==='conv'&&item.t==='lin'||d.look==='cmp'?'':d.tag,6.6),...t.map(q=>wide(q,5.5)),d.look==='time'?20:14)+(glyph[item.t]&&t.length===2?24:0);
   if(head){w=up(Math.max(left+right+(t.length?mid:0)+34,mid+30));h=up(24+16*Math.max(1,n,t.length));at('l',ins,w,k=>28+16*k);at('r',outs,w,k=>28+16*k);}
   else{w=up(left+right+mid+(left&&right?34:left||right?32:26));const g=!!glyph[item.t],rows=Math.max(n,g?t.length?2:1:d.look==='math'||d.look==='gate'?1:t.length,1);h=up(8+16*rows);const y=(k,q)=>q===1?12+8*Math.floor((h-24)/16):12+16*k;at('l',ins,w,y);at('r',outs,w,y);}
  }
  const out={w,h,pins};memo.set(item,{stamp,box:out});return out;
 }
 const glyph={dom:'M0 9h6V2h12',dob:'M0 2h10v7h8',maxon:'M0 9h4V2h8v7h6',minonoff:'M0 9h4V2h6v7h4V2h4',cduty:'M0 9h3V2h5v7h4V2h5',vduty:'M0 9h3V2h5v7h4V2h5',proof:'M0 9h5V2h13M9 9V5h9',runmon:'M9 1a5 5 0 1 0 .01 0M9 3.5V6l2.2 1.4',runacc:'M9 1a5 5 0 1 0 .01 0M9 3.5V6l2.2 1.4',ramp:'M0 9h3l8-7h7'};
 const text=(x,y,t,c='',a='middle')=>`<text x="${x}" y="${y}"${a==='start'?'':` text-anchor="${a}"`}${c?` class="${c}"`:''}>${esc(t)}</text>`,fit=(t,w,s=5.7)=>{t=String(t);const n=Math.max(1,Math.floor(w/s));return t.length>n?t.slice(0,Math.max(1,n-1))+'…':t;};
 function body(prog,item,b){
  const d=L.types[item.t],p=G.params(L,item),{w,h}=b,x=U,bw=w-2*U,out=[],list=Object.values(b.pins);
  if(d.figure){
   const c=p.color,sw=p.sw??1;if(item.t==='note')return p.text.split('\n').map((t,k)=>`<text x="0" y="${(k+1)*p.size*1.25-3}" fill="${c}" font-size="${p.size}"${p.bold?' font-weight="700"':''}${p.ital?' font-style="italic"':''}>${esc(t)}</text>`).join('');
   const X=Math.min(0,w),Y=Math.min(0,h),A=Math.abs(w),B=Math.abs(h);if(item.t==='line')return `<path class="fat" d="M0 0L${w} ${h}"/><path d="M0 0L${w} ${h}" stroke="${c}" stroke-width="${sw}" fill="none"/>`;
   const st=`fill="${p.fill||'none'}" stroke="${sw?c:'none'}" stroke-width="${sw}"`;return (p.fill?'':item.t==='rect'?`<rect class="fat" x="${X}" y="${Y}" width="${A}" height="${B}"/>`:`<ellipse class="fat" cx="${w/2}" cy="${h/2}" rx="${A/2}" ry="${B/2}"/>`)+(item.t==='rect'?`<rect x="${X}" y="${Y}" width="${A}" height="${B}" ${st}/>`:`<ellipse cx="${w/2}" cy="${h/2}" rx="${A/2}" ry="${B/2}" ${st}/>`);
  }
  if(d.label){const o=p.dir==='out',t=item.p.text||'?';return `<path class="fc lab ${o?'lo':'li'}" d="${o?`M${U} 4H${w-10}L${w-2} 12L${w-10} 20H${U}Z`:`M2 4H${w-U-8}L${w-U} 12L${w-U-8} 20H2Z`}"/>`+text(o?(w-2)/2+2:(w-U)/2-2,15.5,t,'lt');}
  if(PILL.test(d.look)){
   const tw=d.tag?wide(d.tag,6.3)+8:0,rx=d.look==='par'||d.look==='const'||d.look==='stat'?2:Math.min(10,h/2-2),ri=list.some(q=>q.side==='r'&&q.label)?34:0,le=list.some(q=>q.side==='l'&&q.label)?wide(list.find(q=>q.side==='l').label,5.6)+6:0,sq=d.look==='alarm'?14:0;
   out.push(`<rect class="fc" x="${x}" y="2" width="${bw}" height="${h-4}" rx="${rx}"/>`);if(d.tag)out.push(text(x+5+le,h/2+3.5,d.tag,'tag','start'));out.push(text(x+tw+4+le,h/2+3.5,fit(pill(item),bw-tw-6-ri-le-sq),'',"start"));
   if(d.look==='alarm')out.push(`<rect class="sq${p.alOn?'':' dead'}" x="${w-U-11}" y="${h/2-4}" width="7" height="7"/>`);
  }else{
   const t=words(item),head=Object.values(b.pins).some(q=>q.y===28)&&/^(setpt|clock|custom|ctrl|pid|color|peak|mem)$/.test(d.look),name=d.look==='custom'?item.name:d.tag,mid=()=>{const l=Math.max(0,...list.filter(q=>q.side==='l').map(q=>wide(q.label,5.3))),r=Math.max(0,...list.filter(q=>q.side==='r').map(q=>wide(q.label,5.3)));return x+bw/2+(l-r)/2;};
   out.push(d.look==='gate'&&item.t!=='not'?`<path class="fc" d="M${x} 2H${x+bw-9}Q${x+bw} 2 ${x+bw} 11V${h-11}Q${x+bw} ${h-2} ${x+bw-9} ${h-2}H${x}Z"/>`:`<rect class="fc" x="${x}" y="2" width="${bw}" height="${h-4}" rx="3"/>`);
   if(head){out.push(`<path class="rule" d="M${x} 17.5H${x+bw}"/>`,text(x+bw/2,13.5,fit(name,bw-(d.look==='setpt'?24:4),6.4),'tag'));if(d.look==='setpt')out.push(`<rect class="hue" x="${w-U-14}" y="5" width="9" height="9"/>`);t.forEach((q,k)=>out.push(text(mid(),31.5+k*13,q,'two')));}
   else{
    const g=glyph[item.t],two=g&&t.length===2,m=mid()+(two?12:0);
    if(g)out.push(`<path class="gl" transform="translate(${two?m-12-wide(t[1],5.5)/2-12:m-9} ${two?14.5:t.length?8:6})" d="${g}"/>`);const rows=g?t:d.look==='math'&&t.length||d.look==='cmp'||item.t==='lin'?t:[d.tag,...t.filter(q=>q!==d.tag)],y0=g&&!two?30:h/2+3.6-(rows.length-1)*6.5;rows.forEach((q,k)=>out.push(text(m,y0+k*13,q,k||g?'two':'tag')));
   }
   if(item.t==='not')out.push(`<circle class="fc" cx="${w-U+0.5}" cy="12" r="3"/>`);
  }
  for(const q of list)if(q.label)out.push(text(q.side==='l'?x+4:w-U-4,q.y+3.5,q.label,'pl',q.side==='l'?'start':'end'));
  return out.join('');
 }
 // One item. o: {bad:Set of pins with a red dot, sel, sim, wrong, hue}
 function draw(prog,item,o={}){
  const d=L.types[item.t],b=box(prog,item),nibs=Object.values(b.pins).map(q=>{const r=q.side==='r',x=r?b.w-U:0;return `<path class="nib ${q.t||'n'}" d="M${x} ${q.y}h${U}"/>${o.bad?.has(q.id)?`<circle class="dot" cx="${q.x}" cy="${q.y}" r="3"/>`:''}${o.sim&&q.k==='out'?`<text class="val" data-val="${esc(item.id+'.'+q.id)}" x="${b.w-U+3}" y="${q.y-3.5}"></text>`:''}${o.sim||o.still?'':`<rect class="grab" data-pin="${esc(q.id)}" x="${q.x-(r?6:8)}" y="${q.y-7}" width="14" height="14"/>`}`;}).join(''),neat=o.sel&&!o.still?corners(b,d.figure):'';
  return `<g class="mb k-${d.look}${o.sel?' sel':''}${o.wrong?' wrong':''}${o.odd?' odd':''}" data-id="${item.id}" transform="translate(${item.x} ${item.y})"${o.still?'':` tabindex="${d.figure?-1:0}" role="group" aria-label="${esc(title(item))}"`}>${(body(prog,item,b)+nibs).replace(/<text /g,'<text aria-hidden="true" ')}${o.sim&&d.look!=='figure'&&!Object.values(b.pins).some(q=>q.k==='out')&&d.run?`<text aria-hidden="true" class="val" data-val="${esc(item.id)}.pv" x="${b.w-U+3}" y="9"></text>`:''}${neat}</g>`;
 }
 const title=i=>{const d=L.types[i.t];return d.label?'Label '+(i.p.text||''):d.figure?d.name:i.name===d.name?d.name:i.name+', '+d.name;};
 const corners=(b,fig)=>{const x=Math.min(0,b.w),y=Math.min(0,b.h),X=Math.max(0,b.w),Y=Math.max(0,b.h),g=(a,c,k)=>`<rect class="grip${fig?' size':''}" data-grip="${k}" x="${a-2.5}" y="${c-2.5}" width="5" height="5"/>`;return g(x,y,'nw')+g(X,y,'ne')+g(x,Y,'sw')+g(X,Y,'se');};
 // ---- Wires ----
 const spot=(prog,e)=>{if(!G.isPin(e))return {x:e.x,y:e.y,side:''};const i=G.get(prog,e.i),q=i&&box(prog,i).pins[e.p];return q?{x:i.x+q.x,y:i.y+q.y,side:q.side}:{x:0,y:0,side:''};};
 // Right angles through the corners the visitor made. The last leg arrives level.
 function legs(points){const out=[points[0]];for(let k=1;k<points.length;k++){const p=out.at(-1),q=points[k];if(p[0]!==q[0]&&p[1]!==q[1])out.push(k===points.length-1&&k>1?[p[0],q[1]]:[q[0],p[1]]);out.push(q);}return WireRouter.squeeze(out);}
 function paths(prog,page,built){
  const out=new Map(),auto=[],walls=[];for(const i of prog.items)if(i.page===page&&!L.types[i.t].figure){const b=box(prog,i);walls.push({x:i.x,y:i.y,w:b.w,h:b.h});}
  for(const w of prog.wires)if(w.page===page){
   let a=spot(prog,w.a),z=spot(prog,w.z),turned=false;if(z.side==='r'||(a.side==='l'&&z.side!=='l')){[a,z]=[z,a];turned=true;}
   if(w.pts?.length){const pts=turned?[...w.pts].reverse():w.pts;out.set(w.id,legs([[a.x,a.y],...pts,[z.x,z.y]]));}
   else if(a.side==='l'&&z.side==='l'){const x=Math.min(a.x,z.x)-12;out.set(w.id,[[a.x,a.y],[x,a.y],[x,z.y],[z.x,z.y]]);}
   else{const n=built.of(w.id);auto.push({id:w.id,source:n?.sources[0]?n.sources[0].item.id+'.'+n.sources[0].pin.id:w.id,x1:a.x,y1:a.y,x2:z.x,y2:z.y});}
  }
  if(auto.length)for(const [id,pts]of WireRouter.route(walls,auto,U,true))out.set(id,pts);return out;
 }
 const line=pts=>'M'+pts.map(p=>p.join(' ')).join('L');
 // A picture of one microblock by itself, for the Help pages and the palette panel.
 function face(type,p={},name){const prog=G.blank(L),d=L.types[type],item=G.add(L,prog,type,0,0,'',p,name||d.name);if(d.label&&!p.text)item.p.text='ZONE';if(d.custom){for(const [t,n]of [['cia','Temp'],['cib','Enable'],['coa','Valve']])G.add(L,prog,t,0,0,item.id,{},n);item.name='Reheat';}return picture(prog,item);}
 const picture=(prog,at)=>{const item={...at,x:0,y:0},b=box(prog,item);return `<svg class="mini" viewBox="-6 -4 ${Math.abs(b.w)+12} ${Math.abs(b.h)+8}" width="${(Math.abs(b.w)+12)*1.25}" height="${(Math.abs(b.h)+8)*1.25}" aria-hidden="true">${draw(prog,item,{still:true})}</svg>`;};
 const chip=t=>{const d=L.types[t],k=/^(and|or)(\d)$/.exec(t);return k?k[1].toUpperCase()+' '+k[2]:({ifeqc:'= c',ifgtc:'> c',ifltc:'< c',ifeqv:'= v',ifgtv:'> v',ifltv:'< v',addc:'+ c',subc:'- c',mulc:'x c',divc:'/ c',modc:'MOD c',add2:'+ 2',add3:'+ 3',add4:'+ 4',lin:'LIN c',linv:'LIN v',chsel:'HI SEL c',clsel:'LO SEL c',chlim:'HI LIM c',cllim:'LO LIM c',cduty:'DUTY c',vduty:'DUTY v',swvar:'SW NC v',swcon:'SW NC c',sw2:'SW 2',btrend:'T bin',atrend:'T ana',block:'LOCK b',alock:'LOCK a',bbvp:'BBV',minonoff:'MIN',sysstat:'STAT',setcolorif:'COLOR if',ifcolor:'IF color',spopt:'T & R',airflow:'FLOW',setcolor:'COLOR',setpoint:'SETPT',timeclock:'CLOCK',note:'Abc',line:'Line',rect:'Rect',ellipse:'Ellipse',lead:'LEAD',binder:'BIND',toggle:'TOGGLE',counter:'COUNT',version:'VER',mtext:'M-TEXT',enth:'ENTH',dew:'DEW',wetb:'WET B'})[t]||d.tag;};
 return {box,draw,paths,legs,line,spot,face,picture,chip,title,mm,hm,num,esc,words,pill};
})();
