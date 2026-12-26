// Runs the example of every Help page of the QronoX simulator and compares it with the results that the page promises. node test-qx-help.mjs
import fs from 'node:fs';
const read=f=>fs.readFileSync(new URL(f+'.js',import.meta.url),'utf8');globalThis.document={addEventListener(){},createElement(){return {};},createElementNS(){return {};}};globalThis.localStorage={getItem(){return null;},setItem(){}};
const L=new Function(['irm-icons', 'wb-core', 'qx-types', 'qx-parse', 'qx-lib', 'qx-graph', 'qx-compile', 'qx-io', 'qx-plc', 'qx-icons', 'qx-state', 'qx-online', 'qx-assist', 'qx-text', 'qx-nets', 'qx-cfc', 'qx-sfc', 'qx-programs', 'qx-help'].map(read).join('\n')+';return {H:QxHelp,Lib:QxLib,G:QxGraph,St:QxState}')();
L.St.take(L.St.blank('x'));const H=L.H;let bad=0,ok=0;const fail=(...a)=>{bad++;console.log('FAIL',...a);};
for(const p of H.P.values()){
 for(const s of p.see||[])if(!H.P.has(s))fail(p.id,'link to',s);
 if(!p.ex)continue;let r;try{r=H.runner(p);}catch(e){fail(p.id,e.message);continue;}
 if(r.plc.app.msgs.length)fail(p.id,r.plc.app.msgs.map(m=>m.lvl+m.code+' '+m.text).join('|').slice(0,200));
 for(const [set,s,see]of p.ex.do){try{if(set==='power')r.plc.powerCycle();else r.set(set);r.go(s);for(const [e,v]of Object.entries(see)){let t=r.text(e),good=v[0]==='~'?Math.abs(Number(r.read(e))-Number(v.slice(1)))<=Math.max(.6,Math.abs(v.slice(1))*.02):t===v;if(good)ok++;else fail(p.id,e,'is',t,'wanted',v);}}catch(e){fail(p.id,e.message);}}
 if(p.ex.wave)try{const w=H.wave(p);if(w.sig.some(q=>new Set(q.v).size<2))fail(p.id,'flat signal',w.sig.filter(q=>new Set(q.v).size<2).map(q=>q.e));}catch(e){fail(p.id,'wave',e.message);}
}
for(const k of [...Object.keys(L.Lib.FB),...Object.keys(L.Lib.FN),...Object.keys(L.G.OPS)])if(!H.has(k))fail('no page for',k);
for(const p of H.P.values())if(!p.say||!p.title)fail('no text on',p.id);
for(const [q,want]of [['on delay','TON'],['off delay timer','TOF'],['scaling','LIN_TRAFO'],['deadband','HYSTERESIS'],['latch','SR'],['rung','LD'],['4-20','#milliamp'],['override','#values'],['counter','CTU'],['breakpoint','#debug'],['average','STATISTICS_REAL']])if(!H.find(q).slice(0,4).some(p=>p.id===want))fail('search',q,'gives',H.find(q).slice(0,4).map(p=>p.id).join());
console.log(H.P.size+' QronoX Help pages, '+ok+' results of their examples right'+(bad?', '+bad+' failed':''));process.exitCode=bad?1:0;
