// Sample control programs. Each one is a complete drawing: open it as a program, or place it in your own program as a symbol.
// put(key, type, column, row, name, settings, simulation values): columns and rows are 8 wide. join('a.pin > b.pin').
const SnapPrograms=(()=>{
 const list=[];
 function make(name,help,build){
  const id=name.toLowerCase().replace(/[^a-z0-9]+/g,'_');
  list.push({id,name,help,program(){
   const prog=SnapEngine.blank(SNAP,id),at={},page={now:''};
   const put=(key,t,x,y,label,p={},sim)=>{const i=SnapEngine.add(SNAP,prog,t,x*8,y*8,page.now,p,label);at[key]=i;if(sim)prog.sim[i.id]=sim;return i;};
   const end=s=>{const [k,pin]=s.trim().split('.');const i=at[k];if(SNAP.types[i.t].custom)return {i:i.id,p:at[pin].id};return {i:i.id,p:pin||(SNAP.types[i.t].label?'x':'io')};};
   const join=(...pairs)=>{for(const s of pairs){const [a,b]=s.split('>');SnapEngine.wire(prog,end(a),end(b),page.now);}};
   const label=(key,text,x,y,dir)=>put(key,'label',x,y,undefined,{dir,text}),step=(i,run)=>{const was=page.now;page.now=i.id;run();page.now=was;},say=(text,x,y,size=13,color='#e8eaed',bold=true)=>put('n'+prog.seq,'note',x,y,undefined,{text,size,color,bold});
   const frame=(x,y,w,h,fill='#1f2937')=>put('f'+prog.seq,'rect',x,y,undefined,{w:w*8,h:h*8,fill,color:'#9aa0a6'});
   build({put,join,label,step,say,frame,prog});return prog;}});
 }
 make('Supply Fan','Starts a fan, proves it with the status input, and raises an alarm when the fan does not start or runs without a command.',({put,join,say})=>{
  say('Supply fan with proof and runtime',4,2);
  put('run','bpar',4,7,'Fan Run',{v:1,text:'run'});put('min','minonoff',20,6,'Fan Min On Off',{on:120,off:120});put('fan','bo',37,7,'Supply Fan',{num:1,text:'run'});
  put('sts','bi',4,14,'Fan Status',{num:1,text:'run'});put('proof','proof',37,12,'Fan Proof',{t:30,deb:5});put('fail','alarm',51,12,'Fan Failure',{alText:'The supply fan is on, but there is no status.'});put('hand','alarm',51,16,'Fan In Hand',{alText:'The supply fan runs without a command.',alDelay:10});
  put('hrs','runacc',37,20,'Fan Runtime');put('lim','ifgtc',54,20,'Service Limit',{trip:2000});put('svc','alarm',66,21,'Fan Service Due');put('off','bcon',22,22,'Never Clear');
  join('run.out>min.in','min.out>fan.in','min.out>proof.cmd','sts.out>proof.fb','proof.alrm>fail.in','proof.hand>hand.in','sts.out>hrs.in','off.out>hrs.clr','hrs.out>lim.in','lim.out>svc.in');
 });
 make('Heat Cool Zone','A schedule and a zone sensor drive the Setpoint microblock. Its color starts one stage of heating or cooling.',({put,join,say})=>{
  say('Zone setpoint with colors, one heat and one cool',4,2);
  put('clk','timeclock',4,7,'Occupancy');put('zt','ai',4,14,'Zone Temp',{num:1},{v:78});put('sp','setpoint',24,6,'Zone Setpoint');
  put('cool','ifcolor',48,6,'Cooling Colors',{c7:true,c8:true,c9:true});put('heat','ifcolor',48,12,'Heating Colors',{c7:false,c8:false,c4:true,c3:true,c2:true});
  put('mc','minonoff',62,6,'Cool Min On Off',{on:180,off:300});put('mh','minonoff',62,12,'Heat Min On Off',{on:120,off:120});put('dx','bo',76,7,'Cooling Stage',{num:1});put('ht','bo',76,13,'Heating Stage',{num:2});
  put('hs','asta',48,18,'Heating Setpoint',{unit:'°F'});put('cs','asta',48,22,'Cooling Setpoint',{unit:'°F'});
  join('clk.occ>sp.occ','clk.for>sp.for','zt.out>sp.zone','sp.color>cool.in','sp.color>heat.in','cool.out>mc.in','heat.out>mh.in','mc.out>dx.in','mh.out>ht.in','sp.ht>hs.in','sp.cl>cs.in');
 });
 make('Hot Water Reset','Colder outside means hotter water: 180 °F at 0 °F outside, 120 °F at 60 °F, with limits. A PID holds the supply temperature with the valve.',({put,join,say})=>{
  say('Hot water setpoint reset from outside air',4,2);
  put('oat','ani',4,7,'Outside Air Temp',{addr:'bacnet://this/ai:1',unit:'°F'},{v:30});put('lin','lin',26,6,'Reset Schedule',{a:0,b:60,x:180,y:120});put('hi','chlim',42,6,'Highest Setpoint',{c:180});put('lo','cllim',55,6,'Lowest Setpoint',{c:120});put('sts','bavs',69,7,'HW Setpoint',{unit:'°F'});
  put('go','bi',4,13,'HW Pump Status',{num:1,text:'run'},{v:1});put('hws','ai',4,18,'HW Supply Temp',{num:2,trOn:true},{v:146});put('pid','pid',42,12,'HW Valve PID',{type:'reverse',kp:4,ki:0.5});put('vlv','ao',62,13,'HW Valve',{num:1,trOn:true});
  join('oat.out>lin.in','lin.out>hi.in','hi.out>lo.in','lo.out>sts.in','go.out>pid.go','lo.out>pid.sp','hws.out>pid.in','pid.out>vlv.in');
 });
 make('Chilled Water Valve','A direct acting PID opens the cooling valve when the supply air is warmer than its setpoint. It stops with the fan.',({put,join,say})=>{
  say('Supply air temperature control',4,2);
  put('fan','bi',4,7,'Fan Status',{num:1,text:'run'},{v:1});put('sp','bavp',4,11,'Supply Air Setpoint',{v:55,unit:'°F'});put('sat','ai',4,15,'Supply Air Temp',{num:2,alOn:true,alLo:45,alHi:120,alDead:3,alDelay:300},{v:58});
  put('pid','pid',30,7,'Cooling PID',{kp:10,ki:0.5});put('vlv','ao',50,8,'CHW Valve',{num:1,trOn:true});put('log','atrend',50,12,'Supply Air Log',{trEvery:15});
  join('fan.out>pid.go','sp.out>pid.sp','sat.out>pid.in','pid.out>vlv.in','sat.out>log.in');
 });
 make('Two Stage Unit','Yellow starts the first compressor, orange and red start the second one too. Each stage has its own minimum times and runtime.',({put,join,say})=>{
  say('Packaged unit with two cooling stages',4,2);
  put('clk','timeclock',4,7,'Unit Occupancy');put('zt','ai',4,14,'Zone Temp',{num:1,trOn:true},{v:77.5});put('sp','setpoint',22,6,'Unit Setpoint',{hs:70,cs:74});
  put('c1','ifcolor',44,6,'Stage 1 Colors',{c7:true,c8:true,c9:true});put('c2','ifcolor',44,14,'Stage 2 Colors',{c7:false,c8:true,c9:true});put('m1','minonoff',57,6,'Stage 1 Min',{on:180,off:300});put('d2','dom',57,14,'Stage 2 Delay',{t:120});put('m2','minonoff',68,14,'Stage 2 Min',{on:180,off:300});
  put('y1','bo',72,7,'Cooling Stage 1',{num:1});put('y2','bo',82,15,'Cooling Stage 2',{num:2});put('occ','bo',22,17,'Supply Fan',{num:3});
  join('clk.occ>sp.occ','clk.occ>occ.in','clk.for>sp.for','zt.out>sp.zone','sp.color>c1.in','sp.color>c2.in','c1.out>m1.in','c2.out>d2.in','d2.out>m2.in','m1.out>y1.in','m2.out>y2.in');
 });
 make('Economizer Enable','Free cooling is allowed when the outside air is dry enough, cooler than the return air, not too cold, and its reading is valid.',({put,join,say})=>{
  say('Economizer enable',4,2);
  put('oat','sysvar',4,7,'Outside Temp',{v:'oat'});put('oah','sysvar',4,11,'Outside Humidity',{v:'oah'});put('rat','ai',4,21,'Return Air Temp',{num:1},{v:74});put('ok','sysstat',4,28,'Outside Air Valid',{v:'oav'});
  put('h','enth',28,8,'Outside Enthalpy');put('dry','ifltc',42,8,'Dry Enough',{trip:28,hyst:1});put('cool','ifltv',42,17,'Cooler Than Return',{hyst:2});put('warm','ifgtc',42,23,'Above 35',{trip:35,hyst:2});put('and','and4',60,14,'All True');put('en','bbvs',70,16,'Economizer Enable');
  join('oat.out>h.t','oah.out>h.h','h.out>dry.in','oat.out>cool.in','rat.out>cool.b','oat.out>warm.in','dry.out>and.i1','cool.out>and.i2','warm.out>and.i3','ok.out>and.i4','and.out>en.in');
 });
 make('Trim and Respond','The supply air setpoint creeps up a little every 5 minutes. Every zone that asks for cooling pulls it down.',({put,join,say})=>{
  say('Supply air setpoint from cooling requests',4,2);
  put('req','ani',4,7,'Cooling Requests',{addr:'bacnet://*/av:12',unit:''},{v:3});put('go','bi',4,11,'Fan Status',{num:1,text:'run'},{v:1});put('opt','spopt',28,6,'Setpoint Optimization',{init:60,min:55,max:65,trim:0.25,resp:-0.5,most:2});
  put('sts','bavs',46,8,'Supply Air Setpoint',{unit:'°F'});put('log','atrend',46,12,'Setpoint Log',{trEvery:300});
  join('req.out>opt.req','go.out>opt.go','opt.out>sts.in','opt.out>log.in');
 });
 make('Heartbeat','A counter goes up all the time. When the number that arrives stops changing for 2 minutes, communication is lost.',({put,join,label,say})=>{
  say('Sender: counts from 0 to 60 and starts again',4,2);
  put('not','not',8,8,'Flip');put('dom','dom',18,7,'Every 5 Seconds',{t:5});put('cnt','counter',34,6,'Heartbeat Counter');put('off','bcon',18,14,'No Down');put('gt','ifgtc',50,11,'Above 60',{trip:60});put('beat','bavs',62,8,'Heartbeat');
  join('not.out>dom.in','dom.out>not.i1','dom.out>cnt.inc','off.out>cnt.dec','cnt.out>gt.in','gt.out>cnt.clr','cnt.out>beat.in');
  say('Receiver: is the number still changing?',4,20);
  put('in','ani',4,25,'Heartbeat From Unit',{addr:'bacnet://1001/av:7',rate:5,unit:''},{v:12});put('hist','hist',38,28,'Last Number');put('eq','ifeqv',56,25,'Same Number');put('chg','not',70,26,'Changed');put('wait','dom',62,32,'No Change',{t:120});put('alm','alarm',74,33,'Communication Lost',{alText:'The heartbeat stopped.'});
  label('l1','SAME',68,30,'out');label('l2','CHG',80,26,'out');label('l3','CHG',28,31,'in');label('l4','SAME',51,33,'in');
  join('in.out>hist.in','in.out>eq.in','hist.out>eq.b','eq.out>chg.i1','eq.out>l1.x','chg.out>l2.x','l3.x>hist.rec','l4.x>wait.in','wait.out>alm.in');
 });
 make('VAV Box With Reheat','Two PIDs turn the zone error into a cooling and a heating demand. Airflow Control moves the damper, and the reheat valve follows the heating demand.',({put,join,say})=>{
  say('Single duct VAV box with hot water reheat',4,2);
  put('clk','timeclock',4,7,'Zone Occupancy');put('zt','ai',4,14,'Zone Temp',{num:1},{v:78});put('sp','setpoint',22,6,'Zone Setpoint');put('on','bcon',30,17,'Always On',{v:1});
  put('pc','pid',46,8,'Cooling Demand',{type:'direct',kp:25,ki:1});put('ph','pid',46,18,'Heating Demand',{type:'reverse',kp:25,ki:1});put('air','airflow',66,8,'Airflow Control');put('vlv','ao',88,9,'Reheat Valve',{num:1});put('flow','bavs',88,13,'Airflow',{unit:'cfm'});put('fsp','bavs',88,17,'Airflow Setpoint',{unit:'cfm'});
  join('clk.occ>sp.occ','clk.for>sp.for','zt.out>sp.zone','on.out>pc.go','on.out>ph.go','sp.cl>pc.sp','sp.ht>ph.sp','zt.out>pc.in','zt.out>ph.in','clk.occ>air.occ','pc.out>air.clg','ph.out>air.htg','air.aux>vlv.in','air.flow>flow.in','air.sp>fsp.in');
 });
 make('Boiler Stages','One PID, four boilers: the first starts at 30 %, the last at 90 %. Each has a minimum on and off time.',({put,join,say})=>{
  say('Four stages from one PID',4,2);
  put('en','bpar',4,7,'Boilers Enabled',{v:1});put('sp','apar',4,11,'HW Setpoint',{v:160,unit:'°F'});put('hws','ai',4,15,'HW Supply Temp',{num:1},{v:150});put('pid','pid',28,7,'Boiler PID',{type:'reverse',kp:3,ki:0.3});
  for(let k=0;k<4;k++){put('g'+k,'ifgtc',46,6+k*6,'Start Boiler '+(k+1),{trip:30+k*20,hyst:15});put('m'+k,'minonoff',58,6+k*6,'Boiler '+(k+1)+' Min',{on:300,off:300});put('b'+k,'bo',72,7+k*6,'Boiler '+(k+1),{num:k+1});join(`pid.out>g${k}.in`,`g${k}.out>m${k}.in`,`m${k}.out>b${k}.in`);}
  join('en.out>pid.go','sp.out>pid.sp','hws.out>pid.in');
 });
 make('Lead Standby Pumps','One pump runs. After a week, or when it fails, the other one takes over. The delays on break bridge the change.',({put,join,say})=>{
  say('Lead and standby pumps',4,2);
  put('go','bpar',4,7,'Pumps Enabled',{v:1,text:'run'});put('swap','bpar',4,11,'Swap Now');put('s1','bi',4,17,'Pump 1 Status',{num:1,text:'run'},{v:1});put('s2','bi',4,21,'Pump 2 Status',{num:2,text:'run'},{v:1});
  put('lead','lead',28,7,'Lead Standby',{hours:168});put('d1','dob',46,8,'Pump 1 Off Delay',{t:15});put('d2','dob',46,14,'Pump 2 Off Delay',{t:15});put('p1','bo',60,9,'Pump 1',{num:1,text:'run'});put('p2','bo',60,15,'Pump 2',{num:2,text:'run'});
  put('f1','proof',60,20,'Pump 1 Proof',{t:30,deb:5});put('f2','proof',60,27,'Pump 2 Proof',{t:30,deb:5});put('sts','bsta',46,3,'Roles Exchanged',{text:'yesno'});
  put('l1','latch',74,20,'Pump 1 Failed');put('l2','latch',74,27,'Pump 2 Failed');put('rs','bpar',28,33,'Reset Failures');put('a1','alarm',90,21,'Pump 1 Failure');put('a2','alarm',90,28,'Pump 2 Failure');
  put('t1','label',86,24,undefined,{dir:'out',text:'A1'});put('t2','label',86,31,undefined,{dir:'out',text:'A2'});put('u1','label',20,24,undefined,{dir:'in',text:'A1'});put('u2','label',20,27,undefined,{dir:'in',text:'A2'});
  join('go.out>lead.go','swap.out>lead.swap','u1.x>lead.a1','u2.x>lead.a2','lead.lstat>sts.in','lead.o1>d1.in','lead.o2>d2.in','d1.out>p1.in','d2.out>p2.in','d1.out>f1.cmd','s1.out>f1.fb','d2.out>f2.cmd','s2.out>f2.fb','f1.alrm>l1.in','f2.alrm>l2.in','rs.out>l1.clr','rs.out>l2.clr','l1.out>a1.in','l2.out>a2.in','l1.out>t1.x','l2.out>t2.x');
 });
 make('Wireless Zone Sensor','The Rnet microblocks: a Sensor Binder, a zone temperature from two sensors, and an alarm when no sensor sends a valid value.',({put,join,say})=>{
  say('Zone temperature from sensors on the Rnet',4,2);
  put('bind','binder',4,7,'Sensor Binder',{count:2});put('lost','alarm',28,7,'Sensor Lost',{alDelay:60});put('zt','asvi',4,12,'Zone Temp',{n:2,mix:'avg'});put('clk','timeclock',4,18,'Zone Occupancy');put('sp','setpoint',32,12,'Zone Setpoint');put('not','not',32,26,'No Value');put('bad','alarm',42,26,'No Zone Temp',{alDelay:60});put('col','prime',56,14,'Zone Color',{unit:''});
  join('bind.alarm>lost.in','clk.occ>sp.occ','clk.for>sp.for','zt.out>sp.zone','zt.ok>not.i1','not.out>bad.in','sp.color>col.in');
 });
 make('External Schedule','A parameter chooses who decides: the schedule of this program, or an occupancy command from another device.',({put,join,say})=>{
  say('Occupancy from this schedule or from another system',4,2);
  put('use','bbvp',4,7,'Use External Schedule',{text:'yesno'});put('cmd','bni',4,11,'External Occupancy',{addr:'bacnet://2001/bv:3',text:'occ'},{v:1});put('clk','timeclock',34,7,'Unit Occupancy',{ext:true});put('fan','bo',54,8,'Supply Fan',{num:1,text:'run'});put('left','asta',54,12,'Minutes To Change',{unit:'min'});
  join('use.out>clk.ext','cmd.out>clk.cmd','clk.occ>fan.in','clk.for>left.in');
 });
 make('Custom Microblock','Three temperatures averaged inside a custom microblock. Right-click it and choose Step Inside Custom Microblock.',({put,join,step,say})=>{
  say('Average of three, packed in a custom microblock',4,2);
  put('r1','ai',4,7,'Room 1 Temp',{num:1},{v:71});put('r2','ai',4,11,'Room 2 Temp',{num:2},{v:73});put('r3','ai',4,15,'Room 3 Temp',{num:3},{v:78});const c=put('avg3','custom',26,7,'Average Of 3');
  step(c,()=>{put('ia','cia',4,6,'Temp 1');put('ib','cia',4,10,'Temp 2');put('ic','cia',4,14,'Temp 3');put('sum','add3',20,7,'Sum');put('div','divc',30,8,'Divide',{c:3});put('oa','coa',42,8,'Average');join('ia.io>sum.i1','ib.io>sum.i2','ic.io>sum.i3','sum.out>div.in','div.out>oa.io');});
  put('sts','bavs',44,9,'Average Zone Temp',{unit:'°F'});join('r1.out>avg3.ia','r2.out>avg3.ib','r3.out>avg3.ic','avg3.oa>sts.in');
 });
 return {list,get:id=>list.find(x=>x.id===id)};
})();
