// Honeywell Spyder block library for the practice simulator: slot names, order, defaults and behavior.
// Written from Honeywell's public Spyder Tool guide (31-00089) in our own words and code.
// Every input can be linked, hold a constant, or be left unconnected. The guide treats "unconnected" and "invalid" differently, so both are kept.
const SPY=(()=>{
 const N='n',B='b',E='e',S='s';
 const out=(id,x={})=>[{id,label:id,k:'out',t:N,on:true,dec:6,...x}];
 // An input with its constant (idPar) and, for logic inputs, its Negate box (idNeg).
 const inp=(id,def=null,x={})=>{const {neg,opts,hide,...rest}=x;return [{id,label:id,k:'in',t:N,on:!hide,dec:6,opts,...rest},{id:id+'Par',label:id,k:'par',t:N,def,nan:true,of:id,opts,dec:6,...rest},...(neg?[{id:id+'Neg',label:'Negate '+id,k:'par',t:B,def:0,of:id,negates:true}]:[])];};
 const many=(name,a,b,def,x)=>Array.from({length:b-a+1},(_,i)=>inp(name+(a+i),def,x)).flat();
 const outs=(name,a,b,x)=>Array.from({length:b-a+1},(_,i)=>out(name+(a+i),x)).flat();
 const set=(id,label,t,def,x={})=>[{id,label,k:'par',t,def,set:true,...(t===N?{dec:0}:{}),...x}];
 const negOut=(id='negate',label='Negate output')=>[{id,label,k:'par',t:B,def:0,set:true,negates:true}];
 const logicIn={neg:true};
 const valid=v=>v!==null&&v!==undefined&&!Number.isNaN(v);
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 // A result outside a single-precision number is invalid.
 const f32=v=>valid(v)&&Math.abs(v)<=3.4028235e38?v:null;
 const get=(c,id)=>c.linked(id)?(valid(c.i[id])?c.i[id]:null):(valid(c.p[id+'Par'])?c.p[id+'Par']:null);
 const open=(c,id)=>!c.linked(id)&&!valid(c.p[id+'Par']);
 const bad=(c,id)=>c.linked(id)&&!valid(c.i[id]);
 const logic=(c,id,missing)=>{const v=get(c,id);return v===null?missing:(v!==0)!==!!c.p[id+'Neg'];};
 const ranged=(c,id,lo,hi,missing)=>{const v=get(c,id);return v===null?missing:clamp(v,lo,hi);};
 const OCC=[[0,'Occupied'],[1,'Unoccupied'],[2,'Bypass'],[3,'Standby'],[255,'Null']];
 const TAIL=[[0,'No Change'],[1,'Absolute'],[2,'Integer'],[3,'Fractional']];
 const tail=(c,v)=>{v=f32(v);if(v===null)return null;return c.p.tail===1?Math.abs(v):c.p.tail===2?Math.trunc(v):c.p.tail===3?v-Math.trunc(v):v;};
 const tailSet=set('tail','TailOperation',E,0,{opts:TAIL});
 const ignore=[{id:'ignore',label:'Ignore invalid inputs',k:'par',t:B,def:0,set:true,newer:true}];
 // The usable inputs of a block that takes a list. null means the answer is invalid.
 const gather=(c,name,n)=>{const list=[];for(let k=1;k<=n;k++){const id=name+k;if(open(c,id))continue;const v=get(c,id);if(v===null){if(c.p.ignore)continue;return null;}list.push(v);}return list;};

 // True and false delays shared by AND, OR and XOR. The output may be negated after the delay.
 const gate=(icon,label,help,missing,result)=>({label,cat:'Logic',icon,help,
  slots:[...many('in',1,6,null,logicIn),...inp('trueDelay',0,{unit:'s'}),...inp('falseDelay',0,{unit:'s'}),...out('OUTPUT'),...negOut()],
  exec:c=>{const s=c.s,want=result([1,2,3,4,5,6].map(k=>logic(c,'in'+k,missing)));if(s.y===undefined){s.y=false;s.t=0;}
   if(want===s.y)s.t=0;else{const wait=ranged(c,want?'trueDelay':'falseDelay',0,32767,0);if(s.t>=wait){s.y=want;s.t=0;}else s.t+=c.dt;}
   c.o.OUTPUT=s.y!==!!c.p.negate;}});

 // ---- Stages ----
 const stageSlots=[...inp('in',null,{unit:'%'}),...inp('maxStgs',1),...inp('minOn',0,{unit:'s'}),...inp('minOff',0,{unit:'s'}),...inp('intstgOn',0,{unit:'s'}),...inp('intstgOff',0,{unit:'s'}),...inp('overrideOff',null,logicIn),...inp('disable',null,logicIn),...out('STAGES_ACTIVE')];
 const cyclerSet=(cph,hyst)=>[...set('cph','cph',N,cph,{lo:0,hi:60}),...set('anticAuth','anticipatorAuthority',N,100,{unit:'%',lo:0,hi:200}),...set('hyst','hyst',N,hyst,{unit:'%',lo:0,hi:100})];
 function runStages(c){
  const s=c.s,times=['minOn','minOff','intstgOn','intstgOff'].map(id=>ranged(c,id,0,65535,null));
  if(s.n===undefined)Object.assign(s,{n:0,up:times[2]||0,down:Infinity,since:[]});
  if(logic(c,'disable',false)||open(c,'in')||open(c,'maxStgs')||times.includes(null)){s.n=0;s.since=[];s.t=0;s.phase=undefined;c.o.STAGES_ACTIVE=0;return;}
  const max=clamp(Math.trunc(get(c,'maxStgs')??1),1,255),demand=Math.min(100,get(c,'in')??0),[minOn,minOff,on,off]=times,cph=(c.p.cph||0)*(c.p.anticAuth??100)/100,hyst=c.p.hyst||0;
  s.up+=c.dt;s.down+=c.dt;s.since=s.since.map(t=>t+c.dt);
  let want=s.n;
  if(logic(c,'overrideOff',false))want=0;
  else if(cph>0){
   const load=Math.max(0,demand)*max/100,base=Math.min(max,Math.floor(load+1e-9)),part=load-base;let extra=false;s.t=(s.t||0)+c.dt;
   if(part>0.02&&part<0.98){const onFor=900/(cph*(1-part)),offFor=900/(cph*part);if(s.phase===undefined)s.phase=true;if(s.t>=(s.phase?onFor:offFor)){s.phase=!s.phase;s.t=0;}extra=s.phase;}
   else{extra=part>=0.98;s.phase=undefined;s.t=0;}
   want=Math.min(max,base+(extra?1:0));
  }else{while(want<max&&demand>want*100/max)want++;while(want>0&&(demand<(want-1)*100/max-hyst||(want===1&&demand<=0&&hyst===0)))want--;}
  want=Math.min(want,max);
  if(want>s.n&&s.up>=on&&(s.since[s.n]===undefined||s.since[s.n]>=minOff)){s.since[s.n]=0;s.n++;s.up=0;}
  else if(want<s.n&&s.down>=off&&s.since[s.n-1]>=minOn){s.n--;s.since[s.n]=0;s.down=0;}
  c.o.STAGES_ACTIVE=s.n;
 }

 // ---- Occupancy schedule ----
 // params.events is seven days plus a holiday, four "state@minute" cells each. Returns what runs now, what comes next and the minutes until then.
 const dayEvents=text=>{const days=String(text||'').split('/');return Array.from({length:8},(_,d)=>(days[d]||'').split(',').map(e=>{const m=/^([013])@(\d{1,4})$/.exec(e.trim());return m&&Number(m[2])<1440?[Number(m[2]),Number(m[1])]:null;}).filter(Boolean).sort((a,b)=>a[0]-b[0]));};
 const lastDay=(y,m)=>new Date(Date.UTC(y,m+1,0)).getUTCDate();
 // holidays: "m-d+n" for a date and "m-WkK+n" for the k-th (5 = last) weekday of a month, n days long.
 function holidayOn(text,date){
  for(const part of String(text||'').split(',')){
   const a=/^(\d{1,2})-(?:(\d{1,2})|W([0-6])([1-5]))\+(\d{1,3})$/.exec(part.trim());if(!a)continue;
   for(const y of [date.getUTCFullYear()-1,date.getUTCFullYear()]){
    const m=Number(a[1])-1;let d;
    if(a[2])d=Number(a[2]);else{const first=new Date(Date.UTC(y,m,1)).getUTCDay();d=1+(Number(a[3])-first+7)%7+7*(Number(a[4])-1);if(d>lastDay(y,m))d-=7;}
    const start=Date.UTC(y,m,d),day=Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate());
    if(day>=start&&day<start+Number(a[5])*864e5)return true;
   }
  }
  return false;
 }
 function schedule(events,holidays,now){
  const days=dayEvents(events),of=date=>days[holidayOn(holidays,date)?7:date.getUTCDay()],minute=now.getUTCHours()*60+now.getUTCMinutes(),day=k=>new Date(now.getTime()+k*864e5);
  let current=255,next=255,wait=11520;
  search:for(let k=0;k>=-8;k--){const list=of(day(k));for(let i=list.length-1;i>=0;i--)if(k<0||list[i][0]<=minute){current=list[i][1];break search;}}
  ahead:for(let k=0;k<=8;k++)for(const [at,state]of of(day(k)))if(k>0||at>minute){const left=k*1440+at-minute;if(left<=11520&&state!==current){next=state;wait=left;break ahead;}}
  return {current,next,wait};
 }

 // ---- Points ----
 const {sensors,units,unit}=SpyModels;
 const isTemp=cat=>units[cat]?.[0]==='Temperature';
 const toC=(v,u)=>u===0?(v-32)/1.8:u===2?v-273.15:v,fromC=(v,u)=>u===0?v*1.8+32:u===2?v+273.15:v;
 // 20 kOhm thermistor through the three published points 0, 25 and 100 degrees C.
 const NTC=(()=>{const pts=[[0,70200],[25,20000],[100,1114]].map(([t,r])=>[Math.log(r),1/(t+273.15)]),[l1,l2,l3]=pts.map(p=>p[0]),[y1,y2,y3]=pts.map(p=>p[1]);
  const g2=(y2-y1)/(l2-l1),g3=(y3-y1)/(l3-l1),C=(g3-g2)/(l3-l2)/(l1+l2+l3),B0=g2-C*(l1*l1+l1*l2+l2*l2),A=y1-(B0+l1*l1*C)*l1;
  const celsius=r=>{const l=Math.log(r);return 1/(A+B0*l+C*l**3)-273.15;};
  return {celsius,ohms:t=>{let a=1,b=5e6;for(let k=0;k<70;k++){const m=Math.sqrt(a*b);if(celsius(m)>t)a=m;else b=m;}return Math.sqrt(a*b);}};})();
 const table=text=>String(text||'').split(';').map(p=>p.split(':').map(Number)).filter(p=>p.length===2&&p.every(Number.isFinite)).sort((a,b)=>a[0]-b[0]);
 const line=(v,x1,x2,y1,y2)=>x1===x2?y1:y1+(v-x1)*(y2-y1)/(x2-x1);
 // Signal a sensor puts on the terminal for a value in the point's unit, and back again.
 function signalOf(p,value){
  const s=sensors[p.type]||sensors[0];if(!valid(value)||s.sig==='sylk'||s.count||s.sig==='pressure')return valid(value)?value:null;
  if(s.table){const t=table(p.table);if(t.length<2)return null;let k=t.findIndex((a,i)=>i<t.length-1&&value>=Math.min(a[1],t[i+1][1])&&value<=Math.max(a[1],t[i+1][1]));if(k<0)k=Math.abs(value-t[0][1])<Math.abs(value-t.at(-1)[1])?0:t.length-2;return line(value,t[k][1],t[k+1][1],t[k][0],t[k+1][0]);}
  if(isTemp(p.cat)&&!s.edit){const c=toC(value,p.unit);return s.label==='Pt1000'?1000*(1+0.00385*c):NTC.ohms(c);}
  return s.edit?line(value,p.outLow,p.outHigh,p.inLow,p.inHigh):line(value,s.out[0],s.out[1],s.in[0],s.in[1]);
 }
 function readSensor(p,entry){
  const s=sensors[p.type]||sensors[0];if(!entry||!valid(entry.v))return null;
  if(s.sig==='sylk')return entry.st?null:entry.v;
  let v=entry.v;
  if(entry.st==='open'||entry.st==='short'){
   if(s.count)return 0;
   const signal=entry.st==='open'?(s.sig==='ohms'?Infinity:0):0;
   const rises=s.edit?(p.outHigh-p.outLow)*(p.inHigh-p.inLow)>0:s.label==='Pt1000'||s.sig!=='ohms';
   v=signal===Infinity?(rises?Infinity:-Infinity):(s.sig==='ohms'?(rises?-Infinity:Infinity):(s.edit?line(0,p.inLow,p.inHigh,p.outLow,p.outHigh):s.in?line(0,s.in[0],s.in[1],s.out[0],s.out[1]):0));
  }
  if(v===Infinity||v===-Infinity){if(p.outside===1&&valid(p.low)&&valid(p.high))v=v>0?p.high:p.low;else return null;}
  v+=p.offset||0;
  if(valid(p.low)&&v<p.low)return p.outside===1?p.low:null;
  if(valid(p.high)&&v>p.high)return p.outside===1?p.high:null;
  return v;
 }
 // What forces a point: emergency override, override, a test wave, the set value, then the point's own value.
 function wave(w,time){const mid=(w.hi+w.lo)/2,amp=(w.hi-w.lo)/2,a=2*Math.PI*time/60;return w.kind==='sine'?mid+amp*Math.sin(a):w.kind==='cosine'?mid+amp*Math.cos(a):w.lo+(w.hi-w.lo)*(time%60)/60;}
 function forced(c,slot,own){
  const f=c.plant?.force?.(c.block.id,slot);c.s.how='def';if(!f)return own();
  if(f.e!==undefined){c.s.how='1';return f.e;}if(f.o!==undefined){c.s.how='8';return f.o;}
  if(f.w){c.s.how='9';return wave(f.w,c.time);}return f.s!==undefined?f.s:own();
 }
 const nameSets=[...set('objName','Object Name',S,''),...set('instance','Object Instance',N,null,{nan:true}),...set('nvName','NV Name',S,'')];
 const unitSets=(cat,u)=>[{id:'cat',label:'Point Category',k:'par',t:N,def:cat,dec:0},{id:'unit',label:'Unit',k:'par',t:N,def:u,dec:0},{id:'custom',label:'Custom enum',k:'par',t:S,def:''}];
 const sendSets=[...set('gpu','Guaranteed Periodic Update',B,0),...set('heartbeat','Send Heart Beat',N,60),...set('delta','Sen Delta',N,0),...set('interval','Update Interval',N,1)];
 const pin=[{id:'pin',label:'Terminal',k:'par',t:S,def:''},{id:'pin2',label:'Second terminal',k:'par',t:S,def:''}];
 const point=x=>({noExec:true,point:true,...x});

 const blocks={
  // ---- Physical points ----
  ModulatingInput:point({label:'Input Point',cat:'PhysicalPoints',icon:'ain',side:'in',hw:true,help:'A sensor on a universal input. Type picks the sensor, so the controller knows how to turn ohms or volts into a value.',
   slots:[...out('Out',{t:N,point:true}),...pin,...unitSets(SpyModels.catOf('Temperature'),0),{id:'type',label:'Type',k:'par',t:N,def:5,dec:0},
    ...set('inLow','Input Low',N,0,{dec:2}),...set('inHigh','Input High',N,10000,{dec:2}),...set('outLow','Output Low',N,0,{dec:2}),...set('outHigh','Output High',N,100,{dec:2}),{id:'table',label:'Linearization Points',k:'par',t:S,def:''},
    ...set('low','Low Limit',N,-50,{nan:true,dec:2}),...set('high','High Limit',N,300,{nan:true,dec:2}),...set('outside','Sensor Readings Outside Limit',N,0),...set('offset','Offset',N,0,{dec:2}),...nameSets,...sendSets],
   exec:c=>{c.o.Out=forced(c,'Out',()=>c.fault?null:readSensor(c.p,c.plant?.read(c.block.id)));}}),
  BinaryInput:point({label:'Input Point',cat:'PhysicalPoints',icon:'bin',side:'in',hw:true,help:'A dry contact on a digital or universal input. Momentary turns each press of a push button into on, then off.',
   slots:[...out('Out',{t:N,point:true}),...pin,...unitSets(0,2),...set('momentary','Input Type',N,0),...set('closed','Input State',N,0),...nameSets,...sendSets],
   exec:c=>{c.o.Out=forced(c,'Out',()=>{if(c.fault)return null;const shut=!!c.plant?.read(c.block.id)?.v;if(c.p.momentary){if(shut&&!c.s.was)c.s.y=!c.s.y;c.s.was=shut;return !!c.s.y!==!!c.p.closed?1:0;}return shut!==(!!c.p.closed&&!/^DI/.test(c.p.pin))?1:0;});}}),
  ModulatingOutput:point({label:'Output Point',cat:'PhysicalPoints',icon:'aout',side:'out',hw:true,help:'A 0 to 100 % command to a valve, damper or drive: analog volts or milliamps, a floating actuator, PWM, or the actuator built into the controller.',
   slots:[...inp('in',null,{point:true}),...pin,...unitSets(SpyModels.catOf('Percentage'),0),{id:'type',label:'Type',k:'par',t:N,def:0,dec:0},
    ...set('amps','Analog Type',N,0),...set('zero','Zero Percent',N,0,{dec:2}),...set('full','Full Percent',N,10,{dec:2}),...set('period','Period',N,25.6,{dec:1}),...set('zeroTime','Zero Time',N,0.1,{dec:1}),...set('fullTime','Full Time',N,25.6,{dec:1}),
    ...set('travel','TravelTime',N,90),...set('sync','AutoSyncType',N,0),...set('syncEvery','AutoSyncInterval',N,24),...set('powerSync','PowerupSyncType',N,0),...set('powerDelay','PowerupDelay',N,0),...set('reverse','MotorAction',N,0),...nameSets,...sendSets,...set('relinquish','Relinquish Default',N,0),...set('priority','Logic Command Priority',N,12)],
   exec:c=>{const v=forced(c,'in',()=>get(c,'in')),x=valid(v)?clamp(v,0,100):0,s=c.s,p=c.p;c.s.value=v;if(c.fault){s.sends=null;return;}
    if(p.type===0){const y=line(x,0,100,p.zero,p.full);s.sends={volts:y,amps:!!p.amps,pct:x};}
    else if(p.type===2){const span=Math.max(0.1,p.period),on=clamp(line(x,0,100,p.zeroTime,p.fullTime),0,span);s.sends={pwm:on,span,pct:x};}
    else if(p.type===1||p.type===3){if(s.pos===undefined)s.pos=0;const step=100/Math.max(1,p.travel)*c.dt,gap=x-s.pos;s.moving=Math.abs(gap)<0.5?0:Math.sign(gap);s.pos=clamp(s.pos+clamp(gap,-step,step),0,100);s.sends={pos:s.pos,moving:s.moving,pct:x};}
    else s.sends={pct:x};c.o.sent=x;}}),
  BinaryOutput:point({label:'Output Point',cat:'PhysicalPoints',icon:'bout',side:'out',hw:true,help:'A triac or relay output. It is on when the linked value is anything but zero.',
   slots:[...inp('in',null,{point:true}),...pin,...unitSets(0,2),...nameSets,...sendSets,...set('relinquish','Relinquish Default',N,0),...set('priority','Logic Command Priority',N,12)],
   exec:c=>{const v=forced(c,'in',()=>get(c,'in'));c.s.value=v;c.s.sends=c.fault?null:{on:valid(v)&&v!==0};}}),
  // ---- Software points ----
  Constant:point({label:'Input Point',cat:'SoftwarePoints',icon:'const',side:'in',soft:true,help:'A fixed number inside the program. It can only be changed in Configure Properties, never from the network.',
   slots:[...out('Out',{t:N,point:true}),...unitSets(0,0),...set('value','Value',N,0,{nan:true,dec:2})],exec:c=>{c.o.Out=forced(c,'Out',()=>c.p.value);}}),
  NetworkInput:point({label:'Input Point',cat:'SoftwarePoints',icon:'nin',side:'in',soft:true,net:true,help:'A value another controller or the front end sends to this controller (an NVI in LON, a BACnet value).',
   slots:[...out('Out',{t:N,point:true}),...unitSets(0,1),...set('value','Value',N,0,{nan:true,dec:2}),...nameSets,...set('failDetect','Fail Detect',B,0),...set('updateRate','Update Rate',N,60),...set('interval','Update Interval',N,1),...set('delta','Sen Delta',N,0)],
   exec:c=>{c.o.Out=forced(c,'Out',()=>{const e=c.plant?.read(c.block.id);return e?(e.st?null:e.v):c.p.value;});}}),
  NetworkSetpoint:point({label:'Input Point',cat:'SoftwarePoints',icon:'nset',side:'in',soft:true,net:true,help:'A setting the front end can change and the controller remembers through a power loss (an NCI in LON, a commandable value in BACnet).',
   slots:[...out('Out',{t:N,point:true}),...unitSets(SpyModels.catOf('Temperature'),0),...set('value','Value',N,0,{nan:true,dec:2}),...nameSets,...set('interval','Update Interval',N,1),...set('delta','Sen Delta',N,0)],
   exec:c=>{c.o.Out=forced(c,'Out',()=>c.p.value);}}),
  NetworkOutput:point({label:'Output Point',cat:'SoftwarePoints',icon:'nout',side:'out',soft:true,net:true,help:'Sends a value from the program to the network, so the front end or another controller can read it.',
   slots:[...inp('in',null,{point:true}),...unitSets(0,0),...nameSets,...sendSets],exec:c=>{c.s.value=get(c,'in');c.s.how='def';}}),

  // ---- Analog ----
  AnalogLatch:{label:'Analog Latch',cat:'Analog',icon:'latch',help:'Copies x to Y at the moment latch turns true, and holds that value until latch turns true again.',
   slots:[...inp('x'),...inp('latch',null,logicIn),...out('Y')],
   exec:c=>{const s=c.s;if(c.o.Y===undefined)c.o.Y=0;if(open(c,'latch')){c.o.Y=0;s.last=false;return;}if(bad(c,'latch')){return;}const on=logic(c,'latch',false);if(on&&!s.last)c.o.Y=get(c,'x');s.last=on;}},
  Average:{label:'Average',cat:'Analog',icon:'average',help:'The average of up to eight inputs. Inputs that are not used are left out of the math.',
   slots:[...many('in',1,8,null),...out('OUTPUT'),...ignore],exec:c=>{const l=gather(c,'in',8);c.o.OUTPUT=l&&l.length?f32(l.reduce((a,b)=>a+b,0)/l.length):null;}},
  Compare:{label:'Compare',cat:'Analog',icon:'compare',help:'Compares input1 with input2 and gives true or false. Hysteresis keeps the answer from flickering near the limit.',
   slots:[...inp('input1'),...inp('input2'),...inp('onHyst',0),...inp('offHyst',0),...out('OUTPUT'),...set('operation','Operation',E,0,{opts:[[0,'Equals'],[1,'LessThan'],[2,'GreaterThan']]}),...negOut('negate','Property Negate')],
   exec:c=>{const a=get(c,'input1'),b=get(c,'input2'),on=Math.max(0,get(c,'onHyst')??0),off=Math.max(0,get(c,'offHyst')??0),s=c.s;
    if(a===null||b===null){s.y=false;c.o.OUTPUT=0;return;}
    if(c.p.operation===0)s.y=a>=b-on&&a<=b+off;else if(c.p.operation===1){if(a<b-on)s.y=true;else if(a>=b+off)s.y=false;}else{if(a>b+on)s.y=true;else if(a<=b-off)s.y=false;}
    c.o.OUTPUT=!!s.y!==!!c.p.negate;}},
  Encode:{label:'Encode',cat:'Analog',icon:'encode',help:'Translates one list of numbers into another, for example one maker’s mode numbers into the numbers the program uses.',
   slots:[...inp('inEnum'),...inp('Disable',null,logicIn),...many('in',1,9,0),...many('out',1,9,0),...out('OUTPUT'),...out('FIRE')],
   exec:c=>{const v=Math.trunc(ranged(c,'inEnum',0,255,0));c.o.OUTPUT=v;c.o.FIRE=0;if(logic(c,'Disable',false)){c.o.FIRE=1;return;}for(let k=1;k<=9;k++)if((get(c,'in'+k)??0)===v){c.o.OUTPUT=get(c,'out'+k)??0;c.o.FIRE=1;return;}}},
  HystereticRelay:{label:'Hysteretic Relay',cat:'Analog',icon:'relay',help:'Turns on at onVal and off at offVal, and keeps the minimum on and off times. The classic thermostat action.',
   slots:[...inp('in'),...inp('onVal',0),...inp('offVal',0),...inp('minOn',0,{unit:'s'}),...inp('minOff',0,{unit:'s'}),...out('OUTPUT')],
   exec:c=>{const s=c.s,v=get(c,'in'),on=get(c,'onVal'),off=get(c,'offVal'),minOn=ranged(c,'minOn',0,65535,0),minOff=ranged(c,'minOff',0,65535,0);if(s.y===undefined){s.y=false;s.t=Infinity;}
    s.t+=c.dt;if(v===null||on===null||off===null){if(s.y){s.y=false;s.t=0;}c.o.OUTPUT=0;return;}
    let want=s.y;if(on>=off){if(v>=on)want=true;else if(v<off)want=false;}else{if(v<=on)want=true;else if(v>off)want=false;}
    if(want&&!s.y&&s.t>=minOff){s.y=true;s.t=0;}else if(!want&&s.y&&s.t>=minOn){s.y=false;s.t=0;}c.o.OUTPUT=s.y;}},
  Maximum:{label:'Maximum',cat:'Analog',icon:'maximum',help:'The largest of up to eight inputs.',slots:[...many('in',1,8,null),...out('OUTPUT'),...ignore],exec:c=>{const l=gather(c,'in',8);c.o.OUTPUT=l&&l.length?Math.max(...l):null;}},
  Minimum:{label:'Minimum',cat:'Analog',icon:'minimum',help:'The smallest of up to eight inputs.',slots:[...many('in',1,8,null),...out('OUTPUT'),...ignore],exec:c=>{const l=gather(c,'in',8);c.o.OUTPUT=l&&l.length?Math.min(...l):null;}},
  PrioritySelect:{label:'Priority Select',cat:'Analog',icon:'priority',help:'Passes one of four inputs. enable1 beats enable2, and so on.',
   slots:[...many('enable',1,4,null,logicIn),...many('in',1,4,null),...out('OUTPUT'),...set('in1Default','In1AsDefault',B,0)],
   exec:c=>{for(let k=1;k<=4;k++)if(logic(c,'enable'+k,false)){c.o.OUTPUT=get(c,'in'+k);return;}c.o.OUTPUT=c.p.in1Default?get(c,'in1'):null;}},
  Select:{label:'Select',cat:'Analog',icon:'select',help:'The number on x picks which of six inputs goes to OUTPUT. Anything out of range picks default, so blocks can be chained.',
   slots:[...inp('x'),...inp('default'),...many('input',0,5,null),...out('OUTPUT'),...set('offset','offset',N,0,{lo:0,hi:255,dec:1})],
   exec:c=>{const x=get(c,'x');if(x===null){c.o.OUTPUT=null;return;}const at=x-(c.p.offset||0),k=Math.trunc(at+1e-9);c.o.OUTPUT=at>=0&&k<=5?get(c,'input'+k):get(c,'default');}},
  Switch:{label:'Switch',cat:'Analog',icon:'switch',help:'Turns on the one output whose number matches input. All the others are off.',
   slots:[...inp('input'),...outs('OUTPUT',0,7),...set('offset','offset',N,0,{lo:0,hi:255,dec:1}),...Array.from({length:8},(_,k)=>negOut('neg'+k,'Negate OUTPUT'+k)).flat()],
   exec:c=>{const v=get(c,'input'),at=v===null?-1:v-(c.p.offset||0);for(let k=0;k<8;k++)c.o['OUTPUT'+k]=(at>=0&&Math.trunc(at+1e-9)===k)!==!!c.p['neg'+k];}},

  // ---- Logic ----
  And:gate('and','And','True when every used input is true. Inputs that are not used count as true.',true,l=>l.every(Boolean)),
  OneShot:{label:'One Shot',cat:'Logic',icon:'oneshot',help:'When x turns true, Y turns on for onTime seconds and then off again, however long x stays true.',
   slots:[...inp('x',null,logicIn),...inp('onTime',0,{unit:'s'}),...out('Y'),...negOut()],
   exec:c=>{const s=c.s,time=ranged(c,'onTime',0,65535,0);if(get(c,'x')===null){s.left=0;s.last=true;c.o.Y=!!c.p.negate;return;}
    const on=logic(c,'x',false);if(s.left>0)s.left-=c.dt;if(on&&s.last===false)s.left=time;s.last=on;c.o.Y=(s.left>0)!==!!c.p.negate;}},
  Or:gate('or','Or','True when at least one input is true. Inputs that are not used count as false.',false,l=>l.some(Boolean)),
  Xor:gate('xor','Xor','True when exactly one input is true.',false,l=>l.filter(Boolean).length===1),

  // ---- Math ----
  Add:{label:'Add',cat:'Math',icon:'add',help:'Adds up to eight inputs.',slots:[...many('x',1,8,null),...out('Y'),...tailSet,...ignore],exec:c=>{const l=gather(c,'x',8);c.o.Y=l?tail(c,l.reduce((a,b)=>a+b,0)):null;}},
  DigitalFilter:{label:'Digital Filter',cat:'Math',icon:'filter',help:'Smooths a jumpy signal. tau is how many seconds Y needs to cover about two thirds of a change.',
   slots:[...inp('x'),...inp('tau',1,{unit:'s'}),...out('Y'),...set('zeroInit','zeroInit',B,0)],
   exec:c=>{const x=get(c,'x'),tau=ranged(c,'tau',0,65535,0),s=c.s;if(x===null){s.y=undefined;c.o.Y=null;return;}if(s.y===undefined){if(!c.p.zeroInit){s.y=x;c.o.Y=x;return;}s.y=0;}s.y+=(x-s.y)*(tau>0?1-Math.exp(-c.dt/tau):1);c.o.Y=f32(s.y);}},
  Divide:{label:'Divide',cat:'Math',icon:'divide',help:'x1 divided by x2, or the remainder. Dividing by zero gives an invalid result.',
   slots:[...inp('x1'),...inp('x2'),...out('Y'),...set('operation','DivOperation',E,0,{opts:[[0,'Divide'],[1,'Modulo']]}),...tailSet],
   exec:c=>{const a=open(c,'x1')?0:get(c,'x1'),b=open(c,'x2')?0:get(c,'x2');c.o.Y=a===null||b===null||b===0?null:tail(c,c.p.operation===1?a%b:a/b);}},
  Enthalpy:{label:'Enthalpy',cat:'Math',icon:'enthalpy',help:'The total heat in air (BTU per pound) from its temperature in °F and its relative humidity.',
   slots:[...inp('t',null,{unit:'°F'}),...inp('rh',null,{unit:'%'}),...out('Y')],
   exec:c=>{const t=get(c,'t'),rh=get(c,'rh');if(t===null||rh===null){c.o.Y=null;return;}const f=clamp(t,0,120),h=clamp(rh,0,100)/100,R=f+459.67,ln=f<32?-10214.165/R-4.8932428-0.0053765794*R+1.9202377e-7*R*R+3.5575832e-10*R**3-9.0344688e-14*R**4+4.1635019*Math.log(R):-10440.397/R-11.29465-0.027022355*R+1.289036e-5*R*R-2.4780681e-9*R**3+6.5459673*Math.log(R),pw=h*Math.exp(ln),w=0.621945*pw/(14.696-pw);c.o.Y=0.24*f+w*(1061+0.444*f);}},
  Exponential:{label:'Exponential',cat:'Math',icon:'exponential',help:'x raised to the power y.',
   slots:[...inp('x'),...inp('y'),...inp('negInvalid',0),...out('Z'),...tailSet],
   exec:c=>{if(open(c,'x')&&open(c,'y')){c.o.Z=1;return;}const x=open(c,'x')?0:get(c,'x'),y=open(c,'y')?0:get(c,'y');if(x===null||y===null){c.o.Z=null;return;}
    const strange=x<0&&!Number.isInteger(y);if(strange&&(open(c,'negInvalid')||get(c,'negInvalid')!==0)){c.o.Z=null;return;}c.o.Z=tail(c,strange?Math.abs(x)**y:x**y);}},
  FlowVelocity:{label:'Flow Velocity',cat:'Math',icon:'velocity',help:'Turns the pressure of a VAV flow pickup into airflow with the K factor of the box, and into air speed with the duct area.',
   slots:[...inp('press',null,{unit:'in/wc'}),...inp('kFactor',0),...inp('autoSetOffset',null,logicIn),...inp('clearOffset',null,logicIn),...inp('area',0,{unit:'ft²'}),...out('FLOW',{unit:'cfm'}),...out('OFFSET',{unit:'in/wc'}),...out('VEL',{unit:'fpm'})],
   keep:cell=>({offset:cell.live.offset}),live:()=>({offset:0}),
   exec:c=>{const press=get(c,'press'),raw=get(c,'kFactor'),k=raw===null||raw<=0?1015:raw,area=get(c,'area');c.o.OFFSET=c.live.offset;if(press===null){c.o.FLOW=c.o.VEL=null;return;}
    if(logic(c,'clearOffset',false))c.live.offset=0;else if(logic(c,'autoSetOffset',false))c.live.offset=press;c.o.OFFSET=c.live.offset;
    const dp=press-c.live.offset;c.o.FLOW=Math.abs(dp)<0.002425?0:Math.sign(dp)*k*Math.sqrt(Math.abs(dp));c.o.VEL=area===null||area<=0?null:c.o.FLOW/area;}},
  Limit:{label:'Limit',cat:'Math',icon:'limit',help:'Keeps x between loLimit and hiLimit.',slots:[...inp('x'),...inp('hiLimit'),...inp('loLimit'),...out('Y')],
   exec:c=>{const x=get(c,'x'),hi=get(c,'hiLimit'),lo=get(c,'loLimit');if(x===null||(hi!==null&&lo!==null&&lo>hi)){c.o.Y=x;return;}c.o.Y=hi!==null&&x>hi?hi:lo!==null&&x<lo?lo:x;}},
  Multiply:{label:'Multiply',cat:'Math',icon:'multiply',help:'x1 times x2.',slots:[...inp('x1'),...inp('x2'),...out('Y'),...tailSet,...ignore],
   exec:c=>{if(open(c,'x1')&&open(c,'x2')){c.o.Y=0;return;}const v=['x1','x2'].map(id=>open(c,id)?0:get(c,id));if(c.p.ignore&&v.some(x=>x===null)){const good=v.filter(x=>x!==null);c.o.Y=good.length?tail(c,good[0]):null;return;}c.o.Y=v.includes(null)?null:tail(c,v[0]*v[1]);}},
  Ratio:{label:'Ratio',cat:'Math',icon:'ratio',help:'Converts x to a new value along the straight line through two points. The usual way to scale a signal or reset a setpoint.',
   slots:[...inp('x'),...inp('x1'),...inp('y1'),...inp('x2'),...inp('y2'),...out('OUTPUT'),...set('operation','Operation',E,0,{opts:[[0,'Unlimited'],[1,'Vav_Flow_Balance'],[2,'Endpoint_Limited']]})],
   exec:c=>{const [x,x1,y1,x2,y2]=['x','x1','y1','x2','y2'].map(id=>get(c,id));if([x,x1,y1,x2,y2].includes(null)){c.o.OUTPUT=null;return;}if(x1===x2){c.o.OUTPUT=y1;return;}
    let y=line(x,x1,x2,y1,y2);if(c.p.operation===1&&x<x1)y=x1===0?y1:x*y1/x1;else if(c.p.operation===2)y=clamp(y,Math.min(y1,y2),Math.max(y1,y2));c.o.OUTPUT=f32(y);}},
  Reset:{label:'Reset',cat:'Math',icon:'reset',help:'Adds a share of resetAmount to input as sensor moves from the 0 % value to the 100 % value. Used for outdoor air reset.',
   slots:[...inp('input'),...inp('sensor'),...inp('zeroPctResetVal'),...inp('hundredPctResetVal',0),...inp('resetAmount',0),...out('OUTPUT')],
   exec:c=>{const ids=['input','sensor','zeroPctResetVal','hundredPctResetVal','resetAmount'],[v,s,z,h,a]=ids.map(id=>get(c,id));if(ids.some(id=>open(c,id))||v===null){c.o.OUTPUT=null;return;}if([s,z,h,a].includes(null)||z===h){c.o.OUTPUT=v;return;}c.o.OUTPUT=f32(v+a*clamp((s-z)/(h-z),0,1));}},
  SquareRoot:{label:'Square Root',cat:'Math',icon:'root',help:'The square root of x. negInvalid decides what happens with a negative x.',
   slots:[...inp('x'),...inp('negInvalid',0),...out('Y'),...tailSet],
   exec:c=>{const x=open(c,'x')?0:get(c,'x'),n=get(c,'negInvalid');if(x===null||(x<0&&(n===null||n!==0))){c.o.Y=null;return;}c.o.Y=tail(c,Math.sqrt(Math.abs(x)));}},
  Subtract:{label:'Subtract',cat:'Math',icon:'subtract',help:'x1 minus x2.',slots:[...inp('x1'),...inp('x2'),...out('Y'),...tailSet,...ignore],
   exec:c=>{const v=['x1','x2'].map(id=>open(c,id)?0:get(c,id));if(c.p.ignore){if(v[0]===null&&v[1]===null){c.o.Y=null;return;}c.o.Y=tail(c,(v[0]??0)-(v[1]??0));return;}c.o.Y=v.includes(null)?null:tail(c,v[0]-v[1]);}},
  Logarithm:{label:'Logarithm',cat:'Math',icon:'logarithm',help:'The natural or base-10 logarithm of x. x must be above zero.',slots:[...inp('x'),...out('Y'),...set('operation','LogOperation',E,0,{opts:[[0,'Natural Logarithm'],[1,'Base-10 Logarithm']]}),...tailSet],
   exec:c=>{const x=get(c,'x');c.o.Y=x===null||x<=0?null:tail(c,c.p.operation===1?Math.log10(x):Math.log(x));}},

  // ---- Control ----
  Aia:{label:'Aia',cat:'Control',icon:'aia',help:'Adaptive integral action. Each second it nudges OUTPUT up or down, faster as the error nears the throttling range. Good for slow loops with long delays.',
   slots:[...inp('sensor'),...inp('setPt'),...inp('disable',null,logicIn),...inp('tr',0),...inp('deadBand',0),...inp('maxAOChange',0.1,{unit:'%/s'}),...inp('dervGain',0),...inp('minAOChange',0.1,{unit:'%/s'}),...out('OUTPUT'),...set('action','Action',E,0,{opts:[[0,'Direct'],[1,'Reverse']]})],
   exec:c=>{const s=c.s,v=get(c,'sensor'),sp=get(c,'setPt'),tr=get(c,'tr');if(s.y===undefined)Object.assign(s,{y:0,last:null});
    if(logic(c,'disable',false)||v===null||sp===null||tr===null||tr<=0){s.y=0;s.last=null;c.o.OUTPUT=0;return;}
    let max=get(c,'maxAOChange');if(max===null||max<=0||max>100)max=1.1;let min=get(c,'minAOChange');if(min===null||min<0||min>=max)min=0;let db=get(c,'deadBand');if(db===null||db<0||db>=tr)db=0;const gain=Math.max(0,get(c,'dervGain')??0);
    const err=(c.p.action===1?-1:1)*(v-sp),abs=Math.abs(err)-db;if(abs>0)s.y+=Math.sign(err)*((max-min)*Math.min(1,abs/(tr-db))**3+min)*c.dt;if(s.last!==null)s.y+=gain*(err-s.last);s.last=err;s.y=clamp(s.y,0,100);c.o.OUTPUT=s.y;}},
  Cycler:{label:'Cycler',cat:'Control',icon:'cycler',help:'Turns a 0 to 100 % demand into stages that cycle like a thermostat. cph is the most cycles per hour, reached halfway between two stages.',slots:[...stageSlots,...cyclerSet(3,50)],exec:runStages},
  FlowControl:{label:'Flow Control',cat:'Control',icon:'flow',help:'The second half of a pressure independent VAV box. It turns a 0 to 100 % command into an airflow setpoint between minimum and maximum and moves the damper until the measured flow matches.',
   slots:[...inp('cmdFlowPercent',null,{unit:'%'}),...inp('sensedFlowVol'),...inp('minFlowSetPt'),...inp('maxFlowSetPt'),...inp('manFlowOverride'),...inp('manFlowValue'),...inp('ductArea',0.1),...out('EFF_FLOW_SETPT'),...out('DAMPER_POS',{unit:'%'}),
    ...set('units','Units',E,0,{opts:[[0,'flow (cfm), area (ft2)'],[1,'flow (Lps), area (m2)'],[2,'flow (cmh), area (m2)']]}),...set('motorSpeed','motorSpeed',N,90,{unit:'s',lo:1,hi:255})],
   exec:c=>{const s=c.s,cmd=clamp(get(c,'cmdFlowPercent')??0,0,100),min=get(c,'minFlowSetPt'),max=get(c,'maxFlowSetPt'),code=get(c,'manFlowOverride')??0,flow=get(c,'sensedFlowVol'),area=get(c,'ductArea');if(s.pos===undefined)s.pos=0;
    if(min===null||max===null){c.o.EFF_FLOW_SETPT=null;c.o.DAMPER_POS=s.pos=20+0.8*cmd;return;}
    const share=max?clamp(min/max,0,1):0;if(area===null||area<=0){c.o.EFF_FLOW_SETPT=null;c.o.DAMPER_POS=s.pos=100*share;return;}
    const eff=code===2?get(c,'manFlowValue'):code===6?min:code===7?max:min+(max-min)*cmd/100;c.o.EFF_FLOW_SETPT=eff;
    if(flow===null||eff===null){c.o.DAMPER_POS=s.pos=clamp(100*share+(1-share)*cmd,0,100);return;}
    const err=(eff-flow)/Math.max(Math.abs(max),1e-6),step=100/clamp(c.p.motorSpeed||90,1,255)*c.dt;if(eff<=0)s.pos-=step;else if(Math.abs(err)>0.01)s.pos+=clamp(err*4,-1,1)*step;c.o.DAMPER_POS=s.pos=clamp(s.pos,0,100);}},
  Pid:{label:'Pid',cat:'Control',icon:'pid',help:'A PID loop. Direct raises OUTPUT as sensor goes above setPt (cooling), Reverse raises it below setPt (heating). tr is the error that gives 100 %.',
   slots:[...inp('sensor'),...inp('setPt'),...inp('disable',null,logicIn),...inp('tr',0.1),...inp('intgTime',0,{unit:'s'}),...inp('dervTime',0,{unit:'s'}),...inp('deadBand',0),...inp('dbDelay',0,{unit:'s'}),...out('OUTPUT',{unit:'%'}),...set('action','Action',E,0,{opts:[[0,'Direct Acting'],[1,'Reverse Acting'],[2,'Sign of tr (Relay models)']]}),...set('bias','bias',N,0,{unit:'%',lo:0,hi:100})],
   exec:c=>{const s=c.s,v=get(c,'sensor'),sp=get(c,'setPt'),raw=get(c,'tr');if(s.i===undefined)Object.assign(s,{i:0,last:null,wait:0});
    if(logic(c,'disable',false)||v===null||sp===null||raw===null||raw===0||open(c,'intgTime')){Object.assign(s,{i:0,last:null,wait:0});c.o.OUTPUT=0;return;}
    const tr=Math.abs(raw),k=100/tr,ti=Math.max(0,get(c,'intgTime')??0),td=Math.max(0,get(c,'dervTime')??0),wait=ranged(c,'dbDelay',0,65565,0);let db=get(c,'deadBand');if(db===null||db<0||db>=tr)db=0;
    let err=(c.p.action===1||(c.p.action===2&&raw<0)?-1:1)*(v-sp);if(Math.abs(err)<db){s.wait+=c.dt;if(!(wait>0&&s.wait>wait))err=0;}else s.wait=0;
    s.i=ti>0?clamp(s.i+k/ti*err*c.dt,-100,100):0;const d=td>0&&s.last!==null?k*td*(err-s.last)/c.dt:0;s.last=err;c.o.OUTPUT=clamp((c.p.bias||0)+k*err+s.i+d,-200,200);}},
  RateLimit:{label:'Rate Limit',cat:'Control',icon:'rate',help:'Follows in, but never faster than upRate or downRate per second. Stops a valve or fan from jumping.',
   slots:[...inp('in'),...inp('disable',null,logicIn),...inp('startVal',0),...inp('upRate',0.1,{unit:'/s'}),...inp('downRate',0.1,{unit:'/s'}),...inp('startInterval',0,{unit:'s'}),...out('OUTPUT')],
   exec:c=>{const s=c.s,v=open(c,'in')?0:get(c,'in'),start=get(c,'startVal'),span=ranged(c,'startInterval',0,65535,0),up=Math.max(0,get(c,'upRate')??0),down=Math.max(0,get(c,'downRate')??0);if(s.y===undefined)Object.assign(s,{y:start??v??0,t:0});
    if(logic(c,'disable',false)){s.t=0;s.y=start??v;c.o.OUTPUT=s.y;return;}if(v===null){c.o.OUTPUT=null;return;}if(s.y===null)s.y=v;
    if(span>0&&s.t>=span)s.y=v;else{const gap=v-s.y;s.y=gap>0?(up?s.y+Math.min(gap,up*c.dt):v):(down?s.y+Math.max(gap,-down*c.dt):v);}s.t+=c.dt;c.o.OUTPUT=f32(s.y);}},
  Stager:{label:'Stager',cat:'Control',icon:'stager',help:'Turns a 0 to 100 % demand into a number of stages. With 3 stages they come on above 0, 33 and 67 %.',slots:[...stageSlots,...cyclerSet(0,0)],exec:runStages},
  StageDriver:{label:'Stage Driver',cat:'Control',icon:'driver',help:'Turns a number of stages into on and off commands for each piece of equipment, and decides which one starts first.',
   slots:[...inp('nStagesActive'),...inp('runtimeReset'),...Array.from({length:10},(_,k)=>out('STAGE'+(k+1),{shown:p=>k<p.maxStgs})).flat(),...set('leadLag','leadLag',E,0,{opts:[[0,'LL_STD (first on, last off)'],[1,'LL_FOFO (first on, first off)'],[2,'LL_RUNTEQ (equal runtime)']]}),...set('maxStgs','maxStgs',N,1,{lo:1,hi:10})],
   live:()=>({run:Array(10).fill(0)}),keep:cell=>({run:cell.live.run}),
   exec:c=>{const s=c.s,max=clamp(Math.trunc(c.p.maxStgs)||1,1,10),n=clamp(Math.trunc(get(c,'nStagesActive')??0),0,max),run=c.live.run;if(!s.on)Object.assign(s,{on:[],next:0,sec:0});s.on=s.on.filter(k=>k<max);
    const clear=Math.trunc(get(c,'runtimeReset')??0);s.sec+=c.dt;if(s.sec>=60){s.sec-=60;for(const k of s.on)if(k+1!==clear)run[k]++;}if(clear>=1&&clear<=10)run[clear-1]=0;
    while(s.on.length<n){const idle=Array.from({length:max},(_,k)=>k).filter(k=>!s.on.includes(k));let k=idle[0];if(c.p.leadLag===1){k=idle.find(x=>x>=s.next)??idle[0];s.next=(k+1)%max;}else if(c.p.leadLag===2)k=idle.reduce((a,b)=>run[b]<run[a]?b:a);s.on.push(k);}
    while(s.on.length>n){if(c.p.leadLag===1)s.on.shift();else if(c.p.leadLag===2){const k=s.on.reduce((a,b)=>run[b]>run[a]?b:a);s.on=s.on.filter(x=>x!==k);}else s.on.pop();}
    for(let k=0;k<10;k++)c.o['STAGE'+(k+1)]=k<max&&s.on.includes(k);}},

  // ---- Data functions ----
  Alarm:{label:'Alarm',cat:'DataFunction',icon:'alarm',help:'Turns true when Value stays outside its limits for PresetTime, and stays true for at least PostTime. The alarm also shows in the Error View.',
   slots:[...inp('Value'),...inp('HighLimit',0),...inp('LowLimit',0),...inp('PresetTime',0,{unit:'s'}),...inp('PostTime',0,{unit:'s'}),...inp('Disable',null,logicIn),...out('ALARM_STATUS')],
   exec:c=>{const s=c.s,v=get(c,'Value'),hi=get(c,'HighLimit'),lo=get(c,'LowLimit'),pre=ranged(c,'PresetTime',0,32767,0),post=ranged(c,'PostTime',0,32767,0);if(v===null||logic(c,'Disable',false)){s.on=false;s.t=0;c.o.ALARM_STATUS=0;return;}
    const outside=(hi!==null&&v>hi)||(lo!==null&&v<lo);if(s.t===undefined)s.t=0;
    if(!s.on){if(outside){if(s.t>=pre){s.on=true;s.t=0;}else s.t+=c.dt;}else s.t=0;}else if(s.t<post)s.t+=c.dt;else if(!outside){s.on=false;s.t=0;}c.o.ALARM_STATUS=!!s.on;}},
  Counter:{label:'Counter',cat:'DataFunction',icon:'counter',help:'Counts how many times Input turns true.',
   slots:[...inp('Input',null,logicIn),...inp('Enable',null,logicIn),...inp('Preset',null,logicIn),...inp('PresetValue',0),...inp('CountValue',1),...inp('StopAtZero',0,logicIn),...out('COUNT')],
   live:()=>({n:0}),keep:cell=>({n:cell.live.n}),
   exec:c=>{const s=c.s,on=logic(c,'Input',false),step=get(c,'CountValue')??1,l=c.live;if(logic(c,'Preset',false))l.n=get(c,'PresetValue')??0;else if(on&&!s.last&&logic(c,'Enable',true)){const old=l.n;let n=old+step;if(logic(c,'StopAtZero',false)&&((old>0&&n<0)||(old<0&&n>0)||(old===0&&step<0)))n=0;l.n=f32(n)??old;}s.last=on;c.o.COUNT=l.n;}},
  Override:{label:'Override',cat:'DataFunction',icon:'override',help:'Passes the first input that is not invalid, from priority1Value down to cntrlInput. It works like a BACnet priority array.',
   slots:[...Array.from({length:6},(_,k)=>inp('priority'+(k+1)+'Value')).flat(),...inp('cntrlInput'),...inp('defaultValue',0),...out('EFF_OUTPUT')],
   exec:c=>{for(let k=1;k<=6;k++){const v=get(c,'priority'+k+'Value');if(v!==null){c.o.EFF_OUTPUT=v;return;}}c.o.EFF_OUTPUT=get(c,'cntrlInput')??get(c,'defaultValue');}},
  PriorityOverride:{label:'Priority Override',cat:'DataFunction',icon:'funnel',help:'Lets several applications command the same physical output. The highest priority that is connected wins, even when its value is invalid.',
   slots:[...many('priority',1,16,null),...out('PriorityOut')],exec:c=>{for(let k=1;k<=16;k++)if(!open(c,'priority'+k)){c.o.PriorityOut=get(c,'priority'+k);return;}c.o.PriorityOut=null;}},
  RunTimeAccumulate:{label:'Run Time Accumulate',cat:'DataFunction',icon:'runtime',help:'Adds up how long Input has been true, in seconds, minutes, hours and days.',
   slots:[...inp('Input',null,logicIn),...inp('Enable',null,logicIn),...inp('Preset',null,logicIn),...inp('PresetValue',0,{unit:'min'}),...out('RUNTIME_MIN',{unit:'min'}),...out('RUNTIME_SEC',{unit:'s'}),...out('RUNTIME_HRS',{unit:'hr'}),...out('RUNTIME_DAYS',{unit:'d'})],
   live:()=>({min:0}),keep:cell=>({min:Math.floor(cell.live.min)}),
   exec:c=>{const l=c.live;if(logic(c,'Preset',false))l.min=Math.max(0,get(c,'PresetValue')??0);else if(logic(c,'Input',false)&&logic(c,'Enable',true))l.min=Math.min(16277216,l.min+c.dt/60);
    c.o.RUNTIME_MIN=l.min;c.o.RUNTIME_SEC=l.min*60;c.o.RUNTIME_HRS=l.min/60;c.o.RUNTIME_DAYS=l.min/1440;}},

  // ---- Zone arbitration ----
  GeneralSetpointCalculator:{label:'General Setpoint Calculator',cat:'ZoneArbitration',icon:'gsetpoint',help:'Picks the occupied, standby or unoccupied setpoint and shifts the occupied one by a reset input. Useful for a discharge air setpoint.',
   slots:[...inp('effOccuCurrentState',null,{opts:OCC}),...inp('ResetInput'),...inp('Reset0Pct',0),...inp('Reset100Pct',0),...inp('ResetAmount',0),...inp('OccupiedSetpoint',0),...inp('StandbySetpoint',0),...inp('UnoccupiedSetpoint',0),...out('EFF_SETPT')],
   exec:c=>{const state=get(c,'effOccuCurrentState')??0;if(state===3){c.o.EFF_SETPT=get(c,'StandbySetpoint');return;}if(state===1){c.o.EFF_SETPT=get(c,'UnoccupiedSetpoint');return;}
    const sp=get(c,'OccupiedSetpoint'),[v,z,h,a]=['ResetInput','Reset0Pct','Reset100Pct','ResetAmount'].map(id=>get(c,id));c.o.EFF_SETPT=sp===null||[v,z,h,a].includes(null)||z===h?sp:f32(sp+a*clamp((v-z)/(h-z),0,1));}},
  OccupancyArbitrator:{label:'Occupancy Arbitrator',cat:'ZoneArbitration',icon:'occupancy',help:'Decides if the space is occupied, from the schedule, the override button on the wall module, a network command and an occupancy sensor.',
   slots:[...inp('scheduleCurrentState',null,{opts:OCC}),...inp('WMOverride',null,{opts:OCC}),...inp('NetworkManOcc',null,{opts:OCC}),...inp('OccSensorState',null,{opts:OCC}),...out('EFF_OCC_CURRENT_STATE',{opts:OCC}),...out('MANUAL_OVERRIDE_STATE',{opts:OCC}),
    ...set('net','Net wins/Last in wins',E,0,{opts:[[0,'Network wins'],[1,'Last in wins']]}),...set('sensorOp','OccSensorOper',E,0,{opts:[[0,'Conference Room'],[1,'Unoccupied Cleaning Crew'],[2,'Unoccupied Tenant']]})],
   exec:c=>{const s=c.s,of=(id,ok)=>{const v=get(c,id);return v!==null&&ok.includes(v)?v:255;},net=of('NetworkManOcc',[0,1,2,3]),wall=of('WMOverride',[0,1,2,3]),sched=of('scheduleCurrentState',[0,1,3]),sense=of('OccSensorState',[0,1]);
    if(s.man===undefined)Object.assign(s,{man:255,net:255,wall:255});
    if(c.p.net===0)s.man=net!==255?net:wall;else{if(net!==s.net)s.man=net;if(wall!==s.wall)s.man=wall;}s.net=net;s.wall=wall;
    let eff;if(s.man===2)eff=sched===0?0:sched===255?(sense===1?2:0):2;else if(s.man!==255)eff=s.man;
    else if(sched===3)eff=3;else if(sched===0)eff=sense===1?3:0;else if(sched===1)eff=sense===0?[1,3,0][c.p.sensorOp]:1;else eff=sense===1?1:0;
    c.o.EFF_OCC_CURRENT_STATE=eff;c.o.MANUAL_OVERRIDE_STATE=s.man;}},
  SetTemperatureMode:{label:'Set Temperature Mode',cat:'ZoneArbitration',icon:'tempmode',help:'Chooses heating or cooling from the system switch, a network command, the supply and space temperatures and the setpoints.',
   slots:[...inp('sysSwitch',null,{opts:[[0,'SS_AUTO'],[1,'SS_COOL'],[2,'SS_HEAT'],[3,'SS_EMERG_HEAT'],[255,'SS_OFF']]}),...inp('cmdMode',null,{opts:[[0,'CMD_AUTO_MODE'],[1,'CMD_HEAT_MODE'],[2,'CMD_COOL_MODE'],[3,'CMD_OFF_MODE'],[4,'CMD_EMERG_HEAT_MODE'],[255,'CMD_NUL_MODE']]}),...inp('supplyTemp'),...inp('spaceTemp'),...inp('effHeatSP'),...inp('effCoolSP'),...inp('allowAutoChange'),
    ...out('EFF_SETPT'),...out('EFF_TEMP_MODE',{opts:[[0,'COOL_MODE'],[1,'REHEAT_MODE'],[2,'HEAT_MODE'],[3,'EMERG_HEAT'],[255,'OFF_MODE']]}),...set('type','controlType',E,0,{opts:[[0,'CVAHU'],[1,'VAV']]})],
   exec:c=>{const s=c.s,whole=(id,d)=>{const v=get(c,id);return v===null||v<0||v>255?d:Math.trunc(v);},sys=whole('sysSwitch',0),cmd=whole('cmdMode',0),t=ranged(c,'spaceTemp',0,255,null),supply=ranged(c,'supplyTemp',0,255,null);let heat=get(c,'effHeatSP')??68;const cool=get(c,'effCoolSP')??75,auto=logic(c,'allowAutoChange',true);
    if(heat>cool)heat=cool;let m=s.m??0;
    // The same switch point rule changes cooling to heating (CVAHU) and cooling to reheat (VAV).
    const change=(a,b)=>{let now=m===a||m===b?m:a;if(t!==null&&auto){if(now===a&&t<heat&&t<cool-1)now=b;else if(now===b&&t>cool&&t>heat+1)now=a;}return now;};
    if(c.p.type===0){
     if(cmd===3)m=255;else if(cmd===4)m=3;else if(cmd===2)m=0;else if(cmd===1||(cmd>=5&&cmd<=254))m=2;
     else if(sys===1)m=0;else if(sys===3)m=3;else if(sys===255)m=255;else if(sys!==0)m=2;else m=t===null?2:change(0,2);
    }else{
     if(cmd===3)m=255;else if(cmd===4)m=2;else if(cmd===2)m=0;else if(cmd>=5&&cmd<=254)m=0;
     else if(supply===null){if(cmd===1)m=2;else if(sys===1)m=0;else if(sys===2||sys===3)m=2;else if(sys===255)m=255;else m=t===null?0:change(0,1);}
     else if(supply<70)m=change(0,1);else if(supply<=75){if(m!==2)m=change(0,1);}else m=2;
    }
    s.m=m;c.o.EFF_TEMP_MODE=m;c.o.EFF_SETPT=m===0?cool:m===255?null:heat;}},
  TemperatureSetpointCalculator:{label:'Temperature Setpoint Calculator',cat:'ZoneArbitration',icon:'tsetpoint',help:'Gives the heating and cooling setpoints for the current occupancy. Before an occupied period it ramps them early so the space is ready on time.',
   slots:[...inp('EffOccCurrentState',null,{opts:OCC}),...inp('ScheduleNextState',null,{opts:OCC}),...inp('ScheduleTUNCOS',null,{unit:'min'}),...inp('Setpoint'),...inp('HeatRampRate',null,{unit:'°/hr'}),...inp('CoolRampRate',null,{unit:'°/hr'}),...inp('ManualOverrideState',null,{opts:OCC}),
    ...['occupiedCool','standbyCool','unoccupiedCool','occupiedHeat','standbyHeat','unoccupiedHeat'].flatMap((id,k)=>inp(id,[74,76,85,70,68,55][k],{shown:p=>p.type===1})),...out('EFF_HEAT_SETPT'),...out('EFF_COOL_SETPT'),
    ...set('type','SetpointType',E,0,{opts:[[0,'Global'],[1,'Custom (Relay models)']]})],
   exec:c=>{const custom=c.p.type===1,at=(id,k)=>custom?(get(c,id)??0):(c.block.shared?.[k]??[74,76,85,70,68,55][k]);
    let oc=at('occupiedCool',0),sc=at('standbyCool',1),oh=at('occupiedHeat',3),sh=at('standbyHeat',4);const uc=at('unoccupiedCool',2),uh=at('unoccupiedHeat',5);
    const sp=get(c,'Setpoint')??0,zo=oc-oh,zs=sc-sh;if(sp>=10){oc=sp+zo/2;oh=sp-zo/2;sc=sp+zs/2;sh=sp-zs/2;}else{oc+=sp;oh+=sp;sc+=sp;sh+=sp;}
    const occ=get(c,'EffOccCurrentState'),state=occ===null||occ<0||occ>3?0:occ,rate=id=>Math.max(0,get(c,id)??0);let heat,cool;
    if(state===3){heat=sh;cool=sc;}else if(state!==1){heat=oh;cool=oc;}else{
     heat=uh;cool=uc;const next=get(c,'ScheduleNextState'),left=ranged(c,'ScheduleTUNCOS',0,11520,11520),man=get(c,'ManualOverrideState')??255;
     if(![0,1,2,3].includes(man)&&(next===0||next===3)){const hours=Math.max(0,left-10)/60,th=next===0?oh:sh,tc=next===0?oc:sc,rh=rate('HeatRampRate'),rc=rate('CoolRampRate');
      if(rh>0)heat=th>=uh?Math.max(uh,th-rh*hours):th;if(rc>0)cool=tc<=uc?Math.min(uc,tc+rc*hours):tc;}
    }
    c.o.EFF_HEAT_SETPT=heat;c.o.EFF_COOL_SETPT=cool;}},

  // ---- Built in ----
  Schedule:{label:'Schedule',cat:'BuiltIn',icon:'schedule',noExec:true,builtIn:true,help:'The weekly occupancy schedule stored in the controller: four events a day and up to ten holidays.',
   slots:[...out('CURRENT_STATE',{opts:OCC}),...out('NEXT_STATE',{opts:OCC}),...out('TUNCOS',{unit:'min'}),{id:'events',label:'Events',k:'par',t:S,def:'',max:300},{id:'holidays',label:'Holidays',k:'par',t:S,def:''}],
   exec:c=>{const r=schedule(c.p.events,c.p.holidays,c.now());c.o.CURRENT_STATE=r.current;c.o.NEXT_STATE=r.next;c.o.TUNCOS=r.wait;}},
  ConventionalWallModule:{label:'Wall Module',cat:'BuiltIn',icon:'wallmodule',noExec:true,builtIn:true,help:'The 7-wire T7770 or TR20 wall module: space temperature, setpoint knob, override button and LED.',
   slots:[...inp('SpaceTemp'),...inp('SetPoint'),...inp('Override',null,logicIn),...inp('EffectiveOverrideState',null,{opts:OCC}),...out('WM_SPACE_TEMP'),...out('WM_SETPT'),...out('WM_OVERRIDE',{opts:OCC}),...out('LED'),...inp('bypassTime',0,{unit:'min'}),
    ...set('type','Override Type',E,0,{opts:[[0,'NORMAL_OVERRIDE'],[1,'BYPASS_ONLY_OVERRIDE'],[2,'OVERRIDE_DISABLED']]}),...set('source','Bypass Time Source',E,0,{opts:[[0,'Fixed Parameter'],[1,'Variable Input']]}),...set('minutes','Time In Minutes',N,180,{lo:0,hi:1080})],
   exec:c=>{const s=c.s;if(s.state===undefined)Object.assign(s,{state:255,held:0,left:0,blink:0,done:false});c.o.WM_SPACE_TEMP=get(c,'SpaceTemp');c.o.WM_SETPT=get(c,'SetPoint');
    const pressed=logic(c,'Override',false),mins=Math.max(0,c.p.source===1?get(c,'bypassTime')??0:c.p.minutes);
    if(c.p.type===2){s.state=255;s.held=0;}
    else if(pressed){s.held+=c.dt;const steps=c.p.type===0?[[1,2],[4,1],[7,255]]:[[1,2],[4,255]];for(const [t,to]of steps)if(s.held===t||(s.held>t&&s.held-c.dt<t)){s.state=to;if(to===2)s.left=mins*60;}}
    else{s.held=0;if(s.state===2){s.left-=c.dt;if(s.left<=0)s.state=255;}}
    s.blink=(s.blink+1)%2;c.o.WM_OVERRIDE=s.state;const eff=get(c,'EffectiveOverrideState'),shows=eff===null?s.state:eff;c.o.LED=shows===2?1:shows===1?s.blink:0;}},
  SBusWallModule:{label:'S Bus Wall Module',cat:'BuiltIn',icon:'sbus',noExec:true,builtIn:true,help:'The two-wire digital wall module (TR70, TR71 or TR75). Its slots follow the sensors and parameters you turn on.',
   slots:[...out('Sensors.ROOMTEMP'),...out('Sensors.ROOMHUM',{shown:p=>!!p.humidity}),...out('Sensors.ROOMCO2',{shown:p=>!!p.co2}),...out('Setpoint.ROOMSP',{shown:p=>!!p.setpoint}),...out('Occupancy.OCC_OVRD',{opts:OCC,shown:p=>!!p.occ}),...out('Fan.FAN_CMD',{opts:[[0,'Auto'],[1,'On'],[2,'Low'],[3,'Med'],[4,'High']],shown:p=>!!p.fan}),...inp('occupancy_status',null,{opts:OCC}),
    ...set('model','Select Model',E,0,{opts:[[0,'TR71'],[1,'TR75'],[2,'TR70'],[3,'TR40']]}),...set('address','Address',N,1,{lo:1,hi:15}),...set('humidity','Humidity sensor',B,0),...set('co2','CO2 sensor',B,0),...set('setpoint','Room setpoint',B,0),...set('occ','Occupancy override',B,0),...set('fan','Fan command',B,0),...set('offset','Temperature offset',N,0,{dec:1})],
   exec:c=>{const r=c.plant?.read(c.block.id)||{},good=r.st!=='offline',v=(x,d)=>good?(x??d):null;c.o['Sensors.ROOMTEMP']=good?(r.temp??72)+(c.p.offset||0):null;c.o['Sensors.ROOMHUM']=v(r.hum,45);c.o['Sensors.ROOMCO2']=v(r.co2,600);c.o['Setpoint.ROOMSP']=v(r.sp,72);c.o['Occupancy.OCC_OVRD']=v(r.occ,255);c.o['Fan.FAN_CMD']=v(r.fan,0);}},

  // ---- Util ----
  Macro:{label:'Macro',cat:'Util',icon:'macro',folder:true,help:'A folder that holds function blocks only, so a piece of logic can be saved and used again.',slots:[],exec:null},
  Application:{label:'Application',cat:'Util',icon:'application',folder:true,help:'A folder that can hold function blocks and points: one job of the controller, such as the fan or the economizer.',slots:[],exec:null},
  PassThru:{label:'Pass Thru',cat:'Util',icon:'pass',noExec:true,pass:true,help:'A slot to carry a value into or out of an Application. It does nothing to the value.',slots:[{id:'Pass',label:'Pass',k:'in',t:N,on:true,dec:6,both:'PassOut'},{id:'PassOut',label:'Pass',k:'out',t:N,on:false,dec:6}],exec:c=>{c.o.PassOut=c.i.Pass;}}
 };
 for(const [type,def]of Object.entries(blocks))def.name=def.name||type;
 const palette=[['BACnetSpyder',null],['LonSpyder',null],['PhysicalPoints',['ModulatingInput','BinaryInput','ModulatingOutput','BinaryOutput']],['SoftwarePoints',['Constant','NetworkInput','NetworkSetpoint','NetworkOutput']],
  ['Analog',['AnalogLatch','Average','Compare','Encode','HystereticRelay','Maximum','Minimum','PrioritySelect','Select','Switch']],['Logic',['And','OneShot','Or','Xor']],
  ['Math',['Add','DigitalFilter','Divide','Enthalpy','Exponential','FlowVelocity','Limit','Multiply','Ratio','Reset','SquareRoot','Subtract','Logarithm']],['Control',['Aia','Cycler','FlowControl','Pid','RateLimit','Stager','StageDriver']],
  ['DataFunction',['Alarm','Counter','Override','PriorityOverride','RunTimeAccumulate']],['ZoneArbitration',['GeneralSetpointCalculator','OccupancyArbitrator','SetTemperatureMode','TemperatureSetpointCalculator']],['BuiltIn',['Schedule','ConventionalWallModule','SBusWallModule']],['Util',['Macro','Application','PassThru']]];

 // ---- Rules, terminals and the one-second loop ----
 const messages={nesting:'Macros can only be nested six levels deep.',badFile:'This is not a saved Spyder simulator file.',noPins:'There are no more pins to allocate, and an unassigned IO is created.'};
 const typeOf=(program,id)=>program.blocks.find(b=>b.id===id)?.type;
 // Points (but constants), wall modules and schedules can't go inside a macro.
 function place(program,type,sheet){let at=sheet;while(at&&at!=='control'){const b=program.blocks.find(x=>x.id===at);if(!b)break;if(b.type==='Macro'&&((blocks[type].point&&type!=='Constant')||blocks[type].builtIn||type==='Application'))return 'A macro can hold only function blocks, constants and other macros.';at=b.sheet;}return '';}
 function linkRule(program,a,from,b,to){
  if(b.type==='PriorityOverride'&&a.type==='Constant')return 'A constant can’t be linked to a Priority Override input.';
  if(a.type==='PriorityOverride'){if(!['ModulatingOutput','BinaryOutput'].includes(b.type))return 'PriorityOut can only be linked to a modulating or binary output.';if(program.links.some(l=>l.from[0]===a.id))return 'PriorityOut can be linked to only one output.';}
  return '';
 }
 // Terminals a point may use, best first. Two terminals are taken by a floating output.
 function choices(program,block){
  const p=SpyModels.pins(program.model),x=SpyModels.of(program.model),param=id=>Object.hasOwn(block.params,id)?block.params[id]:blocks[block.type].slots.find(s=>s.id===id)?.def;
  if(block.type==='ModulatingInput'){const s=sensors[param('type')];if(s.sig==='sylk')return ['SYLK'];if(s.sig==='pressure')return x.flow?['PRESSURE']:[];if(s.count)return /Micro|Relay/.test(x.family)?p.ui.slice(0,1):[];return p.ui;}
  if(block.type==='BinaryInput'){if(param('momentary'))return /Micro/.test(x.family)?p.ui.slice(0,1):x.relay?p.di:[];return [...p.di,...p.ui];}
  if(block.type==='BinaryOutput')return p.do;
  if(block.type==='ModulatingOutput'){const t=param('type');return t===0?p.ao:t===4?['SYLK']:t===3?(x.act?['ACTUATOR']:[]):p.do;}
  return [];
 }
 const twoPins=b=>b.type==='ModulatingOutput'&&b.params.type===1;
 const shared=pin=>pin==='SYLK';
 function used(program,except){const taken=new Set();for(const b of program.blocks)if(b!==except&&blocks[b.type]?.hw)for(const k of ['pin','pin2'])if(b.params[k]&&!shared(b.params[k]))taken.add(b.params[k]);return taken;}
 function assign(program,block){
  const list=choices(program,block),taken=used(program,block),free=list.filter(x=>!taken.has(x)),keep=x=>x&&list.includes(x)&&!taken.has(x);
  if(!twoPins(block)){block.params.pin2='';if(!keep(block.params.pin))block.params.pin=free[0]||'';return block.params.pin!=='';}
  if(!keep(block.params.pin))block.params.pin=free[0]||'';if(!keep(block.params.pin2)||block.params.pin2===block.params.pin)block.params.pin2=free.find(x=>x!==block.params.pin)||'';
  if(!block.params.pin||!block.params.pin2){block.params.pin=block.params.pin2='';return false;}return true;
 }
 // After a delete, a freed terminal goes to a point that was waiting for one.
 function refit(program){for(const b of program.blocks)if(blocks[b.type]?.hw&&!b.params.pin)assign(program,b);}
 function setModel(program,model){program.model=model;const points=program.blocks.filter(b=>blocks[b.type]?.hw);for(const b of points){const list=choices(program,b);for(const k of ['pin','pin2'])if(b.params[k]&&!list.includes(b.params[k]))b.params[k]='';}refit(program);return points.filter(b=>!b.params.pin);}
 function added(program,block){if(blocks[block.type].hw)assign(program,block);if(block.type==='TemperatureSetpointCalculator'&&!program.setpoints)program.setpoints=[74,76,85,70,68,55];}
 const faults=program=>new Map(program.blocks.filter(b=>blocks[b.type]?.hw&&!b.params.pin).map(b=>[b.id,'This point has no terminal.']));
 const extra=(program,raw)=>{program.blocks.sort((a,b)=>a.id.slice(1)-b.id.slice(1));if(Array.isArray(raw.setpoints)&&raw.setpoints.length===6&&raw.setpoints.every(Number.isFinite))program.setpoints=raw.setpoints.map(Number);
  if(Array.isArray(raw.watch))program.watch=raw.watch.filter(w=>typeof w==='string'&&/^b\d+\.[\w.]{1,40}$/.test(w)).slice(0,60);
  for(const [k,n]of [['device',60],['kind',60],['desc',600]])if(typeof raw[k]==='string')program[k]=raw[k].replace(/[\u0000-\u0009\u000b-\u001f]/g,'').slice(0,n);
  for(const k of ['rate','beat'])if(raw[k]>=0&&raw[k]<=3600)program[k]=Math.round(raw[k]);const t=raw.dst;if(t&&[['sm',12],['em',12],['sd',5],['ed',5]].every(([k,n])=>Number.isInteger(t[k])&&t[k]>=1&&t[k]<=n))program.dst={on:!!t.on,sm:t.sm,sd:t.sd,em:t.em,ed:t.ed};if(raw.nvs&&Array.isArray(raw.nvs))program.nvs=raw.nvs.filter(v=>typeof v?.name==='string'&&/^[\w ]{1,40}$/.test(v.name)).slice(0,60).map(v=>({name:v.name,type:['NVI','NCI','NVO'].includes(v.type)?v.type:'NVI'}));};

 // Function blocks in the order the controller runs them. Folders run at their own place in the order.
 function flow(controller){
  if(controller.flowOf===controller.order)return controller.flow;
  const list=[],walk=id=>{for(const cell of controller.order[id]||[])if(cell.def.folder)walk(cell.block.id);else if(!cell.def.noExec)list.push(cell);};walk('control');
  const all=[...controller.cells.values()],pass=new Map();for(const cell of all)if(cell.def.pass&&cell.src.Pass){const from=cell.src.Pass[0];if(!pass.has(from))pass.set(from,[]);pass.get(from).push(cell);}
  controller.flowOf=controller.order;controller.flow={list,pass,inputs:all.filter(c=>c.def.side==='in'),built:all.filter(c=>c.def.builtIn),outputs:all.filter(c=>c.def.side==='out')};
  return controller.flow;
 }
 function run(controller,cell,dt){
  if(cell.def===blocks.TemperatureSetpointCalculator)cell.block.shared=controller.program.setpoints;
  controller.run(cell,dt);
  // Overriding one output of a function block makes its other outputs invalid.
  if(!cell.def.point){const slots=cell.def.slots.filter(s=>s.k==='out'),hit=slots.map(s=>[s.id,controller.plant?.force?.(cell.block.id,s.id)]).filter(x=>x[1]);cell.s.over=null;
   if(hit.length){const over={};for(const [id,f]of hit){const v=f.e!==undefined?f.e:f.o!==undefined?f.o:f.w?wave(f.w,controller.time):f.s;if(v!==undefined)over[id]=[v,f.e!==undefined?'1':f.o!==undefined?'8':f.w?'9':'def'];}if(Object.keys(over).length){for(const s of slots)cell.o[s.id]=over[s.id]?over[s.id][0]:null;cell.s.over=over;}}}
  spread(controller,cell);
 }
 function spread(controller,cell,depth=0){for(const next of controller.flow.pass.get(cell.block.id)||[]){controller.run(next,1);if(depth<12)spread(controller,next,depth+1);}}
 function loop(controller,dt){const f=flow(controller);for(const cell of f.inputs)run(controller,cell,dt);for(const cell of f.built)run(controller,cell,dt);for(const cell of f.list)run(controller,cell,dt);for(const cell of f.outputs)run(controller,cell,dt);}

 // ---- What Validate and Compile report ----
 function check(program){
  const model=SpyModels.of(program.model),list=[],say=(level,text,block)=>list.push({level,text,block}),count=type=>program.blocks.filter(b=>b.type===type),name=b=>b.name;
  const functions=program.blocks.filter(b=>!blocks[b.type].point&&!blocks[b.type].builtIn&&!blocks[b.type].folder&&!blocks[b.type].pass);
  if(functions.length>model.fb)say('error','The program has '+functions.length+' function blocks. '+model.id+' runs '+model.fb+'.');
  for(const b of program.blocks)if(blocks[b.type].hw&&!b.params.pin)say('warning',name(b)+' has no terminal. The download leaves it out.',b.id);
  if(count('ConventionalWallModule').length>1)say('error','Only one Conventional Wall Module can be downloaded. Delete the extra one.');
  const sbus=count('SBusWallModule');if(sbus.length&&!model.sbus)say('error',model.id+' does not support S-Bus wall modules.');if(sbus.length>4)say('error','Only four S-Bus wall modules can be downloaded.');
  if(sbus.filter(b=>b.params.model===2).length>1)say('error','Only one TR70 wall module can be used with a controller.');
  const seats=new Map();for(const b of sbus){const a=b.params.address??1;if(seats.has(a))say('error',name(b)+' and '+seats.get(a)+' use the same address '+a+'.',b.id);seats.set(a,name(b));}
  if(count('Schedule').length>1)say('error','Only one Schedule can be downloaded. Delete the extra one.');
  if(count('Alarm').length>32)say('error','A controller can hold 32 Alarm blocks.');if(count('Exponential').length>2)say('error','A controller can hold two Exponential blocks.');
  if(model.old)for(const b of program.blocks)if(b.params.ignore)say('error',name(b)+': Ignore invalid inputs is not supported by '+model.id+'.',b.id);
  if(!model.relay)for(const b of program.blocks){if(b.type==='TemperatureSetpointCalculator'&&b.params.type===1)say('error',name(b)+': custom setpoints need a Relay model.',b.id);if(b.type==='Pid'&&b.params.action===2)say('error',name(b)+': Sign of tr needs a Relay model.',b.id);}
  const names=new Map();for(const b of program.blocks)if(blocks[b.type].point&&b.type!=='Constant'){if(names.has(b.name))say('error','Two points are named '+b.name+'.',b.id);names.set(b.name,1);}
  const to=new Set(program.links.map(l=>l.to.join('.'))),fromIds=new Set(program.links.map(l=>l.from[0]));
  for(const b of program.blocks){const d=blocks[b.type];if(d.side==='out'&&!to.has(b.id+'.in'))say('warning',name(b)+' has nothing linked to it.',b.id);
   else if(d.side==='in'&&!fromIds.has(b.id))say('warning',name(b)+' is not used in the program.',b.id);
   else if(functions.includes(b)&&!program.links.some(l=>l.to[0]===b.id)&&!d.slots.some(s=>s.of&&valid(b.params[s.id])))say('warning',name(b)+' has no inputs.',b.id);
   else if(functions.includes(b)&&b.type!=='Alarm'&&!fromIds.has(b.id))say('warning',name(b)+' has an output that goes nowhere.',b.id);}
  return list;
 }
 const usage=program=>{const m=SpyModels.of(program.model),n=f=>program.blocks.filter(f).length,p=SpyModels.pins(program.model),taken=used(program);return {fb:[n(b=>!blocks[b.type].point&&!blocks[b.type].builtIn&&!blocks[b.type].folder&&!blocks[b.type].pass),m.fb],nv:[n(b=>blocks[b.type].net)+(m.bus==='lon'?3:2),m.nv||null],ui:[p.ui.filter(x=>taken.has(x)).length,p.ui.length],di:[p.di.filter(x=>taken.has(x)).length,p.di.length],ao:[p.ao.filter(x=>taken.has(x)).length,p.ao.length],do:[p.do.filter(x=>taken.has(x)).length,p.do.length]};};
 return {id:'honeywell-spyder',blocks,palette,messages,sheets:[{id:'control',label:'ControlProgram'}],maxNesting:6,maxBlocks:500,models:SpyModels.models,clock:Date.UTC(2026,0,5,7,0),cycle:1,schedule:loop,place,linkRule,added,extra,faults,
  assign,refit,setModel,choices,used,check,usage,week:schedule,dayEvents,holidayOn,signalOf,readSensor,table,toC,fromC,isTemp,valid,OCC,typeOf,kit:{get,open,bad,logic,f32}};
})();
