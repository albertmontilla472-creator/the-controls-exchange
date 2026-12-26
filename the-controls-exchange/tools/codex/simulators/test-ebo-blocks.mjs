// Tests of the EBO simulator's engine: every block against its published behavior, programs, bindings, templates, alarms and macros.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
const FILES=['ebo-expr.js','ebo-blocks.js','ebo-program.js','ebo-script.js','ebo-station.js','ebo-binding.js','irm-route.js','ebo-draw.js','ebo-programs.js','ebo-examples.js'];
const {EboDraw:D,EboExpr:X,EboBlocks:B,EboProgram:P,EboStation:St,EboBinding:Bi,EboPrograms:G,EboExamples:E}=new Function(FILES.map(read).join('\n')+';return {EboDraw,EboExpr,EboBlocks,EboProgram,EboStation,EboBinding,EboPrograms,EboExamples}')();
const {T}=B;let n=0;const near=(a,b,d=0.01,m='')=>{n++;assert.ok(Math.abs(a-b)<=d,`${m} ${a} is not ${b}`);},eq=(a,b,m)=>{n++;assert.deepEqual(a,b,m);},ok=(v,m)=>{n++;assert.ok(v,m);};
// Runs one block over rows of inputs. TSg loops back unless given.
function drive(type,rows,p={},o={}){const d=T[type],s={},par={...Object.fromEntries(d.params.map(q=>[q.id,q.def])),...p},out=[];let last=o.start??0;rows.forEach((i,k)=>{const x={i:{...(d.inputs.some(q=>q.back)?{TSg:last}:{}),...i},p:par,s,dt:o.dt||1,now:(o.now||0)+k*(o.dt||1)*1000,first:!k,cycle:k+1,type:o.type||'R',ext:i.ext};last=d.run(x);if(d.unit)s.v=i.in;out.push(last);});return out;}
const ins=(k,...v)=>v.map(a=>({[k]:a}));

// ---- Examples in the Help: every simple block has one, and it runs
const pages=[...B.simple,...B.exprs,...B.ops];
for(const d of pages){const u=E.use(d.type);ok(u,d.type+' has no diagram');ok(u.prog.blocks.some(b=>b.type===d.type));eq(P.compile(u.prog).errors,[],d.type+' diagram');}
for(const d of pages){const e=E.run(d.type);ok(e&&e.rows.length,d.type+' has no example');for(const r of e.rows)ok(Number.isFinite(r.at(-1)),d.type+' example');ok(E.EX[d.type].times||e.rows.every(r=>r.length===E.EX[d.type].in.length+1),d.type+' columns');}
const ex=t=>E.run(t).rows.map(r=>Math.round(r.at(-1)*100)/100);
eq(ex('HYST'),[0,0,1,1,0]);eq(ex('SR'),[0,1,1,0,0]);eq(ex('TRIG'),[0,1,0,0,1]);eq(ex('CURVE'),[180,180,150,120,120]);eq(ex('DELAY'),[0,0,0,0,1,1,1,0]);eq(ex('PI'),[0,3,0,7]);eq(ex('SHR'),[55.2,55.2,55.2,58]);eq(ex('ACCUM'),[2,4,7,0,3]);eq(ex('INTEG'),[10,20,20,0]);eq(ex('RT'),[60,120,120,0]);eq(ex('DELR'),[0,70.5,71]);eq(ex('SEQ'),[0,1,3,7,15,1]);eq(ex('WDAY'),[1,7]);eq(ex('OPT'),[0,2,2,1,0]);eq(ex('PIDA'),[2,4,0,0,100,0]);eq(ex('PIDP').map(v=>v),[2,4,9,14]);eq(ex('PO'),[0,1,0,1,0]);eq(ex('PIDI'),[0.1,0.1,-0.45,1,-1]);

