// The module library of the CCT simulator. Modules that the tool lets you open are written here as real block logic; closed ones are single blocks. Behavior follows the maker's public help; logic and text are ours.
const CCTModules=(()=>{
 const list={},T=CCT.types,{add,clamp}=CCT;
 // ---- Autocalibration state machine (from the described steps; the maker's drawing is not public text) ----
 // ---- Closed modules: one block each ----
 add('occmode','Occupancy Mode Determination','','Occupancy Override:e<override>+=4;Occupancy Schedule:e<occ>+=3;Occupancy Sensor:e<sensor>+=2;Temporary Occupancy:e<button>+;OCCMODE-BYPASSTIME~Bypass Time:f+=3600 Seconds;Default Occupancy:e<effocc>+=0','EFF-OCC~Effective Occupancy:e<effocc>+;State:e<occstate>+;Bypass Time Remaining:f-=0 Seconds',(b,io)=>{
  const s=io.st,O=io.v('Occupancy Override'),S=io.v('Occupancy Schedule'),N=io.v('Occupancy Sensor'),B=io.v('Temporary Occupancy'),len=io.v('OCCMODE-BYPASSTIME'),ask=O===2||(O===4&&B===1),block=S===0||O===0||O===1||O===3;
  if(block)s.end=null;else if((ask&&!s.ask)||(s.end!=null&&len!==s.len))s.end=io.t+len;s.ask=ask&&!block;s.len=len;if(s.end!=null&&io.t>=s.end)s.end=null;const on=s.end!=null;
  const [v,from]=O===0?[0,0]:O===1?[1,0]:O===3?[3,0]:on?[2,1]:S===0?[N===1?3:0,2]:S===1?[1,2]:S===2?[3,2]:N===0?[0,3]:N===1?[1,3]:[io.v('Default Occupancy'),4];
  io.out(v,'EFF-OCC');io.out(from,'State');io.out(on?s.end-io.t:0,'Bypass Time Remaining');
 },{main:'EFF-OCC',model:false});
 add('znsp','ZN-T Setpoint Determination','','Network Setpoint:f+=72 deg F;Hardware Setpoint:f+=72 deg F;Hardware Setpoint Offset:f+=0 deg F;Remote Setpoint Mode:e<znspmode>+;Occupancy:e<effocc>+;Optimal Start Status:e<warm>+;CLGOCC-SP~Occ Cooling Setpoint:f+=74 deg F;HTGOCC-SP~Occ Heating Setpoint:f+=70 deg F;CLGSTBY-SP~Standby Cooling Setpoint:f+=77 deg F;HTGSTBY-SP~Standby Heating Setpoint:f+=66 deg F;CLGUNOCC-SP~Unocc Cooling Setpoint:f+=82 deg F;HTGUNOCC-SP~Unocc Heating Setpoint:f+=61 deg F;Max Cooling Setpoint:f+=86 deg F;Min Cooling Setpoint:f+=68 deg F;Max Heating Setpoint:f+=77 deg F;Min Heating Setpoint:f+=59 deg F;OST Warmup State:e<effocc>+;OST Cooldown State:e<effocc>+;OST Coast State:e<effocc>+=1','EFFCLG-SP~Effective Cooling Setpoint:f+=74 deg F;EFFHTG-SP~Effective Heating Setpoint:f+=70 deg F;Eff Occ Cooling Setpoint:f+=74 deg F;Eff Occ Heating Setpoint:f+=70 deg F',(b,io)=>{
  const v=io.v,mode=v('Remote Setpoint Mode'),mean=(v('CLGOCC-SP')+v('HTGOCC-SP'))/2,remote=mode===0?null:mode===2||(mode===3&&!io.ok('Network Setpoint'))?v('Hardware Setpoint'):v('Network Setpoint'),off=(remote===null?0:remote-mean)+v('Hardware Setpoint Offset');
  const ost=v('Optimal Start Status'),occ=ost===1?v('OST Warmup State'):ost===2?v('OST Cooldown State'):ost===3?v('OST Coast State'):v('Occupancy'),c=x=>clamp(x,v('Min Cooling Setpoint'),v('Max Cooling Setpoint')),h=x=>clamp(x,v('Min Heating Setpoint'),v('Max Heating Setpoint')),oc=c(v('CLGOCC-SP')+off),oh=h(v('HTGOCC-SP')+off);
  io.prop('Absolute Setpoint Offset',off);io.out(occ===1?c(v('CLGUNOCC-SP')):occ===3?c(v('CLGSTBY-SP')+off):oc,'EFFCLG-SP');io.out(occ===1?h(v('HTGUNOCC-SP')):occ===3?h(v('HTGSTBY-SP')+off):oh,'EFFHTG-SP');io.out(oc,'Eff Occ Cooling Setpoint');io.out(oh,'Eff Occ Heating Setpoint');
 },{main:'EFFCLG-SP'});
 for(const [t,l]of [['b','Boolean'],['e','Enum'],['f','Float']]){
  add('pass'+t,`Pass Through (${l})`,'',`Input:${t}+`,`Present Value:${t}+`,(b,io)=>io.out(io.v('Input'),'Present Value',io.ok('Input'),io.sig('Input').by),{pass:['Present Value']});
 }
 add('aovr','Analog Override Check','','Output 1 Priority:f+=0','Output Overridden:b+',(b,io)=>{const p=io.v('Output 1 Priority');io.out(p>0&&p<16,'Output Overridden');},{main:'Output Overridden'});
 add('stroke','Supply Damper Stroke Time','','Stroke Time:f+=60 Seconds;Minimum Pulse Width:f+=0.25 Seconds','Eff Stroke Time:f+=60 Seconds;Eff Minimum Pulse Width:f+=0.25 Seconds',(b,io)=>{io.out(io.v('Stroke Time'),'Eff Stroke Time');io.out(io.v('Minimum Pulse Width'),'Eff Minimum Pulse Width');},{main:'Eff Stroke Time'});
 add('flowcalc','Flow Calculation','','Differential Pressure:f+=0 in wc;Autocalibrate Now:b+;Area:f+=0.349 sq ft;Pickup Gain:f+=2;Full Range dP:f+=1.5 in wc','SA-F~Airflow Rate:f+=0 cfm;Autocalibrate Offset:f+=0 in wc;Effective dP:f+=0 in wc;Percent dP Offset:f+=0 %',(b,io)=>{
  const s=io.st,x=io.v('Differential Pressure'),ok=io.ok('Differential Pressure')&&io.ok('Autocalibrate Now');s.off??=0;if(io.v('Autocalibrate Now')){if(!s.n){s.n=0;s.sum=0;}if(s.t!==io.t){s.t=io.t;s.n++;s.sum+=x;s.off=-s.sum/s.n;}}else s.n=0;
  const dp=Math.max(0,x+s.off),k=io.v('Pickup Gain');io.out(k>0?4005*io.v('Area')*Math.sqrt(dp/k):0,'SA-F',ok);io.out(s.off,'Autocalibrate Offset');io.out(dp,'Effective dP',ok);io.out(100*s.off/(io.v('Full Range dP')||1),'Percent dP Offset');if(!ok)io.mark('Input Unreliable');
 },{main:'SA-F'});
 const KEEP=['CLG-MAXFLOW~Cooling Max Flow:f+=1000 cfm','CLGOCC-MINFLOW~Occ Cooling Min Flow:f+=200 cfm','HTGOCC-MINFLOW~Occ Heating Min Flow:f+=200 cfm','SA-AREA~Supply Area:f+=0.349 sq ft','SA-KFACTOR~Supply Pickup Gain:f+=2'].join(';');
 add('balancer','Balancer Override SD','','Occupancy:e<effocc>+;Network Autocalibrate:b+;Autocalibrate Now:b+;Supply Flow:f+=0 cfm;Balancer Command:e<balancer>+;'+KEEP,'Balancer Override:e<balancer>+;Flow Setpoint Occupancy:e<effocc>+;Effective Autocalibrate:b+;'+KEEP,(b,io)=>{const m=io.v('Balancer Command');io.out(m,'Balancer Override');io.out(m?0:io.v('Occupancy'),'Flow Setpoint Occupancy');io.out(io.v('Network Autocalibrate'),'Effective Autocalibrate');for(const n of ['CLG-MAXFLOW','CLGOCC-MINFLOW','HTGOCC-MINFLOW','SA-AREA','SA-KFACTOR'])io.out(io.v(n),n);},{main:'Balancer Override'});

 // ---- Modules with editable logic ----
 // cat: sp = Setpoint/Miscellaneous, gen = State Generation, ctl = Output Control.
 const def=(id,name,cat,text,more={})=>{list[id]={id,name,cat,text,...more};};
 def('minflow','Minimum Flow Determination','sp',`
in Occupancy:e<effocc>=Occupied; WarmupCooldown:e<warm>=Normal; Occ Cooling Min Flow:f=200 cfm; Occ Heating Min Flow:f=200 cfm; CLGUNOCC-MINFLOW~Unocc Cooling Min Flow:f=0 cfm; HTGUNOCC-MINFLOW~Unocc Heating Min Flow:f=200 cfm; WU-MINFLOW~Warmup Min Flow:f=200 cfm; CLDWN-MINFLOW~Cooldown Min Flow:f=200 cfm; Min Flow Reset Type:e<resettype>=None; Process Variable:f=0 ppm; MINFLOWCO2-SP~Setpoint:f=700 ppm; MINFLOWCO2-PB~Proportional Band:f=400 ppm; Cooling Max Flow:f=1000 cfm; OCC-LEVEL~Occupancy Level:f=0; Ventilation Requirement:f=20 cfm; OA Percent:f=20 %
out CLG-MINFLOW~Cooling Min Flow:f=0 cfm; HTG-MINFLOW~Heating Min Flow:f=0 cfm
main CLG-MINFLOW
unocc = eqe(Occupancy, Unoccupied)
stby = eqe(Occupancy, Standby)
wu = eqe(WarmupCooldown, Warmup)
cd = eqe(WarmupCooldown, Cooldown)
co2 = eqe(Min Flow Reset Type, CO2)
frac = exprf(Process Variable, MINFLOWCO2-SP, MINFLOWCO2-PB)
expr ([I1] - [I2]) / [I3]
lim = lineseg(frac; Input Points=0/1; Output Points=0/1)
raise = exprf(OCC-LEVEL, Ventilation Requirement, OA Percent)
expr [I1] * [I2] / ([I3] / 100)
cr = exprf(Occ Cooling Min Flow, Cooling Max Flow, lim)
expr [I1] + ([I2] - [I1]) * [I3]
hr = exprf(Occ Heating Min Flow, Cooling Max Flow, lim)
expr [I1] + ([I2] - [I1]) * [I3]
c1 = muxfb(co2; False=Occ Cooling Min Flow; True=cr)
h1 = muxfb(co2; False=Occ Heating Min Flow; True=hr)
c2 = max(c1, raise)
h2 = max(h1, raise)
s = che<minflow>(unocc, stby, wu, cd)
 | *, True, *, * > Unoccupied
 | True, *, True, * > Warmup
 | True, *, *, True > Cooldown
 | True, *, *, * > Unoccupied
 | *, *, True, * > Warmup
 | *, *, *, True > Cooldown
 | *, *, *, * > Occupied
cm = muxfe(s; Occupied=c2; Unoccupied=CLGUNOCC-MINFLOW; Warmup=c2; Cooldown=CLDWN-MINFLOW)
hm = muxfe(s; Occupied=h2; Unoccupied=HTGUNOCC-MINFLOW; Warmup=WU-MINFLOW; Cooldown=h2)
CLG-MINFLOW <- cm
HTG-MINFLOW <- hm
`);
 CCT.sets.minflow=['Min Flow Mode',['Occupied','Unoccupied','Warmup','Cooldown']];
 const request=(id,name,out,sp)=>def(id,name,'sp',`
in CD Percent:f=0 %; ${sp}:f=95 %; Differential:f=10 %
out ${out}:f=0
main ${out}
need = gt(CD Percent, ${sp}; Differential=Differential)
n = muxfb(need; False=0; True=1)
${out} <- n
`);
 request('pressreq','Pressure Request Determination','Flow Request','Setpoint');request('tempreq','Temperature Request Determination','Cooling Request','Cooling Setpoint');
 def('wcdet','WarmupCooldown Determination','sp',`
in Supply Air Temperature:f=59 deg F; Zone Temperature:f=72 deg F; WarmupCooldown:e<warm>=Normal; WCT-DIFF~Warmup Diff:f=5 deg F; Use Supply Air Temperature:b=true
out WC-S~State:e<warm>
main WC-S
r1 = relchkf(Supply Air Temperature)
r2 = relchkf(Zone Temperature)
use = and(r1, r2, Use Supply Air Temperature)
lim = add(Zone Temperature, WCT-DIFF)
hot = gt(Supply Air Temperature, lim; Differential=1)
c = che<warm>(use, hot, WarmupCooldown)
 | True, True, * > Warmup
 | True, False, Warmup > Normal
 | *, *, Normal > Normal
 | *, *, Warmup > Warmup
 | *, *, Cooldown > Cooldown
 | *, *, Coast > Coast
WC-S <- c
`);
 def('dpmin','Damper Minimum Position Determination','sp',`
in Occupancy:e<effocc>=Occupied; Occ Minimum OA Percent:f=10 %
out Minimum OA Position:f=0 %
main Minimum OA Position
m = muxfe(Occupancy; Occupied|Bypass=Occ Minimum OA Percent; other=0)
Minimum OA Position <- m
`);
 def('econ','Economizer Availability','sp',`
in OA Temperature:f=77 deg F; OA Humidity:f=50 % RH; Return Air Temperature:f=68 deg F; Return Air Humidity:f=50 % RH; Discharge Air Temperature:f=55 deg F; Supply Fan Status:b=false; Economizer Type:e<econ>=Dry Bulb Temperature; ECONSWO-SP~Change Over Temperature:f=68 deg F; Minimum OA Percent:f=20 %; Suitability Selection:e<suit>=Local Sensors; Network Free Cooling Available:b=false; Hardware Free Cooling Available:b=false
out ECON-AVAILABLE~Free Cooling Available:b=false
main ECON-AVAILABLE
f = freecool(Discharge Air Temperature, Economizer Type, OA Humidity, OA Temperature, Return Air Humidity, Return Air Temperature, Supply Fan Status; Change Over Temperature=ECONSWO-SP; Min OA Percent=Minimum OA Percent)
m = muxbe(Suitability Selection; Network=Network Free Cooling Available; Hardware=Hardware Free Cooling Available; Local Sensors=f)
ECON-AVAILABLE <- m
`);
 def('dareset','Discharge Air Setpoint Reset','sp',`
in OA Temperature:f=72 deg F; DAT-OARSTA~OA Reset A:f=70 deg F; DAT-OARSTB~OA Reset B:f=50 deg F; DATLO-SP~Discharge Air Low Setpoint:f=55 deg F; DATHI-SP~Discharge Air High Setpoint:f=65 deg F
out DAT-SP~Discharge Air Setpoint:f=55 deg F
main DAT-SP
x = exprf(OA Temperature, DAT-OARSTA, DAT-OARSTB)
expr ([I1] - [I2]) / ([I3] - [I2])
l = lineseg(x; Input Points=0/1; Output Points=0/1)
y = exprf(DATLO-SP, DATHI-SP, l)
expr [I1] + ([I2] - [I1]) * [I3]
DAT-SP <- y
`);
 // ---- State Generation ----
 def('tuning','PID Tuning Reset','gen',`
in Application Tuning Reset:b=false; Transition Time:f=5 Seconds
out State:b=false; PID Tuning Reset:e<tuning>=Normal
main State
l = lastb(Application Tuning Reset)
f = fsmtune(Application Tuning Reset, l, Transition Time)
s = muxbe(f; Normal=false; other=true)
State <- s
PID Tuning Reset <- f
`);
 def('uniten','Unit Enable Determination','gen',`
in Network Mode:e<unit>=Enable; Hardware Mode:e<unit>=Enable; Resolution Mode:e<resolve>=Either Can Shutdown; PFRESTART-EN~Power Fail Restart Enable:b=false; PFRESTART-TIME~Power Fail Restart Time:f=60 Seconds
out UNITEN-STATE~State:e<unit>=Enable
main UNITEN-STATE
nr = relchke(Network Mode)
hr = relchke(Hardware Mode)
t = timer(true; Setup=On Delay; Duration=PFRESTART-TIME)
off = not(PFRESTART-EN)
go = or(off, t)
c = che<unit>(go, Resolution Mode, Network Mode, nr, Hardware Mode, hr)
 | False, *, *, *, *, * > Shutdown
 | True, *, *, False, *, False > Enable
 | True, Network Priority, Enable, True, *, * > Enable
 | True, Network Priority, Shutdown, True, *, * > Shutdown
 | True, Network Priority, *, False, Enable, True > Enable
 | True, Network Priority, *, False, Shutdown, True > Shutdown
 | True, Hardware Priority, *, *, Enable, True > Enable
 | True, Hardware Priority, *, *, Shutdown, True > Shutdown
 | True, Hardware Priority, Enable, True, *, False > Enable
 | True, Hardware Priority, Shutdown, True, *, False > Shutdown
 | True, Either Can Shutdown, Enable, True, *, False > Enable
 | True, Either Can Shutdown, Shutdown, True, *, * > Shutdown
 | True, Either Can Shutdown, *, *, Shutdown, True > Shutdown
 | True, Either Can Shutdown, *, *, Enable, True > Enable
UNITEN-STATE <- c
`);
 const mode=(id,name,setIn,setOut,vent)=>def(id,name,'gen',`
in ${id==='sysmode'?'System':'Application'} Mode:e<${setIn}>=Auto
out Eff Mode:e<${setOut}>=Auto; Water Flush:b=false
main Eff Mode
m = che<${setOut}>(${id==='sysmode'?'System':'Application'} Mode)
 | Cool Only > Cool Only
 | Heat Only > Heat Only
 | Fan Only > Fan Only
 | Purge > Purge${vent?'\n | Vent > Vent':''}
 | * > Auto
w = eqe(${id==='sysmode'?'System':'Application'} Mode, Water Flush)
Eff Mode <- m
Water Flush <- w
`);
 mode('sysmode','System Mode Determination','sysmode','effmode');Object.assign(CCT.sets,{appmode:['AHU Application Mode',['Cool Only','Heat Only','Fan Only','Water Flush','Purge','Vent','Auto']],effapp:['AHU Effective App Mode',['Cool Only','Heat Only','Fan Only','Purge','Vent','Auto']]});mode('appmode','Application Mode Determination','appmode','effapp',true);
 def('unocc','Unocc Status Determination v100','gen',`
in Zone Temperature:f=72 deg F; Unocc Heating Setpoint:f=61 deg F; Unocc Cooling Setpoint:f=82 deg F; Occupancy:e<effocc>=Occupied; WarmupCooldown:e<warm>=Normal; Zone Control:b=true; Differential:f=2 deg F; UNOCC-SATTIME~Satisfied Timer Duration:f=30 Seconds
out UNOCC-STATE~Unocc Status:e<unocc>; State:e<need>
main UNOCC-STATE
need = che<need>(Occupancy, WarmupCooldown, Zone Control)
 | Unoccupied, Normal, True > Active
 | Unoccupied, Coast, True > Active
 | *, *, * > Not Required
h = hybrid<need>(Need=need) "Unoccupied Control HA" {
 in Need:e<need>; Zone Temperature:f=72 deg F; Unocc Heating Setpoint:f=61 deg F; Unocc Cooling Setpoint:f=82 deg F; Differential:f=2 deg F; UNOCC-SATTIME:f=30 Seconds
 out Unocc Status:e<unocc>
 event:
  State <- Need
 state Not Required:
  Unocc Status <- Unocc Cntrl Not Req'd
 state Active:
  f = fsmunocc(Zone Temperature, Unocc Heating Setpoint, Unocc Cooling Setpoint, Differential, UNOCC-SATTIME)
  s = che<unocc>(f)
   | Satisfied > Satisfied
   | Unocc Heating > Unocc Heating
   | Unocc Heating Timing > Unocc Heating
   | Unocc Cooling > Unocc Cooling
   | Unocc Cooling Timing > Unocc Cooling
   | Temperature Unreliable > Temperature Unreliable
  Unocc Status <- s
}
UNOCC-STATE <- h.Unocc Status
State <- h.State
`);
 const faster=(h,c)=>`lh = lastf(${h})
lc = lastf(${c})
dh = subtract(lh, ${h})
dc = subtract(${c}, lc)
gh = gt(dh, Setpoint Threshold)
gc = gt(dc, Setpoint Threshold)
fh = and(gh, Fast Sequence Enabled)
fc = and(gc, Fast Sequence Enabled)`;
 def('zoneseq','Occupied Zone Sequencing (FC/AHU) v51','gen',`
in Zone Temperature:f=72 deg F; Heating Setpoint:f=68 deg F; Cooling Setpoint:f=75 deg F; Heating Control Status:e<status>=Overridden; Cooling Control Status:e<status>=Overridden; Fast Sequence Enabled:b=true; Setpoint Threshold:f=2 deg F
out ZNT-STATE~State:e<zone>
main ZNT-STATE
${faster('Heating Setpoint','Cooling Setpoint')}
f = fsmzone(Zone Temperature, Heating Setpoint, Cooling Setpoint, Heating Control Status, Cooling Control Status, fh, fc)
ZNT-STATE <- f
`);
 def('vavseq','Occupied Zone Sequencing (VAV) v51','gen',`
in Zone Temperature:f=72 deg F; Heating Setpoint:f=70 deg F; Cooling Setpoint:f=74 deg F; Heating Priority:e<priority>=Supplemental; Box Heating Control Status:e<status>=Overridden; Supp Heating Control Status:e<status>=Overridden; Primary Cooling Control Status:e<status>=Overridden; Fast Sequence Enabled:b=true; Setpoint Threshold:f=2 deg F
out ZNT-STATE~State:e<vavzone>
main ZNT-STATE
${faster('Heating Setpoint','Cooling Setpoint')}
f = fsmvav(Zone Temperature, Heating Setpoint, Cooling Setpoint, Heating Priority, Box Heating Control Status, Supp Heating Control Status, Primary Cooling Control Status, fh, fc)
ZNT-STATE <- f
`);
 def('vavunocc','Unoccupied Sequencing (VAV)','gen',`
in Zone Temperature:f=72 deg F; Heating Setpoint:f=61 deg F; Cooling Setpoint:f=82 deg F; Occupancy:e<effocc>=Occupied; WarmupCooldown:e<warm>=Normal; Heating Priority:e<priority>=Supplemental; Box Heating Control Status:e<status>=Overridden; Supp Heating Control Status:e<status>=Overridden; UNOCC-SATTIME~Satisfied Timer Duration:f=30 Seconds
out UNOCC-STATE~Unocc Status:e<vavunocc>; State:e<need>
main UNOCC-STATE
need = che<need>(Occupancy, WarmupCooldown)
 | Unoccupied, Normal > Active
 | Unoccupied, Coast > Active
 | *, * > Not Required
h = hybrid<need>(Need=need) "Unoccupied Control HA" {
 in Need:e<need>; Zone Temperature:f=72 deg F; Heating Setpoint:f=61 deg F; Cooling Setpoint:f=82 deg F; Heating Priority:e<priority>; Box Heating Control Status:e<status>=Overridden; Supp Heating Control Status:e<status>=Overridden; UNOCC-SATTIME:f=30 Seconds
 out Unocc Status:e<vavunocc>
 event:
  State <- Need
 state Not Required:
  Unocc Status <- Unocc Cntrl Not Req'd
 state Active:
  f = fsmvavunocc(Zone Temperature, Heating Setpoint, Cooling Setpoint, Heating Priority, Box Heating Control Status, Supp Heating Control Status, UNOCC-SATTIME)
  s = che<vavunocc>(f)
   | Satisfied > Satisfied
   | Supp Htg > Supp Htg
   | Supp Htg Timing > Supp Htg
   | Box Htg > Box Htg
   | Box Htg Timing > Box Htg
   | Box Htg + Supp Htg > Box Htg + Supp Htg
   | Box Htg + Supp Htg Timing > Box Htg + Supp Htg
   | Prmy Clg > Prmy Clg
   | Prmy Clg Timing > Prmy Clg
   | Temperature Unreliable > Temperature Unreliable
  Unocc Status <- s
}
UNOCC-STATE <- h.Unocc Status
State <- h.State
`);
 def('warmseq','WarmupCooldown Sequencing','gen',`
in Zone Temperature:f=72 deg F; Heating Setpoint:f=70 deg F; Mode:e<warm>=Normal; Heating Priority:e<priority>=Supplemental; Primary Heating Control Status:e<status>=Overridden; Supp Heating Control Status:e<status>=Overridden; Box Heating Control Status:e<status>=Overridden
out WC-STATE~WarmupCooldown Status:e<warmseq>
main WC-STATE
f = fsmwarm(Zone Temperature, Heating Setpoint, Mode, Primary Heating Control Status, Supp Heating Control Status, Box Heating Control Status, Heating Priority)
WC-STATE <- f
`);
 def('fandet','Fan Determination','gen',`
in Cooling Percent Cmd:f=0 %; Heating Percent Cmd:f=0 %; Damper Percent Cmd:f=0 %; Minimum OA Position:f=0 %; Occupancy:e<effocc>=Unoccupied; FAN-CYCLE~Fan Cycling:e<yesno>=No; Fan On Threshold:f=5 %; Fan Off Threshold:f=1 %; HTG-PURGETIME~Heating Purge Duration:f=120 Seconds
out FAN-STATE~State:e<onoff>
main FAN-STATE
occ = chb(Occupancy, FAN-CYCLE)
 | Occupied, No > True
 | Bypass, No > True
 | *, * > False
d = subtract(Fan On Threshold, Fan Off Threshold)
h = gt(Heating Percent Cmd, Fan On Threshold; Differential=d)
c = gt(Cooling Percent Cmd, Fan On Threshold; Differential=d)
m = add(Minimum OA Position, 2)
x = gt(Damper Percent Cmd, m; Differential=2)
p = timer(h; Setup=Off Delay; Duration=HTG-PURGETIME)
r = or(occ, h, p, c, x)
s = b2e<onoff>(r)
 | False > Off
 | True > On
FAN-STATE <- s
`);
 def('autocal','Autocalibration Sequence v50','gen',`
in Autocalibration Request:b=false; Days between Autocals:f=14; Eff Stroke Time 1:f=120 Seconds; Damper Percent Cmd:f=0 %; Output Overridden:b=false; First Autocal Delay:f=20 Seconds
out AUTOCAL-STATE~Autocalibration Status:e<autocal>; Autocalibrate Now:b=false
main AUTOCAL-STATE
l = lastb(Autocalibration Request)
n = not(l)
rise = and(Autocalibration Request, n)
f = fsmauto(rise, Days between Autocals, Eff Stroke Time 1, Damper Percent Cmd, Output Overridden, First Autocal Delay)
now = muxbe(f; Autocalibrate=true; other=false)
AUTOCAL-STATE <- f
Autocalibrate Now <- now
`);
 def('flowseq','Loss of Airflow Sequencing','gen',`
in Supply Fan OnOff:e<onoff>=Off; Air Proving Switch:e<onoff>=Off; Delay:f=30 Seconds; Flow Debounce:f=10 Seconds; Restart Config:b=false; Network Restart:b=false; Hardware Restart:b=false
out NOFLOW-STATE~State:e<noflow>; Proof of Airflow:e<proof>; Supply Fan Status:b=false
main NOFLOW-STATE
r = or(Network Restart, Hardware Restart)
f = fsmflow(Supply Fan OnOff, Air Proving Switch, Delay, Flow Debounce, Restart Config, r)
s = che<noflow>(f)
 | Self Reset Fault Lost Proof > Self Reset Fault
 | Self Reset Fault Proof > Self Reset Fault
 | Manual Reset Fault > Manual Reset Fault
 | * > Normal
p = che<proof>(f)
 | Fan Proven > True
 | Normal Lost Proof > True
 | Self Reset Fault Lost Proof > Fault
 | Self Reset Fault Proof > Fault
 | Manual Reset Fault > Fault
 | * > False
b = eqe(Air Proving Switch, On)
NOFLOW-STATE <- s
Proof of Airflow <- p
Supply Fan Status <- b
`);
 def('startstop','Start Stop Sequencing (AHU Mixed Air)','gen',`
in Heating Required:b=false; Cooling Required:b=false; Preheat Percent Cmd:f=1 %; Supply Fan OnOff:e<onoff>=Off; Supply Fan Percent Cmd:f=0 %; Fan Sequence:e<fanseq>=SF Only; Occupancy:e<effocc>=Occupied; Duct Static Pressure:f=0 in wc; Duct Static Pressure Setpoint:f=1 in wc; Proof of Airflow:e<proof>=False; Minimum OA Position:f=0 %; Ramp Rate:f=50; Fan Start Delay:f=10 Seconds; Stabilize Delay:f=60 Seconds; Damper Close Delay:f=90 Seconds; Fan Stop Delay:f=30 Seconds
out STARTSTOP-STATE~State:e<startstop>; Fan Ready:b=false
main STARTSTOP-STATE
p = gt(Preheat Percent Cmd, 0)
hh = and(Heating Required, p)
go = or(Cooling Required, hh)
r = exprf(Minimum OA Position, Ramp Rate)
expr [I1] / [I2] * 60
f = fsmstart(Supply Fan OnOff, Fan Sequence, Occupancy, Supply Fan Percent Cmd, Duct Static Pressure, Duct Static Pressure Setpoint, Proof of Airflow, go, r, Fan Start Delay, Stabilize Delay, Damper Close Delay, Fan Stop Delay)
on = eqe(f, On)
l = lastb(on)
STARTSTOP-STATE <- f
Fan Ready <- l
`);
 def('ahuseq','Occupied Sequencing (AHU MASD) v51','gen',`
in Process Variable:f=55 deg F; Heating Setpoint:f=55 deg F; Cooling Setpoint:f=55 deg F; Zone Control:b=false; Fan Ready:b=false; Free Cooling Available:b=false; Cooling Control Status:e<status>=Normal; Damper Control Status:e<status>=Normal; Preheat Control Status:e<status>=Normal; Reheat Control Status:e<status>=Normal; Heating Percent Cmd:f=0 %; Fast Sequence Enabled:b=false; Setpoint Threshold:f=2 deg F
out AHU-STATE~State:e<ahu>
main AHU-STATE
${faster('Heating Setpoint','Cooling Setpoint')}
f = fsmahu(Process Variable, Heating Setpoint, Cooling Setpoint, Zone Control, Fan Ready, Free Cooling Available, Cooling Control Status, Damper Control Status, Preheat Control Status, Reheat Control Status, fc, fh, Heating Percent Cmd)
AHU-STATE <- f
`);
 // ---- Output Control ----
 const pidCall=(pv,sp,more,last='Percent Cmd')=>`pid(pre.Eff Integral Time, pre.Eff Period, pre.Minimum Tune Band, pre.Eff Process Dead Time, pre.Eff Process Range, ${pv}, pre.Eff Proportional Band, pre.Eff Saturation Time, ${sp}, pre.Eff Time Constant; Reset Tuning=rt; Startup Value=${last}${more})`;
 const RT=`rt = e2b(PID Tuning Reset)
   | Normal > False
   | * > True`;
 const valve=(id,name,code,word,kind,pid='ZN-T')=>def(id,name,'ctl',`
hybrid<valve> ${code}-OUTSTATE
in Mode:e<valve>=Off; Process Variable:f=72 deg F; Setpoint:f=72 deg F; Output Overridden:b=false; Output Position:f=0 %; PID Tuning Reset:e<tuning>=Normal; Flush Position:f=100 %; Limited Max Value:f=100 %; Failsoft Value:f=0 %; HeatingCooling:e<heatcool>=${kind}; Process ID:e<process>=${pid}
out Percent Cmd:f=0 %; Control Status:e<status>=Overridden; ${code}-ABSEFFORT~${word} Absolute EWMA Effort:f=0; ${code}-ABSERROR~${word} Absolute EWMA Error:f=0; ${code}-ERROR~${word} EWMA Error:f=0; ${code}-EWMA~${word} EWMA Present Value:f=0; Compensator Cmd:f=0 %
main ${code}-OUTSTATE
event:
  c = che<valve>(Mode, PID Tuning Reset)
   | Hold, !Normal > Control
   | Off, * > Off
   | Max, * > Max
   | Limited Max, * > Limited Max
   | Hold, * > Hold
   | Water Flush, * > Water Flush
   | Control, * > Control
   | Failsoft, * > Failsoft
  State <- c
state Off:
  Percent Cmd <- 0
  Compensator Cmd <- 0
  Control Status <- Disabled
state Max:
  Percent Cmd <- 100
  Compensator Cmd <- 100
  Control Status <- Disabled
state Limited Max:
  Percent Cmd <- Limited Max Value
  Compensator Cmd <- Limited Max Value
  Control Status <- Disabled
state Hold:
  m = muxfb(Output Overridden; False=Percent Cmd; True=Output Position)
  s = muxeb<status>(Output Overridden; False=Disabled; True=Overridden)
  Percent Cmd <- m
  Compensator Cmd <- m
  Control Status <- s
state Water Flush:
  Percent Cmd <- Flush Position
  Control Status <- Disabled
state Control:
  da = muxbe(HeatingCooling; Heating=false; Cooling=true)
  pre = pidpre(; Process ID=Process ID)
  ${RT}
  p = ${pidCall('Process Variable','Setpoint','; Direct Acting=da')}
  l = lead(p.Execution Count, p, 100, 0, pre.Eff Time Constant)
  Percent Cmd <- p
  Compensator Cmd <- l
  Control Status <- p.Saturation Status
  ${code}-ABSEFFORT <- p.Absolute Effort EWMA
  ${code}-ABSERROR <- p.Absolute Error EWMA
  ${code}-ERROR <- p.Error EWMA
  ${code}-EWMA <- p.Present Value EWMA
state Failsoft:
  Percent Cmd <- Failsoft Value
  Compensator Cmd <- Failsoft Value
  Control Status <- Disabled
`);
 valve('clgvalve','Proportional Cooling Control v51','CLG','Cooling','Cooling');valve('htgvalve','Proportional Heating Control v51','HTG','Heating','Heating');
 valve('boxvalve','Proportional Box Heating Control v51','HTG','Box Heating','Heating');valve('supvalve','Proportional Supplemental Heating Control v51','SUPHTG','Supplemental Heating','Heating');
 valve('dtclg','Proportional Cooling Control (DA-T) v51','CLG','Cooling','Cooling','DA-T');valve('dtpre','Proportional Preheat Control v51','PH','Preheat','Heating','DA-T');
 def('singlefan','Single Speed Fan Control','ctl',`
in Mode:e<onoff>=Off
out Fan OnOff:e<onoff>
main Fan OnOff
Fan OnOff <- Mode
`);
 def('flowsp','Supply Flow Setpoint Control v51','ctl',`
hybrid<flowsp> SAFLOW-OUTSTATE
in Mode:e<flowsp>=Min; Process Variable:f=72 deg F; Cooling Setpoint:f=74 deg F; Heating Setpoint:f=70 deg F; Cooling Max Flow:f=1000 cfm; Cooling Min Flow:f=0 cfm; Heating Min Flow:f=0 cfm; Failsoft Value:f=0 %; Output Overridden:b=false; Output Position:f=0 %; PID Tuning Reset:e<tuning>=Normal
out Flow Setpoint:f=0 cfm; CLG-O~Flow Percent:f=0 %; Control Status:e<status>; CLG-ABSERROR~Supply Flow Absolute EWMA Error:f=0; CLG-EWMA~Supply Flow EWMA Present Value:f=0
main SAFLOW-OUTSTATE
event:
  c = che<flowsp>(Mode, PID Tuning Reset)
   | Hold, !Normal > Control
   | Min, * > Min
   | Max, * > Max
   | Hold, * > Hold
   | Control, * > Control
   | Heating, * > Heating
   | Warmup, * > Warmup
   | Failsoft, * > Failsoft
  State <- c
state Min:
  Flow Setpoint <- Cooling Min Flow
  CLG-O <- 0
  Control Status <- Disabled
state Max:
  Flow Setpoint <- Cooling Max Flow
  CLG-O <- 100
  Control Status <- Disabled
state Hold:
  m = muxfb(Output Overridden; False=CLG-O; True=Output Position)
  s = span(m; Output Range Low=Cooling Min Flow; Output Range High=Cooling Max Flow)
  Flow Setpoint <- s
  CLG-O <- m
  Control Status <- Disabled
state Control:
  pre = pidpre(; Process ID=ZN-T)
  ${RT}
  p = ${pidCall('Process Variable','Cooling Setpoint','','CLG-O')}
  s = span(p; Output Range Low=Cooling Min Flow; Output Range High=Cooling Max Flow)
  Flow Setpoint <- s
  CLG-O <- p
  Control Status <- p.Saturation Status
  CLG-ABSERROR <- p.Absolute Error EWMA
  CLG-EWMA <- p.Present Value EWMA
state Heating:
  Flow Setpoint <- Heating Min Flow
  CLG-O <- 0
  Control Status <- Disabled
state Warmup:
  pre = pidpre(; Process ID=ZN-T)
  ${RT}
  p = ${pidCall('Process Variable','Heating Setpoint','; Direct Acting=false','CLG-O')}
  s = span(p; Output Range Low=Heating Min Flow; Output Range High=Cooling Max Flow)
  Flow Setpoint <- s
  CLG-O <- p
  Control Status <- p.Saturation Status
state Failsoft:
  s = span(Failsoft Value; Output Range Low=Cooling Min Flow; Output Range High=Cooling Max Flow)
  Flow Setpoint <- s
  CLG-O <- Failsoft Value
  Control Status <- Disabled
`);
 def('sadamper','Supply Damper Control v51','ctl',`
hybrid<damperstate> SAD-OUTSTATE
in Mode:e<damper>=Close; Flow:f=0 cfm; SAFLOW-SP~Flow Setpoint:f=0 cfm; Stroke Time:f=60 Seconds; Rated Box Flow:f=1000 cfm; PD Max Position:f=80 %; Box Flow Test Position:f=0 %; Failsoft Value:f=0 %; Output Overridden:b=false; Output Position:f=0 %
out Damper Percent Cmd:f=0 %; Control Status:e<status>; SAFLOW-ABSERROR~Supply Damper Absolute EWMA Error:f=0; SAFLOW-EWMA~Supply Damper EWMA Present Value:f=0
main SAD-OUTSTATE
event:
  r = relchkf(Flow)
  z = gt(SAFLOW-SP, 0)
  c = che<damperstate>(Mode, r, z)
   | Open, *, * > Bypass
   | Close, *, * > Bypass
   | Hold, *, * > Hold
   | Control, *, False > Bypass
   | Control, False, True > Control Flow Unreliable
   | Control, True, True > Control Flow Reliable
   | Box Flow Test, *, * > Bypass
   | Failsoft, *, * > Bypass
  State <- c
state Bypass:
  m = muxfe(Mode; Open=100; Box Flow Test=Box Flow Test Position; Failsoft=Failsoft Value; other=0)
  Damper Percent Cmd <- m
  Control Status <- Disabled
state Hold:
  m = muxfb(Output Overridden; False=Damper Percent Cmd; True=Output Position)
  Damper Percent Cmd <- m
  Control Status <- Disabled
state Control Flow Unreliable:
  s = span(SAFLOW-SP; Input Range High=Rated Box Flow; Output Range High=PD Max Position)
  Damper Percent Cmd <- s
  Control Status <- Normal
state Control Flow Reliable:
  v = pvdc(Flow; Effective Stroke Time=Stroke Time; Flow Setpoint=SAFLOW-SP; Maximum Flow=Rated Box Flow; Startup Value=Damper Percent Cmd)
  Damper Percent Cmd <- v
  Control Status <- v.Saturation Status
  SAFLOW-ABSERROR <- v.Absolute Error EWMA
  SAFLOW-EWMA <- v.Present Value EWMA
`);
 def('sfstatic','Supply Fan Control (Duct Static)','ctl',`
hybrid<sfan> SF-OUTSTATE
in Mode:e<sfan>=Off; Duct Static Pressure:f=0 in wc; DAP-SP~Duct Static Pressure Setpoint:f=1 in wc; Ramp Rate:f=50; PID Tuning Reset:e<tuning>=Normal
out Supply Fan Percent Cmd:f=0 %; Supply Fan OnOff:e<onoff>; Supply Fan Control Status:e<status>
main SF-OUTSTATE
event:
  r = relchkf(Duct Static Pressure)
  c = che<sfan>(Mode, r)
   | Off, * > Off
   | Min, * > Min
   | Ramp, True > Ramp
   | Ramp, False > Off
   | S-P Control, True > S-P Control
   | S-P Control, False > Off
  State <- c
state Off:
  Supply Fan Percent Cmd <- 0
  Supply Fan OnOff <- Off
  Supply Fan Control Status <- Disabled
state Min:
  Supply Fan Percent Cmd <- 0
  Supply Fan OnOff <- On
  Supply Fan Control Status <- Disabled
state Ramp:
  l = rate(100; Startup Value=Supply Fan Percent Cmd; Rate Limit=Ramp Rate)
  Supply Fan Percent Cmd <- l
  Supply Fan OnOff <- On
  Supply Fan Control Status <- Disabled
state S-P Control:
  pre = pidpre(; Process ID=Duct Static)
  ${RT}
  p = ${pidCall('Duct Static Pressure','DAP-SP','; Direct Acting=false','Supply Fan Percent Cmd')}
  Supply Fan Percent Cmd <- p
  Supply Fan OnOff <- On
  Supply Fan Control Status <- p.Saturation Status
`);
 const three=(v)=>`x = subtract(100, ${v})
  OA Percent Cmd <- ${v}
  Exhaust Percent Cmd <- ${v}
  Return Percent Cmd <- x`;
 def('madamper','Damper Control for Economizer v50','ctl',`
hybrid<oad> MAD-OUTSTATE
in Mode:e<oad>=Close; Process Variable:f=55 deg F; Setpoint:f=55 deg F; Low Limit Process Variable:f=55 deg F; Low Limit Setpoint:f=45 deg F; Low Limit Proportional Band:f=9 deg F; Minimum OA Position:f=0 %; Ramp Rate:f=50; Output Overridden:b=false; Output Position:f=0 %; PID Tuning Reset:e<tuning>=Normal; Process ID:e<process>=DA-T
out OA Percent Cmd:f=0 %; Return Percent Cmd:f=100 %; Exhaust Percent Cmd:f=0 %; Damper Control Status:e<status>
main MAD-OUTSTATE
event:
  c = che<oad>(Mode, PID Tuning Reset)
   | Hold, Reset 1st PID > T Control
   | Close, * > Close
   | Purge, * > Purge
   | Min OA, * > Min OA
   | Hold, * > Hold
   | Ramp Min OA, * > Ramp Min OA
   | Ramp Open, * > Ramp Open
   | T Control, * > T Control
  State <- c
state Close:
  OA Percent Cmd <- 0
  Return Percent Cmd <- 100
  Exhaust Percent Cmd <- 0
  Damper Control Status <- Disabled
state Purge:
  OA Percent Cmd <- 100
  Return Percent Cmd <- 0
  Exhaust Percent Cmd <- 100
  Damper Control Status <- Disabled
state Min OA:
  ${three('Minimum OA Position')}
  Damper Control Status <- Disabled
state Hold:
  m = muxfb(Output Overridden; False=OA Percent Cmd; True=Output Position)
  ${three('m')}
  Damper Control Status <- Disabled
state Ramp Min OA:
  l = rate(Minimum OA Position; Startup Value=OA Percent Cmd; Rate Limit=Ramp Rate)
  ${three('l')}
  Damper Control Status <- Disabled
state Ramp Open:
  l = rate(100; Startup Value=OA Percent Cmd; Rate Limit=Ramp Rate)
  ${three('l')}
  Damper Control Status <- Disabled
state T Control:
  pre = pidpre(; Process ID=Process ID)
  ${RT}
  p = ${pidCall('Process Variable','Setpoint','; Low Limit=Minimum OA Position','OA Percent Cmd')}
  b = subtract(Low Limit Setpoint, Low Limit Proportional Band)
  s = span(Low Limit Process Variable; Input Range Low=b; Input Range High=Low Limit Setpoint)
  m = min(p, s)
  ${three('m')}
  Damper Control Status <- p.Saturation Status
`);
 // Closed modules in the list.
 const closed=(id,name,cat,type=id)=>{list[id]={id,name,cat,type,locked:true};};
 closed('occmode','Occupancy Mode Determination','sp');closed('znsp','ZN-T Setpoint Determination','sp');closed('flowcalc','Supply Flow Calculation','sp');closed('stroke','Supply Damper Stroke Time','sp');
 closed('aovr','Analog Override Check','gen');closed('balancer','Balancer Override SD','gen');for(const [t,l]of [['b','Boolean'],['e','Enum'],['f','Float']]){closed('pass'+t,`Pass Through (${l})`,'gen');closed('last'+t,`Last Value (${l})`,'ctl');}
 for(const t of Object.values(T))if(/^msc\d|^gseq$/.test(t.id))closed(t.id,t.name,'ctl');
 // Lays one module down with its own ids. set: {port: default}.
 function make(id,mid,{name,v={},auto,cat}={}){
  const m=list[id];if(!m)throw Error('No module '+id);let b;
  if(m.type)b={id:mid,t:m.type,name:name||m.name,cat:m.cat,lib:id,locked:true};
  else{b=JSON.parse(JSON.stringify(m.built||=CCTBuild.build(m.text)));b={id:mid,...b,name:name||m.name,cat:m.cat,lib:id};}
  for(const [n,x]of Object.entries(v)){const p=CCTEngine.portOf(b,n,'in');if(!p)throw Error(`${id} has no input ${n}`);const k=p.t==='e'&&typeof x==='string'?CCT.sets[p.set][1].indexOf(x):x;if(m.type)(b.v||={})[n]=k;else CCTEngine.inner(b).find(e=>e.name===n&&CCTEngine.edgeType(e)==='in').d=k;}
  if(auto)b.auto=auto;if(cat)b.cat=cat;return b;
 }
 return {list,make};
})();
