// Runs the example programs of the PPCL simulator like an operator would. node test-ppcl-programs.mjs [-v]
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url)),src=['ppcl-lang','ppcl-engine','ppcl-programs'].map(f=>fs.readFileSync(path.join(dir,f+'.js'),'utf8')).join('\n');
const {L,E,P}=new Function(src+';return {L:PpclLang,E:PpclEngine,P:PpclPrograms};')();
let passed=0,failed=0;const say=(ok,text)=>{if(ok)passed++;else{failed++;console.log('FAIL '+text);}},loud=process.argv[2]==='-v';
const near=(a,b)=>v=>v>=a&&v<=b;
function run(id){
 const s=E.create(P.blank()),{dev,g}=P.load(s,id),pt=n=>{const f=s.find(dev,n);if(!f?.p)throw Error(id+' has no point '+n);return f.p;};
 const t={s,dev,g,pt,at:n=>Math.round(s.value(pt(n))*100)/100,slot:n=>s.slotOf(pt(n)),
  put(n,v){const p=pt(n);if(E.isInput(p))p.in=v;else s.command(p,v,16);return t;},cmd(n,v,slot){const e=s.command(pt(n),v,slot);if(e)throw Error(e);return t;},proof(n,v){pt(n).proof=v;return t;},clock(...a){s.project.clock=Date.UTC(...a);return t;},
  go(sec){for(let k=0;k<sec;k++)s.advance(1);if(loud)console.log(id,s.clock().toISOString().slice(11,19),dev.points.filter(p=>L.read(s.source(g),{}).lines.some(l=>(l.refs||[]).some(r=>r.v===p.name))).map(p=>p.name+'='+s.text(p)).join(' '));return t;},
  is(n,want,why){const v=t.at(n);say(typeof want==='function'?want(v):v===want,`${id}, ${why}: ${n} is ${v}${typeof want==='function'?'':', expected '+want}`);return t;},
  line(n,f,why){const x=[].concat(s.flags(g,n)).join('');say(f.test(x),`${id}, ${why}: line ${n} shows ${x}`);return t;}};
 return t;
}
// ---- First programs ----
{const t=run('blink');let on=0;for(let k=0;k<24;k++)on+=t.go(1).at('LITE');say(on>=11&&on<=13,'blink: on half of the time, '+on+' of 24');}
{const t=run('fan').go(5).is('SAF',0,'not occupied').put('OCC',1).go(2).is('SAF',1,'occupied').is('RAF',0,'too early').go(15).is('RAF',0,'about 14 s after the proof').go(10).is('RAF',1,'more than 20 s after the proof').proof('SAF','off').go(3).is('RAF',0,'the proof is lost').is('SAF',1,'the command stays').proof('SAF','auto').go(30).is('RAF',1,'and back').put('OCC',0).go(3).is('SAF',0,'off').go(5).is('RAF',0,'off');}
{const t=run('wait').go(3).put('OCC',1).go(25).is('SAF',1,'on').is('RAF',0,'25 s').go(8).is('RAF',1,'33 s').put('OCC',0).go(7).is('RAF',1,'7 s after').is('SAF',0,'off').go(5).is('RAF',0,'12 s after');
 // The order of the lines matters: with the command above the WAIT lines the change is never seen.
 const u=run('wait');u.s.save(u.dev,u.g,L.clean(u.s.source(u.g)).replace(/^130\t?.*\n/m,'').replace(/^110/m,'105\tIF(OCC .EQ. ON) THEN ON(SAF) ELSE OFF(SAF)\n110'));u.s.enable(u.g,true);u.go(3).put('OCC',1).go(45).is('SAF',1,'moved line').is('RAF',0,'WAIT below the command never sees the change');}