// ---- PIDA: du = G[e(t) − e(t−h) + h/Ti·e(t) − Td/h·(y(t) − 2y(t−h) + y(t−2h))], added to TSg
{const G0=4,Ti=200,Td=50,h=10,y=[70,70.5,71.2,71.4,71.9],sp=74,out=drive('PIDA',y.map(MV=>({MV,SP:sp,Mod:1,G:G0,Ti,Td,DZ:0})),{ControlInt:h},{dt:h,start:20});let u=20;y.forEach((v,k)=>{const e=sp-v,e1=sp-(y[k-1]??v),y1=y[k-1]??v,y2=y[k-2]??y1;u+=G0*(e-e1+h/Ti*e-Td/h*(v-2*y1+y2));near(out[k],u,0.001,'PIDA '+k);});}
near(drive('PIDA',[{MV:60,SP:70,Mod:1,G:10,Ti:0,Td:0,DZ:0}],{},{})[0],100,0,'gain 10 is a 10 degree band');
eq(drive('PIDA',[{MV:60,SP:70,Mod:0,G:10,Ti:0,Td:0,DZ:0,TSg:33}])[0],33,'Mod 0 passes TSg');
near(drive('PIDA',[{MV:20,SP:70,Mod:3,G:10,Ti:0,Td:0,DZ:0},{MV:20,SP:70,Mod:1,G:10,Ti:0,Td:0,DZ:0}],{ControlInt:20,StrokeTime:180},{dt:20})[1],11.11,0.01,'DuMax of the published example');
{const hold=drive('PIDA',[...Array(3).fill({MV:71.8,SP:72,Mod:1,G:10,Ti:100,Td:0,DZ:0.5})],{},{start:40});eq(hold,[40,40,40],'inside DZ nothing moves');}
{const i={MV:70,SP:72,Mod:1,G:10,Ti:100,Td:0,DZ:0},o=drive('PIDA',[i,i,i,i],{ControlInt:2},{dt:1});ok(o[0]===o[1]&&o[2]>o[1]&&o[2]===o[3],'a new output only every ControlInt');}
// PIDA follows an override at once, PIDP only slowly; PIDP stays in saturation longer
{const i={MV:70,SP:72,Mod:1,G:10,Ti:100,Td:0,DZ:0},a=drive('PIDA',[i,i,{...i,TSg:60}],{},{dt:1}),p=drive('PIDP',[i,i,{...i,TSg:60}],{},{dt:1});ok(a[2]>60,'PIDA tracks');ok(p[2]<10,'PIDP does not track at once');eq(drive('PIDP',[i,{...i,Mod:0,TSg:60},{...i}],{})[2]>60,true,'Mod 0 for one cycle locks PIDP');}
{const hot=Array(400).fill({MV:60,SP:70,Mod:1,G:5,Ti:50,Td:0,DZ:0}),back=Array(60).fill({MV:72,SP:70,Mod:1,G:5,Ti:50,Td:0,DZ:0}),at=t=>drive(t,[...hot,...back],{})[400];ok(at('PIDP')>at('PIDA')+20,'PIDP stays near saturation longer');}
{const i={MV:70,SP:70,Mod:1,G:10,Ti:100,Td:0,DZ:0},a=drive('PIDA',[i,{...i,SP:75}],{},{start:30}),p=drive('PIDP',[i,{...i,SP:75}],{},{start:30});ok(a[1]-a[0]>45,'PIDA jumps with the setpoint');ok(p[1]-p[0]<1,'PIDP does not');}
// ---- SEQ: published table for 4 stages, hysteresis +10 and −15, and Active = (Stages + 1) × In / 100
const stages=(p,...v)=>drive('SEQ',ins('In',...v),p).map(x=>[...x.toString(2)].filter(c=>c==='1').length);
eq(stages({Stages:4},19.9,20,39.9,40,60,80,100),[0,1,1,2,3,4,4]);eq(stages({Stages:4,Hysteresis:10},29,30,50,70,90),[0,1,2,3,4]);eq(stages({Stages:4,Hysteresis:-15},100,66,64,44,24,6,4),[4,4,3,2,1,1,0]);
eq(drive('SEQ',ins('In',40,60,40,20,60),{Stages:4,Rotate:1}),[3,7,6,4,13],'first on, first off');eq(drive('SEQ',ins('In',100,100,100,100),{Stages:3,Period:2000}),[1,1,3,3],'Period between stages');
// ---- OPT learns from a start, and holds the holiday time apart
{const base={SP:70,OuT:20,OpI:1,Mod:1},p={StartTimeLo:60,StartTimeHi:60,StopLoTemp:20,StopHiTemp:60},s={};const go=(RoT,TmL,now)=>T.OPT.run({i:{...base,RoT,TmL},p:{...Object.fromEntries(T.OPT.params.map(q=>[q.id,q.def])),...p},s,dt:60,now:now*60000});eq(go(60,-61,0),0);eq(go(60,-60,1),2);eq(go(70,-20,41),2);ok(s.lo<60&&s.lo>50,'a fast start shortens the next one');s.off=200000;s.hol=50;s.mode=0;eq(go(60,-(Math.floor(s.lo*1.5)),100),2,'earlier after 48 hours off');const lo=s.lo;go(70,-1,190);eq(s.lo,lo,'a holiday start leaves the curve alone');ok(s.hol!==50,'and adjusts HolidayComp');}
{const s={},p=Object.fromEntries(T.OPT.params.map(q=>[q.id,q.def])),go=(TmL,now)=>T.OPT.run({i:{RoT:50,SP:70,OuT:0,OpI:1,TmL,Mod:1},p,s,dt:60,now:now*60000});go(-45,0);go(-44,1);eq(s.mode,s.mode);go(-100,2);go(600,3);go(-700,603);ok(s.hi>=45,'a room that never gets there starts earlier');}
// ---- The rest
eq(drive('HYST',ins('in',60,55,58,60),{Activate:55,Deactivate:60}),[0,1,1,0],'heating');eq(drive('TRIG',ins('in',1,0,1),{Mode:1}),[0,1,0]);eq(drive('TRIG',ins('in',0,1,0),{Mode:2}),[0,1,1]);eq(drive('DELAY',ins('in',1,0,1,1,1),{DelayOn:2}),[0,0,0,0,1],'the timer starts again');
eq(drive('ACCUM',[{i:1,rs:0,rv:0}],{InitValue:16777216}),[16777216],'single precision');eq(drive('PI',ins('ext',10,12,2)),[0,2,2],'a counter that starts over');near(drive('FILT',ins('in',0,...Array(100).fill(100)),{TimeConst:100})[100],63,1,'63 % after one time constant');
eq(T.CURVE.check({Points:'5,1 2,3'}).includes('rise'),true);eq(P.show(1.5,'R'),'1.5');eq(X.run('(A&4)>0',{A:5}),1);eq(X.run('T<20&f',{T:10,f:1}),1);

