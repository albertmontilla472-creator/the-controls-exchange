// The editor for CFC: elements on a free sheet, joined by lines, with the number that gives the order of execution.
const QxCfc=(()=>{
 const {on,h}=Wb,{S}=QxState,{pic}=QxIcons,G=QxGraph,O=QxOnline,A=QxAssist,X=QxTypes,N=QxNets,s=N.s,up=t=>String(t).toUpperCase();let ui=null;const attach=x=>{ui=x;};
 const U=8,ROW=16,QQ='???',txt=t=>t&&t.trim()?t:QQ,snap=v=>Math.max(0,Math.round(v/U)*U),ORDERED=new Set(['box','out','jump','label','return']);
 let pen=null;const tw=(t,bold)=>{pen??=document.createElement('canvas').getContext('2d');pen.font=(bold?'bold ':'')+'11px "Segoe UI",Tahoma,"Open Sans",Arial,sans-serif';return pen.measureText(String(t)).width;};
 const up8=v=>Math.ceil(v/U)*U;
 // Size and pins of an element. Pin places are the ends of the short lines outside of it.
 function form(e){
  if(e.k==='box'){const own=!!N.SIGN[up(e.n)]||G.OPS[up(e.n)]!==undefined||G.isConv(e.n||''),fb=A.defByName(e.n)?.kind==='fb',lab=p=>own&&p.n!=='EN'&&p.n!=='ENO'&&!Array.isArray(G.OPS[up(e.n)])||own&&/^(IN\d?|OUT)$/.test(p.n)&&!/^(SEL|MUX|LIMIT)$/i.test(e.n)?'':p.n,l=Math.max(0,...e.in.map(p=>tw(lab(p)))),r=Math.max(0,...e.out.map(p=>tw(lab(p)))),n=Math.max(1,e.in.length,e.out.length),w=up8(Math.max(tw(txt(e.n),true)+34,l+r+(l&&r?22:14),56)),hh=32+n*ROW;
   return {w,h:hh,fb,lab,in:e.in.map((p,i)=>({n:p.n,neg:p.neg,x:-U,y:32+i*ROW})),out:e.out.map((p,i)=>({n:p.n,x:w+U,y:32+i*ROW}))};}
  const t=e.k==='return'?'RETURN':e.k==='label'?txt(e.t)+':':txt(e.t),side=e.k==='jump'?U*2:0,w=up8(Math.max(tw(t)+(e.k==='mark'||e.k==='sink'?34:16),40))+side,z={w,h:ROW,side,t,in:[],out:[]};
  if(e.k==='in'||e.k==='sink')z.out=[{n:'OUT',x:w+U,y:U}];if(['out','jump','return','mark'].includes(e.k))z.in=[{n:'IN',neg:e.neg,x:-U,y:U}];if(e.k==='note'){const l=txt(e.t).split('\n');z.w=up8(Math.max(...l.map(x=>tw(x)))+12);z.h=l.length*14+6;}return z;
 }
 // ---- Lines ----
 // Every line runs along the grid. Of all ways with few bends, the one that crosses the least is taken.
 function routes(els,wires,F){
  const place=new Map(els.map(e=>[e.id,e])),rects=els.filter(e=>e.k!=='note').map(e=>{const f=F.get(e.id);return {id:e.id,x1:e.x-2,x2:e.x+f.w+2,y1:e.y-2-(f.fb?12:0),y2:e.y+f.h+2};}),used=[],out=new Map();
  const hit=(x1,y1,x2,y2)=>{const a=Math.min(x1,x2),b=Math.max(x1,x2),c=Math.min(y1,y2),d=Math.max(y1,y2);let n=0;for(const r of rects)if(b>r.x1&&a<r.x2&&d>r.y1&&c<r.y2)n++;return n;};
  const cost=(pts,src)=>{let c=(pts.length-2)*3;for(let i=1;i<pts.length;i++){const [x1,y1]=pts[i-1],[x2,y2]=pts[i],v=x1===x2;c+=(Math.abs(x2-x1)+Math.abs(y2-y1))/60+hit(x1,y1,x2,y2)*60;for(const u of used){if(u.src===src)continue;if(u.v===v){if(v?u.a===x1&&Math.min(y1,y2)<u.d&&Math.max(y1,y2)>u.c:u.a===y1&&Math.min(x1,x2)<u.d&&Math.max(x1,x2)>u.c)c+=40;}else if(v?x1>u.c&&x1<u.d&&u.a>Math.min(y1,y2)&&u.a<Math.max(y1,y2):y1>u.c&&y1<u.d&&u.a>Math.min(x1,x2)&&u.a<Math.max(x1,x2))c+=1.5;}}return c;};
  const list=wires.map(w=>{const a=place.get(w.a[0]),b=place.get(w.b[0]),p=a&&F.get(a.id).out.find(q=>up(q.n)===up(w.a[1])),q=b&&F.get(b.id).in.find(x=>up(x.n)===up(w.b[1]));return p&&q?{w,src:w.a.join('|'),x1:a.x+p.x,y1:a.y+p.y,x2:b.x+q.x,y2:b.y+q.y,a,b}:null;}).filter(Boolean).sort((p,q)=>Math.abs(p.x2-p.x1)+Math.abs(p.y2-p.y1)-Math.abs(q.x2-q.x1)-Math.abs(q.y2-q.y1));
  for(const l of list){
   const {x1,y1,x2,y2}=l;let best=null,least=1e9;const test=p=>{const pts=p.filter((q,i)=>!i||q[0]!==p[i-1][0]||q[1]!==p[i-1][1]).filter((q,i,a)=>!i||i===a.length-1||!(a[i-1][0]===q[0]&&a[i+1][0]===q[0]||a[i-1][1]===q[1]&&a[i+1][1]===q[1])),c=cost(pts,l.src);if(c<least-1e-6){least=c;best=pts;}};
   if(y1===y2&&x2>=x1)test([[x1,y1],[x2,y2]]);if(x2>=x1)for(let x=x2;x>=x1;x-=U)test([[x1,y1],[x,y1],[x,y2],[x2,y2]]);
   if(x2<x1||least>=60){const A_=rects.find(r=>r.id===l.a.id),B_=rects.find(r=>r.id===l.b.id),low=Math.max(A_.y2,B_.y2),top=Math.min(A_.y1,B_.y1);const ys=[];for(let k=1;k<9;k++)ys.push(Math.ceil((low+k*U)/U)*U,Math.floor((top-k*U)/U)*U);if(B_.y1-A_.y2>=16)ys.push(snap((B_.y1+A_.y2)/2));if(A_.y1-B_.y2>=16)ys.push(snap((A_.y1+B_.y2)/2));for(const y of ys)if(y>=0)for(const a of [0,1,2,3])for(const b of [0,1,2,3])test([[x1,y1],[x1+a*U,y1],[x1+a*U,y],[x2-b*U,y],[x2-b*U,y2],[x2,y2]]);}
   best??=[[x1,y1],[x2,y1],[x2,y2]];out.set(l.w.id,best);for(let i=1;i<best.length;i++){const [a,b]=best[i-1],[c,d]=best[i],v=a===c;used.push({v,a:v?a:b,c:v?Math.min(b,d):Math.min(a,c),d:v?Math.max(b,d):Math.max(a,c),src:l.src});}
  }
  // Dots where a line splits
  const dots=new Map(),by=new Map();for(const l of list){if(!by.has(l.src))by.set(l.src,[]);by.get(l.src).push(out.get(l.w.id));}
  for(const [src,ls]of by)if(ls.length>1)for(const [i,p]of ls.entries())for(const [x,y]of p.slice(1,-1))for(const [k,q]of ls.entries()){if(i===k)continue;for(let n=1;n<q.length;n++){const [a,b]=q[n-1],[c,d]=q[n];if(a===c?x===a&&y>Math.min(b,d)&&y<Math.max(b,d):y===b&&x>Math.min(a,c)&&x<Math.max(a,c))dots.set(x+','+y,{x,y,src});}const at=q.findIndex(z=>z[0]===x&&z[1]===y),me=p.findIndex(z=>z[0]===x&&z[1]===y);if(at>0&&at<q.length-1&&(q[at+1][0]!==x&&p[me+1][0]===x||Math.sign(q[at+1][1]-y)!==Math.sign(p[me+1][1]-y)))dots.set(x+','+y,{x,y,src});}
  return {out,dots:[...dots.values()]};
 }
 // ---- Drawing of one element ----
 function drawEl(e,f,num,o={}){
  const g=s('g',{class:'ce ce-'+e.k+(o.sel?' sel':''),transform:`translate(${e.x} ${e.y})`,'data-id':e.id}),text=(x,y,t,cls,anchor,more={})=>s('text',{x,y,class:cls,'text-anchor':anchor,...more},t),stub=(p,inn)=>s('path',{class:'stub',d:inn?`M${p.x} ${p.y}H0`:`M${f.w} ${p.y}H${p.x}`});
  if(e.k==='note'){g.append(s('rect',{class:'body note',x:0,y:0,width:f.w,height:f.h}),...txt(e.t).split('\n').map((t,i)=>text(6,14+i*14,t,'nt',null)));return g;}
  for(const p of f.in)g.append(stub(p,true));for(const p of f.out)g.append(stub(p));
  if(e.k==='box'){
   g.append(s('rect',{class:'shade',x:3,y:3,width:f.w,height:f.h}),s('rect',{class:'body',x:0,y:0,width:f.w,height:f.h}),text(f.w/2,14,txt(e.n),'bt'+(/^\?/.test(txt(e.n))?' q':''),'middle',{'data-part':'n'}));if(f.fb)g.append(text(f.w/2,-4,txt(e.inst),'inst'+(/^\?/.test(txt(e.inst))?' q':''),'middle',{'data-part':'inst'}));
   for(const [i,p]of e.in.entries())if(f.lab(p))g.append(text(5,f.in[i].y+4,p.n,'pin'));for(const [i,p]of e.out.entries())if(f.lab(p))g.append(text(f.w-5,f.out[i].y+4,p.n,'pin','end'));
  }else if(e.k==='mark'||e.k==='sink')g.append(s('path',{class:'body dash',d:e.k==='mark'?`M0 0H${f.w-8}l8 8-8 8H0l8-8z`:`M8 0H${f.w}l-8 8 8 8H8L0 8z`}),text(f.w/2,12,f.t,null,'middle',{'data-part':'t'}));
  else{const x=f.side;g.append(s('rect',{class:'shade',x:x+3,y:3,width:f.w-x,height:f.h}));if(x)g.append(s('path',{class:'body',d:`M0 0l${x} 8-${x} 8z`}));g.append(s('rect',{class:'body',x,y:0,width:f.w-x,height:f.h}),text(x+(f.w-x)/2,12,f.t,(e.k==='return'?'bt':/^\?/.test(f.t)?'q':''),'middle',{'data-part':'t'}));if(e.k==='out'&&(e.m||e.neg))g.append(s('rect',{class:'srb',x:-1,y:-7,width:12,height:11}),text(5,2,e.m||'N','srt','middle'));}
  for(const p of f.in)if(p.neg)g.append(s('circle',{class:'neg',cx:-4,cy:p.y,r:3.4}));
  if(num!==undefined)g.append(s('g',{class:'order'},s('rect',{x:f.w-9,y:-7,width:Math.max(14,7+String(num).length*6),height:14,rx:3}),text(f.w-9+Math.max(14,7+String(num).length*6)/2,4,String(num),null,'middle')));
  return g;
 }
 const numbers=els=>{const m=new Map();let k=0;for(const e of els)if(ORDERED.has(e.k))m.set(e.id,k++);return m;};
 const line=(pts,cls,id,src)=>s('path',{class:cls,d:'M'+pts.map(p=>p.join(' ')).join('L'),'data-wire':id,'data-src':src});
 // A picture for Help and the examples
 function picture(C){const F=new Map(C.els.map(e=>[e.id,form(e)])),R=routes(C.els,C.wires,F),no=numbers(C.els),all=C.els.map(e=>[e.x+F.get(e.id).w+14,e.y+F.get(e.id).h+8]),pts=[...R.out.values()].flat(),x0=Math.min(...C.els.map(e=>e.x))-12,y0=Math.min(...C.els.map(e=>e.y-(F.get(e.id).fb?16:8)),...pts.map(p=>p[1]))-2,w=Math.max(...all.map(a=>a[0]),...pts.map(p=>p[0]+4))-x0,hh=Math.max(...all.map(a=>a[1]),...pts.map(p=>p[1]+4))-y0;return s('svg',{class:'cfc-pic',viewBox:`${x0} ${y0} ${w} ${hh}`,width:w,height:hh,role:'img'},...[...R.out.values()].map(p=>line(p,'w')),...R.dots.map(d=>s('circle',{class:'dot-w',cx:d.x,cy:d.y,r:2.2})),...C.els.map(e=>drawEl(e,F.get(e.id),no.get(e.id))));}
 // Builds elements in code: used by the examples and Help
 const make=(k,x,y,t,o={})=>({id:G.uid(),k,x,y,...(k==='box'?{}:{t}),...o});
 function boxOf(n,x=0,y=0,inst='',o={}){const d=A.defByName(n),p=G.pinsOf(n,d,o.count||2)||{in:['IN1','IN2'],out:['OUT']};return {id:G.uid(),k:'box',x,y,n:d?.name||n,inst,in:[...(o.en?['EN']:[]),...p.in].map(q=>({n:q})),out:[...(o.en?['ENO']:[]),...p.out].map(q=>({n:q}))};}
 const wire=(a,p,b,q)=>({id:G.uid(),a:[a.id,p],b:[b.id,q]});

 // ---- The editor ----
 function create(o){
  const E={o,kind:'cfc'},C=()=>o.cfc,svg=s('svg',{class:'cfc-svg'}),cellsBox=h('div',{class:'cells'}),sheet=h('div',{class:'cfc-sheet'},svg,cellsBox),el=h('div',{class:'cfc',tabindex:0,role:'group','aria-label':'Chart of '+o.name},sheet),status=h('p',{class:'sr','aria-live':'polite'}),wrap=h('div',{class:'gwrap'},el,status);E.el=wrap;
  const sel=new Set();let pin=null,wireSel='',F=new Map(),R={out:new Map(),dots:[]},cells=[],lines=[],size=[0,0],shift=null,edit=null,ghost=null;
  const online=()=>S.online,by=id=>C().els.find(e=>e.id===id),change=(run,same)=>QxState.change(()=>run(C()),same),z=()=>S.opt.zoom/100;
  const at=(x,y)=>{const r=svg.getBoundingClientRect(),k=r.width/size[0]||1;return [(x-r.left)/k,(y-r.top)/k];};
  const moved=e=>shift&&sel.has(e.id)?{...e,x:Math.max(0,e.x+shift[0]),y:Math.max(0,e.y+shift[1])}:e;
  const pinAt=(id,out,n)=>{const e=by(id),f=F.get(id),p=(out?f.out:f.in).find(q=>up(q.n)===up(n));return [e.x+p.x,e.y+p.y];};
  // ---- Painting ----
  function draw(){
   const els=C().els.map(moved);F=new Map(els.map(e=>[e.id,form(e)]));R=routes(els,C().wires,F);const no=numbers(C().els),fr=online()?O.frame(o):null;
   size=[Math.max(1400,...els.map(e=>e.x+F.get(e.id).w+240)),Math.max(900,...els.map(e=>e.y+F.get(e.id).h+160))];svg.setAttribute('width',size[0]);svg.setAttribute('height',size[1]);lines=[];
   const ws=C().wires.flatMap(w=>{const p=R.out.get(w.id);if(!p)return [];const src=w.a.join('|'),e=line(p,'w'+(wireSel===w.id?' sel':''),w.id,src);lines.push({e,src,a:w.a});return [line(p,'w-hit',w.id,src),e];});
   const parts=els.map(e=>{const g=drawEl(e,F.get(e.id),no.get(e.id),{sel:sel.has(e.id)}),f=F.get(e.id);for(const [out,list]of [[false,f.in],[true,f.out]])for(const p of list){const on_=pin&&pin.id===e.id&&pin.out===out&&up(pin.n)===up(p.n);g.append(s('rect',{class:'pin-dot'+(on_?' on':''),x:p.x-3,y:p.y-3,width:6,height:6}),s('rect',{class:'pin-hit',x:out?f.w:p.x-4,y:p.y-7,width:U+4,height:14,'data-pin':p.n,'data-out':out?'1':'0'}));}return g;});
   svg.replaceChildren(...ws,...R.dots.map(d=>s('circle',{class:'dot-w','data-src':d.src,cx:d.x,cy:d.y,r:2.2})),...parts);
   cells=[];cellsBox.replaceChildren();if(fr)live(els,fr);
  }
  function live(els,fr){const put=(path,n,getF,x,y)=>{const c=O.cell(path,n,getF,'cv');c.style.left=x+'px';c.style.top=y+'px';cellsBox.append(c);};
   for(const e of els){const f=F.get(e.id);if(e.k==='in'||e.k==='out'){const n=O.app().eval(e.t||'',fr.D);if(n&&n.t&&X.isElem(n.t)&&n.c===undefined)put(O.absolute(e.t,fr),n,()=>O.frame(o)?.f||{},e.x+f.w+(e.k==='in'?1:10),e.y-(e.k==='in'?7:3));}
    else if(e.k==='box')for(const p of f.out){const n=value(e,p.n,fr);if(n&&X.isElem(n.t))put(f.fb&&p.n!=='ENO'?O.absolute(e.inst+'.'+p.n,fr):'',n,()=>O.frame(o)?.f||{},e.x+f.w+1,e.y+p.y-15);}}
  }
  function value(e,p,fr){if(e.k==='in')return O.app().eval(e.t||'',fr.D);if(e.k==='sink'){const m=C().els.find(q=>q.k==='mark'&&up(q.t)===up(e.t)),w=m&&C().wires.find(q=>q.b[0]===m.id);return w&&w.a[0]!==e.id?value(by(w.a[0]),w.a[1],fr):null;}const d=A.defByName(e.n);if(d?.kind==='fb'&&p!=='ENO')return O.app().eval((e.inst||'')+'.'+p,fr.D);const t=fr.D.taps?.[e.id+':'+up(p)];return t?{t,get:f=>f.$t?.[e.id+':'+up(p)]}:null;}
  function paint(){edit?.end();for(const id of [...sel])if(!by(id))sel.delete(id);if(pin&&!by(pin.id))pin=null;if(wireSel&&!C().wires.some(w=>w.id===wireSel))wireSel='';sheet.style.setProperty('--z',z());draw();tick();}
  function tick(){
   if(!online())return;const fr=O.frame(o);O.tickAll(cellsBox);const val=new Map();for(const l of lines){if(!val.has(l.src)){const e=by(l.a[0]);let v;try{const n=fr&&value(e,l.a[1],fr);v=n&&X.base(n.t).kind==='bool'?!!n.get(fr.f):undefined;}catch{}val.set(l.src,v);}const v=val.get(l.src);l.e.classList.toggle('on',v===true);l.e.classList.toggle('off',v===false);}
   const here=O.here(),bad=S.plc.state==='exception',fl=O.flowed();for(const g of svg.querySelectorAll('.ce')){const k=o.id+':'+g.dataset.id,m=O.mark(k);g.classList.toggle('bp',m==='bp');g.classList.toggle('bpoff',m==='bpoff');g.classList.toggle('here',k===here&&!bad);g.classList.toggle('boom',k===here&&bad);g.classList.toggle('flow',!!fl?.has(k));}
  }
  // ---- Selection ----
  const tell=()=>{const l=[...sel].map(by).filter(Boolean);status.textContent=l.length===1?nameOf(l[0]):l.length?l.length+' elements':'';ui.focus(E);ui.place();};
  const nameOf=e=>({in:'Input ',out:'Output ',box:'Box ',jump:'Jump ',label:'Label ',return:'Return',note:'Comment ',mark:'Connection mark ',sink:'Connection mark '}[e.k])+(e.k==='box'?e.n+' '+(e.inst||''):e.t||'');
  function select(ids,p=null,w=''){edit?.end();sel.clear();for(const i of [ids].flat())if(i)sel.add(i);pin=p;wireSel=w;draw();tick();tell();}
  const one=()=>sel.size===1?by([...sel][0]):null;
  // ---- Typing ----
  function type(e=one(),start,part){
   if(!e)return;if(online()){const fr=O.frame(o);if(fr&&(e.k==='in'||e.k==='out')){const p=O.absolute(e.t,fr);if(O.canWrite(O.node(p)))O.press(p);}return;}if(e.k==='return')return;
   if(e.k==='note')return Wb.ask('Comment','Comment:',e.t||'',{rows:4,max:1000}).then(t=>{if(t!==null)change(()=>{by(e.id).t=t;});});
   const fb=e.k==='box'&&F.get(e.id).fb,k=e.k==='box'?part==='inst'&&fb?'inst':'n':'t',t=svg.querySelector(`.ce[data-id="${e.id}"] [data-part="${k}"]`)||svg.querySelector(`.ce[data-id="${e.id}"] .body`),r=t.getBoundingClientRect(),b=svg.querySelector(`.ce[data-id="${e.id}"] .body`).getBoundingClientRect();
   edit=A.inline({o,wrap,rect:{left:b.left,top:r.top,width:b.width-22,height:r.height},was:txt(e[k]),start,want:k==='n'?'box':'any',done:v=>{edit=null;if(k==='n')setBox(e.id,v);else{change(()=>{by(e.id)[k]=v;});if(v&&['in','out'].includes(e.k)||k==='inst'&&v)declare(e.id,v,k);}},next:d=>step(d),back:()=>el.focus({preventScroll:true}),cancel:()=>{edit=null;}});
  }
  async function declare(id,v,k){const e=by(id);let t='';if(k==='inst')t=e.n;else{const w=C().wires.find(w=>e.k==='in'?w.a[0]===id:w.b[0]===id);if(w){const q=by(e.k==='in'?w.b[0]:w.a[0]),p=e.k==='in'?w.b[1]:w.a[1];if(q?.k==='box')t=pinType(q,p);}}if(await A.check1(o,v,t))ui.refresh();}
  const pinType=(b,p)=>{const d=A.defByName(b.n),v=d?.vars.find(v=>v.key===up(p));if(v)return v.type?.name||v.typeName;if(/^(EN|ENO)$/.test(p)||/^(AND|OR|XOR|NOT|EQ|NE|GT|GE|LT|LE)$/i.test(b.n)&&(p==='OUT'||/^(AND|OR|XOR|NOT)$/i.test(b.n)))return 'BOOL';if(d?.kind==='function')return d.ret?.name||'';const m=/^(?:(\w+)_)?TO_(\w+)$/i.exec(b.n);return m?p==='OUT'?m[2]:m[1]||'':'';};
  // A new type for a box: its pins change, lines to pins that still exist stay.
  function setBox(id,name){
   if(!name)return;let inst=false;change(c=>{const e=by(id),n=boxOf(name,0,0,'',{count:Math.max(2,e.in.filter(p=>p.n!=='EN').length),en:e.in.some(p=>p.n==='EN')}),d=A.defByName(name),old=e.in.filter(p=>p.n!=='EN').map(p=>p.n),fresh=n.in.filter(p=>p.n!=='EN').map(p=>p.n);e.n=n.n;for(const w of c.wires)if(w.b[0]===id&&!n.in.some(p=>up(p.n)===up(w.b[1]))){const k=old.indexOf(w.b[1]);if(fresh[k]&&!c.wires.some(q=>q.b[0]===id&&up(q.b[1])===up(fresh[k])))w.b[1]=fresh[k];}else if(w.a[0]===id&&!n.out.some(p=>up(p.n)===up(w.a[1])))w.a[1]=n.out.at(-1)?.n;e.in=n.in;e.out=n.out;c.wires=c.wires.filter(w=>(w.b[0]!==id||n.in.some(p=>up(p.n)===up(w.b[1])))&&(w.a[0]!==id||n.out.some(p=>up(p.n)===up(w.a[1]))));if(d?.kind==='fb')inst=!e.inst||e.inst===QQ||!new RegExp('\\b'+e.inst.replace(/[^\w]/g,'.')+'\\s*:\\s*'+d.name+'\\b','i').test(A.holder(o).decl);else e.inst='';});
   if(inst)A.instance(o,A.defByName(name),n=>{const e=by(id);if(e)e.inst=n;});
  }
  // ---- Changing the chart ----
  // Room for a new element that was not dropped at a place
  const room=()=>{const v=el.getBoundingClientRect(),[x,y]=at(v.left+Math.min(v.width/2,220),v.top+Math.min(v.height/2,120));let p=[snap(x),snap(y)];const busy_=q=>C().els.some(e=>{const f=F.get(e.id);return q[0]<e.x+f.w+20&&q[0]+90>e.x-10&&q[1]<e.y+f.h+8&&q[1]+40>e.y-10;});for(let i=0;i<60&&busy_(p);i++)p=[p[0],p[1]+U*3];return p;};
  function insert(item,pt=null){
   if(online())return Wb.toast('Log out to change the program.',true);if(item.k==='pinin'||item.k==='pinout')return addPin(item.k==='pinout');const [x,y]=pt?[snap(pt[0]),snap(pt[1])]:room();let e;if(item.k==='box'){e=boxOf(item.n||QQ,x,y,'');if(!item.n)e.n='';}else e=make(item.k,x,y,item.k==='note'?'Comment':item.k==='mark'?A.freshName('C',C().els.filter(q=>q.k==='mark').map(q=>q.t)):item.k==='sink'?C().els.find(q=>q.k==='mark'&&!C().els.some(r=>r.k==='sink'&&up(r.t)===up(q.t)))?.t||'':'');
   change(c=>{c.els.push(e);});select(e.id);touch(e.id);if(e.k==='box'&&e.n&&A.defByName(e.n)?.kind==='fb')return A.instance(o,A.defByName(e.n),n=>{const q=by(e.id);if(q)q.inst=n;});if(!item.n&&e.k!=='return'&&!(e.k==='mark'||e.k==='sink'&&e.t))type(by(e.id));
  }
  // Pins that lie on each other after a move are joined.
  function touch(id){const e=by(id),f=form(e),free=(q,p)=>!C().wires.some(w=>w.b[0]===q&&up(w.b[1])===up(p)),add=[];for(const q of C().els){if(q.id===id||q.k==='note')continue;const g=form(q);for(const p of f.out)for(const r of g.in)if(e.x+p.x===q.x+r.x&&e.y+p.y===q.y+r.y&&free(q.id,r.n))add.push([[id,p.n],[q.id,r.n]]);for(const p of f.in)for(const r of g.out)if(e.x+p.x===q.x+r.x&&e.y+p.y===q.y+r.y&&free(id,p.n))add.push([[q.id,r.n],[id,p.n]]);}if(add.length)change(c=>{for(const [a,b]of add)c.wires.push({id:G.uid(),a,b});},'move');}
  function connect(a,b){if(a.out===b.out)return Wb.toast('Connect an output with an input.',true);const [x,y]=a.out?[a,b]:[b,a];change(c=>{c.wires=c.wires.filter(w=>!(w.b[0]===y.id&&up(w.b[1])===up(y.n)));c.wires.push({id:G.uid(),a:[x.id,x.n],b:[y.id,y.n]});});}
  function addPin(out){const e=one();if(!e||e.k!=='box')return Wb.toast('Select a box first.',true);const d=A.defByName(e.n),more=G.pinsOf(e.n,d,2)?.more;if(out||!more){const n=G.pinsOf(e.n,d,2),want=(out?n?.out:n?.in)||[],have=(out?e.out:e.in).map(p=>up(p.n)),miss=want.find(p=>!have.includes(up(p)));if(!miss)return Wb.toast(out?'This box has no other output.':'This box has a fixed number of inputs.',true);return change(()=>{const l=out?by(e.id).out:by(e.id).in,q=want.indexOf(miss);l.splice(Math.min(l.length,q+(l[0]?.n==='EN'||l[0]?.n==='ENO'?1:0)),0,{n:miss});});}if(e.in.length>30)return;change(()=>{const q=by(e.id),n=q.in.filter(p=>p.n!=='EN').length;q.in.push({n:up(q.n)==='MUX'?'IN'+(n-1):'IN'+(n+1)});});}
  function remove(){
   if(online())return;if(wireSel)return change(c=>{c.wires=c.wires.filter(w=>w.id!==wireSel);});if(pin){const p=pin,w=C().wires.filter(w=>p.out?w.a[0]===p.id&&up(w.a[1])===up(p.n):w.b[0]===p.id&&up(w.b[1])===up(p.n));if(w.length)return change(c=>{c.wires=c.wires.filter(q=>!w.includes(q));});const e=by(p.id);if(e.k==='box'&&!p.out&&e.in.length>1&&G.pinsOf(e.n,A.defByName(e.n),2)?.more&&e.in.filter(q=>q.n!=='EN').length>2){pin=null;return change(c=>{const q=by(p.id);q.in=q.in.filter(r=>r.n!==p.n);let k=0;const map=new Map();for(const r of q.in)if(/^IN\d+$/.test(r.n)){const n='IN'+(up(q.n)==='MUX'?k:k+1);k++;map.set(r.n,n);r.n=n;}for(const w_ of c.wires)if(w_.b[0]===p.id&&map.has(w_.b[1]))w_.b[1]=map.get(w_.b[1]);});}return;}
   if(!sel.size)return;const ids=new Set(sel);sel.clear();change(c=>{c.els=c.els.filter(e=>!ids.has(e.id));c.wires=c.wires.filter(w=>!ids.has(w.a[0])&&!ids.has(w.b[0]));});
  }
  function copy(cut){if(!sel.size)return;S.clip={k:'cfc',x:structuredClone({els:C().els.filter(e=>sel.has(e.id)),wires:C().wires.filter(w=>sel.has(w.a[0])&&sel.has(w.b[0]))})};if(cut)remove();}
  function paste(){const c=S.clip;if(c?.k!=='cfc'||online())return;const map=new Map(c.x.els.map(e=>[e.id,G.uid()])),els=structuredClone(c.x.els).map(e=>({...e,id:map.get(e.id),x:e.x+U*3,y:e.y+U*3})),wires=c.x.wires.map(w=>({id:G.uid(),a:[map.get(w.a[0]),w.a[1]],b:[map.get(w.b[0]),w.b[1]]}));S.clip.x=structuredClone({els:els.map((e,i)=>({...e,id:c.x.els[i].id})),wires:c.x.wires});change(q=>{q.els.push(...els);q.wires.push(...wires);});select(els.map(e=>e.id));}
  function toggle(kind,m){
   const e=one();if(kind==='neg'){if(pin&&!pin.out)return change(()=>{const q=by(pin.id);if(q.k==='box'){const p=q.in.find(r=>r.n===pin.n);if(p.neg)delete p.neg;else p.neg=true;}else if(q.k==='out'){if(q.neg)delete q.neg;else q.neg=true;}});if(e?.k==='out')return change(()=>{const q=by(e.id);if(q.neg)delete q.neg;else q.neg=true;});return Wb.toast('Select an input pin of a box, or an output.',true);}
   if(kind==='en'){if(e?.k!=='box')return Wb.toast('Select a box first.',true);return change(c=>{const q=by(e.id);if(q.in[0]?.n==='EN'){q.in.shift();q.out=q.out.filter(p=>p.n!=='ENO');c.wires=c.wires.filter(w=>!(w.b[0]===q.id&&w.b[1]==='EN')&&!(w.a[0]===q.id&&w.a[1]==='ENO'));}else{q.in.unshift({n:'EN'});q.out.unshift({n:'ENO'});}});}
   if(kind==='sr'){if(e?.k!=='out')return Wb.toast('Select an output first.',true);return change(()=>{const q=by(e.id),next_=m!==undefined?m:{'':'S',S:'R',R:''}[q.m||''];if(next_)q.m=next_;else delete q.m;});}
  }
  // ---- Order of execution ----
  const index=e=>numbers(C().els).get(e.id);
  function reorder(run){change(c=>{const list=c.els.filter(e=>ORDERED.has(e.k)),rest=c.els.filter(e=>!ORDERED.has(e.k)),mine=list.filter(e=>sel.has(e.id)),others=list.filter(e=>!sel.has(e.id));c.els=[...rest,...run(list,mine,others)];});}
  const ORDER={front:()=>reorder((l,m,r)=>[...m,...r]),back:()=>reorder((l,m,r)=>[...r,...m]),up:()=>reorder(l=>{const q=[...l];for(let i=1;i<q.length;i++)if(sel.has(q[i].id)&&!sel.has(q[i-1].id))[q[i-1],q[i]]=[q[i],q[i-1]];return q;}),down:()=>reorder(l=>{const q=[...l];for(let i=q.length-2;i>=0;i--)if(sel.has(q[i].id)&&!sel.has(q[i+1].id))[q[i+1],q[i]]=[q[i],q[i+1]];return q;}),flow:()=>change(c=>{c.els=G.flowOrder(c);}),place:()=>reorder(l=>[...l].sort((a,b)=>a.y-b.y||a.x-b.x)),
   async set(){const l=C().els.filter(e=>ORDERED.has(e.k)),first=l.findIndex(e=>sel.has(e.id));const t=await Wb.ask('Set Execution Order','New execution number (0..'+(l.length-1)+'):',String(first),{max:4,note:'Current execution number: '+first});if(t===null)return;const n=Number(t);if(!Number.isInteger(n)||n<0||n>=l.length)return Wb.toast('Type a whole number from 0 to '+(l.length-1)+'.',true);reorder((all,m,r)=>[...r.slice(0,n),...m,...r.slice(n)]);}};
  // ---- Mouse, touch and keys ----
  const hitPin=t=>t.dataset?.pin!==undefined?{id:t.closest('.ce').dataset.id,out:t.dataset.out==='1',n:t.dataset.pin}:null;
  on(svg,'pointerdown',e=>{
   if(e.button!==0)return;const p=hitPin(e.target),g=e.target.closest('.ce'),w=e.target.closest('[data-wire]'),add=e.shiftKey||e.ctrlKey||e.metaKey,touchy=e.pointerType==='touch';el.focus({preventScroll:true});
   if(p&&!online()){e.preventDefault();e.stopPropagation();select([],p);let from=p;const had=!p.out&&C().wires.find(q=>q.b[0]===p.id&&up(q.b[1])===up(p.n));if(had)from={id:had.a[0],out:true,n:had.a[1]};const [x1,y1]=pinAt(from.id,from.out,from.n);ghost=null;Wb.track(e,m=>{const [x,y]=at(m.clientX,m.clientY);if(!ghost){if(Math.hypot(x-x1,y-y1)<4&&!had)return;ghost=s('path',{class:'rubber'});svg.append(ghost);if(had)svg.querySelector(`.w[data-wire="${had.id}"]`)?.classList.add('gone');}ghost.setAttribute('d',`M${x1} ${y1}L${x} ${y}`);const t=near(x,y,!from.out);for(const q of svg.querySelectorAll('.pin-dot.ok'))q.classList.remove('ok');if(t)svg.querySelector(`.ce[data-id="${t.id}"] [data-pin="${CSS.escape(t.n)}"][data-out="${t.out?1:0}"]`)?.previousSibling?.classList.add('ok');},(m,cancel)=>{const was=ghost;ghost?.remove();ghost=null;if(!was||cancel)return draw();const [x,y]=at(m.clientX,m.clientY),t=near(x,y,!from.out);if(t){connect(from,t);select([],t);}else if(had)change(c=>{c.wires=c.wires.filter(q=>q.id!==had.id);});else draw();});return;}
   if(g){const id=g.dataset.id,part=e.target.dataset.part,again=sel.has(id)&&sel.size===1&&!add;if(add){if(sel.has(id))sel.delete(id);else sel.add(id);pin=null;wireSel='';draw();tick();tell();return;}if(!sel.has(id))select(id);if(online()||touchy&&!again)return;e.preventDefault();let far=false;const [x0,y0]=at(e.clientX,e.clientY);svg.setPointerCapture?.(e.pointerId);
    Wb.track(e,m=>{const [x,y]=at(m.clientX,m.clientY);if(!far&&Math.hypot(x-x0,y-y0)<4)return;far=true;const d=[Math.round((x-x0)/U)*U,Math.round((y-y0)/U)*U];if(!shift||d[0]!==shift[0]||d[1]!==shift[1]){shift=d;draw();}},(m,cancel)=>{const d=shift;shift=null;if(cancel)return draw();if(!far){if(again)type(by(id),undefined,part);return;}if(d&&(d[0]||d[1])){change(()=>{for(const i of sel){const q=by(i);q.x=Math.max(0,q.x+d[0]);q.y=Math.max(0,q.y+d[1]);}},'move');for(const i of [...sel])touch(i);}else draw();});return;}
   if(w){select([],null,w.dataset.wire);return;}
   if(!add)select([]);if(touchy)return;const [x0,y0]=at(e.clientX,e.clientY);let box=null;Wb.track(e,m=>{const [x,y]=at(m.clientX,m.clientY);if(!box){if(Math.hypot(x-x0,y-y0)<4)return;box=s('rect',{class:'marquee'});svg.append(box);}for(const [k,v]of Object.entries({x:Math.min(x,x0),y:Math.min(y,y0),width:Math.abs(x-x0),height:Math.abs(y-y0)}))box.setAttribute(k,v);},m=>{if(!box)return;box.remove();const [x,y]=at(m.clientX,m.clientY),a=[Math.min(x,x0),Math.min(y,y0)],b=[Math.max(x,x0),Math.max(y,y0)];select([...(add?sel:[]),...C().els.filter(e_=>{const f=F.get(e_.id);return e_.x<b[0]&&e_.x+f.w>a[0]&&e_.y<b[1]&&e_.y+f.h>a[1];}).map(e_=>e_.id)]);});
  });
  const near=(x,y,out)=>{let best=null,d=14;for(const e of C().els){const f=F.get(e.id);for(const p of out?f.out:f.in){const q=Math.hypot(e.x+p.x-x,e.y+p.y-y);if(q<d){d=q;best={id:e.id,out,n:p.n};}}if(!best&&!out&&x>e.x&&x<e.x+f.w&&y>e.y&&y<e.y+f.h){const p=f.in.find(q=>!C().wires.some(w=>w.b[0]===e.id&&up(w.b[1])===up(q.n)));if(p)best={id:e.id,out,n:p.n};}}return best;};
  on(svg,'dblclick',e=>{const g=e.target.closest('.ce');if(g&&!edit&&!hitPin(e.target)){const q=by(g.dataset.id),D=q.k==='box'&&A.defByName(q.n);if(D&&!D.native&&e.target.dataset.part!=='n'&&e.target.dataset.part!=='inst')return ui.open('p:'+D.id);type(q,undefined,e.target.dataset.part);}});
  on(cellsBox,'click',e=>{const v=e.target.closest('.val');if(v?.path)O.press(v.path);});
  on(el,'contextmenu',e=>{e.preventDefault();const v=e.target.closest('.val');if(v?.path)return Wb.menu(e.clientX,e.clientY,ui.valueMenu(v.path),el);const p=hitPin(e.target),g=e.target.closest('.ce'),w=e.target.closest('[data-wire]');if(p)select(p.id,p);else if(g){if(!sel.has(g.dataset.id))select(g.dataset.id);}else if(w)select([],null,w.dataset.wire);else if(sel.size||pin||wireSel)select([]);E.point=at(e.clientX,e.clientY);Wb.menu(e.clientX,e.clientY,menu(),el);});
  function step(d){const l=C().els;if(!l.length)return;const i=l.findIndex(e=>sel.has(e.id)),n=l[(i+d+l.length)%l.length];select(n.id);show(n);}
  const show=e=>{const f=F.get(e.id)||form(e),k=z(),x=e.x*k,y=e.y*k;if(x<el.scrollLeft||x+f.w*k>el.scrollLeft+el.clientWidth)el.scrollLeft=Math.max(0,x-60);if(y-20<el.scrollTop||y+f.h*k>el.scrollTop+el.clientHeight)el.scrollTop=Math.max(0,y-60);};
  on(el,'keydown',e=>{
   if(edit&&el.contains(edit.input))return;const c=e.ctrlKey||e.metaKey,k=e.key,go=run=>{e.preventDefault();e.stopPropagation();run();},a={ArrowLeft:[-U,0],ArrowRight:[U,0],ArrowUp:[0,-U],ArrowDown:[0,U]}[k];
   if(a&&!c&&sel.size&&!online())return go(()=>change(()=>{const l=[...sel].map(by);if(l.every(q=>q.x+a[0]>=0&&q.y+a[1]>=0))for(const q of l){q.x+=a[0];q.y+=a[1];}},'nudge'));if(k==='Escape'&&(sel.size||pin||wireSel))return go(()=>select([]));if((k==='Enter'||k==='F2'&&!e.shiftKey)&&one())return go(()=>type());if(k==='Tab'&&!c&&C().els.length&&sel.size){const l=C().els,i=l.findIndex(q=>sel.has(q.id));if(e.shiftKey?i>0:i<l.length-1)return go(()=>step(e.shiftKey?-1:1));}
   if(c&&k.toLowerCase()==='a')return go(()=>select(C().els.map(q=>q.id)));if(online())return;if(k==='Delete'||k==='Backspace')return go(remove);if(c&&!e.altKey){const m={c:()=>copy(false),x:()=>copy(true),v:paste}[k.toLowerCase()];if(m)return go(m);}if(!c&&!e.altKey&&k.length===1&&k!==' '&&one())return go(()=>type(one(),k));if(k===' '&&!sel.size&&C().els.length)return go(()=>step(1));
  });
  // ---- Menus ----
  function menu(){
   const f=!online(),e=one(),x=(label,icon,run,off_,key)=>({label,icon,run,key,off:!f||!!off_}),D=e?.k==='box'&&A.defByName(e.n);
   return [x('Cut','cut',()=>copy(true),!sel.size,'Ctrl+X'),{label:'Copy',icon:'copy',key:'Ctrl+C',run:()=>copy(false),off:!sel.size},x('Paste','paste',paste,S.clip?.k!=='cfc','Ctrl+V'),x('Delete','delete',remove,!sel.size&&!pin&&!wireSel,'Del'),{label:'Select All',key:'Ctrl+A',run:()=>select(C().els.map(q=>q.id)),off:!C().els.length},'-',{label:'Go To Definition',icon:'goto',run:()=>ui.open('p:'+D.id),off:!(D&&!D.native)},x('Input Assistant\u2026','assist',async()=>{const a=await A.assistant({o,want:e.k==='box'?'box':'any'});if(!a)return;if(e.k==='box')setBox(e.id,a.item.n);else change(()=>{by(e.id).t=a.item.text||a.item.n;});},!e||['return','note'].includes(e.k),'F2'),'-',
    x('Negate','neg',()=>toggle('neg'),!(pin&&!pin.out||e?.k==='out')),x('EN/ENO','boxen',()=>toggle('en'),e?.k!=='box'),{label:'Set/Reset',icon:'setreset',off:!f||e?.k!=='out',sub:[['None',''],['R (Reset)','R'],['S (Set)','S']].map(([label,m])=>({label,checked:e?.k==='out'?(e.m||'')===m:undefined,run:()=>toggle('sr',m)}))},
    {label:'Execution Order',off:!f||![...sel].some(i=>ORDERED.has(by(i)?.k))&&!C().els.length,sub:[x('Send To Front','plus',ORDER.front,!sel.size),x('Send To Back','plus',ORDER.back,!sel.size),x('Move Up','up',ORDER.up,!sel.size),x('Move Down','down',ORDER.down,!sel.size),x('Set Execution Order\u2026',null,ORDER.set,![...sel].some(i=>ORDERED.has(by(i)?.k))),'-',x('Order By Data Flow',null,ORDER.flow),x('Order By Topology',null,ORDER.place)]},
    x('Connect Selected Pins',null,null,true),{label:'Pins',off:!f||e?.k!=='box',sub:[x('Add Input Pin','pinin',()=>addPin(false)),x('Add Output Pin','pinout',()=>addPin(true)),x('Reset Pins','box',()=>setBox(e.id,e.n)),x('Remove Unused Pins','delete',()=>change(c=>{const q=by(e.id);q.in=q.in.filter(p=>c.wires.some(w=>w.b[0]===q.id&&up(w.b[1])===up(p.n)));q.out=q.out.filter((p,i)=>!i||c.wires.some(w=>w.a[0]===q.id&&up(w.a[1])===up(p.n)));}),!A.defByName(e?.n))]},
    ...(e?.k==='box'?['-',{label:'Help on '+(e.n||'boxes'),icon:'help',run:()=>ui.help(e.n)}]:[])];
  }
  function toolbox(){const it=(label,icon,item)=>({label,icon,item}),own=S.prj.pous.filter(p=>['fb','function','program'].includes(p.kind)&&p!==o).map(p=>it(p.name,'prg',{k:'box',n:p.name}));
   return [['CFC',[it('Pointer','pointer',{k:'pointer'}),it('Control Point','cp',{off:'Lines find their way on their own here'}),it('Input','tin',{k:'in'}),it('Output','tout',{k:'out'}),it('Box','box',{k:'box'}),it('Jump','jump',{k:'jump'}),it('Label','label',{k:'label'}),it('Return','ret',{k:'return'}),it('Composer','insbox',{off:'Not part of this simulator'}),it('Selector','insbox',{off:'Not part of this simulator'}),it('Comment','note',{k:'note'}),it('Connection Mark - Source','src',{k:'mark'}),it('Connection Mark - Sink','sink',{k:'sink'}),it('Input Pin','pinin',{k:'pinin'}),it('Output Pin','pinout',{k:'pinout'})]],...(own.length?[['POUs',own]]:[])];}
  function over(x,y){return !!document.elementFromPoint(x,y)?.closest?.('.cfc');}
  function drop(x,y,item){if(over(x,y)&&item.k!=='pointer'){const [a,b]=at(x,y);insert(item,[a-24,b-U]);}}
  const go=id=>{const e=by(id);if(!e)return;select(id);show(e);};
  Object.assign(E,{paint,tick,insert,menu,toolbox,over,drop,end:()=>{},go,copy,paste,remove,toggle,order:ORDER,select,sel,focus:()=>el.focus({preventScroll:true}),resize:()=>{},editSel:()=>type(),bp:()=>one()&&ORDERED.has(one().k)?o.id+':'+one().id:'',status:()=>one()?nameOf(one()):'',barItems:()=>[]});return E;
 }
 return {attach,create,form,routes,picture,make,boxOf,wire,drawEl,tw,U};
})();
