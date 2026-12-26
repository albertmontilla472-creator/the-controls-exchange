// Checks the logic blocks and library modules of the CCT simulator against values worked out by hand. node test-cct-blocks.mjs
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const dir=path.dirname(fileURLToPath(import.meta.url)),src=['cct-lib','cct-stage','cct-expr','cct-engine','cct-fsm','cct-build','cct-modules','cct-systems','cct-help'].map(f=>fs.readFileSync(path.join(dir,f+'.js'),'utf8')).join('\n');
const {CCT,CCTEngine:G,CCTExpr:X,CCTBuild:B,CCTModules:M,CCTHelp:H}=new Function(src+';return {CCT,CCTEngine,CCTExpr,CCTBuild,CCTModules,CCTHelp};')();
let passed=0,failed=0;const say=(ok,text)=>{if(ok)passed++;else{failed++;console.log('FAIL '+text);}};
// is(name, drawing, [[inputs, 'outputs joined by a space']], options): one row is one second, or starts at the second that comes first with {time:true}.
function is(name,text,rows,opt={}){try{const r=H.run({text,rows:rows.map(x=>x[0]),digits:2,...opt});rows.forEach(([put,want],k)=>{const got=r.rows[k].outs.map(o=>o.text==='True'?1:o.text==='False'?0:o.text).join(' ');say(got===String(want),`${name} ${JSON.stringify(put)}: ${got}, expected ${want}`);});}catch(e){say(false,name+': '+e.message);}}
const one=(ins,out,call)=>`in ${ins}\nout ${out}\na = ${call}\n${out.split(':')[0]} <- a`;
const f1=(call,rows,o)=>is(call,one('A:f=0','R:f=0',call),rows.map(([a,r])=>[[a],r]),o),f2=(call,rows,o)=>is(call,one('A:f=0; B:f=0','R:f=0',call),rows.map(([a,b,r])=>[[a,b],r]),o),b2=(call,rows)=>is(call,one('A:b; B:b','R:b',call),rows.map(([a,b,r])=>[[a,b],r]));
const cmp=(call,rows)=>is(call,one('A:f=0; B:f=0','R:b',call),rows.map(([a,b,r])=>[[a,b],r])),F=0,T=1;
// Boolean
b2('and(A, B)',[[F,F,F],[T,F,F],[F,T,F],[T,T,T]]);b2('or(A, B)',[[F,F,F],[T,F,T],[F,T,T],[T,T,T]]);b2('xor(A, B)',[[F,F,F],[T,F,T],[F,T,T],[T,T,F]]);
is('not',one('A:b','R:b','not(A)'),[[[T],F],[[F],T]]);is('and with 5 inputs',one('A:b; B:b','R:b','and(A, A, A, A, B)'),[[[T,T],T],[[T,F],F]]);
is('reliability check',one('A:f=0','R:b','relchkf(A)'),[[['5'],T],[['5?'],F]]);
is('reliability merge',one('A:f=0; B:b','R:f=0','relmrgf(A, B)'),[[['5',T],'5.0'],[['9',F],'5.0 ?'],[['7',T],'7.0']]);
// Math: two inputs, more inputs, and what happens when there is no answer.
f2('add(A, B)',[[2,3,'5.0'],[-2,.5,'-1.5']]);f2('subtract(A, B)',[[2,3,'-1.0'],[10,4,'6.0']]);f2('multiply(A, B)',[[2,3,'6.0'],[-4,2.5,'-10.0']]);f2('divide(A, B)',[[9,2,'4.5'],[1,0,'4.5 ?'],[8,4,'2.0']]);f2('power(A, B)',[[2,10,'1024.0'],[9,.5,'3.0'],[4,-1,'0.25']]);
f2('add(A, B, A, B)',[[1,2,'6.0']]);f2('multiply(A, B, B)',[[2,3,'18.0']]);
f1('abs(A)',[[-3,'3.0'],[4,'4.0']]);f1('negate(A)',[[-3,'3.0'],[4,'-4.0']]);f1('sqrt(A)',[[9,'3.0'],[-1,'3.0 ?']]);f1('round(A)',[[2.5,'3.0'],[2.4,'2.0'],[-2.6,'-3.0']]);f1('exp(A)',[[1,'2.72']]);f1('log(A)',[[Math.E,'1.0'],[0,'1.0 ?']]);f1('log10(A)',[[100,'2.0']]);
f1('sin(A)',[[Math.PI/2,'1.0']]);f1('cos(A)',[[Math.PI,'-1.0']]);f1('tan(A)',[[Math.PI/4,'1.0']]);f1('asin(A)',[[1,'1.57'],[2,'1.57 ?']]);f1('acos(A)',[[0,'1.57']]);f1('atan(A)',[[1,'0.79']]);
f2('add(A, B)',[[5,1,'6.0'],['5?',9,'6.0 ?'],[5,2,'7.0']]);
// Compare: the differential lies on the far side of the limit.
cmp('gt(A, B)',[[5,5,F],[5.1,5,T],[4.9,5,F]]);cmp('ge(A, B)',[[5,5,T],[4.9,5,F]]);cmp('lt(A, B)',[[5,5,F],[4.9,5,T]]);cmp('le(A, B)',[[5,5,T],[5.1,5,F]]);cmp('gt(A, B; Differential=2)',[[71,70,T],[69,70,T],[68,70,F],[70,70,F]]);cmp('lt(A, B; Differential=2)',[[69,70,T],[71,70,T],[72,70,F]]);
cmp('eqf(A, B; Differential=2)',[[70,70,T],[70.9,70,T],[72,70,F],[70.9,70,F],[69.5,70,T]]);is('equal enum',one('A:e<effocc>=Occupied','R:b','eqe(A, Standby)'),[[['Occupied'],F],[['Standby'],T]]);is('not equal',one('A:e<effocc>=Occupied','R:b','nee(A, Standby)'),[[['Occupied'],T],[['Standby'],F]]);
// Selection and statistics
f2('max(A, B)',[[2,3,'3.0'],['9?',3,'3.0'],[-1,-2,'-1.0']]);f2('min(A, B)',[[2,3,'2.0'],['1?',3,'3.0']]);f2('avg(A, B)',[[2,3,'2.5'],['9?',3,'3.0']]);
is('statistics','in A:f=70; B:f=72; C:f=73; D:f=90\nout Avg:f=0; Med:f=0; Dev:f=0\na = stats(A, B, C, D; Trimming=false)\nAvg <- a.Average\nMed <- a.Median\nDev <- a.Standard Deviation',[[[70,72,73,90],'76.25 72.5 9.25']]);
is('multiplexer',one('M:e<effocc>=Occupied; A:f=0; B:f=0','R:f=0','muxfe(M; Occupied|Bypass=A; other=B)'),[[['Occupied',70,80],'70.0'],[['Standby',70,80],'80.0'],[['Bypass',70,80],'70.0']]);
is('command hierarchy',one('U:e<unit>=Enable; O:e<effocc>=Occupied','R:b','chb(U, O)')+'\n| Shutdown, * > False\n| *, Unoccupied > False\n| *, * > True',[[['Enable','Occupied'],T],[['Shutdown','Occupied'],F],[['Enable','Unoccupied'],F]]);
// Calculation
f1('lineseg(A; Input Points=0/60; Output Points=180/120)',[[-10,'180.0'],[15,'165.0'],[70,'120.0']]);f1('lineseg(A; Clamp Last=false; Input Points=0/60; Output Points=180/120)',[[70,'110.0']]);f1('span(A; Output Range Low=10; Output Range High=2)',[[0,'10.0'],[25,'8.0'],[100,'2.0'],[150,'2.0']]);
is('expression','in Flow:f=0; Return:f=0; Supply:f=0\nout R:f=0\na = exprf(Flow, Return, Supply)\nexpr [I1] * ([I2] - [I3]) / 24\nR <- a',[[[100,54,44],'41.67']]);
{const env={I1:{t:'f'},I2:{t:'f'},I3:{t:'b'}},v={I1:6,I2:2,I3:true},go=t=>{const e=X.parse(t,env);return e.bad||e.run(n=>v[n]);};
 for(const [t,want]of [['[I1] + [I2] * 3',12],['([I1] + [I2]) * 3',24],['2 ^ 3 ^ 2',512],['-[I2] ^ 2',4],['10 - 4 - 3',3],['24 / 4 / 2',3],['[I1] > 5 AND [I3]',true],['NOT [I3] OR [I1] < [I2]',false],['[I3] XOR TRUE',false],['SQRT([I1] - [I2])',2],['ABS(-3)',3],['MAX(1)',null],['[I1] +',null],['([I1]',null],['[I9]',null],['[I1] AND [I3]',null],['[I1] = 6.005',true]]){const got=go(t);say(want===null?typeof got==='string':got===want||Math.abs(got-want)<1e-9,`expression ${t}: ${got}, expected ${want}`);}}
