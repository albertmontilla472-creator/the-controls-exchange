// The microblocks of the Snap simulator: palette families, nibs, settings, what can be set by hand while simulating, and what each one calculates.
// Sources: Carrier's public Snap 9.0 and i-Vu 10 guides, and Automated Logic's free EIKON 3.02 manuals for what those don't describe.
const SNAP=(()=>{
 const N=(id,label,def,o={})=>({id,label,t:'n',def,...o}),B=(id,label,def=false,o={})=>({id,label,t:'b',def,...o}),E=(id,label,opts,def=opts[0][0],o={})=>({id,label,t:'e',opts,def,...o}),MS=(id,label,def,o={})=>({id,label,t:'ms',def,lo:0,hi:359999,...o}),HM=(id,label,def,o={})=>({id,label,t:'hm',def,lo:0,hi:1439,whole:true,...o}),S=(id,label,def='',o={})=>({id,label,t:'s',def,...o});
 const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v)),cut=(v,res)=>res>0?Math.trunc(Number((v/res).toPrecision(12)))*res:v,T={},families=[];
 const UNITS=[['','no units'],['°F','°F'],['°C','°C'],['%','%'],['%rh','%rh'],['in/wc','in/wc'],['psi','psi'],['cfm','cfm'],['gpm','gpm'],['ppm','ppm'],['kW','kW'],['A','A'],['V','V'],['min','minutes'],['hr','hours'],['BTU/lb','BTU/lb'],['rpm','rpm'],['Hz','Hz']],STATES=[['onoff','On / Off'],['yesno','Yes / No'],['occ','Occupied / Unoccupied'],['open','Open / Closed'],['alarm','Alarm / Normal'],['run','Running / Stopped']];
 const TREND=[B('trOn','Enable trend log',false,{tab:'Trends'}),MS('trEvery','Sample every',300,{tab:'Trends',lo:1,when:p=>p.trOn}),N('trSize','Number of samples',120,{tab:'Trends',lo:10,hi:288,whole:true,when:p=>p.trOn}),B('trStop','Stop when full',false,{tab:'Trends',when:p=>p.trOn})];
 const ALTEXT=[MS('alDelay','Delay',0,{tab:'Alarms',when:p=>p.alOn}),B('alCrit','Critical',false,{tab:'Alarms',when:p=>p.alOn}),S('alText','Alarm text','',{tab:'Alarms',max:80,when:p=>p.alOn}),S('alBack','Return text','',{tab:'Alarms',max:80,when:p=>p.alOn})];
 const ALHI=[B('alOn','Enable alarm',false,{tab:'Alarms'}),B('alLoOn','Use low limit',true,{tab:'Alarms',when:p=>p.alOn}),N('alLo','Low limit',50,{tab:'Alarms',when:p=>p.alOn&&p.alLoOn}),B('alHiOn','Use high limit',true,{tab:'Alarms',when:p=>p.alOn}),N('alHi','High limit',90,{tab:'Alarms',when:p=>p.alOn&&p.alHiOn}),N('alDead','Deadband',1,{tab:'Alarms',lo:0,when:p=>p.alOn}),...ALTEXT];
 const ALBI=[B('alOn','Enable alarm',false,{tab:'Alarms'}),E('alWhen','Alarm when the value is',[[1,'On'],[0,'Off']],1,{tab:'Alarms',when:p=>p.alOn}),...ALTEXT];
 const lockA=[B('lock','Lock value',false),N('lockv','Locked at',0,{when:p=>p.lock})],lockB=[B('lock','Lock value',false),E('lockv','Locked at',[[1,'On'],[0,'Off']],1,{when:p=>p.lock})];
 const SHOW=[B('show','Present on the Properties page',true),B('edit','Editable there',true)],SEEN=[B('show','Present on the Properties page',true)],units=(def='')=>E('unit','Units',UNITS,def),states=E('text','State text',STATES,'onoff');
 const HW=(num,o)=>[N('exp','Expander',0,{lo:0,hi:9,whole:true,group:'Hardware Configuration'}),N('num',num,0,{lo:0,hi:255,whole:true,group:'Hardware Configuration',...o})];
 const AITYPES=[['v10','0-10 Volt'],['v5','0-5 Volt'],['ma','0-20 mA'],['ma4','4-20 mA'],['therm','Thermistor 10k'],['rtd','RTD 1000 Ohm'],['rs','RS sensor']],AOTYPES=[['v10','0-10 Volt'],['v2','2-10 Volt'],['v5','0-5 Volt'],['ma4','4-20 mA'],['ma','0-20 mA']],SPAN={v10:[0,10,'V'],v2:[2,10,'V'],v5:[0,5,'V'],ma:[0,20,'mA'],ma4:[4,20,'mA']};
 const signal=(v,p)=>{const s=SPAN[p.io];if(!s||p.max===p.min)return '';const f=clamp((v-p.min)/(p.max-p.min),0,1);return (s[0]+f*(s[1]-s[0])).toFixed(1)+' '+s[2];};

 // What several points share: the log of a trended value and the alarm of a point.
 function log(c,v,on=c.p.trOn,every=c.p.trEvery,size=c.p.trSize,stop=c.p.trStop,cov=0){
  const s=c.s;if(!on){s.log=null;return;}s.log??=[];const wait=c.timer('tr',true),last=s.log.at(-1);
  if(!last||(cov?Math.abs(v-last[1])>=cov:wait>=every-1e-6)){if(stop&&s.log.length>=size)return;s.log.push([c.clock,v]);while(s.log.length>size)s.log.shift();s.tr=0;}
 }
 function alarm(c,bad,state='Off normal',v){
  const p=c.p,s=c.s,wait=c.timer('al',bad&&p.alOn!==false);const text=(t,d)=>(t||d).replace(/\$present_value\$/g,v===undefined?(bad?'On':'Off'):Number(v).toFixed(1));
  if(wait>=(p.alDelay||0)&&wait>=0){if(s.state!==state){s.state=state;c.alarm(state,text(p.alText,c.item.name+(v===undefined?' is in alarm.':' is '+Number(v).toFixed(1)+'.')));}}
  else if(s.state&&s.state!=='Normal'&&!bad){s.state='Normal';c.alarm('Normal',text(p.alBack,c.item.name+' is back to normal.'));}s.state??='Normal';
 }
 function limits(c,v){const p=c.p,s=c.s;if(!p.alOn){delete s.lim;return;}const hi=p.alHiOn&&(v>p.alHi||(s.lim==='High limit'&&v>p.alHi-p.alDead)),lo=p.alLoOn&&(v<p.alLo||(s.lim==='Low limit'&&v<p.alLo+p.alDead));s.lim=hi?'High limit':lo?'Low limit':'';alarm(c,hi||lo,s.lim,v);}
 const add=(fam,list)=>{families.push([fam,Object.keys(list)]);for(const [k,d]of Object.entries(list))T[k]={fam,...d};};

 // ---- I/O points ----
 const temp=p=>/^(therm|rtd|rs)$/.test(p.io),aiRange=p=>temp(p)?p.unit==='°C'?[-20,60]:[0,120]:[Math.min(p.min,p.max),Math.max(p.min,p.max)];
 add('I/O Points',{
  ai:{name:'Analog Input',tag:'AI',look:'point',io:'ai',page:'v',outs:[['out','a','']],par:[units('°F'),...HW('Input Number'),E('io','I/O Type',AITYPES,'therm',{group:'Hardware Configuration'}),N('min','Minimum Present Value',0,{group:'Hardware Configuration',when:p=>!temp(p)}),N('max','Maximum Present Value',100,{group:'Hardware Configuration',when:p=>!temp(p)}),N('res','Resolution',0.1,{lo:0,group:'Hardware Configuration'}),N('off','Offset',0,{group:'Hardware Configuration'}),...lockA,...SEEN,...ALHI,...TREND],
   sim:p=>[N('v','Sensor reads',temp(p)?p.unit==='°C'?21:70:0,{range:aiRange(p),unit:p.unit})],signal:(v,p)=>signal(v,p),
   run(c){const p=c.p,v=p.lock?p.lockv:Number(cut(c.sim.v+p.off,p.res).toFixed(6));c.o.out=v;limits(c,v);log(c,v);}},
  bi:{name:'Binary Input',tag:'BI',look:'point',io:'bi',page:'v',outs:[['out','b','']],par:[states,...HW('Input Number'),E('pol','Polarity',[[0,'Normal'],[1,'Reversed']],0,{group:'Hardware Configuration'}),...lockB,...SEEN,...ALBI,...TREND],
   sim:()=>[E('v','Contact',[[0,'Open'],[1,'Closed']],0)],run(c){const p=c.p,v=p.lock?p.lockv:+((c.sim.v?1:0)!==p.pol);c.o.out=v;if(p.alOn)alarm(c,v===p.alWhen);log(c,v,p.trOn,0,p.trSize,p.trStop,1);}},
  tlo:{name:'Timed Local Override',tag:'TLO',look:'point',io:'bi',page:'v',outs:[['out','a','min']],par:[...HW('Input Number'),E('mode','Push button type',[['pulse','Pulse: every press adds time'],['fixed','Fixed: every press starts the full time']],'pulse'),MS('each','Each press adds',1800,{when:p=>p.mode==='pulse'}),MS('most','Maximum',5400),MS('hold','Hold to cancel for',1,{when:p=>p.mode==='pulse'})],
   sim:()=>[],cmds:[['press','Press the button'],['cancel','Hold to cancel']],run(c){const p=c.p,s=c.s;s.left=Math.max(0,(s.left||0)-(c.first?0:c.dt));for(const m of c.cmd)s.left=m==='cancel'?0:p.mode==='fixed'?p.most:Math.min(p.most,s.left+p.each);c.o.out=s.left/60;}},
  pulse:{name:'Pulse to Analog Input',tag:'PTA',look:'point',io:'bi',page:'v',outs:[['out','a','']],par:[units('kW'),...HW('Input Number'),N('gain','Gain',1),N('win','Window in minutes',30,{lo:1,hi:120,whole:true})],
   sim:()=>[N('v','Pulses per minute',4,{lo:0,hi:240,range:[0,60]})],run(c){const p=c.p,s=c.s;s.n=(s.n||0)+(c.first?0:c.sim.v*c.dt/60);s.q??=[];const t=c.timer('min',true);if(t>=60-1e-6||c.dt>=60){s.q.push(s.n);s.n=0;s.min=0;while(s.q.length>p.win)s.q.shift();}c.o.out=s.q.reduce((a,b)=>a+b,0)/p.win*p.gain;}},
  ao:{name:'Analog Output',tag:'AO',look:'point',io:'ao',page:'v',ins:[['in','a','']],par:[units('%'),...HW('Output Number'),E('io','I/O Type',AOTYPES,'v10',{group:'Hardware Configuration'}),N('min','Minimum Present Value',0,{group:'Hardware Configuration'}),N('max','Maximum Present Value',100,{group:'Hardware Configuration'}),N('res','Resolution',0.1,{lo:0,group:'Hardware Configuration'}),N('off','Offset',0,{group:'Hardware Configuration'}),...lockA,...SEEN,...ALHI,...TREND],
   signal:(v,p)=>signal(v,p),run(c){const p=c.p,v=p.lock?p.lockv:Number((cut(c.i.in,p.res)+p.off).toFixed(6));c.o.pv=v;limits(c,v);log(c,v);}},
  bo:{name:'Binary Output',tag:'BO',look:'point',io:'bo',page:'v',ins:[['in','b','']],par:[states,...HW('Output Number'),E('pol','Polarity',[[0,'Normal'],[1,'Reversed']],0,{group:'Hardware Configuration'}),...lockB,...SEEN,...ALBI,...TREND],
   signal:(v,p)=>(v?1:0)!==p.pol?'relay energized':'relay off',run(c){const p=c.p,v=p.lock?p.lockv:c.i.in?1:0;c.o.pv=v;if(p.alOn)alarm(c,v===p.alWhen);log(c,v,p.trOn,0,p.trSize,p.trStop,1);}},
  motor:{name:'Floating Motor',tag:'BFM',look:'point',io:'bo',page:'v',ins:[['in','a','']],par:[N('exp','Expander',0,{lo:0,hi:9,whole:true,group:'Hardware Configuration'}),N('num','Open output number',0,{lo:0,hi:255,whole:true,group:'Hardware Configuration'}),N('num2','Close output number',0,{lo:0,hi:255,whole:true,group:'Hardware Configuration'}),MS('travel','Full travel time',150),MS('pulse','Minimum pulse width',0),B('keep','Maintain contact closure at 0/100 %',false),...SEEN],
   signal:(v,p,s)=>s.dir>0?'opening':s.dir<0?'closing':'stopped',
   run(c){const p=c.p,s=c.s,to=clamp(c.i.in,0,100),T=p.travel;if(!T){c.warn('Set the full travel time.');c.o.pv=0;s.dir=0;return;}
    if(c.first){s.pos=0;s.left=T;s.dir=-1;s.boot=true;s.at=0;}
    if(!s.boot&&s.to!==to){const need=Math.abs(to-s.pos)/100*T;if(to===0||to===100){s.left=need+T;s.dir=to?1:-1;}else if(need>=1&&need>=p.pulse){s.left=need;s.dir=to>s.pos?1:-1;}else s.left=s.left||0;if(s.left)s.to=to;}
    let dt=c.first?0:c.dt;const go=Math.min(dt,s.left);s.pos=clamp(s.pos+s.dir*go/T*100,0,100);s.left-=go;if(s.left<=1e-9){s.left=0;if(s.boot){s.boot=false;s.to=0;}if(!(p.keep&&(s.pos===0||s.pos===100)&&(to===s.pos)))s.dir=0;}c.o.pv=s.pos;}},
  pwm:{name:'Pulse Width Output',tag:'PWM',look:'point',io:'bo',page:'v',ins:[['in','a','']],par:[...HW('Output Number'),MS('m0','Pulse at 0 %',0),MS('m1','Added at 100 %',40),MS('rmin','Minimum refresh',60),MS('rmax','Maximum refresh',600),...SEEN],
   signal:(v,p,s)=>s.left>0?'pulse on':'pulse off',run(c){const p=c.p,s=c.s,v=clamp(c.i.in,0,100),dt=c.first?0:c.dt;s.left=Math.max(0,(s.left||0)-dt);s.since=(s.since??1e9)+dt;if(c.first||(v!==s.v&&s.since>=p.rmin)||(p.rmax&&s.since>=p.rmax)){s.len=p.m0+p.m1*v/100;s.left=s.len;s.since=0;s.v=v;}c.o.pv=v;c.o.len=s.len;}},
  rs:{name:'RS Zone Sensor',tag:'RS',look:'point',page:'v',ins:[['occ','b','occ']],outs:[['zt','a','zone'],['adj','a','adj'],['ovr','a','ovr']],par:[units('°F'),N('lim','Maximum setpoint adjustment',5,{lo:0,hi:15}),B('reset','Reset adjustment when unoccupied',false),MS('each','Each press adds',1800),MS('most','Maximum override',14400),MS('hold','Hold to cancel for',3,{hi:60}),...lockA,...SEEN],
   sim:p=>[N('v','Zone temperature',p.unit==='°C'?22:72,{range:p.unit==='°C'?[10,35]:[50,95],unit:p.unit}),N('adj','Slider on the sensor',0,{range:[-p.lim,p.lim]})],cmds:[['press','Press the override button'],['cancel','Hold to cancel']],
   run(c){const p=c.p,s=c.s;s.left=Math.max(0,(s.left||0)-(c.first?0:c.dt));for(const m of c.cmd)s.left=m==='cancel'?0:Math.min(p.most,s.left+p.each);c.o.zt=p.lock?p.lockv:c.sim.v;c.o.adj=p.reset&&!c.i.occ?0:clamp(c.sim.adj,-p.lim,p.lim);c.o.ovr=s.left/60;}},
 });
 // ---- Network points ----
 const ADDR=/^(bacnet:\/\/[^/\s@]+\/[^/\s@]+(\/[^/\s@]+)?(@([1-9]|1[0-6]))?|ccn:\/\/[^/\s]+\/[^/\s]+\/\S+)$/i,NET=[S('addr','Address','',{max:120,wide:true}),B('com','Com Enabled',true)];
 const comm=c=>{const p=c.p;if(!p.com)return 1;if(p.addr&&!ADDR.test(p.addr))return 3;return c.setup.comm?0:-1;};
 // An input keeps the last value until the loss is noticed: at the next poll, or up to 10 minutes later with COV (refresh time above 30 seconds).
 const netIn=(c,v)=>{const p=c.p,s=c.s,e=comm(c),bad=e||!c.sim.ok,poll=p.rate<=30,lost=c.timer('lost',!!bad);s.err=e>0?e:0;if(!bad){const due=c.timer('due',true);if(s.v===undefined||!poll||s.gone||due>=p.rate-1e-6){s.v=v;s.due=0;}s.gone=false;}else if(e>0||s.v===undefined||lost>=(poll?Math.max(1,p.rate):600)-1e-6){s.gone=true;}
  s.note=s.err?'Error '+s.err+(s.err===1?': Com Enabled is off':': check the address'):s.gone?'No communication, default value':bad?'Not answering, loss not noticed yet':'';return p.lock?p.lockv:s.gone?p.def:s.v;};
 const netOut=(c,v,on=true)=>{const p=c.p,s=c.s,e=comm(c);s.err=e>0?e:0;const val=p.lock?p.lockv:v,due=c.timer('due',true),pr=/@(\d+)$/.exec(p.addr)?.[1]||16;if(on&&!e&&(s.sent===undefined||s.sent===null||(p.cov&&Math.abs(val-s.sent)>=(p.step??0.5))||due>=p.rate-1e-6)){if(s.sent!==val)s.times=(s.times||0)+1;s.sent=val;s.due=0;}s.note=s.err?'Error '+s.err+(s.err===1?': Com Enabled is off':': check the address'):e?'No communication, nothing is written':!on?'Enable is off, nothing is written':'Written at priority '+pr;c.o.pv=val;};
 const RATE=MS('rate','Refresh Time',30,{lo:1}),OKS=E('ok','The other device',[[1,'Answers'],[0,'Does not answer']],1);
 add('Net I/O',{
  ani:{name:'Analog Network Input',tag:'ANI',look:'net',page:'v',outs:[['out','a','']],par:[units('°F'),...NET,N('def','Default Value',0),RATE,...lockA,...SEEN,...ALHI,...TREND],sim:p=>[N('v','Value in the other device',p.unit==='°F'?60:p.unit==='°C'?16:0,{range:/°/.test(p.unit)?p.unit==='°C'?[-30,50]:[-20,120]:[0,100],unit:p.unit}),OKS],run(c){c.o.out=netIn(c,c.sim.v);limits(c,c.o.out);log(c,c.o.out);}},
  bni:{name:'Binary Network Input',tag:'BNI',look:'net',page:'v',outs:[['out','b','']],par:[states,...NET,E('def','Default Value',[[0,'Off'],[1,'On']],0),RATE,...lockB,...SEEN,...ALBI,...TREND],sim:()=>[E('v','Value in the other device',[[0,'Off'],[1,'On']],0),OKS],run(c){c.o.out=netIn(c,c.sim.v);if(c.p.alOn)alarm(c,c.o.out===c.p.alWhen);log(c,c.o.out,c.p.trOn,0,c.p.trSize,c.p.trStop,1);}},
  ano:{name:'Analog Network Output',tag:'ANO',look:'net',page:'v',ins:[['in','a','']],par:[units(''),...NET,B('cov','COV Enable',true),N('step','COV Increment',0.5,{lo:0,when:p=>p.cov}),RATE,...lockA,...SEEN],run(c){netOut(c,c.i.in);}},
  ano2:{name:'Analog Network Output 2',tag:'ANO2',look:'net',page:'v',ins:[['in','a',''],['en','b','enable']],par:[units(''),...NET,B('cov','COV Enable',true),N('step','COV Increment',0.5,{lo:0,when:p=>p.cov}),RATE,...lockA,...SEEN],run(c){netOut(c,c.i.in,!!c.i.en);}},
  bno:{name:'Binary Network Output',tag:'BNO',look:'net',page:'v',ins:[['in','b','']],par:[states,...NET,B('cov','COV Enable',true),RATE,...lockB,...SEEN],run(c){netOut(c,c.i.in);}},
  bno2:{name:'Binary Network Output 2',tag:'BNO2',look:'net',page:'v',ins:[['in','b',''],['en','b','enable']],par:[states,...NET,B('cov','COV Enable',true),RATE,...lockB,...SEEN],run(c){netOut(c,c.i.in,!!c.i.en);}},
  binder:{name:'Sensor Binder',tag:'BIND',look:'rnet',outs:[['alarm','b','alarm']],par:[N('count','Sensors on the Rnet',1,{lo:1,hi:5,whole:true})],sim:()=>[E('ok','Sensors',[[1,'All found'],[0,'One is lost']],1)],run(c){c.o.alarm=!c.sim.ok;}},
  asvi:{name:'Analog Sensed Value Input',tag:'ASVI',look:'rnet',page:'v',outs:[['out','a','value'],['ok','b','valid?']],par:[units('°F'),E('tag','Rnet Tag',[['zt1','Zone Temp (1)'],['zh1','Zone Humidity (1)'],['co21','Zone CO2 (1)'],['voc1','Zone VOC (1)']]),N('n','Sensors',2,{lo:1,hi:5,whole:true}),E('mix','Combination Algorithm',[['avg','Average'],['max','Maximum'],['min','Minimum']]),N('def','Default Value',72),E('smooth','Input Smoothing',[[1,'None'],[2,'Minimum'],[5,'Medium'],[9,'Maximum']],1),N('res','Input Resolution',0.1,{lo:0}),...lockA,...SEEN,...ALHI,...TREND],
   sim:p=>{const r=p.tag==='zt1'?[50,95]:p.tag==='zh1'?[0,100]:[300,2000],d=p.tag==='zt1'?72:p.tag==='zh1'?45:600;return Array.from({length:p.n},(_,k)=>[N('v'+k,'Sensor '+(k+1),d,{range:r,unit:p.unit}),E('ok'+k,'Sensor '+(k+1)+' sends',[[1,'A valid value'],[0,'Nothing']],1)]).flat();},
   run(c){const p=c.p,s=c.s,list=[];for(let k=0;k<p.n;k++)if(c.sim['ok'+k])list.push(c.sim['v'+k]);c.o.ok=list.length>0;let v=p.def;if(list.length){v=p.mix==='avg'?list.reduce((a,b)=>a+b,0)/list.length:Math[p.mix](...list);s.q=[...(s.q||[]),v].slice(-p.smooth);v=s.q.reduce((a,b)=>a+b,0)/s.q.length;}else s.q=[];c.o.out=p.lock?p.lockv:Number(cut(v,p.res).toFixed(6));limits(c,c.o.out);log(c,c.o.out);}},
  bsvi:{name:'Binary Sensed Value Input',tag:'BSVI',look:'rnet',page:'v',outs:[['out','b','value'],['ok','b','valid?']],par:[states,E('tag','Rnet Tag',[['mot1','Motion (1)'],['con1','Contact (1)']]),E('def','Default Value',[[0,'Off'],[1,'On']],0),...lockB,...SEEN],sim:()=>[E('v','Sensor',[[0,'Off'],[1,'On']],0),E('ok','The sensor sends',[[1,'A valid value'],[0,'Nothing']],1)],run(c){c.o.ok=!!c.sim.ok;c.o.out=c.p.lock?c.p.lockv:c.sim.ok?c.sim.v:c.p.def;}},
 });
 // ---- Values from the system and the operator ----
 const day=t=>new Date(t).getUTCDay(),minute=t=>{const d=new Date(t);return d.getUTCHours()*60+d.getUTCMinutes();},SYSVAR=[['oat','Outside air temperature'],['oah','Outside air humidity'],['oae','Outside air enthalpy'],['time','Time of day in minutes'],['wday','Day of the week, Monday is 1'],['mday','Day of the month'],['hour','Hour'],['min','Minute'],['month','Month'],['year','Year']];
 const OPER=[B('cmd','A command from the network',false)],enth=(t,rh)=>{const w=hum(t,rh);return 0.24*t+w*(1061+0.444*t);},pws=t=>{const c=(t-32)/1.8,k=c>=0?[17.62,243.12]:[22.46,272.62];return 0.088614*Math.exp(k[0]*c/(k[1]+c));},hum=(t,rh)=>{const p=clamp(rh,0,100)/100*pws(t);return 0.62198*p/(14.696-p);};
 const dewp=(t,rh)=>{const c=(t-32)/1.8,k=c>=0?[17.62,243.12]:[22.46,272.62],g=Math.log(Math.max(0.5,clamp(rh,0,100))/100)+k[0]*c/(k[1]+c);return k[1]*g/(k[0]-g)*1.8+32;};
 function wet(t,rh){const w=hum(t,rh);let lo=t-90,hi=t;for(let k=0;k<50;k++){const m=(lo+hi)/2,ws=hum(m,100),x=((1093-0.556*m)*ws-0.24*(t-m))/(1093+0.444*t-m);if(x>w)hi=m;else lo=m;}return (lo+hi)/2;}
 add('Sys In',{
  sysvar:{name:'System Variable',tag:'SYS',look:'sys',outs:[['out','a','']],par:[E('v','Variable',SYSVAR)],note:p=>SYSVAR.find(([k])=>k===p.v)[1],run(c){const s=c.setup,d=new Date(c.clock);c.o.out={oat:s.oat,oah:s.oah,oae:enth(c.metric?s.oat*1.8+32:s.oat,s.oah),time:minute(c.clock),wday:day(c.clock)||7,mday:d.getUTCDate(),hour:d.getUTCHours(),min:d.getUTCMinutes(),month:d.getUTCMonth()+1,year:d.getUTCFullYear()}[c.p.v];}},
  sysstat:{name:'System Status',tag:'STAT',look:'sys',outs:[['out','b','']],par:[E('v','Status',[['oav','Outside air valid'],['lost','Communication lost'],['bad','BACnet communication failed']])],note:p=>({oav:'OA valid',lost:'Comm lost',bad:'BACnet comm'})[p.v],run(c){c.o.out=c.p.v==='oav'?c.setup.oav&&c.setup.comm:!c.setup.comm;}},
  bpar:{name:'Binary Parameter',tag:'BP',look:'par',page:'e',outs:[['out','b','']],par:[states,E('v','Value',[[0,'Off'],[1,'On']],0),...SHOW],run(c){c.o.out=c.p.v;}},
  apar:{name:'Analog Parameter',tag:'AP',look:'par',page:'e',outs:[['out','a','']],par:[units(''),N('v','Value',0),...SHOW],run(c){c.o.out=c.p.v;}},
  tpar:{name:'Time Parameter',tag:'TP',look:'par',page:'e',outs:[['out','a','min']],par:[HM('v','Value (hours and minutes)',0),...SHOW],run(c){c.o.out=c.p.v;}},
  bcon:{name:'Binary Constant',tag:'BC',look:'const',outs:[['out','b','']],par:[E('v','Value',[[0,'Off'],[1,'On']],0)],run(c){c.o.out=c.p.v;}},
  acon:{name:'Analog Constant',tag:'AC',look:'const',outs:[['out','a','']],par:[N('v','Value',0)],run(c){c.o.out=c.p.v;}},
  tcon:{name:'Time Constant',tag:'TC',look:'const',outs:[['out','a','min']],par:[HM('v','Value (hours and minutes)',0)],run(c){c.o.out=c.p.v;}},
  bbvp:{name:'BACnet Binary Value Parameter',tag:'BBV',look:'par',page:'e',net:true,outs:[['out','b','']],par:[states,E('v','Default value',[[0,'Off'],[1,'On']],0),...lockB,...SHOW,...TREND],sim:()=>[...OPER,E('v','Commanded to',[[0,'Off'],[1,'On']],1)],run(c){c.o.out=c.p.lock?c.p.lockv:c.sim.cmd?c.sim.v:c.p.v;log(c,c.o.out,c.p.trOn,0,c.p.trSize,c.p.trStop,1);}},
  bavp:{name:'BACnet Analog Value Parameter',tag:'BAV',look:'par',page:'e',net:true,outs:[['out','a','']],par:[units(''),N('v','Default value',0),...lockA,...SHOW,...TREND],sim:p=>[...OPER,N('v','Commanded to',p.v,{})],run(c){c.o.out=c.p.lock?c.p.lockv:c.sim.cmd?c.sim.v:c.p.v;log(c,c.o.out);}},
  bmsvp:{name:'BACnet Multi-State Value Parameter',tag:'BMSV',look:'par',page:'e',net:true,outs:[['out','a','']],par:[S('names','States, one per line','Auto\nLow\nMedium\nHigh',{rows:5,max:400}),N('v','Default state',1,{lo:1,hi:15,whole:true}),...SHOW],sim:p=>[...OPER,N('v','Commanded to state',p.v,{lo:1,hi:15,whole:true})],run(c){c.o.out=c.sim.cmd?c.sim.v:c.p.v;}},
 });
 add('Sys Out',{
  prime:{name:'Prime Variable',tag:'PV',look:'sys',page:'v',ins:[['in','a','']],par:[units('°F')],run(c){c.o.pv=c.i.in;}},
  bsta:{name:'Binary Status',tag:'BS',look:'stat',page:'v',ins:[['in','b','']],par:[states,...SEEN],run(c){c.o.pv=c.i.in;}},
  asta:{name:'Analog Status',tag:'AS',look:'stat',page:'v',ins:[['in','a','']],par:[units(''),...SEEN],run(c){c.o.pv=c.i.in;}},
  tsta:{name:'Time Status',tag:'TS',look:'stat',page:'t',ins:[['in','a','']],par:[...SEEN],run(c){c.o.pv=c.i.in;}},
  bbvs:{name:'BACnet Binary Value Status',tag:'BBV',look:'stat',page:'v',net:true,ins:[['in','b','']],par:[states,...SEEN,...ALBI,...TREND],run(c){c.o.pv=c.i.in;if(c.p.alOn)alarm(c,c.i.in===c.p.alWhen);log(c,c.o.pv,c.p.trOn,0,c.p.trSize,c.p.trStop,1);}},
  bavs:{name:'BACnet Analog Value Status',tag:'BAV',look:'stat',page:'v',net:true,ins:[['in','a','']],par:[units(''),...SEEN,...ALHI,...TREND],run(c){c.o.pv=c.i.in;limits(c,c.o.pv);log(c,c.o.pv);}},
  bmsvs:{name:'BACnet Multi-State Value Status',tag:'BMSV',look:'stat',page:'m',net:true,ins:[['in','a','']],par:[S('names','States, one per line','Auto\nLow\nMedium\nHigh',{rows:5,max:400}),...SEEN],run(c){c.o.pv=Math.round(c.i.in);}},
 });
 // ---- Log ----
 const TR=(cov)=>[E('how','Sample',[['time','Every period of time'],['cov','On a change of value']],cov?'cov':'time'),MS('trEvery','Sample every',300,{lo:1,when:p=>p.how==='time'}),N('trCov','Change of',1,{lo:0.01,when:p=>p.how==='cov'}),N('trSize','Number of samples',120,{lo:10,hi:288,whole:true}),B('trStop','Stop when full')],trend=c=>{c.o.pv=c.i.in;log(c,c.i.in,true,c.p.trEvery,c.p.trSize,c.p.trStop,c.p.how==='cov'?c.p.trCov:0);};
 const peak=dir=>c=>{const s=c.s,o=c.o,better=v=>dir>0?v>o.out:v<o.out;if(c.first){o.out=c.i.in;o.prev=0;}if(c.rise('rset',c.i.rset)){o.prev=o.out;o.out=c.i.in;}else if(c.i.rec&&better(c.i.in))o.out=c.i.in;};
 add('Log',{
  btrend:{name:'Binary Trend',tag:'T',look:'log',ins:[['in','b','']],par:TR(true),run:trend},
  atrend:{name:'Analog Trend',tag:'T',look:'log',ins:[['in','a','']],par:TR(false),run:trend},
  alarm:{name:'Alarm',tag:'ALM',look:'alarm',ins:[['in','b','ACTIVATE']],par:[B('alOn','Alarm enabled',true,{tab:'Alarms'}),MS('alDelay','Delay',0,{tab:'Alarms'}),B('alBackOn','Return to normal enabled',true,{tab:'Alarms'}),B('alAck','Requires acknowledgement',false,{tab:'Alarms'}),B('alCrit','Critical',false,{tab:'Alarms'}),S('alText','Alarm text','',{tab:'Alarms',max:80}),S('alBack','Return text','',{tab:'Alarms',max:80})],run(c){if(!c.p.alOn){c.s.state='Disabled';c.o.pv=0;return;}if(c.s.state==='Disabled')c.s.state='Normal';alarm(c,!!c.i.in);c.o.pv=c.s.state!=='Normal';}},
  runmon:{name:'Runtime Monitor',tag:'RUN',look:'time',ins:[['in','b','in']],outs:[['out','b','limit']],page:'h',par:[N('lim','Runtime limit in hours',10000,{lo:0}),...SEEN],cmds:[['clear','Clear the runtime']],mem:true,run(c){const s=c.s;s.h=c.cmd.includes('clear')||!c.i.in?0:(s.h||0)+(c.first?0:c.dt/3600);c.o.hours=s.h;c.o.out=s.h>=c.p.lim&&c.i.in;}},
  runacc:{name:'Runtime Accumulation',tag:'HRS',look:'time',ins:[['in','b','in'],['clr','b','clr']],outs:[['out','a','hours']],page:'h',par:[N('pre','Preset runtime in hours',0,{lo:0}),...SEEN],cmds:[['preset','Latch in preset now']],mem:true,run(c){const s=c.s;if(c.cmd.includes('preset'))s.h=c.p.pre;s.h=c.i.clr?0:(s.h||0)+(c.i.in&&!c.first?c.dt/3600:0);c.o.out=c.o.hours=s.h;}},
  hist:{name:'History Recorder',tag:'HIST',look:'peak',ins:[['in','a','in'],['rec','b','rec']],outs:[['out','a','out'],['prev','a','prev']],par:[],mem:true,run(c){if(c.rise('rec',c.i.rec)){c.o.prev=c.o.out||0;c.o.out=c.i.in;}c.o.out??=0;c.o.prev??=0;}},
  hpeak:{name:'High Peak',tag:'HIGH',look:'peak',ins:[['in','a','in'],['rset','b','rset'],['rec','b','rec']],outs:[['out','a','out'],['prev','a','prev']],par:[],mem:true,run:peak(1)},
  lpeak:{name:'Low Peak',tag:'LOW',look:'peak',ins:[['in','a','in'],['rset','b','rset'],['rec','b','rec']],outs:[['out','a','out'],['prev','a','prev']],par:[],mem:true,run:peak(-1)},
 });
 // ---- Control: schedules, setpoints and colors ----
 const COLORS=[[0,'Purple: no communication','#8a4fc0'],[1,'Gray: unoccupied','#9aa0a6'],[2,'Red: heating alarm','#d8382b'],[3,'Dark blue: maximum heating','#2749b8'],[4,'Light blue: moderate heating','#62b4f0'],[5,'Green: at setpoint','#2fa344'],[6,'Light green: free cooling','#97dc8a'],[7,'Yellow: moderate cooling','#f2d22e'],[8,'Orange: maximum cooling','#ef8c22'],[9,'Red: cooling alarm','#d8382b'],[10,'White: occupied','#ffffff'],[13,'Coral: program error','#f08070'],[14,'Charcoal: controller stopped','#444a50']],WEEK=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
 const SCHED=[E('mode','Occupancy comes from',[['week','A weekly schedule'],['hand','Set by hand']]),...WEEK.map((d,k)=>B('d'+k,d,k<5,{when:s=>s.mode==='week'})),HM('on','Occupied from',420,{when:s=>s.mode==='week'}),HM('off','until',1080,{when:s=>s.mode==='week'}),E('occ','Now',[[1,'Occupied'],[0,'Unoccupied']],1,{when:s=>s.mode==='hand'}),N('left','Minutes until it changes',60,{lo:0,hi:10080,range:[0,480],when:s=>s.mode==='hand'})];
 const occAt=(s,t)=>{const d=(day(t)+6)%7,m=minute(t),y=(d+6)%7;return s.on<s.off?!!s['d'+d]&&m>=s.on&&m<s.off:(!!s['d'+d]&&m>=s.on)||(!!s['d'+y]&&m<s.off);};
 function untilChange(s,t){const now=occAt(s,t),start=t-(t%864e5);let best=null;for(let k=0;k<9;k++)for(const m of [s.on,s.off,0]){const at=start+k*864e5+m*6e4;if(at>t&&(best===null||at<best)&&occAt(s,at)!==now)best=at;}return best===null?9999:(best-t)/6e4;}
 function clockRun(c){
  const s=c.s,p=c.p,i=c.i,hand=c.sim.mode==='hand';let occ=hand?!!c.sim.occ:occAt(c.sim,c.clock),left=hand?c.sim.left:untilChange(c.sim,c.clock);
  if(p.ext&&i.ext){occ=!!i.cmd;left=0;}const over=p.ovr?Math.max(0,i.tlo):0;c.o.ovr=over>0;if(over>0){left=occ?Math.max(left,over):over;occ=true;}c.o.occ=occ;c.o.for=left;
 }
 function spRun(c){
  const p=c.p,i=c.i,s=c.s,occ=!!i.occ,left=i.for/60,zone=i.zone,oat=p.oat?i.oat:c.setup.oav&&c.setup.comm?c.setup.oat:c.metric?18:65,mid=c.metric?18:65,dem=(on,pin)=>on?[0,p.d1,p.d2,p.d3][clamp(Math.round(i[pin]),0,3)]:0;
  const HO=p.hs-dem(p.hdem,'hdem')+(p.hadj?i.hadj:0);let CO=p.cs+dem(p.cdem,'cdem')+(p.cadj?i.cadj:0),HU=p.uh,CU=p.uc,ht=occ?HO:HU,cl=occ?CO:CU;s.start=false;
  const soon=!occ&&left>0&&left<=p.osh;
  if(soon&&p.ost==='temp'){if(!(p.hosi&&i.hosi)&&HO>zone&&p.kh*(HO-zone)>=i.for){s.start=true;}if(!(p.cosi&&i.cosi)&&zone>CO&&p.kc*(zone-CO)>=i.for)s.start=true;if(s.start){ht=HO;cl=CO;}}
  if(soon&&p.ost==='learn'){
   const ramp=(U,O,cap,des)=>{const h1=Math.max(0,(des-oat)/(des-mid)*cap),dir=Math.sign(O-U);if(!dir)return O;const far=x=>dir*(x-U),span=Math.abs(O-U),h2=(12-Math.min(left,12))/12*span,h3=clamp(Math.min(h2,span-left*h1),0,span);return U+dir*(h3+h3*(1-h3/span));};
   if(!(p.hosi&&i.hosi))ht=ramp(HU,HO,p.hcap,p.hdes);if(!(p.cosi&&i.cosi))cl=ramp(CU,CO,p.ccap,p.cdes);s.start=true;}
  if(cl-ht<p.sep&&occ)cl=ht+p.sep;
  // Colors change at once on the way out. On the way back the zone has to pass the limit by the hysteresis.
  const w=[...(p.free?[p.free]:[]),p.b1,p.b2],stairs=(base,dir)=>{let at=0;return [0,...w.slice(0)].map((x,k)=>{at+=k?w[k-1]:0;return base+dir*at;});},band=(name,limits,dir)=>{let n=limits.filter(x=>dir*(zone-x)>0).length;for(let k=s[name]||0;k>n;k--)if(dir*(zone-limits[k-1])>-p.hyst){n=k;break;}s[name]=n;return n;};
  const hi=band('hi',stairs(cl,1),1),lo=band('lo',[ht,ht-p.b1,ht-p.b1-p.b2],-1),cool=p.free?[0,6,7,8,9]:[0,7,8,9],heat=[0,4,3,2],color=hi?cool[hi]:lo?heat[lo]:occ||s.start?5:1;
  c.o.color=color;c.o.ht=ht;c.o.cl=cl;c.o.ns=!occ&&!s.start&&(hi>0||lo>0);
 }
 add('Control',{
  timeclock:{name:'BACnet Time Clock',tag:'CLOCK',look:'clock',page:'o',ins:p=>[...(p.ovr?[['tlo','a','ovr']]:[]),...(p.ext?[['ext','b','ext'],['cmd','b','cmd']]:[])],outs:p=>[['occ','b','OCC'],['for','a','FOR'],...(p.ovr?[['ovr','b','OVR']]:[])],par:[S('cat','Schedule category','Occupancy',{max:30}),B('ovr','Timed Local Override input',false,{tab:'Optional'}),B('ext','Allow for External Scheduling',false,{tab:'Optional'}),...SEEN],sim:()=>SCHED,run:clockRun},
  setpoint:{name:'BACnet Setpoint',tag:'SETPT',look:'setpt',page:'s',ins:p=>[['occ','b','OCC'],['for','a','FOR'],['zone','a','ZONE'],...[['oat','a','OAT'],['hdem','a','HDEM'],['cdem','a','CDEM'],['hadj','a','HADJ'],['cadj','a','CADJ'],['hosi','b','HOSI'],['cosi','b','COSI']].filter(([k])=>p[k])],outs:[['color','a','COLOR'],['ht','a','HT'],['cl','a','CL'],['ns','b','NS']],
   par:[N('hs','Occupied heating',70),N('cs','Occupied cooling',76),N('uh','Unoccupied heating',55),N('uc','Unoccupied cooling',90),N('sep','Minimum setpoint separation',4,{lo:0}),N('hyst','Hysteresis',0.5,{lo:0,hi:5}),N('free','Free cooling band',0,{lo:0,group:'Colors'}),N('b1','Moderate band',1,{lo:0.1,group:'Colors'}),N('b2','Maximum band',2,{lo:0.1,group:'Colors'}),
    E('ost','Optimal Start Type',[['none','None'],['temp','Temperature Compensated'],['learn','Learning Adaptive']],'temp',{group:'Optimal Start'}),N('osh','Hours before occupancy',1,{lo:0,hi:12,group:'Optimal Start',when:p=>p.ost!=='none'}),N('kh','Heat Start K Factor (min per degree)',15,{lo:0,hi:99,group:'Optimal Start',when:p=>p.ost==='temp'}),N('kc','Cool Start K Factor (min per degree)',15,{lo:0,hi:99,group:'Optimal Start',when:p=>p.ost==='temp'}),N('hcap','Heating Capacity (degrees per hour)',3,{lo:0,hi:120,group:'Optimal Start',when:p=>p.ost==='learn'}),N('hdes','Heating Design Temp',0,{group:'Optimal Start',when:p=>p.ost==='learn'}),N('ccap','Cooling Capacity (degrees per hour)',3,{lo:0,hi:140,group:'Optimal Start',when:p=>p.ost==='learn'}),N('cdes','Cooling Design Temp',100,{group:'Optimal Start',when:p=>p.ost==='learn'}),
    N('d1','Demand level 1 offset',1,{lo:0,group:'Demand',when:p=>p.hdem||p.cdem}),N('d2','Demand level 2 offset',2,{lo:0,group:'Demand',when:p=>p.hdem||p.cdem}),N('d3','Demand level 3 offset',4,{lo:0,group:'Demand',when:p=>p.hdem||p.cdem}),
    ...[['oat','Outside air temperature input'],['hdem','Heating demand level input'],['cdem','Cooling demand level input'],['hadj','Heating setpoint adjust input'],['cadj','Cooling setpoint adjust input'],['hosi','Heating optimal start inhibit input'],['cosi','Cooling optimal start inhibit input']].map(([k,l])=>B(k,l,false,{tab:'Optional'})),...SEEN],
   placed(prog,item){if(prog.metric)Object.assign(item.p,{hs:21,cs:24,uh:13,uc:32,sep:2,hyst:0.3,b1:0.5,b2:1,hdes:-18,cdes:38,hcap:1.7,ccap:1.7,kh:27,kc:27,d1:0.5,d2:1,d3:2});},run:spRun},
  setcolor:{name:'Set Color',tag:'COLOR',look:'color',ins:[['alrm','b','alrm'],['run','b','run']],outs:[['out','a','COLOR']],par:[],run(c){c.o.out=c.i.alrm?9:c.i.run?10:1;}},
  setcolorif:{name:'Set Color If True',tag:'COLOR IF',look:'color',ins:[['in','b','in']],par:[E('color','Color',COLORS.map(([n,l])=>[n,l]),7)],note:p=>COLORS.find(([n])=>n===p.color)[1].split(':')[0],run(c){c.o.pv=c.i.in?c.p.color:1;}},
  ifcolor:{name:'True If Color =',tag:'IF COLOR',look:'color',ins:[['in','a','color']],outs:[['out','b','']],par:COLORS.filter(([n])=>n>0&&n<11).map(([n,l])=>B('c'+n,l,n===7||n===8)),run(c){c.o.out=!!c.p['c'+Math.round(c.i.in)];}},
  spopt:{name:'Setpoint Optimization',tag:'TRIM/RESP',look:'ctrl',mem:true,ins:[['req','a','req'],['go','b','go']],outs:[['out','a','stpt']],par:[N('init','Initial setpoint',60),N('min','Minimum',55),N('max','Maximum',65),MS('every','Calculate every',300,{lo:1}),N('trim','Trim',0.25),N('resp','Respond per request',-0.5),N('most','Respond no more than',2,{lo:0})],run(c){const p=c.p,s=c.s;if(!c.i.go||s.v===undefined){s.v=p.init;s.t=0;}else{s.t+=c.dt;while(s.t>=p.every-1e-6){s.t-=p.every;s.v=clamp(s.v+p.trim+clamp(p.resp*c.i.req,-p.most,p.most),p.min,p.max);}}c.o.out=s.v;}},
  airflow:{name:'Airflow Control',tag:'AIRFLOW',look:'ctrl',page:'f',mem:true,ins:p=>[['occ','b','OCC'],...(p.hm?[['hm','b','HEAT MODE']]:[]),['clg','a','CLG %'],['htg','a','HTG %']],outs:[['aux','a','AUX HEAT'],['flow','a','FLOW'],['sp','a','FLOW SP']],par:[N('cmax','Cooling Max Airflow',1000,{lo:0,hi:20000}),N('hmax','Heating Max Airflow',800,{lo:0,hi:20000,when:p=>p.hm}),N('omin','Occupied Min Airflow',200,{lo:0,hi:20000}),N('umin','Unoccupied Min Airflow',0,{lo:0,hi:20000}),N('amin','Aux Heat Min Airflow',400,{lo:0,hi:20000}),MS('travel','Damper travel time',154,{lo:1}),N('k','Airflow at 1 in. w.c.',1400,{lo:1,hi:40000}),B('sup','Use supply air for heating',true,{when:p=>p.hm}),B('hm','HEAT MODE input',false,{tab:'Optional'}),...SEEN],
   sim:()=>[N('press','Duct pressure at the box',1,{lo:0,hi:3,range:[0,2],unit:'in/wc'})],run(c){const p=c.p,i=c.i,s=c.s,hg=clamp(i.htg,0,100),cg=clamp(i.clg,0,100);let min=i.occ?p.omin:p.umin;if(hg>0)min=Math.max(min,p.amin);const warm=p.hm&&i.hm,want=warm?(p.sup?hg/100*p.hmax:0):cg/100*p.cmax,sp=Math.max(want,min),full=p.k*Math.sqrt(Math.max(0,c.sim.press));s.pos??=0;let flow=s.pos/100*full;const need=full?(sp-flow)/full*p.travel:0;if(Math.abs(need)>=1&&!c.first)s.pos=clamp(s.pos+Math.sign(need)*Math.min(Math.abs(need),c.dt)/p.travel*100,0,100);flow=s.pos/100*full;c.o.aux=hg;c.o.flow=flow;c.o.sp=sp;c.o.pos=s.pos;}},
 });
 // ---- Convert ----
 const IFC=(more)=>[N('trip','Trip point',0),...(more?[N('hyst','Hysteresis',0,{lo:0})]:[])],IFV=more=>more?[N('hyst','Hysteresis',0,{lo:0})]:[],comp=(dir,other)=>c=>{const a=c.i.in,b=other(c),h=c.p.hyst||0,on=dir>0?a>b:a<b,hold=c.s.on&&(dir>0?a>b-h:a<b+h);c.s.on=on||hold;c.o.out=c.s.on;},tripOf=c=>c.p.trip,second=c=>c.i.b;
 function pid(c){
  const p=c.p,s=c.s,e0=c.i.in-c.i.sp,e=Math.abs(e0)<=p.dead?0:e0,k=p.type==='direct'?1:-1;
  if(!c.i.go){c.o.out=clamp(p.bias,0,100);if(!p.hold)s.I=0;s.e=undefined;s.t=undefined;s.I??=0;return;}
  s.I??=0;let n=0;if(s.t===undefined){s.t=0;n=1;}else{s.t+=c.dt;while(s.t>=p.every-1e-6&&n<600){s.t-=p.every;n++;}}
  for(let q=0;q<n;q++){const P=e*p.kp,D=s.e===undefined?0:(e-s.e)*p.kd,next=s.I+e*p.ki,raw=p.bias+k*(P+next+D),stuck=(raw>100&&k*e>0)||(raw<0&&k*e<0);if(!stuck)s.I=next;else{const full=((raw>100?100:0)-p.bias)/k-P-D;if((full-s.I)*(full-next)<=0)s.I=full;}s.e=e;c.o.out=clamp(p.bias+k*(P+s.I+D),0,100);}
 }
 add('Convert',{
  pid:{name:'BACnet PID',tag:'PID',look:'pid',mem:true,ins:[['go','b','go'],['sp','a','setpoint'],['in','a','input']],outs:[['out','a','%']],par:[E('type','Type',[['direct','Direct (cooling)'],['reverse','Reverse (heating)']]),N('kp','Proportional Gain',20,{lo:0}),N('ki','Integral Gain',1,{lo:0}),N('kd','Derivative Gain',0,{lo:0}),N('bias','Bias',0,{lo:0,hi:100}),MS('every','Interval',15,{lo:1}),N('dead','Deadband',0,{lo:0}),B('hold','Hold I error when off',false)],run:pid},
  lin:{name:'Linear Converter',tag:'LIN',look:'conv',ins:[['in','a','']],outs:[['out','a','']],par:[N('a','Input A',35),N('b','Input B',65),N('x','Output at A',180),N('y','Output at B',120)],run(c){const p=c.p;c.o.out=p.a===p.b?p.x:p.x+(c.i.in-p.a)/(p.b-p.a)*(p.y-p.x);if(p.a===p.b)c.warn('A and B are equal.');}},
  linv:{name:'Linear Converter, Variable',tag:'LIN',look:'conv',ins:[['in','a','in'],['a','a','A'],['b','a','B'],['x','a','X'],['y','a','Y']],outs:[['out','a','']],par:[],run(c){const p=c.i;c.o.out=p.a===p.b?p.x:p.x+(p.in-p.a)/(p.b-p.a)*(p.y-p.x);if(p.a===p.b)c.warn('A and B are equal.');}},
  a2d:{name:'A/D Converter',tag:'A/D',look:'conv',ins:[['in','a','']],outs:[['out','b','']],par:[],run(c){c.o.out=c.i.in!==0;}},
  d2a:{name:'D/A Converter',tag:'D/A',look:'conv',ins:[['in','b','']],outs:[['out','a','']],par:[],run(c){c.o.out=c.i.in?1:0;}},
  ifeqc:{name:'If = Constant',tag:'=',look:'cmp',ins:[['in','a','']],outs:[['out','b','']],par:IFC(false),run(c){c.o.out=c.i.in===c.p.trip;}},
  ifgtc:{name:'If > Constant',tag:'>',look:'cmp',ins:[['in','a','']],outs:[['out','b','']],par:IFC(true),run:comp(1,tripOf)},
  ifltc:{name:'If < Constant',tag:'<',look:'cmp',ins:[['in','a','']],outs:[['out','b','']],par:IFC(true),run:comp(-1,tripOf)},
  ifeqv:{name:'If = Variable',tag:'=',look:'cmp',ins:[['in','a','1'],['b','a','2']],outs:[['out','b','']],par:[],run(c){c.o.out=c.i.in===c.i.b;}},
  ifgtv:{name:'If > Variable',tag:'>',look:'cmp',ins:[['in','a','1'],['b','a','2']],outs:[['out','b','']],par:IFV(true),run:comp(1,second)},
  ifltv:{name:'If < Variable',tag:'<',look:'cmp',ins:[['in','a','1'],['b','a','2']],outs:[['out','b','']],par:IFV(true),run:comp(-1,second)},
  enth:{name:'Enthalpy',tag:'ENTH',look:'conv',ins:[['t','a','temp'],['h','a','rh']],outs:[['out','a','']],par:[],run(c){c.o.out=enth(c.i.t,c.i.h);}},
  dew:{name:'Dewpoint',tag:'DEW PT',look:'conv',ins:[['t','a','temp'],['h','a','rh']],outs:[['out','a','']],par:[],run(c){c.o.out=dewp(c.i.t,c.i.h);}},
  wetb:{name:'Wet Bulb',tag:'WET B',look:'conv',ins:[['t','a','temp'],['h','a','rh']],outs:[['out','a','']],par:[],run(c){c.o.out=wet(c.i.t,c.i.h);}},
 });
 // ---- Limit ----
 const one=[['in','a','']],two=[['a','a','1'],['b','a','2']],res=[['out','a','']],K=(label,def=0)=>[N('c',label,def)];
 add('Limit',{
  chsel:{name:'Constant High Signal Selector',tag:'HI SEL',look:'lim',ins:one,outs:res,par:K('Constant'),run(c){c.o.out=Math.max(c.i.in,c.p.c);}},
  clsel:{name:'Constant Low Signal Selector',tag:'LO SEL',look:'lim',ins:one,outs:res,par:K('Constant'),run(c){c.o.out=Math.min(c.i.in,c.p.c);}},
  vhsel:{name:'Variable High Signal Selector',tag:'HI SEL',look:'lim',ins:two,outs:res,par:[],run(c){c.o.out=Math.max(c.i.a,c.i.b);}},
  vlsel:{name:'Variable Low Signal Selector',tag:'LO SEL',look:'lim',ins:two,outs:res,par:[],run(c){c.o.out=Math.min(c.i.a,c.i.b);}},
  chlim:{name:'Constant High Limit',tag:'HI LIM',look:'lim',ins:one,outs:res,par:K('High limit'),run(c){c.o.out=Math.min(c.i.in,c.p.c);}},
  cllim:{name:'Constant Low Limit',tag:'LO LIM',look:'lim',ins:one,outs:res,par:K('Low limit'),run(c){c.o.out=Math.max(c.i.in,c.p.c);}},
  vhlim:{name:'Variable High Limit',tag:'HI LIM',look:'lim',ins:[['a','a','lim'],['b','a','in']],outs:res,par:[],run(c){c.o.out=Math.min(c.i.a,c.i.b);}},
  vllim:{name:'Variable Low Limit',tag:'LO LIM',look:'lim',ins:[['a','a','in'],['b','a','lim']],outs:res,par:[],run(c){c.o.out=Math.max(c.i.a,c.i.b);}},
  ramp:{name:'Ramp',tag:'RAMP',look:'lim',mem:true,ins:[['in','a','in'],['go','b','go']],outs:res,par:[N('up','Rise',1,{lo:0}),MS('upt','per',60,{lo:1}),N('dn','Fall',1,{lo:0}),MS('dnt','per',60,{lo:1})],run(c){const p=c.p,v=c.o.out;if(!c.i.go||c.first){c.o.out=c.i.in;return;}c.o.out=c.i.in>v?Math.min(c.i.in,v+p.up*c.dt/p.upt):Math.max(c.i.in,v-p.dn*c.dt/p.dnt);}},
 });
 // ---- Relay: time and memory ----
 const bin=[['in','b','']],bout=[['out','b','']],duty=pct=>c=>{const p=c.p,t=c.timer('t',!!c.i.go);c.o.out=t<0?1:t%p.cycle<p.cycle*clamp(pct(c),0,100)/100-1e-9;};
 function leadRun(c){
  const p=c.p,i=c.i,s=c.s,o=c.o;s.lead??=0;s.h??=0;for(const m of c.cmd)if(m==='preset')s.h=p.pre;const al=[!!i.a1,!!i.a2],change=()=>{s.lead=1-s.lead;s.h=0;};
  if(c.rise('swap',i.swap)){change();s.sw=!s.sw;}
  if(i.go){if(!c.first)s.h+=c.dt/3600;if(p.byrun&&s.h>=p.hours)change();
   if(!i.swap){const mine=al[s.lead],other=al[1-s.lead],late=c.rise('x'+s.lead,mine);s['_x'+(1-s.lead)]=other;if(mine&&(!other||late))change();}
   o.o1=s.lead===0;o.o2=s.lead===1;}else{o.o1=o.o2=0;}
  o.lstat=!!s.sw;
 }
 add('Relay',{
  dom:{name:'Delay on Make',tag:'D.O.M.',look:'time',mem:true,ins:bin,outs:bout,par:[MS('t','Delay',60)],run(c){const t=c.timer('t',!!c.i.in);c.o.out=t>=0&&t>=c.p.t-1e-6;}},
  dob:{name:'Delay on Break',tag:'D.O.B.',look:'time',mem:true,ins:bin,outs:bout,par:[MS('t','Delay',60)],run(c){const s=c.s;if(c.i.in){s.on=true;delete s.t;c.o.out=1;return;}const t=c.timer('t',!!s.on);if(t<0||t>=c.p.t-1e-6){s.on=false;delete s.t;c.o.out=0;}else c.o.out=1;}},
  maxon:{name:'Maximum On Timer',tag:'MAX ON',look:'time',mem:true,ins:bin,outs:bout,par:[MS('t','Maximum on time',60)],run(c){const t=c.timer('t',!!c.i.in);c.o.out=t>=0&&t<c.p.t-1e-6;}},
  minonoff:{name:'Minimum On/Off Timer',tag:'MIN ON/OFF',look:'time',mem:true,ins:bin,outs:bout,par:[MS('on','Minimum on time',0),MS('off','Minimum off time',0)],run(c){const s=c.s;if(s.v===undefined){s.v=c.i.in?1:0;s.t=0;}else{s.t+=c.dt;if((c.i.in?1:0)!==s.v&&s.t>=(s.v?c.p.on:c.p.off)-1e-6){s.v=c.i.in?1:0;s.t=0;}}c.o.out=s.v;}},
  latch:{name:'Latch',tag:'LATCH',look:'mem',mem:true,ins:[['in','b','latch'],['clr','b','clr']],outs:bout,par:[],run(c){c.o.out=c.i.clr?0:c.i.in?1:c.o.out||0;}},
  toggle:{name:'Toggle',tag:'TOGGLE',look:'mem',mem:true,ins:[['in','b','toggle'],['clr','b','clr']],outs:bout,par:[],run(c){const up=c.rise('t',c.i.in);c.o.out=c.i.clr?0:up?+!c.o.out:c.o.out||0;}},
  cduty:{name:'Constant Duty Cycle',tag:'DUTY',look:'time',mem:true,ins:[['go','b','go']],outs:bout,par:[N('pct','On for (% of the cycle)',50,{lo:0,hi:100}),MS('cycle','Cycle',900,{lo:1})],run:duty(c=>c.p.pct)},
  vduty:{name:'Variable Duty Cycle',tag:'DUTY',look:'time',mem:true,ins:[['in','a','%'],['go','b','go']],outs:bout,par:[MS('cycle','Cycle',900,{lo:1})],run:duty(c=>c.i.in)},
  lead:{name:'Lead/Standby',tag:'LEAD/STBY',look:'mem',mem:true,ins:[['go','b','go'],['swap','b','swap'],['a1','b','a1'],['a2','b','a2']],outs:[['lstat','b','lstat'],['o1','b','o1'],['o2','b','o2']],par:[B('byrun','Swap on runtime',true),N('hours','after hours',336,{lo:0.01,when:p=>p.byrun}),N('pre','Preset runtime in hours',0,{lo:0,when:p=>p.byrun})],cmds:[['preset','Latch in preset now']],run:leadRun},
  swvar:{name:'Switch NC to Variable',tag:'SW',look:'sw',ins:[['in','a','in'],['sw','b','sw']],outs:res,par:K('Constant when the switch is on'),run(c){c.o.out=c.i.sw?c.p.c:c.i.in;}},
  swcon:{name:'Switch NC to Constant',tag:'SW',look:'sw',ins:[['in','a','in'],['sw','b','sw']],outs:res,par:K('Constant when the switch is off'),run(c){c.o.out=c.i.sw?c.i.in:c.p.c;}},
  sw2:{name:'Two Variables Switch',tag:'SW',look:'sw',ins:[['a','a','1'],['b','a','2'],['sw','b','sw']],outs:res,par:[],run(c){c.o.out=c.i.sw?c.i.b:c.i.a;}},
  block:{name:'Binary Wire Lock',tag:'LOCK',look:'sw',ins:bin,outs:bout,page:'l',par:[B('on','Enable the lock',false),E('v','Locked at',[[1,'On'],[0,'Off']],1),...SEEN],run(c){c.o.out=c.p.on?c.p.v:c.i.in;}},
  alock:{name:'Analog Wire Lock',tag:'LOCK',look:'sw',ins:one,outs:res,page:'l',par:[B('on','Enable the lock',false),N('v','Locked at',0),...SEEN],run(c){c.o.out=c.p.on?c.p.v:c.i.in;}},
 });
 // ---- Logic and math ----
 const gate=(name,tag,n,f)=>({name,tag,look:'gate',ins:Array.from({length:n},(_,k)=>['i'+(k+1),'b','']),outs:bout,par:[],run(c){c.o.out=f(Object.values(c.i).slice(0,n));}}),logic={};
 for(const n of [2,3,4,5])logic['and'+n]=gate('AND, '+n+' inputs','AND',n,v=>v.every(Boolean));for(const n of [2,3,4,5])logic['or'+n]=gate('OR, '+n+' inputs','OR',n,v=>v.some(Boolean));logic.xor=gate('XOR','XOR',2,v=>!!v[0]!==!!v[1]);logic.not=gate('NOT','NOT',1,v=>!v[0]);add('Logic',logic);
 const m1=(name,tag,f,def=0,more={})=>({name,tag,look:'math',ins:one,outs:res,par:K('Constant',def),run(c){c.o.out=f(c.i.in,c.p.c,c);},...more}),m2=(name,tag,f)=>({name,tag,look:'math',ins:two,outs:res,par:[],run(c){c.o.out=f(c.i.a,c.i.b,c);}}),fn=(name,tag,f)=>({name,tag,look:'math',ins:one,outs:res,par:[],run(c){c.o.out=f(c.i.in,c);}}),zero=c=>{c.warn('Divided by zero.');return 0;},sum=n=>({name:'Add, '+n+' inputs',tag:'+',look:'math',ins:Array.from({length:n},(_,k)=>['i'+(k+1),'a','']),outs:res,par:[],run(c){c.o.out=Object.values(c.i).slice(0,n).reduce((a,b)=>a+b,0);}});
 add('Math 1',{addc:m1('Add Constant','+',(a,b)=>a+b),subc:m1('Subtract Constant','-',(a,b)=>a-b),mulc:m1('Multiply by Constant','x',(a,b)=>a*b),divc:m1('Divide by Constant','/',(a,b,c)=>b?a/b:zero(c),1),modc:m1('Modulo by Constant','MOD',(a,b,c)=>b?a%b:zero(c),1),add2:sum(2),add3:sum(3),add4:sum(4),sub:m2('Subtract','-',(a,b)=>a-b),mul:m2('Multiply','x',(a,b)=>a*b),div:m2('Divide','/',(a,b,c)=>b?a/b:zero(c)),mod:m2('Modulo','MOD',(a,b,c)=>b?a%b:zero(c)),avg:m2('Average','AVG',(a,b)=>(a+b)/2),neg:fn('Change Sign','+/-',a=>-a),abs:fn('Absolute Value','ABS',Math.abs)});
 const deg=Math.PI/180;
 add('Math 2',{sin:fn('Sine','SIN',a=>Math.sin(a*deg)),cos:fn('Cosine','COS',a=>Math.cos(a*deg)),tan:fn('Tangent','TAN',(a,c)=>Math.abs(Math.cos(a*deg))<1e-12?(c.warn('The tangent of this angle has no value.'),0):Math.tan(a*deg)),ln:fn('Natural Log','LN',(a,c)=>a>0?Math.log(a):(c.warn('Only numbers above 0 have a logarithm.'),0)),log:fn('Log','LOG',(a,c)=>a>0?Math.log10(a):(c.warn('Only numbers above 0 have a logarithm.'),0)),exp:m2('Exponent','EXP',(a,b,c)=>{const v=b**a;if(Number.isFinite(v))return v;c.warn('This power has no value.');return 0;}),sqrt:fn('Square Root','SQRT',(a,c)=>a>=0?Math.sqrt(a):(c.warn('A negative number has no square root.'),0)),
  integ:{name:'Integrator',tag:'INTEG',look:'math',mem:true,ins:[['in','a','in'],['clr','b','clr']],outs:res,par:[E('per','Units of the input',[[3600,'per hour'],[60,'per minute']])],run(c){c.o.out=c.i.clr||c.first?0:c.o.out+c.i.in*c.dt/c.p.per;}},round:fn('Round','ROUND',a=>Math.floor(a+0.5)),trunc:fn('Truncate','TRUNC',Math.trunc)});
 // ---- Misc ----
 function sun(c){const p=c.p,d=new Date(c.clock),n=(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,0))/864e5,g=2*Math.PI/365*(n-1+0.5),eq=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g)),de=0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)-0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g)-0.002697*Math.cos(3*g)+0.00148*Math.sin(3*g),la=p.lat*deg,h=Math.cos(90.833*deg)/(Math.cos(la)*Math.cos(de))-Math.tan(la)*Math.tan(de),ang=Math.acos(clamp(h,-1,1))/deg,noon=720-4*p.lon-eq+(p.gmt+(p.dst?1:0))*60,rise=noon-4*ang,set=noon+4*ang,m=minute(c.clock);c.o.rise=Math.round(rise);c.o.set=Math.round(set);c.o.day=m>=rise&&m<set;}
 add('Misc',{
  proof:{name:'DO/DI Proof',tag:'PROOF',look:'time',mem:true,ins:[['cmd','b','do'],['fb','b','di']],outs:[['alrm','b','alrm'],['hand','b','hand']],par:[MS('t','Feedback delay',60),MS('deb','Debounce',10)],run(c){const s=c.s,p=c.p;s.fb??=c.i.fb?1:0;const d=c.timer('d',(c.i.fb?1:0)!==s.fb);if(d>=p.deb-1e-6&&d>=0){s.fb=c.i.fb?1:0;delete s.d;}const a=c.timer('a',!!c.i.cmd&&!s.fb),h=c.timer('h',!c.i.cmd&&!!s.fb);c.o.alrm=a>=0&&a>=p.t-1e-6;c.o.hand=h>=0&&h>=p.t-1e-6;}},
  counter:{name:'Up/Down Counter',tag:'COUNT',look:'mem',mem:true,ins:[['inc','b','inc'],['dec','b','dec'],['clr','b','clr']],outs:res,par:[],run(c){const up=c.rise('i',c.i.inc),dn=c.rise('d',c.i.dec);c.o.out=c.i.clr?0:Math.max(0,(c.o.out||0)+(up?1:0)-(dn?1:0));}},
  sun:{name:'Sunrise/Sunset',tag:'SUN',look:'ctrl',outs:[['day','b','daylight'],['rise','a','sunrise'],['set','a','sunset']],par:[N('lat','Latitude',33.75,{lo:-65,hi:65}),N('lon','Longitude (west is negative)',-84.38,{lo:-180,hi:180}),N('gmt','Hours from GMT',-5,{lo:-12,hi:14}),B('dst','Daylight saving time',false)],run:sun},
  text:{name:'Text',tag:'TEXT',look:'text',page:'x',par:[E('kind','Type',[['plain','Plain'],['bold','Bold'],['line','Separator']]),S('text','Property Page Text','',{max:300,rows:3,when:p=>p.kind!=='line'}),...SEEN]},
  mtext:{name:'Multi-Text',tag:'M-TEXT',look:'stat',page:'k',ins:[['in','a','']],par:[S('lines','Texts, one per line','Off\nHeating\nCooling',{rows:5,max:760}),...SEEN],run(c){c.o.pv=Math.round(c.i.in);}},
  version:{name:'Version',tag:'VER',look:'text',par:[S('text','Version','1.0',{max:20})]},
 });
 // ---- Custom microblocks, wire tools and figures ----
 const port=(name,tag,dir,kind)=>({name,tag,look:'port',port:dir,kind,par:[]});
 add('Custom',{cia:port('Analog custom input','A IN','in','a'),cib:port('Binary custom input','B IN','in','b'),coa:port('Analog custom output','A OUT','out','a'),cob:port('Binary custom output','B OUT','out','b')});families.pop();
 T.custom={fam:'Custom',name:'Custom Microblock',tag:'',look:'custom',custom:true,par:[]};
 T.label={fam:'Wire',name:'Label',tag:'LABEL',look:'label',label:true,par:[E('dir','Direction',[['out','Output label'],['in','Input label']]),S('text','Label Text','',{max:24})]};
 const PAINT=[['#e8eaed','White'],['#9aa0a6','Gray'],['#f2d22e','Yellow'],['#62b4f0','Blue'],['#6ccf7c','Green'],['#ef8c22','Orange'],['#f0786c','Red']],FIG=[E('color','Color',PAINT,'#9aa0a6')],fig=(name,more=[])=>({name,look:'figure',figure:true,par:[N('w','Width',120,{lo:-4000,hi:4000}),N('h','Height',64,{lo:-4000,hi:4000}),...FIG,...more]});
 add('Figure',{line:fig('Line',[N('sw','Line width',1,{lo:1,hi:6,whole:true})]),rect:fig('Rectangle',[N('sw','Line width',1,{lo:0,hi:6,whole:true}),E('fill','Fill',[['','No fill'],['#1f2937','Dark blue'],['#1f3326','Dark green'],['#3a2a20','Dark brown'],['#2c2c30','Dark gray']])]),ellipse:fig('Ellipse',[N('sw','Line width',1,{lo:0,hi:6,whole:true}),E('fill','Fill',[['','No fill'],['#1f2937','Dark blue'],['#1f3326','Dark green'],['#3a2a20','Dark brown'],['#2c2c30','Dark gray']])])});
 T.note={fam:'Figure',name:'Text figure',look:'figure',figure:true,par:[S('text','Text','Text',{max:200,rows:2}),N('size','Size',12,{lo:8,hi:48,whole:true}),B('bold','Bold'),B('ital','Italics'),E('color','Foreground',PAINT,'#e8eaed')]};
 return {id:'snap',v:1,types:T,families,COLORS,WEEK,UNITS,STATES,ADDR,signal,enth,dewp,wet,occAt,untilChange,
  ctypes:[['ccn','CCN'],['ivu','i-Vu Integrator'],['open','Open (non-PIC)'],['psm','PSM'],['zone','Zone Controller II']],
  // Monday, January 4, 2027, 8:00 AM.
  setup:{start:Date.UTC(2027,0,4,8,0,0),every:1,one:1,comm:true,oat:60,oah:50,oav:true},
  setupFields:[{id:'start',t:'n',lo:0,hi:4e12},MS('every','Step Every',1,{lo:1,hi:60}),MS('one','One Step =',1,{lo:1,hi:86400}),B('comm','Communications Ok',true),N('oat','Outside air temperature',60,{lo:-60,hi:140}),N('oah','Outside air humidity',50,{lo:0,hi:100}),B('oav','Outside air valid',true)]};
})();
