// The panel a visitor starts with and the ready-made programs of the Examples tab. All names, values and programs are our own.
const PpclPrograms=(()=>{
 // Points: 'NAME type virtual? | description | units | decimals | extra'
 const row=t=>{const [head,desc='',units='',dec='',more='']=t.split('|').map(x=>x.trim()),m=/^(.+?) (L[A-Z0-9]+)( v)?$/.exec(head);const p={name:m[1],type:m[2],virt:!!m[3],desc,units,dec:dec===''?1:+dec};for(const x of more.split(/;\s*/).filter(Boolean)){const [k,v]=x.split('=');p[k]=k==='states'?v.split('/'):v==='true'?true:isNaN(+v)?v:+v;}return p;};
 const list=t=>t.trim().split('\n').map(x=>row(x.trim()));
 const BASE=list(`
  SAF L2SL|Supply fan|||alm=true;tot=Hours
  RAF L2SL|Return fan||
  SPD LAO|Supply fan speed|PCT|1
  OAD LAO|Outside air damper|PCT|1
  HWV LAO|Heating valve|PCT|1
  CCV LAO|Cooling valve|PCT|1
  OAT LAI|Outside air temperature|DEG F|1|in=65
  RAT LAI|Return air temperature|DEG F|1|in=74
  MAT LAI|Mixed air temperature|DEG F|1|in=68
  SAT LAI|Supply air temperature|DEG F|1|in=62;alm=true;hi=100;lo=40;dly=30
  DSP LAI|Duct static pressure|IN WG|2|in=0.8
  ZNT LAI|Zone temperature|DEG F|1|in=72
  LTD LDI|Low temp detector|||states=NORMAL/ALARM;alm=true
  SMK LDI|Smoke detector|||states=NORMAL/ALARM;alm=true
  FLT LDI|Filter switch|||states=CLEAN/DIRTY
  OCC LDO v|Occupied mode||
  SATSP LAO v|Supply air setpoint|DEG F|1|def=55
  ZNSP LAO v|Zone setpoint|DEG F|1|def=72
  DSPSP LAO v|Duct static setpt|IN WG|2|def=1.2`);
 const PTEC=list(`
  ROOM TEMP LAI|Room temperature|DEG F|1|in=72
  RM STPT DIAL LAI|Room dial|DEG F|1|in=72
  AUX TEMP LAI|Auxiliary sensor|DEG F|1|in=70
  SUPPLY TEMP LAI|Supply air temp|DEG F|1|in=55
  RM CO2 LAI|Room CO2|PPM|0|in=600
  AIR VOLUME LAI|Air volume|CFM|0|in=300
  DI 2 LDI|Digital input 2||
  CTL STPT LAO v|Control setpoint|DEG F|1|def=72
  DAY CLG STPT LAO v|Day cooling|DEG F|1|def=74
  DAY HTG STPT LAO v|Day heating|DEG F|1|def=70
  NGT CLG STPT LAO v|Night cooling|DEG F|1|def=82
  NGT HTG STPT LAO v|Night heating|DEG F|1|def=65
  FLOW STPT LAO v|Flow setpoint|PCT|1
  DAY.NGT LDO v|Day or night|||states=DAY/NIGHT
  DMPR COMD LAO|Damper command|PCT|1
  VLV 1 COMD LAO|Heating valve|PCT|1
  DO 1 LDO|Digital output 1||
  FAN LDO|Fan||`);
 const START=Date.UTC(2026,5,15,7,50);// a Monday
 function blank(){
  const dev=(o,pts)=>{const d={...o,points:[],programs:[]};for(const p of pts)d.points.push(PpclEngine.newPoint(d,JSON.parse(JSON.stringify(p))));return d;};
  return {v:1,clock:START,battery:100,link:true,failedNodes:[],devices:[dev({id:'PXCM01',kind:'panel',num:1,inst:1001,desc:'Field panel 1'},BASE),dev({id:'RM101',kind:'ptec',fln:1,num:11,inst:2011,desc:'Room 101'},PTEC),dev({id:'RM102',kind:'ptec',fln:1,num:12,inst:2012,desc:'Room 102'},PTEC)]};
 }
 // Example: g folder, n program name, t what it does, code, pts extra points, set values at the start, clock, look what to try, dev.
 const EX=[
  {id:'blink',g:'First programs',name:'BLINK.PGM',title:'Blinking light',t:'A seconds counter turns a light on and off. The smallest program that shows how a panel runs line after line.',pts:'LITE LDO|Test light||',code:`
100 C BLINKING LIGHT
110 IF(SECNDS .GE. 6) THEN SECNDS = 0
120 IF(SECNDS .LT. 3) THEN ON(LITE) ELSE OFF(LITE)
130 GOTO 100`,look:['Watch LITE: 3 seconds on, 3 seconds off.','Change the 6 in line 110 to 10. Save, then Enable the line.']},
  {id:'fan',g:'First programs',name:'FAN.PGM',title:'Fan follows occupancy',t:'The supply fan runs when the building is occupied. The return fan starts 20 seconds after the supply fan proves.',code:`
100 C FAN WITH A DELAYED RETURN FAN
110 IF(SAF .NE. PRFON) THEN SECND1 = 0
120 IF(OCC .EQ. ON) THEN ON(SAF) ELSE OFF(SAF)
130 IF(SECND1 .GT. 20) THEN ON(RAF) ELSE OFF(RAF)
140 GOTO 100`,look:['Set OCC to ON. SAF starts and its proof follows after 3 seconds.','SECND1 counts only while the fan is proven. After 20 seconds RAF starts.','Set the proof of SAF to Off: SECND1 goes back to 0 and RAF stops.']},
  {id:'wait',g:'First programs',name:'WAIT.PGM',title:'The same delay with WAIT',t:'WAIT starts the return fan 30 seconds after the supply fan turns on and stops it 10 seconds after the fan turns off.',code:`
100 C WAIT GOES ABOVE THE LINE THAT COMMANDS THE TRIGGER
110 WAIT(30,SAF,RAF,11)
120 WAIT(10,SAF,RAF,00)
130 IF(OCC .EQ. ON) THEN ON(SAF) ELSE OFF(SAF)
140 GOTO 100`,look:['Set OCC to ON. RAF starts after 30 seconds.','Move line 130 above the WAIT lines (make it 105). Now WAIT never sees SAF change and RAF stays off.']},
  {id:'reset',g:'Air handler',name:'SATRESET.PGM',title:'Supply air reset and cooling valve',t:'TABLE lowers the supply air setpoint when it gets warm outside. LOOP moves the cooling valve. A freeze trip jumps to a safety block.',set:{OAT:65,SAT:62,LTD:0},code:`
100 C SUPPLY AIR RESET AND COOLING VALVE
110 IF(LTD .EQ. ALARM) THEN GOTO 500
120 TABLE(OAT,SATSP,50,65,80,55)
130 LOOP(0,SAT,CCV,SATSP,3000,30,0,1,50,0,100,0)
140 GOTO 900
500 C SAFETY
510 OFF(SAF)
520 SET(0,CCV)
900 GOTO 100`,look:['Move OAT from 50 to 80. SATSP goes from 65 down to 55.','Raise SAT above the setpoint: CCV opens. Bring it back and the valve holds.','Set LTD to ALARM. The trace shows lines 510 and 520 instead of 120 to 140.']},
  {id:'seq',g:'Air handler',name:'HTGCLG.PGM',title:'Heating, damper and cooling in sequence',t:'One LOOP makes a 0 to 100 % demand. Three TABLE lines split it: heating below 33, outside air in the middle, cooling above 66.',pts:'DMD LAO v|Loop demand|PCT|1',set:{SAT:62,SATSP:60,OCC:1},code:`
100 C ONE LOOP, THREE OUTPUTS
110 IF(OCC .EQ. OFF) THEN GOTO 500
120 LOOP(0,SAT,DMD,SATSP,4000,20,0,2,50,0,100,0)
130 TABLE(DMD,HWV,0,100,33,0)
140 TABLE(DMD,OAD,33,20,66,100)
150 TABLE(DMD,CCV,66,0,100,100)
160 IF(OAT .GT. RAT) THEN OAD = 20
170 GOTO 900
500 C UNOCCUPIED
510 SET(0,HWV,OAD,CCV)
900 GOTO 100`,look:['Move SAT from 50 to 75 and watch the three outputs take turns.','Set OAT above RAT. Line 160 puts the damper back to its minimum.']},
  {id:'static',g:'Air handler',name:'STATIC.PGM',title:'Duct static pressure with a soft start',t:'LOOP type 128 speeds the fan up when the pressure is low. A ramp made with SAMPLE and MIN keeps the start slow.',pts:'LPOUT LAO v|Loop output|PCT|1\nRAMP LAO v|Speed ramp|PCT|1',set:{DSP:0.8,OCC:1},code:`
100 C FAN SPEED FROM DUCT STATIC PRESSURE
110 IF(OCC .EQ. ON) THEN ON(SAF) ELSE OFF(SAF)
120 IF(SAF .NE. PRFON) THEN RAMP = 0
130 SAMPLE(1) RAMP = RAMP + 2
140 IF(RAMP .GT. 100) THEN RAMP = 100
150 LOOP(128,DSP,LPOUT,DSPSP,30000,1000,0,1,50,0,100,0)
160 MIN(SPD,LPOUT,RAMP)
170 GOTO 100`,look:['After the proof RAMP climbs 2 % each second. SPD follows the lower one of LPOUT and RAMP.','Raise DSP above 1.2: LPOUT comes down and takes over.']},
  {id:'safety',g:'Air handler',name:'SAFETY.PGM',title:'Safeties at a higher priority',t:'A smoke or freeze trip commands the fans at @SMOKE and @EMER. The normal program keeps writing at priority 16, but the trip wins until it is released.',set:{OCC:1,LTD:0,SMK:0},code:`
100 C NORMAL CONTROL WRITES AT PRIORITY 16
110 IF(OCC .EQ. ON) THEN ON(SAF,RAF) ELSE OFF(SAF,RAF)
120 C SMOKE: SUPPLY OFF, RETURN ON
130 IF(SMK .EQ. ALARM) THEN OFF(@SMOKE,SAF) ELSE RELEAS(@SMOKE,SAF)
140 IF(SMK .EQ. ALARM) THEN ON(@SMOKE,RAF) ELSE RELEAS(@SMOKE,RAF)
150 C FREEZE: BOTH FANS OFF, VALVE OPEN
160 IF(LTD .EQ. ALARM) THEN OFF(@EMER,SAF,RAF) ELSE RELEAS(@EMER,SAF,RAF)
170 IF(LTD .EQ. ALARM) THEN SET(@EMER,100,HWV) ELSE RELEAS(@EMER,HWV)
180 GOTO 100`,look:['Set SMK to ALARM. SAF goes off with priority 10 although line 110 still turns it on.','Open Point Commander on SAF and press Advanced to see both values in the priority array.','Command SAF ON at priority 8 (operator). Now not even smoke turns it off.']},
  {id:'schedule',g:'Time and schedules',name:'HOURS.PGM',title:'Occupied hours with TIME and DAY',t:'Occupied from 6:45 to 17:30 on weekdays. A push button gives two more hours after that.',pts:'OVRD LDI|Override button||\nLEFT LAO v|Override time left|MIN|0',code:`
100 C OCCUPIED MONDAY TO FRIDAY 6:45 TO 17:30
110 $LOC1 = 0
120 IF(DAY .LE. 5 .AND. TIME .GE. 6:45 .AND. TIME .LT. 17:30) THEN $LOC1 = 1
130 C BUTTON: 120 MORE MINUTES
140 IF(OVRD .EQ. ON) THEN LEFT = 120
150 SAMPLE(60) IF(LEFT .GT. 0) THEN LEFT = LEFT - 1
160 IF($LOC1 .EQ. 1 .OR. LEFT .GT. 0) THEN ON(OCC) ELSE OFF(OCC)
170 GOTO 100`,look:['Set the clock to 17:29 and wait a minute: OCC turns off.','Switch OVRD on and off again. LEFT counts down from 120 and OCC stays on.','Pick a Sunday. OCC stays off all day.']},
  {id:'tod',g:'Time and schedules',name:'TOD.PGM',title:'Time of day statements',t:'HOLIDA and TODMOD choose the mode of the day. TOD switches a point and TODSET changes a setpoint at set times.',model:true,pts:'LITES LDO|Lobby lights||',clock:Date.UTC(2026,5,15,6,58),code:`
100 C HOLIDAYS FIRST, THEN THE MODE OF EACH DAY
110 HOLIDA(1,1,7,4,12,25)
120 TODMOD(1,1,1,1,1,8,8)
130 C MODE 1 IS A NORMAL DAY, 8 IS A WEEKEND
140 TOD(1,1,7:00,18:00,OCC)
150 TOD(8,1,9:00,13:00,LITES)
160 TODSET(1,1,7:00,72,18:00,65,ZNSP)
170 GOTO 100`,look:['Wait until 7:00: OCC turns on and ZNSP goes to 72.','Set the date to a Saturday and the time to 8:59: LITES turn on at 9:00.','Set the date to July 4: mode 16 (holiday), so nothing switches.']},
  {id:'night',g:'Time and schedules',name:'NIGHT.PGM',title:'Night low limit',t:'DBSWIT starts the fan when the zone gets too cold at night and stops it a few degrees higher.',set:{ZNT:66,OCC:0},code:`
100 C NIGHT LOW LIMIT, TYPE 1 IS HEATING
110 IF(OCC .EQ. ON) THEN GOTO 200
120 DBSWIT(1,ZNT,60,64,SAF)
130 IF(SAF .EQ. ON) THEN SET(100,HWV) ELSE SET(0,HWV)
140 GOTO 300
200 ON(SAF)
210 LOOP(128,ZNT,HWV,ZNSP,10000,50,0,5,50,0,100,0)
300 GOTO 100`,look:['Lower ZNT below 60: the fan starts. Between 60 and 64 nothing changes.','Raise ZNT above 64: the fan stops.']},
  {id:'pumps',g:'Plant',name:'PUMPS.PGM',title:'Lead and lag pumps',t:'The pump with the fewest hours leads. If it has no proof after 15 seconds, the other one starts.',pts:'CWP1 L2SL|Pump 1|||tot=Hours\nCWP2 L2SL|Pump 2|||tot=Hours\nCALL LDO v|Call for cooling||\nLEAD LAO v|Lead pump||0|def=1\nPFAIL LDO v|Pump failure|||alm=true',set:{CALL:0},code:`
100 C PICK THE LEAD WHILE BOTH PUMPS ARE OFF
110 IF(CWP1 .EQ. OFF .AND. CWP2 .EQ. OFF) THEN GOSUB 1000
120 IF(CALL .EQ. OFF) THEN GOTO 500
130 IF(LEAD .EQ. 1) THEN ON(CWP1) ELSE ON(CWP2)
140 C NO PROOF: START THE OTHER PUMP
150 IF(CWP1 .EQ. PRFON .OR. CWP2 .EQ. PRFON) THEN SECND1 = 0
160 IF(SECND1 .LT. 15) THEN GOTO 900
170 IF(LEAD .EQ. 1) THEN LEAD = 2 ELSE LEAD = 1
180 IF(LEAD .EQ. 2) THEN OFF(CWP1) ELSE OFF(CWP2)
190 ON(PFAIL)
200 SECND1 = 0
210 GOTO 900
500 OFF(CWP1,CWP2,PFAIL)
510 SECND1 = 0
900 GOTO 100
1000 C SUBROUTINE: FEWEST HOURS LEADS
1010 IF(TOTAL(CWP1) .LE. TOTAL(CWP2)) THEN LEAD = 1 ELSE LEAD = 2
1020 RETURN`,look:['Set CALL to ON. Pump 1 starts.','Set the proof of CWP1 to Off. After 15 seconds pump 2 takes over and PFAIL turns on.','Run at speed x60 for a while, turn CALL off and on: the other pump leads.']},
  {id:'boiler',g:'Plant',name:'BOILER.PGM',title:'Hot water reset with warm weather shutdown',t:'TABLE resets the water temperature from outside air. DBSWIT locks the boiler out when it is warm.',pts:'BLR L2SL|Boiler||\nHWP L2SL|Hot water pump||\nHWST LAI|Hot water supply|DEG F|1|in=120\nHWSP LAO v|Hot water setpoint|DEG F|1\nBLROK LDO v|Heating allowed||',set:{OAT:40,HWST:120},code:`
100 C HOT WATER PLANT
110 DBSWIT(1,OAT,60,65,BLROK)
120 TABLE(OAT,HWSP,0,180,30,160,60,120)
130 IF(BLROK .EQ. ON) THEN ON(HWP) ELSE OFF(HWP)
140 IF(HWP .NE. PRFON) THEN SECND2 = 0
150 C BOILER WAITS 30 SECONDS FOR WATER FLOW
160 IF(SECND2 .LT. 30) THEN OFF(BLR)
170 IF(SECND2 .GE. 30 .AND. HWST .LT. HWSP - 5) THEN ON(BLR)
180 IF(HWST .GT. HWSP + 5) THEN OFF(BLR)
190 GOTO 100`,look:['At 40 degrees outside the setpoint is 146.7. The boiler starts 30 seconds after the pump proves.','Raise HWST above the setpoint plus 5: the boiler stops, the pump keeps running.','Raise OAT above 65: everything stops. It comes back below 60.']},
  {id:'demand',g:'Plant',name:'DEMAND.PGM',title:'Peak demand limiting',t:'The PDL statements watch a meter and switch loads off for a while when the demand gets too high.',model:true,pts:'METER LAI|Building demand|KW|0|in=350\nTKW LAO v|Load under control|KW|0\nTGT LAO v|Load allowed|KW|0|def=200\nPKFLG LDO v|Over setpoint||\nPKW LAO v|Predicted demand|KW|0\nLD1 LDO|Water heater||\nLD2 LDO|Fountain pump||\nLD3 LDO|Garage fans||',set:{METER:350},code:`
100 C AREA 1, 30 % HISTORY, EVERY MINUTE, 6 MINUTE WINDOW
110 PDLMTR(1,30,1,6,1000,1,METER,300)
120 PDLSET(1,PKFLG,500,8:00,400,18:00,500,23:59)
130 PDLDPG(1,TKW,TGT)
140 PDL(1,TKW,TGT,200,220,0,0,0,0,0,0,0,0,0,0)
150 PKW = $PDL
160 C LOAD, MINIMUM ON, MINIMUM OFF, MAXIMUM OFF, KW
200 PDLDAT(LD1,2,3,10,60)
210 PDLDAT(LD2,2,3,10,25)
220 PDLDAT(LD3,2,3,15,40)
230 ON(LD1,LD2,LD3)
240 GOTO 100`,look:['Run at x60. Raise METER to 450 after 8:00: the loads go off one after the other at priority 14 (PDL).','Lower METER again: they come back after their minimum off time.']},
  {id:'average',g:'Statements at work',name:'ZONES.PGM',title:'Average, lowest and highest zone',t:'TIMAVG smooths a sensor. MIN and MAX pick out the coldest and warmest of three zones.',pts:'ZN1 LAI|Zone 1|DEG F|1|in=70\nZN2 LAI|Zone 2|DEG F|1|in=72\nZN3 LAI|Zone 3|DEG F|1|in=77\nZLOW LAO v|Coldest zone|DEG F|1\nZHIGH LAO v|Warmest zone|DEG F|1\nZAVG LAO v|Average|DEG F|1\nOATAV LAO v|Outside average|DEG F|1',code:`
100 C THREE ZONES
110 MIN(ZLOW,ZN1,ZN2,ZN3)
120 MAX(ZHIGH,ZN1,ZN2,ZN3)
130 ZAVG = (ZN1 + ZN2 + ZN3) / 3
140 C OUTSIDE AIR: 6 SAMPLES, ONE EVERY 10 SECONDS
150 TIMAVG(OATAV,10,6,OAT)
160 GOTO 100`,look:['Change OAT by 12 degrees. OATAV follows in steps of 2 every 10 seconds.']},
  {id:'gosub',g:'Statements at work',name:'ROOMS.PGM',title:'One subroutine for two rooms',t:'GOSUB sends the points of a room to the same lines. Inside the subroutine they are called $ARG1 to $ARG4.',pts:'R1T LAI|Room 1|DEG F|1|in=70\nR1V LAO|Room 1 valve|PCT|1\nR2T LAI|Room 2|DEG F|1|in=74\nR2V LAO|Room 2 valve|PCT|1',code:`
100 C THE SAME CODE FOR EVERY ROOM
110 GOSUB 1000 R1T,R1V,72,25
120 GOSUB 1000 R2T,R2V,73,50
130 GOTO 100
1000 C $ARG1 ROOM, $ARG2 VALVE, $ARG3 SETPOINT, $ARG4 PERCENT PER DEGREE
1010 $LOC1 = ($ARG3 - $ARG1) * $ARG4
1020 IF($LOC1 .LT. 0) THEN $LOC1 = 0
1030 IF($LOC1 .GT. 100) THEN $LOC1 = 100
1040 $ARG2 = $LOC1
1050 RETURN`,look:['Room 1 is 2 degrees below 72, so R1V is 50 %. Lower R2T to 72: R2V goes to 50 %.']},
  {id:'names',g:'Statements at work',name:'B1.AHU2.PGM',title:'Long names with DEFINE and LOCAL',t:'DEFINE shortens a long name. LOCAL makes values that belong to this program only.',pts:'B1.AHU2.SF L2SL|AHU 2 supply fan||\nB1.AHU2.MODE LDO v|AHU 2 occupied||\nB1.AHU2.SA.TMP LAI|AHU 2 supply air|DEG F|1|in=62\nB1.AHU2.RA.TMP LAI|AHU 2 return air|DEG F|1|in=74\nB1.AHU2.SA.STP LAO v|AHU 2 setpoint|DEG F|1',set:{'B1.AHU2.MODE':1},code:`
100 DEFINE(U,"B1.AHU2.")
110 LOCAL(HOT,RESET)
120 IF("%U%MODE" .EQ. ON) THEN ON("%U%SF") ELSE OFF("%U%SF")
130 $HOT = "%U%RA.TMP" - 72
140 IF($HOT .LT. 0) THEN $HOT = 0
150 $RESET = 62 - $HOT * 2
160 MAX("%U%SA.STP",$RESET,52)
170 GOTO 100`,look:['Raise B1.AHU2.RA.TMP. The setpoint drops 2 degrees for each degree above 72, down to 52.','For the next unit copy the program and change line 100 only.']},
  {id:'power',g:'Statements at work',name:'RESTART.PGM',title:'Staggered start after a power failure',t:'ONPWRT jumps to a block that keeps everything off. The equipment then starts 20 seconds apart.',pts:'EQ1 LDO|Unit 1||\nEQ2 LDO|Unit 2||\nEQ3 LDO|Unit 3||\nHOLD LAO v|Start delay|SEC|0',code:`
100 C AFTER A POWER RETURN GO TO 500
110 ONPWRT(500)
120 IF(SECND3 .GE. 0) THEN ON(EQ1)
130 IF(SECND3 .GE. HOLD) THEN ON(EQ2)
140 IF(SECND3 .GE. HOLD * 2) THEN ON(EQ3)
150 GOTO 900
500 C POWER RETURN
510 OFF(EQ1,EQ2,EQ3)
520 HOLD = 20
530 SECND3 = 0
900 GOTO 100`,look:['Press Power cycle. The units go off, then come on after 0, 20 and 40 seconds.']},
  {id:'alarms',g:'Statements at work',name:'ALARMS.PGM',title:'Alarms made by a program',t:'ALARM puts a point into alarm and NORMAL takes it out again. Here the filter must be dirty for a minute, and only while the fan runs.',pts:'FLTAL LDO v|Filter alarm|||alm=true',set:{OCC:1,FLT:0},code:`
100 C FILTER ALARM ONLY WITH THE FAN RUNNING
110 IF(OCC .EQ. ON) THEN ON(SAF) ELSE OFF(SAF)
120 IF(SAF .NE. PRFON .OR. FLT .EQ. OFF) THEN SECND4 = 0
130 IF(SECND4 .GE. 60) THEN ALARM(FLTAL) ELSE NORMAL(FLTAL)
140 GOTO 100`,look:['Set FLT to DIRTY. After 60 seconds the Alarms counter at the top goes up.','Turn OCC off. The alarm goes back to normal.']},
  {id:'panel2room',g:'Rooms and controllers',name:'ROOMRESET.PGM',priority:15,title:'Panel resets the room controllers',t:'A field panel program reads and writes points of controllers on its FLN. It needs priority 15 for that.',pts:'WARM LAO v|Warmest room|DEG F|1',set:{OAT:90},code:`
100 C POINTS OF A CONTROLLER ARE NAMED CONTROLLER:POINT
110 MAX(WARM,"RM101:ROOM TEMP","RM102:ROOM TEMP")
120 C HOT DAY: ROOMS MAY GET 2 DEGREES WARMER
130 TABLE(OAT,"RM101:DAY CLG STPT",85,74,95,76)
140 "RM102:DAY CLG STPT" = "RM101:DAY CLG STPT"
150 GOTO 100`,look:['Raise OAT to 95: both rooms get 76.','Create the program again with priority 16. Lines 130 and 140 show F, because a PTEC point needs 15 or higher.']},
  {id:'ptec',g:'Rooms and controllers',dev:'RM101',name:'PPCL.PGM',title:'PTEC program for a VAV box',t:'The one program of a programmable TEC. It works out the setpoint, runs a cooling and a heating loop and starts a fan at night.',set:{'ROOM TEMP':72},code:`
10 C DAY OR NIGHT SETPOINTS
20 $LOC1 = "DAY CLG STPT"
25 $LOC2 = "DAY HTG STPT"
30 IF("DAY.NGT" .EQ. ON) THEN $LOC1 = "NGT CLG STPT"
35 IF("DAY.NGT" .EQ. ON) THEN $LOC2 = "NGT HTG STPT"
40 C COOLING OPENS THE DAMPER, HEATING OPENS THE VALVE
50 LOOP(0,"ROOM TEMP",$LOC3,$LOC1,20000,50,0,5,0,0,100,0)
60 LOOP(128,"ROOM TEMP","VLV 1 COMD",$LOC2,20000,50,0,5,0,0,100,0)
70 MAX("DMPR COMD",$LOC3,20)
80 IF("RM CO2" .GT. 1000) THEN "DMPR COMD" = 100
90 DBSWIT(1,"ROOM TEMP",60,63,FAN)
100 GOTO 10`,look:['Raise ROOM TEMP above 74: the damper opens. Lower it below 70: the valve opens.','Set RM CO2 to 1200: the damper goes to 100 %.','A PTEC line is enabled as soon as it is saved.']}
 ].map(e=>({...e,code:e.code.trim(),points:e.pts?list(e.pts):[]}));
 const GROUPS=[...new Set(EX.map(e=>e.g))];
 // Puts an example into the project. Programs of earlier examples that nobody changed go away.
 function load(sim,id){
  const e=EX.find(x=>x.id===id),pr=sim.project,dev=sim.device(e.dev||pr.devices[0].id);
  for(const d of pr.devices)d.programs=d.programs.filter(g=>!(g.sample&&sim.source(g)===g.sample));
  for(const p of e.points)if(!dev.points.some(q=>q.name===p.name))dev.points.push(PpclEngine.newPoint(dev,JSON.parse(JSON.stringify(p))));
  const name=n=>dev.points.find(p=>p.name===n);if(e.clock)pr.clock=e.clock;
  let g=dev.programs.find(x=>x.name===e.name);if(!g){g={name:e.name,priority:dev.kind==='ptec'?15:e.priority||16,lines:[]};dev.programs.push(g);}else g.lines=[];
  sim.refresh();sim.save(dev,g,e.code);sim.enable(g,true);sim.clearTrace(g);
  const used=new Set();for(const l of sim.rp(g).lines)for(const r of l.refs)if(r.k==='pt')used.add(r.v);
  for(const n of used){const p=name(n);if(p&&p.slots)p.slots={};if(p){p.oos=false;p.hand=null;}}
  for(const [n,v]of Object.entries(e.set||{})){const p=name(n);if(!p)continue;if(PpclEngine.isInput(p))p.in=v;else p.slots={...p.slots,16:v};}
  g.sample=sim.source(g);return {dev,g,e};
 }
 return {BASE,PTEC,EX,GROUPS,START,blank,load,list};
})();
if(typeof module!=='undefined')module.exports=PpclPrograms;
