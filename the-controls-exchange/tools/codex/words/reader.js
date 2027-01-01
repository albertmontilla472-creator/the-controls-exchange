// Reads the name of a point: it cuts the name into its pieces, says what each piece usually means, and finds the place in a 3D picture.
const Reader=(()=>{
 // role: e equipment, m place or medium, d device, q quantity, k kind of point, x a word that only helps
 const D={},add=(role,list)=>{for(const [keys,name,id]of list)for(const key of keys.split(' '))D[key]={name,role,id:id||keys.split(' ')[0]};};
 add('e',[['AHU','air handler'],['RTU','rooftop unit'],['MAU','makeup air unit','AHU'],['DOAS','outdoor air unit','AHU'],['ERU ERV HRV','energy recovery unit'],['VAV TU VVT','VAV box'],['FPB FPTU PIU','fan powered box','VAV'],['CAV','constant volume box','VAV'],['FCU FC','fan coil unit'],['UH','unit heater'],['CUH','cabinet unit heater'],['UV','unit ventilator'],['WSHP ASHP HP HEATPUMP','heat pump','HP'],['CRAC CRAH','computer room unit'],['CH CHLR CHILLER','chiller'],['CT CTWR TOWER','cooling tower'],['BLR BOILER B','boiler'],['HX HEX','heat exchanger'],['JACE','JACE'],['FH','fume hood'],['ACU AC','air conditioner'],['ACC','air cooled condenser'],['ACCH','air cooled chiller','CH'],['UNIT','unit']]);
 add('m',[['OA OSA','outside air'],['MA','mixed air'],['RA','return air'],['SA','supply air'],['DA','discharge air','SA'],['EA','exhaust air'],['RLF RELIEF','relief'],['PA','primary air'],['ZN ZONE','zone'],['SPC SPACE','space','ZN'],['RM ROOM','room','ZN'],['DUCT','duct'],['BLDG BLD BUILDING','building'],['FLR FL FLOOR','floor'],['STAIR STAIRWELL','stairwell'],['CHW','chilled water'],['HW HHW','hot water','HW'],['DHW','domestic hot water'],['CW CDW CNDW','condenser water','CW'],['STM STEAM','steam'],['GAS','gas'],['PRI','primary'],['SEC','secondary'],['LVG LEAVING','leaving'],['ENT ENTERING','entering'],['EVAP','evaporator'],['COND CDSR','condenser'],['CHWS','chilled water supply'],['CHWR','chilled water return'],['HWS HHWS','hot water supply','HWS'],['HWR HHWR','hot water return','HWR'],['CWS CDWS','condenser water supply','CWS'],['CWR CDWR','condenser water return','CWR'],['SUPPLY SUP SPLY','supply'],['RETURN RTN RET','return'],['OUTSIDE OUTDOOR OUTSIDEAIR OUTDOORAIR','outside','OA'],['MIXED','mixed','MA'],['EXHAUST EXH','exhaust','EA'],['DISCHARGE DISCH DIS','discharge','SA'],['AIR','air'],['WATER WTR','water'],['CHILLED','chilled','CHW'],['HOT','hot','HW'],['MER','mechanical room'],['REF REFR REFRIGERANT','refrigerant'],['PAN','drain pan'],['WIN WINDOW','window']]);
 add('d',[['SF SAF','supply fan','SF'],['RF RAF','return fan','RF'],['EF','exhaust fan'],['FAN FN','fan'],['DMPR DPR DMP DAMPER DAMP','damper'],['OAD','outside air damper'],['RAD','return air damper'],['MAD','mixed air damper'],['EAD','exhaust air damper'],['VLV VALVE V','valve'],['CHWV','chilled water valve'],['HWV','hot water valve'],['RHV','reheat valve'],['PUMP PMP','pump'],['CHWP','chilled water pump'],['HWP HHWP','hot water pump','HWP'],['CWP CDWP','condenser water pump','CWP'],['COIL','coil'],['CC','cooling coil'],['HC','heating coil'],['PHC','preheat coil'],['RHC','reheat coil'],['FLTR FILTER FILT','filter'],['VFD VSD DRV DRIVE','drive'],['CLG COOL COOLING CL','cooling'],['HTG HEAT HEATING HT','heating'],['RHT REHEAT','reheat'],['PHT PREHT PREHEAT','preheat'],['ECON ECONOMIZER','economizer'],['BYP BYPASS','bypass'],['RECIRC RECIRCULATION','recirculation'],['RCD','recirculation damper','RECIRC'],['HGRH','hot gas reheat','RHT'],['ISO','isolation'],['COMP CMPR','compressor'],['HUMIDIFIER HMDFR','humidifier'],['FRZ FZ FREEZE FREEZESTAT LLT LTC','freezestat'],['SMK SMOKE SD','smoke detector'],['WHL WHEEL','wheel'],['LITE LTG LGT LIGHT LIGHTS','lights'],['BOX','box'],['STG STAGE','stage'],['TSTAT TSTT THERMOSTAT','thermostat'],['MTR METER','meter'],['ESTOP ESD EPO','emergency stop']]);
 add('q',[['T TMP TEMP TEMPERATURE','temperature'],['OAT','outside air temperature'],['MAT','mixed air temperature'],['RAT','return air temperature'],['SAT','supply air temperature'],['DAT','discharge air temperature','SAT'],['ZNT RMT','zone temperature','ZNT'],['LAT','leaving air temperature'],['LWT','leaving water temperature'],['SWT','supply water temperature'],['RWT','return water temperature'],['ACH','air changes per hour'],['EWT','entering water temperature'],['CHWST','chilled water supply temperature'],['CHWRT','chilled water return temperature'],['HWST','hot water supply temperature'],['HWRT','hot water return temperature'],['CWST','condenser water supply temperature'],['CWRT','condenser water return temperature'],['HUM HUMIDITY','humidity'],['OAH','outside air humidity'],['RAH','return air humidity'],['ZNH','zone humidity'],['RH','relative humidity'],['PR PRS PRES PRESS PRESSURE','pressure','P'],['DP','differential pressure'],['DSP DUCTSTATIC','duct static pressure','DSP'],['BSP','building static pressure'],['STATIC STC','static pressure'],['F FLW FLOW','flow'],['CFM AIRFLOW','airflow','F'],['GPM','water flow'],['CO2','carbon dioxide'],['CO','carbon monoxide'],['VIB VIBRATION','vibration'],['VEL VELOCITY','velocity'],['KW','power'],['KWH','energy'],['HZ','frequency'],['SPD SPEED','speed'],['POS POSN POSITION','position'],['LVL LEVEL','level'],['AMP AMPS CUR','current'],['ENTH ENTHALPY','enthalpy'],['DEW DEWPT','dew point'],['WB','wet bulb'],['TON TONS','tons of cooling'],['PCT','percent'],['DT','temperature difference'],['HRS HOURS RUNTIME','hours run']]);
 add('k',[['SP SPT STPT SETPT SETPOINT SETP STP','setpoint'],['CMD COMMAND','command'],['O OUT OUTPUT','output'],['STS STATUS ST','status'],['SS','start and stop'],['EN ENA ENB ENABLE','enable'],['ALM ALARM AL','alarm'],['FAULT','fault'],['FB FBK FDBK FEEDBACK','feedback'],['PRF PROOF','proof'],['RUN','running'],['TRIP','trip'],['SW SWITCH','switch'],['REQ','request'],['OVR OVRD OVERRIDE','override'],['RST RESET','reset'],['SCH SCHED SCHEDULE','schedule'],['MODE','mode'],['ADJ OFFSET','adjustment'],['AI','analog input'],['AO','analog output'],['BI DI','binary input'],['BO DO','binary output'],['AV','analog value'],['BV','binary value'],['MSV','multi-state value'],['LOOP PID','loop']]);
 add('x',[['OCC OCCUPIED','occupied'],['UNOCC UOCC UNOCCUPIED','unoccupied'],['EFF EFFECTIVE','effective'],['ACT ACTUAL','actual'],['MIN MINIMUM','minimum'],['MAX MAXIMUM','maximum'],['LO LOW','low'],['HI HIGH','high'],['LMT LIM LIMIT','limit'],['AVG AVERAGE','average'],['LEAD','lead'],['LAG','lag'],['STBY STANDBY','standby'],['AUTO','automatic'],['HAND','by hand'],['OF','of'],['TOTAL TOT','total']]);
 // letters that mean something only in their place
 for(const key of ['S','R','C','P','H','D','A','FLT','STAT','DPT','DPS','DB'])D[key]=D[key]||{name:'',role:'?',id:key};
 // cut a run of capitals into known pieces: as few as possible, single letters only when nothing else fits
 const cut=text=>{
  if(D[text])return [text];const best=[[0,[]]];
  for(let i=1;i<=text.length;i++){let win=null;for(let j=Math.max(0,i-11);j<i;j++){const word=text.slice(j,i);if(!best[j]||!D[word]||word==='CO'||word==='A')continue;const cost=best[j][0]+1+(word.length===1?1.1:word.length===2?.15:0)+(D[word].role==='e'&&j?1.5:0);if(!win||cost<win[0]-1e-9||Math.abs(cost-win[0])<1e-9&&word.length>win[1].at(-1).length)win=[cost,[...best[j][1],word]];}best[i]=win;}
  const end=best[text.length];return end&&end[1].length<=5&&end[1].filter(w=>w.length===1).length<=(end[1].length>1&&end[1].at(-1).length===1?1:0)?end[1]:null;
 };
 const split=name=>{
  const out=[];for(const part of name.replace(/%[0-9a-f]{2}|\$[0-9a-f]{2}/gi,' ').replace(/([a-z])(co2)/gi,'$1 $2').split(/[^A-Za-z0-9]+/)
   .filter(Boolean)){let glued=false;
   for(const piece of part.match(/CO2|co2|Co2|k[Ww][Hh]?(?![a-z])|[0-9]+|[A-Z]+(?=[A-Z][a-z])|[A-Z]?[a-z]+|[A-Z]+/g)||[]){
    // the letter of 2A and 2B belongs to the number, when nothing stands between them
    const before=out.at(-1);if(/^[A-H]$/.test(piece)&&glued&&before?.key==='#'&&D[out.at(-2)?.key]?.role==='e'){before.letter=piece;before.text+=piece;continue;}glued=true;
    if(/^[0-9]/.test(piece)){out.push({text:piece,key:'#'});continue;}
    const up=piece.toUpperCase(),keys=cut(up);if(!keys){out.push({text:piece,key:''});continue;}let at=0;for(const key of keys){out.push({text:piece.slice(at,at+key.length),key});at+=key.length;}
   }}
  return out;
 };
 const WATER=['CHW','HW','CW','DHW','STM','water'],is=(p,...ids)=>!!p&&ids.includes(p.id);
 function read(name){
  const raw=split(String(name).slice(0,80)),list=raw.map(p=>{const d=D[p.key];return p.key==='#'?{...p,role:'#',name:'number '+p.text.replace(/^0+(?=.)/,''),id:'#'}:d?{...p,...d}:{...p,role:'',name:'',id:''};});
  const words=list.filter(p=>p.role!=='#');
  list.forEach((p,i)=>{
   const back=list.slice(0,i).reverse().find(x=>x.role!=='#'),next=list[i+1],after=list.slice(i+1).find(x=>x.role!=='#'),last=!after,first=words[0]===p,set=(name,role,id)=>Object.assign(p,{name,role,id});
   const medium=back&&back.role==='m',device=back&&back.role==='d',water=back&&(is(back,...WATER)||/water$/.test(back.name));
   switch(p.key){
    case 'A':if(last&&back&&p.text==='A')Object.assign(p,{name:'alarm',role:'k',id:'ALM',also:'the letter of the unit'});else set('','','');break;
    case 'S':if(medium&&(water||is(back,'PRI','SEC'))&&!last)set('supply','m','supply');else if(medium&&water)set('supply','m','supply');else set('status','k','STS');break;
    case 'R':if(medium)set('return','m','return');else set('',"",'');break;
    case 'C':set('command','k','CMD');break;
    case 'P':if(first||next?.role==='#'&&water||after&&after.role==='k'&&water&&!is(after,'SP'))set('pump','d','PUMP');else set('pressure','q','P');break;
    case 'H':if(medium||is(back,'T'))set(is(back,'T')?'high':'humidity',is(back,'T')?'x':'q','HUM');else set('high','x','HI');break;
    case 'D':if(first&&!last)set('duct','m','DUCT');else set('damper','d','DMPR');break;
    case 'FLT':if(last&&back)set('fault','k','FAULT');else set('filter','d','FLTR');break;
    case 'STAT':if(is(back,'DUCT','BLDG')||is(back,'SA'))set('static pressure','q','STATIC');else if(is(back,'ZN'))set('thermostat','d','TSTAT');else if(is(back,'HI','LO'))set('limit','k','LIMIT');else set('status','k','STS');break;
    case 'DPT':if(is(back,'OA','RA','ZN'))set('dew point temperature','q','DEW');else set('differential pressure','q','DP');break;
    case 'DPS':set('differential pressure switch','q','DP');break;
    case 'DB':if(is(back,'OA','RA'))set('dry bulb','q','T');else set('deadband','q','DBAND');break;
    case 'SP':if(after&&(is(after,'SP')||p!==words.at(-1)&&is(after,'CTRL')))set('static pressure','q','STATIC');else if(last&&(is(back,'DUCT','BLDG','SA')))Object.assign(p,{name:'static pressure',role:'q',id:'STATIC',also:'setpoint'});break;
    case 'RH':if(after&&is(after,'VLV','CMD','O','COIL','POS','EN')||is(back,'VAV'))set('reheat','d','RHT');break;
    case 'HP':if(!first)set('heat pump','e','HP');break;
    case 'CT':if(!first&&last)set('current transformer','d','AMP');break;
    case 'B':if(!(next?.role==='#'))set('','','');else if(first&&list.slice(i+2).some(x=>x.role==='e'))set('building','m','BLDG');break;
    case 'F':if(is(back,'CT')&&after&&(after.role==='k'||['S','C'].includes(after.key)||is(after,'SPD','VFD','HZ','DRV')))set('fan','d','FAN');break;
    case 'RUN':if(is(next,'HRS')||/^time$/i.test(next?.text||''))Object.assign(next,{name:'hours',role:'q',id:'HRS'});break;
    case 'SAF':if(is(words[0],'VAV'))set('supply airflow','q','F');break;
    case 'T':break;
    case 'V':if(!back)set('','','');break;
    case 'AC':case 'AL':case 'ST':case 'CL':case 'HT':break;
    case 'COND':if(is(after,'P','LVL')&&!words.some(w=>is(w,'CH')))set('condensate','m','COND');break;
    case 'FL':break;
   }
   if(p.role==='?')set('','','');
  });
  return finish(list);
 }
 const capital=text=>text?text[0].toUpperCase()+text.slice(1):'';
 function finish(list){
  const known=list.filter(p=>p.name),unknown=list.filter(p=>!p.name&&p.role!=='#'),has=(...ids)=>list.some(p=>ids.includes(p.id));
  // the machine and its number come first, then the rest in the order of the name
  const head=[],rest=[];for(let i=0;i<list.length;i++){const p=list[i],n=list[i+1];if(p.role==='e'||is(p,'FLR','ZN','BLDG')&&n?.role==='#'&&!rest.length){let text=p.name;let gap=' ';while(list[i+1]?.role==='#'){text+=gap+list[++i].text.replace(/^0+(?=.)/,'');gap='-';}head.push(text);}else if(!p.name&&p.role!=='#'&&p.text.length>2&&!rest.length&&list.some(x=>x.name&&x.role!=='#'))head.push(p.text);else if(p.role==='#'){if(rest.length)rest.push(p.text.replace(/^0+(?=.)/,''));}else if(p.name)rest.push(p.name);}
  const where=capital(head.join(', ')),what=rest.join(' ').replace(/air air/g,'air').replace(/\b(\w+) \1\b/g,'$1'),sentence=where&&what?where+': '+what:where||capital(what);
  const tail=[...known].reverse().find(p=>p.role==='k'||p.role==='q'),device=known.some(p=>p.role==='d');let kind='';
  if(has('ALM','FAULT','TRIP'))kind='An alarm. It turns on when something is wrong.';
  else if(has('LIMIT'))kind='A limit switch. It opens or closes when the value goes too far.';
  else if(has('MIN','MAX')&&has('F','POS','SPD')&&!has('STS','FB'))kind='A setpoint, usually. It is the smallest or the largest value that the program may ask for.';
  else if(has('SP'))kind='A setpoint. The program tries to hold this value.';
  else if(has('HRS'))kind='A counted value. It tells how long the machine has run.';
  else if(has('SW'))kind='A switch. It is open or closed, so it is normally a binary input.';
  else if(has('OVR')&&!has('CMD'))kind='An override. On a room sensor it is the button that starts the system after hours. On an output it tells that a person has taken over.';
  else if(has('CMD','SS','EN','BO'))kind='A command. It is what the program wants, so compare it with the status.';
  else if(has('O','AO'))kind='An output. The controller sends this signal to the device.';
  else if(has('STS','PRF','RUN','BI'))kind='A status. It is what really happens, so compare it with the command.';
  else if(has('FB'))kind='A feedback. It tells where the device really stands.';
  else if(tail?.role==='q'&&has('HI','LO'))kind='Usually an alarm or a limit for this value. The points list of the job tells you which one.';
  else if(tail?.role==='q')kind=has('POS','SPD')?'A command or a feedback. The points list of the job tells you which one.':has('KW','KWH','HRS')?'A counted or measured value.':'A measured value, normally an analog input.';
  else if(has('SCH','OCC','MODE'))kind='A value that tells how the building runs right now.';
  else if(device)kind='The name says which device it is, but not what the point does with it.';
  return {pieces:list.map(p=>({text:p.text,role:p.role,id:p.id,name:p.name||(p.role==='#'?'number':''),also:p.also||'',known:!!p.name})),sentence,kind,unknown:unknown.length,spot:known.length?spot(has,known.some(p=>p.role==='e'&&p.id!=='VAV'||p.id==='EF')):null,known:known.length};
 }
 // the same for a rooftop unit, which has its own picture
 function roof(has){
  const part=has('ZN','ZNT','ZNH','TSTAT','OVR')?'stat':has('SMK')?'smoke':has('FLTR')?'filter':has('COMP')?'comp':has('COND','CND')?'cond':has('GAS')?'gas':has('OAT','OAH')||has('OA')&&has('T','H')?'oat':has('OAD','ECON','MAD')||has('OA')&&has('DMPR','POS','CMD','F','O')?'outside':has('RAD')||has('RA')&&has('DMPR')?'back':has('EAD','EA','RLF')?'relief':has('MAT','MA')?'mixed':has('RAT','RAH','RA')?'back':has('SF','FAN')?(has('SPD','VFD','DRV','HZ')?'drive':'fan'):has('SAT','SA')?'supply':has('CLG','CC')?(has('T')?'coil':'comp'):has('HTG','HC','PHT')?'burner':has('VFD','DRV')?'drive':has('ALM','FAULT')?'board':'panels';
  return ['rtu',part];
 }
 // and for a fan coil unit
 function coil(has){
  const cold=has('CHWV','CHW','CLG','CC'),hot=has('HWV','HW','HTG','HC','RHV','RHC'),part=has('ZN','ZNT','ZNH','TSTAT','OVR')?'stat':has('OCC')?'occ':has('WIN')?'window':has('PAN','DRAIN','COND','CNDS','LVL')?'float':has('FLTR')?'filter':has('SAT','SA')?'dat':has('RAT','RA')?'grille':has('SF','FAN','SPD')?'fan':cold?(has('VLV','CHWV','CMD','O','POS')?'cvalve':'cool'):hot?(has('VLV','HWV','RHV','CMD','O','POS')?'hvalve':'heat'):has('T')?'stat':'controller';
  return ['fcu',part];
 }
 // and for a ventilator with an energy wheel
 function vent(has){
  const part=has('FRZ')||has('LMT')&&has('LO')?'lowlimit':has('PAN','DRAIN','LVL')?'pan':has('BSP','BLDG')?'buildingpressure':has('BYP')?'bypass':has('RECIRC')?'recirc':has('RHT')?'reheatvalve':has('GAS')?'gasvalve':has('HTG','HC')?'burner':has('CC','CLG')&&has('LAT','T')?'coiltemp':has('COMP','CLG')?'compressor':has('CC')?'coil':has('COND','CND')?'condenser':has('ZN','ZNT','ZNH','TSTAT')?'returnduct':has('FLTR')?(has('RA')?'returnfilter':'filterpressure'):has('WHL')?(has('DP','P')?'wheelpressure':has('LAT','T')?'supplysensor':has('SPD','CMD','O','POS','VFD','HZ')?'drive':has('ALM','STS','FAULT','RUN')?'turnsensor':'wheel'):has('OAT','OAH')||has('OA')&&has('T','H')?'outside':has('OAD')||has('OA')&&has('DMPR','POS','CMD','O')?'oadamper':has('EF')||has('EA')&&has('FAN')?'exhaustfan':has('SF')||has('SA')&&has('FAN')?'supplyfan':has('EAD')||has('EA')&&has('DMPR','F')?'exhaustduct':has('EA')?'exhaustsensor':has('RAT','RAH','RA')?'returnduct':has('F')||has('SA')&&has('CO2')?'supplyduct':has('SAT','SA')?'discharge':has('LAT')?'supplysensor':has('SPD','VFD')?'drive':'controller';
  return ['erv',part];
 }
 // the scene and the part that belong to the point
 function spot(has,other){
  if(has('RTU'))return roof(has);
  if(has('FCU'))return coil(has);if(has('ERU'))return vent(has);
  const box=has('VAV'),valve=has('VLV','CMD','O','POS');
  if(has('TOWER','CT'))return has('T','LWT','CWS')?['plant','basin']:has('FAN','SPD','DRV','VFD','STS','CMD','EF')?['plant','fan']:['plant','tower'];
  if(has('SUPPLY','RETURN','OA','MA','SA','EA')&&has('AIR','FAN')){const plain=has;has=(...ids)=>plain(...ids)||ids.includes('SA')&&plain('SUPPLY')||ids.includes('RA')&&plain('RETURN')&&!plain('FAN')||ids.includes('SF')&&plain('SUPPLY')&&plain('FAN');}
  if(has('PUMP'))return has('CHW')?['plant','pump']:has('CW')?['plant','cpump']:['hot','pump'];
  if(has('CWP'))return ['plant','cpump'];if(has('CHWP'))return ['plant','pump'];if(has('HWP'))return ['hot','pump'];
  if(has('CH'))return has('CWS','CWR','CW','COND','CWST','CWRT')?['plant','condenser']:has('AMP','KW','COMP')?['plant','compressor']:has('ALM','EN','STS','CMD')?['plant','panel']:['plant','evaporator'];
  if(has('BLR'))return has('ISO')?['hot','isolation']:has('HWST','HWS')?['hot','supply']:has('HWRT','HWR')?['hot','back']:has('GAS')?['hot','gas']:has('EN','ALM','STS','CMD','FAULT','SP')?['hot','panel']:['hot','burner'];
  if(box){if(has('FAN','SF'))return ['vav','box'];if(has('SAT','SA'))return has('F')?['vav','flow']:['vav','dat'];if(has('DMPR','OAD'))return ['vav','damper'];if(has('F'))return ['vav','flow'];if(has('RHT','RHV','HTG','HWV','HW','HC','RHC','VLV'))return ['vav',has('VLV','RHV','HWV','O','CMD','POS')?'valve':'coil'];if(has('ZN','ZNT','ZNH','T','TSTAT','CO2','SP','HUM'))return ['vav','stat'];if(has('OCC'))return ['vav','occ'];return ['vav',has('OVR')?'stat':'box'];}
  if(!other&&has('ZN')&&has('DMPR'))return ['vav','damper'];if(!other&&has('ZN')&&has('HWV'))return ['hot','valve'];
  if(has('ZN','ZNT','ZNH','TSTAT'))return ['vav','stat'];
  if(has('CHWST','CHWS','CHWRT','CHWR','CHWV','CHW')&&!has('AHU','VAV'))return has('BYP')?['plant','bypass']:has('CHWV','VLV')?['plant','valve']:has('DP','P')?['plant','pressure']:has('F','GPM')?['plant','meter']:has('CHWST','CHWS')?['plant','supply']:['plant','evaporator'];
  if(has('CWST','CWS','CWRT','CWR','CW'))return ['plant','condenser'];
  if(has('HWST','HWS'))return ['hot','supply'];if(has('HWRT','HWR'))return ['hot','back'];if(has('HW')&&has('BYP')&&!has('AHU','VAV'))return ['hot','bypass'];if(has('HW')&&!has('AHU','VLV'))return has('DP','P')?['hot','pressure']:has('F','GPM')?['hot','meter']:['hot','supply'];
  if(has('ESTOP','CO'))return ['hot','safety'];if(has('REF'))return ['plant','program'];
  if(has('FRZ'))return ['ahu','low'];if(has('FLTR'))return ['ahu','filter'];
  if(has('DSP')||has('SA','DUCT')&&has('STATIC','P')||has('AHU')&&has('STATIC'))return ['ahu','pressure'];
  if(has('SF')||has('FAN')&&has('SA','SUPPLY','AHU'))return has('SPD','VFD','DRV','HZ')?['ahu','drive']:['ahu','fan'];
  if(has('OAT','OAH'))return ['ahu','oat'];if(has('OAD','MAD'))return ['ahu','outside'];
  if(has('OA'))return has('DMPR','F','POS','CMD','O')?['ahu','outside']:['ahu','oat'];
  if(has('MAT','MA'))return has('DMPR')?['ahu','outside']:['ahu','mixed'];
  if(has('RAT','RAH'))return ['ahu','rat'];if(has('RAD'))return ['ahu','back'];if(has('RA'))return has('DMPR')?['ahu','back']:['ahu','rat'];
  if(has('EAD','EA','RLF'))return ['ahu','relief'];if(has('ECON'))return ['ahu','outside'];
  if(has('SAT','SA'))return ['ahu','supply'];
  if(has('SMK'))return ['ahu','smoke'];if(has('CHWV','HWV')||has('CLG','HTG','CHW','HW','PHT')&&has('VLV'))return ['ahu','valves'];
  if(has('CLG','CC','CHWV','CHW'))return ['ahu','cool'];if(has('HTG','HC','HWV','HW','PHT','PHC'))return ['ahu','heat'];
  if(has('RHT','RHV','RHC'))return ['vav','coil'];if(!other&&has('DMPR'))return ['vav','damper'];if(!other&&has('F'))return ['vav','flow'];if(!other&&has('OCC'))return ['vav','occ'];
  if(has('VFD','DRV'))return ['ahu','drive'];if(has('AHU')&&!has('VLV','GAS','STM','RF','EF'))return ['ahu','program'];
  return null;
 }
 return {read,split,D};
})();
