// Draws the wiring diagrams: real-looking devices, the wires between them, the current in them, and a multimeter whose probes stand on the terminals.
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg',still=matchMedia('(prefers-reduced-motion:reduce)'),phone=matchMedia('(max-width:859px)');
const el=(tag,at={},...kids)=>{const n=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(at))if(v!==undefined)n.setAttribute(k,v);n.append(...kids);return n;},tag=(name,cls,text)=>{const n=document.createElement(name);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
let id='',fault='',probe='',set={},geo=null,tips=null,frame=0,paused=false,turned=45,clock=0;
const CX=14,text=(x,y,s,cls,anchor='middle')=>el('text',{x,y,class:cls,'text-anchor':anchor},s),circuit=()=>Circuits.of(id);
// ---- the picture of one device; o is its left lower corner
const picture=(name,x,y,s=1,more={})=>{const d=Devices[name];return el('image',{href:Pictures[name],x:x-d.o[0]*s,y:y-d.o[1]*s,width:d.w*s,height:d.h*s,...more});};
function place(p,plugY){const s=p.s||1,y=p.plug?plugY:p.y,d=Devices[p.pic],to=([x,yy])=>[p.x+(x-d.o[0])*s,y+(yy-d.o[1])*s];return {...p,y,s,d,to,terms:d.t.map(to),screws:(d.n||[]).map(to)};}
const round=(pts,r)=>{let d='M'+pts[0].map(v=>v.toFixed(1)).join(' ');for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],c=pts[i+1];if(!c){d+='L'+b.map(v=>v.toFixed(1)).join(' ');break;}const l=Math.hypot(b[0]-a[0],b[1]-a[1]),m=Math.hypot(c[0]-b[0],c[1]-b[1]),q=Math.min(r,l/2,m/2);if(q<.6)continue;const p=[b[0]+(a[0]-b[0])/l*q,b[1]+(a[1]-b[1])/l*q],n=[b[0]+(c[0]-b[0])/m*q,b[1]+(c[1]-b[1])/m*q];d+='L'+p.map(v=>v.toFixed(1)).join(' ')+'Q'+b.map(v=>v.toFixed(1)).join(' ')+' '+n.map(v=>v.toFixed(1)).join(' ');}return d;};
function wire(w,lifted){
 const [key,color,from,to,way,o={}]=w,end=ref=>{if(!ref)return null;const [k,n]=ref.split('.');return geo.parts[k].terms[n].slice();},a=end(from),b=end(to);let pts=way.map(p=>p.slice());
 if(a){a[0]+=o.fx||0;pts[0][0]=a[0];pts.unshift(a);}
 if(b){b[0]+=o.tx||0;pts.at(-1)[0]=b[0];pts.push(b);}
 const loose=o.cut||lifted===key,ends=[];let tip=null;const lines=[];
 // off at the device: the end hangs next to its terminal
 if(o.off&&a){const down=pts[1][1]>a[1]?1:-1,side=pts[2][0]<pts[1][0]?1:-1;pts.splice(0,1,[a[0]+side*11,a[1]+down*13],[a[0],a[1]+down*25]);ends.push([pts[0],[side*5,-down*8]]);}
 if(loose&&o.jacket){const m=138;lines.push(round([...pts.slice(0,2),[m-7,pts[1][1]]],8),round([[m+7,pts.at(-2)[1]],...pts.slice(-2)],8));}
 else if(loose&&b){const up=b[1]>pts.at(-2)[1],side=pts.at(-2)[0]>=pts.at(-3)[0]?1:-1,y=b[1]-(up?30:-30);pts[pts.length-1]=[b[0],y];tip=[b[0]-side*9,y+(up?16:-16)];lines.push(round([...pts,tip],8));}
 else lines.push(round(pts,8));
 const g=el('g',{class:'wire '+color+(o.thick?' thick':'')});for(const d of lines)g.append(el('path',{d,class:'edge'}),el('path',{d,class:'core'}),el('path',{d,class:'shine'}));
 if(loose&&o.jacket)g.append(el('path',{d:`M131 ${pts[1][1]}h4M145 ${pts.at(-2)[1]}h-4`,class:'bare'}));
 for(const [[x,y],[dx,dy]] of ends)g.append(el('path',{d:`M${x} ${y}l${dx} ${dy}`,class:'bare'}));
 if(tip)g.append(el('path',{d:`M${tip[0]} ${tip[1]}l${(tip[0]-b[0])*.45} ${b[1]>tip[1]?8:-8}`,class:'bare'}));
 const flow=lines.map(d=>el('path',{d,class:'flow'}));g.append(...flow);geo.wires[key]={g,flow,tip:tip&&[tip[0]+(tip[0]-b[0])*.45,tip[1]+(b[1]>tip[1]?8:-8)]};return g;
}
// ---- the whole picture for one circuit, one way to wire it and one measurement
function build(){
 const c=circuit(),h=Circuits.height(id),small=phone.matches,base=h-22,top=base-Devices.ctl.o[1],plugY=top+Devices.ctl.shelf,list=Circuits.parts(id,fault),m={...c.meters[probe],...(c.meters[probe].swap||{})[fault]};
 geo={parts:{},wires:{},small,m};const under=el('g'),faces=el('g'),wires=el('g'),front=el('g'),labels=el('g');
 for(const p of list)if(!p.on)geo.parts[p.k]=place(p,plugY);
 for(const p of list)if(p.on){const [k,n]=p.on.split('.'),at=geo.parts[k].terms[n],d=Devices[p.pic],s=p.s||1,flip=p.flip?-1:1;geo.parts[p.k]={...p,s,d,x:at[0]+(d.o[0]-d.t[0][0])*s,y:at[1]+(d.o[1]-d.t[0][1])*s*flip,terms:[at,geo.parts[k].terms[+n+1]],screws:[],legs:{a:[at[0]+3*s,at[1]-9*s*flip],b:[geo.parts[k].terms[+n+1][0]-3*s,at[1]-9*s*flip]}};}
 if(!c.free){under.append(picture('ctl',CX,base));const at=([x,y])=>[CX+x-Devices.ctl.o[0],top+y];geo.lcd=at(Devices.ctl.lcd);const n=at(Devices.ctl.name);labels.append(text(n[0]+4,n[1]+4.5,'Controller','onDark','start'));geo.leds=Devices.ctl.leds.map(l=>{const [x,y]=at(l),q=el('circle',{cx:x,cy:y,r:3.4,class:'lamp'});labels.append(q);return q;});geo.screen=[text(geo.lcd[0]+9,geo.lcd[1]+23.5,'','lcdName','start'),text(geo.lcd[0]+177,geo.lcd[1]+23.5,'','lcdValue','end')];labels.append(...geo.screen);}
 geo.live={};
 for(const p of Object.values(geo.parts)){
  const d=p.d,live=geo.live[p.k]={};
  if(p.flip)front.append(el('g',{transform:`translate(0 ${2*p.y}) scale(1 -1)`},picture(p.pic,p.x,p.y,p.s)));
  else (p.on?front:under).append(picture(p.pic,p.x,p.y,p.s));
  const row=(names,terms,y,cls)=>names.forEach((n,i)=>labels.append(text(terms[i][0],y,n,cls)));
  if(p.plug)row(p.names,p.terms,top+Devices.ctl.names+2.5,'onDark');
  else if(p.names){row(p.names,p.terms,p.to([0,d.names])[1]+(p.pic==='relay'?11:p.pic==='rh'?3:5),d.ink||'onLight');if(p.top)row(p.top,p.terms.slice(p.names.length),p.to([0,d.names2])[1]+6,d.ink||'onLight');}
  if(p.cap&&d.name){const [x,y]=p.to(d.name);labels.append(text(x,y+4,p.cap[0],'onDark','start'));}
  else if(p.cap){const [s,x,y,anchor='start',two]=p.cap;labels.append(text(x,y,s,'cap',anchor));if(two)labels.append(text(x,y+18,two,'cap',anchor));}
  if(d.lcd){const [x,y]=p.to(d.lcd),w=d.lcd[2]*p.s,q=d.lcd[3]*p.s,cls=p.pic==='rh'?'glow':'ink';live.face=q>45?[text(x+w/2,y+q*.44,'','face '+cls),text(x+w/2,y+q*.8,'','unit '+cls)]:[text(x+w*.5,y+q*.5+(p.pic==='trn'?-1:7.5),'','face '+cls),text(x+w*.5,y+q*.88,'','unit '+cls)];if(p.pic==='rh')live.face[1].classList.add('gone');labels.append(...live.face);}
  if(d.lamps){live.lamps=d.lamps.map(q=>{const [x,y]=p.to(q),n=el('circle',{cx:x,cy:y,r:3.6*p.s,class:'lamp'});labels.append(n);return n;});}
  if(d.led){const [x,y]=p.to(d.led);live.led=el('circle',{cx:x,cy:y,r:3.6*p.s,class:'lamp'});labels.append(live.led);}
  if(d.hub&&p.pic==='act'){const [x,y]=p.to(d.hub);live.hub=el('g',{},picture('hub',x,y,p.s));live.at=[x,y];front.append(live.hub);}
  if(p.pic==='fan'){const [x,y]=p.to(d.hub);live.fan=el('g',{class:'blades'},picture('blades',x,y,p.s));live.fan.style.transformOrigin=`${x}px ${y}px`;under.insertBefore(live.fan,under.lastChild);}
  if(d.dial){const [x,y]=p.to(d.dial),clip='dial-'+p.k;live.dial=el('g',{class:'dial'},el('g',{'clip-path':`url(#${clip})`},picture(p.pic,p.x,p.y,p.s)));live.dial.style.transformOrigin=`${x}px ${y}px`;front.append(el('clipPath',{id:clip},el('circle',{cx:x,cy:y+3.4,r:23.4})),live.dial);}
 }
 for(const w of c.wires(fault))wires.append(wire(w,m.lift));
 // the grey jacket of a cable lies over its wires
 for(const [x1,y,x2] of c.jackets?c.jackets(fault):[])for(const cls of ['edge','core','shine'])wires.append(el('path',{d:`M${x1} ${y-(cls==='shine'?10:0)}H${x2}`,class:'jacket '+cls}));
 const spark=c.spark&&c.spark(fault);if(spark)wires.append(el('circle',{cx:spark[0],cy:spark[1],r:13,class:'ring'}));
 if(c.through){const [x,y]=geo.parts.s.to(geo.parts.s.d.wireout);geo.amps=text(x-2,y-14,'','cap','end');labels.append(geo.amps);}
 // the meter: next to the circuit, or below it on a phone
 const k=small?.64:1,mx=small?206:444,my=small?h+320*.64+2:Math.min(h-26,440),M=Devices.meter,to=([x,y])=>[mx+(x-M.o[0])*k,my+(y-M.o[1])*k],kind=geo.kind=Circuits.state(id,set,fault).read[probe][0];
 const tool=el('g',{},picture('meter',mx,my,k)),[dx,dy]=to(M.dial),l=to(M.lcd),jack={black:to(M.com),red:to(kind==='ma'?M.ma:M.v)};
 geo.knob=el('g',{class:'knob'},picture('dial',dx,dy,k));geo.knob.style.transformOrigin=`${dx}px ${dy}px`;geo.knob.style.transform=`rotate(${{vac:-36,vdc:0,ohm:36,ma:72}[kind]}deg)`;tool.append(geo.knob);
 geo.digits=text(l[0]+(small?82:86)*k,l[1]+39*k,'','digits','end');geo.unit=text(l[0]+118*k,l[1]+39*k,'','digitsUnit','end');geo.kindText=text(l[0]+7*k,l[1]+14*k,'','digitsKind','start');if(small)for(const n of [geo.digits,geo.unit,geo.kindText])n.classList.add('tiny');tool.append(geo.digits,geo.unit,geo.kindText);
 const plugs=el('g');for(const q of ['black','red'])plugs.append(picture(q==='red'?'plugr':'plugb',jack[q][0],jack[q][1],k));
 geo.jack=Object.fromEntries(Object.entries(jack).map(([q,[x,y]])=>[q,[x,y+22*k]]));
 geo.lead={black:el('g',{class:'cable black'}),red:el('g',{class:'cable red'})};geo.hand={black:el('g',{},picture('probeb',0,0,.62)),red:el('g',{},picture('prober',0,0,.62))};
 geo.stub={black:el('g',{class:'cable black'}),red:el('g',{class:'cable red'})};geo.under=my+6*k;geo.lane=c.lane||405;geo.over=top+40;for(const o of [geo.lead,geo.stub])for(const q of ['black','red'])o[q].append(el('path',{class:'edge'}),el('path',{class:'core'}),el('path',{class:'shine'}));
 const all=[0,0,small?420:640,small?h+320*.64+28:h],svg=el('svg',{viewBox:all.join(' '),'aria-hidden':'true'},el('rect',{x:-2000,y:0,width:all[2]+4000,height:all[3],class:'ground'}),under,wires,front,labels,...(small?[geo.lead.black,geo.lead.red,tool,geo.stub.black,geo.stub.red]:[tool,geo.lead.black,geo.lead.red]),plugs,geo.hand.black,geo.hand.red);
 $('wire-picture').replaceChildren(svg);reach();update();
}
// where the two probes stand: on a screw, on the leg of a resistor, or on the bare end of a wire that was taken off
function spot(ref){if(ref[0]==='~'){const w=geo.wires[ref.slice(1)];return w.tip||[60,300];}const [k,n]=ref.split('.'),p=geo.parts[k];return p.legs?p.legs[n]:p.screws[n];}
const slope=(ref,y,red,x)=>{if(geo.small&&x>300)return red?-118:-106;const low=ref[0]==='~'||geo.parts[ref.split('.')[0]]?.plug||geo.parts[ref.split('.')[0]]?.legs;return low?(red?50:66):y>400?(red?56:70):(red?118:106);};
function reach(){
 const want={};for(const q of ['black','red']){const ref=geo.m[q],[x,y]=spot(ref);want[q]=[x,y,slope(ref,y,q==='red',x)];}
 // the probe further left leans further away from the other one
 const from=tips||want,start=performance.now();cancelAnimationFrame(frame);const go=now=>{const k=tips&&!still.matches?Math.min(1,(now-start)/260):1,s=1-(1-k)**3;tips=Object.fromEntries(['black','red'].map(q=>[q,want[q].map((v,i)=>from[q][i]+(v-from[q][i])*s)]));hold();if(k<1)frame=requestAnimationFrame(go);};go(start);
}
function hold(){for(const q of ['black','red']){
 const [x,y,a]=tips[q],r=a*Math.PI/180,L=142*.62,ex=x+Math.sin(r)*L,ey=y-Math.cos(r)*L,[jx,jy]=geo.jack[q],n=v=>v.toFixed(1);let d,stub='';
 if(geo.small){ // the lead runs down beside the controller, passes below the meter and comes up into its jack
  const cx=geo.lane+(q==='red'?0:9),b=geo.under;d=`M${n(ex)} ${n(ey)}C${n(Math.min(ex+Math.sin(r)*62,cx+4))} ${n(ey-Math.cos(r)*62)} ${cx} ${n(ey-20)} ${cx} ${n(Math.max(ey+70,geo.over))}V${n(b-26)}C${cx} ${n(b+19)} ${n(jx)} ${n(b+19)} ${n(jx)} ${n(b-3)}V${n(jy)}`;stub=`M${n(jx)} ${n(b+1)}V${n(jy)}`;}
 else{const far=Math.min(150,60+Math.abs(jx-ex)*.35);d=`M${n(ex)} ${n(ey)}C${n(ex+Math.sin(r)*far)} ${n(ey-Math.cos(r)*far)} ${n(jx)} ${n(jy+74+(q==='red'?14:0))} ${n(jx)} ${n(jy)}`;}
 for(const p of geo.lead[q].children)p.setAttribute('d',d);if(stub)for(const p of geo.stub[q].children)p.setAttribute('d',stub);geo.hand[q].setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${a.toFixed(2)})`);
}}
// ---- what changes with the slider and the switches
const write=(n,s)=>{if(n&&n.textContent!==s)n.textContent=s;};
function update(){
 const c=circuit(),s=Circuits.state(id,set,fault),off=geo.m.off,flow=off?{}:s.flow;
 if(geo.screen){const lcd=off||s.lcd;write(geo.screen[0],lcd[0]);write(geo.screen[1],lcd[1]);geo.leds.forEach((l,i)=>l.setAttribute('class','lamp'+(s.dark?'':i===0?' green':i===1?' green beat':'')));}
 for(const [k,w] of Object.entries(geo.wires))w.flow.forEach(p=>p.setAttribute('class','flow'+(flow[k]?' '+flow[k]:'')));
 for(const [k,l] of Object.entries(geo.live)){
  if(l.face){const f=off&&id==='resistor'?['','']:s.face?.[k]||['',''];write(l.face[0],f[0]);write(l.face[1],f[1]);}
  if(l.led)l.led.setAttribute('class','lamp'+(s.led?.[k]&&!off?' '+s.led[k]:''));
  if(l.lamps)l.lamps.forEach((n,i)=>n.setAttribute('class','lamp'+(s.lamps?.[k]?.[i]?' green':'')));
  if(l.dial)l.dial.style.transform=`rotate(${s.turn?.[k]??(id==='safety'?-20:0)}deg)`;
  if(l.fan)l.fan.classList.toggle('on',!!s.spin?.[k]);
  if(l.hub&&s.hub){turned=s.hub[k];}else if(l.hub&&!('drive' in s))turned=0;
 }
 geo.run=s.drive||0;hub();
 if(geo.amps)write(geo.amps,set.on?'Motor, '+s.amps.toFixed(1)+' A':'Motor, 0 A');
 const [kind,value,unit]=s.read[probe];write(geo.digits,value);write(geo.unit,unit);write(geo.kindText,{vac:'AC',vdc:'DC',ohm:'',ma:'DC'}[kind]);
 if(kind!==geo.kind){geo.kind=kind;geo.knob.style.transform=`rotate(${{vac:-36,vdc:0,ohm:36,ma:72}[kind]}deg)`;}
 $('wire-says').textContent=(off?`The wire is off for this measurement, so the controller shows ${off[1].replace(/\.$/,'')}. With the wire on: `+s.say:s.say).replace(/(\d) (?=(V|Ω|mA|VA|A|%|°F|Hz|in\.)(\W|$))/g,'$1\u00a0');$('wire-says').classList.toggle('wrong',!!s.bad);$('wire-reads').textContent='The meter shows '+(value==='OL'?'OL, no connection':value.includes('−−')?'a jumping value':value+' '+unit+({vac:' AC',vdc:' DC'}[kind]||''))+'.'+(off?` The wire is off, so the controller shows ${off[1]}.`+(off[2]?' '+off[2]:''):'');
}
// the hub of an actuator turns from 0 to 90 degrees; a floating one moves as long as its output is on
function hub(){for(const l of Object.values(geo.live))if(l.hub)l.hub.setAttribute('transform',`rotate(${(turned*.9-45).toFixed(1)} ${l.at[0].toFixed(1)} ${l.at[1].toFixed(1)})`);}
setInterval(()=>{if(!geo?.run||paused||document.hidden)return;const v=Math.max(0,Math.min(100,turned+geo.run*1.2));if(v!==turned){turned=v;hub();}},50);
// ---- the choices beside the picture
function choice(name,legend,options,at,change){const f=tag('fieldset','choice'),l=tag('legend','',legend);f.append(l);for(const [value,label] of options){const row=tag('label'),i=tag('input');i.type='radio';i.name=name;i.value=value;i.checked=value===at;i.autocomplete='off';i.addEventListener('change',()=>change(value));row.append(i,tag('span','',label));f.append(row);}return f;}
function controls(){
 const words=Words[id],c=circuit(),box=$('wire-set'),kids=[];
 $('wire-how').replaceChildren(choice('wire-how','Wiring',[['','Correct'],...Object.entries(words.faults)],fault,v=>{fault=v;build();}));
 for(const [k,s] of Object.entries(c.set)){
  if(s.names)kids.push(choice('wire-'+k,s.label,s.names.map((n,i)=>[String(i),n]),String(set[k]),v=>{set[k]=Number(v);update();}));
  else{const p=tag('p','slide'),l=tag('label','',s.label),v=tag('output'),i=tag('input'),show=()=>{v.textContent=set[k].toFixed(s.digits||0)+s.unit;i.setAttribute('aria-valuetext',v.textContent);};i.type='range';i.id='wire-'+k;i.min=s.lo;i.max=s.hi;i.step=s.step;i.value=set[k];i.autocomplete='off';l.htmlFor=i.id;v.htmlFor=i.id;i.addEventListener('input',()=>{set[k]=Number(i.value);show();update();});show();p.append(l,v,i);kids.push(p);}
 }
 box.replaceChildren(...kids);box.hidden=!kids.length;
 const note=tag('p','note',words.meters[probe][1]);$('wire-probe').replaceChildren(choice('wire-probe','Measure',Object.entries(words.meters).map(([k,[n]])=>[k,n]),probe,v=>{probe=v;note.textContent=words.meters[v][1];build();}),note);
}
$('wire-pause').addEventListener('click',()=>{paused=!paused;$('wire-view').classList.toggle('paused',paused);$('wire-pause').textContent=paused?'Move again':'Pause';});
// ---- one circuit at a time; the address of the page names it, so it can be shared
const IDS=[...document.querySelectorAll('.circuit')].map(s=>s.id.slice(8));
function show(focus){
 const asked=location.hash.slice(1),k=IDS.includes(asked)?asked:phone.matches?'':IDS[0];document.body.classList.toggle('at-list',!k);
 for(const s of document.querySelectorAll('.circuit'))s.hidden=s.id!=='circuit-'+k;for(const l of document.querySelectorAll('[data-go]')){if(l.dataset.go===k)l.setAttribute('aria-current','page');else l.removeAttribute('aria-current');}
 document.title=(k?$('title-'+k).textContent+', a wiring diagram':'Wiring diagrams for building automation')+' | The Controls Exchange';
 if(k){const fresh=k!==id;id=k;$('circuit-'+k).querySelector('.slot').append($('wire-view'));if(fresh){fault='';probe=Object.keys(circuit().meters)[0];set=Circuits.start(k);tips=null;turned=45;}controls();build();const i=IDS.indexOf(k),next=IDS[(i+1)%IDS.length];$('wire-next').href='#'+next;$('wire-next').textContent='Next: '+$('title-'+next).textContent;}
 if(focus){if(phone.matches)scrollTo(0,0);else if(k&&$('circuit-'+k).getBoundingClientRect().top<0)scrollTo(0,scrollY+$('circuit-'+k).getBoundingClientRect().top-24);if(k)$('circuit-'+k).focus({preventScroll:true});}
}
addEventListener('hashchange',()=>show(true));phone.addEventListener('change',()=>{if(matchMedia('print').matches)return;if(document.body.classList.contains('at-list'))show();else{tips=null;build();}});
document.querySelector('[data-skip]').addEventListener('click',ev=>{ev.preventDefault();$(id&&!document.body.classList.contains('at-list')?'circuit-'+id:'wire-list').focus();});
show();
