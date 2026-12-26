// Runs the sample systems of the CCT simulator like an operator would, with every choice of the System Selection wizard. node test-cct-programs.mjs [-v]
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url)),src=['cct-lib','cct-stage','cct-expr','cct-engine','cct-fsm','cct-build','cct-modules','cct-systems'].map(f=>fs.readFileSync(path.join(dir,f+'.js'),'utf8')).join('\n');
const {CCT,CCTEngine:G,CCTSystems:Y}=new Function(src+';return {CCT,CCTEngine,CCTSystems};')();
let passed=0,failed=0;const say=(ok,text)=>{if(ok)passed++;else{failed++;console.log('FAIL '+text);}},loud=process.argv[2]==='-v';
// A running system. go(seconds, plant): the plant may change inputs every second. at('HTG-O') reads a value, with states by name.
function run(kind,extra={},drop=[]){
 const sel=Y.defaults(kind);for(const k in extra)sel[k]=extra[k];for(const k of drop)delete sel[k];const sys=Y.build(kind,'Test',sel),sim=G.start(sys),by=n=>{const b=sys.blocks.find(b=>b.name===n);if(!b)throw Error('No '+n+' in '+kind);return b;};
 const at=(n,port)=>{const b=by(n),q=port?G.portOf(b,port,'out'):G.outsOf(b).find(o=>o.name===G.mainOf(b).name)||G.insOf(b)[0],s=sim.val(b.id,q.name);return q.t==='e'?CCT.sets[q.set][1][s.v]:typeof s.v==='number'?Math.round(s.v*100)/100:s.v;};
 const t={sys,sim,by,at,ok:n=>sim.val(by(n).id,'Present Value').ok,set(n,v,ok=true){const b=by(n);sim.set(b.id,typeof v==='string'?CCT.sets[b.s][1].indexOf(v):v,ok);if(typeof v==='string'&&!CCT.sets[b.s][1].includes(v))throw Error(n+' has no '+v);return t;},go(sec,plant){for(let k=0;k<sec;k++){plant?.(t);sim.step();}if(loud)console.log(kind,sim.t,sys.blocks.filter(b=>['gen','out'].includes(b.cat)).map(b=>b.name+'='+at(b.name)).join(' | '));return t;}};return t;
}
const is=(t,n,want,why)=>{const got=t.at(n);say(typeof want==='function'?want(got):got===want,`${why}: ${n} is ${got}${typeof want==='function'?'':', expected '+want}`);};
// ---- Fan coil ----
{const t=run('fc').go(5),Z='Occupied Zone Sequencing (FC/AHU) v51';is(t,Z,'Satisfied','72 in the zone');is(t,'SF-C','On','occupied');is(t,'CLG-O',0,'satisfied');is(t,'HTG-O',0,'satisfied');
 t.set('ZN-T',78).go(600);is(t,Z,'Cooling','78');is(t,'CLG-O',v=>v>20&&v<70,'10 minutes of cooling');is(t,'HTG-O',0,'cooling');
 t.set('ZN-T',66).go(3000);is(t,Z,'Heating','66');is(t,'HTG-O',v=>v>20,'heating');is(t,'CLG-O',0,'heating');
 t.set('HTG-EN',false).go(5);is(t,'HTG-O',0,'heating is not enabled');t.set('HTG-EN',true).set('ZN-T',72,false).go(5);is(t,Z,'Temperature Unreliable','the zone sensor failed');is(t,'HTG-O',0,'no sensor');is(t,'CLG-O',0,'no sensor');
 t.set('ZN-T',72).set('OCC-SCHEDULE','Unoccupied').go(400);is(t,'SF-C','Off','unoccupied at 72');t.set('ZN-T',55).go(10);is(t,'SF-C','On','night setback at 55');is(t,'HTG-O',100,'night setback');t.set('ZN-T',72).go(400);is(t,'SF-C','Off','warm again');
 t.set('SYSTEM-MODE','Water Flush').set('OCC-SCHEDULE','Occupied').go(3);is(t,'HTG-O',100,'water flush opens the valves');is(t,'CLG-O',100,'water flush opens the valves');t.set('SYSTEM-MODE','Auto').go(3);is(t,'HTG-O',0,'flushed');
 t.set('OCC-SCHEDULE','Occupied').set('UNITEN-MODE','Shutdown').set('ZN-T',55).go(200);is(t,'SF-C','Off','shutdown');is(t,'HTG-O',0,'shutdown');}
{const t=run('fc',{cycle:true}).go(300);is(t,'SF-C','Off','the fan cycles and nothing needs it');t.set('ZN-T',80).go(300);is(t,'SF-C','On','the fan follows cooling');}
// ---- VAV box. The damper of this box passes 1200 cfm when it is open. ----
const flow=t=>t.set('DA-VP',(12*t.at('DPR-O')/988.2)**2),cfm=t=>t.at('Supply Flow Calculation');
{const t=run('vav',{nocal:true}).go(900,flow),Z='Occupied Zone Sequencing (VAV) v51';is(t,Z,'Satisfied','72 in the zone');say(Math.abs(cfm(t)-200)<25,'minimum flow 200 cfm: '+cfm(t));is(t,'HTG-O',0,'satisfied');
 t.set('ZN-T',78).go(3600,flow);is(t,Z,'Prmy Clg','78');say(cfm(t)>900,'maximum flow in a warm zone: '+cfm(t));is(t,'HTG-O',0,'cooling');
 t.set('ZN-T',66).go(5400,flow);is(t,Z,'Box Heating','66');say(cfm(t)<450,'back to the heating flow: '+cfm(t));is(t,'HTG-O',v=>v>30,'reheat');
 t.sim.test[t.by('HTG-O').id]={'Present Value':25};t.go(2,flow);is(t,'HTG-O',25,'a Test command');is(t,'HTG-%',25,'the readback follows');delete t.sim.test[t.by('HTG-O').id];t.go(600,flow);is(t,'HTG-O',v=>v>0&&v!==25,'released, the loop starts again');
 t.set('UNITEN-MODE','Shutdown').go(200,flow);is(t,'DPR-O',0,'shutdown closes the damper');is(t,'HTG-O',0,'shutdown');}
{const t=run('vav').go(65);is(t,'Autocalibration Sequence v50','Waiting to Calibrate','after a start');is(t,'DPR-O',0,'the damper closes to calibrate');t.go(180);is(t,'Autocalibration Sequence v50','Normal','calibrated');}
{const a=run('vav',{sup:true,nocal:true}).set('ZN-T',60).go(4000,flow);is(a,'HTG-O',100,'box coil first');const b=run('vav',{sup:true,nocal:true,supfirst:true},['boxfirst']).set('ZN-T',60).go(400,flow);say(b.at('SUPHTG-O')>=b.at('HTG-O'),'supplemental coil first: '+b.at('SUPHTG-O')+' and '+b.at('HTG-O'));}
{const t=run('vav',{co2:true,nocal:true}).set('ZN-Q',1100).go(1500,flow);say(cfm(t)>700,'CO2 opens the box: '+cfm(t));}
// ---- Air handler ----
const duct=t=>{t.dp=(t.dp||0)+(1.6*t.at('SF-O')/100-(t.dp||0))*.1;t.set('SF-S',t.at('SF-C')).set('DA-P',t.dp);};
{const t=run('ahu');say(t.by('SF-S').k==='e','the fan status is an enum');const S='Start Stop Sequencing',Q='Mixed Air Single Duct Sequencing';t.go(2,duct);is(t,'SF-C','On','occupied');is(t,'SF-O',0,'the fan starts at the bottom');t.go(400,duct);is(t,S,'On','started');say(Math.abs(t.at('DA-P')-1)<.15,'duct pressure at its setpoint: '+t.at('DA-P'));
 t.set('OA-T',60).set('DA-T',66).go(1500,duct);is(t,Q,v=>/Econ/.test(v),'free cooling at 60 outside');is(t,'MAD-O',v=>v>30,'the outdoor air dampers open');
 t.set('OA-T',95).set('DA-T',70).go(1500,duct);is(t,Q,v=>/Cooling|Mech/.test(v)&&!/Idle/.test(v),'95 outside');is(t,'CLG-O',v=>v>20,'mechanical cooling');is(t,'MAD-O',v=>v<=20,'only the minimum outdoor air');is(t,'PH-O',0,'cooling');
 t.set('OA-T',10).set('MA-T',45).set('DA-T',45).go(1500,duct);is(t,Q,'Preheat','cold discharge air');is(t,'PH-O',v=>v>20,'preheat');is(t,'CLG-O',0,'preheat');
 t.set('OCC-SCHEDULE','Unoccupied').go(400,duct);is(t,'SF-C','Off','unoccupied');for(const n of ['MAD-O','CLG-O','PH-O','SF-O'])is(t,n,0,'unoccupied');
 t.set('OCC-SCHEDULE','Occupied').set('DA-T',55).set('MA-T',55).go(400,duct);is(t,'SF-C','On','occupied again');t.go(60,()=>t.set('SF-S','Off'));is(t,'Loss of Airflow Sequencing',v=>/Fault/.test(v),'the fan status drops');is(t,'CLG-O',0,'no airflow');}
{const t=run('ahu',{rf:true}).go(400,duct);is(t,'RF-C','On','with a return fan');}
// ---- Every choice of the wizard: builds, joins the right ports, runs. ----
for(const kind of ['fc','vav','ahu']){
 const k=Y.kindOf(kind),ids=[];Y.walk([...k.mech,...k.logic],n=>{if(n.id&&n.kind!=='x')ids.push(n);});
 for(const n of ids){const sel=Y.defaults(kind);if(n.kind==='r')for(const m of ids)if(m.pick===n.pick)delete sel[m.id];for(const q of n.need||[])sel[q]=true;sel[n.id]=!(n.kind==='c'&&n.on);if(!sel[n.id])delete sel[n.id];
  try{const sys=Y.build(kind,'x',sel),by=new Map(sys.blocks.map(b=>[b.id,b])),names=sys.blocks.map(b=>b.name);say(new Set(names).size===names.length,`${kind} with ${n.id}: names twice`);
   for(const w of sys.wires)say(G.portOf(by.get(w.f[0]),w.f[1],'out')&&G.portOf(by.get(w.t[0]),w.t[1],'in'),`${kind} with ${n.id}: ${w.f} to ${w.t}`);const into=sys.wires.map(w=>w.t.join('|'));say(new Set(into).size===into.length,`${kind} with ${n.id}: two lines into one input`);
   for(const c of sys.cols)say(sys.tables.some(tb=>tb.cells[c.m]),`${kind} with ${n.id}: nobody commands ${by.get(c.m).name}`);const s=G.start(sys);for(let i=0;i<90&&!s.over;i++)s.step();say(!s.over,`${kind} with ${n.id}: an endless loop`);
   say(sys.blocks.every(b=>G.outsOf(b).every(p=>{const v=s.val(b.id,p.name)?.v;return typeof v!=='number'||Number.isFinite(v);})),`${kind} with ${n.id}: a value is not a number`);say(JSON.stringify(JSON.parse(JSON.stringify(sys)))===JSON.stringify(sys),`${kind} with ${n.id}: does not survive saving`);
  }catch(e){say(false,`${kind} with ${n.id}: ${e.message}`);}}}
// ---- Order: a Last Value runs last and starts the system again in the same second. One that never rests is an endless loop. ----
{const c=(id,v)=>({id,t:'constf',name:id,v:{'Present Value':v}}),sum={id:'add',t:'add',name:'Sum'},last={id:'lv',t:'lastf',name:'Last'},wire=(a,z,p)=>({id:a+z+p,f:[a,'Present Value'],t:[z,p]});
 const s=G.start({blocks:[c('five',5),sum,last],wires:[wire('five','add','I1'),wire('lv','add','I2'),wire('add','lv','Input')],tables:[],cols:[]});say(s.over&&s.passes===25,'a counter through a Last Value never rests: '+s.passes+' passes');
 const q=G.start({blocks:[c('five',5),last],wires:[wire('five','lv','Input')],tables:[],cols:[]});say(!q.over&&q.passes===2&&q.val('lv').v===5,'a Last Value has the new value after the second pass: '+q.passes);}
console.log(`${passed} CCT system checks passed${failed?', '+failed+' failed':''}`);process.exitCode=failed?1:0;
