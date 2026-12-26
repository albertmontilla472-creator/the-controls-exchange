// Checks the QronoX language and controller: declarations, statements, messages, FBD, LD, CFC, SFC, I/O, reset, breakpoints. node test-qx-engine.mjs
import fs from 'node:fs';
const read=f=>fs.readFileSync(new URL(f+'.js',import.meta.url),'utf8'),{C,X,G,P:Pa,Plc,Io}=new Function(['qx-types','qx-parse','qx-lib','qx-graph','qx-compile','qx-io','qx-plc'].map(read).join('\n')+';return {C:QxCompile,X:QxTypes,G:QxGraph,P:QxParse,Plc:QxPlc,Io:QxIo}')();
let good=0,bad=0;const is=(name,got,want)=>{got=String(got);want=String(want);if(got===want)good++;else{bad++;console.log('FAIL',name,'=>',got,' WANTED',want);}};
// ---- Reading text ----
{
const P=Pa;
const D=P.decl(`{attribute 'x'}
PROGRAM PLC_PRG
VAR
	rTemp : REAL := 21.5; // Room temperature
	(* Timer above *)
	tonFan, tonB : TON := (PT := T#5S);
	a AT %IX0.0 : BOOL;
	arr : ARRAY[0..9, 1..2] OF INT := [1, 2, 3(0)];
	s : STRING(20) := 'it$'s';
	e : INT(0..100);
END_VAR
VAR CONSTANT
	K : REAL := 2.0 * 3.0;
END_VAR`);is('a declaration',[D.kind,D.name,D.errs.length,D.vars.map(v=>v.name+(v.constant?'!':'')+(v.note?'*':'')).join()].join(' '),'program PLC_PRG 0 rTemp*,tonFan*,tonB*,a,arr,s,e,K!');
for(const [t,kinds,errs]of [
 ["x := 1", "set", "C0189 1:7"],
 ["IF a THEN b := 2; END_IF;", "if", ""],
 ["a := (1 + 2;", "", "C0189 1:12"],
 ["x := ;", "", "C0007 1:6"],
 ["CASE n OF 1,2: a := 1; 3..5: b := 2; c:=3; ELSE d := 1; END_CASE;", "case", ""],
 ["fb(IN := TRUE, PT := T#5s, Q => x);", "do", ""],
 ["x S= y; IF S=5 THEN a:=1; END_IF", "set,if", "C0007 1:12"],
 ["FOR i := 0 TO 9 DO a[i] := i; END_FOR", "for", ""],
 ["IF a THEN b := 1;", "if", "C0189 1:18"],
 ["a + b;", "none", ""],
 ["x := y := 3;", "set", ""],
 ["5 := x;", "set", ""],
 ["END_IF;", "", "C0009 1:1"],
 ["x := T#5x;", "set", "C0002 1:6"],
 ["w.3 := TRUE; p^.a := 1; x := INT#70000;", "set,set,set", "C0001 1:30"]]){const r=P.body(t);is(t,r.list.map(s=>s.k).join()+' / '+r.errs.map(e=>e.code+' '+e.row+':'+e.col).join(' '),kinds+' / '+errs);}
is('types',[P.decl('TYPE E_Mode : (Off, Heat := 5, Cool) INT := Heat; END_TYPE').values.map(v=>v.n),P.decl('TYPE S : STRUCT\n a : INT; b : REAL := 5;\nEND_STRUCT\nEND_TYPE').fields.length,P.decl('FUNCTION F : REAL\nVAR_INPUT\n x : REAL\nEND_VAR').errs.length].join(' '),'Off,Heat,Cool 2 1');
}
// ---- Structured Text ----
{
const pou=(name,decl,body,kind='program',more={})=>({id:name,name,kind,lang:'ST',decl:kind==='program'?'PROGRAM '+name+'\nVAR\n'+decl+'\nEND_VAR':decl,body,...more});
const run=(pous,n=1)=>{const a=C.build({pous});if(a.errors)return a;a.reset();a.kit.rt.ms=0;for(let i=0;i<n;i++){a.rt.count=0;try{[...a.defs.values()].find(d=>d.key==='PLC_PRG').exec(a.P.PLC_PRG);}catch(e){a.halt=e;break;}a.rt.ms+=100;a.rt.us+=1e5;}return a;};
const val=(a,t)=>{const n=a.eval(t);return n?X.show(n.get({}),n.t):'?';};
const t=(decl,body,want,n)=>{const a=run([pou('PLC_PRG',decl,body)],n);const got=a.errors?a.msgs.filter(m=>m.lvl==='error').map(m=>m.code+' '+m.text).join(' | '):a.halt?a.halt.kind||a.halt.stack:Object.keys(want).map(k=>val(a,'PLC_PRG.'+k)).join(',');const w=typeof want==='string'?want:Object.values(want).join(',');is(body.slice(0,60),got,w);};
t('a:INT;','a := 5 + 3 * 2;',{a:11});
t('a:INT:=32767;b:INT;','b := a + 1;',{b:-32768});
t('a:INT:=30000;b:DINT;','b := a * 3;',{b:90000});
t('a:REAL:=5;b:INT;','b := a;',"C0032 Cannot convert type 'REAL' to type 'INT'");
t('a:REAL:=2.5;b:INT;','b := REAL_TO_INT(a);',{b:3});
t('a:INT;b:REAL;','b := 7/2; a := 7/2;',{a:3,b:3});
t('b:REAL;','b := 7/2.0;',{b:3.5});
t('t:TON;q:BOOL;','t(IN:=TRUE,PT:=T#250MS,Q=>q);',{q:'TRUE','t.ET':'T#250ms'},4);
t('t:TON;q:BOOL;','t(IN:=TRUE,PT:=T#250MS,Q=>q);',{q:'FALSE','t.ET':'T#200ms'},3);
t('i:INT;s:INT;','FOR i := 1 TO 10 DO IF i = 5 THEN CONTINUE; END_IF IF i = 8 THEN EXIT; END_IF s := s + i; END_FOR',{s:23,i:8});
t('a:ARRAY[1..5] OF INT := [1,2,3(7)];s:INT;i:INT;','s:=0;FOR i:=1 TO 5 DO s:=s+a[i]; END_FOR',{s:24});
t('a:ARRAY[1..5] OF INT;i:INT:=6;','a[i] := 1;','AccessViolation');
t('a:INT;b:INT;','a := 5 / b;','DivisionByZero');
t('i:INT;','WHILE TRUE DO i := i + 1; END_WHILE','ProcessorLoadWatchdog');
t('w:WORD;b:BOOL;','w.3 := TRUE; w.0 := TRUE; b := w.3;',{w:9,b:'TRUE'});
t('s:STRING(10);','s := CONCAT(\'Room \', INT_TO_STRING(12));',{s:"'Room 12'"});
t('x:INT;','x := y;',"C0046 Identifier 'y' not defined");
t('x:INT;','x := 70000;',"C0032 Cannot convert type 'UDINT' to type 'INT'");
t('t:TON;','t(INN:=TRUE);',"C0037 'INN' is no input of 'TON'");
t('t:TON;','t.Q := TRUE;',"C0018 't.Q' is no valid assignment target");
t('t:TON;b:BOOL;','b := TON.Q;',"C0004 'Q' is no component of 'TON'");
t('b:BOOL;','TON(IN:=b);',"C0080 Function block 'TON' must be instantiated to be accessed");
t('u:UINT;i:INT;','u := i; i := u;',{u:0});
t('t1:TIME;d:DINT;','t1 := T#1M30S + T#500MS; d := TIME_TO_DINT(t1); t1 := t1 * 2;',{t1:'T#3m1s',d:90500});
t('c:CTU;i:INT;','i := i + 1; c(CU := i MOD 2 = 1, PV := 3);',{'c.CV':3,'c.Q':'TRUE'},6);
t('d:DT := DT#2026-12-26-10:00:00;e:DT;x:TOD;','e := d + T#90M; x := DT_TO_TOD(e);',{e:'DT#2026-12-26-11:30:0',x:'TOD#11:30:0'});
t('r:REAL;','r := LIMIT(0, 120.5, 100);',{r:100});
t('b:BYTE;w:WORD;','b := 16#0F; w := SHL(BYTE_TO_WORD(b), 4) OR 16#1; b := NOT b;',{b:240,w:241});
t('r:REAL;','r := SQRT(16.0) + EXPT(2, 3) + ABS(-1.5);',{r:13.5});
t('p:POINTER TO INT;i:INT:=4;','p := ADR(i); p^ := p^ + 1;',{i:5});
t('i:INT;','CASE i OF 0: i := 10; 1..5: i := 2; ELSE i := 3; END_CASE',{i:3},2);
t('g:BOOL;o:REAL;','o := SEL(g, 21.5, 25);',{o:21.5});
t('pid:PID;y:REAL;','pid(ACTUAL := 20, SET_POINT := 21, KP := 10, TN := 60, TV := 0, Y_MAX := 100, Y_MIN := 0, Y => y);',{y:10.01667},2);
const F=pou('F_Avg','FUNCTION F_Avg : REAL\nVAR_INPUT\n a : REAL;\n b : REAL;\nEND_VAR','F_Avg := (a + b) / 2;','function'),B=pou('FB_Ramp','FUNCTION_BLOCK FB_Ramp\nVAR_INPUT\n n : INT := 2;\nEND_VAR\nVAR_OUTPUT\n o : INT;\nEND_VAR\nVAR_IN_OUT\n t : INT;\nEND_VAR','o := o + n; t := t + 1; Twice();','fb'),A={id:'act',name:'Twice',kind:'action',parent:'FB_Ramp',lang:'ST',body:'o := o * 2;'},M={id:'m',name:'Add',kind:'method',parent:'FB_Ramp',lang:'ST',decl:'METHOD Add : INT\nVAR_INPUT\n x : INT;\nEND_VAR',body:'Add := o + x; o := 0;'},E={id:'e',name:'E_Mode',kind:'dut',decl:"{attribute 'qualified_only'}\nTYPE E_Mode : (Off, Heat := 5, Cool); END_TYPE"},G={id:'g',name:'GVL',kind:'gvl',decl:'VAR_GLOBAL\n gx : INT := 3;\nEND_VAR\nVAR_GLOBAL CONSTANT\n MAXN : INT := 4;\nEND_VAR'},ST={id:'s',name:'ST_Zone',kind:'dut',decl:'TYPE ST_Zone : STRUCT\n rTemp : REAL := 21;\n bOn : BOOL;\nEND_STRUCT\nEND_TYPE'};
const a=run([pou('PLC_PRG','r:REAL;fb:FB_Ramp;k:INT;q:INT;e:E_Mode;z:ARRAY[1..MAXN] OF ST_Zone;y:ST_Zone:=(rTemp:=5);bb AT %QB0:BYTE;x AT %QX0.0:BOOL;','r := F_Avg(10, b := 20); fb(t := k); q := fb.Add(x := 1); e := E_Mode.Cool; GVL.gx := gx + MAXN; z[2].bOn := TRUE; z[3] := y; x := TRUE;'),F,B,A,M,E,G,ST],2);
is('one program with every kind of object',a.msgs.map(m=>m.text).join()+['r','k','q','fb.o','e','z[2].bOn','z[2].rTemp','z[3].rTemp','bb'].map(k=>k+'='+val(a,'PLC_PRG.'+k)).join(' ')+' '+val(a,'GVL.gx'),'r=15 k=2 q=5 fb.o=0 e=Cool z[2].bOn=TRUE z[2].rTemp=21 z[3].rTemp=5 bb=1 11');
let t0=Date.now();run([pou('PLC_PRG','i:INT;s:DINT;r:REAL;','FOR i := 0 TO 999 DO s := s + i; r := r * 0.5 + i; END_FOR')],300);is('900 000 statements in less than two seconds',Date.now()-t0<2000,true);
}
// ---- FBD, LD, CFC, SFC ----
{
const {v,ser,par,line,coil,net,box}=G;
const go=(o,more=[])=>{const a=C.build({pous:[{id:'P',name:'PLC_PRG',kind:'program',...o,decl:'PROGRAM PLC_PRG\nVAR\n'+o.decl+'\nEND_VAR'},...more]});if(!a.errors){a.reset();}return a;};
const cyc=(a,n=1,ms=100)=>{for(let i=0;i<n;i++){a.rt.count=0;a.byName.get('PLC_PRG').exec(a.P.PLC_PRG);a.rt.ms+=ms;a.rt.us+=ms*1000;}return a;};
const get=(a,...k)=>k.map(k=>{const n=a.eval('PLC_PRG.'+k);return n?X.show(n.get({}),n.t):'?';}).join(' ');const set=(a,o)=>{for(const [k,v]of Object.entries(o))a.eval('PLC_PRG.'+k).set({},v);return a;};
const errs=a=>a.msgs.map(m=>m.lvl[0]+' '+m.code+' '+m.text+' @'+m.el).join(' | ');
// Ladder: start/stop with seal-in, timer in line, two coils
let a=go({lang:'LD',decl:'bStart,bStop,bRun,bFan,bOff:BOOL;ton:TON;t:TIME;',nets:[net(ser(par(ser(v('bStart')),ser(v('bRun'))),v('bStop',{neg:true})),['bRun']),net(ser(v('bRun'),box('TON','ton',{IN:line(),PT:v('T#250ms')},{ET:['t']})),['bFan',coil('bOff','N')])]});
is('ladder build',errs(a),'');set(a,{bStart:true});cyc(a);set(a,{bStart:false});cyc(a);is('seal in',get(a,'bRun','bFan','bOff','t'),'TRUE FALSE TRUE T#100ms');cyc(a,2);is('timer',get(a,'bFan','bOff','t'),'TRUE FALSE T#250ms');set(a,{bStop:true});cyc(a);is('stop',get(a,'bRun','bFan'),'FALSE FALSE');
// FBD: calculation and comparison, EN/ENO, set and reset, edges
a=go({lang:'FBD',decl:'x,y,r:REAL;hi,lat,en:BOOL;n:INT;p:BOOL;ctu:CTU;',nets:[net(box('ADD','',{IN1:v('x'),IN2:box('MUL','',{IN1:v('y'),IN2:v('2')})}),['r']),net(box('GT','',{IN1:v('r'),IN2:v('10')}),['hi',coil('lat','S')]),net(box('ADD','',{EN:v('en'),IN1:v('n'),IN2:v('1')},{OUT:['n']},{en:true,count:2})),net(box('CTU','ctu',{CU:v('p',{edge:'R'}),PV:v('3')}),[])]});
is('fbd build',errs(a),'');set(a,{x:3,y:4});cyc(a);is('fbd',get(a,'r','hi','lat','n'),'11 TRUE TRUE 0');set(a,{x:0,en:true});cyc(a,3);is('fbd en',get(a,'r','hi','lat','n'),'8 FALSE TRUE 3');for(let i=0;i<3;i++){set(a,{p:true});cyc(a);set(a,{p:false});cyc(a);}is('ctu',get(a,'ctu.CV','ctu.Q'),'3 TRUE');
// Jump and label
a=go({lang:'FBD',decl:'s:BOOL;n:INT;',nets:[net(v('s'),[],{end:{k:'jmp',t:'over'}}),net(box('ADD','',{IN1:v('n'),IN2:v('1')}),['n']),net(null,[],{label:'over'})]});is('jump build',errs(a),'');cyc(a,2);set(a,{s:true});cyc(a,3);is('jump',get(a,'n'),'2');
// Errors
a=go({lang:'FBD',decl:'x:REAL;b:BOOL;',nets:[net(box('AND','',{IN1:v('x'),IN2:v('b')}),['b']),net(box('TON','',{IN:v('b')}),[]),net(v('???'),['b'])]});
// Conversion LD <-> FBD
const L=net(ser(par(ser(v('a')),ser(v('b'))),v('c',{neg:true}),box('TON','t',{IN:line(),PT:v('T#1s')}),v('d')),['q']);const F=G.toFbd(L);const str=n=>!n?'-':n.k==='v'?(n.neg?'!':'')+n.t:n.k==='b'?n.n+'('+n.in.map(p=>str(p.x)).join(',')+')':n.k==='r'?'<':n.k+'['+n.list.map(str).join(' ')+']';is('to FBD',str(F.x),'AND(TON(AND(OR(a,b),!c),T#1s),d)');const bools=new Set(['a','b','c','d']);is('to LD',str(G.toLd(F,n=>typeof n==='string'?bools.has(n):n.n==='TON').x),'s[p[s[a] s[b]] !c TON(<,T#1s) d]');
// CFC with feedback
const els=[{id:'i1',k:'in',t:'x'},{id:'b1',k:'box',n:'ADD',in:[{n:'IN1'},{n:'IN2'}],out:[{n:'OUT'}]},{id:'o1',k:'out',t:'y'},{id:'i2',k:'in',t:'T#200ms'},{id:'i3',k:'in',t:'go_'},{id:'b2',k:'box',n:'TON',inst:'ton',in:[{n:'IN',neg:true},{n:'PT'}],out:[{n:'Q'},{n:'ET'}]},{id:'o2',k:'out',t:'q',m:'S'}],wires=[[['i1','OUT'],['b1','IN1']],[['b1','OUT'],['b1','IN2']],[['b1','OUT'],['o1','IN']],[['i3','OUT'],['b2','IN']],[['i2','OUT'],['b2','PT']],[['b2','Q'],['o2','IN']]].map(([a,b],i)=>({id:'w'+i,a,b}));
a=go({lang:'CFC',decl:'x:INT:=2;y:INT;go_,q:BOOL;ton:TON;',cfc:{els:els.filter(e=>e.id!=='b1'),wires:wires.filter(w=>w.a[0]!=='b1'&&w.b[0]!=='b1'&&w.b[0]!=='o1')}});
a=go({lang:'CFC',decl:'x:INT:=2;y:INT;go_,q:BOOL;ton:TON;m:FB_Sum;',cfc:{els:els.map(e=>e.id==='b1'?{...e,n:'FB_Sum',inst:'m',in:[{n:'a'},{n:'b'}],out:[{n:'s'}]}:e),wires:wires.map(w=>JSON.parse(JSON.stringify(w).replace('"b1","IN1"','"b1","a"').replace('"b1","IN2"','"b1","b"').replace('"b1","OUT"','"b1","s"')))}},[{id:'fs',name:'FB_Sum',kind:'fb',lang:'ST',decl:'FUNCTION_BLOCK FB_Sum\nVAR_INPUT\na,b:INT;\nEND_VAR\nVAR_OUTPUT\ns:INT;\nEND_VAR',body:'s := a + b;'}]);is('cfc build',errs(a),'');cyc(a,4);is('cfc',get(a,'y','q'),'8 TRUE');
// SFC
const sfc=[{k:'step',id:'s0',n:'Init',init:true,acts:[]},{k:'tr',id:'t0',n:'Trans0',t:'bGo'},{k:'step',id:'s1',n:'Fan',acts:[{q:'N',n:'bFan'},{q:'S',n:'bLamp'},{q:'D',t:'T#200ms',n:'bHeat'}],entry:'Fan_entry',main:'Fan_active'},{k:'alt',id:'a',list:[[{k:'tr',id:'t1',n:'T1',t:'bStop'},{k:'step',id:'s2',n:'Stopp',acts:[{q:'R',n:'bLamp'}]},{k:'tr',id:'t2',n:'T2',t:'Stopp.t >= T#200ms'}],[{k:'tr',id:'t3',n:'T3',t:'Fan.t > T#1s'}]]},{k:'jump',id:'j',to:'Init'}];
a=go({lang:'SFC',decl:'bGo,bStop,bFan,bLamp,bHeat:BOOL;nIn,nRun:INT;SFCCurrentStep:STRING;',sfc},[{id:'x1',name:'Fan_entry',kind:'action',parent:'P',lang:'ST',body:'nIn := nIn + 1;'},{id:'x2',name:'Fan_active',kind:'action',parent:'P',lang:'ST',body:'nRun := nRun + 1;'}]);is('sfc build',errs(a),'');
cyc(a,2);is('init',get(a,'SFCCurrentStep','bFan'),"'Init' FALSE");set(a,{bGo:true});cyc(a);set(a,{bGo:false});cyc(a);is('step 1',get(a,'SFCCurrentStep','bFan','bLamp','bHeat','nIn','nRun'),"'Fan' TRUE TRUE FALSE 1 1");cyc(a,2);is('delay',get(a,'bHeat','nIn','nRun'),'TRUE 1 3');set(a,{bStop:true});cyc(a);cyc(a);is('stop',get(a,'SFCCurrentStep','bFan','bLamp','bHeat'),"'Stopp' FALSE FALSE FALSE");cyc(a,3);is('back',get(a,'SFCCurrentStep'),"'Init'");
}
// ---- Controller ----
{
const mk=(decl,body,more={})=>({name:'t',pous:[{id:'P',name:'PLC_PRG',kind:'program',lang:'ST',decl:'PROGRAM PLC_PRG\n'+decl,body},...(more.pous||[])],libs:['Standard','Util','SysTimeRtc'],tasks:[{name:'MainTask',type:'cyclic',interval:'t#20ms',prio:1,watchdog:{on:false},calls:['PLC_PRG']}],racks:[{type:'CPU',slots:[null,null,null,null]}],...more,pous:[{id:'P',name:'PLC_PRG',kind:'program',lang:'ST',decl:'PROGRAM PLC_PRG\n'+decl,body},...(more.pous||[])]});
const p=Plc.create(),v=k=>{const n=p.app.eval('PLC_PRG.'+k);return X.show(n.get({}),n.t);};
let prj=mk('VAR\n n:DINT; t:TON; x AT %IX0.1:BOOL; di:BOOL; rT:INT; cmd:BOOL; ao:INT; w AT %IW1:INT; d:DT; r:UDINT;\nEND_VAR\nVAR RETAIN\n keep:INT;\nEND_VAR','n := n + 1;\nt(IN := x, PT := T#1S);\ncmd := t.Q;\nao := 2048;\nkeep := keep + 1;\nd := DWORD_TO_DT(SysTimeRtcGet(r));');
const di=Io.module('E110'),ai=Io.module('W380'),dq=Io.module('A400'),ao=Io.module('W600');di.ch[0].v='Application.PLC_PRG.di';ai.ch[0].v='PLC_PRG.rT';dq.ch[2].v='PLC_PRG.cmd';ao.ch[0].v='PLC_PRG.ao';prj.racks[0].slots=[di,ai,dq,ao];
let a=p.download(prj);is('build',a.msgs.map(m=>m.text).join(),'');is('stopped',p.state+v('n'),'stop0');p.start();p.advance(1000);is('50 cycles',v('n'),50);p.io.set('0.0.1',true);p.io.set('0.0.0',true);p.io.set('0.1.0',21.5);p.advance(500);is('di',v('di')+v('x')+' '+v('rT')+' '+v('w')+v('cmd'),'TRUETRUE 215 215FALSE');p.advance(700);const ch=Io.channels(prj);is('do',p.outRaw(ch.find(c=>c.key==='0.2.2')),true);is('ao',Io.volts(ch.find(c=>c.key==='0.3.0'),p.outRaw(ch.find(c=>c.key==='0.3.0'))).v.toFixed(2),'5.00');is('clock',v('d'),'DT#2026-1-12-6:30:2');
p.forceVar('PLC_PRG.di',p.app.eval('PLC_PRG.di'),false);p.advance(100);is('force',v('di'),'FALSE');p.release('PLC_PRG.di');p.advance(40);is('unforce',v('di'),'TRUE');
// online change keeps values
const n0=v('n');const p2=structuredClone(prj);p2.pous[0].decl=p2.pous[0].decl.replace('n:DINT;','n:DINT; z:INT := 7;');p2.pous[0].body+='\nz := z + 0;';p.onlineChange(p2);is('online change',v('n')===n0&&v('z')==='7'&&p.state,'run');p.advance(20);is('goes on',+v('n')-n0,1);
p.stop();p.reset('warm');is('warm',v('n')+(+v('keep')>100),'0true');p.reset('cold');is('cold',v('keep'),0);p.start();p.advance(200);p.powerCycle();p.advance(100);is('boot',p.state+(+v('keep'))+' '+v('n'),'run15 5');
// breakpoints
prj=mk('VAR\n i,s:INT; f:FB_X; e:INT;\nEND_VAR','s := 0;\nFOR i := 1 TO 3 DO\n\ts := s + i;\nEND_FOR\nf(a := s);\ne := f.b;',{pous:[{id:'F',name:'FB_X',kind:'fb',lang:'ST',decl:'FUNCTION_BLOCK FB_X\nVAR_INPUT\n a:INT;\nEND_VAR\nVAR_OUTPUT\n b:INT;\nEND_VAR',body:'b := a * 2;\nb := b + 1;'}]});
p.download(prj);p.bps.set('P:3',{});p.start();p.advance(20);const at=()=>p.state+' '+(p.halt?p.halt.pos.obj+p.halt.pos.row:'')+' i'+v('i')+' s'+v('s');is('bp',at(),'halt P3 i1 s0');p.resume(null);is('bp again',at(),'halt P3 i2 s1');p.resume('over');is('over',at(),'halt P3 i3 s3');p.bps.clear();p.resume('over');is('over 2',at(),'halt P5 i4 s6');p.resume('into');is('into',at(),'halt F1 i4 s6');is('stack',p.halt.stack.map(s=>s.D.name).join(),'PLC_PRG,FB_X');p.resume('over');is('over 3',at(),'halt F2 i4 s6');p.resume('out');is('out',at(),'halt P6 i4 s6');p.write([{n:p.app.eval('PLC_PRG.f.b'),v:99}]);p.resume('over');is('next cycle',p.state,'run');p.advance(40);is('next cycle',at()+v('e'),'halt P1 i4 s699');p.resume(null);p.advance(60);is('runs',p.state+v('s'),'run6');
// exceptions
prj=mk('VAR\n a:INT:=3; b:INT:=2;\nEND_VAR','a := 10 / b;\nb := b - 1;');p.download(prj);p.start();p.advance(100);is('exception',p.state+' '+p.halt.bad+' '+p.halt.pos.row,'exception DivisionByZero 1');
prj=mk('VAR\n a:INT;\nEND_VAR','WHILE TRUE DO\n\ta := a + 1;\nEND_WHILE');p.download(prj);let t0=Date.now();p.start();p.advance(20);is('watchdog',p.state+' '+p.halt.bad,'exception Watchdog');is('the watchdog comes quickly',Date.now()-t0<3000,true);
for(const [m,t,w]of [['Pt1000 (T)',0,1927],['Pt1000 (T)',100,2553],['Ni1000 (T)',21,2125]]){const s=Io.module('W340');s.ch[0].mode=m;is('sensor '+m+' '+t,Io.raw({m:Io.MODS.W340,s,c:0},t),w);}
}
console.log(good+' QronoX engine checks passed'+(bad?', '+bad+' failed':''));process.exitCode=bad?1:0;
