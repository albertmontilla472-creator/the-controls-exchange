// Example projects. They are written as projects with the same objects that a visitor makes in the tool.
const QxPrograms=(()=>{
 const G=QxGraph,St=QxState,{v,ser,par,box,net,coil,line}=G,F=QxSfc,C=QxCfc;
 // A project: objects, modules in the slots (names of the variables on the channels), task, libraries
 function project(name,{pous,slots=[],libs=['Standard','Util'],calls=['PLC_PRG'],interval='t#20ms',about=''}){
  const p=St.blank(name);p.pous=pous;p.libs=libs;p.tasks=[St.task('MainTask',calls,{interval})];p.info.title=name;p.info.about=about;p.info.author='The Controls Exchange';
  slots.forEach(([mod,...ch],i)=>{const m=QxIo.module(mod);ch.forEach((c,k)=>{if(!c)return;const [n,note,mode]=c;m.ch[k].v=n;m.ch[k].note=note||'';if(mode)m.ch[k].mode=mode;});p.racks[0].slots[i]=m;});return p;
 }
 const obj=(kind,name,lang,decl,body)=>{const o=St.object(kind,name,lang);o.decl=decl;if(lang==='ST'&&!['gvl','dut'].includes(kind))o.body=body;else if(lang==='CFC')o.cfc=body;else if(lang==='SFC')o.sfc=body;else if(body)o.nets=body;return o;};
 const n=(title,x,to,o)=>net(x,to,{title,...o});
 // Boxes as the libraries have them, whatever project is open
 const boxOf=(n,x,y,inst='',o={})=>{const d=QxLib.FB[n]||QxLib.FN[n],p=G.pinsOf(n,d,o.count||2);return {id:G.uid(),k:'box',x,y,n,inst,in:[...(o.en?['EN']:[]),...p.in].map(q=>({n:q})),out:[...(o.en?['ENO']:[]),...p.out].map(q=>({n:q}))};};
 // A sheet from a list of elements and the lines between them
 function sheet(run){const els=[],wires=[],put=e=>{els.push(e);return e;};run({inp:(x,y,t)=>put(C.make('in',x,y,t)),out:(x,y,t,o)=>put(C.make('out',x,y,t,o)),box:(b,x,y,i='',o)=>put(boxOf(b,x,y,i,o)),note:(x,y,t,o)=>put(C.make('note',x,y,t,o)),wire:(a,p,b,q)=>{wires.push(C.wire(a,p,b,q));}});return {els,wires};}

 const LIST=[
 {id:'lamp',title:'Switch and lamp',lang:'ST',text:'The smallest program: a switch turns on a lamp. A second lamp flashes while an alarm contact is open.',try:['Close **xSwitch** under I/O. **xLamp** follows it.','Open **xAlarmOk**. The alarm lamp flashes once a second.'],io:{xAlarmOk:true},
  make:()=>project('Switch and lamp',{slots:[['E110',['xSwitch','Switch on the door'],['xAlarmOk','Alarm contact, closed = no alarm']],['A400',['xLamp','Lamp'],['xAlarmLamp','Alarm lamp']]],pous:[obj('program','PLC_PRG','ST','PROGRAM PLC_PRG\nVAR\n\tfbBlink : BLINK;\t// Makes the alarm lamp flash\nEND_VAR\n',
`// The lamp follows the switch.
xLamp := xSwitch;

// The alarm lamp flashes while the alarm contact is open.
fbBlink(ENABLE := NOT xAlarmOk, TIMELOW := T#500MS, TIMEHIGH := T#500MS);
xAlarmLamp := fbBlink.OUT AND NOT xAlarmOk;
`)]})},
 {id:'fan',title:'Exhaust fan with proof',lang:'LD',text:'Start and stop buttons with a holding contact. If the status does not come within 10 seconds, the fan stops and an alarm stays until it is reset.',try:['Press **xStart** and let go. The fan stays on.','Close **xFanStatus** within 10 seconds, or wait and see the alarm.','Press **xReset** to clear the alarm.'],io:{xStop:true},watch:['PLC_PRG.fbProof','PLC_PRG.xFail'],
  make:()=>project('Exhaust fan with proof',{libs:['Standard'],slots:[['E110',['xStart','Start button'],['xStop','Stop button, opens when pressed'],['xFanStatus','Current switch of the fan'],['xReset','Reset button']],['A400',['xFanCmd','Exhaust fan'],['xAlarm','Alarm lamp']]],pous:[obj('program','PLC_PRG','LD','PROGRAM PLC_PRG\nVAR\n\tfbProof : TON;\t// Time without status\n\txFail : BOOL;\t// The fan has failed\nEND_VAR\n',[
    n('Start and stop',ser(par(v('xStart'),v('xFanCmd')),v('xStop'),v('xFail',{neg:true})),['xFanCmd']),
    n('No status for 10 seconds',ser(v('xFanCmd'),v('xFanStatus',{neg:true}),box('TON','fbProof',{IN:line(),PT:v('T#10S')})),[coil('xFail','S')]),
    n('Reset',ser(v('xReset')),[coil('xFail','R')]),n('Alarm lamp',ser(v('xFail')),['xAlarm'])])]})},
 {id:'pumps',title:'Lead and standby pump',lang:'ST',text:'One function block controls a pump and is used twice. The other pump takes over on a fault, and the lead changes after every run.',try:['Close **xCall** and then **xPump1Status**.','Open the status again. After 8 seconds pump 2 takes over.','Open **FB_Pump** while online to see the values of one instance.'],watch:['PLC_PRG.fbPump1','PLC_PRG.fbPump2','PLC_PRG.xLead2'],open:['PLC_PRG','FB_Pump'],
  make:()=>project('Lead and standby pump',{libs:['Standard'],slots:[['E110',['xCall','Call for flow'],['xPump1Status','Status of pump 1'],['xPump2Status','Status of pump 2'],['xReset','Reset button']],['A200',['xPump1','Pump 1'],['xPump2','Pump 2'],['xAlarm','Common alarm']]],pous:[obj('program','PLC_PRG','ST','PROGRAM PLC_PRG\nVAR\n\tfbPump1 : FB_Pump;\n\tfbPump2 : FB_Pump;\n\tfbEnd : F_TRIG;\t// End of a run\nEND_VAR\nVAR RETAIN\n\txLead2 : BOOL;\t// TRUE: pump 2 leads\nEND_VAR\n',
`// Change the lead pump at the end of every run.
fbEnd(CLK := xCall);
IF fbEnd.Q THEN
	xLead2 := NOT xLead2;
END_IF

// The standby pump runs when the lead pump has a fault.
fbPump1(xCall := xCall AND (NOT xLead2 OR fbPump2.xFault), xProof := xPump1Status, xReset := xReset);
fbPump2(xCall := xCall AND (xLead2 OR fbPump1.xFault), xProof := xPump2Status, xReset := xReset);

xPump1 := fbPump1.xRun;
xPump2 := fbPump2.xRun;
xAlarm := fbPump1.xFault OR fbPump2.xFault;
`),obj('fb','FB_Pump','ST','FUNCTION_BLOCK FB_Pump\nVAR_INPUT\n\txCall : BOOL;\t// The pump should run\n\txProof : BOOL;\t// Status of the pump\n\txReset : BOOL;\t// Clears the fault\n\ttProof : TIME := T#8S;\t// Time for the status to come\nEND_VAR\nVAR_OUTPUT\n\txRun : BOOL;\t// Command to the pump\n\txFault : BOOL;\t// No status while running\nEND_VAR\nVAR\n\tfbProof : TON;\n\tfbStart : R_TRIG;\nEND_VAR\nVAR RETAIN\n\tuiStarts : UINT;\t// Number of starts\nEND_VAR\n',
`fbProof(IN := xRun AND NOT xProof, PT := tProof);
IF fbProof.Q THEN
	xFault := TRUE;
END_IF
IF xReset THEN
	xFault := FALSE;
END_IF

xRun := xCall AND NOT xFault;

fbStart(CLK := xRun);
IF fbStart.Q THEN
	uiStarts := uiStarts + 1;
END_IF
`)]})},
 {id:'reset',title:'Hot water reset',lang:'CFC',text:'The setpoint of the hot water falls as it gets warmer outside. A PID controller moves the valve.',try:['Move **iOutdoor** under I/O and watch **rSetpoint**.','Lower **iSupply** below the setpoint. The valve opens.','Open **xEnable**. The valve closes.'],io:{xEnable:true,iOutdoor:0,iSupply:58},watch:['PLC_PRG.rSetpoint','PLC_PRG.rValve','PLC_PRG.fbPid'],
  make:()=>project('Hot water reset',{slots:[['W380',['iOutdoor','Outdoor temperature','Pt1000'],['iSupply','Hot water supply temperature','Pt1000']],['E110',['xEnable','Heating is allowed']],['W600',['iValve','Mixing valve, 0-10 V']]],pous:[obj('program','PLC_PRG','CFC','PROGRAM PLC_PRG\nVAR\n\tfbReset : LIN_TRAFO;\t// Line from outdoor temperature to setpoint\n\tfbPid : PID;\n\trSetpoint : REAL;\t// Setpoint of the hot water in \u00b0C\n\trValve : REAL;\t// Valve in %\nEND_VAR\n',sheet(({inp,out,box,note,wire})=>{
    note(16,8,'The sensors arrive in tenths of a degree.');note(16,184,'PID: TN and TV are seconds.');
    const o=inp(16,72,'iOutdoor'),c1=box('INT_TO_REAL',120,48),d1=box('DIV',272,48),t1=inp(200,104,'10.0'),lim=box('LIMIT',408,32),lo=inp(344,56,'-10.0'),hi=inp(344,88,'15.0');
    const lin=box('LIN_TRAFO',552,32,'fbReset'),a=inp(488,72,'-10.0'),b=inp(488,88,'15.0'),x=inp(488,104,'75.0'),y=inp(488,120,'35.0'),sp=out(720,56,'rSetpoint');
    wire(o,'OUT',c1,'IN');wire(c1,'OUT',d1,'IN1');wire(t1,'OUT',d1,'IN2');wire(lo,'OUT',lim,'MN');wire(d1,'OUT',lim,'IN');wire(hi,'OUT',lim,'MX');wire(lim,'OUT',lin,'IN');wire(a,'OUT',lin,'IN_MIN');wire(b,'OUT',lin,'IN_MAX');wire(x,'OUT',lin,'OUT_MIN');wire(y,'OUT',lin,'OUT_MAX');wire(lin,'OUT',sp,'IN');
    const s=inp(16,248,'iSupply'),c2=box('INT_TO_REAL',120,224),d2=box('DIV',272,224),t2=inp(200,280,'10.0'),pid=box('PID',472,224,'fbPid'),vals=[['SET_POINT','rSetpoint'],['KP','4.0'],['TN','60.0'],['TV','0.0'],['Y_MANUAL','0.0'],['Y_OFFSET','0.0'],['Y_MIN','0.0'],['Y_MAX','100.0']];
    wire(s,'OUT',c2,'IN');wire(c2,'OUT',d2,'IN1');wire(t2,'OUT',d2,'IN2');wire(d2,'OUT',pid,'ACTUAL');vals.forEach(([p,t],i)=>wire(inp(376,264+i*16,t),'OUT',pid,p));
    const nt=box('NOT',376,408),en=inp(272,432,'xEnable');wire(en,'OUT',nt,'IN');wire(nt,'OUT',pid,'MANUAL');wire(nt,'OUT',pid,'RESET');
    const rv=out(736,248,'rValve'),m=box('MUL',736,288),r2=inp(672,328,'40.95'),ci=box('REAL_TO_INT',832,288),iv=out(976,312,'iValve');wire(pid,'Y',rv,'IN');wire(pid,'Y',m,'IN1');wire(r2,'OUT',m,'IN2');wire(m,'OUT',ci,'IN');wire(ci,'OUT',iv,'IN');
   }))]})},
 {id:'ahu',title:'Air handler start-up',lang:'SFC',text:'Steps in a fixed order: open the damper, start the fan, run, let the fan run on. A missing status leads to the fault step.',try:['Close **xEnable**. The damper opens.','Close **xDamperOpen** and then **xFanStatus**.','Open **xEnable** again. The fan runs on for 15 seconds.','Start it once without the fan status and wait 20 seconds.'],watch:['SFC_Start.Off.x','SFC_Start.Damper.t','SFC_Start.Fan.t','SFC_Start.Run.x'],calls:['SFC_Start'],open:['SFC_Start'],
  make:()=>project('Air handler start-up',{calls:['SFC_Start'],slots:[['E110',['xEnable','Schedule or operator'],['xDamperOpen','End switch of the outdoor air damper'],['xFanStatus','Status of the supply fan'],['xReset','Reset button']],['A400',['xDamper','Outdoor air damper'],['xSupplyFan','Supply fan'],['xCoilsOn','Heating and cooling may work'],['xAlarm','Alarm lamp']]],libs:['Standard'],pous:[obj('program','SFC_Start','SFC','PROGRAM SFC_Start\nVAR\n\tuiFaults : UINT;\t// Number of faults\nEND_VAR\n',(()=>{
    const N=(q,x,t='')=>({q,t,n:x});return [F.step('Off',{init:true}),F.tr('xEnable'),F.step('Damper',{acts:[N('N','xDamper')]}),F.alt([F.tr('xDamperOpen'),F.step('Fan',{acts:[N('N','xDamper'),N('N','xSupplyFan')]}),F.alt([F.tr('xFanStatus'),F.step('Run',{acts:[N('N','xDamper'),N('N','xSupplyFan'),N('D','xCoilsOn','T#5S')]}),F.tr('NOT xEnable'),F.step('RunOn',{acts:[N('N','xDamper'),N('N','xSupplyFan')]}),F.tr('RunOn.t > T#15S'),F.jump('Off')],[F.tr('Fan.t > T#20S'),F.jump('Fault')])],[F.tr('Damper.t > T#60S'),F.step('Fault',{entry:'Fault_entry',acts:[N('N','xAlarm')]}),F.tr('xReset'),F.jump('Off')])];})()),Object.assign(obj('action','Fault_entry','ST','','uiFaults := uiFaults + 1;\n'),{parent:''})]})},
 {id:'temp',title:'Air handler temperature',lang:'ST',text:'Heating, free cooling and cooling in sequence from one controller, with freeze protection. Constants and settings are in their own list.',try:['Raise **iSupply** above the setpoint. The damper opens first, then the cooling valve.','Raise **iOutdoor** above **iReturn**. Free cooling stops.','Open **xFreezeOk**. The fan stops and heating opens fully.'],io:{xEnable:true,xFanStatus:true,xFreezeOk:true,iSupply:18,iReturn:23,iOutdoor:12},watch:['PLC_PRG.rSequence','PLC_PRG.fbPid','SET.rSetpoint'],open:['PLC_PRG','SET','F_Percent'],
  make:()=>project('Air handler temperature',{slots:[['W380',['iSupply','Supply air temperature','Pt1000'],['iReturn','Return air temperature','Pt1000'],['iOutdoor','Outdoor air temperature','Pt1000']],['E110',['xEnable','Schedule'],['xFanStatus','Status of the supply fan'],['xFreezeOk','Freeze thermostat, opens when it is too cold']],['A400',['xSupplyFan','Supply fan'],['xAlarm','Freeze alarm']],['W600',['iHeating','Heating valve'],['iDamper','Outdoor air damper'],['iCooling','Cooling valve']]],pous:[obj('program','PLC_PRG','ST','PROGRAM PLC_PRG\nVAR\n\tfbPid : PID;\n\tfbFreeze : RS;\t// Keeps the freeze alarm\n\trSupply : REAL;\t// \u00b0C\n\trReturn : REAL;\t// \u00b0C\n\trOutdoor : REAL;\t// \u00b0C\n\trSequence : REAL;\t// -100 = heating, 0 = nothing, 200 = full cooling\n\txFree : BOOL;\t// The outdoor air can cool\n\txRun : BOOL;\nEND_VAR\n',
`// The W380 gives temperatures in tenths of a degree.
rSupply  := INT_TO_REAL(iSupply) / 10.0;
rReturn  := INT_TO_REAL(iReturn) / 10.0;
rOutdoor := INT_TO_REAL(iOutdoor) / 10.0;

// Freeze protection stays until the schedule goes off.
fbFreeze(SET := NOT xFreezeOk, RESET1 := NOT xEnable AND xFreezeOk);
xAlarm := fbFreeze.Q1;
xSupplyFan := xEnable AND NOT fbFreeze.Q1;
xRun := xSupplyFan AND xFanStatus;

// Too warm gives a positive output, because KP is negative.
fbPid(ACTUAL := rSupply, SET_POINT := SET.rSetpoint, KP := -SET.rGain, TN := SET.rReset, TV := 0,
	Y_MANUAL := 0, Y_OFFSET := 0, Y_MIN := -100, Y_MAX := 200, MANUAL := NOT xRun, RESET := NOT xRun);
rSequence := fbPid.Y;

// Free cooling only while the outdoor air is colder than the return air.
IF rOutdoor < rReturn - SET.rDiff THEN
	xFree := TRUE;
ELSIF rOutdoor > rReturn THEN
	xFree := FALSE;
END_IF

IF fbFreeze.Q1 THEN
	iHeating := F_Percent(100);
	iDamper := 0;
	iCooling := 0;
ELSIF NOT xRun THEN
	iHeating := 0;
	iDamper := 0;
	iCooling := 0;
ELSE
	iHeating := F_Percent(-rSequence);
	iDamper := F_Percent(SEL(xFree, SET.rMinAir, MAX(rSequence, SET.rMinAir)));
	iCooling := F_Percent(SEL(xFree, rSequence, rSequence - 100));
END_IF
`),obj('gvl','SET','ST',"{attribute 'qualified_only'}\nVAR_GLOBAL PERSISTENT\n\trSetpoint : REAL := 18.0;\t// Supply air setpoint in \u00b0C\n\trGain : REAL := 8.0;\t// % per degree\n\trReset : REAL := 90.0;\t// Seconds\n\trMinAir : REAL := 20.0;\t// Smallest damper position in %\n\trDiff : REAL := 2.0;\t// Outdoor air must be this much colder\nEND_VAR\n"),obj('function','F_Percent','ST','FUNCTION F_Percent : INT\nVAR_INPUT\n\trValue : REAL;\t// 0 to 100 %\nEND_VAR\n','// 0 to 100 % for an output module with 12 bit\nF_Percent := REAL_TO_INT(LIMIT(0, rValue, 100) * 40.95);\n')]})},
 {id:'five',title:'One task in five languages',lang:'ST, FBD, LD, CFC, SFC',text:'The same small task in every language: the output comes 3 seconds after the switch closes and goes off at once.',try:['Close **xSwitch**. All five outputs turn on after 3 seconds.','Open the five programs one after the other and compare them.'],open:['PRG_ST','PRG_FBD','PRG_LD','PRG_CFC','PRG_SFC'],
  make:()=>{const d=x=>'PROGRAM PRG_'+x+'\nVAR\n\tfbDelay : TON;\nEND_VAR\n';return project('One task in five languages',{libs:['Standard'],calls:['PRG_ST','PRG_FBD','PRG_LD','PRG_CFC','PRG_SFC'],slots:[['E110',['xSwitch','The switch']],['A400',['xOutST','Output of PRG_ST'],['xOutFBD','Output of PRG_FBD'],['xOutLD','Output of PRG_LD'],['xOutCFC','Output of PRG_CFC'],['xOutSFC','Output of PRG_SFC']]],pous:[obj('program','PRG_ST','ST',d('ST'),'fbDelay(IN := xSwitch, PT := T#3S);\nxOutST := fbDelay.Q;\n'),
    obj('program','PRG_FBD','FBD',d('FBD'),[n('On after 3 seconds',box('TON','fbDelay',{IN:v('xSwitch'),PT:v('T#3S')}),['xOutFBD'])]),obj('program','PRG_LD','LD',d('LD'),[n('On after 3 seconds',ser(v('xSwitch'),box('TON','fbDelay',{IN:line(),PT:v('T#3S')})),['xOutLD'])]),
    obj('program','PRG_CFC','CFC',d('CFC'),sheet(({inp,out,box,wire})=>{const a=inp(24,56,'xSwitch'),b=inp(24,72,'T#3S'),t=box('TON',144,32,'fbDelay'),q=out(272,56,'xOutCFC');wire(a,'OUT',t,'IN');wire(b,'OUT',t,'PT');wire(t,'Q',q,'IN');})),
    obj('program','PRG_SFC','SFC','PROGRAM PRG_SFC\nVAR\nEND_VAR\n',[F.step('Off',{init:true}),F.tr('xSwitch'),F.step('Delay'),F.alt([F.tr('NOT xSwitch'),F.jump('Off')],[F.tr('Delay.t >= T#3S'),F.step('On',{acts:[{q:'N',t:'',n:'xOutSFC'}]}),F.tr('NOT xSwitch'),F.jump('Off')])])]});}}
 ];
 for(const x of LIST){const m=x.make;x.make=()=>{const p=m();for(const o of p.pous)if(o.kind==='action'&&!o.parent)o.parent=p.pous[0].id;return p;};}
 return {LIST,project,obj,sheet,net:n};
})();
