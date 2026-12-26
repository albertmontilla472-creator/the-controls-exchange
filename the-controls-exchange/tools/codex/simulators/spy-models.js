// Controllers, terminals, sensor types and engineering units of the Spyder simulator.
// Terminal counts follow the model number: UI, DI, AO, DO. A trailing A in 36 or 22 means a built-in damper actuator on two of the digital outputs.
const SpyModels=(()=>{
 const m=(id,bus,family,ui,di,ao,doo,x={})=>({id,bus,family,ui,di,ao,do:doo,fb:200,nv:0,act:false,flow:/^PV/.test(id),relay:false,sbus:true,...x});
 const models=[
  m('PUB6438S','bacnet','Spyder BACnet',6,4,3,8),m('PVB6438NS','bacnet','Spyder BACnet',6,4,3,8),m('PVB6436AS','bacnet','Spyder BACnet',6,4,3,6,{act:true}),
  m('PUB6438SR','bacnet','Spyder BACnet Relay',6,4,3,8,{relay:true}),
  m('PUB4024S','bacnet','Spyder BACnet Micro',4,0,2,4),m('PVB4024NS','bacnet','Spyder BACnet Micro',4,0,2,4),m('PVB4022AS','bacnet','Spyder BACnet Micro',4,0,2,2,{act:true}),m('PUB1012S','bacnet','Spyder BACnet Micro',1,0,1,2),m('PVB0000AS','bacnet','Spyder BACnet Micro',0,0,0,0,{act:true}),
  m('PUL6438S','lon','Spyder II',6,4,3,8),m('PVL6438NS','lon','Spyder II',6,4,3,8),m('PVL6436AS','lon','Spyder II',6,4,3,6,{act:true}),
  m('PUL6438','lon','Spyder I',6,4,3,8,{fb:100,sbus:false,old:true}),m('PVL6438N','lon','Spyder I',6,4,3,8,{fb:100,sbus:false,old:true}),m('PVL6436A','lon','Spyder I',6,4,3,6,{act:true,fb:100,sbus:false,old:true}),
  m('PUL6438SR','lon','Spyder Lon Relay',6,4,3,8,{relay:true,fb:300,nv:175}),
  m('PUL4024S','lon','Spyder Lon Micro',4,0,2,4,{nv:220}),m('PVL4024NS','lon','Spyder Lon Micro',4,0,2,4,{nv:220}),m('PVL4022AS','lon','Spyder Lon Micro',4,0,2,2,{nv:220,act:true}),m('PUL1012S','lon','Spyder Lon Micro',1,0,1,2,{nv:220}),m('PVL0000AS','lon','Spyder Lon Micro',0,0,0,0,{nv:220,act:true})
 ];
 const of=id=>models.find(x=>x.id===id)||models[0];
 for(const x of models){
  const list=[x.ui&&x.ui+' Universal Input'+(x.ui>1?'s':''),x.di&&x.di+' Binary Inputs',x.ao&&x.ao+' Modulating Output'+(x.ao>1?'s':''),x.do&&x.do+' Binary '+(x.relay?'Outputs (4 relays, 4 triacs)':'Triac Outputs'),x.act&&'an integrated actuator',x.flow&&'an airflow sensor',x.fb+' Function Blocks'].filter(Boolean);
  x.about=(x.flow?'Programmable VAV Control. ':'Programmable Unitary Control. ')+'Supports '+list.join(', ')+'.';
 }
 // Every terminal of a model, in the order of the Terminal Assignment View.
 const range=(k,n)=>Array.from({length:n},(_,i)=>k+(i+1));
 const pins=id=>{const x=of(id);return {ui:range('UI',x.ui),di:range('DI',x.di),ao:range('AO',x.ao),do:range('DO',x.do),act:x.act?['DO7','DO8']:[]};};

 // Sensor types of a Modulating Input. ohm or volt says what the sensor puts on the terminal; f are the values at Input Low and Input High.
 const T='Temperature';
 const sensors=[
  ['Custom Resistive',{cat:null,sig:'ohms',in:[0,10000],out:[0,100],edit:true}],['Custom Voltage',{cat:null,sig:'volts',in:[0,10],out:[0,100],edit:true}],['Custom Sensor',{cat:null,sig:'ohms',table:true}],
  ['Pulse_Meter',{cat:'Unit-less',sig:'pulses/hr',count:true,pin:'UI1',in:[0,54000],out:[0,54000]}],['Counter',{cat:'Unit-less',sig:'pulses/s',count:true,pin:'UI1',in:[0,15],out:[0,15]}],
  ['20 Kntc',{cat:T,sig:'ohms',in:[70200,1114],out:[0,100],unit:'°C'}],['20 Kntc TR20 Series',{cat:T,sig:'ohms',in:[70200,1114],out:[0,100],unit:'°C'}],['Pt1000',{cat:T,sig:'ohms',in:[1000,1385],out:[0,100],unit:'°C'}],
  ['C7400A',{cat:'Enthalpy',sig:'volts',in:[1,5],out:[0,50],unit:'btu/lb'}],['C7632A',{cat:'Concentration',sig:'volts',in:[0,10],out:[0,2000],unit:'ppm'}],['C7632B',{cat:'Concentration',sig:'volts',in:[0,10],out:[0,2000],unit:'ppm'}],['C7600B',{cat:'Percentage',sig:'volts',in:[2,10],out:[0,100],unit:'%'}],['H7655A',{cat:'Percentage',sig:'volts',in:[0,10],out:[0,100],unit:'%'}],
  ['FixedSylkInput',{cat:null,sig:'sylk'}],['On_Board_Pressure',{cat:'Pressure',sig:'pressure',flow:true,in:[0,2],out:[0,2],unit:'in/wc'}]
 ].map(([label,o])=>({label,...o}));
 // Point categories with their units: [name in the list, symbol, decimals].
 const units=[
  ['Unit-less',[['unitless-float','',2],['ubyte','ub',0],['false-true','',0,[[0,'false'],[1,'true']]],['Occupancy','',0,[[0,'Occupied'],[1,'Unoccupied'],[2,'Bypass'],[3,'Standby'],[255,'Null']]],['HVAC mode','',0,[[0,'Auto'],[1,'Heat'],[2,'Cool'],[3,'Off'],[4,'Emergency Heat'],[255,'Null']]],['Custom','',0,[]]]],
  ['Temperature',[['fahrenheit','°F',1],['celsius','°C',1],['kelvin','K',1]]],['Differential Temperature',[['fahrenheit degrees','Δ°F',1],['celsius degrees','Δ°C',1]]],
  ['Percentage',[['percent','%',1]]],['Pressure',[['inches of water','in/wc',3],['pascal','Pa',0],['kilopascal','kPa',2],['pounds per square inch','psi',1]]],
  ['Volumetric Flow',[['cubic feet per minute','cfm',0],['liters per second','L/s',1],['cubic meters per hour','m³/h',0]]],['Velocity',[['feet per minute','fpm',0],['meters per second','m/s',2]]],
  ['Time',[['second','s',0],['minute','min',0],['hour','hr',1]]],['Enthalpy',[['btu per pound','btu/lb',1],['kilojoule per kilogram','kJ/kg',1]]],['Concentration',[['parts per million','ppm',0]]],
  ['Electric Potential',[['volt','V',2],['millivolt','mV',0]]],['Electric Current',[['milliampere','mA',1],['ampere','A',2]]],['Resistance',[['ohm','Ω',0]]],['Area',[['square foot','ft²',2],['square meter','m²',3]]],['Power',[['kilowatt','kW',1],['watt','W',0]]],['Frequency',[['hertz','Hz',1]]]
 ];
 const unit=(cat,u)=>{const c=units[cat]||units[0];return c[1][u]||c[1][0];};
 const catOf=name=>Math.max(0,units.findIndex(u=>u[0]===name));
 return {models,of,pins,sensors,units,unit,catOf};
})();
