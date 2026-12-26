// The microblocks of the Snap simulator: palette families, nibs, settings, what can be set by hand while simulating, and what each one calculates.
// Names, nibs, settings and behavior follow Carrier's public Microblock Reference v10.0 and Snap 9.0 guide. What those don't state is our own choice, and the Help pages say so.
const SNAP=(()=>{
 const N=(id,label,def,o={})=>({id,label,t:'n',def,...o}),B=(id,label,def=false,o={})=>({id,label,t:'b',def,...o}),E=(id,label,opts,def=opts[0][0],o={})=>({id,label,t:'e',opts,def,...o}),MS=(id,label,def,o={})=>({id,label,t:'ms',def,lo:0,hi:359999,...o}),HM=(id,label,def,o={})=>({id,label,t:'hm',def,lo:0,hi:1439,whole:true,...o}),S=(id,label,def='',o={})=>({id,label,t:'s',def,...o});
 const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v)),neat=v=>Number(v.toFixed(6)),cut=(v,res)=>res>0?neat(Math.trunc(Number((v/res).toPrecision(12)))*res):v,near=(v,res)=>res>0?neat(Math.round(Number((v/res).toPrecision(12)))*res):v,T={},families=[];
 const UNITS=[['','no units'],['°F','°F'],['°C','°C'],['%','%'],['%rh','%rh'],['in/wc','in/wc'],['psi','psi'],['cfm','cfm'],['gpm','gpm'],['ppm','ppm'],['kW','kW'],['A','A'],['V','V'],['min','minutes'],['hr','hours'],['BTU/lb','BTU/lb'],['rpm','rpm'],['Hz','Hz']],STATES=[['onoff','Off / On'],['yesno','No / Yes'],['occ','Unoccupied / Occupied'],['open','Closed / Open'],['alarm','Normal / Alarm'],['run','Stopped / Running']],OFFON=[[0,'Off'],[1,'On']],ONOFF=[[1,'On'],[0,'Off']];
 const TREND=[B('trOn','Enable Trend Log',false,{tab:'Trends'}),MS('trEvery','Sample every',300,{tab:'Trends',lo:1,when:p=>p.trOn}),N('trSize','Max samples',120,{tab:'Trends',lo:10,hi:288,whole:true,when:p=>p.trOn}),B('trStop','Stop When Full',false,{tab:'Trends',when:p=>p.trOn})];
 const ALTEXT=[MS('alDelay','Delay',0,{tab:'Alarms',when:p=>p.alOn}),B('alBackOn','Return Enabled',true,{tab:'Alarms',when:p=>p.alOn}),B('alCrit','Critical',false,{tab:'Alarms',when:p=>p.alOn}),S('alText','Alarm text','',{tab:'Alarms',max:80,when:p=>p.alOn}),S('alBack','Return text','',{tab:'Alarms',max:80,when:p=>p.alOn&&p.alBackOn})];
 const ALHI=[B('alOn','Potential alarm source',false,{tab:'Alarms'}),B('alLoOn','Low Limit Enable',true,{tab:'Alarms',when:p=>p.alOn}),N('alLo','Low Limit',50,{tab:'Alarms',when:p=>p.alOn&&p.alLoOn}),B('alHiOn','High Limit Enable',true,{tab:'Alarms',when:p=>p.alOn}),N('alHi','High Limit',90,{tab:'Alarms',when:p=>p.alOn&&p.alHiOn}),N('alDead','Dead Band',1,{tab:'Alarms',lo:0,when:p=>p.alOn}),...ALTEXT];
 const ALBI=[B('alOn','Potential alarm source',false,{tab:'Alarms'}),E('alWhen','Alarm State',[[1,'Active'],[0,'Inactive']],1,{tab:'Alarms',when:p=>p.alOn}),...ALTEXT];
 const lockA=[B('lock','Lock Present Value',false),N('lockv','Locked at',0,{when:p=>p.lock})],lockB=[B('lock','Lock Present Value',false),E('lockv','Locked at',ONOFF,1,{when:p=>p.lock})],RES=(def=0.1,label='Resolution')=>N('res',label,def,{lo:0}),MINS=[N('mon','Minimum on time (s)',0,{lo:0,hi:86400}),N('moff','Minimum off time (s)',0,{lo:0,hi:86400})];
 const SHOW=[B('show','Show Property Page Text',true),B('edit','Editable',true)],SEEN=[B('show','Show Property Page Text',true)],units=(def='')=>E('unit','Units',UNITS,def),states=E('text','Inactive / Active Text',STATES,'onoff');
 const HARD={group:'Hardware Configuration'},CAL={group:'Input Configuration and Calibration'},OUTC={group:'Output Configuration and Calibration'},HW=(num,o)=>[N('exp','Expander',0,{lo:0,hi:6,whole:true,...HARD}),N('num',num,0,{lo:0,hi:255,whole:true,...HARD,...o})];
 const AITYPES=[['v10','0-10 Volt'],['v5','0-5 Volt'],['ma','0-20 mA'],['ma4','4-20 mA'],['therm','Thermistor 10k'],['rtd','RTD 1000 Ohm'],['rs','RS sensor']],AOTYPES=[['v10','0-10 Volt'],['v2','2-10 Volt'],['v5','0-5 Volt'],['ma4','4-20 mA'],['ma','0-20 mA']],SPAN={v10:[0,10,'V'],v2:[2,10,'V'],v5:[0,5,'V'],ma:[0,20,'mA'],ma4:[4,20,'mA']};
 const signal=(v,p)=>{const s=SPAN[p.io];if(!s||p.max===p.min)return '';const f=clamp((v-p.min)/(p.max-p.min),0,1);return (s[0]+f*(s[1]-s[0])).toFixed(1)+' '+s[2];};

 // ---- What several microblocks share ----
 // The log of a trended value.
 function log(c,v,on=c.p.trOn,every=c.p.trEvery,size=c.p.trSize,stop=c.p.trStop,cov=0){
  const s=c.s;if(!on){s.log=null;return;}s.log??=[];const wait=c.timer('tr',true),last=s.log.at(-1);
  if(!last||(cov?Math.abs(v-last[1])>=cov:wait>=every-1e-6)){if(stop&&s.log.length>=size)return;s.log.push([c.clock,v]);while(s.log.length>size)s.log.shift();s.tr=0;}
 }
 // An alarm goes out after the delay, and its return when the condition is over.
 function alarm(c,bad,state='Off normal',v){
  const p=c.p,s=c.s;if(bad&&s.want!==state){s.want=state;delete s.al;}const wait=c.timer('al',!!bad),text=(t,d)=>(t||d).replace(/\$present_value\$/g,v===undefined?(bad?'On':'Off'):Number(v).toFixed(1)),say=(st,t)=>{if(p.alSend!==false)c.alarm(st,t);};
  if(wait>=(p.alDelay||0)&&wait>=0){if(s.state!==state){s.state=state;say(state,text(p.alText,c.item.name+(v===undefined?' is in alarm.':' is '+Number(v).toFixed(1)+'.')));}}
  else if(s.state&&s.state!=='Normal'&&!bad){s.state='Normal';if(p.alBackOn!==false)say('Normal',text(p.alBack,c.item.name+' is back to normal.'));}s.state??='Normal';
 }
 // The dead band only works on the way back, after the alarm went out.
 function limits(c,v){const p=c.p,s=c.s;if(!p.alOn){delete s.state;return;}const hi=p.alHiOn&&v>p.alHi-(s.state==='High limit'?p.alDead:0),lo=p.alLoOn&&v<p.alLo+(s.state==='Low limit'?p.alDead:0);alarm(c,hi||lo,hi?'High limit':'Low limit',v);}
 const state2=(c,v)=>{if(c.p.alOn)alarm(c,(v?1:0)===c.p.alWhen);else delete c.s.state;},changes=(c,v)=>log(c,v,c.p.trOn,0,c.p.trSize,c.p.trStop,1);
 // Minimum on and off times: once sent, a state stays that long.
 function held(c,v){const s=c.s,p=c.p;v=v?1:0;if(s.hv===undefined){s.hv=v;s.ht=1e9;}else{s.ht+=c.dt;if(v!==s.hv&&s.ht>=(s.hv?p.mon:p.moff)-1e-6){s.hv=v;s.ht=0;}}return s.hv;}
 const add=(fam,list,heads={})=>{families.push([fam,Object.keys(list),heads]);for(const [k,d]of Object.entries(list))T[k]={fam,...d};};
 const day=t=>new Date(t).getUTCDay(),minute=t=>{const d=new Date(t);return d.getUTCHours()*60+d.getUTCMinutes();};

 // ---- Schedules ----
 const WEEK=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],SCHED=[E('mode','Occupancy comes from',[['week','A weekly schedule'],['hand','Set by hand'],['none','No schedule']]),...WEEK.map((d,k)=>B('d'+k,d,k<5,{when:s=>s.mode==='week'})),HM('on','Occupied from',420,{when:s=>s.mode==='week'}),HM('off','until',1080,{when:s=>s.mode==='week'}),E('occ','Now',[[1,'Occupied'],[0,'Unoccupied']],1,{when:s=>s.mode==='hand'}),N('left','Minutes until it changes',60,{lo:0,hi:10080,range:[0,900],when:s=>s.mode==='hand'})];
 const occAt=(s,t)=>{const d=(day(t)+6)%7,m=minute(t),y=(d+6)%7;return s.on<s.off?!!s['d'+d]&&m>=s.on&&m<s.off:(!!s['d'+d]&&m>=s.on)||(!!s['d'+y]&&m<s.off);};
 function untilChange(s,t){const now=occAt(s,t),start=t-(t%864e5);let best=null;for(let k=0;k<9;k++)for(const m of [s.on,s.off,0]){const at=start+k*864e5+m*6e4;if(at>t&&(best===null||at<best)&&occAt(s,at)!==now)best=at;}return best===null?9999:(best-t)/6e4;}
 const planned=c=>c.sim.mode==='none'?[!!c.p.unsch,9999]:c.sim.mode==='hand'?[!!c.sim.occ,c.sim.left]:[occAt(c.sim,c.clock),untilChange(c.sim,c.clock)],CATS=S('cat','Schedule Category','Occupancy',{max:30}),UNS=E('unsch','Unscheduled Value',[[0,'Unoccupied'],[1,'Occupied']],0),OUTS3=[['occ','b','occupied'],['for','a','minutes left'],['ovr','b','override']];
 function clockRun(c){
  const p=c.p,i=c.i;let [occ,left]=planned(c);if(p.ext&&i.ext){occ=!!i.cmd;left=0;}const plan=occ,over=p.ovr?Math.max(0,i.tlo):0;if(over>0){left=occ?Math.max(left,over):over;occ=true;}
  // The override status is on only while the override changes something.
  c.o.ovr=over>0&&!plan;c.o.occ=p.lock?p.lockv:held(c,occ);c.o.for=left;
 }
 // Carrier Schedule: presses on the sensor add override time.
 function carrierRun(c){
  const p=c.p,s=c.s,[plan,till]=planned(c),turned=s.plan!==undefined&&s.plan!==plan,tlo=c.item.t==='cschedo',most=tlo?p.most:9999;s.left=Math.max(0,(s.left||0)-(c.first?0:c.dt/60));
  if(turned&&plan)s.cont=false;if(turned&&!plan)s.out=false;
  for(const m of c.cmd){
   if(m==='hold'){if(p.force&&plan)s.out=true;continue;}if(s.out){s.out=false;continue;}if(s.cont){s.cont=false;s.left=0;continue;}if(plan&&!(tlo&&p.during))continue;
   if(!tlo&&p.second&&s.left>0)s.left=0;else if(tlo&&p.cont&&s.left>=most-1e-6)s.cont=true;else s.left=Math.min(most,s.left+p.each);
  }
  if(s.cont)s.left=most;s.plan=plan;const over=s.left>0,occ=s.out?false:plan||over;c.o.ovr=s.out||(over&&!plan);c.o.occ=p.lock?p.lockv:held(c,occ);c.o.for=over&&!s.out?plan?Math.max(till,s.left):s.left:till;
 }
 // Buttons of a zone sensor: presses add time, up to a maximum.
 const PRESS=[['press','Press the override button'],['cancel','Hold to cancel']],OVER=[N('each','Increment (minutes)',30,{lo:0,hi:546}),N('most','Maximum Duration (minutes)',240,{lo:0,hi:546}),B('cont','Allow Continuous',false)];
 function sensor(c){
  const p=c.p,s=c.s,occ=!!c.i.occ,back=s.occ===true&&!occ,start=s.occ===false&&occ;s.left=Math.max(0,(s.left||0)-(c.first?0:c.dt/60));if(start)s.cont=false;
  for(const m of c.cmd)if(m==='cancel'){s.left=0;s.cont=false;}else if(m==='press'){if(p.cont&&s.left>=p.most-1e-6)s.cont=true;else s.left=Math.min(p.most,s.left+p.each);}if(s.cont)s.left=p.most;
  // The adjustment is kept until someone moves the slider again, or until the reset.
  if(s.adj===undefined||c.sim.adj!==s.slide)s.adj=c.sim.adj;s.slide=c.sim.adj;if(p.reset&&back)s.adj=0;
  c.o.zt=p.lock?p.lockv:near(c.sim.v,p.res);c.o.adj=clamp(s.adj,-p.lim,p.lim);c.o.ovr=s.left;s.occ=occ;s.back=back;limits(c,c.o.zt);log(c,c.o.zt);
 }

 // ---- Setpoints and zone colors ----
 const COLORS=[[0,'Purple: no communication','#8a4fc0'],[1,'Gray: unoccupied','#999999'],[2,'Red: heating alarm','#ff0000'],[3,'Dark blue: maximum heating','#0000ff'],[4,'Light blue: moderate heating','#33ccff'],[5,'Green: at setpoint','#00cc00'],[6,'Light green: free cooling','#33ff33'],[7,'Yellow: moderate cooling','#ffff00'],[8,'Orange: maximum cooling','#ff9900'],[9,'Red: cooling alarm','#ff0000'],[10,'White: occupied','#ffffff'],[13,'Coral: program error','#ff8a80'],[14,'Charcoal: controller stopped','#444a50']];
 // A band starts as soon as the zone passes its limit. On the way back the zone has to pass the limit by the hysteresis.
 function band(s,name,zone,limits,dir,hyst){let n=limits.filter(x=>dir*(zone-x)>0).length;for(let k=Math.min(s[name]||0,limits.length);k>n;k--)if(dir*(zone-limits[k-1])>-hyst){n=k;break;}s[name]=n;return n;}
 function colorOf(c,zone,ht,cl,on){
  const p=c.p,s=c.s,hi=band(s,'hi',zone,[cl,cl+p.yel,cl+p.yel+p.org],1,p.hyst),lo=band(s,'lo',zone,[ht,ht-p.lbl,ht-p.lbl-p.dbl],-1,p.hyst),free=p.free>0&&on?band(s,'fg',zone,[cl-p.free],1,p.hyst):s.fg=0;
  return [hi?[7,8,9][hi-1]:lo?[4,3,2][lo-1]:free?6:on?5:1,hi>0,lo>0];
 }
 function spRun(c){
  const p=c.p,i=c.i,s=c.s,link=p.alink&&!!i.usesl,occ=!!(link?i.lom:i.occ),mins=link?i.lfor:i.for,zone=link?i.lzone:i.zone,[ho,co,HU,CU]=link?[i.lohs,i.locs,i.luhs,i.lucs]:[p.hs,p.cs,p.uh,p.uc],level=(pin,k)=>p.dem?[0,p[k+1],p[k+2],p[k+3]][clamp(Math.round(i[pin]),0,3)]:0;
  // The adjustment made on a ZS sensor works only while the zone is occupied.
  if(s.adj===undefined||c.sim.adj!==s.slide)s.adj=c.sim.adj||0;s.slide=c.sim.adj;if(s.occ&&!occ&&p.clr)s.adj=0;const lim=p.spadj?Math.abs(i.spadj):p.slim,mine=p.rnet&&!(p.adji&&i.adji)?clamp(s.adj,-lim,lim):0;
  const HO=ho-level('hdem','hd')+(p.adj?i.hadj:0)+mine,CO=co+level('cdem','cd')+(p.adj?i.cadj:0)+mine,gap=Math.max(2*p.hyst,p.minsp?i.minsp:0),apart=(h,k,h0,k0)=>k-h>=gap?[h,k]:h0>k0?[(h+k-gap)/2,(h+k+gap)/2]:[h,h+gap];
  for(const [k,typed]of [['hc',p.hcap],['cc',p.ccap]])if(s[k+'0']!==typed){s[k+'0']=typed;s[k]=typed;}const hcap=p.learn?s.hc:p.hcap,ccap=p.learn?s.cc:p.ccap;
  let ht=occ?HO:HU,cl=occ?CO:CU,start=false;
  if(p.ostart&&!occ&&mins>0){
   const t=mins/60,mid=c.metric?18.3:65,far=(cap,des,pct)=>(des===mid?1:Math.max(0,(i.oat-des)/(mid-des)))*cap*(p.cap?i[pct]/100:1);
   const ramp=(U,O,rate)=>{const dir=Math.sign(O-U),span=Math.abs(O-U);if(!dir)return U;const h2=(12-Math.min(t,12))/12*span,h3=clamp(Math.min(h2,span-t*rate),0,span);return U+dir*(h3+h3*(1-h3/span));};
   if(!i.hosi)ht=ramp(HU,HO,far(hcap,p.hdes,'hcapp'));if(!i.cosi)cl=ramp(CU,CO,far(ccap,p.cdes,'ccapp'));start=Math.abs(ht-HU)>0.005||Math.abs(cl-CU)>0.005;
  }
  [ht,cl]=occ?apart(ht,cl,ho,co):apart(ht,cl,HU,CU);
  // Learning: judged when the zone becomes occupied. A side counts when the zone was beyond its setpoint during the start.
  if(p.learn){
   if(s.occ===false&&occ&&s.busy&&!i.lrni)for(const [k,seen,hit,list]of [['hc','hn','hy',[2,3,4]],['cc','cn','cy',[7,8,9]]]){if(!s[seen])continue;if(s[hit])s[k]+=p.a5;else if(list.includes(s.color))s[k]=Math.max(0.0625,s[k]-p['a'+s.color]);}
   if(occ||!start){s.busy=s.hn=s.hy=s.cn=s.cy=false;}else{s.busy=true;if(zone<ht)s.hn=true;else if(s.hn)s.hy=true;if(zone>cl)s.cn=true;else if(s.cn)s.cy=true;}
  }
  const [color,hot,cold]=colorOf(c,zone,ht,cl,occ||start);s.color=color;s.occ=occ;s.start=start;Object.assign(c.o,{color,ht,cl,ns:!occ&&!start&&(hot||cold),hcap,ccap,oh:p.hs,oc:p.cs,uh:p.uh,uc:p.uc});
 }
 const BANDS=[N('free','Light green',0,{lo:0,group:'Color bands (degrees)'}),N('yel','Yellow',2,{lo:0.1,group:'Color bands (degrees)'}),N('org','Orange',2,{lo:0.1,group:'Color bands (degrees)'}),N('lbl','Light blue',2,{lo:0.1,group:'Color bands (degrees)'}),N('dbl','Dark blue',2,{lo:0.1,group:'Color bands (degrees)'}),N('hyst','Color Change Hysteresis',0.5,{lo:0,hi:5,group:'Color bands (degrees)'})],FOUR=[N('cs','Occupied Cooling',76,{group:'Setpoints'}),N('hs','Occupied Heating',70,{group:'Setpoints'}),N('uc','Unoccupied Cooling',90,{group:'Setpoints'}),N('uh','Unoccupied Heating',55,{group:'Setpoints'})];
 const setpointOf=(name,tag,more={})=>({name,tag,look:'setpt',page:'s',mem:true,
  ins:p=>[...(p.ostart?[['oat','a','OAT']]:[]),['occ','b','OCC'],['for','a','FOR'],['zone','a','ZONE'],...(p.dem?[['hdem','a','HDEM'],['cdem','a','CDEM']]:[]),...(p.adj?[['hadj','a','HADJ'],['cadj','a','CADJ']]:[]),...(p.adji?[['adji','b','ADJI']]:[]),...(p.minsp?[['minsp','a','MINSP']]:[]),...(p.ostart?[['hosi','b','HOSI'],['cosi','b','COSI']]:[]),...(p.cap?[['hcapp','a','HCAP%'],['ccapp','a','CCAP%']]:[]),...(p.learn?[['lrni','b','LRNI']]:[]),...(p.alink?[['usesl','b','USESL'],['lfor','a','L FOR'],['lzone','a','L ZONE'],['lom','b','L OM'],['lohs','a','L OHS'],['locs','a','L OCS'],['luhs','a','L UHS'],['lucs','a','L UCS']]:[]),...(p.spadj?[['spadj','a','SPADJ']]:[])],
  outs:p=>[['color','a','color'],['ht','a','HT'],['cl','a','CL'],...(p.nsb?[['ns','b','NS']]:[]),...(p.learn?[['hcap','a','HCAP'],['ccap','a','CCAP']]:[]),...(p.zlink?[['oh','a','OH'],['oc','a','OC'],['uh','a','UH'],['uc','a','UC']]:[])],
  par:[units('°F'),...FOUR,...BANDS,...[['cd','Cooling'],['hd','Heating']].flatMap(([k,l])=>[1,2,4].map((d,n)=>N(k+(n+1),l+' Demand'+(n+1),d,{lo:0,group:'Demand offsets (degrees)',when:p=>p.dem}))),
   ...[N('hcap','Heating Capacity (degrees per hour)',5,{lo:0,hi:120}),N('ccap','Cooling Capacity (degrees per hour)',5,{lo:0,hi:140}),N('hdes','Heating Design Temperature',0),N('cdes','Cooling Design Temperature',100)].map(f=>({...f,group:'Optimal Start',when:p=>p.ostart})),
   ...[[2,'Red, heating'],[3,'Dark blue'],[4,'Light blue'],[5,'Green'],[7,'Yellow'],[8,'Orange'],[9,'Red, cooling']].map(([n,l])=>N('a'+n,l,0.06,{lo:0,hi:10,group:'Learning adjustment (degrees per hour)',when:p=>p.ostart&&p.learn})),
   B('rnet','Enable Rnet',false,{tab:'Rnet'}),N('slim','Setpoint Adjust Limit (+/-)',2,{lo:0,hi:20,tab:'Rnet',when:p=>p.rnet&&!p.spadj}),B('clr','Clear adjustment on transition to unoccupied',false,{tab:'Rnet',when:p=>p.rnet}),
   ...[['ostart','Optimal Start'],['learn','Learning Adaptive Optimal Start'],['dem','Demand Limiting'],['adj','Setpoint Adjust Inputs'],['adji','Inhibit Setpoint Adjust from ZS'],['spadj','Setpoint Adjust Limit (+/-)'],['minsp','Minimum Setpoint Separation'],['cap','Capacity Limit'],['nsb','Night Setback'],['zlink','Zone Linkage'],['alink','Air Source Linkage']].map(([k,l])=>B(k,l,false,{tab:'Optional'})),...SEEN],
  sim:p=>p.rnet?[N('adj','Adjustment on the ZS sensor',0,{range:[-10,10]})]:[],
  placed(prog,item){if(prog.metric)Object.assign(item.p,{unit:'°C',hs:21,cs:24,uh:13,uc:32,hyst:0.3,yel:1,org:1,lbl:1,dbl:1,hdes:-18,cdes:38,hcap:2.8,ccap:2.8,cd1:0.5,cd2:1,cd3:2,hd1:0.5,hd2:1,hd3:2,...item.p});},run:spRun,...more});

 // ---- Carrier ----
 // The program talks to one CCN controller. LINK in a path stands for it.
 const PATH=/^ccn:\/\/link(\/[a-z0-9_]{1,8}(:\d+)?){2}(@([1-9]|1[0-5]))?$/i,CCN=[B('com','Com Enabled',true),S('path','Path','CCN://LINK/table/point',{max:80,wide:true})],OKS=E('ok','The other device',[[1,'Answers'],[0,'Does not answer']],1);
 function ccnRead(c){
  const p=c.p,s=c.s,L=c.peers(['ccn'])[0],bad=!L?'There is no Device microblock in the program':!p.com?'Com Enabled is off':!PATH.test(p.path)?'Check the path: CCN://LINK/table/point':'';const due=c.timer('due',true);
  if(s.v===undefined||due>=(L?.p.rate||60)-1e-6||bad){s.due=0;s.gone=!!bad||!L.sim.ok||!c.setup.comm;if(!s.gone)s.v=c.sim.v;else s.v??=c.sim.v;}s.note=bad||(s.gone?'No communication, default value':'');return p.lock?p.lockv:s.gone?p.def:s.v;
 }
 add('Carrier',{
  ccn:{name:'CCN Controller',tag:'Device',look:'ccn',mem:true,single:true,outs:[['comm','b','comm']],par:[MS('rate','Refresh Time',60,{lo:1}),N('bus','Bus',0,{lo:0,hi:239,whole:true}),N('elem','Element',1,{lo:1,hi:239,whole:true}),N('lim','Comm error limit',3,{lo:1,hi:99,whole:true})],sim:()=>[E('ok','The CCN controller',OKS.opts,1)],run(c){const s=c.s,ok=!!c.sim.ok&&c.setup.comm;if(s.t===undefined){s.t=0;s.bad=ok?0:c.p.lim;}else{s.t+=c.dt;while(s.t>=c.p.rate-1e-6){s.t-=c.p.rate;s.bad=ok?0:s.bad+1;}}c.o.comm=s.bad<c.p.lim;}},
  cbv:{name:'Carrier Binary Value',tag:'CBV',look:'cpt',page:'v',outs:[['out','b','']],par:[states,...CCN,E('def','Default Value',OFFON,0),...SEEN],sim:()=>[E('v','Value in the CCN device',OFFON,0)],run(c){c.o.out=ccnRead(c);}},
  cav:{name:'Carrier Analog Value',tag:'CAV',look:'cpt',page:'v',outs:[['out','a','']],par:[...CCN,N('def','Default Value',0),RES(0.1,'Display resolution'),...SEEN],sim:()=>[N('v','Value in the CCN device',55,{range:[0,120]})],run(c){c.o.out=cut(ccnRead(c),c.p.res);}},
  cbp:{name:'Carrier Binary Point',tag:'CBP',look:'cpt',page:'v',outs:[['out','b','']],par:[states,...CCN,E('def','Default Value',OFFON,0),...lockB,...SEEN,...ALBI,...TREND],sim:()=>[E('v','Value in the CCN device',OFFON,0)],run(c){c.o.out=ccnRead(c);state2(c,c.o.out);changes(c,c.o.out);}},
  cap:{name:'Carrier Analog Point',tag:'CAP',look:'cpt',page:'v',outs:[['out','a','']],par:[units(''),...CCN,N('def','Default Value',0),RES(0.1,'Display resolution'),...lockA,...SEEN,...ALHI,...TREND],sim:p=>[N('v','Value in the CCN device',55,{range:[0,120],unit:p.unit})],run(c){c.o.out=cut(ccnRead(c),c.p.res);limits(c,c.o.out);log(c,c.o.out);}},
  calarm:{name:'BACnet CCN Alarm',tag:'CALARM',look:'calarm',outs:[['active','b','active']],page:'v',par:[S('aid','Alarm ID','SPT',{max:16}),B('all','Accept All Alarms',false),states,B('alSend','Alarm Enabled?',true,{tab:'Alarms'}),B('alBackOn','Return Enable',true,{tab:'Alarms'}),S('alText','Alarm text','',{tab:'Alarms',max:80}),S('alBack','Return text','',{tab:'Alarms',max:80}),...SEEN],cmds:p=>[['alarm','Alarm from '+p.aid],['back',p.aid+' returns to normal'],['other','Alarm from another point']],
   run(c){const p=c.p,s=c.s;for(const m of c.cmd)if(m==='alarm')s.on=true;else if(m==='back')s.on=false;alarm(c,!!s.on,'Off normal');const pulse=p.all&&c.cmd.includes('other');if(pulse&&p.alSend)c.alarm('Off normal','Another CCN point is in alarm.');c.o.active=!!s.on||pulse;}},
  csched:{name:'Carrier Schedule',tag:'occ',look:'clock',page:'o',mem:true,outs:OUTS3,par:[CATS,N('nr','CCN Schedule Number',1,{lo:1,hi:99,whole:true}),B('group','Group schedule overrides?',false),...MINS,N('each','Timed override minutes',60,{lo:0,hi:9999}),B('second','Second press cancels override',true),...SEEN],sim:()=>SCHED,cmds:[['press','Press the override button']],run:carrierRun},
  cschedo:{name:'Carrier Schedule with TLO and Override Status',tag:'ovr+ occ',look:'clock',page:'o',mem:true,outs:OUTS3,par:[CATS,N('nr','CCN Schedule Number',1,{lo:1,hi:99,whole:true}),UNS,...lockB,...MINS,N('each','Increment (minutes)',30,{lo:0,hi:960,tab:'Rnet'}),N('most','Maximum Duration (minutes)',240,{lo:0,hi:960,tab:'Rnet'}),B('cont',"Allow 'Continuous' Override",false,{tab:'Rnet'}),B('force','Allow Force Unoccupied',false,{tab:'Rnet'}),B('during','Allow TLO Set During Occupied',false,{tab:'Rnet'}),...SEEN],sim:()=>SCHED,cmds:[['press','Press the button on the ZS sensor'],['hold','Hold it for 3 seconds']],run:carrierRun},
  ccnspc:{name:'Zone Setpoint for Integration',tag:'Spt',look:'setpt',page:'s',ins:[['occ','b','OCC'],['zone','a','ZONE'],['hti','a','HT'],['cli','a','CL']],outs:[['color','a','color'],['co','a','CO'],['cu','a','CU'],['ho','a','HO'],['hu','a','HU']],par:[units('°F'),...FOUR,...BANDS,...SEEN],run(c){const p=c.p,i=c.i;Object.assign(c.o,{color:colorOf(c,i.zone,i.hti,i.cli,!!i.occ)[0],co:p.cs,cu:p.uc,ho:p.hs,hu:p.uh,ht:i.hti,cl:i.cli});}},
  csp:setpointOf('Carrier Setpoint','Spt C'),
  ctext:{name:'Carrier Text Display',tag:'CText',look:'cpt',page:'c',par:[S('path','Path','CCN://LINK/table/point',{max:80,wide:true}),B('com','Communications Enabled',true),...SEEN],sim:()=>[S('v','Text in the CCN device','Cooling',{max:24})],run(c){c.s.text=c.p.com&&PATH.test(c.p.path)&&c.setup.comm?c.sim.v:'';}},
 });
 // ---- Inputs, outputs, zone sensors and airflow ----
 const temp=p=>/^(therm|rtd|rs)$/.test(p.io),aiRange=p=>temp(p)?p.unit==='°C'?[-20,60]:[0,120]:[Math.min(p.min,p.max),Math.max(p.min,p.max)],VAL=[N('min','Minimum Value',0,OUTC),N('max','Maximum Value',100,OUTC),{...RES(),...OUTC}];
 const AHU=['','Off','Warmup','Heat','Cool','Freecool','Pressure','Evac','Vent'],TERM={1:'Off',2:'Heat',3:'Warmup',4:'Vent',6:'Cool',7:'Dehumidification',8:'Reheat',9:'Pressurize',10:'Evac',12:'Zone IAQ',13:'Test and Balance'},drive=(s,to,c,travel)=>{s.pos??=0;s.pos=clamp(s.pos+Math.sign(to-s.pos)*Math.min(Math.abs(to-s.pos),(c.first?0:c.dt)/Math.max(1,travel)*100),0,100);return s.pos;};
 function airflow(c){
  const p=c.p,i=c.i,s=c.s,min=i.occ?p.omin:p.umin,part=(v,max)=>min+v/100*(max-min);let sp=i.hm?p.sup?part(i.htg,p.hmax):min:part(i.clg,p.cmax);if(i.auxin>0)sp=Math.max(i.hm?p.hmax*i.htg/100:0,p.amin,min,i.hm?0:sp);if(p.lsp)sp=p.lspv;
  const full=p.k*Math.sqrt(Math.max(0,c.sim.press));s.pos??=0;let flow=s.pos/100*full;const need=full?(sp-flow)/full*p.travel:0;if(p.lpos)drive(s,p.lposv,c,p.travel);else if(Math.abs(need)>=1&&!c.first)s.pos=clamp(s.pos+Math.sign(need)*Math.min(Math.abs(need),c.dt)/p.travel*100,0,100);flow=s.pos/100*full;
  Object.assign(c.o,{fano:i.fan,aux:i.auxin,flow,sp,pos:s.pos});limits(c,flow);log(c,flow);
 }
 // Pressure dependent boxes: the table of the reference. Terminal types and heat types have no published numbers, so these are ours.
 function airpd(c){
  const p=c.p,i=c.i,mode=Math.round(i.ahu),type=clamp(Math.round(i.tt),0,2),aux=i.ht>0,cool=Math.max(i.clg,i.rh,i.iaq),heat=i.vav?i.htg:i.auxin,need=heat>0&&heat>=cool?'h':cool>0?'c':'',at=(v,a,b)=>a+clamp(v,0,100)/100*(b-a),series=type===1;let pos=null,tm=1,am=0,on=false,fan=false;
  if(mode===4||mode===5){am=1;if(need==='h'){tm=aux&&!type?8:2;pos=aux&&!type?p.rmin:p.cmin;on=aux;fan=aux?type>0:series;}else{tm=6;pos=need?at(cool,p.cmin,p.cmax):p.cmin;fan=series;}}
  else if(mode===2||mode===3){am=2;tm=2;pos=need==='h'?at(heat,p.hmin,p.hmax):p.hmin;on=need==='h'&&aux;fan=need==='h'?type>0:series;}
  else if(mode===8){am=3;tm=4;pos=p.vent;fan=series;}else if(mode===6){am=1;tm=9;pos=p.cmax;on=need==='h'&&aux;fan=series;}else if(mode===7){tm=10;pos=0;}
  else if(need==='h'&&aux&&type){tm=2;on=fan=true;if(type===2)pos=0;}
  c.s.pos??=0;if(p.lpos)pos=p.lposv;if(pos!==null)drive(c.s,pos,c,p.travel);Object.assign(c.o,{fano:i.fan&&fan,aux:on?i.auxin:0,tm,am,he:on,pos:c.s.pos});c.s.note=(TERM[tm]||'')+(AHU[mode]?', air handler: '+AHU[mode]:', air handler: no mode');
 }
 add('I/O Pts',{
  ai:{name:'BACnet Analog Input',tag:'AI',look:'point',io:'ai',page:'v',outs:[['out','a','']],par:[units('°F'),...HW('Input Number'),E('io','Input Type',AITYPES,'therm',HARD),{...RES(0.1,'Input Resolution'),...CAL},N('min','Scaling Range Minimum',0,{...CAL,when:p=>!temp(p)}),N('max','Scaling Range Maximum',100,{...CAL,when:p=>!temp(p)}),...lockA,...SEEN,...ALHI,...TREND],
   sim:p=>[N('v','Sensor reads',temp(p)?p.unit==='°C'?21:70:0,{range:aiRange(p),unit:p.unit})],signal:(v,p)=>signal(v,p),
   // The input is rounded, and moves again only after the sensor has moved by a whole step.
   run(c){const p=c.p,s=c.s;if(s.v===undefined||s.res!==p.res||Math.abs(c.sim.v-s.v)>=p.res-1e-9){s.v=near(c.sim.v,p.res);s.res=p.res;}const v=p.lock?p.lockv:s.v;c.o.out=v;limits(c,v);log(c,v);}},
  bi:{name:'BACnet Binary Input',tag:'BI',look:'point',io:'bi',page:'v',outs:[['out','b','']],par:[states,...HW('Input Number'),E('pol','Polarity',[[0,'Normal'],[1,'Reversed']],0,HARD),...lockB,...SEEN,...ALBI,...TREND],
   sim:()=>[E('v','Contact',[[0,'Open'],[1,'Closed']],0)],run(c){const p=c.p,v=p.lock?p.lockv:+((c.sim.v?1:0)!==p.pol);c.o.out=v;state2(c,v);changes(c,v);}},
  tlo:{name:'Timed Local Override',tag:'tlo',look:'point',io:'bi',page:'v',outs:[['out','a','minutes']],par:[...HW('Input Number'),E('mode','Method',[['pulse','Pulse Input'],['mech','Mechanical Input'],['fixed','Fixed Width Input']],'pulse'),N('each','Each pulse (minutes)',30,{lo:0,hi:546,when:p=>p.mode==='pulse'}),N('hold','Cancel override if input closed for > (s)',5,{lo:0,hi:60,when:p=>p.mode==='pulse'}),N('shut','Input Closed (minutes)',90,{lo:0,hi:546,when:p=>p.mode==='mech'}),N('width','Each pulse (minutes)',90,{lo:0,hi:546,when:p=>p.mode==='fixed'}),N('most','Maximum Value (minutes)',90,{lo:0,hi:546}),RES(),...lockA,...SEEN],
   sim:p=>p.mode==='mech'?[E('v','Input',[[0,'Open'],[1,'Closed']],0)]:[],cmds:p=>p.mode==='mech'?[]:p.mode==='fixed'?[['press','Press the button']]:[['press','Press the button'],['cancel','Hold to cancel']],
   run(c){const p=c.p,s=c.s;s.left=Math.max(0,(s.left||0)-(c.first?0:c.dt/60));if(p.mode==='mech')s.left=c.sim.v?Math.min(p.shut,p.most):0;else for(const m of c.cmd)if(m==='press')s.left=p.mode==='fixed'?Math.min(p.width,p.most):Math.min(p.most,s.left+p.each);else if(m==='cancel'&&p.mode==='pulse')s.left=0;c.o.out=p.lock?p.lockv:near(s.left,p.res);}},
  pulse:{name:'Pulse to Analog Input',tag:'PULSE',look:'point',io:'bi',page:'v',outs:[['out','a','']],par:[units(''),...HW('Input Number'),N('gain','Gain',10),N('win','Pulse Window (minutes)',30,{lo:1,hi:120,whole:true}),RES(),...lockA,...SEEN,...ALHI,...TREND],
   sim:()=>[N('v','Pulses per minute',4,{lo:0,hi:240,range:[0,60]})],run(c){const p=c.p,s=c.s;s.q??=[];s.n??=0;s.at??=0;let left=c.first?0:c.dt;while(left>1e-9){const go=Math.min(left,60-s.at);s.n+=c.sim.v*go/60;s.at+=go;left-=go;if(s.at>=60-1e-6){s.q.push(s.n);s.n=s.at=0;}}while(s.q.length>p.win)s.q.shift();const v=p.lock?p.lockv:near(s.q.reduce((a,b)=>a+b,0)/p.win*p.gain,p.res);c.o.out=v;limits(c,v);log(c,v);}},
  ao:{name:'BACnet Analog Output',tag:'AO',look:'point',io:'ao',page:'v',ins:[['in','a','']],par:[units('%'),...HW('Output Number'),E('io','Actuator Type',AOTYPES,'v10',HARD),...VAL,...lockA,...SEEN,...ALHI,...TREND],
   signal:(v,p)=>signal(v,p),run(c){const p=c.p,v=p.lock?p.lockv:cut(c.i.in,p.res);c.o.pv=v;limits(c,v);log(c,v);}},
  bo:{name:'BACnet Binary Output',tag:'BO',look:'point',io:'bo',page:'v',ins:[['in','b','']],par:[states,...HW('Output Number'),E('pol','Polarity',[[0,'Normal'],[1,'Reversed']],0,HARD),...MINS,...lockB,...SEEN,...TREND],
   signal:(v,p)=>(v?1:0)!==p.pol?'relay energized':'relay off',run(c){const p=c.p,v=p.lock?p.lockv:held(c,c.i.in);c.o.pv=v;changes(c,v);}},
  motor:{name:'Floating Motor',tag:'MOTOR',look:'point',io:'bo',page:'v',ins:[['in','a','']],par:[N('exp','Expander',0,{lo:0,hi:6,whole:true,...HARD}),N('num','Open: Output Number',0,{lo:0,hi:255,whole:true,...HARD}),N('num2','Close: Output Number',0,{lo:0,hi:255,whole:true,...HARD}),...VAL,MS('travel','Full travel time is',120,{hi:3240,...OUTC}),MS('pulse','Min Pulse Width',2,OUTC),B('keep','Maintain contact closure at 0/100 %',false,OUTC),...lockA,...SEEN],
   signal:(v,p,s)=>s.dir>0?'opening':s.dir<0?'closing':'stopped',
   run(c){const p=c.p,s=c.s,want=p.lock?p.lockv:cut(c.i.in,p.res),to=p.max===p.min?0:clamp((want-p.min)/(p.max-p.min)*100,0,100),T=p.travel;if(!T){c.warn('Set the full travel time.');c.o.pv=0;s.dir=0;return;}
    if(c.first){s.pos=0;s.left=T;s.dir=-1;s.boot=true;s.at=0;}
    if(!s.boot&&s.to!==to){const need=Math.abs(to-s.pos)/100*T;if(to===0||to===100){s.left=need+T;s.dir=to?1:-1;}else if(need>=1&&need>=p.pulse){s.left=need;s.dir=to>s.pos?1:-1;}else s.left=s.left||0;if(s.left)s.to=to;}
    let dt=c.first?0:c.dt;const go=Math.min(dt,s.left);s.pos=clamp(s.pos+s.dir*go/T*100,0,100);s.left-=go;if(s.left<=1e-9){s.left=0;if(s.boot){s.boot=false;s.to=0;}if(!(p.keep&&(s.pos===0||s.pos===100)&&(to===s.pos)))s.dir=0;}c.o.pv=p.min+s.pos/100*(p.max-p.min);}},
  pwm:{name:'Pulse-Width Output',tag:'PWM',look:'point',io:'bo',page:'v',ins:[['in','a','']],par:[...HW('Output Number'),...VAL,N('m0','Pulse Duration Minimum (s)',1,{lo:0.1,hi:3600,...OUTC}),N('m1','Additional % x (s)',14,{lo:0,hi:3600,...OUTC}),N('rmin','Pulse Refresh Time Minimum (s)',20,{lo:0,hi:86400,...OUTC}),N('rmax','Pulse Refresh Time Maximum (s)',25,{lo:0,hi:86400,...OUTC}),...lockA,...SEEN],
   signal:(v,p,s)=>s.left>0?'pulse on':'pulse off',run(c){const p=c.p,s=c.s,v=p.lock?p.lockv:c.i.in,part=p.max===p.min?0:clamp((v-p.min)/(p.max-p.min),0,1),dt=c.first?0:c.dt;s.left=Math.max(0,(s.left||0)-dt);s.since=(s.since??1e9)+dt;const moved=s.v===undefined||Math.abs(v-s.v)>p.res+1e-9;
    if(c.first||(moved&&s.since>=p.rmin-1e-6)||(p.rmax&&s.since>=p.rmax-1e-6)){s.len=p.m0+p.m1*part;s.left=s.len;s.since=0;s.v=v;}if(p.rmin<p.m0+p.m1)c.warn('A new pulse can start before the old one ends. Raise the minimum refresh time.');else if(p.rmax<=p.rmin)c.warn('The maximum refresh time should be longer than the minimum.');c.o.pv=v;c.o.len=s.len;}},
  rs:{name:'RS Zone Sensor',tag:'RS',look:'point',page:'v',ins:p=>[['ht','a','HTSP'],['cl','a','CLSP'],['occ','b','OCC'],...(p.oat?[['oat','a','OAT']]:[]),...(p.alrm?[['alrm','b','ALARM']]:[])],outs:[['zt','a','ZONE'],['adj','a','SP ADJ'],['ovr','a','OVRDE']],par:[units('°F'),N('lim','Max adjust = +/-',2,{lo:0,hi:15}),B('reset','Reset setpoint adjust to zero when unoccupied',false),...OVER,RES(),B('oat','OAT',false,{tab:'Optional'}),B('alrm','ALARM',false,{tab:'Optional'}),...lockA,...SEEN,...ALHI,...TREND],
   sim:p=>[N('v','Zone temperature',p.unit==='°C'?22:72,{range:p.unit==='°C'?[10,35]:[50,95],unit:p.unit}),N('adj','Setpoint adjustment',0,{range:[-p.lim,p.lim]})],cmds:PRESS,run:sensor},
  rsf:{name:'RS Zone Sensor with Fan Control',tag:'RS-F',look:'point',page:'v',ins:p=>[['ht','a','HTSP'],['cl','a','CLSP'],['occ','b','OCC'],['fan','b','FAN'],...[['oat','a','OAT'],['alrm','b','ALARM'],['ai1','a','AI1'],['ai2','a','AI2'],['bi1','b','BI1'],['bi2','b','BI2']].filter(([k])=>p[k])],outs:[['zt','a','ZONE'],['adj','a','SP ADJ'],['ovr','a','OVRDE'],['fano','a','FAN'],['mode','a','MODE']],
   par:[units('°F'),N('lim','Max adjust = +/-',2,{lo:0,hi:15}),B('reset','Reset setpoint adjust to zero when unoccupied',false),...OVER,RES(),N('speeds','Number of speeds',3,{lo:0,hi:4,whole:true,group:'Fan and mode buttons'}),E('dir','Order of speeds',[['wrap','0, 1, 2, 3, 0, 1 ...'],['bounce','0, 1, 2, 3, 2, 1, 0 ...']],'wrap',{group:'Fan and mode buttons'}),B('auto','Only Allow Auto on Unoccupied',false,{group:'Fan and mode buttons'}),N('modes','Modes Available',1,{lo:0,hi:16,whole:true,group:'Fan and mode buttons'}),B('mreset','Reset Mode During Unoccupied',false,{group:'Fan and mode buttons'}),N('mto','Reset Mode to',0,{lo:0,hi:16,whole:true,group:'Fan and mode buttons',when:p=>p.mreset}),...[['oat','OAT'],['alrm','ALARM'],['ai1','AI1'],['ai2','AI2'],['bi1','BI1'],['bi2','BI2']].map(([k,l])=>B(k,l,false,{tab:'Optional'})),...lockA,...SEEN,...ALHI,...TREND],
   sim:p=>[N('v','Zone temperature',p.unit==='°C'?22:72,{range:p.unit==='°C'?[10,35]:[50,95],unit:p.unit}),N('adj','Setpoint adjustment',0,{range:[-p.lim,p.lim]})],cmds:[...PRESS,['fan','Press FAN'],['mode','Press MODE']],
   run(c){sensor(c);const p=c.p,s=c.s;s.fan??=0;s.up??=1;s.mode??=0;if(s.back){if(p.auto)s.fan=0;if(p.mreset)s.mode=p.mto;}for(const m of c.cmd){if(m==='fan'&&p.speeds&&!(p.auto&&!c.i.occ)){if(p.dir==='wrap')s.fan=(s.fan+1)%(p.speeds+1);else{if(s.fan>=p.speeds)s.up=-1;if(s.fan<=0)s.up=1;s.fan+=s.up;}}if(m==='mode')s.mode=(s.mode+1)%(p.modes+1);}c.o.fano=Math.min(s.fan,p.speeds);c.o.mode=s.mode;}},
  airflow:{name:'Airflow Control',tag:'AirFlw',look:'flow',page:'f',mem:true,ins:[['occ','b','OCCUPIED'],['hm','b','HEAT MODE'],['clg','a','COOLING %'],['htg','a','HEATING %'],['fan','b','FAN'],['auxin','a','AUX HEAT']],outs:[['fano','b','FAN'],['aux','a','AUX HEAT'],['flow','a','ACTUAL FLOW'],['sp','a','FLOW SETPT'],['pos','a','DAMPER POS']],
   par:[N('cmax','Cooling Max Airflow',1000,{lo:0,hi:20000}),N('hmax','Heating Max Airflow',800,{lo:0,hi:20000}),N('omin','Occupied Min Airflow',200,{lo:0,hi:20000}),N('umin','Unoccupied Min Airflow',0,{lo:0,hi:20000}),N('amin','Auxiliary Heat Min Airflow',400,{lo:0,hi:20000}),B('sup','Use supply air for heating when Heat Mode is ON',true),MS('travel','Damper Motor Travel Time',154,{lo:1}),N('k','Airflow at 1 in. w.c.',1400,{lo:1,hi:40000}),B('lsp','Lock Flow Setpoint',false),N('lspv','Flow Setpoint locked at',500,{lo:0,when:p=>p.lsp}),B('lpos','Lock Damper Position',false),N('lposv','Damper locked at (%)',50,{lo:0,hi:100,when:p=>p.lpos}),...SEEN,...ALHI,...TREND],
   sim:()=>[N('press','Duct pressure at the box',1,{lo:0,hi:3,range:[0,2],unit:'in/wc'})],run:airflow},
  airpd:{name:'Pressure Dependent Airflow Control',tag:'AirPD',look:'flow',page:'v',mem:true,ins:[['clg','a','COOLING %'],['htg','a','HEATING %'],['rh','a','RH %'],['iaq','a','IAQ %'],['ahu','a','AHU MODE'],['tt','a','TERMINAL TYPE'],['ht','a','HEAT TYPE'],['vav','b','VAV HEATING'],['fan','b','FAN'],['auxin','a','AUX HEAT']],outs:[['fano','b','FAN'],['aux','a','AUX HEAT'],['tm','a','TERMINAL MODE'],['am','a','AIRFLOW MODE'],['he','b','HEAT ENABLE'],['pos','a','DAMPER POS']],
   par:[N('cmin','Cooling Min (%)',10,{lo:0,hi:100}),N('cmax','Cooling Max (%)',100,{lo:0,hi:100}),N('rmin','Reheat Min (%)',30,{lo:0,hi:100}),N('hmin','Heating Min (%)',10,{lo:0,hi:100}),N('hmax','Heating Max (%)',80,{lo:0,hi:100}),N('vent','Vent Position (%)',20,{lo:0,hi:100}),MS('travel','Damper Motor Travel Time',154,{lo:1}),B('lpos','Lock Damper Position',false),N('lposv','Damper locked at (%)',50,{lo:0,hi:100,when:p=>p.lpos}),...SEEN],run:airpd},
  bypass:{name:'BACnet Bypass Control',tag:'Bypass',look:'flow',page:'v',mem:true,ins:[['cmd','a','COMMANDED POS'],['lat','a','LAT OVRRIDE'],['ahu','a','AHU MODE'],['move','a','DAMPER MOVE']],outs:[['duct','a','DUCT SP'],['wsp','a','WSP SETPNT'],['pos','a','DAMPER POS'],['sp','a','SP SETPNT'],['max','a','MAX LAT SP'],['cal','b','CAL ACTIVE']],
   par:[N('ssp','Static Pressure Setpoint (in/wc)',0.5,{lo:0,hi:5}),N('lsp','LAT Pressure Setpoint (in/wc)',1,{lo:0,hi:5}),RES(0.01),MS('travel','Damper travel time',90,{lo:1}),...SEEN,...ALHI.map(f=>f.id==='alLo'?{...f,def:0}:f.id==='alHi'?{...f,def:2}:f.id==='alDead'?{...f,def:0.1}:f)],sim:()=>[N('v','Duct static pressure',0.5,{lo:0,hi:5,range:[0,2],unit:'in/wc'})],cmds:[['cal','Test and balance: Static Pressure Setpoint'],['auto','Automatic Control']],
   run(c){const p=c.p,i=c.i,s=c.s;for(const m of c.cmd)if(m==='cal'){if(i.lat>0)c.warn('No calibration while an LAT override is on.');else s.cal=3600;}else s.cal=0;s.cal=i.lat>0?0:Math.max(0,(s.cal||0)-(c.first?0:c.dt));Object.assign(c.o,{duct:near(c.sim.v,p.res),wsp:p.ssp+clamp(i.lat,0,100)/100*(p.lsp-p.ssp),pos:drive(s,clamp(i.cmd,0,100),c,p.travel),sp:p.ssp,max:p.lsp,cal:s.cal>0});limits(c,c.o.duct);}},
 },{ai:'INPUTS',ao:'OUTPUTS',rs:'ZONE'});
 // ---- Network points ----
 const ADDR=/^(bacnet:\/\/[^/\s@]+\/[^/\s@]+(\/[^/\s@]+)?(@([1-9]|1[0-6]))?|ccn:\/\/[^/\s]+\/[^/\s]+\/\S+|exp:[~\w]+(\/[~\w]+)*)$/i,COMM=B('com','Communications Enabled',true),NET=[S('addr','Address','',{max:120,wide:true}),COMM],RATE=MS('rate','Refresh Time',30,{lo:1}),SHOWN=RES(0.01,'Display resolution');
 const comm=c=>{const p=c.p;if(!p.com)return 1;if(p.addr&&!ADDR.test(p.addr))return 3;return c.setup.comm?0:-1;},trouble=e=>'Error '+e+(e===1?': Communications Enabled is off':': check the address');
 // An input keeps the last value until the loss is noticed: at the next refresh, or up to 10 minutes later with COV (refresh time above 30 seconds). Gives the value and whether it is valid.
 function netIn(c,v,ok,second){
  const p=c.p,s=c.s,e=comm(c),bad=!!e||!ok,poll=p.rate<=30,lost=c.timer('lost',bad);s.err=e>0?e:0;if(!bad){const due=c.timer('due',true);if(s.v===undefined||!poll||s.gone||due>=p.rate-1e-6){s.v=v;s.due=0;}s.gone=false;}else if(e>0||s.v===undefined||lost>=(poll?p.rate:Math.max(600,p.rate))-1e-6)s.gone=true;
  const spare=s.gone&&!e&&second;s.note=p.lock?'':s.err?trouble(s.err):spare?'No answer: value of the Secondary Address':s.gone?'No communication, default value':bad?'Not answering, loss not noticed yet':'';return p.lock?[p.lockv,true]:spare?[second[0],false]:s.gone?[p.def,false]:[s.v,true];
 }
 // An output writes every Refresh Time. With COV it writes only on a change. Enable? on writes at once, Enable? off releases what it wrote.
 function netOut(c,v,en=true){
  const p=c.p,s=c.s,e=comm(c),val=p.lock?p.lockv:v,due=c.timer('due',true),pr=/@(\d+)$/.exec(p.addr)?.[1]||16,sum=c.item.t[0]==='b'?1:p.step;s.err=e>0?e:0;c.o.pv=val;
  if(!en){const was=s.sent;s.sent=null;s.note=s.err?trouble(s.err):was===undefined||(was===null&&!s.freed)?'Enable? is off, nothing is written':'Released: priority '+pr+' is cleared';if(was!==null&&was!==undefined)s.freed=true;return;}
  if(!e&&(s.sent===undefined||s.sent===null||(p.cov?val!==s.sent&&Math.abs(val-s.sent)>=sum-1e-9:due>=p.rate-1e-6))){s.times=(s.times||0)+1;s.sent=val;s.due=0;s.freed=false;}s.note=s.err?trouble(s.err):e?'No communication, nothing is written':'Wrote '+(c.item.t[0]==='b'?s.sent?'On':'Off':neat(s.sent))+' at priority '+pr;
 }
 const COV=[B('cov','COV Enable',false),N('step','COV Increment',0.5,{lo:0,when:p=>p.cov})],otherA=N('v','Value in the other device',60,{range:[0,120]}),otherB=E('v','Value in the other device',OFFON,0),VALID=[['out','a','value'],['ok','b','Valid?']],VALIDB=[['out','b','value'],['ok','b','Valid?']],SPARE=S('addr2','Secondary Address','',{max:120,wide:true}),spare=f=>p=>[f,OKS,...(p.addr2?[{...f,id:'v2',label:'Value at the Secondary Address'},{...OKS,id:'ok2',label:'The second device'}]:[])];
 const two2=c=>{const [v,ok]=netIn(c,c.sim.v,c.sim.ok,c.p.addr2&&ADDR.test(c.p.addr2)&&c.sim.ok2?[c.sim.v2]:null);return [v,ok];},INDEX=[1,2,3,4,5].map(n=>B('e'+n,'Sensor Index '+n+' Enable',n===1)),useful=p=>[1,2,3,4,5].filter(n=>p['e'+n]);
 const linkage=[S('app','Name','Air Linkage',{max:15}),N('atype','Application Type',1,{lo:0,hi:65535,whole:true}),N('ainst','Application Instance',1,{lo:0,hi:65535,whole:true})];
 add('Net I/O',{
  ani:{name:'Analog Network Input',tag:'ANI',look:'net',page:'v',outs:[['out','a','']],par:[...NET,N('def','Default Value',0),RATE,...lockA,SHOWN,...SEEN],sim:()=>[otherA,OKS],run(c){[c.o.out]=netIn(c,c.sim.v,c.sim.ok);}},
  ani2:{name:'Analog Network Input 2',tag:'ANI2',look:'net',page:'v',outs:VALID,par:[...NET,SPARE,N('def','Default Value',0),RATE,...lockA,SHOWN,...SEEN],sim:spare(otherA),run(c){[c.o.out,c.o.ok]=two2(c);}},
  bni:{name:'Binary Network Input',tag:'BNI',look:'net',page:'v',outs:[['out','b','']],par:[states,...NET,E('def','Default Value',OFFON,0),RATE,...lockB,...SEEN],sim:()=>[otherB,OKS],run(c){[c.o.out]=netIn(c,c.sim.v,c.sim.ok);}},
  bni2:{name:'Binary Network Input 2',tag:'BNI2',look:'net',page:'v',outs:VALIDB,par:[states,...NET,SPARE,E('def','Default Value',OFFON,0),RATE,...lockB,...SEEN],sim:spare(otherB),run(c){[c.o.out,c.o.ok]=two2(c);}},
  ano:{name:'Analog Network Output',tag:'ANO',look:'net',page:'v',ins:[['in','a','']],par:[...NET,...COV,RATE,...lockA,SHOWN,...SEEN],run(c){netOut(c,c.i.in);}},
  ano2:{name:'Analog Network Output 2',tag:'ANO2',look:'net',page:'v',ins:[['in','a','value'],['en','b','Enable?']],par:[...NET,...COV,RATE,...lockA,SHOWN,...SEEN],run(c){netOut(c,c.i.in,!!c.i.en);}},
  bno:{name:'Binary Network Output',tag:'BNO',look:'net',page:'v',ins:[['in','b','']],par:[states,...NET,COV[0],RATE,...lockB,...SEEN],run(c){netOut(c,c.i.in);}},
  bno2:{name:'Binary Network Output 2',tag:'BNO2',look:'net',page:'v',ins:[['in','b','value'],['en','b','Enable?']],par:[states,...NET,COV[0],RATE,...lockB,...SEEN],run(c){netOut(c,c.i.in,!!c.i.en);}},
  coll:{name:'BACnet Collector',tag:'COLLECTOR',look:'link',par:[...linkage,N('count','Number of Providers',1,{lo:1,hi:255,whole:true}),MS('fb','Feedback Update Time',60,{lo:1}),MS('exp','Input Expiration Time',300,{lo:1}),...SEEN]},
  prov:{name:'BACnet Provider',tag:'PROVIDER',look:'link',par:[...linkage,N('netw','Network Number',0,{lo:0,hi:65535,whole:true}),N('mac','Collector Address',0,{lo:0,hi:65535,whole:true}),MS('fb','Output Update Time',60,{lo:1}),MS('exp','Feedback Expiration Time',300,{lo:1}),...SEEN]},
  asvi:{name:'BACnet Analog Sensed Value Input',tag:'ASVI',look:'rnet',page:'v',outs:VALID,par:[units('°F'),E('tag','Rnet Tag',[['zt1','Zone Temp (1)'],['zh1','Zone Humidity (1)'],['co21','Zone CO2 (1)'],['voc1','Zone VOC (1)']]),...INDEX,E('mix','Combination Algorithm',[['avg','Average'],['max','Maximum'],['min','Minimum']]),N('def','Default Value',72),E('smooth','Input Smoothing',[[1,'None'],[2,'Minimum'],[5,'Medium'],[9,'Maximum']],1),RES(0.1,'Input Resolution'),N('step','COV Increment',0,{lo:0}),...lockA,...SEEN,...ALHI,...TREND],
   sim:p=>{const r=p.tag==='zt1'?[50,95]:p.tag==='zh1'?[0,100]:[300,2000],d=p.tag==='zt1'?72:p.tag==='zh1'?45:600;return useful(p).map(n=>[N('v'+(n-1),'Sensor '+n,d,{range:r,unit:p.unit}),E('ok'+(n-1),'Sensor '+n+' sends',[[1,'A valid value'],[0,'Nothing']],1)]).flat();},
   run(c){const p=c.p,s=c.s,list=useful(p).filter(n=>c.sim['ok'+(n-1)]).map(n=>c.sim['v'+(n-1)]);c.o.ok=p.lock||list.length>0;let v=p.def;if(list.length){v=p.mix==='avg'?list.reduce((a,b)=>a+b,0)/list.length:Math[p.mix](...list);s.q=[...(s.q||[]),v].slice(-p.smooth);v=cut(s.q.reduce((a,b)=>a+b,0)/s.q.length,p.res);if(s.v!==undefined&&Math.abs(v-s.v)<p.step)v=s.v;s.v=v;}else{s.q=[];delete s.v;}v=p.lock?p.lockv:v;c.o.out=v;limits(c,v);log(c,v);}},
  bsvi:{name:'BACnet Binary Sensed Value Input',tag:'BSVI',look:'rnet',page:'v',outs:VALIDB,par:[states,E('tag','Rnet Tag',[['mot1','Motion (1)'],['con1','Contact (1)']]),...INDEX,E('mix','Combination Algorithm',[['and','And'],['or','Or']],'or'),E('def','Default Value',OFFON,0),...lockB,...SEEN,...ALBI,...TREND],
   sim:p=>useful(p).map(n=>[E('v'+(n-1),'Sensor '+n,OFFON,0),E('ok'+(n-1),'Sensor '+n+' sends',[[1,'A valid value'],[0,'Nothing']],1)]).flat(),run(c){const p=c.p,list=useful(p).filter(n=>c.sim['ok'+(n-1)]).map(n=>!!c.sim['v'+(n-1)]),v=p.lock?p.lockv:list.length?+(p.mix==='and'?list.every(Boolean):list.some(Boolean)):p.def;c.o.ok=p.lock||list.length>0;c.o.out=v;state2(c,v);changes(c,v);}},
  binder:{name:'Sensor Binder',tag:'S BND',look:'rnet',single:true,outs:[['alarm','b','ALARM']],par:[N('count','Sensors on the Rnet',1,{lo:1,hi:5,whole:true})],sim:()=>[E('ok','Sensors',[[1,'All found'],[0,'One is lost']],1)],run(c){c.o.alarm=!c.sim.ok;}},
 },{ani:'READ',ano:'WRITE',coll:'LINKAGE',asvi:'RNET'});
 // ---- Values from the system and the operator ----
 const SYSVAR=[['time','time'],['wday','day of week'],['mday','day of month'],['min','minute'],['hour','hour'],['month','month'],['year','year'],['sec','seconds']],SYSSTAT=[['read','read error'],['write','write error'],['lock','point locked']];
 const OPER=[B('cmd','A command from the network',false)],enth=(t,rh)=>{const w=hum(t,rh);return 0.24*t+w*(1061+0.444*t);},pws=t=>{const c=(t-32)/1.8,k=c>=0?[17.62,243.12]:[22.46,272.62];return 0.088614*Math.exp(k[0]*c/(k[1]+c));},hum=(t,rh)=>{const p=clamp(rh,0,100)/100*pws(t);return 0.62198*p/(14.696-p);};
 const dewp=(t,rh)=>{const c=(t-32)/1.8,k=c>=0?[17.62,243.12]:[22.46,272.62],g=Math.log(Math.max(0.5,clamp(rh,0,100))/100)+k[0]*c/(k[1]+c);return k[1]*g/(k[0]-g)*1.8+32;};
 function wet(t,rh){const w=hum(t,rh);let lo=t-90,hi=t;for(let k=0;k<50;k++){const m=(lo+hi)/2,ws=hum(m,100),x=((1093-0.556*m)*ws-0.24*(t-m))/(1093+0.444*t-m);if(x>w)hi=m;else lo=m;}return (lo+hi)/2;}
 const many=(name,tag,f)=>({name:name+' Analog',tag,look:'agg',page:'v',outs:VALID,par:[N('n','Number of addresses',3,{lo:1,hi:10,whole:true}),COMM,N('def','Default Value',0),RATE,...lockA,SHOWN,...SEEN],sim:p=>Array.from({length:p.n},(_,k)=>[N('v'+k,'Address '+(k+1),60,{range:[0,120]}),E('ok'+k,'Address '+(k+1),OKS.opts,1)]).flat(),
  run(c){const p=c.p,s=c.s,e=comm(c),due=c.timer('due',true);if(s.v===undefined||e||due>=p.rate-1e-6||p.rate>30){s.due=0;const list=e?[]:Array.from({length:p.n},(_,k)=>k).filter(k=>c.sim['ok'+k]).map(k=>c.sim['v'+k]);s.gone=!list.length;s.v=list.length?f(list):p.def;s.bad=p.n-list.length;}s.err=e>0?e:0;s.note=p.lock?'':s.err?trouble(s.err):s.gone?'No address answers, default value':s.bad?s.bad+' of '+p.n+' do not answer':'';c.o.out=p.lock?p.lockv:s.v;c.o.ok=p.lock||!s.gone;}});
 add('Sys In',{
  atot:many('Total','TOT',l=>l.reduce((a,b)=>a+b,0)),aavg:many('Average','AVG',l=>l.reduce((a,b)=>a+b,0)/l.length),amin:many('Minimum','MIN',l=>Math.min(...l)),amax:many('Maximum','MAX',l=>Math.max(...l)),
  sysvar:{name:'Get System Variable',tag:'SysVar',look:'sys',outs:[['out','a','']],par:[E('v','Type',SYSVAR)],note:p=>SYSVAR.find(([k])=>k===p.v)[1],run(c){c.o.out=sysNow(c,{time:'TIME',wday:'WKDAY',mday:'MDAY',month:'MONTH',year:'YEAR',hour:'HOUR',min:'MIN',sec:'SEC'}[c.p.v]);}},
  sysstat:{name:'Get System Status',tag:'SysSta',look:'sys',outs:[['out','b','']],par:[E('v','Type',SYSSTAT)],note:p=>SYSSTAT.find(([k])=>k===p.v)[1],run(c){const v=c.p.v;c.o.out=v==='lock'?c.peers().some(q=>q.p.lock||q.p.lsp||q.p.lpos||(/^[ab]lock$/.test(q.item.t)&&q.p.on)):c.peers(v==='read'?['ani','ani2','bni','bni2','atot','aavg','amin','amax']:['ano','ano2','bno','bno2']).some(q=>q.s.err||(v==='read'?q.s.gone:!c.setup.comm));}},
  bpar:{name:'Binary Parameter',tag:'BP',look:'par',page:'e',outs:[['out','b','']],par:[states,E('v','Default Value',OFFON,0),...SHOW],run(c){c.o.out=c.p.v;}},
  apar:{name:'Analog Parameter',tag:'AP',look:'par',page:'e',outs:[['out','a','']],par:[N('v','Default Value',0),SHOWN,...SHOW],run(c){c.o.out=c.p.v;}},
  tpar:{name:'Time Parameter',tag:'TP',look:'par',page:'e',outs:[['out','a','minutes']],par:[HM('v','Default Value (hours and minutes)',0),...SHOW],run(c){c.o.out=c.p.v;}},
  bcon:{name:'Binary Constant',tag:'BC',look:'const',outs:[['out','b','']],par:[E('v','Present Value',OFFON,0)],run(c){c.o.out=c.p.v;}},
  acon:{name:'Analog Constant',tag:'AC',look:'const',outs:[['out','a','']],par:[N('v','Present Value',0)],run(c){c.o.out=c.p.v;}},
  tcon:{name:'Time Constant',tag:'TC',look:'const',outs:[['out','a','minutes']],par:[HM('v','Present Value (hours and minutes)',0)],run(c){c.o.out=c.p.v;}},
  bbvp:{name:'BACnet Binary Value Parameter',tag:'BV',look:'par',page:'e',net:true,outs:[['out','b','']],par:[states,E('v','Default Value',OFFON,0),...MINS,...lockB,...SHOW,...ALBI],sim:()=>[...OPER,E('v','Commanded to',OFFON,1)],run(c){const v=c.p.lock?c.p.lockv:held(c,c.sim.cmd?c.sim.v:c.p.v);c.o.out=v;state2(c,v);}},
  bavp:{name:'BACnet Analog Value Parameter',tag:'AV',look:'par',page:'e',net:true,outs:[['out','a','']],par:[units(''),N('v','Default Value',0),...lockA,...SHOW,...ALHI],sim:p=>[...OPER,N('v','Commanded to',p.v,{})],run(c){const v=c.p.lock?c.p.lockv:c.sim.cmd?c.sim.v:c.p.v;c.o.out=v;limits(c,v);}},
  bmsvp:{name:'BACnet Multi-State Value Parameter',tag:'MSV',look:'par',page:'e',net:true,outs:[['out','a','']],par:[S('names','State Text, one per line','Auto\nLow\nMedium\nHigh',{rows:5,max:600}),N('v','Default Value',1,{lo:1,hi:20,whole:true}),B('lock','Lock Present Value',false),N('lockv','Locked at',1,{lo:1,hi:20,whole:true,when:p=>p.lock}),...SHOW],sim:p=>[...OPER,N('v','Commanded to state',p.v,{lo:1,hi:20,whole:true})],run(c){c.o.out=c.p.lock?c.p.lockv:c.sim.cmd?c.sim.v:c.p.v;}},
 },{bbvp:'BACNET'});
 function sysNow(c,k){const d=new Date(c.clock);switch(k){case 'TIME':return minute(c.clock);case 'WKDAY':return day(c.clock)||7;case 'MDAY':return d.getUTCDate();case 'MONTH':return d.getUTCMonth()+1;case 'YEAR':return d.getUTCFullYear();case 'HOUR':return d.getUTCHours();case 'MIN':return d.getUTCMinutes();case 'SEC':return d.getUTCSeconds();case 'YDAY':return Math.floor((Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,0))/864e5);default:return c.color();}}
 add('Sys Out',{
  prime:{name:'Prime Variable',tag:'Prime',look:'sys',page:'v',ins:[['in','a','']],par:[SHOWN],run(c){c.o.pv=c.i.in;}},
  bsta:{name:'Binary Status',tag:'BS',look:'stat',page:'v',ins:[['in','b','']],par:[states,...SEEN],run(c){c.o.pv=c.i.in;}},
  asta:{name:'Analog Status',tag:'AS',look:'stat',page:'v',ins:[['in','a','']],par:[units(''),SHOWN,...SEEN],run(c){c.o.pv=c.i.in;}},
  tsta:{name:'Time Status',tag:'TS',look:'stat',page:'t',ins:[['in','a','']],par:[...SEEN],run(c){c.o.pv=c.i.in;}},
  bbvs:{name:'BACnet Binary Value Status',tag:'BV',look:'stat',page:'v',net:true,ins:[['in','b','']],par:[states,...MINS,...lockB,...SEEN,...ALBI],run(c){const v=c.p.lock?c.p.lockv:held(c,c.i.in);c.o.pv=v;state2(c,v);}},
  bavs:{name:'BACnet Analog Value Status',tag:'AV',look:'stat',page:'v',net:true,ins:[['in','a','']],par:[units(''),SHOWN,...lockA,...SEEN,...ALHI],run(c){const v=c.p.lock?c.p.lockv:c.i.in;c.o.pv=v;limits(c,v);}},
  bmsvs:{name:'BACnet Multi-State Value Status',tag:'MSV',look:'stat',page:'m',net:true,ins:[['in','a','']],par:[S('names','State Text, one per line','Auto\nLow\nMedium\nHigh',{rows:5,max:600}),B('lock','Lock Present Value',false),N('lockv','Locked at',1,{lo:1,hi:20,whole:true,when:p=>p.lock}),...SEEN],run(c){c.o.pv=c.p.lock?c.p.lockv:Math.round(c.i.in);}},
 },{bbvs:'BACNET'});
 // ---- Log ----
 const LOGON=B('on','Enable Trend Log',true),SIZE=N('trSize','Max samples',120,{lo:10,hi:288,whole:true}),TR=cov=>[LOGON,E('how','Sample',[['time','Every period of time'],['cov','On a change of value']],cov?'cov':'time'),MS('trEvery','Sample every',300,{lo:1,when:p=>p.how==='time'}),...(cov?[]:[N('trCov','COV Increment',1,{lo:0.01,when:p=>p.how==='cov'})]),SIZE,B('trStop','Stop When Full')],trend=c=>{c.o.pv=c.i.in;log(c,c.i.in,c.p.on,c.p.trEvery,c.p.trSize,c.p.trStop,c.p.how==='cov'?c.p.trCov||1:0);};
 const trigger=kind=>({look:'trg',ins:[['in',kind,'TRND'],['rec','b','rec']],par:[LOGON,{...SIZE,label:'Allocate memory for (samples)'},N('days','Keep historical trends for (days)',0,{lo:0,hi:3650,whole:true})],run(c){c.o.pv=c.i.in;const s=c.s;if(!c.p.on){s.log=null;return;}s.log??=[];if(c.rise('rec',c.i.rec)){s.log.push([c.clock,c.i.in]);while(s.log.length>c.p.trSize)s.log.shift();}}});
 const peak=dir=>c=>{const s=c.s,o=c.o,better=v=>dir>0?v>o.out:v<o.out;if(c.first){o.out=c.i.in;o.prev=0;}if(c.rise('rset',c.i.rset)){o.prev=o.out;o.out=c.i.in;}else if(c.i.rec&&better(c.i.in))o.out=c.i.in;},PEAK=[[['in','a','value'],['rset','b','rset'],['rec','b','rec']],[['out','a','peak'],['prev','a','prev']]];
 add('Log',{
  btrend:{name:'Digital Trend',tag:'T',look:'log',ins:[['in','b','']],par:TR(true),run:trend},
  atrend:{name:'Analog Trend',tag:'T',look:'log',ins:[['in','a','']],par:TR(false),run:trend},
  btrig:{name:'Digital Trend with Sample Trigger',tag:'TRND',...trigger('b')},
  atrig:{name:'Analog Trend with Sample Trigger',tag:'TRND',...trigger('a')},
  runmon:{name:'Runtime Monitor',tag:'Rtim',look:'time',ins:[['in','b','equipment']],outs:[['out','b','limit reached']],page:'h',par:[N('lim','Limit (hours)',10000,{lo:0}),...SEEN],cmds:[['clear','Clear the runtime']],mem:true,run(c){const s=c.s;s.h=c.cmd.includes('clear')||!c.i.in?0:(s.h||0)+(c.first?0:c.dt/3600);c.o.hours=s.h;c.o.out=s.h>=c.p.lim&&c.i.in;}},
  alarm:{name:'BACnet Alarm',tag:'ALARM',look:'alarm',ins:[['in','b','ACTIVATE']],par:[B('src','Potential alarm source',true,{tab:'Alarms'}),B('alSend','Alarm Enabled',true,{tab:'Alarms'}),MS('alDelay','Delay',0,{tab:'Alarms'}),B('alBackOn','Return Enabled',true,{tab:'Alarms'}),B('alAck','Alarm requires acknowledge',false,{tab:'Alarms'}),B('alCrit','Critical',false,{tab:'Alarms'}),S('alText','Alarm text','',{tab:'Alarms',max:80}),S('alBack','Return text','',{tab:'Alarms',max:80}),...MINS],run(c){const on=held(c,c.i.in);if(!c.p.src){c.s.state='Disabled';c.o.pv=0;return;}if(c.s.state==='Disabled')c.s.state='Normal';alarm(c,!!on);c.o.pv=c.s.state!=='Normal';}},
  hist:{name:'History Recorder',tag:'HIST',look:'peak',ins:[['in','a','value'],['rec','b','rec']],outs:[['out','a','last'],['prev','a','prev']],par:[],mem:true,run(c){if(c.rise('rec',c.i.rec)){c.o.prev=c.o.out||0;c.o.out=c.i.in;}c.o.out??=0;c.o.prev??=0;}},
  hpeak:{name:'High Peak Recorder',tag:'HIGH',look:'peak',ins:PEAK[0],outs:PEAK[1],par:[],mem:true,run:peak(1)},
  lpeak:{name:'Low Peak Recorder',tag:'LOW',look:'peak',ins:PEAK[0],outs:PEAK[1],par:[],mem:true,run:peak(-1)},
  runacc:{name:'Runtime Accumulation',tag:'HOURS',look:'time',ins:[['in','b','equipment'],['clr','b','clr']],outs:[['out','a','hours']],page:'h',par:[N('pre','Preset Runtime Value (hours)',0,{lo:0}),...SEEN],cmds:[['preset','Reset to the preset value']],mem:true,run(c){const s=c.s;s.h??=c.p.pre;if(c.cmd.includes('preset'))s.h=c.p.pre;s.h=c.i.clr?0:s.h+(c.i.in&&!c.first?c.dt/3600:0);c.o.out=c.o.hours=s.h;}},
 });
 // ---- Control ----
 const dayAt=(s,m)=>{const l=[[s.t1,s.s1],[s.t2,s.s2],[s.t3,s.s3]].sort((a,b)=>a[0]-b[0]),k=l.findLastIndex(([t])=>t<=m),now=k<0?l[2]:l[k];for(let n=1;n<=3;n++){const q=l[(k+n+3)%3];if(q[1]!==now[1])return [now[1],(q[0]-m+1440)%1440||1440];}return [now[1],9999];};
 add('Control',{
  setpoint:setpointOf('BACnet Setpoint','Spt B'),
  spopt:{name:'Setpoint Optimization',tag:'Spt opt',look:'ctrl',mem:true,ins:[['req','a','req'],['go','b','go']],outs:[['out','a','STPT']],par:[N('init','Initial',55),N('min','Minimum',53),N('max','Maximum',72),MS('every','Every',300,{lo:1}),N('trim','Trim by',1),N('resp','and respond by (each request)',-1),N('most','but do not respond by more than',-2)],
   run(c){const p=c.p,s=c.s;if(!c.i.go||s.v===undefined){s.v=p.init;s.t=0;}else{s.t+=c.dt;while(s.t>=p.every-1e-6){s.t-=p.every;s.v=clamp(s.v+p.trim+Math.sign(p.resp)*Math.min(Math.abs(p.resp*c.i.req),Math.abs(p.most)),p.min,p.max);}}c.o.out=s.v;}},
  setcolor:{name:'Set Color',tag:'SET',look:'color',ins:[['alrm','b','alrm'],['run','b','run']],outs:[['out','a','color']],par:[],run(c){c.o.out=c.o.color=c.i.alrm?2:c.i.run?10:1;}},
  // Off sends nothing, so several of them can share one program.
  setcolorif:{name:'Set Color If True',tag:'SET',look:'color',ins:[['in','b','']],par:[E('color','Color',COLORS.map(([n,l])=>[n,l]),1)],note:p=>COLORS.find(([n])=>n===p.color)[1].split(':')[0],run(c){c.o.pv=c.i.in?c.p.color:0;c.o.color=c.i.in?c.p.color:0;c.s.note=c.i.in?'':'Off: sends no color';}},
  ifcolor:{name:'True if Color =',tag:'IF',look:'color',ins:[['in','a','color']],outs:[['out','b','']],par:[1,10,2,3,4,5,6,7,8,9].map(n=>B('c'+n,COLORS.find(([k])=>k===n)[1],n===7||n===8)),run(c){c.o.out=!!c.p['c'+Math.round(c.i.in)];}},
  timeclock:{name:'BACnet Time Clock with TLO and Override Status',tag:'OCC',look:'clock',page:'o',ins:p=>[...(p.ovr?[['tlo','a','ovr']]:[]),...(p.ext?[['ext','b','ext'],['cmd','b','cmd']]:[])],outs:p=>[['occ','b','occupied'],['for','a','minutes left'],...(p.ovro?[['ovr','b','override status']]:[])],par:[CATS,UNS,...lockB,...MINS,B('ovr','Timed Local Override',false,{tab:'Optional'}),B('ovro','Override Status',false,{tab:'Optional'}),B('ext','Allow for External Scheduling',false,{tab:'Optional'}),...SEEN],sim:()=>SCHED,run:clockRun},
  msclock:{name:'BACnet Multi-State Time Clock',tag:'MSV',look:'clock',page:'m',outs:[['mode','a','mode'],['for','a','minutes left']],par:[S('cat','Schedule Category','Mode',{max:30}),S('names','State Text, one per line','Off\nHeating\nCooling',{rows:4,max:600}),N('unsch','Unscheduled Value',1,{lo:1,hi:20,whole:true}),B('lock','Lock Present Value',false),N('lockv','Locked at',1,{lo:1,hi:20,whole:true,when:p=>p.lock}),...SEEN],
   sim:()=>[E('mode','The mode comes from',[['day','A daily schedule'],['hand','Set by hand'],['none','No schedule']]),...[[1,360,2],[2,600,3],[3,1080,1]].flatMap(([n,t,v])=>[HM('t'+n,'From',t,{when:s=>s.mode==='day'}),N('s'+n,'state',v,{lo:1,hi:20,whole:true,when:s=>s.mode==='day'})]),N('now','State now',1,{lo:1,hi:20,whole:true,when:s=>s.mode==='hand'}),N('left','Minutes until it changes',60,{lo:0,hi:10080,when:s=>s.mode==='hand'})],
   run(c){const s=c.sim,[v,left]=s.mode==='none'?[c.p.unsch,9999]:s.mode==='hand'?[s.now,s.left]:dayAt(s,minute(c.clock));c.o.mode=c.o.pv=c.p.lock?c.p.lockv:v;c.o.for=left;}},
 });
 // ---- Convert ----
 const TRIP=N('trip','Trip Point',0),HYST=N('hyst','Hysteresis',0,{lo:0}),comp=(dir,other)=>c=>{const a=c.i.in,b=other(c),h=c.p.hyst||0,on=dir>0?a>b:a<b,hold=c.s.on&&(dir>0?a>b-h:h>0?a<=b+h:a<b);c.s.on=on||hold;c.o.out=c.s.on;},tripOf=c=>c.p.trip,second=c=>c.i.b;
 // All three PIDs. o: gains and options, k: 1 or -1 for the direction.
 function pid(c,o){
  const s=c.s,e0=o.in-o.sp,k=o.k;s.I??=0;if(!o.go){c.o.out=0;if(!o.hold)s.I=0;s.e=0;s.t=undefined;s.wait=false;s.want=0;return;}if(o.pause){c.o.out??=0;s.t=undefined;return;}
  s.e??=0;let n=0;if(s.t===undefined){s.t=0;n=1;}else{s.t+=c.dt;while(s.t>=o.every-1e-6&&n<600){s.t-=o.every;n++;}}
  for(let q=0;q<n;q++){
   // Dead band: the output stays once the input has reached the setpoint, until the error is larger than the band again.
   if(o.dead>0){if(s.wait){if(Math.abs(e0)>o.dead)s.wait=false;}else if(s.on&&(e0===0||e0*s.e<0))s.wait=true;}s.on=true;if(s.wait){s.e=e0;continue;}
   const P=e0*o.kp,D=(e0-s.e)*o.kd,next=s.I+e0*o.ki,raw=o.bias+k*(P+next+D),late=o.ramp>0&&Math.abs(s.want-c.o.out)>0.01&&Math.sign(s.want-c.o.out)===Math.sign(k*e0),stuck=late||(raw>100&&k*e0>0)||(raw<0&&k*e0<0);
   if(!stuck)s.I=next;else if(!late){const full=((raw>100?100:0)-o.bias)/k-P-D;if((full-s.I)*(full-next)<=0)s.I=full;}s.D=D;s.e=e0;s.want=clamp(o.bias+k*(P+s.I+D),0,100);
  }
  if(o.cont&&!s.wait)s.want=clamp(o.bias+k*(e0*o.kp+s.I+(s.D||0)),0,100);const was=c.o.out??0,most=o.ramp>0?100/o.ramp*(c.first?0:c.dt):Infinity;c.o.out=was+clamp(s.want-was,-most,most);
 }
 const GAINS=[N('kp','Proportional',20,{lo:0}),N('ki','Integral',1,{lo:0}),N('kd','Derivative',0,{lo:0})],BIAS=N('bias','Bias',0,{lo:0,hi:100}),simple=k=>c=>{const p=c.p;pid(c,{...p,k,in:c.i.in,sp:c.i.sp,go:c.i.go,dead:0,ramp:0});};
 // Zone Controller. The reference describes the behavior without numbers, so gains, step and interval are our own model.
 function zoneRun(c){
  const p=c.p,i=c.i,s=c.s,M=p.band,dz=s.z===undefined?0:i.zone-s.z,side=(name,e,move,gain)=>{
   const k='I'+name;s[k]??=0;if(!i.occ){s[k]=0;return s['n'+name]=e>0?100:e>-1&&s['n'+name]>0?100:0;}
   s['n'+name]=0;const n=s.tick;if(e>=0.75*M){s[k]=Math.min(100,s[k]+n*gain*(1+s[k]/50));return 100;}if(e<=-0.75*M){s[k]=Math.max(0,s[k]-n*gain*4);return 0;}s[k]=clamp(s[k]+n*(move>0||(move===0&&e>0)?gain:-gain),0,100);return clamp(e/M*20+s[k],0,100);};
  s.t=(s.t??0)+(c.first?0:c.dt);s.tick=Math.floor((s.t+1e-6)/30);s.t-=s.tick*30;const same=!s.tick&&s.z!==undefined?0:dz;c.o.clg=side('c',i.zone-i.cl,same,p.cg);c.o.htg=side('h',i.ht-i.zone,-same,p.hg);if(s.tick||s.z===undefined)s.z=i.zone;if(i.cl-i.ht<M)c.warn('Keep the setpoints at least '+M+' degrees apart.');
 }
 const air=(name,tag,label,f)=>({name,tag,look:'air',ins:[['t','a','db'],['h','a','hum']],outs:[['out','a',label]],par:[],run(c){if(tag!=='wetb'&&(c.i.t<32||c.i.t>104||c.i.h<0||c.i.h>100))c.warn('Outside its range: 32 to 104 °F and 0 to 100 %.');c.o.out=f(c.i.t,c.i.h);}}),cmp=(name,tag,v,run,hyst)=>({name,tag,look:'cmp',ins:v?[['in','a','upper'],['b','a','lower']]:[['in','a','']],outs:[['out','b','']],par:[...(v?[]:[TRIP]),...(hyst?[HYST]:[])],run});
 add('Convert',{
  zonec:{name:'Zone Controller',tag:'Zone',look:'pid',mem:true,ins:[['occ','b','OCC'],['for','a','FOR'],['zone','a','ZONE'],['ht','a','HTSP'],['cl','a','CLSP']],outs:[['clg','a','CLG%'],['htg','a','HTG%']],par:[N('cg','Cooling Loop Gain',3,{lo:1,hi:5}),N('hg','Heating Loop Gain',3,{lo:1,hi:5}),N('band','Maintain Setpoints +/-',1,{lo:0.1,hi:10})],run:zoneRun},
  pidda:{name:'PID - Direct Acting',tag:'Pid da',look:'pid',mem:true,ins:[['sp','a','sp'],['go','b','go'],['in','a','in']],outs:[['out','a','output']],par:[...GAINS,BIAS,MS('every','Interval',15,{lo:1}),B('hold','Hold I Error',false)],run:simple(1)},
  pidra:{name:'PID - Reverse Acting',tag:'Pid ra',look:'pid',mem:true,ins:[['in','a','in'],['go','b','go'],['sp','a','sp']],outs:[['out','a','output']],par:[...GAINS,BIAS,MS('every','Interval',15,{lo:1}),B('hold','Hold I Error',false)],run:simple(-1)},
  pid:{name:'BACnet PID',tag:'BACPid',look:'pid',mem:true,ins:p=>[['go','b','GO'],['sp','a','SETPT'],['in','a','IN'],...(p.oPause?[['pause','b','PAUSE']]:[]),...[['oP','kp','P'],['oI','ki','I'],['oD','kd','D'],['oBias','bias','BIAS'],['oInt','every','INTERVAL'],['oRamp','ramp','RAMP TIME']].filter(([o])=>p[o]).map(([,k,l])=>[k,'a',l])],outs:[['out','a','OUT']],
   par:[E('type','Action',[['direct','Direct action'],['reverse','Reverse action']]),...GAINS.map((f,k)=>({...f,when:p=>!p[['oP','oI','oD'][k]]})),{...BIAS,when:p=>!p.oBias},N('dead','Dead Band',0,{lo:0}),MS('every','Update Interval',15,{lo:1,when:p=>!p.oInt}),N('ramp','Min Ramp Time to transition between 0 and 100% (s)',0,{lo:0,hi:86400,when:p=>!p.oRamp}),B('cont','Calculate continually',false),...[['oPause','PAUSE'],['oP','P'],['oI','I'],['oD','D'],['oBias','BIAS'],['oInt','INTERVAL'],['oRamp','RAMP TIME']].map(([k,l])=>B(k,l,false,{tab:'Optional'}))],
   run(c){const p=c.p,i=c.i,v=(o,k)=>p[o]?i[k]:p[k];pid(c,{k:p.type==='direct'?1:-1,in:i.in,sp:i.sp,go:i.go,pause:p.oPause&&i.pause,kp:v('oP','kp'),ki:v('oI','ki'),kd:v('oD','kd'),bias:v('oBias','bias'),every:Math.max(1,v('oInt','every')),ramp:Math.max(0,v('oRamp','ramp')),dead:p.dead,cont:p.cont});}},
  lin:{name:'Linear Converter',tag:'RATIO',look:'conv',ins:[['in','a','']],outs:[['out','a','']],par:[N('a','Input From',0),N('b','Input To',100),N('x','Output From',0),N('y','Output To',100)],run(c){const p=c.p;c.o.out=p.a===p.b?p.x:p.x+(c.i.in-p.a)/(p.b-p.a)*(p.y-p.x);if(p.a===p.b)c.warn('Input From and Input To are equal.');}},
  linv:{name:'Linear Converter for Variable Inputs',tag:'RATIO',look:'conv',ins:[['in','a','input'],['a','a','A'],['b','a','B'],['x','a','X'],['y','a','Y']],outs:[['out','a','']],par:[],run(c){const p=c.i,v=p.a===p.b?p.x:p.x+(p.in-p.a)/(p.b-p.a)*(p.y-p.x);c.o.out=clamp(v,Math.min(p.x,p.y),Math.max(p.x,p.y));if(p.a===p.b)c.warn('A and B are equal.');}},
  enth:air('Enthalpy Calculator','enth','ent',enth),dew:air('Dewpoint Temperature Calculator','dewpt','dp',dewp),wetb:air('Wet Bulb Temperature Calculator','wetb','wb',wet),
  ifeqc:cmp('True If = Constant','if=',false,c=>{c.o.out=c.i.in===c.p.trip;}),ifgtc:cmp('True If > Constant','if>',false,comp(1,tripOf),true),ifltc:cmp('True If < Constant','if<',false,comp(-1,tripOf),true),
  ifeqv:cmp('True If = Variable','if=',true,c=>{c.o.out=c.i.in===c.i.b;}),ifgtv:cmp('True If > Variable Input','if>',true,comp(1,second),true),ifltv:cmp('True If < Variable Input','if<',true,comp(-1,second),true),
  a2d:{name:'Analog to Digital Converter',tag:'if ≠0',look:'gray',ins:[['in','a','']],outs:[['out','b','']],par:[],run(c){c.o.out=c.i.in!==0;}},
  d2a:{name:'Digital to Analog Converter',tag:'ON=1',look:'gray',ins:[['in','b','']],outs:[['out','a','']],par:[],run(c){c.o.out=c.i.in?1:0;}},
 });
 // ---- Limit ----
 const one=[['in','a','']],two=[['a','a','upper'],['b','a','lower']],res=[['out','a','']],K=(label,def=0)=>[N('c',label,def)],sel=(name,tag,v,f)=>({name,tag,look:'sel',ins:v?two:one,outs:res,par:v?[]:K('Constant'),run(c){c.o.out=v?f(c.i.a,c.i.b):f(c.i.in,c.p.c);}}),edge=(name,label,f)=>({name:'Constant '+name,tag:label,look:'lim',ins:one,outs:res,par:K(label),run(c){c.o.out=f(c.i.in,c.p.c);}});
 add('Limit',{
  chsel:sel('Constant High Signal Selector','high',false,Math.max),clsel:sel('Constant Low Signal Selector','low',false,Math.min),vhsel:sel('Variable High Signal Selector','high',true,Math.max),vlsel:sel('Variable Low Signal Selector','low',true,Math.min),
  cllim:edge('Low Limit','Low Limit',Math.max),chlim:edge('High Limit','High Limit',Math.min),
  vllim:{name:'Variable Low Limit',tag:'Low Limit',look:'lim',ins:[['a','a','value'],['b','a','limit']],outs:res,par:[],run(c){c.o.out=Math.max(c.i.a,c.i.b);}},
  vhlim:{name:'Variable High Limit',tag:'High Limit',look:'lim',ins:[['a','a','limit'],['b','a','value']],outs:res,par:[],run(c){c.o.out=Math.min(c.i.a,c.i.b);}},
  // Whole steps: the amount is added once per interval, never past the input.
  ramp:{name:'Ramp Up/Down Control',tag:'ramp',look:'lim',mem:true,ins:[['in','a','value'],['go','b','go']],outs:res,par:[N('up','Increase',1,{lo:0}),MS('upt','Every',60,{lo:1}),N('dn','Decrease',1,{lo:0}),MS('dnt','Every ',60,{lo:1})],run(c){const p=c.p,s=c.s;if(!c.i.go||c.first){c.o.out=c.i.in;s.t=0;s.d=0;return;}const dir=Math.sign(c.i.in-c.o.out);if(dir!==s.d){s.d=dir;s.t=0;return;}if(!dir)return;s.t+=c.dt;const [by,each]=dir>0?[p.up,p.upt]:[-p.dn,p.dnt];while(s.t>=each-1e-6){s.t-=each;const v=c.o.out+by;c.o.out=dir>0?Math.min(c.i.in,v):Math.max(c.i.in,v);}}},
 });
 // ---- Relay: time and memory ----
 const bin=[['in','b','']],bout=[['out','b','']],LONG={hi:32760},duty=(c,on,pct)=>{const p=c.p,t=c.timer('t',on);return t%p.cycle<p.cycle*clamp(pct,0,100)/100-1e-9;};
 function leadRun(c){
  const p=c.p,i=c.i,s=c.s,o=c.o;s.lead??=0;s.h??=0;for(const m of c.cmd)if(m==='preset')s.h=p.pre;const al=[!!i.a1,!!i.a2],roles=()=>{s.lead=1-s.lead;s.h=0;s.spare=false;};
  if(c.rise('swap',i.swap))roles();
  if(i.go){if(!c.first)s.h+=c.dt/3600;if(p.byrun&&s.h>=p.hours-1e-9)roles();
   // An alarm gives the work to the other one, unless that one is in alarm too.
   if(!i.swap){const run=s.spare?1-s.lead:s.lead,late=c.rise('x'+run,al[run]);s['_x'+(1-run)]=al[1-run];if(al[run]&&(!al[1-run]||late))s.spare=!s.spare;}
   const run=s.spare?1-s.lead:s.lead;o.o1=run===0;o.o2=run===1;}else o.o1=o.o2=0;
  o.lstat=!!i.go&&!s.spare;
 }
 add('Relay',{
  cduty:{name:'Constant Duty Cycle',tag:'DUTY',look:'time',mem:true,ins:[['go','b','go']],outs:bout,par:[N('pct','Duty cycle (%)',50,{lo:0,hi:100}),MS('cycle','Full cycle every',900,{lo:1})],run(c){c.o.out=!c.i.go||duty(c,true,c.p.pct);if(!c.i.go)delete c.s.t;}},
  vduty:{name:'Variable Duty Cycle',tag:'% DUTY',look:'time',mem:true,ins:[['in','a','%']],outs:bout,par:[MS('cycle','Period',900,{lo:1})],run(c){c.o.out=c.i.in>0&&duty(c,true,c.i.in);if(!(c.i.in>0))delete c.s.t;}},
  dom:{name:'Delay On Make',tag:'D.O.M.',look:'time',mem:true,ins:bin,outs:bout,par:[MS('t','Delay',60,LONG)],run(c){const t=c.timer('t',!!c.i.in);c.o.out=t>=0&&t>=c.p.t-1e-6;}},
  dob:{name:'Delay On Break',tag:'D.O.B.',look:'time',mem:true,ins:bin,outs:bout,par:[MS('t','Delay',60,LONG)],run(c){const s=c.s;if(c.i.in){s.on=true;delete s.t;c.o.out=1;return;}const t=c.timer('t',!!s.on);if(t<0||t>=c.p.t-1e-6){s.on=false;delete s.t;c.o.out=0;}else c.o.out=1;}},
  maxon:{name:'Maximum On Timer',tag:'MAX ON',look:'time',mem:true,ins:bin,outs:bout,par:[MS('t','Duration',60)],run(c){const t=c.timer('t',!!c.i.in);c.o.out=t>=0&&t<c.p.t-1e-6;}},
  minonoff:{name:'Minimum On/Off Timer',tag:'MIN ON/OFF',look:'time',mem:true,ins:bin,outs:bout,par:[MS('on','Minimum on time',0),MS('off','Minimum off time',0)],run(c){const s=c.s;if(s.v===undefined){s.v=c.i.in?1:0;s.t=0;}else{s.t+=c.dt;if((c.i.in?1:0)!==s.v&&s.t>=(s.v?c.p.on:c.p.off)-1e-6){s.v=c.i.in?1:0;s.t=0;}}c.o.out=s.v;}},
  latch:{name:'Latch',tag:'latch',look:'mem',mem:true,ins:[['in','b','latch'],['clr','b','clr']],outs:bout,par:[],run(c){const up=c.rise('l',c.i.in);c.o.out=c.i.clr?0:up?1:c.o.out||0;}},
  toggle:{name:'Toggle',tag:'toggle',look:'mem',mem:true,ins:[['in','b','toggle'],['clr','b','clr']],outs:bout,par:[],run(c){const up=c.rise('t',c.i.in);c.o.out=c.i.clr?0:up?+!c.o.out:c.o.out||0;}},
  lead:{name:'Lead/Standby',tag:'LEAD',look:'mem',mem:true,ins:[['go','b','go'],['swap','b','swap'],['a1','b','a1'],['a2','b','a2']],outs:[['lstat','b','lstat'],['o1','b','o1'],['o2','b','o2']],par:[B('byrun','Swap based on runtime?',true),N('hours','Swap lead output after (hours)',336,{lo:0.01,when:p=>p.byrun}),N('pre','Preset runtime value (hours)',0,{lo:0,when:p=>p.byrun})],cmds:[['preset','Latch in preset value now']],run:leadRun},
  swvar:{name:'Switch - Normally Closed to Variable',tag:'sw',look:'sw',ins:[['in','a','variable'],['sw','b','sw']],outs:res,par:K('Constant'),run(c){c.o.out=c.i.sw?c.p.c:c.i.in;}},
  swcon:{name:'Switch - Normally Closed to Constant',tag:'sw',look:'sw',ins:[['in','a','variable'],['sw','b','sw']],outs:res,par:K('Constant'),run(c){c.o.out=c.i.sw?c.i.in:c.p.c;}},
  sw2:{name:'Switch',tag:'sw',look:'sw',ins:[['a','a','upper'],['b','a','lower'],['sw','b','sw']],outs:res,par:[],run(c){c.o.out=c.i.sw?c.i.b:c.i.a;}},
  block:{name:'Digital Wire Lock',tag:'LOCK',look:'gray',ins:bin,outs:bout,page:'l',par:[B('on','Lock Present Value',false),E('v','Locked Value',ONOFF,1),...SEEN],run(c){c.o.out=c.p.on?c.p.v:c.i.in;}},
  alock:{name:'Analog Wire Lock',tag:'LOCK',look:'gray',ins:one,outs:res,page:'l',par:[B('on','Lock Present Value',false),N('v','Locked Value',0),SHOWN,...SEEN],run(c){c.o.out=c.p.on?c.p.v:c.i.in;}},
 });
 // ---- Logic and math ----
 const nth=['','first','second','third','fourth','fifth'],gate=(name,tag,n,f)=>({name,tag,look:'gate',ins:Array.from({length:n},(_,k)=>['i'+(k+1),'b',n>1?nth[k+1]:'']),outs:bout,par:[],run(c){c.o.out=f(Object.values(c.i).slice(0,n));}}),logic={};
 for(const n of [2,3,4,5])logic['and'+n]=gate('And - '+n+' Input','and',n,v=>v.every(Boolean));for(const n of [2,3,4,5])logic['or'+n]=gate('Or - '+n+' Input','or',n,v=>v.some(Boolean));logic.xor=gate('Exclusive Or (XOR)','xor',2,v=>!!v[0]!==!!v[1]);logic.not=gate('Not','not',1,v=>!v[0]);add('Logic',logic);
 const m1=(name,tag,f,def=0)=>({name,tag,look:'math',ins:one,outs:res,par:K('Constant',def),run(c){c.o.out=f(c.i.in,c.p.c,c);}}),m2=(name,tag,f)=>({name,tag,look:'math',ins:two,outs:res,par:[],run(c){c.o.out=f(c.i.a,c.i.b,c);}}),fn=(name,tag,f)=>({name,tag,look:'math',ins:one,outs:res,par:[],run(c){c.o.out=f(c.i.in,c);}}),zero=c=>{c.warn('Divided by zero.');return 0;},sum=n=>({name:'Add '+n+' Variables',tag:'+',look:'math',ins:Array.from({length:n},(_,k)=>['i'+(k+1),'a',nth[k+1]]),outs:res,par:[],run(c){c.o.out=Object.values(c.i).slice(0,n).reduce((a,b)=>a+b,0);}});
 add('Math 1',{addc:m1('Add Constant to Variable','+',(a,b)=>a+b),subc:m1('Subtract Constant from Variable','-',(a,b)=>a-b),mulc:m1('Multiply Variable Times Constant','×',(a,b)=>a*b),divc:m1('Divide Variable by Constant','÷',(a,b,c)=>b?a/b:zero(c),1),modc:m1('Modulo Divide by Constant','mod',(a,b,c)=>b?a%b:zero(c),1),add2:sum(2),add3:sum(3),add4:sum(4),sub:m2('Subtract Two Variables','-',(a,b)=>a-b),mul:m2('Multiply Two Variables','×',(a,b)=>a*b),div:m2('Divide Two Variables','÷',(a,b,c)=>b?a/b:zero(c)),mod:m2('Modulus','mod',(a,b,c)=>b?a%b:zero(c)),avg:m2('Average','avg',(a,b)=>(a+b)/2),neg:fn('Change Sign','chs',a=>-a),abs:fn('Absolute Value','abs',Math.abs)});
 const deg=Math.PI/180;
 add('Math 2',{sin:fn('Sine','sin',a=>Math.sin(a*deg)),cos:fn('Cosine','cos',a=>Math.cos(a*deg)),tan:fn('Tangent','tan',(a,c)=>Math.abs(Math.cos(a*deg))<1e-12?(c.warn('The tangent of this angle has no value.'),0):Math.tan(a*deg)),ln:fn('Natural Log','ln',(a,c)=>a>0?Math.log(a):(c.warn('Only numbers above 0 have a logarithm.'),0)),log:fn('Log','log',(a,c)=>a>0?Math.log10(a):(c.warn('Only numbers above 0 have a logarithm.'),0)),
  exp:{...m2('Exponent','x^y',(a,b,c)=>{const v=b**a;if(Number.isFinite(v))return v;c.warn('This power has no value.');return 0;}),ins:[['a','a','y'],['b','a','x']]},sqrt:fn('Square Root','√',(a,c)=>a>=0?Math.sqrt(a):(c.warn('A negative number has no square root.'),0)),
  // The total changes once a minute, by the average of that minute.
  integ:{name:'Integrator',tag:'integral',look:'math',mem:true,ins:[['in','a','rate'],['clr','b','clr']],outs:res,par:[E('per','Rate',[[3600,'units/hour'],[60,'units/minute']])],run(c){const s=c.s;if(c.i.clr||c.first){c.o.out=0;s.n=s.t=0;return;}s.n+=c.i.in*c.dt;s.t+=c.dt;if(s.t>=60-1e-6){const whole=Math.floor((s.t+1e-6)/60)*60,part=s.n*whole/s.t;c.o.out+=part/c.p.per;s.n-=part;s.t=Math.max(0,s.t-whole);}}},round:fn('Round Up/Down','round',a=>Math.floor(a+0.5)),trunc:fn('Truncate','trunc',Math.trunc)});
 // ---- Misc ----
 function sun(c){const p=c.p,d=new Date(c.clock),n=(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate())-Date.UTC(d.getUTCFullYear(),0,0))/864e5,g=2*Math.PI/365*(n-1+0.5),eq=229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g)),de=0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)-0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g)-0.002697*Math.cos(3*g)+0.00148*Math.sin(3*g),la=p.lat*deg,h=Math.cos(90.833*deg)/(Math.cos(la)*Math.cos(de))-Math.tan(la)*Math.tan(de),ang=Math.acos(clamp(h,-1,1))/deg,noon=720-4*p.lon-eq+(p.gmt+(p.dst?1:0))*60,rise=noon-4*ang,set=noon+4*ang,m=minute(c.clock);c.o.rise=Math.round(rise);c.o.set=Math.round(set);c.o.day=m>=rise&&m<set;}
 const code=p=>{const r=SnapOcl.read(p.src);return r.error&&p.good?SnapOcl.read(p.good):r;};
 add('Misc',{
  proof:{name:'DO/DI Proof',tag:'Proof',look:'proof',mem:true,ins:[['cmd','b','do'],['fb','b','di']],outs:[['alrm','b','alrm'],['hand','b','hand']],par:[MS('t','Feedback Delay',60),MS('deb','Debounce Time',10)],run(c){const s=c.s,p=c.p;s.fb??=c.i.fb?1:0;const d=c.timer('d',(c.i.fb?1:0)!==s.fb);if(d>=p.deb-1e-6&&d>=0){s.fb=c.i.fb?1:0;delete s.d;}const a=c.timer('a',!!c.i.cmd&&!s.fb),h=c.timer('h',!c.i.cmd&&!!s.fb);c.o.alrm=a>=0&&a>=p.t-1e-6;c.o.hand=h>=0&&h>=p.t-1e-6;if(p.deb>p.t)c.warn('The debounce time is longer than the feedback delay: every start gives an alarm.');}},
  counter:{name:'Up/Down Counter',tag:'count',look:'count',mem:true,ins:[['inc','b','inc'],['dec','b','dec'],['clr','b','clr']],outs:res,par:[],run(c){const up=c.rise('i',c.i.inc),dn=c.rise('d',c.i.dec);c.o.out=c.i.clr?0:Math.max(0,(c.o.out||0)+(up?1:0)-(dn?1:0));}},
  text:{name:'Text',tag:'Text',look:'text',page:'x',par:[E('kind','Type',[['plain','Plain'],['line','Separator'],['bold','Bold']]),S('text','Property Page Text','',{max:300,rows:3}),...SEEN]},
  version:{name:'Version',tag:'Ver',look:'text',page:'n',par:[S('text','Version','0.0',{max:20})]},
  sun:{name:'Sunrise/Sunset',tag:'SUN',look:'sun',outs:[['day','b','daylight'],['rise','a','sunrise'],['set','a','sunset']],par:[N('lat','Latitude',33.75,{lo:-65,hi:65}),N('lon','Longitude (west is negative)',-84.38,{lo:-180,hi:180}),N('gmt','Hours from GMT',-5,{lo:-12,hi:14}),B('dst','Daylight saving time',false)],run:sun},
  // An OCL microblock gets its title and nibs from the text. While the text has an error it keeps the nibs of the last good text.
  ocl:{name:"OCL (Operator's Control Language)",tag:'ocl',look:'code',code:true,mem:true,page:'k',ins:p=>code(p).ins,outs:p=>code(p).outs,read:code,trouble:p=>SnapOcl.read(p.src).error,par:[S('src','Program','// Type the OCL program here',{rows:16,max:8000,code:true}),S('good','Last good program','',{max:8000,hide:true}),...SEEN],
   run(c){const P=code(c.p);if(c.s.src!==P){c.s.src=P;c.s.mem={};}const r=SnapOcl.run(P,c.s.mem,{ins:c.i,time:c.time,sys:k=>sysNow(c,k)});for(const [k]of P.outs)c.o[k]=r.out[k]??0;if(r.trouble)c.warn(r.trouble);}},
 });
 // Not in the palette any more. Programs that have one still open.
 T.mtext={fam:'',gone:true,name:'Multi-Text',tag:'M-TEXT',look:'stat',page:'m',ins:[['in','a','']],par:[S('lines','Texts, one per line','Off\nHeating\nCooling',{rows:5,max:760}),...SEEN],run(c){c.o.pv=Math.round(c.i.in);}};
 // ---- Custom microblocks, wire tools and figures ----
 const port=(name,tag,dir,kind)=>({fam:'Custom',name,tag,look:'port',port:dir,kind,par:[]});
 Object.assign(T,{cia:port('Analog custom input','AI','in','a'),cib:port('Binary custom input','BI','in','b'),coa:port('Analog custom output','AO','out','a'),cob:port('Binary custom output','BO','out','b')});
 T.custom={fam:'Custom',name:'Custom Microblock',tag:'',look:'custom',custom:true,par:[]};
 T.label={fam:'Wire',name:'Label',tag:'LABEL',look:'label',label:true,par:[E('dir','Direction',[['out','Output label'],['in','Input label']]),S('text','Label Text','',{max:24})]};
 const PAINT=[['#e8eaed','White'],['#9aa0a6','Gray'],['#f2d22e','Yellow'],['#62b4f0','Blue'],['#6ccf7c','Green'],['#ef8c22','Orange'],['#f0786c','Red']],FILL=E('fill','Fill',[['','No fill'],['#1f2937','Dark blue'],['#1f3326','Dark green'],['#3a2a20','Dark brown'],['#2c2c30','Dark gray']]),fig=(name,more=[])=>({name,look:'figure',figure:true,par:[N('w','Width',120,{lo:-4000,hi:4000}),N('h','Height',64,{lo:-4000,hi:4000}),E('color','Color',PAINT,'#9aa0a6'),...more]});
 add('Figure',{line:fig('Line',[N('sw','Line width',1,{lo:1,hi:6,whole:true})]),rect:fig('Rectangle',[N('sw','Line width',1,{lo:0,hi:6,whole:true}),FILL]),ellipse:fig('Ellipse',[N('sw','Line width',1,{lo:0,hi:6,whole:true}),FILL])});
 T.note={fam:'Figure',name:'Text figure',look:'figure',figure:true,par:[S('text','Text','Text',{max:200,rows:2}),N('size','Size',12,{lo:6,hi:48,whole:true}),B('bold','Bold'),B('ital','Italics'),E('color','Foreground',PAINT,'#e8eaed')]};
 // ---- Programs saved before edition 5.74 (version 1): old defaults, minutes instead of seconds, options that changed ----
 const WAS={tlo:{hold:1,each:1800,most:5400},rs:{lim:5,each:1800,most:14400},pulse:{unit:'kW',gain:1},motor:{travel:150,pulse:0},pwm:{m0:0,m1:40,rmin:60,rmax:600},ano:{cov:true},ano2:{cov:true},bno:{cov:true},bno2:{cov:true},asvi:{n:2},sysvar:{v:'oat'},sysstat:{v:'oav'},spopt:{init:60,min:55,max:65,trim:0.25,resp:-0.5,most:2},setcolorif:{color:7},lin:{a:35,b:65,x:180,y:120},version:{text:'1.0'},setpoint:{b1:1,b2:2,d1:1,d2:2,d3:4,hcap:3,ccap:3}};
 function upgrade(item,raw){
  const p={...WAS[item.t],...item.p},i={...item,p},set=raw.setup||{},was={...raw.sim?.[i.id]},split=(from,...to)=>{if(from in p)for(const k of to)p[k]=p[from];};
  if(i.t==='tlo'||i.t==='rs'){p.each/=60;p.most/=60;if(i.t==='tlo')p.width=p.most;}if(i.t==='pwm')p.m0=Math.max(0.1,p.m0);if(i.t==='timeclock'&&p.ovr)p.ovro=true;if(i.t==='alarm'&&'alOn'in p)p.src=p.alOn;
  if(i.t==='asvi')for(let k=1;k<=5;k++)p['e'+k]=k<=p.n;if(i.t==='bsvi'){if('v'in was)was.v0=was.v;if('ok'in was)was.ok0=was.ok;}
  if(i.t==='setpoint'){split('b1','yel','lbl');split('b2','org','dbl');for(const n of [1,2,3])split('d'+n,'cd'+n,'hd'+n);p.nsb=true;if(p.oat||p.hosi||p.cosi)p.ostart=true;if(p.hdem||p.cdem)p.dem=true;if(p.hadj||p.cadj)p.adj=true;}
  // Outside air is not a system variable. It becomes a network input with the value it had.
  if(i.t==='sysvar'&&/^oa/.test(p.v)){const f=set.metric||raw.metric?set.oat*1.8+32:set.oat,v=p.v==='oat'?set.oat:p.v==='oah'?set.oah:enth(f,set.oah);i.t='ani';i.p={};was.v=Number.isFinite(v)?Math.round(v*100)/100:70;}
  if(i.t==='sysstat'){if(p.v==='oav'){i.t='bni';i.p={text:'yesno'};was.v=+(set.oav!==false);}else p.v='read';}
  i.sim=was;return i;
 }
 return {id:'snap',v:2,upgrade,types:T,families,COLORS,WEEK,UNITS,STATES,ADDR,PATH,AHU,TERM,signal,enth,dewp,wet,occAt,untilChange,
  ctypes:[['ccn','CCN'],['ivu','i-Vu Integrator'],['open','Open (non-PIC)'],['psm','PSM'],['zone','Zone Controller II']],
  // Monday, January 4, 2027, 8:00 AM.
  setup:{start:Date.UTC(2027,0,4,8,0,0),every:1,one:1,comm:true},
  setupFields:[{id:'start',t:'n',lo:0,hi:4e12},MS('every','Step Every',1,{lo:1,hi:60}),MS('one','One Step =',1,{lo:1,hi:86400}),B('comm','Communications Ok',true)]};
})();