// ---- Programs: wiring rules, order, loops, macros and samples
{const p=P.create(),a=P.add(p,'RI',0,0),b=P.add(p,'BO',0,0),c=P.add(p,'OR',0,0),d=P.add(p,'DELB',0,0);ok(P.linkProblem(p,a.id,'',b.id,'in').includes('Real output'));P.link(p,c.id,'',b.id,'in');P.link(p,c.id,'',c.id,'a');P.link(p,c.id,'',c.id,'b');ok(P.compile(p).errors.some(e=>e.text.includes('Illegal closed loop')));P.link(p,c.id,'',d.id,'in');P.link(p,d.id,'',c.id,'a');P.link(p,d.id,'',c.id,'b');ok(!P.compile(p).errors.some(e=>e.text.includes('loop')));}
for(const g of G.macros())for(const m of g.list){const p=P.create();P.insert(p,m.part,100,100);const bad=P.compile(p).errors.filter(e=>!/not connected/.test(e.text));eq(bad,[],m.name);}
for(const s of G.BLOCKS)eq(P.compile(s.make()).errors,[],s.name);

// ---- The example server, Requested value, alarms
const mon=new Date(2026,11,28,10).getTime(),A=St.create(undefined,{clock:mon});G.fill(A);const get=(name,kind)=>A.st.objs.find(x=>x.name===name&&(!kind||x.kind===kind));A.tick(5000);
const ahu=get('AHU 1 Control'),fan=get('FanCommand','point'),sig=(x,name)=>A.signals(x).find(s=>s.name===name);
eq(ahu.binds[sig(ahu,'FanCommand').key],fan.id+'|req','outputs write the Requested value');ok(A.label(fan.id+'|req').endsWith('/FanCommand/RequestedValue'));eq(A.read(fan.id),1);A.force(fan.id,0);A.tick(2000);eq([A.read(fan.id),A.read(fan.id+'|req')],[0,1],'a forced point keeps its Requested value');A.unforce(fan.id);
eq(A.st.alarms.length,0);get('FanStatus').v=0;A.tick(35000);eq(A.st.alarms.map(a=>[a.name,a.state,a.text]),[['Fan Failure','Alarm','The supply fan did not start.']]);A.acknowledge(A.st.alarms[0].key);eq(A.st.alarms[0].state,'Acknowledged');get('FanStatus').v=1;A.write(get('AlarmReset').id,1);A.tick(3000);A.write(get('AlarmReset').id,0);eq(A.st.alarms.length,0,'reset and acknowledged');
get('RoomTemp').v=90;A.tick(2000);eq(A.st.alarms[0].name,'Room Out of Range');get('RoomTemp').v=72;A.tick(2000);eq(A.st.alarms[0].state,'Reset');A.acknowledge(A.st.alarms[0].key);
// ---- Binding rules
eq(Bi.problem(A,ahu,sig(ahu,'FanCommand'),get('RoomTemp').id),'An input point can’t be written.');eq(Bi.problem(A,ahu,sig(ahu,'FanCommand'),fan.id),'An output writes to Requested value.');eq(Bi.choose(A,ahu,sig(ahu,'FanCommand'),fan.id),fan.id+'|req');eq(Bi.choose(A,ahu,sig(ahu,'RoomTemp'),fan.id),fan.id);
eq(Bi.find(A,ahu,sig(ahu,'RoomTemp'),'/Server 1/IO Bus/Input Module/RoomTemp/Value'),get('RoomTemp').id);eq(Bi.find(A,ahu,sig(ahu,'FanCommand'),'~/IO Bus/Digital Output Module/fancommand'),fan.id+'|req');eq(Bi.find(A,ahu,sig(ahu,'RoomTemp'),'/nowhere'),'');
// ---- Binding templates
ok(Bi.match({sel:'{id}',cand:'{id}/Value'},'RoomTemp',['Server 1','M','ROOMTEMP','Value']));ok(!Bi.match({sel:'{id}',cand:'{id}/Value'},'RoomTemp',['M','RoomTemp2','Value']));ok(Bi.match({sel:'{unit}_{point}',cand:'{unit}/Application/{point}/Value'},'VAV1_Temp',['VAV1','Application','Temp','Value']));ok(!Bi.match({sel:'{unit}_{point}',cand:'{unit}/Application/{point}/Value'},'VAV2_Temp',['VAV1','Application','Temp','Value']));ok(Bi.match({sel:'{id}',cand:'{any}/{any}/{id}/Value'},'T',['A','A','T','Value']));ok(!Bi.match({sel:'{id}',cand:'{any}/{any}/{id}/Value'},'T',['A','B','T','Value']));ok(Bi.ruleProblem({sel:'{id',cand:'x'}));ok(Bi.ruleProblem({sel:'',cand:'x'}));
{const copy=A.add('fb',ahu.parent,'Copy',{prog:P.clone(ahu.prog)}),s=A.signals(copy).filter(q=>q.dir!=='pub'),io=get('IO Points','template');const std=Bi.apply(A,copy,s,Bi.DEFAULT,'iobus'),full=Bi.apply(A,copy,s,io,'iobus');ok(std.some(m=>m.name==='RoomTemp'),'default name matching binds inputs');ok(!std.some(m=>m.name==='FanCommand'),'but not output points');eq(full.length,9,'the IO template binds both');eq(full.find(m=>m.name==='CoolingValve').p,get('CoolingValve','point').id+'|req');
 A.save(copy,{binds:Object.fromEntries(full.map(m=>[m.key,m.p]))});eq(Bi.writer(A,copy,s.find(q=>q.name==='FanCommand'),fan.id+'|req').name,'AHU 1 Control');ok(A.readOnly(copy,s.find(q=>q.name==='FanCommand').key),'only one program can write a value');A.remove(copy.id);}
