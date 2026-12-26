// Sample control programs. Each one is a complete drawing: open it as a program, or place it in your own program as a symbol.
// put(key, type, column, row, name, settings, simulation values): columns and rows are 8 wide. A row can also be 'a.pin > pin': the two nibs are on one line. join('a.pin > b.pin').
const SnapPrograms=(()=>{
 const list=[];
 function make(name,help,build){
  const id=name.toLowerCase().replace(/[^a-z0-9]+/g,'_');
  list.push({id,name,help,program(){
   const prog=SnapEngine.blank(SNAP,id),at={},page={now:''},box=i=>SnapDraw.box(prog,i);
   const end=s=>{const [k,pin]=s.trim().split('.');const i=at[k];if(SNAP.types[i.t].custom)return {i:i.id,p:at[pin].id};return {i:i.id,p:pin||(SNAP.types[i.t].label?'x':'io')};};
   const spot=s=>{const e=end(s),i=SnapEngine.get(prog,e.i),q=box(i).pins[e.p];return {x:i.x+q.x,y:i.y+q.y};};
   const put=(key,t,x,y,label,p={},sim)=>{const i=SnapEngine.add(SNAP,prog,t,x*8,typeof y==='number'?y*8:0,page.now,p,label);at[key]=i;if(typeof y==='string'){const [a,pin]=y.split('>');i.y=spot(a).y-box(i).pins[pin.trim()].y;}if(sim)prog.sim[i.id]=sim;return i;};
   const join=(...pairs)=>{for(const s of pairs){const [a,b]=s.split('>');SnapEngine.wire(prog,end(a),end(b),page.now);}};
   // Labels: tag ends the wire of an output, use starts a wire to an input.
   const tag=(text,x,from,y)=>{const k='t'+prog.seq;put(k,'label',x,y??from+'>x',undefined,{dir:'out',text});join(from+'>'+k+'.x');},use=(text,to,gap=2)=>{const k='u'+prog.seq,i=put(k,'label',0,to+'>x',undefined,{dir:'in',text});i.x=spot(to).x-gap*8-box(i).pins.x.x;join(k+'.x>'+to);};
   const step=(i,run)=>{const was=page.now;page.now=i.id;run();page.now=was;},say=(text,x,y,size=13,color='#f0786c')=>put('n'+prog.seq,'note',x,y,undefined,{text,size,color,bold:false});
   const word=(text,x,key)=>{const i=say(text,x,0,8,'#9aa0a6');i.y=at[key].y+8;};
   build({put,join,tag,use,step,say,word});return prog;}});
 }
 make('Supply Fan','Starts a fan, proves it with the status input, and raises an alarm when the fan does not start or runs without a command.',({put,join,say,word})=>{
  say('Supply fan with proof and runtime',2,2);
  put('run','bpar',11,6,'Fan Run',{v:1,text:'run'});word('Fan Run',2,'run');put('min','minonoff',22,'run.out>in','Fan Min On Off',{on:120,off:120});put('fan','bo',38,'min.out>in','Supply Fan',{num:1,text:'run'});
  put('sts','bi',2,13,'Fan Status',{num:1,text:'run'});put('proof','proof',30,'sts.out>fb','Fan Proof',{t:30,deb:5});put('fail','alarm',38,'proof.alrm>in','Fan Failure',{alText:'The supply fan is on, but there is no status.'});put('hand','alarm',38,18,'Fan In Hand',{alText:'The supply fan runs without a command.',alDelay:10});
  put('hrs','runacc',22,24,'Fan Runtime');put('lim','ifgtc',30,'hrs.out>in','Service Limit',{trip:2000});put('svc','alarm',38,24,'Fan Service Due',{alText:'The supply fan has run for 2000 hours.'});put('off','bcon',11,'hrs.clr>out','Never Clear');
  word('Failed',49,'fail');word('In hand',49,'hand');word('Service due',49,'svc');
  join('run.out>min.in','min.out>fan.in','min.out>proof.cmd','sts.out>proof.fb','proof.alrm>fail.in','proof.hand>hand.in','sts.out>hrs.in','off.out>hrs.clr','hrs.out>lim.in','lim.out>svc.in');
 });
 make('Heat Cool Zone','A schedule and a zone sensor drive the Setpoint microblock. Its color starts one stage of heating or cooling.',({put,join,say,word})=>{
  say('Zone setpoint with colors, one heat and one cool',2,1);
  put('clk','timeclock',13,5,'Occupancy');put('sp','setpoint',20,7,'Zone Setpoint');put('zt','ai',2,'sp.zone>out','Zone Temp',{num:1},{v:78});
  put('cool','ifcolor',31,3,'Cooling Colors',{c7:true,c8:true,c9:true});put('heat','ifcolor',31,'sp.color>in','Heating Colors',{c7:false,c8:false,c4:true,c3:true,c2:true});
  put('mc','minonoff',41,'cool.out>in','Cool Min On Off',{on:180,off:300});put('mh','minonoff',41,'heat.out>in','Heat Min On Off',{on:120,off:120});put('dx','bo',51,'mc.out>in','Cooling Stage',{num:1});put('ht','bo',51,'mh.out>in','Heating Stage',{num:2});
  put('hs','asta',31,'sp.ht>in','Heating Setpoint',{unit:'°F'});put('cs','asta',31,15,'Cooling Setpoint',{unit:'°F'});word('Heating setpoint',39,'hs');word('Cooling setpoint',39,'cs');
  join('clk.occ>sp.occ','clk.for>sp.for','zt.out>sp.zone','sp.color>cool.in','sp.color>heat.in','cool.out>mc.in','heat.out>mh.in','mc.out>dx.in','mh.out>ht.in','sp.ht>hs.in','sp.cl>cs.in');
 });
 make('Hot Water Reset','Colder outside means hotter water: 180 °F at 0 °F outside, 120 °F at 60 °F, with limits. A PID holds the supply temperature with the valve.',({put,join,say,word})=>{
  say('Hot water setpoint reset from outside air',2,2);
  put('oat','ani',2,6,'Outside Air Temp',{addr:'bacnet://this/ai:1',unit:'°F'},{v:30});put('lin','lin',20,'oat.out>in','Reset Schedule',{a:0,b:60,x:180,y:120});put('hi','chlim',28,'lin.out>in','Highest Setpoint',{c:180});put('lo','cllim',36,'hi.out>in','Lowest Setpoint',{c:120});put('sts','bavs',46,'lo.out>in','HW Setpoint',{unit:'°F'});word('HW Setpoint',56,'sts');
  put('pid','pid',44,14,'HW Valve PID',{type:'reverse',kp:4,ki:0.5});put('go','bi',2,'pid.go>out','HW Pump Status',{num:1,text:'run'},{v:1});put('hws','ai',2,22,'HW Supply Temp',{num:2,trOn:true},{v:146});put('vlv','ao',58,'pid.out>in','HW Valve',{num:1,trOn:true});
  join('oat.out>lin.in','lin.out>hi.in','hi.out>lo.in','lo.out>sts.in','go.out>pid.go','lo.out>pid.sp','hws.out>pid.in','pid.out>vlv.in');
 });
 make('Chilled Water Valve','A direct acting PID opens the cooling valve when the supply air is warmer than its setpoint. It stops with the fan.',({put,join,say,word})=>{
  say('Supply air temperature control',2,2);
  put('pid','pid',26,5,'Cooling PID',{kp:10,ki:0.5});put('fan','bi',2,6,'Fan Status',{num:1,text:'run'},{v:1});put('sp','bavp',14,'pid.sp>out','Supply Air Setpoint',{v:55,unit:'°F'});word('Supply Air Setpoint',2,'sp');put('sat','ai',2,15,'Supply Air Temp',{num:2,alOn:true,alLo:45,alHi:120,alDead:3,alDelay:300},{v:58});
  put('vlv','ao',39,'pid.out>in','CHW Valve',{num:1,trOn:true});put('log','atrend',39,'sat.out>in','Supply Air Log',{trEvery:15});
  join('fan.out>pid.go','sp.out>pid.sp','sat.out>pid.in','pid.out>vlv.in','sat.out>log.in');
 });
 make('Two Stage Unit','Yellow starts the first compressor, orange and red start the second one too. Each stage has its own minimum times and runtime.',({put,join,say})=>{
  say('Packaged unit with two cooling stages',2,1);
  put('clk','timeclock',13,5,'Unit Occupancy');put('sp','setpoint',21,7,'Unit Setpoint',{hs:70,cs:74});put('zt','ai',2,'sp.zone>out','Zone Temp',{num:1,trOn:true},{v:77.5});
  put('c1','ifcolor',35,'sp.color>in','Stage 1 Colors',{c7:true,c8:true,c9:true});put('c2','ifcolor',35,13,'Stage 2 Colors',{c7:false,c8:true,c9:true});put('m1','minonoff',45,'c1.out>in','Stage 1 Min',{on:180,off:300});put('d2','dom',45,'c2.out>in','Stage 2 Delay',{t:120});put('m2','minonoff',53,'d2.out>in','Stage 2 Min',{on:180,off:300});
  put('y1','bo',61,'m1.out>in','Cooling Stage 1',{num:1});put('y2','bo',61,'m2.out>in','Cooling Stage 2',{num:2});put('fan','bo',21,19,'Supply Fan',{num:3});
  join('clk.occ>sp.occ','clk.occ>fan.in','clk.for>sp.for','zt.out>sp.zone','sp.color>c1.in','sp.color>c2.in','c1.out>m1.in','c2.out>d2.in','d2.out>m2.in','m1.out>y1.in','m2.out>y2.in');
 });
 make('Economizer Enable','Free cooling is allowed when the outside air is dry enough, cooler than the return air, not too cold, and its reading is valid.',({put,join,say,word})=>{
  say('Economizer enable',2,2);
  put('oat','ani2',2,6,'Outside Air Temp',{addr:'bacnet://*/oa_temp',addr2:'bacnet://1002/ai:1',unit:'°F',rate:10},{v:55,ok:1,ok2:0});put('oah','ani',2,14,'Outside Humidity',{addr:'bacnet://*/oa_humidity',unit:'%',rate:10},{v:50});put('rat','ai',2,20,'Return Air Temp',{num:1},{v:74});
  put('warm','ifgtc',28,'oat.out>in','Above 35',{trip:35,hyst:2});put('h','enth',20,12,'Outside Enthalpy');put('dry','ifltc',28,'h.out>in','Dry Enough',{trip:28,hyst:1});put('cool','ifltv',28,'rat.out>b','Cooler Than Return',{hyst:2});put('and','and4',36,'dry.out>i3','All True');put('en','bbvs',42,'and.out>in','Economizer Enable');word('Economizer Enable',51,'en');
  join('oat.out>h.t','oah.out>h.h','h.out>dry.in','oat.out>cool.in','rat.out>cool.b','oat.out>warm.in','warm.out>and.i1','oat.ok>and.i2','dry.out>and.i3','cool.out>and.i4','and.out>en.in');
 });
 make('Trim and Respond','The supply air setpoint creeps up a little every 5 minutes. Every zone that asks for cooling pulls it down.',({put,join,say,word})=>{
  say('Supply air setpoint from cooling requests',2,2);
  put('req','ani',2,6,'Cooling Requests',{addr:'bacnet://*/av:12',unit:''},{v:3});put('go','bi',2,10,'Fan Status',{num:1,text:'run'},{v:1});put('opt','spopt',20,'req.out>req','Setpoint Optimization',{init:60,min:55,max:65,trim:0.25,resp:-0.5,most:-2});
  put('sts','bavs',28,'opt.out>in','Supply Air Setpoint',{unit:'°F'});word('Supply Air Setpoint',38,'sts');put('log','atrend',28,10,'Setpoint Log',{trEvery:300});
  join('req.out>opt.req','go.out>opt.go','opt.out>sts.in','opt.out>log.in');
 });
 make('Heartbeat','A counter goes up all the time. When the number that arrives stops changing for 2 minutes, communication is lost.',({put,join,tag,use,say,word})=>{
  say('Sender: counts from 0 to 60 and starts again',2,2);
  put('not','not',6,7,'Flip');put('dom','dom',14,'not.out>in','Every 5 Seconds',{t:5});put('cnt','counter',28,'dom.out>inc','Heartbeat Counter');put('off','bcon',14,14,'No Down');put('gt','ifgtc',36,14,'Above 60',{trip:60});put('beat','bavs',46,'cnt.out>in','Heartbeat');word('Heartbeat',56,'beat');
  join('not.out>dom.in','dom.out>not.i1','dom.out>cnt.inc','off.out>cnt.dec','cnt.out>gt.in','gt.out>cnt.clr','cnt.out>beat.in');
  say('Receiver: is the number still changing?',2,21);
  put('in','ani',2,25,'Heartbeat From Unit',{addr:'bacnet://1001/av:7',rate:5,unit:''},{v:12});put('hist','hist',28,28,'Last Number');put('eq','ifeqv',38,'in.out>in','Same Number');put('chg','not',48,'eq.out>i1','Changed');put('wait','dom',28,38,'No Change',{t:120});put('alm','alarm',38,'wait.out>in','Communication Lost',{alText:'The heartbeat stopped.'});
  tag('SAME',48,'eq.out',30);tag('CHG',56,'chg.out');use('CHG','hist.rec');use('SAME','wait.in',4);
  join('in.out>hist.in','in.out>eq.in','hist.out>eq.b','eq.out>chg.i1','wait.out>alm.in');
 });
 make('VAV Box With Reheat','Two PIDs turn the zone error into a cooling and a heating demand. Airflow Control moves the damper, and the reheat valve follows the heating demand.',({put,join,tag,use,say,word})=>{
  say('Single duct VAV box with hot water reheat',2,1);
  put('clk','timeclock',13,5,'Zone Occupancy');put('sp','setpoint',27,7,'Zone Setpoint');put('zt','ai',2,'sp.zone>out','Zone Temp',{num:1},{v:78});
  put('pc','pid',41,'sp.cl>sp','Cooling Demand',{type:'direct',kp:25,ki:1});put('ph','pid',41,20,'Heating Demand',{type:'reverse',kp:25,ki:1});put('on','bcon',27,'ph.go>out','Always On',{v:1});put('no','bcon',27,32,'Not Used');
  put('air','airflow',59,'pc.out>clg','Airflow Control');put('vlv','ao',71,14,'Reheat Valve',{num:1});put('flow','bavs',71,19,'Airflow',{unit:'cfm'});put('fsp','bavs',71,24,'Airflow Setpoint',{unit:'cfm'});word('Airflow',81,'flow');word('Airflow Setpoint',81,'fsp');
  tag('OCC',20,'clk.occ',2);tag('OFF',35,'no.out');use('OCC','air.occ');use('OFF','air.hm');use('OFF','air.fan');
  join('clk.occ>sp.occ','clk.for>sp.for','zt.out>sp.zone','on.out>pc.go','on.out>ph.go','sp.cl>pc.sp','sp.ht>ph.sp','zt.out>pc.in','zt.out>ph.in','pc.out>air.clg','ph.out>air.htg','ph.out>air.auxin','air.aux>vlv.in','air.flow>flow.in','air.sp>fsp.in');
 });
 make('Boiler Stages','One PID, four boilers: the first starts at 30 %, the last at 90 %. Each has a minimum on and off time.',({put,join,say,word})=>{
  say('Four stages from one PID',2,1);
  put('pid','pid',22,5,'Boiler PID',{type:'reverse',kp:3,ki:0.3});put('en','bpar',13,7,'Boilers Enabled',{v:1});put('sp','apar',12,11,'HW Setpoint',{v:160,unit:'°F'});put('hws','ai',2,15,'HW Supply Temp',{num:1},{v:150});word('Boilers Enabled',2,'en');word('HW Setpoint',2,'sp');
  for(let k=0;k<4;k++){put('g'+k,'ifgtc',35,4+k*6,'Start Boiler '+(k+1),{trip:30+k*20,hyst:15});put('m'+k,'minonoff',43,`g${k}.out>in`,'Boiler '+(k+1)+' Min',{on:300,off:300});put('b'+k,'bo',51,`m${k}.out>in`,'Boiler '+(k+1),{num:k+1});join(`pid.out>g${k}.in`,`g${k}.out>m${k}.in`,`m${k}.out>b${k}.in`);}
  join('en.out>pid.go','sp.out>pid.sp','hws.out>pid.in');
 });
 make('Lead Standby Pumps','One pump runs. After a week, or when it fails, the other one takes over. The delays on break bridge the change.',({put,join,tag,use,say,word})=>{
  say('Lead and standby pumps',2,1);
  put('go','bpar',12,6,'Pumps Enabled',{v:1,text:'run'});put('swap','bpar',12,10,'Swap Now');word('Pumps Enabled',2,'go');word('Swap Now',2,'swap');
  put('lead','lead',26,'go.out>go','Lead Standby',{hours:168});put('d1','dob',37,'lead.o1>in','Pump 1 Off Delay',{t:15});put('d2','dob',37,13,'Pump 2 Off Delay',{t:15});put('p1','bo',47,'d1.out>in','Pump 1',{num:1,text:'run'});put('p2','bo',47,'d2.out>in','Pump 2',{num:2,text:'run'});put('sts','bsta',37,3,'Lead Pump Runs',{text:'yesno'});word('Lead Pump Runs',43,'sts');
  put('f1','proof',47,19,'Pump 1 Proof',{t:30,deb:5});put('f2','proof',47,28,'Pump 2 Proof',{t:30,deb:5});put('s1','bi',2,'f1.fb>out','Pump 1 Status',{num:1,text:'run'},{v:1});put('s2','bi',2,'f2.fb>out','Pump 2 Status',{num:2,text:'run'},{v:1});
  put('l1','latch',57,'f1.alrm>in','Pump 1 Failed');put('l2','latch',57,'f2.alrm>in','Pump 2 Failed');put('rs','bpar',12,34,'Reset Failures');word('Reset Failures',2,'rs');put('a1','alarm',69,'l1.out>in','Pump 1 Failure');put('a2','alarm',69,'l2.out>in','Pump 2 Failure');
  tag('A1',65,'l1.out',16);tag('A2',65,'l2.out',25);use('A1','lead.a1');use('A2','lead.a2');
  join('go.out>lead.go','swap.out>lead.swap','lead.lstat>sts.in','lead.o1>d1.in','lead.o2>d2.in','d1.out>p1.in','d2.out>p2.in','d1.out>f1.cmd','s1.out>f1.fb','d2.out>f2.cmd','s2.out>f2.fb','f1.alrm>l1.in','f2.alrm>l2.in','rs.out>l1.clr','rs.out>l2.clr','l1.out>a1.in','l2.out>a2.in');
 });
 make('Wireless Zone Sensor','The Rnet microblocks: a Sensor Binder, a zone temperature from two sensors, and an alarm when no sensor sends a valid value.',({put,join,say,word})=>{
  say('Zone temperature from sensors on the Rnet',2,1);
  put('clk','timeclock',13,5,'Zone Occupancy');put('sp','setpoint',26,7,'Zone Setpoint');put('zt','asvi',2,'sp.zone>out','Zone Temp',{e2:true,mix:'avg'});put('col','prime',40,'sp.color>in','Zone Color',{unit:''});word('Zone Color',48,'col');
  put('not','not',20,20,'No Value');put('bad','alarm',28,'not.out>in','No Zone Temp',{alDelay:60,alText:'No sensor sends a zone temperature.'});put('bind','binder',2,24,'Sensor Binder',{count:2});put('lost','alarm',28,'bind.alarm>in','Sensor Lost',{alDelay:60,alText:'A zone sensor does not answer.'});word('No zone temperature',39,'bad');word('Sensor lost',39,'lost');
  join('bind.alarm>lost.in','clk.occ>sp.occ','clk.for>sp.for','zt.out>sp.zone','zt.ok>not.i1','not.out>bad.in','sp.color>col.in');
 });
 make('External Schedule','A parameter chooses who decides: the schedule of this program, or an occupancy command from another device.',({put,join,say,word})=>{
  say('Occupancy from this schedule or from another system',2,2);
  put('clk','timeclock',27,7,'Unit Occupancy',{ext:true});put('use','bbvp',16,'clk.ext>out','Use External Schedule',{text:'yesno'});word('Use External Schedule',2,'use');put('cmd','bni',9,15,'External Occupancy',{addr:'bacnet://2001/bv:3',text:'occ'},{v:1});put('fan','bo',34,'clk.occ>in','Supply Fan',{num:1,text:'run'});put('left','asta',34,12,'Minutes To Change',{unit:'min'});word('Minutes To Change',42,'left');
  join('use.out>clk.ext','cmd.out>clk.cmd','clk.occ>fan.in','clk.for>left.in');
 });
 make('Custom Microblock','Three temperatures averaged inside a custom microblock. Right-click it and choose Step Inside Custom Microblock.',({put,join,step,say,word})=>{
  say('Average of three, packed in a custom microblock',2,2);
  put('r1','ai',2,6,'Room 1 Temp',{num:1},{v:71});put('r2','ai',2,10,'Room 2 Temp',{num:2},{v:73});put('r3','ai',2,14,'Room 3 Temp',{num:3},{v:78});const c=put('avg3','custom',20,8,'Average Of 3');
  step(c,()=>{put('ia','cia',4,4,'Temp 1');put('ib','cia',4,8,'Temp 2');put('ic','cia',4,12,'Temp 3');put('sum','add3',28,'ib.io>i2','Sum');put('div','divc',38,'sum.out>in','Divide',{c:3});put('oa','coa',42,'div.out>io','Average');join('ia.io>sum.i1','ib.io>sum.i2','ic.io>sum.i3','sum.out>div.in','div.out>oa.io');});
  put('sts','bavs',35,'avg3.oa>in','Average Zone Temp',{unit:'°F'});word('Average Zone Temp',45,'sts');join('r1.out>avg3.ia','r2.out>avg3.ib','r3.out>avg3.ic','avg3.oa>sts.in');
 });
 make('OCL Cooling','A short program in the Operator’s Control Language does the work of several microblocks: cooling with a minimum off time.',({put,join,say,word})=>{
  say('Cooling written in OCL',2,2);
  put('ocl','ocl',20,7,'Cooling Program',{src:SnapHelp.OCL});put('zt','ai',2,'ocl.ZONE>out','Zone Temp',{num:1},{v:78});put('sp','apar',10,12,'Cooling Setpoint',{v:75,unit:'°F'});word('Setpoint',2,'sp');put('clk','timeclock',13,16,'Occupancy');put('dx','bo',31,'ocl.COOL>in','Cooling Stage',{num:1});
  join('zt.out>ocl.ZONE','sp.out>ocl.SPT','clk.occ>ocl.OCC_NOW','ocl.COOL>dx.in');
 });
 make('CCN Zone','The Carrier microblocks: a zone temperature from a controller on the CCN network, with a schedule, a setpoint and an alarm for lost communication.',({put,join,say,word})=>{
  say('Zone of a controller on the CCN network',2,1);
  put('clk','csched',13,5,'CCN Schedule');put('sp','csp',26,7,'Zone Setpoint');put('zt','cap',2,'sp.zone>out','Zone Temp',{path:'CCN://LINK/STATUS/SPT',unit:'°F'},{v:74});put('col','prime',40,'sp.color>in','Zone Color',{unit:''});word('Zone Color',48,'col');put('over','bsta',40,3,'Override',{text:'yesno'});word('Override',47,'over');
  put('ccn','ccn',10,20,'CCN Link',{rate:10,lim:3});put('not','not',20,'ccn.comm>i1','No Answer');put('lost','alarm',28,'not.out>in','CCN Communication Lost',{alText:'The CCN controller does not answer.'});word('CCN communication lost',39,'lost');
  join('clk.occ>sp.occ','clk.for>sp.for','clk.ovr>over.in','zt.out>sp.zone','sp.color>col.in','ccn.comm>not.i1','not.out>lost.in');
 });
 return {list,get:id=>list.find(x=>x.id===id)};
})();
