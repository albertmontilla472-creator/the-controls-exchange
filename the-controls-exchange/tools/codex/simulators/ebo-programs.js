// Macros, sample programs, the Script library and the starting server. All of it is our own work with invented names.
const EboPrograms=(()=>{
 const P=EboProgram,{T}=EboBlocks;
 // A program written as text. Blocks: [key, type, column, y, {ident, p, expr, page, …}]. Wires: 'a>b.port', or 'a:gate>b' from an HFB.
 function make(name,blocks,wires,consts=[],gap=45){
  const p=P.create(name),id={};
  for(const [key,type,col,y,o={}]of blocks){const {page,...rest}=o,b=P.add(p,type,0,y,page?id[page]:'',rest);b.col=col;id[key]=b.id;}
  p.consts=consts.map(([name,value,unit='',desc=''])=>({name,value,unit,desc}));
  for(const w of wires.join(' ').split(/\s+/).filter(Boolean)){const [a,b]=w.split('>'),[from,fp='']=a.split(':'),[to,port]=b.split('.'),tp=port===undefined?'in':port;const why=P.linkProblem(p,id[from],id[fp]||'',id[to],T[P.get(p,id[to])?.type]?.hfb?id[tp]:tp);if(why)throw Error(name+' '+w+': '+why);P.link(p,id[from],id[fp]||'',id[to],T[P.get(p,id[to]).type].hfb?id[tp]:tp);}
  for(const page of new Set(p.blocks.map(b=>b.page))){const list=P.on(p,page);let x=40;for(const col of [...new Set(list.filter(b=>!T[b.type].text&&!T[b.type].box).map(b=>b.col))].sort((a,b)=>a-b)){let w=0;for(const b of list)if(b.col===col&&!T[b.type].text&&!T[b.type].box){b.x=x;w=Math.max(w,EboDraw.shape(p,b).w);}x+=EboDraw.five(w+gap);}for(const b of list)if(T[b.type].text||T[b.type].box)b.x=b.col;}
  for(const b of p.blocks)delete b.col;return p;
 }
 const part=p=>({blocks:p.blocks,wires:p.wires,consts:p.consts,top:P.on(p,'').map(b=>b.id)});
 const text=(s,o={})=>({text:s,size:12,bold:true,...o});
 const pid={ControlInt:0,UMin:0,UMax:100,StrokeTime:60};

 const MACROS=[
  ['Air handling, Control',[
   ['Economizer','Opens the outdoor air damper for free cooling when outdoor air is cool enough. The damper never goes below its minimum while the fan runs.',()=>make('Economizer',[['call','XPR',1,40,{expr:'C'}],['max','MAX',2,55],['min','CR',1,130,{p:{Value:20}}],['ok','XPB',1,170,{expr:'(O<R-2)&(O<L)&f',desc:'Free cooling is allowed',ident:'FreeCooling'}],['sel','MUXA',3,70],['run','MUXA',4,75],['zero','CR',3,190,{p:{Value:0}}],['lim','CR',0,205,{p:{Value:68}}]],['call>max.a','min>max.b','max>sel.1','min>sel.0','ok>sel.c','sel>run.1','zero>run.0','lim>ok.L'])],
   ['Heating and cooling split','Splits one 0 to 100 % signal: the lower half closes heating, the upper half opens cooling, with a gap in the middle.',()=>make('Split',[['in','FILT',0,70,{ident:'Demand'}],['h','CURVE',1,30,{p:{Points:'0,100 45,0'},ident:'Heating'}],['c','CURVE',1,115,{p:{Points:'55,0 100,100'},ident:'Cooling'}]],['in>h','in>c'])],
   ['Duct pressure control','A PID loop with its tracking signal looped back, off while the fan is off.',()=>make('Duct pressure',[['mod','XPI',0,60,{expr:'f?1:3'}],['g','CR',0,130,{p:{Value:20}}],['ti','CR',0,155,{p:{Value:30}}],['td','CR',0,180,{p:{Value:0}}],['dz','CR',0,205,{p:{Value:0.05}}],['pid','PIDA',1,60,{p:pid,ident:'FanSpeed'}]],['mod>pid.Mod','g>pid.G','ti>pid.Ti','td>pid.Td','dz>pid.DZ','pid>pid.TSg'])]]],
  ['Air handling, Function',[
   ['Supply air reset','A warmer supply air setpoint when it is cold outside.',()=>make('Reset',[['out','FILT',0,40,{p:{TimeConst:300},ident:'OutdoorAvg'}],['c','CURVE',1,40,{p:{Points:'40,65 70,55'},ident:'SupplySetpoint'}]],['out>c'])],
   ['Fan failure','Turns on when the command and the status disagree for 30 seconds. Stays on until it is reset.',()=>make('Fan failure',[['x','XPB',0,40,{expr:'c^s'}],['d','DELAY',1,30,{p:{DelayOn:30,DelayOff:0}}],['sr','SR',2,40,{ident:'FanFailure'}]],['x>d','d>sr.s'])]]],
  ['Calculation, Common',[
   ['Ramp limit','The output follows the input, but no faster than the step allows in one cycle.',()=>make('Ramp',[['x','XPR',0,40,{expr:'(T>L+S)?L+S:(T<L-S)?L-S:T',ident:'Limited'}],['last','DELR',1,120],['s','CR',0,130,{p:{Value:1}}]],['x>last','last>x.L','s>x.S'])],
   ['Average of four','The average of four real signals.',()=>make('Average',[['x','XPR',0,40,{expr:'(A+B+C+D)/4',ident:'Average'}]],[])],
   ['Rolling average','A slow average of a jumpy signal.',()=>make('Rolling',[['f','FILT',0,40,{p:{TimeConst:600},ident:'Smoothed'}]],[])]]],
  ['Calculation, Energy',[
   ['Water energy','Heat from water flow (gpm) and the temperatures in and out (°F), in kBtu/h, and the total in kBtu.',()=>make('Energy',[['q','XPR',0,40,{expr:'ABS(R-S)*F*0.5',ident:'Rate',unit:'kBtu/h'}],['h','XPR',1,40,{expr:'Q/3600'}],['t','INTEG',2,40,{ident:'Total',unit:'kBtu'}],['r0','CB',1,115],['r1','CR',1,140]],['q>h.Q','h>t.i','r0>t.rs','r1>t.rv'])]]],
  ['Calculation, Psychrometric',[
   ['Dew point','Dew point in °F from the temperature (°F) and relative humidity (%).',()=>make('Dew point',[['g','XPR',0,40,{expr:'LN(H/100)+17.625*(T-32)/(T-32+437.454)'}],['d','XPR',1,40,{expr:'32+437.454*G/(17.625-G)',ident:'DewPoint',unit:'°F'}]],['g>d.G'])],
   ['Enthalpy','Enthalpy in Btu/lb from the temperature (°F) and relative humidity (%), at sea level.',()=>make('Enthalpy',[['p','XPR',0,40,{expr:'H/100*0.08865*EXP(17.625*(T-32)/(T-32+437.454))',desc:'Vapor pressure in psi'}],['w','XPR',1,40,{expr:'0.622*P/(14.696-P)',desc:'Humidity ratio'}],['h','XPR',2,40,{expr:'0.24*T+W*(1061+0.444*T)',ident:'Enthalpy',unit:'Btu/lb'}]],['p>w.P','w>h.W'])]]],
  ['Heating, Control',[
   ['Hot water reset','Hot water setpoint from the outdoor temperature.',()=>make('Hot water',[['c','CURVE',0,40,{p:{Points:'0,180 60,120'},ident:'WaterSetpoint',unit:'°F'}]],[])],
   ['Lead and lag pumps','Runs one pump and changes to the other every time the system starts. The other pump steps in when the first one fails.',()=>make('Lead lag',[['tr','TRIG',0,40,{p:{Mode:0}}],['tog','XPB',1,40,{expr:'t^l',ident:'PumpTwoLeads'}],['last','DELB',2,115],['p1','XPB',2,30,{expr:'r&(!l|f)',ident:'PumpOne'}],['p2','XPB',2,185,{expr:'r&(l|f)',ident:'PumpTwo'}]],['tr>tog.t','last>tog.l','tog>last','tog>p1.l','tog>p2.l'])]]],
  ['Heating, Function',[
   ['Freeze protection','Trips below 38 °F after 10 seconds and holds until it is reset.',()=>make('Freeze',[['x','XPB',0,40,{expr:'T<38'}],['d','DELAY',1,30,{p:{DelayOn:10,DelayOff:0}}],['sr','SR',2,40,{ident:'Frozen',p:{InitValue:0}}]],['x>d','d>sr.s'])]]],
  ['Miscellaneous, Function',[
   ['Four stages','A sequencer with its integer output split into four stages.',()=>make('Stages',[['s','SEQ',0,60,{p:{Stages:4,Rotate:0,Period:0,Hysteresis:5}}],...[1,2,3,4].map(n=>['x'+n,'XPB',1,30+(n-1)*60,{expr:'(A&'+2**(n-1)+')>0',ident:'Stage'+n}])],[1,2,3,4].map(n=>'s>x'+n+'.A'))],
   ['Six stages with rotation','First on, first off, with 10 seconds between stages.',()=>make('Stages',[['s','SEQ',0,130,{p:{Stages:6,Rotate:1,Period:10000,Hysteresis:0}}],...[1,2,3,4,5,6].map(n=>['x'+n,'XPB',1,30+(n-1)*60,{expr:'(A&'+2**(n-1)+')>0',ident:'Unit'+n}])],[1,2,3,4,5,6].map(n=>'s>x'+n+'.A'))]]],
  ['Miscellaneous, Timers',[
   ['Blinker','On for 5 seconds, off for 5 seconds.',()=>make('Blinker',[['n','NOT',0,65],['d','DELAY',1,30,{p:{DelayOn:5,DelayOff:5}}],['l','DELB',2,50,{ident:'Blink'}]],['l>n.a','n>d','d>l'])],
   ['Shortest on and off time','Keeps a unit on for at least 5 minutes and off for at least 5 minutes.',()=>make('Shortest time',[['x','XPB',1,50,{expr:'o?(r|!e):(r&e)',ident:'Command'}],['ch','XPR',2,130,{expr:'(o^l)?0:T+D'}],['lb','DELB',2,50],['lr','DELR',3,130],['e','XPB',0,130,{expr:'T>=300'}],['dt','CR',1,175,{p:{Value:1},desc:'Seconds in a cycle'}]],['x>lb','lb>x.o','x>ch.o','lb>ch.l','ch>lr','lr>ch.T','lr>e.T','e>x.e','dt>ch.D'])],
   ['Pulse width output','Turns a 0 to 100 % signal into on time over 60 seconds.',()=>make('Pulse width',[['s','SECOND',0,40],['x','XPB',1,40,{expr:'S<D*0.6',ident:'Pulse'}]],['s>x.S'])],
   ['Push button timer','A push of a button runs the output for 10 minutes.',()=>make('Timer',[['t','TRIG',0,40],['d','DELAY',1,30,{p:{DelayOn:0,DelayOff:600},ident:'Running'}]],['t>d'])]]]
 ];
 let ready=null;
 const macros=()=>ready??=MACROS.map(([name,list])=>({name,list:list.map(([n,about,f])=>({id:name+n,name:n,about,part:part(f())}))}));

 const ahu=()=>make('Control',[
  ['t','TEXT',40,10,text('Air handler: fan, heating, cooling and free cooling',{size:14})],
  ['occ','BI',0,60,{ident:'Occupied'}],['frz','BI',0,125,{ident:'FreezeStat'}],['sts','BI',0,190,{ident:'FanStatus'}],['rst','BI',0,255,{ident:'AlarmReset'}],
  ['room','RI',0,320,{ident:'RoomTemp',unit:'°F'}],['sp','RI',0,405,{ident:'RoomSetpoint',unit:'°F'}],['oat','RI',0,490,{ident:'OutdoorTemp',unit:'°F',p:{TimeConst:10}}],['rat','RI',0,575,{ident:'ReturnTemp',unit:'°F'}],
  ['run','XPB',1,60,{expr:'o&!f&!a',ident:'FanRun'}],['gone','XPB',1,190,{expr:'c&!s'}],['mod','XPI',1,320,{expr:'(s&N>1)?1:0'}],['n','NCYC',0,660],
  ['g','CR',1,400,{p:{Value:'Gain'}}],['ti','CR',1,420,{p:{Value:'IntegralTime'}}],['td','CR',1,440,{p:{Value:0}}],['dz','CR',1,460,{p:{Value:0.5}}],
  ['wait','DELAY',2,180,{p:{DelayOn:30,DelayOff:0}}],['pid','PIDA',2,320,{p:pid,ident:'Demand',pub:true}],['trk','XPR',2,490,{expr:'(s&N>1)?D:50',desc:'Starts from the middle, between heating and cooling'}],
  ['fail','SR',3,185,{ident:'FanFailure',pub:true}],['heat','CURVE',3,285,{p:{Points:'0,100 45,0'}}],['cool','CURVE',3,360,{p:{Points:'60,0 100,100'}}],['free','XPB',3,520,{expr:'(O<R-2)&(O<68)&s'}],['econ','CURVE',3,440,{p:{Points:'50,20 75,100'}}],
  ['hv','XPR',4,285,{expr:'s?H:0'}],['cv','XPR',4,360,{expr:'s?C:0'}],['dmp','XPR',4,440,{expr:'s?(f?E:M):0'}],['min','PVR',3,600,{ident:'MinimumDamper',pub:true,unit:'%',p:{InitValue:20}}],['last','DELB',4,120],
  ['fan','BO',5,60,{ident:'FanCommand'}],['al','ALARM',5,170,{ident:'FanAlarm',desc:'The supply fan did not start'}],['hvo','RO',5,285,{ident:'HeatingValve',unit:'%'}],['cvo','RO',5,360,{ident:'CoolingValve',unit:'%'}],['dmo','RO',5,440,{ident:'OutdoorDamper',unit:'%'}]],
  ['occ>run.o frz>run.f last>run.a run>fan run>gone.c sts>gone.s gone>wait wait>fail.s rst>fail.r fail>al fail>last','room>pid.MV sp>pid.SP sts>mod.s mod>pid.Mod g>pid.G ti>pid.Ti td>pid.Td dz>pid.DZ pid>trk.D sts>trk.s n>trk.N n>mod.N trk>pid.TSg','pid>heat pid>cool pid>econ sts>hv.s heat>hv.H hv>hvo sts>cv.s cool>cv.C cv>cvo','oat>free.O rat>free.R sts>free.s econ>dmp.E free>dmp.f sts>dmp.s min>dmp.M dmp>dmo'],
  [['Gain',-8,'','Negative, because more output means more cooling'],['IntegralTime',300,'s','']]);
 const fan=()=>make('Fan Control',[['s','BI',0,40,{ident:'Schedule'}],['h','BI',0,105,{ident:'HandSwitch'}],['f','BI',0,170,{ident:'SmokeAlarm'}],['o','OR',1,60],['n','NOT',1,180],['a','AND',2,85],['d','DELAY',3,65,{p:{DelayOn:5,DelayOff:60}}],['c','BO',4,85,{ident:'FanCommand'}],['r','RT',4,155,{ident:'RunHours',pub:true,unit:'h'}],['z','CB',3,175]],['s>o.a h>o.b f>n.a o>a.a n>a.b a>d d>c d>r.i z>r.rs']);
 const vav=()=>make('VAV Box',[
  ['rt','RI',0,40,{ident:'RoomTemp',unit:'°F'}],['cs','RI',0,125,{ident:'CoolingSetpoint',unit:'°F'}],['hs','RI',0,210,{ident:'HeatingSetpoint',unit:'°F'}],['fl','RI',0,295,{ident:'AirFlow',unit:'cfm'}],['oc','BI',0,380,{ident:'Occupied'}],
  ['hc','HFB',1,60,{ident:'CoolingDemand'}],['hh','HFB',1,200,{ident:'HeatingDemand'}],
  ...['hc','hh'].flatMap((h,n)=>[[h+'1','HFAI',0,40,{page:h,ident:'Temp'}],[h+'2','HFAI',0,110,{page:h,ident:'Setpoint'}],[h+'m','CI',0,170,{page:h,p:{Value:1}}],[h+'g','CR',0,190,{page:h,p:{Value:n?20:-20}}],[h+'t','CR',0,210,{page:h,p:{Value:600}}],[h+'d','CR',0,230,{page:h}],[h+'z','CR',0,250,{page:h}],[h+'p','PIDA',1,60,{page:h,p:{...pid,StrokeTime:0},ident:'Loop'}],[h+'o','HFAO',2,100,{page:h,ident:'Demand'}]]),
  ['fs','XPR',2,90,{expr:'o?N+(X-N)*D/100:0',ident:'FlowSetpoint',pub:true,unit:'cfm'}],['mn','PVR',1,300,{ident:'MinimumFlow',pub:true,unit:'cfm',p:{InitValue:200}}],['mx','PVR',1,370,{ident:'MaximumFlow',pub:true,unit:'cfm',p:{InitValue:1000}}],
  ['g','CR',2,300,{p:{Value:0.05}}],['ti','CR',2,320,{p:{Value:60}}],['m','CI',2,280,{p:{Value:1}}],['z','CR',2,340],['pid','PIDA',3,220,{p:{...pid,StrokeTime:90}}],['dm','RO',4,265,{ident:'Damper',unit:'%'}],['rv','RO',4,190,{ident:'ReheatValve',unit:'%'}]],
  ['rt>hc.hc1 cs>hc.hc2 rt>hh.hh1 hs>hh.hh2',...['hc','hh'].map(h=>`${h}1>${h}p.MV ${h}2>${h}p.SP ${h}m>${h}p.Mod ${h}g>${h}p.G ${h}t>${h}p.Ti ${h}d>${h}p.Td ${h}z>${h}p.DZ ${h}p>${h}p.TSg ${h}p>${h}o`),'hc:hco>fs.D oc>fs.o mn>fs.N mx>fs.X fl>pid.MV fs>pid.SP m>pid.Mod g>pid.G ti>pid.Ti z>pid.Td z>pid.DZ pid>pid.TSg pid>dm hh:hho>rv']);
 const boiler=()=>make('Boiler Plant',[['oa','RI',0,40,{ident:'OutdoorTemp',unit:'°F'}],['ws','RI',0,125,{ident:'WaterSupply',unit:'°F'}],['en','HYST',1,30,{p:{Activate:55,Deactivate:60},ident:'HeatCall'}],['sp','CURVE',1,110,{p:{Points:'0,180 60,120'},ident:'WaterSetpoint',unit:'°F',pub:true}],['mod','XPI',2,60,{expr:'h?1:3'}],['g','CR',2,170,{p:{Value:3}}],['ti','CR',2,190,{p:{Value:240}}],['z','CR',2,210],['pid','PIDA',3,90,{p:pid,ident:'BoilerDemand',pub:true}],['s','SEQ',4,110,{p:{Stages:2,Rotate:1,Period:300000,Hysteresis:0}}],['x1','XPB',5,90,{expr:'(A&1)>0'}],['x2','XPB',5,160,{expr:'(A&2)>0'}],['b1','BO',6,95,{ident:'BoilerOne'}],['b2','BO',6,165,{ident:'BoilerTwo'}],['pmp','BO',6,30,{ident:'Pump'}]],['oa>en oa>sp en>mod.h ws>pid.MV sp>pid.SP mod>pid.Mod g>pid.G ti>pid.Ti z>pid.Td z>pid.DZ pid>pid.TSg pid>s.In s>x1.A s>x2.A x1>b1 x2>b2 en>pmp']);
 const opt=()=>make('Optimum Start',[['rt','RI',0,40,{ident:'RoomTemp',unit:'°F'}],['sp','RI',0,125,{ident:'Setpoint',unit:'°F'}],['oa','RI',0,210,{ident:'OutdoorTemp',unit:'°F'}],['st','BI',0,295,{ident:'FanStatus'}],['ts','TSCHI',0,360,{ident:'MinutesLeft',unit:'min'}],['m','CI',1,340,{p:{Value:1}}],['o','OPT',2,120,{p:{StopLoTemp:20,StopHiTemp:60,StartTimeLo:120,StartTimeHi:30,ETol:1}}],['x','XPB',3,190,{expr:'M>0'}],['c','BO',4,195,{ident:'FanCommand'}],['e','IO',4,260,{ident:'State'}]],['rt>o.RoT sp>o.SP oa>o.OuT st>o.OpI ts>o.TmL m>o.Mod o>x.M x>c o>e']);

 const EXHAUST=`'Runs the exhaust fan while the building is occupied,
'or when the room is too warm.
Numeric Input Occupied, RoomTemp, FanStatus
Numeric Output FanCommand
Numeric Public HighLimit
Numeric Public FanFailed

Line Stopped
  Turn off the FanCommand
  If Occupied is On or RoomTemp > HighLimit then Goto Starting

Line Starting
  Turn on the FanCommand
  If FanStatus is On then Goto Running
  If TS > 30 then Goto Failed

Line Running
  FanFailed = Off
  If FanStatus is Off then Goto Starting
  If Occupied is Off and RoomTemp < HighLimit - 2 then Goto Stopped

Line Failed
  Turn off the FanCommand
  FanFailed = On
  Wait 60
  Goto Stopped`;
 const SCRIPTS=[
  {name:'Exhaust Fan',about:'A state machine: one Line for each state, TS for the time in it.',text:EXHAUST,initial:{highlimit:80}},
  {name:'Lead Lag Pumps',about:'Two pumps that take turns every week.',text:`'Two pumps. The lead pump changes on Tuesday at 10:00 am.
Numeric Input SystemOn, StatusOne, StatusTwo
Numeric Output PumpOne, PumpTwo
Numeric Lead, Changed

If Lead = 0 then Lead = 1

If Weekday is Tuesday and Hour = 10 then
  If Changed is Off then
    Lead = 3 - Lead
    Changed = On
  Endif
Else
  Changed = Off
Endif

If SystemOn is Off then
  Turn off the PumpOne
  Turn off the PumpTwo
Else
  Select Case Lead
  Case 1
    Turn on the PumpOne
    PumpTwo = StatusOne is Off and TM > 1
  Case 2
    Turn on the PumpTwo
    PumpOne = StatusTwo is Off and TM > 1
  Endselect
Endif`},
  {name:'Night Setback',about:'Setpoints from the time of day and the outdoor temperature.',text:`'Occupied and night setpoints, with a wider band in mild weather.
Numeric Input OutdoorTemp
Numeric Output CoolingSetpoint, HeatingSetpoint
Numeric Offset

If OutdoorTemp is between 55 and 70 then
  Offset = 1
Else
  Offset = 0
Endif

If Weekday is Monday thru Friday and TimeOfDay is between 6:30am and 6:00pm then
  CoolingSetpoint = 74 + Offset
  HeatingSetpoint = 70 - Offset
Else
  CoolingSetpoint = 85
  HeatingSetpoint = 60
Endif`},
  {name:'Rolling Average',about:'The average of the last ten readings, kept in an array.',text:`'Reads a value every 10 seconds and averages the last ten.
Numeric Input Reading
Numeric Output AverageValue
Numeric Values[10]
Numeric Slot, Total, Count, n

Line Waiting
  If TS >= 10 then Goto Sample

Line Sample
  Slot = Slot mod 10 + 1
  Values[Slot] = Reading
  If Count < 10 then Count = Count + 1
  Total = 0
  For n = 1 to Count
    Total = Total + Values[n]
  Next
  AverageValue = Total / Count
  Goto Waiting`}];
 const FUNCS=[
  {name:'Enthalpy',about:'Enthalpy in Btu/lb from °F and % humidity, at sea level.',text:`'Enthalpy in Btu/lb. Arguments: temperature in F, humidity in %.
Arg 1 TempF
Arg 2 Humidity
Numeric Pressure, Ratio

Pressure = Humidity / 100 * 0.08865 * Exp(17.625 * (TempF - 32) / (TempF + 405.454))
Ratio = 0.622 * Pressure / (14.696 - Pressure)
Return 0.24 * TempF + Ratio * (1061 + 0.444 * TempF)`},
  {name:'Limit',about:'Keeps a value between a lowest and a highest value.',text:`'Keeps a value between two limits.
Arg 1 Value
Arg 2 Lowest
Arg 3 Highest

Return Minimum(Maximum(Value, Lowest), Highest)`},
  {name:'Scale',about:'Straight line from one range to another, such as an outdoor reset.',text:`'A straight line through two points, held at both ends.
Arg 1 Value
Arg 2 InLow
Arg 3 InHigh
Arg 4 OutLow
Arg 5 OutHigh

If Value <= InLow then Return OutLow
If Value >= InHigh then Return OutHigh
Return OutLow + (Value - InLow) * (OutHigh - OutLow) / (InHigh - InLow)`},
  {name:'PI Control',about:'One step of a PI loop. Call it in every scan with the output as an argument.',text:`'One step of a PI loop. The output is the last argument,
'so the function changes it in the program that calls it.
Arg 1 Measured
Arg 2 Setpoint
Arg 3 Gain
Arg 4 IntegralTime
Arg 5 LastError
Arg 6 Out
Numeric Error

Error = Setpoint - Measured
Out = Out + Gain * (Error - LastError)
If IntegralTime > 0 then Out = Out + Gain * Error * Scan / IntegralTime
Out = Minimum(Maximum(Out, 0), 100)
LastError = Error
Return Out`}];
 // Pieces of text for the Script Editor's Library.
 const LIBRARY=[
  ['Date-Time',[['Working hours',`If Weekday is Monday thru Friday and TimeOfDay is between 8:00am and 5:00pm then
  
Endif`],['Once a day',`If Hour = 2 and Done is Off then
  Done = On
Endif
If Hour <> 2 then Done = Off`],['Minutes between two dates','Difftime(Minute, StartTime, Date)']]],
  ['Environmental',FUNCS.filter(f=>f.name==='Enthalpy').map(f=>[f.name+' (function)',f.text,'function'])],
  ['Math',FUNCS.filter(f=>['Limit','Scale'].includes(f.name)).map(f=>[f.name+' (function)',f.text,'function'])],
  ['PID',FUNCS.filter(f=>f.name==='PI Control').map(f=>[f.name+' (function)',f.text,'function'])],
  ['Programs',SCRIPTS.map(s=>[s.name,s.text,'program'])],
  ['Statements',[['If … Endif',`If  then
  
Else
  
Endif`],['While … Endwhile',`While 
  
Endwhile`],['Repeat … Until',`Repeat
  
Until `],['For … Next',`For n = 1 to 10
  
Next`],['Select Case',`Select Case 
Case 1
  
Case Else
  
Endselect`],['State',`Line StateName
  If TS > 30 then Goto StateName`]]],
  ['Text',[['Number to text','Message = "Temperature: " + NumToStr(RoomTemp)']]]];
 const BLOCKS=[{name:'Air Handler Control',about:'Fan, heating, cooling, free cooling and a fan failure alarm.',make:ahu},{name:'Fan Control',about:'Schedule or hand switch, smoke shutdown, delays and run hours.',make:fan},{name:'VAV Box',about:'Two demand loops inside HFBs, then an airflow loop.',make:vav},{name:'Boiler Plant',about:'Outdoor reset, one PID loop and two boilers in stages.',make:boiler},{name:'Optimum Start',about:'The OPT block with a time schedule.',make:opt}];

 // The server you start with: one air handler with its points, values, schedule, alarms and programs, bound and running.
 // Points carry the names the programs use, so a binding template can match them.
 function fill(A){
  const box=A.add('folder','server','AHU 1'),point=(m,ch,type,name,v)=>A.add('point',m.id,name,{ch,type,...(v===undefined?{}:{v})});
  const ui=A.add('module','iobus','Input Module',{model:'UI-16'}),ao=A.add('module','iobus','Analog Output Module',{model:'AO-8'}),dgo=A.add('module','iobus','Digital Output Module',{model:'DO-FA-12'});
  const room=point(ui,'UI1','ti','RoomTemp',74.5),oat=point(ui,'UI2','ti','OutdoorTemp',62),ret=point(ui,'UI3','ti','ReturnTemp',75),hum=point(ui,'UI4','vi','OutdoorHumidity',50),fs=point(ui,'UI5','di','FanStatus',1),frz=point(ui,'UI6','di','FreezeStat',0),es=point(ui,'UI7','di','ExhaustStatus',1);
  A.get(hum.id).unit='%';A.get(hum.id).max=100;
  const cv=point(ao,'AO1','vo','CoolingValve'),hv=point(ao,'AO2','vo','HeatingValve'),dm=point(ao,'AO3','vo','OutdoorDamper'),fc=point(dgo,'DO1','do','FanCommand'),ec=point(dgo,'DO2','do','ExhaustCommand');
  for(const p of [cv,hv,dm])Object.assign(A.get(p.id),{unit:'%',max:100});
  const occ=A.add('schedule',box.id,'Occupied'),sp=A.add('value',box.id,'RoomSetpoint',{type:'analog',v:72,unit:'°F'}),rst=A.add('value',box.id,'AlarmReset',{type:'digital',v:0}),en=A.add('value',box.id,'OutdoorEnthalpy',{type:'analog',unit:'Btu/lb'});
  const prog=ahu(),id=n=>prog.blocks.find(b=>b.ident===n).id,c=A.add('fb',box.id,'AHU 1 Control',{prog,binds:{[id('Occupied')]:occ.id,[id('FreezeStat')]:frz.id,[id('FanStatus')]:fs.id,[id('AlarmReset')]:rst.id,[id('RoomTemp')]:room.id,[id('RoomSetpoint')]:sp.id,[id('OutdoorTemp')]:oat.id,[id('ReturnTemp')]:ret.id,[id('FanCommand')]:fc.id,[id('HeatingValve')]:hv.id,[id('CoolingValve')]:cv.id,[id('OutdoorDamper')]:dm.id}});
  const f=A.add('func',box.id,'Enthalpy',{text:FUNCS[0].text});
  A.add('script',box.id,'Exhaust Fan',{text:EXHAUST,initial:{highlimit:80},apply:true,binds:{occupied:occ.id,roomtemp:room.id,fanstatus:es.id,fancommand:ec.id}});
  A.add('script',box.id,'Outdoor Air',{text:`'Outdoor enthalpy, worked out by a Script function.
Numeric Input OutdoorTemp, OutdoorHumidity
Numeric Output OutdoorEnthalpy
Function Enthalpy

OutdoorEnthalpy = Enthalpy(OutdoorTemp, OutdoorHumidity)`,binds:{outdoortemp:oat.id,outdoorhumidity:hum.id,outdoorenthalpy:en.id,enthalpy:f.id}});
  A.add('alarm',box.id,'Fan Failure',{type:'cos',binds:{mon:c.id+'|'+id('FanAlarm')},when:1,priority:100,text:'The supply fan did not start.',reset:'The supply fan is back to normal.'});
  A.add('alarm',box.id,'Room Out of Range',{type:'range',binds:{mon:room.id},low:60,high:85,priority:200,text:'The room is too cold or too warm.',reset:'The room is back in range.'});
  A.add('template','templates','IO Points',{desc:'Used for binding IO points and values',types:'all',rules:[{sel:'{id}',cand:'{id}/RequestedValue'},{sel:'{id}',cand:'{id}/Value'},{sel:'{id}',cand:'{id}'}]});
  A.st.watch=[room.id,sp.id,cv.id,dm.id];A.st.events=[];
 }
 return {macros,fill,make,BLOCKS,SCRIPTS,FUNCS,LIBRARY};
})();
