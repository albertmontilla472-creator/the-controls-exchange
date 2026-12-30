// The rules of a BACnet output with sixteen slots. No page in here, so the test can ask it directly.
const Rack=(()=>{
 // again: writes its value again and again, as a program does. The others write once.
 const WRITERS={
  smoke:{name:'Smoke control',slot:2},
  safety:{name:'Equipment safety',slot:5},
  clock:{name:'Minimum on time',slot:6,own:true},
  tool:{name:'Second tool',slot:7},
  operator:{name:'Operator',slot:8},
  demand:{name:'Demand limit',slot:9,again:true},
  program:{name:'Program',slot:10,again:true},
  schedule:{name:'Schedule',slot:16,again:true}
 },ORDER=Object.keys(WRITERS),SLOTS={1:['Life safety',', manual'],2:['Life safety',', auto'],5:['Critical',' equipment'],6:['Minimum',' on/off'],8:['Operator']},NAMED=[1,2,5,6,8];
 const make=()=>({slots:Array(17).fill(null),fallback:0,starter:'auto',away:false,hold:0,left:0,held:0,want:{},at:Object.fromEntries(ORDER.map(k=>[k,WRITERS[k].slot])),turn:0});
 const top=s=>{for(let n=1;n<=16;n++)if(s.slots[n])return n;return 0;},value=s=>{const n=top(s);return n?s.slots[n].v:s.fallback;};
 // what the controller sends to the starter. Out of service keeps the last state.
 function settle(s,before){
  const now=value(s);
  if(s.hold&&!before&&now&&!s.left){s.left=s.hold;s.slots[6]={v:1,by:'clock'};}
  if(!s.away)s.held=now;return s;
 }
 function put(s,by,v,slot=s.at[by]){const before=value(s);s.want[by]=v;s.slots[slot]=v===null?null:{v,by};return settle(s,before);}
 function empty(s,slot){const before=value(s),c=s.slots[slot];s.slots[slot]=null;if(c&&!WRITERS[c.by].again&&s.at[c.by]===slot)s.want[c.by]=null;return settle(s,before);}
 // another slot for a writer. Its old card stays, as at a real point: nobody releases it by itself.
 function move(s,by,slot){const before=value(s),v=s.want[by]??null;s.at[by]=slot;if(v===null)return s;s.slots[slot]={v,by};return settle(s,before);}
 // one round: the next writer that repeats itself writes again. Returns who wrote over somebody else.
 function round(s){
  const list=ORDER.filter(k=>WRITERS[k].again&&(s.want[k]??null)!==null);if(!list.length)return null;const by=list[s.turn++%list.length],slot=s.at[by],old=s.slots[slot],v=s.want[by];
  if(old&&old.by===by&&old.v===v)return null;const before=value(s);s.slots[slot]={v,by};settle(s,before);return {by,slot,over:old};
 }
 function second(s){if(!s.left)return false;s.left--;if(!s.left){const before=value(s);if(s.slots[6]?.by==='clock')s.slots[6]=null;settle(s,before);}return true;}
 function restart(s){s.slots=Array(17).fill(null);s.left=0;for(const k of ORDER)if(!WRITERS[k].again)s.want[k]=null;s.held=s.fallback;s.turn=0;return s;}
 const runs=s=>s.starter==='hand'?1:s.starter==='off'?0:s.away?s.held:value(s);
 const word=v=>v?'On':'Off',the=k=>(/^(smoke|safety)$/.test(k)?'':'the ')+WRITERS[k].name[0].toLowerCase()+WRITERS[k].name.slice(1);
 function says(s){
  const n=top(s),c=n&&s.slots[n],run=runs(s),fan=run?'The fan runs.':'The fan stands still.';
  if(s.starter!=='auto')return `The switch at the starter is in ${s.starter==='hand'?'Hand':'Off'}. ${fan} The slots say ${word(value(s))}, but they do not reach the fan now.`;
  if(s.away)return `The output is out of service. The slots say ${word(value(s))}, and the fan stays as it was. ${fan}`;
  if(!n)return `All sixteen slots are empty. The fallback value is in command: ${word(s.fallback)}. ${fan}`;
  const more=s.slots.filter((x,i)=>x&&i>n&&x.v!==c.v).length;
  return `Slot ${n} is in command: ${the(c.by)} says ${word(c.v)}. ${fan}${more?` ${more<5?['','One card','Two cards','Three cards','Four cards'][more]:more+' cards'} below ${more===1?'says':'say'} ${word(!c.v)} and ${more===1?'has':'have'} to wait.`:''}`;
 }
 return {WRITERS,ORDER,SLOTS,NAMED,make,top,value,put,empty,move,round,second,restart,runs,says,word,the};
})();
