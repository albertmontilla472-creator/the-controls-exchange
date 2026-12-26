// Runs the built-in programs in the practice zone and checks that they control the room.
import fs from 'node:fs';
const here=new URL('.',import.meta.url);
const source=['engine.js','irm-blocks.js','irm-blocks-more.js','irm-zone.js','irm-programs.js'].map(f=>fs.readFileSync(new URL(f,here),'utf8')).join('\n');
const {SimEngine,IRM,VavZone,IrmPrograms}=new Function(source+';return {SimEngine,IRM,VavZone,IrmPrograms}')();
let bad=0;const say=(ok,text)=>{console.log((ok?'ok   ':'FAIL ')+text);if(!ok)bad++;};
const start=(program,set)=>{const z=new VavZone.Zone(IRM.curves,set),c=new SimEngine.Controller(IRM,z);z.model=program.model;c.load(program);return {z,c,run:min=>{for(let k=0;k<min*120;k++)c.step();}};};
for(const make of [()=>IrmPrograms.empty(),()=>IrmPrograms.empty('compact'),()=>IrmPrograms.empty('unitary'),IrmPrograms.exercise.make,...IrmPrograms.examples.map(e=>e.make)]){
 const p=make(),again=SimEngine.sanitize(IRM,JSON.parse(JSON.stringify(p))),d=SimEngine.differences(again,p);
 say(d.changed.size===0&&d.removed===0&&again.links.length===p.links.length,`${p.title}: saves and opens unchanged (${p.blocks.length} blocks, ${p.links.length} links)`);
 say([...IRM.faults(p)].length===0,`${p.title}: no faults ${[...IRM.faults(p).values()]}`);
}
let s=start(IrmPrograms.examples[0].make());s.run(90);say(Math.abs(s.z.room-72)<0.5,`Cooling example holds 72 F: ${s.z.room.toFixed(2)} at ${s.z.cfm.toFixed(0)} CFM, damper ${s.z.pos.toFixed(0)} %`);
s.z.set.load=10000;let worst=0;for(let k=0;k<60;k++){s.run(1);worst=Math.max(worst,Math.abs(s.z.room-72));}say(Math.abs(s.z.room-72)<0.5,`and recovers from 10,000 BTU/h: ${s.z.room.toFixed(2)}, worst ${worst.toFixed(2)} F away`);
s=start(IrmPrograms.examples[1].make());const id=n=>s.c.program.blocks.find(b=>b.name===n).id,out=(n,o='out')=>s.c.output(id(n),o);
s.run(1);console.log('     setpoints',out('EffCoolSp'),out('EffHeatSp'),'occupancy',out('Occupancy','eff'));
s.run(90);say(Math.abs(s.z.room-74)<0.7,`VAV example cools to 74 F: ${s.z.room.toFixed(2)}, flow ${s.z.cfm.toFixed(0)} of ${out('AirflowLoop','eff').toFixed(0)} CFM`);
s.z.set.static=1.8;s.run(5);say(Math.abs(s.z.cfm-out('AirflowLoop','eff'))<45,`airflow holds when duct pressure jumps: ${s.z.cfm.toFixed(0)} of ${out('AirflowLoop','eff').toFixed(0)} CFM`);
s.z.set.load=-5000;s.run(180);say(Math.abs(s.z.room-70)<0.8,`and heats to 70 F in winter: ${s.z.room.toFixed(2)}, valve ${s.z.valve.toFixed(0)} %, discharge ${s.z.duct.toFixed(0)} F, ${s.z.cfm.toFixed(0)} CFM`);
s.z.set.occupied=false;s.run(20);say(out('Occupancy','eff')===3,'empty room goes to standby after 15 minutes: '+out('EffHeatSp')+' / '+out('EffCoolSp'));
s.z.set.sensor='open';s.run(1);say(out('RoomTemp')===Infinity,'an open sensor reads +inf');say(out('CoolingPid')===0,'and the Pid stops at 0');
process.exitCode=bad?1:0;
