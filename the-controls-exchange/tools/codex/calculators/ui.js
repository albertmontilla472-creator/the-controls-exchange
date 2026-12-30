// The field calculators at work. Every calculator reads its fields, writes its answer and draws its picture. Nothing is saved or sent.
const $=id=>document.getElementById(id),C=Calc,D=Draw,val=id=>{const t=$(id).value.trim();return t===''?NaN:Number(t);},ok=(...n)=>n.every(Number.isFinite);
const fmt=(n,d=0)=>Number.isFinite(n)?n.toLocaleString('en-US',{minimumFractionDigits:0,maximumFractionDigits:d}).replace('-','−'):'',sig=n=>{const a=Math.abs(n);return fmt(n,a>=1000?0:a>=100?1:a>=10?2:a>=1?3:4);},plain=(n,d)=>String(C.round(n,d)),put=(id,n,d=2)=>{if(document.activeElement!==$(id))$(id).value=Number.isFinite(n)?plain(n,d):'';},say=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t;};
const chosen=name=>document.querySelector(`input[name="${name}"]:checked`).value,fill=(id,options,value)=>{$(id).replaceChildren(...options.map(([v,n])=>{const o=new Option(n,v);o.selected=String(v)===String(value);return o;}));};
const row=(cells,mark)=>{const tr=document.createElement('tr');if(mark)tr.className='now';cells.forEach((c,i)=>{const d=document.createElement(i?'td':'th');if(!i)d.scope='row';d.textContent=c;tr.append(d);});return tr;},MISSING='Fill in the empty fields.',clear=(...ids)=>ids.forEach(id=>$(id).replaceChildren());
// What is wrong with the entries: a comma, an empty field, or numbers that can not belong together.
const need=(...ids)=>ids.some(id=>$(id).validity?.badInput)?'Type numbers with a point, such as 4.7.':ids.some(id=>$(id).value.trim()==='')?MISSING:'Use numbers above 0 here.';
const lock=(ids,free)=>ids.forEach(id=>{const on=id===free;$(id).readOnly=on;$(id).closest('.row').classList.toggle('found',on);});
const range=(f,a,b,n=60)=>Array.from({length:n+1},(_,i)=>{const x=a+(b-a)*i/n;return [x,f(x)];});
const last={};
// Temperature out can lie on both sides of temperature in. The first look takes the side that the two fields show.
const way=(id,what)=>{const box=document.querySelector(`input[name="${id}-way"]`).closest('fieldset');if(what==='dt'&&box.hidden){const a=val(id+'-in'),b=val(id+'-out');if(ok(a,b)&&a!==b)document.querySelector(`input[name="${id}-way"][value="${b>a?'up':'down'}"]`).checked=true;}box.hidden=what!=='dt';};
const RUN={
 sensor(from){
  const type=$('sensor-type').value,s=C.sensor(type);if(from==='sensor-r')last.sensor='r';else if(from==='sensor-f')last.sensor='f';
  let f,r;if(last.sensor==='r'){r=val('sensor-r');f=C.degrees(type,r);put('sensor-f',f,1);}else{f=val('sensor-f');r=C.ohms(type,f);put('sensor-r',r,r>=1000?0:1);}
  const good=ok(f,r),typed=last.sensor==='r'?'sensor-r':'sensor-f';say('sensor-a',!ok(val(typed))?need(typed):good?`${s.name}: ${fmt(f,1)} °F is ${fmt(r,r>=1000?0:1)} Ω`:'This is outside of −40 to 248 °F.');
  const lo=0,hi=212,ntc=s.kind==='Thermistor';D.chart($('sensor-d'),{x:{lo,hi,name:'°F'},y:ntc?{lo:300,hi:s.at25===20000?300000:150000,log:true,name:'Ω'}:{lo:800,hi:1700,name:'Ω'},lines:[{pts:range(x=>C.ohms(type,x),lo,hi)}],points:good?[{x:f,y:r,name:`${fmt(f,1)} °F`}]:[]});
  $('sensor-t').replaceChildren(...C.SENSORS.map(o=>{const t=good?C.degrees(o.id,r):NaN;return row([o.name,ok(t)?fmt(t,1)+' °F':'out of range'],o.id===type);}));
 },
 signal(from){
  const s=C.SIGNALS.find(x=>x.id===$('signal-type').value),lo=val('signal-lo'),hi=val('signal-hi'),unit=$('signal-unit').value.trim(),line=C.line(s.lo,s.hi,lo,hi);
  if(from==='signal-type'){last.signal='s';$('signal-s').value=plain((s.lo+s.hi)/2,2);}else if(from==='signal-y')last.signal='y';else if(from==='signal-s')last.signal='s';
  say('signal-s-u',s.unit);say('signal-y-u',unit);let x,y;if(last.signal==='y'){y=val('signal-y');x=line.x(y);put('signal-s',x,3);}else{x=val('signal-s');y=line.y(x);put('signal-y',y,3);}
  const good=ok(lo,hi,x,y)&&lo!==hi;say('signal-a',good?`${sig(x)} ${s.unit} is ${sig(y)} ${unit}`:lo===hi&&ok(lo)?'The two readings must be different.':need('signal-lo','signal-hi',last.signal==='y'?'signal-y':'signal-s'));
  say('signal-b',good?`Scale ${sig(line.scale)}, offset ${sig(line.offset)}. The signal stands at ${fmt((x-s.lo)/(s.hi-s.lo)*100,1)}% of its range.`:'');
  say('signal-n',!good?'':x<s.lo-(s.hi-s.lo)*.02&&s.lo>0?`A signal below ${s.lo} ${s.unit} usually means a broken wire or a sensor without power.`:x>s.hi*1.02?'This is above the range of the sensor.':s.id==='4-20'?'With a 500 Ω resistor across the input this signal becomes 2 to 10\u00a0V.':s.id==='0-10'?'With this signal a broken wire looks like the lowest reading. Check it before you trust a zero.':'');
  if(good)D.chart($('signal-d'),{x:{lo:0,hi:s.hi,name:s.unit},y:{lo:Math.min(lo,hi),hi:Math.max(lo,hi),name:unit},lines:[{pts:[[s.lo,lo],[s.hi,hi]]}],points:[{x,y,name:`${sig(y)} ${unit}`,rise:hi>lo}]});else clear('signal-d');
 },
 address(from){
  let n=val('address-n');const wrong=!ok(n)||n<0||n>255||n%1;if(wrong)n=0;
  const box=$('address-dip'),high=chosen('address-order')==='high',worth=i=>high?128>>i:1<<i;
  if(!box.children.length)for(let i=0;i<8;i++){const b=document.createElement('button');b.type='button';b.setAttribute('role','switch');b.innerHTML='<i></i>';const l=document.createElement('span'),t=document.createElement('small'),m=document.createElement('em');t.textContent=i+1;l.append(b,t,m);box.append(l);b.addEventListener('click',()=>{const on=b.getAttribute('aria-checked')!=='true',w=Number(b.dataset.worth);const now=val('address-n');$('address-n').value=(now>=0&&now<256&&now%1===0?now:0)+(on?w:-w);RUN.address();});}
  const on=[];[...box.children].forEach((l,i)=>{const b=l.firstChild,w=worth(i),set=!!(n&w);if(set)on.push(w);b.dataset.worth=w;b.setAttribute('aria-checked',set);b.setAttribute('aria-label',`Switch ${i+1}, counts ${w}`);l.lastChild.textContent=w;});
  if(wrong){say('address-a','Type a whole number from 0 to 255.');say('address-n2','');return;}
  say('address-a',`Address ${n}`);say('address-n2',(on.length>1?on.sort((a,b)=>a-b).join(' + ')+` = ${n}. `:on.length?'One switch is on. ':'All switches are off. ')+(n<128?'An MS/TP controller that passes the token can use 0 to 127.':n<255?'128 to 254 are only for MS/TP devices that never pass the token.':'255 is the broadcast address. No device can have it.'));
 },
 power(){
  const loads=last.loads.map(l=>({name:l.name,va:(Number(l.n)||0)*(Number(l.va)||0)})),va=loads.reduce((s,l)=>s+l.va,0),size=Number($('power-size').value),ft=val('power-ft'),awg=Number($('power-awg').value),part=va/size*100;
  const gap=last.loads.some(l=>[l.n,l.va].some(x=>String(x).trim()==='')),under=last.loads.some(l=>Number(l.n)<0||Number(l.va)<0),good=!gap&&!under&&ok(ft)&&ft>=0,volts=good?Math.max(0,24-C.drop(va,ft,awg)):NaN;say('power-a',good?`${fmt(va,1)} VA, that is ${fmt(part)}% of the transformer`:gap?MISSING:under?'Use numbers above 0 here.':need('power-ft'));
  say('power-n',!good?'':(part>100?'This is too much. Take a larger transformer or divide the devices.':part>80?'This works, but leave about 20 percent free for the start of actuators and for later.':volts<20.4?'The transformer is large enough.':'There is room for more.')+` The load draws ${fmt(va/24,2)} amps.`+(volts<20.4?` The wire loses ${volts<12?'so much that the devices cannot work':'too much'}. Use a thicker wire, a shorter run or a transformer near the device.`:''));
  if(good)D.power($('power-d'),{va,size,volts,loads});else clear('power-d');
 },
 water(){const what=chosen('water-find');way('water',what);lock(['water-out','water-gpm','water-heat'],{heat:'water-heat',flow:'water-gpm',dt:'water-out'}[what]);
  let a=val('water-in'),b=val('water-out'),g=val('water-gpm'),q=val('water-heat');if(what==='heat'){q=500*g*Math.abs(a-b);put('water-heat',q,0);}else if(what==='flow'){g=Math.abs(q)/500/Math.abs(a-b);put('water-gpm',g,2);}else{b=a+(chosen('water-way')==='up'?1:-1)*Math.abs(q)/500/g;put('water-out',b,1);}
  const good=ok(a,b,g,q)&&g>=0;say('water-a',!good?(what==='flow'&&a===b&&ok(a)?'The two temperatures must be different.':need('water-in',...{heat:['water-out','water-gpm'],flow:['water-out','water-heat'],dt:['water-gpm','water-heat']}[what])):what==='heat'?`${fmt(q)} BTU/h`:what==='flow'?`${fmt(g,1)} GPM`:`${fmt(b,1)} °F`);const h=Math.abs(q);
  say('water-b',good?`That is ${fmt(h/12000,1)} tons or ${fmt(h/3412.1416,1)} kW, with a difference of ${fmt(Math.abs(a-b),1)} °F. ${a>b?'The water gives this heat away.':a<b?'The water takes this heat in.':''}`:'');if(good)D.coil($('water-d'),{kind:'water',left:a,right:b,big:`${fmt(g,1)} GPM`});else clear('water-d');},
 valve(){const what=chosen('valve-find');lock(['valve-cv','valve-dp','valve-gpm'],{flow:'valve-gpm',cv:'valve-cv',dp:'valve-dp'}[what]);
  let cv=val('valve-cv'),dp=val('valve-dp'),g=val('valve-gpm');if(what==='flow'){g=cv*Math.sqrt(dp);put('valve-gpm',g,2);}else if(what==='cv'){cv=g/Math.sqrt(dp);put('valve-cv',cv,2);}else{dp=(g/cv)**2;put('valve-dp',dp,2);}
  const good=ok(cv,dp,g)&&cv>0;say('valve-a',!good?need(...{flow:['valve-cv','valve-dp'],cv:['valve-dp','valve-gpm'],dp:['valve-cv','valve-gpm']}[what]):what==='flow'?`${fmt(g,1)} GPM`:what==='cv'?`Cv ${fmt(cv,2)}`:`${fmt(dp,2)} psi`);if(good){const hi=Math.max(10,dp*1.35);D.chart($('valve-d'),{x:{lo:0,hi,name:'Pressure drop in psi'},y:{lo:0,hi:cv*Math.sqrt(hi)*1.08,name:'GPM'},lines:[{pts:range(p=>cv*Math.sqrt(p),0,hi)}],points:[{x:dp,y:g,name:`${fmt(g,1)} GPM`,rise:true}]});}else clear('valve-d');},
 air(){const what=chosen('air-find');way('air',what);lock(['air-out','air-cfm','air-heat'],{heat:'air-heat',flow:'air-cfm',dt:'air-out'}[what]);
  let a=val('air-in'),b=val('air-out'),g=val('air-cfm'),q=val('air-heat');const k=C.airFactor(val('air-ft'));if(what==='heat'){q=k*g*Math.abs(b-a);put('air-heat',q,0);}else if(what==='flow'){g=Math.abs(q)/k/Math.abs(b-a);put('air-cfm',g,0);}else{b=a+(chosen('air-way')==='up'?1:-1)*Math.abs(q)/k/g;put('air-out',b,1);}
  const good=ok(a,b,g,q,k)&&g>=0,h=Math.abs(q);say('air-a',!good?(what==='flow'&&a===b&&ok(a)?'The two temperatures must be different.':need('air-in','air-ft',...{heat:['air-out','air-cfm'],flow:['air-out','air-heat'],dt:['air-cfm','air-heat']}[what])):what==='heat'?`${fmt(q)} BTU/h`:what==='flow'?`${fmt(g)} CFM`:`${fmt(b,1)} °F`);
  say('air-b',good?`That is ${fmt(h/12000,1)} tons or ${fmt(h/3412.1416,1)} kW, with a difference of ${fmt(Math.abs(a-b),1)} °F. The factor here is ${fmt(k,2)}. ${b>a?'The coil heats.':b<a?'The coil cools.':''}`:'');if(good)D.coil($('air-d'),{kind:'air',left:a,right:b,big:`${fmt(g)} CFM`});else clear('air-d');},
 duct(from){
  const shape=$('duct-shape').value,round=shape==='round';$('duct-b').closest('.row').hidden=round;say('duct-a-l',round?'Diameter':'Width');const a=val('duct-a'),b=val('duct-b'),area=C.area(shape,a,b);if(/vp|v$|cfm/.test(from||''))last.duct=from;
  let v;if(last.duct==='duct-v')v=val('duct-v');else if(last.duct==='duct-cfm')v=val('duct-cfm')/area;else v=C.velocity(val('duct-vp'));const vp=C.velocityPressure(v),cfm=v*area;put('duct-vp',vp,4);put('duct-v',v,0);put('duct-cfm',cfm,0);
  const good=ok(area,v)&&area>0&&v>=0;say('duct-a1',good?`${fmt(cfm)} CFM at ${fmt(v)} ft/min`:need('duct-a',...(round?[]:['duct-b']),last.duct||'duct-vp'));if(good)D.duct($('duct-d'),{shape,a,b:round?a:b,fpm:v});else clear('duct-d');
 },
 box(from){
  const k=val('box-k');let dp=val('box-dp'),cfm=val('box-cfm');if(from==='box-cfm')last.box='cfm';else if(from==='box-dp')last.box='dp';if(last.box==='cfm'){dp=(cfm/k)**2;put('box-dp',dp,3);}else{cfm=k*Math.sqrt(dp);put('box-cfm',cfm,0);}
  const good=ok(k,dp,cfm)&&k>0;say('box-a',good?`${fmt(cfm)} CFM`:need('box-k',last.box==='cfm'?'box-cfm':'box-dp'));if(good){const hi=Math.max(1,dp*1.3);D.chart($('box-d'),{x:{lo:0,hi,name:'Flow pressure in inches of water'},y:{lo:0,hi:k*Math.sqrt(hi)*1.06,name:'CFM'},lines:[{pts:range(p=>k*Math.sqrt(p),0,hi)}],points:[{x:dp,y:cfm,name:`${fmt(cfm)} CFM`,rise:true}]});}else clear('box-d');
  const s=val('box-shows'),m=val('box-hood');say('box-b',ok(k,s,m)&&s>0&&m>0?`New K factor: ${fmt(k*m/s)}. ${Math.abs(s/m-1)<.0005?'Both show the same, so the K factor is right.':`The controller reads ${fmt(Math.abs(s/m-1)*100,1)}% too ${m>s?'low':'high'} now.`}`:'');
 },
 mixed(){const what=chosen('mixed-find');lock(['mixed-part','mixed-ma'],what==='ma'?'mixed-ma':'mixed-part');const oa=val('mixed-oa'),ra=val('mixed-ra');let p=val('mixed-part'),m=val('mixed-ma');if(what==='ma'){m=C.mixed(oa,ra,p);put('mixed-ma',m,1);}else{p=C.share(oa,ra,m);put('mixed-part',p,1);}
  const good=ok(oa,ra,p,m),fits=good&&p>=-.5&&p<=100.5;say('mixed-a',!good?(what!=='ma'&&oa===ra&&ok(oa)?'Outside air and return air have the same temperature. The mixed air cannot show a percentage.':need('mixed-oa','mixed-ra',what==='ma'?'mixed-part':'mixed-ma')):!fits?'The mixed air must lie between outside air and return air.':what==='ma'?`${fmt(m,1)} °F mixed air`:`${fmt(p)}% outside air`);
  say('mixed-n',!good?'':!fits?'A mixed air sensor often sees only one of the two streams. Check where it hangs, and compare all three sensors in the same air.':Math.abs(oa-ra)<10?'Outside air and return air are close together now. A small sensor error changes the result a lot.':m<40?'Below 40 °F the water in a coil can freeze. The freezestat should act here.':'');if(fits)D.mix($('mixed-d'),{oa,ra,part:Math.max(0,Math.min(100,p)),out:m});else clear('mixed-d');},
 humidity(){
  const ot=val('humidity-ot'),or=val('humidity-orh'),rt=val('humidity-rt'),rr=val('humidity-rrh'),ft=val('humidity-ft'),good=ok(ot,or,rt,rr,ft)&&or>0&&rr>0&&or<=100&&rr<=100&&ot>-40&&ot<150&&rt>-40&&rt<150;if(!good){const ids=['humidity-ot','humidity-orh','humidity-rt','humidity-rrh','humidity-ft'];say('humidity-a',ok(...ids.map(val))?'Use a humidity from 1 to 100 percent and a temperature from −40 to 150 °F.':need(...ids));clear('humidity-t','humidity-d');return;}
  const o=C.air(ot,or,ft),r=C.air(rt,rr,ft),less=o.h<r.h;say('humidity-a',Math.abs(o.h-r.h)<.05?'Both carry the same heat, so it makes no difference which air you take.':less?(ot<=rt?'Outside air is cooler and carries less heat. It is good for free cooling.':'Outside air is warmer but drier. It carries less heat than return air.'):ot<rt?'Outside air is cooler but so moist that it carries more heat.':'Outside air carries more heat. Keep it at the minimum.');
  const line=(n,k,u,d)=>row([n,fmt(o[k],d)+' '+u,fmt(r[k],d)+' '+u]);$('humidity-t').replaceChildren(line('Dew point','dew','°F',1),line('Wet bulb','wb','°F',1),line('Enthalpy','h','BTU/lb',1),line('Moisture','grains','grains/lb',0));
  const lo=Math.min(30,Math.floor(Math.min(ot,rt)/10)*10),hi=Math.max(100,Math.ceil(Math.max(ot,rt)/10)*10),top=Math.max(140,Math.ceil(Math.max(o.grains,r.grains)*1.2/20)*20),curve=h=>range(x=>C.air(x,h,ft).grains,lo,hi,70);
  D.chart($('humidity-d'),{h:300,x:{lo,hi,name:'°F'},y:{lo:0,hi:top,name:'grains of water per lb'},lines:[...[20,40,60,80].map(h=>({pts:curve(h),c:'faint',name:h===80?'':h+'%'})),{pts:curve(100),c:'sat',name:'100%'}],points:[{x:ot,y:o.grains,name:'Outside',c:'cold',side:ot<=rt?'l':'r'},{x:rt,y:r.grains,name:'Return',c:'warm',side:ot<=rt?'r':'l'}].map(p=>({...p,plain:true,dy:4}))});
 },
 reset(){
  const x0=val('reset-x0'),x1=val('reset-x1'),y0=val('reset-y0'),y1=val('reset-y1'),x=val('reset-x');say('reset-x-v',`${x} °F`);if(!ok(x0,x1,y0,y1)||x0===x1){say('reset-a',x0===x1&&ok(x0)?'The two days need different temperatures.':need('reset-x0','reset-x1','reset-y0','reset-y1'));say('reset-n','');clear('reset-d');return;}
  const a=Math.min(x0,x1),b=Math.max(x0,x1),line=C.line(x0,x1,y0,y1),f=t=>line.y(Math.max(a,Math.min(b,t))),y=f(x),pad=Math.max(5,Math.abs(y1-y0)*.15);say('reset-a',`Setpoint ${fmt(y,1)} °F at ${x} °F outside`);
  say('reset-n',line.scale?`When it gets 1 °F warmer outside, the setpoint goes ${line.scale<0?'down':'up'} ${fmt(Math.abs(line.scale),2)} °F.`:'Both setpoints are equal, so the weather changes nothing.');D.chart($('reset-d'),{x:{lo:Math.min(-20,a-10),hi:Math.max(100,b+10),name:'Outside in °F'},y:{lo:Math.min(y0,y1)-pad,hi:Math.max(y0,y1)+pad,name:'Setpoint in °F'},lines:[{pts:[[Math.min(-20,a-10),f(a)],[a,f(a)],[b,f(b)],[Math.max(100,b+10),f(b)]]}],points:[{x,y,name:`${fmt(y,1)} °F`,rise:line.scale>0}]});
 },
 speed(){
  const a=val('speed-hz0'),b=val('speed-hz1'),q=val('speed-flow'),p=val('speed-dp'),kw=val('speed-kw');if(!ok(a,b)||a<=0||b<0){say('speed-a',need('speed-hz0','speed-hz1'));clear('speed-t','speed-d');return;}const k=C.laws(a,b);
  say('speed-a',`${fmt(k.flow*100)}% of the flow with ${fmt(k.power*100)}% of the power`);const line=(n,v,m,u,d)=>row([n,ok(v)?fmt(v,d)+u:'',ok(v)?fmt(v*m,d)+u:'']);const key=(tr,c)=>{const i=document.createElement('i');i.className='key '+c;tr.firstChild.prepend(i);return tr;};$('speed-t').replaceChildren(line('Speed',a,k.flow,' Hz',1),key(line('Flow',q,k.flow,'',0),'cold'),key(line('Pressure',p,k.pressure,'',2),'amber'),key(line('Power',kw,k.power,' kW',2),'warm'));
  const hi=Math.max(100,Math.ceil(k.flow*10)*10),top=Math.max(100,Math.ceil(k.power*10)*10);D.chart($('speed-d'),{x:{lo:0,hi,name:'Speed in %'},y:{lo:0,hi:top,name:'% of the value before'},lines:[{pts:range(x=>x,0,hi),c:'cold'},{pts:range(x=>x*x/100,0,hi),c:'amber'},{pts:range(x=>x**3/10000,0,hi),c:'warm'}],points:[{x:k.flow*100,y:k.flow*100,c:'cold',plain:true,name:`Flow ${fmt(k.flow*100)}%`,side:'l'},{x:k.flow*100,y:k.pressure*100,c:'amber',plain:true},{x:k.flow*100,y:k.power*100,c:'warm',plain:true,name:k.flow<.8?`Power ${fmt(k.power*100)}%`:'',side:'r',dy:18}]});
 },
 subnet(){
  const a=C.ip($('subnet-a').value),b=C.ip($('subnet-b').value),bits=Number($('subnet-m').value),port=val('subnet-p'),bad=ok(a)?ok(b)?'':'second':'first';if(bad){say('subnet-v',`The ${bad} address needs four numbers from 0 to 255 with periods between them.`);say('subnet-w','');clear('subnet-t','subnet-d');return;}
  const s=C.subnet(a,bits),t=C.subnet(b,bits),same=s.net===t.net,rows=[['Network',C.dotted(s.net)+' /'+bits],['Devices can use',C.dotted(s.first)+' to '+C.dotted(s.last)],['Broadcast',C.dotted(s.broadcast)],['Room for devices',fmt(s.hosts)]];if(ok(port)&&port>=0&&port<65536&&port%1===0)rows.push(['UDP port in hex',port.toString(16).toUpperCase().padStart(4,'0')+(port===47808?', the usual one for BACnet/IP':'')]);else if(ok(port))rows.push(['UDP port in hex','A port is a whole number from 0 to 65535.']);
  const odd=bits<31&&[[a,s],[b,t]].find(([x,n])=>x===n.net||x===n.broadcast);say('subnet-v',odd?`${C.dotted(odd[0])} is the ${odd[0]===odd[1].net?'name':'broadcast address'} of its subnet. No device can have it.`:a===b?'Both addresses are the same. Two devices cannot share one.':same?'Same subnet':'Two different subnets');say('subnet-w',odd||a===b?'':same?'A Who-Is broadcast from one device reaches the other.':'A Who-Is broadcast stops at the router. You need a BBMD on each side, or one of the devices registers as a foreign device.');
  $('subnet-t').replaceChildren(...rows.map(r=>row(r)));D.bits($('subnet-d'),{address:a,net:s.net,bits});
 },
 units(from){
  const kind=$('units-kind').value,u=C.UNITS.find(x=>x.id===kind),box=$('units-list');if(box.dataset.kind!==kind){box.dataset.kind=kind;box.replaceChildren(...u.units.map(([n],i)=>{const l=document.createElement('label'),s=document.createElement('span'),f=document.createElement('input');f.type='number';f.step='any';f.inputMode='decimal';f.id='units-'+i;s.textContent=n;l.append(f,s);return l;}));last.units=[0,u.start];}
  const m=/^units-(\d)$/.exec(from||'');if(m)last.units=[Number(m[1]),val(from)];const all=C.convert(kind,...last.units);all.forEach((x,i)=>{if(!(m&&i===last.units[0]))$('units-'+i).value=Number.isFinite(x)?String(Number(x.toPrecision(6))):'';});
 }
};
// ---- the lists that the formulas know
fill('sensor-type',C.SENSORS.map(s=>[s.id,s.name]),'10k2');fill('signal-type',C.SIGNALS.map(s=>[s.id,s.name]),'4-20');fill('power-size',C.SIZES.map(s=>[s,s+' VA']),50);fill('power-awg',C.WIRE.map(w=>[w.awg,w.awg+' AWG']),18);fill('units-kind',C.UNITS.map(u=>[u.id,u.name]),'temperature');
fill('subnet-m',Array.from({length:23},(_,i)=>i+8).map(b=>[b,`/${b} = ${C.dotted(2**32-2**(32-b))}`]),24);
document.querySelector('label[for="duct-a"]').id='duct-a-l';
last.loads=[{name:'Controller',n:1,va:10},{name:'Actuators',n:4,va:5},{name:'Sensors',n:2,va:1}];
(()=>{const body=$('power-rows');last.loads.forEach((l,i)=>{const tr=document.createElement('tr'),cell=(key,label,type)=>{const td=document.createElement('td'),f=document.createElement('input');f.type=type;f.value=l[key];f.setAttribute('aria-label',label+', line '+(i+1));if(type==='number'){f.min=0;f.step='any';f.inputMode='decimal';}else f.maxLength=18;f.addEventListener('input',()=>{l[key]=f.value;RUN.power();});td.append(f);return td;};tr.append(cell('name','Device','text'),cell('n','Number','number'),cell('va','VA each','number'));body.append(tr);});
 const more=document.createElement('button');more.type='button';more.className='add';more.textContent='Add a line';more.addEventListener('click',()=>{const l={name:'Device',n:1,va:5};last.loads.push(l);const i=last.loads.length-1,tr=body.rows[0].cloneNode(true);[...tr.querySelectorAll('input')].forEach((f,c)=>{const key=['name','n','va'][c];f.value=l[key];f.setAttribute('aria-label',f.getAttribute('aria-label').replace(/\d+$/,i+1));f.addEventListener('input',()=>{l[key]=f.value;RUN.power();});});body.append(tr);if(last.loads.length>=8)more.disabled=true;RUN.power();tr.querySelector('input').select();});body.closest('.loads').append(more);})();
