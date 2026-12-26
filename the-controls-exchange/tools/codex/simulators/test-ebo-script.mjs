// Tests of the Script language in the EBO simulator: reading, checking, running a scan at a time, the debugger and functions.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=f=>fs.readFileSync(new URL(f,import.meta.url),'utf8');
const S=new Function(read('ebo-script.js')+';return EboScript')();
let n=0;const eq=(a,b,m)=>{n++;assert.deepEqual(a,b,m);},ok=(v,m)=>{n++;assert.ok(v,m);};
const MON=new Date(2026,11,21,10,0,0).getTime(),good=(t,kind)=>{const c=S.compile(t,kind);eq(c.errors.map(e=>e.line+': '+e.text),[],t);return c;},why=(t,kind)=>S.compile(t,kind).errors.map(e=>e.text).join(' ');
// Runs a program for some seconds, one scan a second. put(second) changes inputs before each scan.
function runs(text,secs=1,o={}){const c=good(text),rt=S.start(c,{now:o.now||MON,initial:o.initial,flow:o.flow}),log=[];for(let k=0;k<secs;k++){for(const [a,v]of Object.entries(o.put?.(k)||{}))rt.vars.set(a.toLowerCase(),v);S.scan(rt,{now:(o.now||MON)+k*1000,...o.x});log.push(o.watch?rt.vars.get(o.watch.toLowerCase()):0);}return {rt,log,get:v=>rt.vars.get(v.toLowerCase())};}
const value=(e,o)=>runs('Numeric R\nR = '+e,1,o).get('R'),near=(a,b)=>{n++;assert.ok(Math.abs(a-b)<1e-4,a+' is not '+b);};

