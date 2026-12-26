// Draws a function block diagram as SVG: used by the editor, its simulation mode and WorkStation's Graphics Viewer. All drawings are ours.
const EboDraw=(()=>{
 const P=EboProgram,{T}=EboBlocks,NS='http://www.w3.org/2000/svg',G=5;
 const el=(name,at={},...kids)=>{const n=document.createElementNS(NS,name);for(const [k,v]of Object.entries(at))if(v!==undefined&&v!==null&&v!==false)n.setAttribute(k,v===true?'':v);for(const k of kids.flat())if(k!==null&&k!==undefined)n.append(k);return n;};
 const five=v=>Math.round(v/5)*5,up=v=>Math.ceil(v/5)*5;
 const wrap=(s,n)=>{const out=[];while(s.length>n){let k=Math.max(...['+','|','&',':','?',')',' ','*'].map(c=>s.lastIndexOf(c,n-1)))+1;if(k<n/2)k=n;out.push(s.slice(0,k));s=s.slice(k);}out.push(s);return out;};
 // Size and ports of a block. Ports sit on the 5-unit grid; dir says from which side a wire comes in.
 function shape(p,b){
  const d=T[b.type],ins=P.inputs(p,b),out=P.outputs(p,b);let w=55,h=35;
  if(d.text){const lines=String(b.text||' ').split('\n'),s=b.size||12;return {w:up(Math.max(...lines.map(l=>l.length))*s*(b.bold?0.6:0.54)+6),h:up(lines.length*s*1.25+4),ins:[],outs:[],lines};}
  if(d.box)return {w:b.w,h:b.h,ins:[],outs:[]};
  if(d.constant){w=up(Math.max(30,show(p,b,d.params[0]).length*5.5+12));return {w,h:10,ins:[],outs:[{id:'',x:w,y:5}]};}
  if(b.type==='NOT')return {w:15,h:10,ins:[{...ins[0],x:0,y:5}],outs:[{id:'',x:15,y:5}]};
  if(d.op==='mux')return {w:20,h:30,ins:[{...ins[0],x:10,y:0,dir:'top'},{...ins[1],x:0,y:10},{...ins[2],x:0,y:20}],outs:[{id:'',x:20,y:15}]};
  if(d.round)return {w:20,h:20,ins:[{...ins[0],x:0,y:10},{...ins[1],x:10,y:20,dir:'bottom'}],outs:[{id:'',x:20,y:10}]};
  if(d.op)return {w:25,h:20,ins:[{...ins[0],x:0,y:5},{...ins[1],x:0,y:15}],outs:[{id:'',x:25,y:10}]};
  const named=ins.length>1||d.hfb,pitch=d.wide?25:15,rows=d.wide?Math.ceil(d.params.length/2):d.params.length;let lines;
  if(d.expr){lines=wrap(b.expr||'',34);w=up(Math.max(65,Math.max(...lines.map(l=>l.length))*5.1+14));h=Math.max(40+lines.length*10,ins.length*15+15);}
  else if(d.hfb){w=up(Math.max(80,...ins.map(i=>(i.name.length+Math.max(0,...out.map(o=>o.name.length)))*4.6+26)));h=Math.max(45,Math.max(ins.length,out.length)*15+30);}
  else{if(named)w=d.wide?140:d.params.length?(ins.some(i=>i.id.length>2)?80:70):60;h=Math.max(35+rows*20,named?ins.length*pitch+(d.wide?25:10):0);if(b.type==='ALARM')h=60;}
  const top=d.hfb?30:named&&!d.expr?15:0;
  const at=k=>ins.length===1&&!d.hfb?five(h/2):d.expr?five((h-(ins.length-1)*15)/2)+k*15:(d.wide?25:top)+k*pitch;
  return {w,h,lines,named,ins:ins.map((i,k)=>({...i,x:0,y:at(k)})),outs:out.map((o,k)=>({...o,x:w,y:d.hfb?30+k*15:five(h/2)}))};
 }
 const show=(p,b,q)=>{const v=b.p[q.id];return typeof v==='string'?v:P.show(Number(v),'R',4);};
 // ---- Wires -------------------------------------------------------------------
 const routes=new Map();
 function route(p,page,geo,ortho,quick){
  const wires=P.wiresOn(p,page),ends=wires.map(w=>{const a=P.get(p,w.from),b=P.get(p,w.to),o=geo.get(w.from)?.outs.find(x=>x.id===w.fp),i=geo.get(w.to)?.ins.find(x=>x.id===w.tp);return a&&b&&o&&i?{w,x1:a.x+o.x,y1:a.y+o.y,x2:b.x+i.x,y2:b.y+i.y,dir:i.dir}:null;}).filter(Boolean);
  const out=new Map();
  if(!ortho){for(const e of ends)out.set(e.w.id,[[e.x1,e.y1],[e.x2,e.y2]]);return out;}
  if(quick){for(const e of ends){const m=five((e.x1+e.x2)/2);out.set(e.w.id,e.dir?[[e.x1,e.y1],[e.x2,e.y1],[e.x2,e.y2]]:e.x2>e.x1+10?[[e.x1,e.y1],[m,e.y1],[m,e.y2],[e.x2,e.y2]]:[[e.x1,e.y1],[e.x1+10,e.y1],[e.x1+10,e.y2],[e.x2,e.y2]]);}return out;}
  const walls=P.on(p,page).filter(b=>!T[b.type].text&&!T[b.type].box).map(b=>{const g=geo.get(b.id),small=g.h<=20;return {x:b.x-5,y:b.y-(small?0:b.ident?10:5),w:g.w+15,h:g.h+(small?5:b.ident?20:15)};});
  const key=page+JSON.stringify([walls,ends.map(e=>[e.w.from,e.w.fp,e.x1,e.y1,e.x2,e.y2,e.w.id])]);const hit=routes.get(p.name+page);if(hit?.key===key)return hit.out;
  // The router works on cells of 5 units; half a cell of offset puts its lines on the 5-unit grid.
  const list=ends.map(e=>({id:e.w.id,source:e.w.from+'|'+e.w.fp,x1:e.x1+5,y1:e.y1+2.5,x2:e.dir?e.x2+5:e.x2,y2:(e.dir==='top'?e.y2-5:e.dir==='bottom'?e.y2+5:e.y2)+2.5}));
  const found=WireRouter.route(walls,list,G,true);
  for(const e of ends){const pts=(found.get(e.w.id)||[]).slice(1,-1).map(([x,y])=>[x-2.5,y-2.5]);out.set(e.w.id,WireRouter.squeeze([[e.x1,e.y1],...pts,[e.x2,e.y2]]));}
  routes.set(p.name+page,{key,out});if(routes.size>40)routes.delete(routes.keys().next().value);
  return out;
 }
 // Where wires from one output split: any point with three or more directions.
 function dots(p,page,paths){
  const at=new Map();for(const w of P.wiresOn(p,page)){const pts=paths.get(w.id);if(!pts)continue;for(let k=1;k<pts.length;k++){const [a,b]=[pts[k-1],pts[k]],dx=Math.sign(b[0]-a[0]),dy=Math.sign(b[1]-a[1]);if(dx&&dy)return [];let [x,y]=a;for(let n=0;n<4000&&(x!==b[0]||y!==b[1]);n++){mark(x,y,dx,dy);x+=dx*Math.min(5,Math.abs(b[0]-x)||5);y+=dy*Math.min(5,Math.abs(b[1]-y)||5);mark(x,y,-dx,-dy);}}
   function mark(x,y,dx,dy){const key=w.from+'|'+w.fp+'|'+x+'|'+y;at.set(key,(at.get(key)||0)|(dx>0?1:dx<0?2:dy>0?4:8));}}
  const out=[];for(const [k,v]of at)if([1,2,4,8].filter(b=>v&b).length>2){const q=k.split('|');out.push([+q[2],+q[3]]);}return out;
 }
 // ---- Blocks --------------------------------------------------------------------
 const text=(x,y,s,cls,o={})=>el('text',{x,y,class:cls,...o},s);
 const fit=(s,w,size)=>{const n=Math.max(2,Math.floor(w/(size*0.5)));return s.length>n?s.slice(0,n-1)+'…':s;};
 function block(p,b,g,o){
  const d=T[b.type],n=el('g',{class:'fb k-'+(d.text?'text':d.box?'box':d.op?'op':'block')+(o.sel?.has(b.id)?' sel':'')+(o.now===b.id?' now':'')+(o.bad?.has(b.id)?' bad':''),transform:`translate(${b.x} ${b.y})`,'data-id':b.id});
  if(d.box){n.append(el('rect',{class:'border-hit',width:g.w,height:g.h}),el('rect',{class:'border',width:g.w,height:g.h}));if(o.sel?.has(b.id)&&o.mode==='edit')n.append(el('rect',{class:'grip',x:g.w-6,y:g.h-6,width:10,height:10,'data-grip':b.id}));return n;}
  if(d.text){n.append(el('rect',{class:'text-hit',width:g.w,height:g.h}));g.lines.forEach((l,k)=>n.append(text(3,(b.size||12)*(k*1.25+1),l,'comment c-'+(b.color||'black')+(b.bold?' bold':''),{'font-size':b.size||12})));return n;}
  const val=o.val?.(b.id),type=o.val?P.typeOf(p,b.id):'',live=o.mode==='sim';
  if(d.constant){n.append(el('rect',{class:'body',width:g.w,height:g.h}),text(g.w/2,8,show(p,b,d.params[0]),'v'));}
  else if(b.type==='NOT')n.append(el('path',{class:'body',d:'M0 0V10L10 5z'}),el('circle',{class:'body',cx:12.5,cy:5,r:2.5}));
  else if(d.op==='mux')n.append(el('path',{class:'body',d:'M0 0L20 8V22L0 30z'}),el('path',{class:'stub',d:'M10 0V4'}),text(6,13,'1','port mid'),text(6,23,'0','port mid'));
  else if(d.round){n.append(el('path',{class:'stub',d:'M0 10H2M18 10H20M10 18V20'}),el('circle',{class:'body',cx:10,cy:10,r:8}),text(10,14,d.op,'sym'));}
  else if(d.op)n.append(el('rect',{class:'body',width:g.w,height:g.h}),text(g.w/2,13,d.op,'title small'));
  else{
   n.append(el('rect',{class:'body',width:g.w,height:g.h}));
   const mid=g.named&&!d.expr&&!d.hfb&&!d.wide?g.w/2+6:g.w/2;
   n.append(text(live&&type==='B'&&g.h<=40?(g.w-11)/2:mid,d.expr?15:d.wide||g.h>40?18:live&&type!=='B'?14:g.h/2+4,b.type,'title'));
   if(d.expr)g.lines.forEach((l,k)=>n.append(text(g.w/2,g.h-5-(g.lines.length-1-k)*10,l,'code')));
   if(g.named&&!d.expr)for(const i of g.ins)n.append(text(5,i.y+3,d.hfb?i.name:i.id==='in'?'':i.id,'port'));
   if(d.hfb)for(const q of g.outs)n.append(text(g.w-4,q.y+3,q.name,'port end'));
   if(!live)d.params.forEach((q,k)=>{const two=d.wide,col=two?(k<Math.ceil(d.params.length/2)?0:1):0,row=two?k%Math.ceil(d.params.length/2):k,x=two?26+col*57:g.w-50,y=(two?32:28)+row*20,W=two?52:45;const s=q.text?EboBlocks.curve(b.p.Points).pts.length+' points':show(p,b,q);n.append(el('rect',{class:'par',x,y,width:W,height:15}),el('rect',{class:'par-gap',x:x+2,y:y-2,width:Math.min(W-6,q.id.length*3.9+2),height:4}),text(x+3,y+2.5,q.id,'pn'),text(x+W/2,y+12,fit(s,W-2,8.5),'v'));});
  }
  // Values: gray boxes inside the block while simulating, beside the output in the Graphics Viewer.
  if(live&&val!==undefined&&!d.constant&&!d.hfb){const s=P.show(val,type);if(d.op)n.append(el('g',{class:'val out'},el('rect',{x:g.w+2,y:g.outs.length?g.outs[0].y+3:12,width:s.length*5+4,height:10}),text(g.w+4+s.length*2.5,(g.outs[0]?.y||9)+11,s,'vv')));else if(type==='B')n.append(el('g',{class:'val'},el('rect',{x:g.w-11,y:five(g.h/2)-6,width:10,height:12}),text(g.w-6,five(g.h/2)+3.5,s,'vv')));else{const W=Math.min(g.w-8,Math.max(24,s.length*5+6)),y=d.expr?20:g.h>40?Math.min(24,g.h-14):g.h-13,x=(g.named&&!d.expr&&!d.wide?g.w/2+6:g.w/2)-W/2;n.append(el('g',{class:'val'},el('rect',{x,y,width:W,height:11}),text(x+W/2,y+9,s,'vv')));}}
  if(b.ident&&(!o.onlyPublic||b.pub))n.append(text(0,-4,fit(b.ident,Math.max(g.w+10,60),7.6),'ident'));
  // The outside world: an arrow with the signal type on input and output blocks.
  if(d.ext==='in'){const y=five(g.h/2);n.append(el('path',{class:'ext',d:`M-20 ${y}H-1M-6 ${y-4}L-1 ${y}L-6 ${y+4}`}),text(-20,y-9,P.WORD[d.out],'kind',{'text-anchor':'middle'}));}
  if(d.ext==='out'){const y=five(g.h/2);n.append(el('path',{class:'ext',d:`M${g.w} ${y}H${g.w+20}M${g.w+14} ${y-4}L${g.w+20} ${y}L${g.w+14} ${y+4}`}),text(g.w+20,y-9,P.WORD[d.out],'kind',{'text-anchor':'middle'}));}
  if(o.mode==='live'&&val!==undefined&&!d.constant){const q=g.outs[0]||{x:g.w,y:five(g.h/2)};n.append(text(q.x+3,q.y+13,type==='B'?(val?'True':'False'):P.show(val,type),'live'));if(d.ext==='in'){const s=type==='B'?(val?'True':'False'):P.show(val,type),w=s.length*5.4+4;n.append(el('rect',{class:'live-in',x:-24-w/2,y:five(g.h/2)+4,width:w,height:12}),text(-24,five(g.h/2)+13.5,s,'live mid'));}}
  if(o.mode==='edit'){for(const i of g.ins)n.append(el('circle',{class:'hit in',cx:i.x-(i.dir?0:3),cy:i.y+(i.dir==='top'?-3:i.dir==='bottom'?3:0),r:6,'data-in':i.id}));for(const q of g.outs)n.append(el('circle',{class:'hit out',cx:q.x+3,cy:q.y,r:7,'data-out':q.id}));}
  return n;
 }
 function arrow(pts,binary,dir){const [x,y]=pts[pts.length-1],d=dir==='top'?`M${x-2.5} ${y-6}L${x} ${y}L${x+2.5} ${y-6}z`:dir==='bottom'?`M${x-2.5} ${y+6}L${x} ${y}L${x+2.5} ${y+6}z`:`M${x-6} ${y-2.5}L${x} ${y}L${x-6} ${y+2.5}z`;return el('path',{class:binary?'head hollow':'head',d});}
 // o: mode 'edit' | 'sim' | 'live', sel, val(id), ortho, bw, onlyPublic, quick, wire (selected wire id), now, bad
 function draw(svg,p,page,o){
  const list=P.on(p,page),geo=new Map(list.map(b=>[b.id,shape(p,b)])),paths=route(p,page,geo,o.ortho!==false,o.quick),behind=el('g'),lines=el('g'),front=el('g');
  for(const w of P.wiresOn(p,page)){const pts=paths.get(w.id);if(!pts)continue;const bin=P.typeOf(p,w.from,w.fp)==='B',d='M'+pts.map(q=>q.join(' ')).join('L'),dir=geo.get(w.to).ins.find(i=>i.id===w.tp)?.dir;lines.append(el('g',{class:'wire'+(w.id===o.wire?' sel':'')+(w.color?' c-'+w.color:''),'data-wire':w.id},el('path',{class:'whit',d}),el('path',{class:'line',d}),arrow(pts,bin,dir)));if(T[P.get(p,w.to).type].expr)lines.append(text(pts[pts.length-1][0]-3,pts[pts.length-1][1]-4,w.tp,'port ext-name'));}
  for(const [x,y]of dots(p,page,paths))lines.append(el('circle',{class:'dot',cx:x,cy:y,r:2.2}));
  for(const b of list){const g=geo.get(b.id),n=block(p,b,g,o);(T[b.type].box?behind:front).append(n);if(T[b.type].expr&&o.mode==='edit')for(const i of g.ins)if(!P.wireTo(p,b.id,i.id))front.append(text(b.x-3,b.y+i.y-4,i.id,'port ext-name'),el('path',{class:'stub',d:`M${b.x-10} ${b.y+i.y}H${b.x}`}));}
  svg.classList.toggle('ortho',o.ortho!==false);svg.replaceChildren(behind,lines,front);
  let w=0,h=0;for(const b of list){const g=geo.get(b.id);w=Math.max(w,b.x+g.w+(T[b.type].ext==='out'?45:0));h=Math.max(h,b.y+g.h);}
  return {geo,paths,w,h};
 }
 return {draw,shape,route,el,five};
})();
