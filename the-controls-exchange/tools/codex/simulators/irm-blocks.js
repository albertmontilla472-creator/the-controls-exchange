// Honeywell IRM block library for the practice simulator: slot names, order, defaults and behavior.
// Written from Honeywell's public IRM Function Block User Guide (EN2B-0415GE51) in our own words and code.
const IRM=(()=>{
 const N='n',B='b',E='e';
 const out=(id,label,t=N,x={})=>({id,label,k:'out',t,on:true,...x});
 const inn=(id,label,t=N,x={})=>({id,label,k:'in',t,on:true,...x});
 const hid=(id,label,t=N,x={})=>({id,label,k:'in',t,on:false,...x});
 const par=(id,label,t=N,def=null,x={})=>({id,label,k:'par',t,def,...(def===null?{nan:true}:{}),...x});
 const sec={unit:'s',dec:1},pct={unit:'%'},whole={dec:0};
 const DIR=[[0,'Direct'],[1,'Reverse'],[2,'DependingOnSign']];
 const valid=v=>v!==null&&v!==undefined&&!Number.isNaN(v);
 const finite=v=>valid(v)&&Number.isFinite(v);
 const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
 const enabled=c=>c.b('enable')!==false;
 const {PINS,pinName}=IrmModels;
 const pinOpts=type=>[[0,'Unassigned'],...PINS[type].map((p,i)=>[i+1,p])];
 const AO=[[-1,'Unused'],[1,'Direct 0..10 Volt'],[2,'Direct 1..10 Volt'],[3,'Direct 2..10 Volt'],[4,'Reverse 0..10 Volt'],[5,'Reverse 1..10 Volt'],[6,'Reverse 2..10 Volt'],[8,'4..20 mA']];
 const AOX=[...AO.slice(0,7),[7,'Direct 0..20 mA'],[8,'Direct 4..20 mA'],[9,'Direct 0..11 Volt'],[10,'Reverse 0..11 Volt'],[11,'Reverse 0..20 mA'],[12,'Reverse 4..20 mA']];
 // What an analog output sends at 0 and at 100 %.
 const SPAN={1:[0,10],2:[1,10],3:[2,10],4:[10,0],5:[10,1],6:[10,2],7:[0,20],8:[4,20],9:[0,11],10:[11,0],11:[20,0],12:[20,4]};
 const AI=[[-1,'Unused'],[1,'0..10 Volt'],[2,'milliOhms'],[3,'2..10 Volt'],[8,'4..20 mA'],[9,'0..20 mA'],[32,'NTC10KType2'],[33,'NTC20K'],[34,'PT100'],[36,'PT1000'],[37,'BALCO500'],[38,'SetPT10KCharacteristic'],[39,'Ni1000TK5000'],[40,'NTC10KType3'],[41,'10K3A1'],[42,'PT3000'],[43,'NickelClassBDIN43760'],[44,'JOHNSON A99']];
 const DI=[[-1,'Unused'],[0,'BinaryReverseDryCt'],[1,'BinaryDirectDryCt'],[2,'S0PulseCounterDryCt'],[3,'S0PulseCounterExtVolt'],[4,'BinaryReverseExtVolt'],[5,'BinaryDirectExtVolt']];
 const DO=[[-1,'Unused'],[0,'BinaryReverse'],[1,'BinaryDirect']];
 const TYPES=[[-1,'Unused'],[0,'BinaryInput'],[1,'BinaryOutput'],[2,'AnalogInput'],[3,'AnalogOutput']];
 const UIOPTS=[[-1,'Unused'],[100,'BinaryReverse'],[1,'0..10 Volt'],[3,'2..10 Volt'],[101,'BinaryDirect'],[102,'S0 Counter with External Voltage'],[103,'S0 Counter with Dry Contact'],[32,'NTC10'],[33,'NTC20'],[36,'PT1000'],[38,'SetPt10KCharacteristic'],[39,'Ni1000TK5000'],[40,'NTC10Type3']];
 const CAUSE=[[1,'Not configured'],[2,'Normal'],[3,'Sensor open'],[4,'Sensor short'],[5,'Under range'],[6,'Over range']];

 // Resistance sensors: the terminal turns ohms into degrees with the curve of the selected characteristic.
 const NTC=(r25,beta)=>({ohms:f=>r25*Math.exp(beta*(1/((f-32)/1.8+273.15)-1/298.15)),degF:r=>(1/(Math.log(r/r25)/beta+1/298.15)-273.15)*1.8+32});
 const PTC=(r0,tc)=>({ohms:f=>r0*(1+tc*(f-32)/1.8),degF:r=>((r/r0-1)/tc)*1.8+32,rises:true});
 const CURVES={32:NTC(10000,3950),33:NTC(20000,4200),40:NTC(10000,3700),41:NTC(10000,3977),34:PTC(100,0.00385),36:PTC(1000,0.00385),42:PTC(3000,0.00385),37:PTC(457,0.0045),39:PTC(1000,0.005),43:PTC(1000,0.00618),44:PTC(842,0.0092)};
 // Returns [value, cause] for an analog input.
 function readAnalog(kind,signal){
  if(kind===-1||kind===null)return [null,1];
  if(kind===1||kind===3){const v=signal?.volts??0;if(kind===3&&v<1.5)return [Infinity,5];return [clamp(kind===1?v*10:(v-2)*12.5,0,100),2];}
  if(kind===8||kind===9){const a=signal?.amps??0;return [clamp(kind===9?a*5:(a-4)*6.25,0,100),2];}
  const ohms=signal?.ohms??Infinity;
  if(kind===2)return ohms===Infinity?[Infinity,6]:[ohms*1000,2];
  if(kind===38)return [clamp(ohms/100,0,100),2];
  if(!CURVES[kind])return [null,1];
  if(ohms===Infinity)return [Infinity,3];if(ohms<=1)return [-Infinity,4];
  const {degF,rises}=CURVES[kind],f=degF(ohms),cold=rises?[-Infinity,4]:[Infinity,3],hot=rises?[Infinity,3]:[-Infinity,4];
  return f<-58?cold:f>302?hot:[f,2];
 }
 // An analog output: percent in, volts or milliamps out.
 function drive(c,pin,kind){
  const x=finite(c.i.in)?clamp(c.i.in,0,100):0,[lo,hi]=SPAN[kind]||[0,0];
  c.plant?.write(pin,lo+(hi-lo)*x/100);return c.i.in===null?null:kind>0?x:0;
 }
 // Contact inputs switch below 10 kOhm and above 20 kOhm and hold in between.
 function contact(c,signal){
  const ohms=signal?signal.ohms??Infinity:Infinity;
  if(ohms<10000)c.s.closed=true;else if(ohms>20000||c.s.closed===undefined)c.s.closed=false;return c.s.closed;
 }
 const readContact=(c,direct,signal)=>contact(c,signal)===direct?1:0;
 // An S0 counter: a pulse is a contact that closes and opens again. There is no count until the first pulse after a restart.
 const counts=k=>k===2||k===3;
 function pulses(c,signal){
  const was=c.s.closed,on=contact(c,signal),s=c.s,reset=c.b('reset')===true;
  if(was&&!on)s.n=s.n>=2147483647?1:(s.n||0)+1;if(reset&&s.reset===false)s.n=0;s.reset=reset;return s.n??null;
 }

 // BACnet objects keep live values in the controller that a front end can write.
 const priority=(list,fallback)=>{for(let n=1;n<=16;n++)if(valid(list[n]))return list[n];return fallback;};
 const ACTIVE=['inactive','active'];
 // Rows of the property sheet that have no effect here. They keep the sheet complete.
 const quiet=(id,label,value)=>({id,label,k:'par',t:'s',def:value,quiet:true});
 const EVENTS=[quiet('toOff','Event Enable To Off Normal','true'),quiet('toFault','Event Enable To Fault','true'),quiet('toNormal','Event Enable To Normal','true'),quiet('notify','Notify Type','Alarm'),par('detect','Event Detection Enable',B,1)];
 const delay=par('delay','Time Delay',N,0,{unit:'s',dec:0,min:0,max:65535}),urgent=quiet('class','Notification Class','Urgent'),units=quiet('units','Units','No Units'),cov=quiet('cov','Cov Increment','0.10'),instance=quiet('oid','Bacnet Object Instance','');
 const LIMITS=[delay,urgent,par('high','High Limit',N,Infinity),par('low','Low Limit',N,-Infinity),par('deadband','Deadband',N,0.1,{min:0}),par('lowOn','Limit Enable Low Limit',B,0),par('highOn','Limit Enable High Limit',B,0),...EVENTS];
 // Event State: 0 Normal, 1 Fault, 2 OffNormal, 3 HighLimit, 4 LowLimit. A change counts once it has lasted for Time Delay.
 const STATE=[[0,'Normal'],[1,'Fault'],[2,'OffNormal'],[3,'HighLimit'],[4,'LowLimit']];
 const eventState=opts=>out('state','Event State',E,{opts,plain:true,noLink:true}),outOfService={...out('service','Out Of Service',B),on:false,noLink:true};
 function events(c,want,fault,more){
  const s=c.s;c.o.service=c.live.oos?1:null;
  if(!c.p.detect){s.ev=0;s.evTo=0;c.o.state=0;c.o.flags=0;return;}
  if(fault){s.ev=s.evTo=1;}else{if(s.ev===1||s.ev===undefined)s.ev=s.evTo=0;const to=want(s.ev);if(to===s.ev)s.evTo=to;else{if(s.evTo===to)s.evT+=c.dt;else{s.evTo=to;s.evT=0;}if(s.evT>=(c.p.delay||0))s.ev=to;}}
  c.o.state=s.ev;c.o.flags=(s.ev?1:0)+(fault?2:0)+more;
 }
 // The limits look at Out. Back to Normal needs the Deadband too.
 const outside=c=>was=>{const v=c.o.out,h=c.p.highOn?c.p.high:Infinity,l=c.p.lowOn?c.p.low:-Infinity,d=c.p.deadband||0;if(!valid(v))return 0;if(c.p.highOn&&v>h)return 3;if(c.p.lowOn&&v<l)return 4;return (was===3||was===4)&&((c.p.highOn&&v>h-d)||(c.p.lowOn&&v<l+d))?was:0;};
 const changes=[{...out('changes','Change Of State Count',N),on:false},{...out('since','Time Of State Count Reset',N),on:false}];
 const counted=c=>{const s=c.s,v=c.o.out;if(valid(s.seen)&&valid(v)&&v!==s.seen)s.turns=(s.turns||0)+1;if(valid(v))s.seen=v;c.o.changes=s.turns||0;};
 const polarity=par('polarity','Polarity',E,0,{opts:[[0,'Normal'],[1,'Reverse']]}),turn=(c,v)=>valid(v)&&c.p.polarity===1?(v?0:1):v;
 const objectIn=(type,label,t,help)=>({label,name:type,cat:'BacnetObjects',icon:t===B?'B':'N',help,
  slots:[out('out','Out',t,t===B?{text:ACTIVE,plain:true,tone:'e'}:{}),out('flags','Status Flags',N),eventState(t===B?STATE.slice(0,3):STATE.filter(([n])=>n!==2)),outOfService,...(t===B?changes:[]),inn('in','In',t),
   ...(t===B?[polarity,delay,urgent,par('alarm','Alarm Value',B,1,{text:ACTIVE}),...EVENTS]:[units,cov,...LIMITS]),instance,...(t===N?[par('reliable','Enable Reliability',B,0)]:[]),par('description','Description','s','')],
  live:()=>({oos:false,pv:null}),
  exec:c=>{const oos=c.live.oos;if(!oos)c.live.pv=turn(c,c.i.in);c.o.out=c.live.pv;if(t===B)counted(c);
   events(c,t===B?()=>valid(c.o.out)&&c.o.out===(c.p.alarm?1:0)?2:0:outside(c),t===N&&!oos&&!!c.p.reliable&&c.linked('in')&&!finite(c.i.in),oos?8:0);}});
 const objectOut=(type,label,t,help)=>({label,name:type,cat:'BacnetObjects',icon:t===B?'B':t===E?'E':'N',help,
  slots:[out('pv','Present Value',t,t===B?{text:ACTIVE,plain:true,tone:'e'}:t===E?{tone:'n'}:{}),out('out','Out',t,t===E?{tone:'n'}:{}),out('flags','Status Flags',N),eventState(t===E?STATE.slice(0,1):t===B?STATE.slice(0,3):STATE.filter(([n])=>n!==2)),outOfService,...(t===B?changes:[]),inn('in15','In15',t,t===B?{text:ACTIVE,tone:'e'}:t===E?{tone:'n'}:{}),
   ...(t===B?[inn('feedback','Feedback Value',B,{text:ACTIVE,tone:'e'})]:[]),...(t===N?[units,cov]:[]),...(t===E?[par('states','Number Of States',N,2,{...whole,min:2,max:16})]:[]),
   par('relinquish','Relinquish Default',t===B?B:N,t===E?1:0,t===B?{text:ACTIVE}:t===E?{...whole,min:1,max:16}:{}),...(t===B?[polarity,delay,urgent,...EVENTS]:t===N?LIMITS:[quiet('text','State Text','Ui Parameter')]),instance,par('description','Description','s','')],
  live:()=>({oos:false,prio:{}}),
  exec:c=>{const oos=c.live.oos;c.live.prio[15]=c.i.in15;const pv=priority(c.live.prio,c.p.relinquish);c.o.pv=pv;if(!oos||c.o.out===undefined)c.o.out=turn(c,pv);if(t===B)counted(c);
   const more=(valid(c.live.prio[8])?4:0)+(oos?8:0);if(t===E){c.o.service=oos?1:null;c.o.state=0;c.o.flags=more;return;}
   // A missing Feedback Value counts as inactive, so an output that is on without feedback is OffNormal.
   events(c,t===B?()=>(c.o.out?1:0)!==(c.i.feedback?1:0)?2:0:outside(c),false,more);}});
 // Fail Detect watches the writes over BACnet: with none for Fail Detect Time, Out goes to the chosen fallback.
 const FALLBACK=[[0,'InvalidValue'],[1,'LastknownGoodValue'],[2,'FixedValue']],failDetect={group:'Fail Detect'};
 const objectValue=(type,label,t,icon,def,help,extra=[])=>({label,name:type,cat:'BacnetObjects',icon,help,
  slots:[out('out','Out',t,t===B?{text:ACTIVE,plain:true,tone:'e'}:t===E?{tone:'n'}:{}),{...out('flags','Status Flags',N),on:false},{...eventState(STATE.slice(0,1)),on:false},outOfService,inn('in','In',t,t===B?{text:ACTIVE,tone:'e'}:t===E?{tone:'n'}:{}),hid('failOn','Fail Detect Enable',B,{tone:'e'}),hid('failPick','Fail Detect Fallback Value Select',E,{opts:FALLBACK}),hid('failTo','Fail Detect Fallback Value',t,t===B?{text:ACTIVE,tone:'e'}:{}),hid('failTime','Fail Detect Delay'),...(t===N?[units,cov]:t===E?[par('states','Number Of States',N,2,{...whole,min:2,max:16})]:[]),
   par('defaultValue','Default Value',t===B?B:N,def,t===E?{dec:0,min:1,max:16}:t===B?{text:ACTIVE}:{}),...extra,instance,par('failTimePar','Fail Detect Time',N,0,{unit:'s',dec:0,min:0,max:65535,...failDetect}),par('failPickPar','Fail Detect Value',E,0,{opts:FALLBACK,...failDetect}),par('failOnPar','Enable',B,0,failDetect),par('failToPar','Fail Detect Fixed Value',t===B?B:N,t===B?0:t===E?1:null,t===B?{text:ACTIVE}:t===E?{dec:0,min:1,max:16}:{}),...(t===N?[]:[quiet('text','State Text','Ui Parameter')]),par('description','Description','s','')],
  live:()=>({oos:false,pv:null,writes:0}),
  keep:cell=>({pv:cell.live.pv}),
  // A new or changed Default Value becomes the Present Value when it is taught.
  taught:(cell,p,before)=>{if(!before||(before.defaultValue??def)!==p.defaultValue)cell.live.pv=p.defaultValue;},
  exec:c=>{const s=c.s,l=c.live;
   if(!l.oos&&c.linked('in')&&valid(c.i.in)){c.o.out=c.i.in;l.shown=c.i.in;s.fed=true;}
   else{if(s.fed&&!l.oos)l.pv=c.p.defaultValue;s.fed=false;c.o.out=l.pv;}
   const limit=c.v('failTime')||0;if(c.b('failOn')===true&&limit>0&&!l.oos&&!(c.linked('in')&&valid(c.i.in))){
    if(s.writes!==l.writes){s.writes=l.writes;s.quiet=0;}else s.quiet+=c.dt;
    if(s.quiet>=limit){const pick=c.v('failPick');c.o.out=pick===2?c.v('failTo'):pick===1?(valid(s.good)?s.good:c.p.defaultValue):null;}
   }else{s.writes=l.writes;s.quiet=0;}
   if(valid(c.o.out))s.good=c.o.out;
   c.o.state=0;c.o.service=l.oos?1:null;c.o.flags=l.oos?8:0;}});

 const LETTERS=['A','B','C','D','E','F','G','H'];
 const gate=(name,icon,help,result)=>({label:name,name,cat:'Logic',icon,help,
  slots:[out('out','Out',B),...LETTERS.slice(0,6).map(l=>inn('in'+l,'In '+l,B)),
   ...['out',...LETTERS.slice(0,6).map(l=>'in'+l)].map(id=>par('neg_'+id,id==='out'?'Out':'In'+id.slice(2),B,0,{group:'In Out Negations'}))],
  negates:(p,id)=>!!p['neg_'+id],
  exec:c=>{const used=LETTERS.slice(0,6).map(l=>'in'+l).filter(id=>valid(c.i[id])).map(id=>(c.i[id]!==0)!==!!c.p['neg_'+id]);
   if(!used.length){c.o.out=null;return;}
   const r=result(used);c.o.out=r!==!!c.p.neg_out;}});
 const flip=(name,label,setWins,help)=>({label,name,cat:'Logic',icon:'flip',help,
  slots:[out('out','Out',B),inn('set','Set',B),inn('reset','Reset',B)],
  exec:c=>{const s=c.b('set')===true,r=c.b('reset')===true;if(s&&r)c.s.q=setWins;else if(s)c.s.q=true;else if(r)c.s.q=false;c.o.out=!!c.s.q;}});
 const pick=(name,label,sign,help)=>({label,name,cat:'Select_Switch',icon:'select',help,
  slots:[out('out1','Out1'),out('out2','Out2'),...['1','2'].flatMap(n=>['A','B','C','D'].map(l=>hid('in'+l+n,'In '+l+n))),
   ...['1','2'].flatMap(n=>['A','B','C','D'].map(l=>par('in'+l+n+'Par','In '+l+n+' Par')))],
  exec:c=>{let best=null,which='';for(const l of ['A','B','C','D']){const v=c.v('in'+l+'1');if(valid(v)&&(best===null||sign*v>sign*best)){best=v;which=l;}}
   c.o.out1=best;c.o.out2=which?c.v('in'+which+'2'):null;if(best===null)c.error(5);}});
 const compareTwo=(name,label,icon,greater,help)=>({label,name,cat:'Comparison',icon,help,
  slots:[out('out','Out',B),inn('inA','In A'),greater?inn('inB','In B'):hid('inB','In B'),hid('hyst','Hyst'),par('inBPar','In B Par',N,0),par('hystPar','Hyst Par',N,0)],
  exec:c=>{const a=c.i.inA,b=c.v('inB'),h=Math.abs(c.v('hyst')||0);if(!valid(a)||!valid(b)){c.o.out=0;return;}
   if(greater?a>b:a<b)c.s.r=true;else if(!h||(greater?a<b-h:a>b+h))c.s.r=false;c.o.out=!!c.s.r;}});

 // Stage counting shared by Stager and Cycler: thresholds, minimum on/off and the inter-stage delays.
 function stages(c,want,max){
  const s=c.s;if(s.n===undefined)Object.assign(s,{n:0,up:Infinity,down:Infinity,since:[]});
  s.up+=c.dt;s.down+=c.dt;s.since=s.since.map(t=>t+c.dt);
  const minOn=c.v('minOn')||0,minOff=c.v('minOff')||0,on=c.v('interOn')||0,off=c.v('interOff')||0;
  while(s.n>max){s.n--;s.since[s.n]=0;s.down=0;}
  if(want>s.n&&s.n<max&&(s.n===0||s.up>=on)&&(s.since[s.n]===undefined||s.since[s.n]>=minOff)){s.since[s.n]=0;s.n++;s.up=0;}
  else if(want<s.n&&s.down>=off&&s.since[s.n-1]>=minOn){s.n--;s.since[s.n]=0;s.down=0;}
  return s.n;
 }
 const stageSlots=[out('stage','Stage'),inn('in','In'),inn('maxStg','Max Stg'),inn('minOn','Min On'),inn('minOff','Min Off'),inn('interOn','Inter Stage On'),inn('interOff','Inter Stage Off'),inn('overrideOff','Override Off',B),inn('disable','Disable',B),
  par('inPar','In Par',N,0,{...whole,min:-100,max:100}),par('maxStgPar','Max Stg Par',N,1,{...whole,min:1,max:255}),par('minOnPar','Min On Par',N,0,{unit:'s',dec:0,min:0,max:64799}),par('minOffPar','Min Off Par',N,0,{unit:'s',dec:0,min:0,max:64799}),par('interOnPar','Inter Stage On Par',N,0,{unit:'s',dec:0,min:0,max:64799}),par('interOffPar','Inter Stage Off Par',N,0,{unit:'s',dec:0,min:0,max:64799})];
 const stagesOff=c=>{if(c.b('disable')===true){for(let k=0;k<(c.s.n||0);k++)c.s.since[k]=0;c.s.n=0;c.o.stage=0;return true;}return false;};
 const thresholdStages=(c,demand,max,hyst)=>{let n=c.s.n||0;while(n<max&&demand>n*100/max)n++;while(n>0&&demand<(n-1)*100/max-hyst)n--;return demand<=0&&n===1&&hyst===0&&demand<0?0:n;};

 const blocks={
  // ---- Physical points ----
  BoTerminal:{label:'Bo Terminal',name:'BO Terminal',cat:'PhysicalPoints',icon:'B',physical:true,noExec:true,help:'A relay (RO), solid state (SSR) or triac (TO) output on the controller. It switches on when In is true.',
   slots:[inn('in','In',B),out('out','Out',B),par('pin','Pin',E,0,{opts:pinOpts('BoTerminal'),row:'Pin'}),par('characteristic','Characteristic',E,0,{opts:[[0,'BinaryDirect']],row:'P: Characteristic',fixed:true})],
   exec:c=>{const on=c.i.in!==null&&c.i.in!==0;c.o.out=c.fault?null:on;if(!c.fault)c.plant?.write(pinName('BoTerminal',c.p.pin),on?1:0);}},
  BiTerminal:{label:'Bi Terminal',name:'BI Terminal',cat:'PhysicalPoints',icon:'B',physical:true,input:()=>true,noExec:true,help:'Reads a contact on a UI terminal. Direct gives true when the contact is closed, Reverse when it is open. The two S0 characteristics count pulses, and In Reset sets the count back to 0.',
   slots:[out('out','Out'),inn('char','In Characteristic',E,{opts:DI}),inn('reset','In Reset',B),par('pin','Pin',E,0,{opts:pinOpts('BiTerminal'),row:'Pin'}),par('characteristic','In Characteristic Par',E,-1,{opts:DI,row:'P: In Characteristic Par'})],
   exec:c=>{const k=c.i.char??c.p.characteristic,signal=c.fault||k<0?null:c.plant?.read(pinName('BiTerminal',c.p.pin),'contact');c.o.out=c.fault?null:k<0?0:counts(k)?pulses(c,signal):readContact(c,k%2===1,signal);}},
  UiTerminal:{label:'Ui Terminal',name:'UI Terminal',cat:'PhysicalPoints',icon:'N',physical:true,input:()=>true,noExec:true,help:'A universal input (UI) of a room or compact VAV controller. Characteristic must match the wired sensor: NTC20 for a 20k thermistor, SetPt10K for a setpoint knob, BinaryDirect for a contact. An open sensor reads +inf and a shorted one -inf.',
   slots:[out('out','Out'),par('pin','Pin',E,0,{opts:pinOpts('UiTerminal'),row:'Pin'}),par('characteristic','Characteristic',E,-1,{opts:UIOPTS,row:'P: Characteristic'})],
   exec:c=>{const k=c.p.characteristic,signal=c.fault||k===-1?null:c.plant?.read(pinName('UiTerminal',c.p.pin),k>=100?'contact':k);c.o.out=c.fault?null:k===-1?0:k>=102?pulses(c,signal):k>=100?readContact(c,k===101,signal):readAnalog(k,signal)[0];}},
  AoTerminal:{label:'Ao Terminal',name:'AO Terminal',cat:'PhysicalPoints',icon:'N',physical:true,noExec:true,help:'An analog output (AO) of a room or compact VAV controller, 0 to 100 %. Characteristic sets the voltage range the actuator gets. Unused sends nothing.',
   slots:[inn('in','In'),out('out','Out'),par('pin','Pin',E,0,{opts:pinOpts('AoTerminal'),row:'Pin'}),par('characteristic','Characteristic',E,-1,{opts:AO,row:'P: Characteristic'})],
   exec:c=>{c.o.out=c.fault?null:drive(c,pinName('AoTerminal',c.p.pin),c.p.characteristic);}},
  UioTerminal:{label:'Uio Terminal',name:'UIO Terminal',cat:'PhysicalPoints',icon:'N',physical:true,noExec:true,input:p=>p.typePar===0||p.typePar===2||p.typePar===-1,help:'A terminal that can be an input or an output. Set In Type Par first, then the In Characteristic Par that matches the wired device: NTC20K for a 20k thermistor, SetPT10K for a setpoint knob, Direct 0..10 Volt for a 0-10 V actuator. An open sensor reads +inf and a shorted one -inf.',
   slots:[out('out','Out'),out('cause','Out Cause',E,{opts:CAUSE}),inn('in','In',N,{shown:p=>p.typePar===1||p.typePar===3||p.typePar===-1}),inn('type','In Type',E,{opts:TYPES}),inn('char','In Characteristic',N,{...whole,tone:'e'}),inn('reset','In Reset',B),
    par('pin','Pin',E,0,{opts:pinOpts('UioTerminal'),row:'Pin'}),par('typePar','In Type Par',E,-1,{opts:TYPES,row:'P: In Type Par',resets:'charPar'}),par('charPar','In Characteristic Par',E,-1,{opts:p=>[DI,DO,AI,AOX][p.typePar]||[[-1,'Unused']],row:'P: In Characteristic Par'})],
   exec:c=>{const type=c.v('type'),k=c.v('char'),pin=pinName('UioTerminal',c.p.pin);
    if(c.fault||type===-1||k===-1){c.o.out=null;c.o.cause=1;return;}
    if(type===0){const signal=c.plant?.read(pin,'contact');c.o.out=counts(k)?pulses(c,signal):readContact(c,k%2===1,signal);c.o.cause=2;}
    else if(type===2){const [v,cause]=readAnalog(k,c.plant?.read(pin,k));c.o.out=v;c.o.cause=cause;}
    else if(type===3){drive(c,pin,k);c.o.out=c.i.in;c.o.cause=2;}
    else{const on=c.i.in!==null&&c.i.in!==0;c.plant?.write(pin,on===(k===1)?10:0);c.o.out=c.i.in;c.o.cause=2;}}},
  FlowSensor:{label:'Flow Sensor',name:'Flow Sensor',cat:'PhysicalPoints',icon:'N',physical:true,input:()=>true,noExec:true,help:'The airflow pickup built into the VAV controller: duct pressure difference in inches of water and airflow in CFM.',
   slots:[out('pressure','OutPressure',N,{dec:3}),out('flow','Out Air Flow'),out('cause','Out Cause',E,{opts:[[1,'To be balanced'],[2,'Set point balanced']]}),out('tube','Out Flow Tube Status',E,{opts:[[0,'Flow Tube Normal']]}),par('unit','Air Flow Unit',E,0,{opts:[[0,'CFM'],[1,'CMH'],[2,'L/s']]})],
   exec:c=>{const f=c.plant?.flow();c.o.pressure=f?f.pressure:null;c.o.flow=f?f.cfm*[1,1.699,0.4719][c.p.unit]:null;c.o.cause=1;c.o.tube=0;}},
  // ---- BACnet objects ----
  BacnetNumericInput:objectIn('BacnetNumericInput','Bacnet Numeric Input',N,'Shows a number from the program on BACnet, usually a sensor. Out follows In. While Out Of Service is true, Out uses the written Present Value instead.'),
  BacnetBooleanInput:objectIn('BacnetBooleanInput','Bacnet Boolean Input',B,'Shows an on/off status on BACnet, usually a contact. Out follows In unless the point is Out Of Service.'),
  BacnetNumericOutput:objectOut('BacnetNumericOutput','Bacnet Numeric Output',N,'A commandable analog output. Your logic writes In15, which is priority 15 of 16. An operator override at priority 8 wins until it is released. Link Out to an AO terminal.'),
  BacnetBooleanOutput:objectOut('BacnetBooleanOutput','Bacnet Boolean Output',B,'A commandable on/off output. Your logic writes In15 (priority 15). An override at priority 8 wins until it is released. Link Out to a BO terminal.'),
  BacnetEnumOutput:objectOut('BacnetEnumOutput','Bacnet Enum Output',E,'A commandable output for a numbered state, such as a fan speed. Your logic writes In15 (priority 15). An override at priority 8 wins until it is released.'),
  BacnetNumericValue:objectValue('BacnetNumericValue','Bacnet Numeric Value',N,'N',null,'A number operators can see or change, such as a setpoint. Out follows In when In is linked and not null. Otherwise Out is the Present Value, which starts at Default Value.'),
  BacnetBooleanValue:objectValue('BacnetBooleanValue','Bacnet Boolean Value',B,'B',0,'An on/off value operators can see or change. Out follows In when linked, otherwise the Present Value.'),
  BacnetEnumValue:objectValue('BacnetEnumValue','Bacnet Enum Value',E,'E',1,'A numbered state, such as an occupancy mode. Out follows In when linked, otherwise the Present Value.'),
  // ---- Arithmetic ----
  Add:{label:'Add',name:'Add',cat:'Arithmetic',icon:'+',help:'Adds every input that has a value. With Ignore Inv In false, one null input makes Out null.',
   slots:[out('out','Out'),out('count','No Of Inputs'),...LETTERS.map((l,k)=>k<7?inn('in'+l,'In '+l):hid('in'+l,'In '+l)),par('inHPar','In H Par'),par('ignore','Ignore Inv In',B,1)],
   exec:c=>{const all=LETTERS.map(l=>c.v('in'+l)),ok=all.filter(valid);if(!ok.length||(!c.p.ignore&&ok.length<8)){c.o.out=null;c.o.count=null;c.error(5);return;}c.o.out=ok.reduce((a,b)=>a+b,0);c.o.count=ok.length;}},
  Subtract:{label:'Subtract',name:'Subtract',cat:'Arithmetic',icon:'-',help:'Out = In A minus In B. In B can be linked or typed in In B Par.',
   slots:[out('out','Out'),inn('inA','In A'),hid('inB','In B'),par('inBPar','In B Par'),par('ignore','Ignore Inv In',B,1)],
   exec:c=>{const a=c.i.inA,b=c.v('inB');if((!valid(a)&&!valid(b))||(!c.p.ignore&&(!valid(a)||!valid(b)))){c.o.out=null;c.error(5);return;}c.o.out=(a??0)-(b??0);}},
  Multiply:{label:'Multiply',name:'Multiply',cat:'Arithmetic',icon:'x',help:'Out = In A times In B. In B can be linked or typed in In B Par.',
   slots:[out('out','Out'),inn('inA','In A'),hid('inB','In B'),par('inBPar','In B Par'),par('ignore','Ignore Inv In',B,1)],
   exec:c=>{const a=c.i.inA,b=c.v('inB');if((!valid(a)&&!valid(b))||(!c.p.ignore&&(!valid(a)||!valid(b)))){c.o.out=null;c.error(5);return;}c.o.out=(a??1)*(b??1);}},
  Divide:{label:'Divide',name:'Divide',cat:'Arithmetic',icon:'/',help:'Out = Dividend divided by Divisor, or the remainder when Operation is Modulo. Dividing by zero gives null and error 1.',
   slots:[out('out','Out'),inn('dividend','Dividend'),hid('divisor','Divisor'),par('divisorPar','Divisor Par'),par('operation','Operation',E,0,{opts:[[0,'Divide'],[1,'Modulo']],row:'P: Operation'})],
   exec:c=>{const a=c.i.dividend,b=c.v('divisor');if(!valid(a)||!valid(b)){c.o.out=null;c.error(5);return;}if(b===0){c.o.out=null;c.error(1);return;}c.o.out=c.p.operation?a%b:a/b;}},
  Limit:{label:'Limit',name:'Limit',cat:'Arithmetic',icon:'limit',help:'Keeps In between Limit Low and Limit High. Out Min or Out Max is true while a limit is holding. A limit set to nan is switched off and the other one still works. Nothing is limited when Low is above High.',
   slots:[out('out','Out'),out('outMin','Out Min',B),out('outMax','Out Max',B),inn('enable','Enable',B),inn('in','In'),hid('low','Limit Low'),hid('high','Limit High'),par('lowPar','Limit Low Par'),par('highPar','Limit High Par')],
   exec:c=>{const v=c.i.in,l=c.v('low'),h=c.v('high');c.o.outMin=0;c.o.outMax=0;if(!valid(v)){c.o.out=null;return;}
    if(!enabled(c)||(valid(l)&&valid(h)&&l>h)){c.o.out=v;return;}c.o.outMin=valid(l)&&v<l;c.o.outMax=valid(h)&&v>h;c.o.out=c.o.outMin?l:c.o.outMax?h:v;}},
  LinearGraph:{label:'Linear Graph',name:'LinearGraph',cat:'Arithmetic',icon:'graph',help:'A straight line through two points: X1 gives Y1 and X2 gives Y2. Limited stops at the ends, Unlimited keeps going. Startpoint Zero also keeps going, but below X1 the line runs to 0 at 0.',
   slots:[out('out','Out'),inn('enable','Enable',B),inn('in','In'),hid('x1','X1'),hid('x2','X2'),hid('y1','Y1'),hid('y2','Y2'),par('x1Par','X1 Par'),par('x2Par','X2 Par'),par('y1Par','Y1 Par'),par('y2Par','Y2 Par'),
    par('operation','Operation',E,0,{opts:[[0,'Limited'],[1,'Unlimited'],[2,'Startpoint Zero']],row:'P: Operation'})],
   exec:c=>{const v=c.i.in,[x1,x2,y1,y2]=['x1','x2','y1','y2'].map(c.v);if(!finite(v)||![x1,x2,y1,y2].every(valid)||x1===x2){c.o.out=null;c.error(x1===x2&&valid(x1)?1:5);return;}
    if(!enabled(c)){c.o.out=null;return;}
    let y=y1+(v-x1)*(y2-y1)/(x2-x1);const [xa,ya]=x1<x2?[x1,y1]:[x2,y2];
    if(c.p.operation===0)y=clamp(y,Math.min(y1,y2),Math.max(y1,y2));else if(c.p.operation===2&&v<xa)y=xa?v*ya/xa:0;c.o.out=y;}},
  Reset:{label:'Reset',name:'Reset',cat:'Arithmetic',icon:'reset',help:'Shifts In1 as In2 moves from X1 to X2. At X1 nothing is added, at X2 the full Delta is added. Used for setpoint reset.',
   slots:[out('out','Out'),inn('enable','Enable',B),inn('in1','In1'),inn('in2','In2'),hid('x1','X1'),hid('x2','X2'),hid('delta','Delta'),par('x1Par','X1 Par'),par('x2Par','X2 Par'),par('deltaPar','Delta Par')],
   exec:c=>{const a=c.i.in1,v=c.i.in2,[x1,x2,d]=['x1','x2','delta'].map(c.v);if(!valid(a)){c.o.out=null;c.error(5);return;}
    if(!enabled(c)||!finite(v)||![x1,x2,d].every(valid)||x1===x2){c.o.out=a;return;}c.o.out=a+d*clamp((v-x1)/(x2-x1),0,1);}},
  // ---- Control loops ----
  Pid:{label:'Pid',name:'Pid',cat:'ControlLoop',icon:'loop',help:'A PID loop. Direct raises Out as Controlled Value goes above Setpoint (cooling). Reverse raises it below Setpoint (heating). Proportional Band is the error that gives 100 %. Out can pass 100 % or drop below 0 %; an AO terminal uses only 0 to 100 %.',
   slots:[out('out','Out'),inn('stop','Stop',B),inn('cv','Controlled Value'),inn('sp','Setpoint'),inn('operation','Operation',E,{opts:DIR}),hid('band','Proportional Band'),hid('ti','Integral Time'),hid('td','Derivative Time'),hid('deadband','Deadband'),hid('dbDelay','Deadband Delay'),
    par('operationPar','Operation Par',E,0,{opts:DIR,row:'P: Operation Par'}),par('bandPar','Proportional Band Par',N,0.1),par('tiPar','Integral Time Par',N,0,{...sec,min:0}),par('tdPar','Derivative Time Par',N,0,sec),par('deadbandPar','Deadband Par',N,0,pct),par('dbDelayPar','Deadband Delay Par',N,0,sec),par('bias','Bias',N,0,pct)],
   exec:c=>{const s=c.s,cv=c.i.cv,sp=c.i.sp,op=c.v('operation'),xpSet=c.v('band')??0;if(s.i===undefined)Object.assign(s,{i:0,last:null,wait:0,op,y:c.p.bias||0});
    if(s.op!==op){s.op=op;s.i=0;s.last=null;}
    if(c.b('stop')===true||!finite(cv)||!finite(sp)){c.o.out=0;s.i=0;s.last=null;s.wait=0;s.y=c.p.bias||0;return;}
    const reverse=op===1||(op===2&&xpSet<0),xp=Math.abs(xpSet),ti=c.v('ti')||0,td=c.v('td')||0,db=c.v('deadband')||0,delay=c.v('dbDelay')||0,err=reverse?sp-cv:cv-sp;
    // Inside the deadband Out stays where it is. Each time the Deadband Delay runs out, the loop calculates once.
    if(Math.abs(err)<db){s.wait+=c.dt;if(!(delay>0&&s.wait>=delay)){c.o.out=s.y;s.last=err;return;}}
    s.wait=0;const k=100/(xp||1),p=xp?k*err:0;
    if(ti>0)s.i=clamp(s.i+k/ti*err*c.dt,0,100);
    const d=td>0&&s.last!==null?k*td*(err-s.last)/c.dt:0;s.last=err;
    s.y=clamp((c.p.bias||0)+p+s.i+d,-200,200);c.o.out=s.y;}},
  Aia:{label:'Aia',name:'Aia',cat:'ControlLoop',icon:'loop',help:'Adaptive integral action. Each cycle it nudges Out up or down, faster as the error nears Throttling Range. Good where a PID overshoots because of long delays.',
   slots:[out('out','Out'),inn('stop','Stop',B),inn('cv','Controlled Value'),inn('sp','Setpoint'),hid('range','Throttling Range'),hid('deadband','Deadband'),hid('max','Max Chg Per Sec'),hid('gain','Derivative Gain'),hid('min','Min Chg Per Sec'),inn('operation','Operation',E,{opts:[[0,'Direct'],[1,'Reverse'],[2,'Off']]}),
    par('rangePar','Throttling Range Par',N,0,{min:0}),par('deadbandPar','Deadband Par',N,0),par('maxPar','Max Chg Per Sec Par',N,1.1,{unit:'%/s',min:0.1,max:100}),par('gainPar','Derivative Gain Par',N,0),par('minPar','Min Chg Per Sec Par',N,0.1,{unit:'%/s',min:0,max:100}),par('operationPar','Operation Par',E,0,{opts:[[0,'Direct'],[1,'Reverse'],[2,'Off']]})],
   exec:c=>{const s=c.s,cv=c.i.cv,sp=c.i.sp,op=c.v('operation');if(s.y===undefined)Object.assign(s,{y:0,last:null});
    if(c.b('stop')===true||op===2||!finite(cv)||!finite(sp)){s.y=0;s.last=null;c.o.out=0;return;}
    const err=(op===1?-1:1)*(cv-sp),range=Math.abs(c.v('range')||0),db=Math.abs(c.v('deadband')||0),max=c.v('max')||0,min=c.v('min')||0,abs=Math.abs(err)-db;
    if(abs>0&&range>db){const x=Math.min(1,abs/(range-db));s.y+=Math.sign(err)*((max-min)*x**3+min)*c.dt;}
    if(s.last!==null)s.y+=(c.v('gain')||0)*(err-s.last);s.last=err;s.y=clamp(s.y,0,100);c.o.out=s.y;}},
  Stager:{label:'Stager',name:'Stager',cat:'ControlLoop',icon:'stage',help:'Turns a 0 to 100 % demand into a number of stages. With 3 stages they come on above 0, 33 and 67 %. Hysteresis, minimum times and inter-stage delays stop short cycling.',
   slots:[...stageSlots,par('hyst','Hysteresis',N,0,{min:0,max:100})],
   exec:c=>{if(stagesOff(c))return;const max=clamp(Math.round(c.v('maxStg')||1),1,255),demand=c.v('in')??0;c.o.stage=stages(c,c.b('overrideOff')===true?0:thresholdStages(c,demand,max,c.p.hyst||0),max);}},
  Cycler:{label:'Cycler',name:'Cycler',cat:'ControlLoop',icon:'select',help:'Like Stager, but the last stage cycles on and off to match a demand between stages. CPH is the most cycles per hour, reached halfway between two stages. CPH 0 works exactly like Stager.',
   slots:[...stageSlots.map(s=>s.id==='maxStgPar'?{...s,max:25}:s),par('anticipator','Anticipator Authority',N,100,{min:0,max:200}),par('cph','C P H',N,3,{...whole,min:0,max:60}),par('hyst','Hysteresis',N,0,{min:0,max:100})],
   exec:c=>{if(stagesOff(c)){c.s.t=0;return;}
    const max=clamp(Math.round(c.v('maxStg')||1),1,25),demand=clamp(c.v('in')??0,-100,100),cph=(c.p.cph||0)*(c.p.anticipator??100)/100;
    if(c.b('overrideOff')===true){c.s.t=0;c.s.phase=undefined;c.o.stage=stages(c,0,max);return;}
    if(!(cph>0)){c.o.stage=stages(c,thresholdStages(c,demand,max,c.p.hyst||0),max);return;}
    const load=clamp(demand,0,100)*max/100,base=Math.min(max,Math.floor(load+1e-9)),part=load-base;
    let on=false;c.s.t=(c.s.t||0)+c.dt;
    if(part>0.02&&part<0.98){const onFor=900/(cph*(1-part)),offFor=900/(cph*part);if(c.s.phase===undefined)c.s.phase=true;if(c.s.t>=(c.s.phase?onFor:offFor)){c.s.phase=!c.s.phase;c.s.t=0;}on=c.s.phase;}
    else{on=part>=0.98;c.s.phase=undefined;c.s.t=0;}
    c.o.stage=stages(c,Math.min(max,base+(on?1:0)),max);}},
  FlowControl:{label:'Flow Control',name:'FlowControl',cat:'ControlLoop',icon:'stage',help:'The second half of pressure-independent VAV control. Cmd Flow Percent picks an airflow setpoint between Min and Max, and Damper Pos moves until Sensed Flow matches it. If the flow sensor fails, the damper follows the command directly.',
   slots:[out('eff','Eff Flow Sp'),out('damper','Damper Pos'),inn('cmd','Cmd Flow Percent'),inn('sensed','Sensed Flow'),inn('min','Min Flow Sp'),inn('max','Max Flow Sp'),inn('override','Manual Flow Override'),inn('manual','Manual Flow Value'),inn('area','Duct Area'),
    par('cmdPar','Cmd Flow Percent Par',N,0),par('sensedPar','Sensed Flow Par',N,0),par('minPar','Min Flow Sp Par',N,0),par('maxPar','Max Flow Sp Par',N,0),par('overridePar','Manual Flow Override Par',N,0),par('manualPar','Manual Flow Value Par',N,0),par('areaPar','Duct Area Par',N,0.1),par('units','Units',E,0,{opts:[[0,'CfmFt'],[1,'LsM'],[2,'M3hM']]}),par('motor','Motor Speed',N,90,{unit:'s',min:1,max:255})],
   exec:c=>{const s=c.s,cmd=clamp(finite(c.v('cmd'))?c.v('cmd'):0,0,100),min=c.v('min'),max=c.v('max'),code=c.v('override');
    if(!finite(min)||!finite(max)){c.o.eff=null;c.o.damper=20+0.8*cmd;s.pos=c.o.damper;return;}
    const eff=code===2?c.v('manual')??0:code===6?min:code===7?max:min+(max-min)*cmd/100;c.o.eff=eff;
    const sensed=c.linked('sensed')?c.i.sensed:c.v('sensed');
    if(!finite(sensed)){const r=max?min/max:0;c.o.damper=clamp(100*r+(1-r)*cmd,0,100);s.pos=c.o.damper;return;}
    if(s.pos===undefined)s.pos=0;
    const err=eff-sensed,span=Math.max(max,1);
    if(Math.abs(err)>span*0.01)s.pos+=clamp(err/span*4,-1,1)*100/Math.max(1,c.p.motor||90)*c.dt;
    if(eff<=0)s.pos=Math.max(0,s.pos-100/Math.max(1,c.p.motor||90)*c.dt);
    s.pos=clamp(s.pos,0,100);c.o.damper=s.pos;}},
  // ---- Comparison ----
  Compare:{label:'Compare',name:'Compare',cat:'Comparison',icon:'compare',help:'Compares In A with In B: equal, less than, greater than or between. Hyst On and Hyst Off widen the switching points. A null input gives false.',
   slots:[out('out','Out',B),inn('inA','In A'),hid('inB','In B'),hid('hystOn','Hyst On'),hid('hystOff','Hyst Off'),hid('startUp','Start Up',B),par('inBPar','In B Par',N,0,{nan:true}),par('hystOnPar','Hyst On Par',N,0),par('hystOffPar','Hyst Off Par',N,0),par('startUpPar','Start Up Par',B,0),
    par('operation','Operation',E,0,{opts:[[0,'Equal'],[1,'LessThan'],[2,'GreaterThan'],[3,'Between']],row:'P: Operation'})],
   exec:c=>{const a=c.i.inA,b=c.v('inB'),on=c.v('hystOn')||0,off=c.v('hystOff')||0,op=c.p.operation;
    if(!valid(a)||!valid(b)){c.o.out=op===0&&!valid(a)&&!valid(b);return;}
    if(c.s.r===undefined)c.s.r=c.b('startUp')===true;
    if(op===0)c.s.r=a>=b-on&&a<=b+off;else if(op===3)c.s.r=a>b-on&&a<b+off;
    else if(op===1){if(a<b-on)c.s.r=true;else if(a>=b+off)c.s.r=false;}
    else if(a>b+on)c.s.r=true;else if(a<=b-off)c.s.r=false;
    c.o.out=c.s.r;}},
  EqualNull:{label:'Equal Null',name:'EqualNull',cat:'Comparison',icon:'=',help:'True when In has no value. Handy for spotting a missing sensor or link.',
   slots:[out('out','Out',B),inn('in','In')],exec:c=>{c.o.out=!valid(c.i.in);}},
  GreaterThan:compareTwo('GreaterThan','Greater Than','>',true,'True when In A is above In B. It drops out once In A falls to In B minus Hyst.'),
  LessThan:compareTwo('LessThan','Less Than','<',false,'True when In A is below In B. It drops out once In A rises to In B plus Hyst.'),
  // ---- Select and switch ----
  BinarySelect:{label:'Binary Select',name:'BinarySelect',cat:'Select_Switch',icon:'select',help:'Chooses between two values. Select false or null gives In A1, true gives In A2.',
   slots:[out('out','Out'),inn('select','Select',B),hid('inA1','In A1'),hid('inA2','In A2'),par('inA1Par','In A1 Par'),par('inA2Par','In A2 Par')],
   exec:c=>{c.o.out=c.v(c.b('select')===true?'inA2':'inA1');}},
  MaxSelectMulti:pick('MaxSelectMulti','Max Select Multi',1,'Out1 is the highest of A1 to D1. Out2 is the matching A2 to D2 value.'),
  MinSelectMulti:pick('MinSelectMulti','Min Select Multi',-1,'Out1 is the lowest of A1 to D1. Out2 is the matching A2 to D2 value.'),
  NumericSelect:{label:'Numeric Select',name:'NumericSelect',cat:'Select_Switch',icon:'select',help:'Select 1 to 6 picks In1 to In6. Any other number gives Default. Offset shifts the numbering so blocks can be chained.',
   slots:[out('out','Out'),inn('select','Select'),hid('default','Default'),...[1,2,3,4,5,6].map(k=>hid('in'+k,'In'+k)),par('offset','Offset',N,0),par('defaultPar','Default Par'),...[1,2,3,4,5,6].map(k=>par('in'+k+'Par','In'+k+' Par'))],
   exec:c=>{const n=valid(c.i.select)?c.i.select-c.p.offset:0;c.o.out=c.v(n>=1&&n<=6?'in'+Math.round(n):'default');}},
  NumericSwitch:{label:'Numeric Switch',name:'NumericSwitch',cat:'Select_Switch',icon:'select',help:'Turns a number into separate on/off outputs. Switch 1 makes Out1 true, 2 makes Out2 true, up to 8. Offset is added to Switch: with Offset 1, Switch 5 makes Out6 true.',
   slots:[...[1,2,3,4,5,6,7,8].map(k=>out('out'+k,'Out'+k,B)),inn('switch','Switch'),par('offset','Offset',N,0,whole)],
   exec:c=>{const n=valid(c.i.switch)?c.i.switch+c.p.offset:0;for(let k=1;k<=8;k++)c.o['out'+k]=n===k;}},
  // ---- Logic ----
  And:gate('And','&','True only when every linked input is true. Unlinked inputs are ignored. Any input or the output can be negated.',v=>v.every(Boolean)),
  Or:gate('Or','or','True when at least one linked input is true. Any input or the output can be negated.',v=>v.some(Boolean)),
  Xor:gate('Xor','xor','True when exactly one linked input is true.',v=>v.filter(Boolean).length===1),
  Not:{label:'Not',name:'Not',cat:'Logic',icon:'!',help:'Turns true into false and false into true.',slots:[out('out','Out',B),inn('in','In',B)],exec:c=>{c.o.out=valid(c.i.in)?c.i.in===0:null;}},
  RsFlipFlop:flip('RsFlipFlop','Rs Flip Flop',false,'A latch. Set turns Out on, Reset turns it off. Reset wins if both are true.'),
  SrFlipFlop:flip('SrFlipFlop','Sr Flip Flop',true,'A latch. Set turns Out on, Reset turns it off. Set wins if both are true.'),
  // ---- Timers ----
  OneShot:{label:'One Shot',name:'OneShot',cat:'Timer',icon:'timer',help:'When In goes from false to true, Out stays true for Duration, then drops out. A new edge during that time is ignored.',
   slots:[out('out','Out',B),out('running','Running Time',N,{unit:'s'}),inn('enable','Enable',B),inn('in','In',B),hid('duration','Duration',N,{unit:'s'}),par('durationPar','Duration Par',N,0,sec)],
   exec:c=>{const s=c.s,v=c.b('in'),d=c.v('duration')||0;if(!enabled(c)||v===null){s.t=null;s.last=v;c.o.out=0;c.o.running=0;return;}
    const busy=valid(s.t)&&s.t<d;if(v&&s.last===false&&!busy){s.t=0;s.fell=false;}else if(valid(s.t))s.t=Math.min(d,s.t+c.dt);s.last=v;if(!v)s.fell=true;
    // Running Time keeps the full Duration until In goes back to false. If In was false during the pulse, it ends with Out.
    const on=valid(s.t)&&s.t<d;if(!on&&s.fell)s.t=null;c.o.out=on;c.o.running=s.t||0;}},
  RateLimit:{label:'Rate Limit',name:'RateLimit',cat:'Timer',icon:'timer',help:'Out follows In no faster than Up Rate and Down Rate per second. A rate of 0 follows at once. When Duration runs out, Out jumps to In.',
   slots:[out('out','Out'),out('running','Running Time',N,{unit:'s'}),inn('enableBypass','Enable Bypass',B),inn('in','In'),hid('duration','Duration',N,{unit:'s'}),hid('bypass','Bypass Value'),hid('up','Up Rate'),hid('down','Down Rate'),par('durationPar','Duration Par',N,0,sec),par('bypassPar','Bypass Value Par'),par('upPar','Up Rate Par',N,0,{unit:'/s'}),par('downPar','Down Rate Par',N,0,{unit:'/s'})],
   exec:c=>{const s=c.s,v=c.i.in,d=c.v('duration')||0,up=Math.abs(c.v('up')||0),down=Math.abs(c.v('down')||0),fresh=v!==s.in;s.in=v;
    if(c.b('enableBypass')===true){const by=c.v('bypass');s.y=valid(by)?by:v;c.o.out=s.y;c.o.running=s.t||0;return;}
    if(!finite(v)||!finite(s.y??null)){s.y=v;s.t=0;c.o.out=v;c.o.running=0;return;}
    if(fresh)s.t=0;
    if(v!==s.y){s.t+=c.dt;const gap=v-s.y,rate=gap>0?up:down;s.y=!rate||Math.abs(gap)<=rate*c.dt||(d>0&&s.t>=d)?v:s.y+Math.sign(gap)*rate*c.dt;}
    c.o.out=s.y;c.o.running=s.t;}},
  TimeDelay:{label:'Time Delay',name:'TimeDelay',cat:'Timer',icon:'timer',help:'Delays a change. OnDelay waits Preset Time before going true, OffDelay before going false, OnOffDelay does both.',
   slots:[out('out','Out',B),out('running','Running Time',N,{unit:'s'}),inn('enable','Enable',B),inn('in','In',B),hid('preset','Preset Time',N,{unit:'s'}),par('operation','Operation',E,1,{opts:[[0,'Off'],[1,'OnDelay'],[2,'OffDelay'],[3,'OnOffDelay'],[4,'Pass']],row:'P: Operation'}),par('presetPar','Preset Time Par',N,null,sec)],
   exec:c=>{const s=c.s,v=c.b('in'),op=c.p.operation,t=c.v('preset')||0;c.o.running=0;
    if(v===null){c.o.out=0;s.t=0;s.q=undefined;return;}
    if(!enabled(c)||op===4){s.q=v;s.t=0;c.o.out=v;return;}
    if(op===0){s.q=false;s.t=0;c.o.out=0;return;}
    if(s.q===undefined)s.q=op===2?v:false;
    const wait=v?op===1||op===3:op===2||op===3;
    if(v===s.q)s.t=0;else if(!wait||t<=0){s.q=v;s.t=0;}else{s.t=(s.t||0)+c.dt;if(s.t>=t){s.q=v;s.t=0;}}
    c.o.out=s.q;c.o.running=s.t||0;}},
  // ---- Util ----
  Const1Numeric:{label:'Const1 Numeric',name:'Const1Numeric',cat:'Util',icon:'N',help:'A fixed number set in Value. It can only be changed in the program, not over BACnet.',slots:[out('out','Out'),par('value','Value',N,0)],exec:c=>{c.o.out=c.p.value;}},
  Const1Boolean:{label:'Const1 Boolean',name:'Const1Boolean',cat:'Util',icon:'B',help:'A fixed true or false set in Value.',slots:[out('out','Out',B),par('value','Value',B,0)],exec:c=>{c.o.out=c.p.value;}},
  PassThru:{label:'Pass Thru',name:'PassThru',cat:'Util',icon:'pass',help:'Passes In to Out unchanged. Use it to tidy a sheet or to give a signal a clear name.',slots:[inn('in','In'),out('out','Out')],exec:c=>{c.o.out=c.i.in;}},
  Error:{label:'Error',name:'Error',cat:'Util',icon:'err',help:'Shows the last error on its own wire sheet and the Execution number of the block that caused it. 1 is divide by zero, 5 is no valid inputs. Let it run last on the sheet.',slots:[out('code','Out Error Code'),out('fb','Out Fb Execution')],exec:c=>{c.o.code=c.lastError.code;c.o.fb=c.lastError.exec;}},
  IrmFolder:{label:'Irm Folder',name:'IrmFolder',cat:'',icon:'folder',folder:true,help:'A folder with its own wire sheet. Double-click it to open it. Its contents run at the folder’s place in the execution order. Use Composite to show slots of the blocks inside on the folder itself.',slots:[]},
  IrmSubFolder:{label:'Irm Sub Folder',name:'IrmSubFolder',cat:'',icon:'folder',folder:true,sub:true,help:'A folder for inside an IrmFolder. It works the same way, but it doesn’t count toward the number of folders the controller allows.',slots:[]},
  IrmWsTextBlock:{label:'Irm Ws Text Block',name:'IrmWsTextBlock',cat:'',icon:'text',any:true,noExec:true,textBlock:true,help:'A note on the wire sheet. It doesn’t run.',slots:[par('text','Text','s','Text')]}
 };

 // The honIrmControl palette in its own order. Folders and blocks that aren't simulated yet are listed and say so.
 const folders={PhysicalPoints:['BoTerminal','BiTerminal','CoTerminal','UiTerminal','AoTerminal','UioTerminal','ServicePinTerminal','FlowSensor','ActuatorPositionFeedback'],
  BacnetObjects:['BacnetNumericInput','BacnetBooleanInput','BacnetNumericOutput','BacnetBooleanOutput','BacnetEnumOutput','BacnetNumericValue','BacnetBooleanValue','BacnetEnumValue','RefIn','RefOut'],
  Arithmetic:['Add','Aggregation','Divide','Psychrometric','Exponential','Limit','LinearGraph','MathOperation','Multiply','Negative','Reset','Subtract','DigitalFilter','FlowVelocity','Encode'],
  BitFunctions:['BitAnd','BitOr','NumericToBit'],ControlLoop:['Aia','PidA','Pid','Stager','StageDriver','FlowControl','Cycler'],Conversion:['BinaryToNumeric'],
  Comparison:['Compare','EqualNull','GreaterThan','GreaterThanEqual','LessThan','LessThanEqual'],
  Select_Switch:['BinarySelect','BinarySelectPrio','BinarySelectMulti','BinarySelectMultiPrio','ChangeSelect','MaxSelectMulti','MinSelectMulti','NumericSelect','ValidSelectPrio','ValidSelectMultiPrio','NumericSwitch'],
  Logic:['And','Or','Xor','Not','RsFlipFlop','SrFlipFlop','Trigger'],Timer:['OneShot','RateLimit','TimeRamp','TimeDelay','MultifunctionTimer','RunTimeAccumulate'],
  Date_Time:['EnumSchedule','Calendar','CurrentDateTime','DateAndTimeOperation'],
  Util:['Error','PassThru','PrevValue','Const1Numeric','Const2Numeric','Const5Numeric','Const1Boolean','Const2Boolean','Const5Boolean','SavePermanent','EvaluateBacnetStatusFlags','TextA','SystemA'],
  Outputs:['Floating','Pwm','Stg123Outp'],Light:['LightA'],Sunblind:['BlindA'],Wallmodule:['WmConfigHvacA'],Modbus:['ModbusDevice'],DataFunction:['Alarm','Counter'],
  ZoneArbitration:['GeneralSetpointCalculator','OccupancyArbitrator','SetTemperatureMode','TemperatureSetpointCalculator'],
  Sylk:['ControllerValue','OccupancyStatus','SystemStatus','TimeOfDay','SylkActuatorInput','CO2','HUMIDITY','OccupancyOverrideCommand','ROOMTEMP','SensorOffset','ValueFromWallModule','SylkActuatorOutput','BypassTime','FanCommand','NetworkSetpoint','SystemCommand','TimeField']};
 // Names the palette shows for the terminals; every other entry shows its type.
 const paletteLabels={BoTerminal:'BO Terminal',BiTerminal:'BI Terminal',CoTerminal:'CO Terminal',UiTerminal:'UI Terminal',AoTerminal:'AO Terminal',UioTerminal:'UIO Terminal',ServicePinTerminal:'Service Pin Terminal',FlowSensor:'Flow Sensor'};
 const palette=[['IrmBacnetDevice',null],['BacnetDeviceFolder',null],['IrmProgram',null],['IrmFolder',null],['IrmSubFolder',null],['IrmWsTextBlock',null],...Object.entries(folders)];

 // An IrmSubFolder can't be added straight to Periodic program or Event program, only inside an IrmFolder.
 const place=(program,type,sheet)=>program.rules===2&&blocks[type].most&&program.blocks.filter(b=>b.type===type).length>=blocks[type].most?'A controller runs at most '+blocks[type].most+' '+blocks[type].label+' blocks.':type==='IrmSubFolder'&&(sheet==='periodic'||sheet==='event')?'An IrmSubFolder only goes inside an IrmFolder. Open a folder and drop it there.':'';

 // Terminals need a pin, and a pin can serve one terminal.
 function faults(program){
  const map=new Map(),pins=new Map();
  for(const b of program.blocks){
   const def=blocks[b.type];if(!PINS[b.type])continue;
   const pin=pinName(b.type,b.params.pin||0),model=IrmModels.of(program.model);
   if(!pin){map.set(b.id,'Pin is not assigned');continue;}
   if(!model.has(pin)){map.set(b.id,model.label+' has no '+pin+'. Check Device Model Name in Control Manager');continue;}
   pins.set(pin,[...(pins.get(pin)||[]),b]);
  }
  // Floating drives its two relays itself, so they count as used pins too.
  for(const b of program.blocks)for(const pin of blocks[b.type].relays?.(b.params)||[]){if(!IrmModels.of(program.model).has(pin))map.set(b.id,'This controller has no '+pin);pins.set(pin,[...(pins.get(pin)||[]),b]);}
  for(const [pin,list]of pins)if(list.length>1)for(const b of list)map.set(b.id,'Pin '+pin+' is used more than once');
  return map;
 }

 const sheets=[{id:'periodic',label:'Periodic program',note:'Runs every 500 ms'},{id:'event',label:'Event program',note:'Runs every second and when a binary input changes'},{id:'io',label:'On board IO',note:'The terminals of the controller'},{id:'alarms',label:'Alarms',note:'The notification classes of the controller',locked:'Nothing can be added to Alarms. Its notification classes are on its AX Property Sheet.'}];
 function schedule(controller,dt){
  const input=cell=>!!cell.def.input?.(controller.params(cell));
  controller.runSheet('io',dt,input);
  // The Event program runs each second, or at once when one of its binary inputs changes.
  controller.eventTime=(controller.eventTime||0)+dt;
  const inside=controller.roots.event||[],contactOf=cell=>{const k=controller.params(cell);return cell.block.type==='BiTerminal'?!counts(k.characteristic):cell.block.type==='UiTerminal'?k.characteristic===100||k.characteristic===101:cell.block.type==='UioTerminal'&&k.typePar===0&&!counts(k.charPar);};
  const changed=inside.some(cell=>cell.def.slots.some(s=>{if(s.k!=='in'||!cell.src[s.id])return false;const [id,slot]=cell.src[s.id],from=controller.cells.get(id);return !!from&&!inside.includes(from)&&(s.t===B||contactOf(from))&&(controller.output(id,slot)??null)!==(cell.i[s.id]??null);}));
  if(controller.eventTime>=1||changed){const passed=controller.eventTime;controller.eventTime=0;controller.eventRuns=(controller.eventRuns||0)+1;controller.runSheet('event',passed);}
  controller.runSheet('periodic',dt);
  controller.runSheet('io',dt,cell=>!input(cell));
 }
 return {id:'honeywell-irm',blocks,palette,paletteLabels,clock:Date.UTC(2026,0,5,7,0),kit:{N,B,E,out,inn,hid,par,quiet,sec,pct,whole,valid,finite,clamp,enabled,LETTERS,pinOpts,pinName},sheets,models:IrmModels.list,ioSheet:'io',folderName:20,maxNesting:5,maxBlocks:6000,maxLinks:9000,single:true,cycle:0.5,schedule,faults,place,PINS,pinName,curves:CURVES,oldFile:IrmModels.oldFile,
  messages:{physical:'Physical points go on the On board IO sheet. Open On board IO in the Nav tree and drop it there.',logicOnIo:'Only PhysicalPoints go on On board IO. Open Periodic program or Event program for this block.',nesting:'IRM allows five levels of folders. This would be the sixth.',badFile:'That file isn’t a program saved from this simulator.'}};
})();