// ---- one calculator at a time; the address of the page names it, so it can be shared and bookmarked
const IDS=[...document.querySelectorAll('.calc')].map(s=>s.id.slice(5)),phone=matchMedia('(max-width:859px)');let open='';
function show(focus){
 const want=location.hash.slice(1),id=IDS.includes(want)?want:phone.matches?'':'sensor';open=id;document.body.classList.toggle('at-list',!id);
 for(const s of document.querySelectorAll('.calc'))s.hidden=s.id!=='calc-'+id;for(const a of document.querySelectorAll('[data-go]')){if(a.dataset.go===id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');}
 document.title=(id?document.querySelector('#title-'+id).textContent+' calculator':'Field calculators for building controls')+' | The Controls Exchange';if(id)RUN[id]();if(focus){if(phone.matches)scrollTo(0,0);else if(id&&$('calc-'+id).getBoundingClientRect().top<0)scrollTo(0,scrollY+$('calc-'+id).getBoundingClientRect().top-24);if(id)$('calc-'+id).focus({preventScroll:true});}
}
// The first tap into a field selects its number, so that typing replaces it.
let entered=null;addEventListener('focusin',ev=>{entered=ev.target;});addEventListener('click',ev=>{const f=ev.target;if(f===entered&&f.matches('input[type=number],input[type=text]'))f.select();entered=null;});
addEventListener('hashchange',()=>show(true));phone.addEventListener('change',()=>{if(!matchMedia('print').matches&&document.body.classList.contains('at-list'))show();});
document.querySelector('[data-skip]').addEventListener('click',ev=>{ev.preventDefault();$(open?'calc-'+open:'list').focus();});
for(const f of document.querySelectorAll('.sheet-form')){const id=f.closest('.calc').id.slice(5);f.addEventListener('input',ev=>{if(!ev.target.closest('.loads'))RUN[id](ev.target.id);});}
$('units-list').addEventListener('input',ev=>RUN.units(ev.target.id));
new ResizeObserver(()=>{if(open)RUN[open]();}).observe($('work'));
show();