// ---- Arithmetic and order of the operators
for(const [e,v]of [['2 + 3 * 4',14],['(2 + 3) * 4',20],['2 ^ 3 * 2',16],['-2 ^ 2',-4],['7 mod 3',1],['10 / 4',2.5],['10 - 4 - 3',3],['1 + 2 > 2',1],['not 0 and 0',0],['1 or 0 and 0',1],['abs(-3)',3],['round(2.5)',3],['truncate(2.9)',2],['sqrt(81)',9],['maximum(1, 5, 3)',5],['minimum(4, 2)',2],['average(1, 2, 6)',3],['sum(1, 2, 3)',6]])near(value(e),v);
// ---- The same test, said in different ways
for(const [e,v]of [['72 is greater than 70',1],['72 > 70',1],['72 is less than or equal to 72',1],['72 is not 70',1],['5 is between 1 and 10',1],['11 is in 1 thru 10',0],['3 is either 1 or 3',1],['4 is not either 1 or 3',1],['5 equals 5',1],['70 is above 72',0],['70 is below 72',1]])eq(value(e),v,e);
// ---- Statements
eq(runs('Numeric Output Fan\nTurn on the Fan').get('Fan'),1);eq(runs('Numeric Output Fan\nTurn the Fan off').get('Fan'),0);eq(runs('Numeric Output V\nOpen the V').get('V'),1);eq(runs('Numeric Output V\nSet the V to 42').get('V'),42);eq(runs('Numeric Output V\nModulate V to 42').get('V'),42);
eq(runs('Numeric A, B\nA = 5\nIf A > 3 then\n  B = 1\nElseif A > 1 then\n  B = 2\nElse\n  B = 3\nEndif').get('B'),1);eq(runs('Numeric A, B\nIf A > 3 then B = 1 else B = 3').get('B'),3);
eq(runs('Numeric I, T\nFor I = 1 to 10 step 3\n  T = T + I\nNext I').get('T'),22);eq(runs('Numeric I\nWhile I < 5\n  I = I + 1\nEndwhile').get('I'),5);eq(runs('Numeric I\nRepeat\n  I = I + 1\nUntil I >= 4').get('I'),4);
eq(runs('Numeric M, S\nM = 3\nSelect Case M\nCase 1, 2\n  S = 10\nCase 3 thru 5\n  S = 20\nCase else\n  S = 30\nEndselect').get('S'),20);eq(runs('Numeric T[4], I, R\nFor I = 1 to 4\n  T[I] = I * 2\nNext I\nR = T[3]').get('R'),6);
eq(runs('String A\nA = left("Zone 5", 4)').get('A'),'Zone');eq(value('length("Zone 5")'),6);
// ---- The clock. Script counts Sunday as day 1, a block counts Monday as 1.
eq(value('Weekday'),2);eq(value('Hour'),10);eq(value('TOD'),600);eq(value('Month'),12);eq(value('DayOfYear'),355);eq(value('Weekday is Monday'),1);eq(value('TOD is between 7:00am and 5:30pm'),1);eq(value('TOD > 6:00pm'),0);
// ---- Lines are states: the program stays on a line until Goto
{const t='Numeric Input Call\nNumeric Output Pump\nNumeric N\nLine Off\n  Turn off the Pump\n  If Call is On then Goto Run\nLine Run\n  Turn on the Pump\n  N = N + 1\n  If TS >= 3 and Call is Off then Goto Off',r=runs(t,12,{watch:'Pump',put:k=>({Call:k>=2&&k<4?1:0})});eq(r.log.slice(0,2),[0,0]);eq(r.log[3],1);eq(r.log[4],1,'the lowest running time holds it');eq(r.log[11],0);}
eq(runs('Numeric A\nLine One\n  A = 1\n  If TS > 2 then Goto Two\nLine Two\n  A = 2',6,{watch:'A'}).log.at(-1),2);
{const r=runs('Numeric A\nA = A + 1\nWait 3\nA = A + 10',6,{watch:'A'});eq(r.log.slice(0,3),[1,1,1],'Wait holds the program');ok(r.log[4]>=11);}
{const r=runs('Numeric A\nA = A + 1',5,{watch:'A'});eq(r.log,[1,2,3,4,5],'Looping runs in every scan');const f=runs('Numeric A\nA = A + 1',5,{watch:'A',flow:'Fallthru'});eq(f.log,[1,1,1,1,1],'Fallthru runs once');eq(f.rt.status,'Idle');}
// ---- Halts: it says what went wrong and does not lock up the page
{const r=runs('Numeric A, B\nA = 1 / B');eq(r.rt.status,'Halted');ok(/zero/.test(r.rt.error));}{const t=Date.now(),r=runs('Numeric A\nWhile 1 = 1\n  A = A + 1\nEndwhile');eq(r.rt.status,'Halted');ok(Date.now()-t<3000,'an endless loop stops quickly');}
{const r=runs('Numeric T[3], A\nA = T[7]');eq(r.rt.status,'Halted');}
// ---- What Check finds
for(const [t,w]of [['Fan = 1','not declared'],['Numeric Input A\nA = 1','only be read'],['Numeric Output A\nNumeric B\nB = A','only be written'],['Numeric A\nIf A > 1 then\n  A = 2','Endif'],['Numeric A\nA = (1 + 2',')'],['Numeric A\nA = 1 +','too early'],['Numeric A\nGoto Nowhere','Nowhere'],['Numeric A, a','declared twice'],['Numeric If','Script word'],['Numeric Hour','already means'],['Numeric A\nNext','nothing to close'],['Line A\nLine A','two lines'],['Numeric A\nTurn A','Turn on or Turn off'],['String A\nA = "x','closing quote'],['Arg 1 X','function']])ok(why(t).includes(w),t+' → '+why(t));
// ---- The debugger stops where Stop is and steps one statement at a time
{const c=good('Numeric A\nA = 1\nStop\nA = 2\nA = 3'),rt=S.start(c,{now:MON});let at=0;rt.debug={paused:false,steps:0};S.scan(rt,{now:MON,stopped:l=>at=l});eq(at,3);ok(rt.debug.paused);eq(rt.vars.get('a'),1);const step=()=>{rt.debug.steps=1;S.scan(rt,{now:MON,stopped(){}});return [rt.at,rt.vars.get('a')];};eq(step(),[4,1],'a step marks the next line');eq(step(),[5,2],'and the next step runs it');}
{const r=runs('Numeric A\nA = 1\nStop\nA = 2');eq(r.get('A'),2,'outside the debugger Stop does nothing');}
// ---- Functions
{const f=good('Arg 1 T\nArg 2 H\nNumeric R\nR = T + H / 10\nReturn R','function'),v=[70,50];eq(S.call(f,v.map(x=>({get:()=>x,set(){}})),{now:MON}),75);const g=good('Arg 1 X\nX = X * 2\nReturn 0','function');let x=4;S.call(g,[{get:()=>x,set:q=>x=q}],{now:MON});eq(x,8,'an argument can be changed');}
// ---- Any text is read without a crash, and every color stays inside its line
let seed=7;const rnd=m=>(seed=seed*16807%2147483647)%m,BITS=['If','then','A','B','=','(',')','\n','Line','Goto','1','"x','\'y','Turn on','Endif','For','to','Next','^','-','[','Select Case','Numeric ','é','is','not','10:00am','&','~'];
for(let k=0;k<1500;k++){const t=[...Array(rnd(30))].map(()=>BITS[rnd(BITS.length)]).join(rnd(2)?' ':'');S.compile(t);const lines=t.split('\n');n++;S.paint(t).forEach((r,q)=>{let at=0;for(const [c,l]of r){assert.ok(c>=at&&c+l<=lines[q].length,t);at=c+l;}});}
console.log('EBO script passed: '+n+' checks.');