// ---- Air handler ----
{const t=run('reset').put('OAT',50).go(2).is('SATSP',65,'50 outside').put('OAT',80).go(2).is('SATSP',55,'80 outside').put('OAT',65).go(2).is('SATSP',60,'65 outside').put('SAT',62).go(5).is('CCV',near(50,70),'2 degrees too warm').go(60);const a=t.at('CCV');t.go(30);say(t.at('CCV')>a||a===100,'reset: the integral keeps opening the valve '+a+' to '+t.at('CCV'));
 t.put('SAT',60).go(3);const b=t.at('CCV');t.go(30).is('CCV',near(b-.5,b+.5),'at the setpoint the valve holds').line(120,/T/,'normal').put('LTD',1).go(1);t.s.clearTrace(t.g);t.go(3).is('CCV',0,'freeze').line(510,/T/,'the safety block runs').line(130,/^E$/,'the loop does not');}
{const t=run('seq').put('SAT',50).go(120).is('HWV',near(99,100),'cold').is('OAD',20,'cold').is('CCV',0,'cold').put('SAT',75).go(200).is('HWV',0,'warm').is('CCV',100,'warm').is('OAD',100,'warm').put('OAT',90).go(2).is('OAD',20,'hot outside').put('OCC',0).go(2).is('CCV',0,'off').is('OAD',0,'off');}
{const t=run('static').go(1).is('SPD',0,'no proof yet').go(22).is('RAMP',near(30,44),'2 % a second').is('SPD',near(30,44),'follows the ramp').go(60).is('RAMP',100,'done').is('SPD',near(80,100),'pressure is low').put('DSP',1.5).go(120).is('SPD',near(0,60),'too much pressure').put('OCC',0).go(8).is('RAMP',0,'off').is('SAF',0,'off');}
{const t=run('safety').go(5).is('SAF',1,'normal').put('SMK',1).go(2).is('SAF',0,'smoke').is('RAF',1,'smoke');say(t.slot('SAF')===10,'safety: @SMOKE is priority '+t.slot('SAF'));t.cmd('SAF',1,8).go(2).is('SAF',1,'the operator wins');t.s.release(t.pt('SAF'),8);t.go(1).is('SAF',0,'released').put('SMK',0).go(2).is('SAF',1,'smoke is gone');say(t.slot('SAF')===16,'safety: back at 16');t.put('LTD',1).go(2).is('SAF',0,'freeze').is('RAF',0,'freeze').is('HWV',100,'freeze');}
// ---- Time ----
{const t=run('schedule');t.go(3).is('OCC',1,'Monday 7:50');for(let k=0;k<10*60;k++)t.s.advance(60);t.is('OCC',0,'17:50');t.put('OVRD',1).go(3).put('OVRD',0).go(2).is('LEFT',near(119,120),'button').is('OCC',1,'button');t.go(180).is('LEFT',near(116,118),'counts minutes');for(let k=0;k<125;k++)t.go(60);t.is('LEFT',0,'two hours later').is('OCC',0,'two hours later');}
{const t=run('tod').go(30).is('OCC',0,'6:58').go(120).is('OCC',1,'7:00').is('ZNSP',72,'7:00');}
{const t=run('night').put('ZNT',62).go(3).is('SAF',0,'62, between').put('ZNT',59).go(3).is('SAF',1,'59').is('HWV',100,'59').put('ZNT',62).go(3).is('SAF',1,'62, still on').put('ZNT',65).go(3).is('SAF',0,'65').is('HWV',0,'65').put('OCC',1).go(3).is('SAF',1,'occupied');}
// ---- Plant ----
{const t=run('pumps').go(3).put('CALL',1).go(3).is('CWP1',1,'pump 1 leads').is('CWP2',0,'pump 2 waits').go(20).is('PFAIL',0,'proof is made').proof('CWP1','off').go(12).is('CWP2',0,'12 s without proof').go(8).is('CWP2',1,'the other pump').is('CWP1',0,'the failed pump').is('PFAIL',1,'failure').put('CALL',0).go(3).is('CWP2',0,'off').is('PFAIL',0,'off');
 const u=run('pumps').put('CALL',1);for(let k=0;k<30;k++)u.go(60);u.put('CALL',0).go(6).is('LEAD',2,'pump 1 has more hours').put('CALL',1).go(4).is('CWP2',1,'pump 2 leads');}
{const t=run('boiler').go(5).is('HWSP',near(146.6,146.7),'40 outside').is('HWP',1,'pump').is('BLR',0,'waits for flow').go(35).is('BLR',1,'30 s later').put('HWST',152).go(2).is('BLR',0,'hot enough').is('HWP',1,'the pump goes on').put('OAT',66).go(2).is('HWP',0,'warm outside').put('OAT',62).go(2).is('HWP',0,'62 is in the band').put('OAT',59).go(2).is('HWP',1,'59');}
{const t=run('demand');for(let k=0;k<15;k++)t.go(60);t.is('LD1',1,'350 kW').put('METER',450);let off=0;for(let k=0;k<30;k++){t.go(60);off=Math.max(off,3-t.at('LD1')-t.at('LD2')-t.at('LD3'));}say(off>=2,'demand: loads went off, '+off);say(['LD1','LD2','LD3'].some(n=>t.slot(n)===14)||off>0,'demand: priority 14');t.put('METER',200);for(let k=0;k<30;k++)t.go(60);t.is('LD1',1,'low demand').is('LD2',1,'low demand').is('LD3',1,'low demand');}
// ---- Statements at work ----
{const t=run('average').go(70).is('ZLOW',70,'70 72 77').is('ZHIGH',77,'70 72 77').is('ZAVG',73,'70 72 77').is('OATAV',65,'steady').put('OAT',77);const seen=[];for(let k=0;k<70;k++){const v=t.go(1).at('OATAV');if(v!==seen.at(-1)?.[1])seen.push([k,v]);}say(seen.map(x=>x[1]).join()==='65,67,69,71,73,75,77'||seen.map(x=>x[1]).join()==='67,69,71,73,75,77','average: steps '+JSON.stringify(seen));say(seen.slice(2).every((x,k)=>Math.abs(x[0]-seen[k+1][0]-10)<=1),'average: every 10 s');t.is('OATAV',77,'all samples');}
{const t=run('gosub').go(2).is('R1V',50,'2 degrees x 25').is('R2V',0,'74 is warmer than 73').put('R2T',72).go(2).is('R2V',50,'1 degree x 50').put('R1T',60).go(2).is('R1V',100,'limited');}
{const t=run('names').go(2).is('B1.AHU2.SF',1,'mode is on').is('B1.AHU2.SA.STP',58,'74: 62 - 2 x 2').put('B1.AHU2.RA.TMP',70).go(2).is('B1.AHU2.SA.STP',62,'cool return').put('B1.AHU2.RA.TMP',90).go(2).is('B1.AHU2.SA.STP',52,'the lower limit');}
{const t=run('power').go(3).is('EQ3',1,'running');t.s.power();t.go(3).is('EQ1',1,'first').is('EQ2',0,'waits').is('EQ3',0,'waits').go(20).is('EQ2',1,'20 s').is('EQ3',0,'20 s').go(20).is('EQ3',1,'40 s');}
{const t=run('alarms').go(5).put('FLT',1).go(55).is('SAF',1,'running');say(!t.s.rt(t.pt('FLTAL')).alarm,'alarms: not yet');t.go(10);say(t.s.rt(t.pt('FLTAL')).alarm&&t.s.alarms().some(a=>(a.p||a).name==='FLTAL'),'alarms: after a minute');t.put('OCC',0).go(8);say(!t.s.rt(t.pt('FLTAL')).alarm,'alarms: gone without the fan');}
// ---- Rooms ----
{const t=run('panel2room').go(3),rm=n=>t.s.device(n).points.find(p=>p.name==='DAY CLG STPT');say(t.s.value(rm('RM101'))===75&&t.s.value(rm('RM102'))===75,'panel2room: 90 gives 75');t.put('OAT',95).go(3);say(t.s.value(rm('RM102'))===76,'panel2room: 95 gives 76');t.g.priority=16;t.s.refresh();t.go(3).line(130,/F/,'priority 16 is too weak for a PTEC point');}
{const t=run('ptec').go(5).is('DMPR COMD',20,'comfortable').is('VLV 1 COMD',0,'comfortable').put('ROOM TEMP',77).go(60).is('DMPR COMD',near(60,100),'warm').put('ROOM TEMP',67).go(60).is('VLV 1 COMD',near(60,100),'cold').is('DMPR COMD',20,'cold').put('RM CO2',1200).go(6).is('DMPR COMD',100,'bad air').cmd('DAY.NGT',1,16).put('ROOM TEMP',59).go(6).is('FAN',1,'night, 59').put('ROOM TEMP',64).go(6).is('FAN',0,'night, 64');}
// ---- Every example ----
for(const e of P.EX){
 const s=E.create(P.blank()),{dev,g}=P.load(s,e.id),r=s.read(dev,e.code);say(!r.errors.length,e.id+' reads: '+r.errors.map(x=>x.n+' '+x.text).join(' | '));say(g.lines.length===e.code.split('\n').length&&g.lines.every(l=>l.on),e.id+' is loaded and enabled');for(let k=0;k<120;k++)s.advance(1);say(!s.rp(g).fail.size,e.id+' has no failed lines: '+[...s.rp(g).fail]);
 say(e.look.length>0&&[e.t,...e.look].every(t=>t.length<220&&!/—|\bjust\b|simply/i.test(t)),e.id+' text');say(e.code.split('\n').every(l=>l.length<=(e.dev?80:120)),e.id+' line length');say(P.GROUPS.includes(e.g),e.id+' group');
 // Loading it a second time gives the same program again, not a second one.
 const n=dev.programs.length,p=dev.points.length;P.load(s,e.id);say(dev.programs.length===n&&dev.points.length===p,e.id+' twice');
}
// An example nobody changed makes room for the next one. A changed one stays, and all of them can run together.
{const s=E.create(P.blank()),n=P.EX.filter(e=>!e.dev).length;for(const e of P.EX)P.load(s,e.id);say(s.panel().programs.length===0&&s.device('RM101').programs.length===1,'only the last example is there');const u=E.create(P.blank());for(const e of P.EX)delete P.load(u,e.id).g.sample;say(u.panel().programs.length===n,'changed programs stay: '+u.panel().programs.length+' of '+n);for(let k=0;k<60;k++)u.advance(1);say(u.panel().programs.every(g=>u.rp(g).trace.size>0),'and all of them run');}
console.log(`${passed} PPCL program checks passed${failed?', '+failed+' failed':''}`);process.exitCode=failed?1:0;
