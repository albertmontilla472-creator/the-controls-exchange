// The IRM controller models in the order of the tool's Device Model Name list, their terminals, and the Onboard IO presets.
// Terminal counts come from Honeywell's public data sheets: MERLIN NX (EN1Z-1035GE51), compact VAV (31-00362), IP and MS/TP VAV, unitary (31-00608, 31-00613).
const IrmModels=(()=>{
 const run=(name,n)=>Array.from({length:n},(_,k)=>name+'-'+(k+1));
 // A program saves a pin as its place in this list, so new pins only go at the end.
 const PINS={UioTerminal:run('UIO',16),UiTerminal:run('UI',10),BiTerminal:run('UI',10),AoTerminal:run('AO',6),BoTerminal:[...run('RO',4),...run('SSR',8),...run('TO',4),...run('DO',3)]};
 const pinName=(type,v)=>v?PINS[type][v-1]||'':'';
 // UIO universal, UI input, AO analog output, RO relay, SSR solid state relay, TO triac, DO relay of the compact VAV, AC built-in damper actuator.
 const SMALL={UI:4,AO:4,RO:4,TO:2},LARGE={UI:10,AO:6,RO:4,TO:4},KIND={
  rs3:{pins:SMALL,memory:344,folders:32,unsure:true},rs:{pins:SMALL,memory:344,folders:32},rl:{pins:LARGE,memory:344,folders:32},
  cvav:{pins:{UI:4,AO:2,DO:3,AC:2},flow:true,memory:344,folders:32},va00:{pins:{AC:2},flow:true,memory:2048,folders:100},va75:{pins:{UIO:7,SSR:5,AC:2},flow:true,memory:2048,folders:100},
  rs0844:{pins:{UIO:8,RO:4,SSR:4},memory:2048,folders:100},rl1644:{pins:{UIO:16,RO:4,SSR:4},memory:2048,folders:100},rl1684:{pins:{UIO:16,RO:4,SSR:8},memory:2048,folders:100},none:{pins:{},memory:2048,folders:100}};
 const NAMES='RS3N RS4N RS5N RL4N RL5N RL6N RL8N VA423B24N VA75I24NM VA00IB24NM VA75IB24NM VA75IBWA24NM VA75IBWB24NM VA75T24NM VA75TB24NM VA00TB24NM VA75M24NM VA75MB24NM VA00MB24NM RS0844MS24NM RS0844MSB24NM RL1644MS24NM RL1644MSB24NM RS0844MS230NM RS0844MSB230NM RL1644MS230NM RL1644MSB230NM RL1684MS24NM RL1684MSB24NM RS0844ES24NM RS0844ESB24NM RL1644ES24NM RL1684ES24NM RL1644ESB24NM RL1644TS24NM RL1644TSB24NM RS0844TS230NM RS0844TSB230NM RL1644WAS24NM RL1644WBS24NM RL1644ES230NM RL1644ESB230NM RL1644TS230NM RL1644TSB230NM RL1644WAS230NM RL1644WBS230NM RS0844TS24NM RS0844TSB24NM RS0844WAS24NM RS0844WBS24NM RS0844WAS230NM RS0844WBS230NM RS0844ES230NM RS0844ESB230NM RL1684TS24NM RL1684TSB24NM Unknown'.split(' ');
 const kindOf=id=>KIND[id==='RS3N'?'rs3':/^RS\dN$/.test(id)?'rs':/^RL\dN$/.test(id)?'rl':/^VA423/.test(id)?'cvav':/^VA00/.test(id)?'va00':/^VA75/.test(id)?'va75':(id.match(/^R[LS]\d{4}/)?.[0]||'none').toLowerCase()];
 const has=(pins,pin)=>{const m=/^([A-Z]+)-?(\d+)$/.exec(pin);return !!m&&+m[2]>=1&&+m[2]<=(pins[m[1]]||0);};
 const about=pins=>['UIO','UI','AO','DO','RO','SSR','TO'].filter(t=>pins[t]).map(t=>pins[t]+' '+t).join(', ')||'';
 const list=NAMES.map(id=>{const k=kindOf(id);return {id,label:id,pins:k.pins,flow:!!k.flow,memory:k.memory,folders:k.folders,unsure:!!k.unsure,has:pin=>has(k.pins,pin),about:(about(k.pins)||(k.pins.AC?'No terminals':''))+(k.pins.AC?', built-in actuator':'')+(k.flow?' and airflow sensor':'')};});
 const DEFAULT='RL1644MS24NM',of=id=>list.find(m=>m.id===id)||list.find(m=>m.id===DEFAULT);

 // ---- PhysicalPoints > Onboard IO Package ----
 const presets=[['IRM FCU Models','RS3','RS3N'],['IRM FCU Models','RS4','RS4N'],['IRM FCU Models','RS5','RS5N'],['IRM FCU Models','RLx','RL4N'],['Compact VAV Model','VA423B24N','VA423B24N'],['IP MSTP VAV Models','VA00xx24NM','VA00IB24NM'],['IP MSTP VAV Models','VA75xx24NM','VA75I24NM'],
  ['IP MSTP Unitary 24V Models','RS0844xx24NM','RS0844MS24NM'],['IP MSTP Unitary 24V Models','RL1644xx24NM','RL1644MS24NM'],['IP MSTP Unitary 24V Models','RL1684xx24NM','RL1684MS24NM'],['IP MSTP Unitary 230V Models','RS0844xx230NM','RS0844MS230NM'],['IP MSTP Unitary 230V Models','RL1644xx230NM','RL1644MS230NM']]
  .map(([group,id,model])=>{const match=new RegExp('^'+id.replace('RLx','RL\\dN').replace('xx','[A-Z]+').replace(/^(RS\d)$/,'$1N')+'$');return {id,label:'Onboard IO '+id,group,model,fits:m=>match.test(m)};});
 const presetFor=model=>presets.find(p=>p.fits(model))||null;
 const TERMINAL={UIO:['UioTerminal',13],UI:['UiTerminal',8],AO:['AoTerminal',10],RO:['BoTerminal',10],SSR:['BoTerminal',10],TO:['BoTerminal',10],DO:['BoTerminal',10]};
 // The terminals of one model in the columns the tool uses: service pin, switched outputs, then inputs and the rest.
 function layout(model){
  const {pins,flow}=of(model),out=[{type:'ServicePinTerminal',name:'Service Pin',x:2,y:2}],columns=[['DO','RO','SSR','TO'],['UIO','UI'],['AO']];let x=22;
  for(const kinds of columns){let y=2;for(const kind of kinds)for(let n=1;n<=(pins[kind]||0);n++){const [type,step]=TERMINAL[kind];out.push({type,name:kind+'_'+n,pin:kind+'-'+n,x,y});y+=step;}if(y>2)x+=20;}
  if(flow)out.push({type:'FlowSensor',name:'Flow Sensor',x,y:2});if(pins.AC)out.push({type:'ActuatorPositionFeedback',name:'Actuator Position',x,y:12});
  return out;
 }
 // Put a preset on On board IO. "missing" keeps the terminals that are there and adds the rest below them.
 function fill(lib,program,model,mode='replace'){
  const G=15,old=program.blocks.filter(b=>b.sheet==='io');
  if(mode==='replace')SimEngine.removeBlocks(program,old.map(b=>b.id));
  const now=program.blocks.filter(b=>b.sheet==='io'),used=new Set(now.map(b=>PINS[b.type]?pinName(b.type,b.params.pin||0):b.type)),fresh=layout(model).filter(t=>!used.has(t.pin||t.type));
  const top=now.length?Math.max(...now.map(b=>b.y))/G+14-Math.min(...fresh.map(t=>t.y)):0;
  return fresh.map(t=>SimEngine.addBlock(lib,program,t.type,'io',t.x*G,(t.y+top)*G,t.name,t.pin?{pin:PINS[t.type].indexOf(t.pin)+1}:{}));
 }
 // A new Device Model Name keeps every terminal it can: the same pin, a free pin of the same type, then BI to UI to UIO and BO to UIO. The rest is left unassigned.
 function migrate(program,loose=false){
  const m=of(program.model),used=new Set(),wait=[],moved=[],lost=[];
  for(const b of program.blocks){if(!PINS[b.type])continue;const pin=pinName(b.type,b.params.pin||0);if(pin&&m.has(pin)&&!used.has(pin))used.add(pin);else if(pin||loose)wait.push(b);}
  const NEXT={BiTerminal:['BiTerminal','UiTerminal','UioTerminal'],UiTerminal:['UiTerminal','UioTerminal'],BoTerminal:['BoTerminal','UioTerminal'],UioTerminal:['UioTerminal'],AoTerminal:['AoTerminal']};
  for(const b of wait){
   const same=pinName(b.type,b.params.pin||0),find=type=>PINS[type].find(p=>p===same&&m.has(p)&&!used.has(p))||PINS[type].find(p=>m.has(p)&&!used.has(p)),type=NEXT[b.type].find(find);
   if(!type){if(b.params.pin)delete b.params.pin;lost.push(b.name);continue;}
   const pin=find(type);used.add(pin);if(type!==b.type)convert(b,type);b.params.pin=PINS[type].indexOf(pin)+1;moved.push(b.name+' to '+pin);
  }
  return {moved,lost};
 }
 function convert(b,type){
  const k=b.params.characteristic??-1;delete b.vis;
  if(type==='UiTerminal')b.params={characteristic:{0:100,1:101,2:103,3:102,4:100,5:101}[k]??-1};
  else if(b.type==='BoTerminal')b.params={typePar:1,charPar:1};
  else{const ui=b.type==='UiTerminal';b.params=k<0?{}:ui&&k<100?{typePar:2,charPar:k}:{typePar:0,charPar:ui?{100:0,101:1,102:3,103:2}[k]??1:k};}
  b.type=type;
 }
 // Edition 6.84 took over the defaults and the fresh rows of the newer guide. What an older program left at a default is written out, so it runs as before.
 const nan=ids=>Object.fromEntries(ids.map(id=>[id+'Par',null])),nine=k=>[1,2,3,4,5,6,7,8,9].map(n=>k+n),temps=['occCool','occHeat','stbyCool','stbyHeat','unoccCool','unoccHeat'];
 const WAS={Compare:nan(['inB']),PidA:{bandPar:2.7},EnumSchedule:{wdOn:700,wdOff:1800},RefIn:{device:0,object:2,poll:1},RefOut:{device:0,object:2,interval:5},DateAndTimeOperation:{operation:2},BitAnd:nan(['mask']),BitOr:nan(['mask']),FlowVelocity:nan(['pressure','area','k']),
  Encode:nan([...nine('in'),...nine('to')]),GeneralSetpointCalculator:nan(['resetInput','reset0','reset100','resetAmount','occ','stby','unocc']),TemperatureSetpointCalculator:nan(['heatRate','coolRate',...temps]),Floating:{powerUp:0,auto:0,repeat:0}};
 const SHOWN={BinaryToNumeric:['valueFalse','valueTrue','valueNull'],Aggregation:['inA','inH'],Exponential:['exponent'],BitAnd:['mask'],BitOr:['mask'],GreaterThanEqual:['inB'],LessThanEqual:['inB'],PidA:['band','ti','td','deadband','dbDelay'],ValidSelectMultiPrio:['default1','default2']};
 const HIDDEN={Encode:[...nine('in'),...nine('to')],BiTerminal:['char','reset'],SavePermanent:['saved'],RefIn:['units']};
 const before684=b=>{if(!b||typeof b!=='object'||!(WAS[b.type]||SHOWN[b.type]||HIDDEN[b.type]))return b;const rows={};for(const id of SHOWN[b.type]||[])rows[id]=1;for(const id of HIDDEN[b.type]||[])rows[id]=0;return {...b,params:{...WAS[b.type],...b.params},...(Object.keys(rows).length?{vis:{...rows,...b.vis}}:{})};};
 // Programs saved before the real model names used three layouts with other pins.
 function oldFile(raw){
  if(raw.rules!==2)raw={...raw,blocks:raw.blocks.map(before684)};
  const to={uio:'VA75I24NM',compact:'VA423B24N',unitary:DEFAULT}[raw.model];if(!to)return raw;
  const shift={uio:4,compact:16}[raw.model]||0;return {...raw,model:to,blocks:raw.blocks.map(b=>b?.type==='BoTerminal'&&b.params?.pin>=1&&b.params.pin<=4&&shift?{...b,params:{...b.params,pin:b.params.pin+shift}}:b)};
 }
 return {PINS,pinName,list,of,DEFAULT,presets,presetFor,layout,fill,migrate,oldFile};
})();