// ---- Enabled binding, copies, saved work
{const x=get('Exhaust Fan'),off=A.add('value','server','Switch',{type:'digital',v:0});x.enable=off.id;ok(!A.active(x));A.write(off.id,1);ok(A.active(x));A.remove(off.id);eq(x.enable,undefined);}
{const [box]=[get('AHU 1','folder')],c=A.paste(A.copy(box.id),'server');const a2=A.kids(c.id).find(x=>x.kind==='alarm'&&x.type==='cos'),p2=A.kids(c.id).find(x=>x.kind==='fb');ok(a2.binds.mon.startsWith(p2.id+'|'),'an alarm in a copy watches the copy');const again=St.create(P.clone(A.record().objs),{clock:mon});again.tick(3000);eq(again.st.objs.length,A.st.objs.length);}
{const t=Date.now();A.tick(3600000);ok(Date.now()-t<1500,'an hour runs quickly');}
// ---- Wires of different outputs never look connected: no shared run, no corner on a foreign wire, no two ends on one line
function touching(p,page){
 const routes=D.route(p,page,new Map(p.blocks.map(b=>[b.id,D.shape(p,b)])),true),segs=[],out=[];
 for(const w of p.wires){const pts=routes.get(w.id)||[];for(let k=1;k<pts.length;k++){const [a,b]=[pts[k-1],pts[k]],v=a[0]===b[0],n=v?1:0;segs.push({s:w.from+'|'+w.fp,id:w.id,v,at:a[1-n],lo:Math.min(a[n],b[n]),hi:Math.max(a[n],b[n])});}}
 const on=(s,x)=>x>=s.lo&&x<=s.hi,end=(s,x)=>x===s.lo||x===s.hi;
 for(const [k,a]of segs.entries())for(const b of segs.slice(k+1))if(a.s!==b.s&&(a.v===b.v?a.at===b.at&&Math.min(a.hi,b.hi)-Math.max(a.lo,b.lo)>-6:on(a,b.at)&&on(b,a.at)&&(end(a,b.at)||end(b,a.at))))out.push(a.id+' and '+b.id);
 return out;
}
{const A=St.create();G.fill(A);const all=[...A.programs().filter(x=>x.prog).map(x=>[x.name,x.prog]),...G.macros().flatMap(g=>g.list.map(m=>[m.name,Object.assign(P.create(),{blocks:m.part.blocks,wires:m.part.wires,consts:m.part.consts||[]})])),...pages.map(d=>['example of '+d.type,E.use(d.type).prog])];
 for(const [name,p]of all)for(const page of ['',...p.blocks.filter(b=>b.type==='HFB').map(b=>b.id)])eq(touching(p,page),[],name);}
console.log(`EBO engine passed: ${n} checks, ${pages.length} blocks with a worked example and a diagram, ${G.macros().reduce((s,g)=>s+g.list.length,0)} macros.`);