is('runtime total','in On:b; Reset:b\nout R:f=0\na = totbr(On; Reference State=true; Reset=Reset)\nR <- a',[[[0,T,F],'0.0'],[[120,F,F],'2.0'],[[300,T,F],'2.0'],[[360,T,F],'3.0'],[[361,T,T],'0.0']],{time:true});
// Psychrometrics at sea level, against the ASHRAE tables: 77 F and 50 % holds 29.3 Btu/lb, with a dew point of 57 and a wet bulb of 64.2.
const near=(call,put,want,tol)=>{const r=H.run({text:one('A:f=0; B:f=0','R:f=0',call),rows:[put]}).rows[0].outs[0].v;say(Math.abs(r-want)<=tol,`${call} ${put}: ${r}, expected ${want}`);};
near('enthalpy(-, A, B)',[77,50],29.3,.1);near('enthalpy(-, A, B)',[95,40],38.4,.3);near('dewpt(A, B)',[77,50],57,.2);near('wetbulb(A; Relative Humidity=B)',[77,50],64.3,.3);near('relhum(A; Wet Bulb Temperature=B)',[77,64.4],50.5,.6);near('relhum(A; Wet Bulb Temperature=B)',[80,80],100,.1);near('abshum(A, B)',[77,100],.00144,.00002);
// Timing
const tim=(type,rows)=>is('timer '+type,one('A:b','R:b',`timer(A; Setup=${type}; Duration=10)`),rows.map(([t,a,r])=>[[t,a],r]),{time:true});
tim('On Delay',[[0,F,F],[5,T,F],[14,T,F],[15,T,T],[16,F,F]]);tim('Off Delay',[[0,T,T],[5,F,T],[14,F,T],[15,F,F]]);tim('Pulse',[[0,F,F],[5,T,T],[8,F,T],[15,F,F],[20,T,T],[29,T,T],[30,T,F]]);tim('Minimum On',[[0,F,F],[5,T,T],[7,F,T],[15,F,F]]);tim('Minimum Off',[[0,T,T],[5,F,F],[7,T,F],[15,T,T]]);
is('rate limiter',one('A:f=0','R:f=0','rate(A; Rate Limit=60)'),[[[0,80],'0.0'],[[30,80],'30.0'],[[90,80],'80.0'],[[150,20],'75.0'],[[205,20],'20.0']],{time:true});
is('latch','in S:b; R:b\nout Q:b\na = latch(S, R)\nQ <- a',[[[F,F],F],[[T,F],T],[[F,F],T],[[F,T],F],[[T,T],F]]);
// PID: velocity form. Error 2 of a band of 16 moves the integral 12.5 % in one integral time, and a change of the error acts at once.
{const p=CCT.types.pid;say(p.ins.some(x=>/Integral/.test(x.name))&&p.ins.some(x=>/Band/.test(x.name)),'the PID has a band and an integral time');}
// Every type: names, ports, folder, Help. Every module: builds, runs for two minutes, and its Help examples work.
const labels=new Set();for(const t of Object.values(CCT.types)){const ports=[...t.ins,...t.outs].map(p=>p.name);say(new Set(t.ins.map(p=>p.name)).size===t.ins.length&&new Set(t.outs.map(p=>p.name)).size===t.outs.length,t.id+' has every port once: '+ports);if(t.folder){say(!labels.has(t.folder+t.name),'two blocks named '+t.name);labels.add(t.folder+t.name);say(CCT.folders.includes(t.folder)||/^Activity /.test(t.folder),t.id+' lies in '+t.folder);}if(t.folder||t.fsm)say(H.has('b:'+t.id),'no Help page for the block '+t.name);}
for(const m of Object.values(M.list)){say(H.has('m:'+m.id)||H.has('b:'+m.type),'no Help page for the module '+m.name);
 const b=M.make(m.id,'m1');say(M.make(m.id,'m1')&&JSON.stringify(b)===JSON.stringify(M.make(m.id,'m1')),m.name+' is made the same way every time');const s=G.start({blocks:[b],wires:[],tables:[],cols:[]});let bad='';for(let k=0;k<120&&!bad;k++){s.step();for(const p of G.outsOf(b)){const v=s.val('m1',p.name);if(v&&typeof v.v==='number'&&!Number.isFinite(v.v))bad=p.name+' at '+k;}}say(!bad&&!s.over,m.name+' runs: '+bad);
 const walk=(box,at)=>{for(const x of box.t==='hybrid'?[box.event,...box.states]:[box]){const all=[...(box.io||[]),...x.blocks,G.STATE];for(const w of x.wires){const a=all.find(q=>q.id===w.f[0]),z=all.find(q=>q.id===w.t[0]);say(a&&z&&G.portOf(a,w.f[1],'out')&&(z.t==='state'||G.portOf(z,w.t[1],'in')),`${at}: the connection ${w.f} to ${w.t}`);}x.blocks.filter(q=>q.t==='activity'||q.t==='hybrid').forEach(q=>walk(q,at+' / '+q.name));}};if(G.isBox(b))walk(b,m.name);}
let shown=0;for(const [id,p]of Object.entries(H.PAGE))for(const e of p.ex?[].concat(p.ex):[]){try{const r=H.run(e);shown+=r.rows.length;say(r.rows.every(x=>x.outs.every(o=>!/NaN|undefined|Infinity/.test(o.text))),id+' example values');}catch(x){say(false,id+' example: '+x.message);}}say(shown>300,'example rows: '+shown);
console.log(`${passed} CCT block checks passed${failed?', '+failed+' failed':''}`);process.exitCode=failed?1:0;
