// decals.js [theme]: draws the flat art of the circuit board (color, height, gold) and the printed faces of its parts into tex/.
const {chromium}=require('playwright'),fs=require('fs');
const {W,H,lanes}=JSON.parse(fs.readFileSync('art.json')),S=16;
const mark=(x,y,s,c,t)=>`<g transform="translate(${x} ${y}) scale(${s/128})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M83 25H47L23 49V79L47 103H83" stroke="${c}" stroke-width="17"/><path d="M76 49L107 80M107 49L76 80" stroke="${t}" stroke-width="15"/></g>`;
const T=(x,y,s,c,t,o='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" font-weight="700" ${o}>${t}</text>`;
// y runs down here; board units
const mcu={x:100,y:5,w:24,h:24,n:9,p:2.35},buf={x:58,y:5.4,w:20,h:23.2};
const pinY=i=>mcu.y+mcu.h/2+(i-(mcu.n-1)/2)*mcu.p, pinX=i=>mcu.x+mcu.w/2+(i-(mcu.n-1)/2)*mcu.p;
const ways=[]; const add=(d,w=1.15)=>ways.push([d,w]);
// five lanes: in from the left, through a resistor, into the buffer; the top lane has a meander so that all are equally long
lanes.forEach((y,i)=>{const m=i===0?`H8 l2 -2 v-3 q0 -1.6 1.6 -1.6 q1.6 0 1.6 1.6 v3 q0 1.6 1.6 1.6 q1.6 0 1.6 -1.6 v-3 q0 -1.6 1.6 -1.6 q1.6 0 1.6 1.6 v3 q0 1.6 1.6 1.6 q1.6 0 1.6 -1.6 v-1 l2 2`:'';add(`M-2 ${y}H41`);add(`M46 ${y}H57`);});
// buffer to controller: five ways fan in
const mid=[2,3,4,5,6];lanes.forEach((y,i)=>{const t=pinY(mid[i]),dx=Math.abs(t-y),x=88-(Math.abs(i-2))*.1;add(`M79 ${y}H${(91-dx-Math.abs(2-i)*1.2).toFixed(2)}L${(91-Math.abs(2-i)*1.2).toFixed(2)} ${t}H99`);});
// controller to crystal, capacitors, lamps
add(`M125 ${pinY(1)}H131L133.5 ${pinY(1)-2.5}H137`);add(`M125 ${pinY(3)}H133L136 ${pinY(3)-0}H150L152 ${pinY(3)-2}V11`);
add(`M125 ${pinY(5)}H152L154.6 ${pinY(5)-2.4}`);add(`M125 ${pinY(6)}H134L139 ${pinY(6)+5}V27`);add(`M125 ${pinY(7)}H129L134 ${pinY(7)+5}H210.6L214.4 27.6`);
add(`M${pinX(7)} 30V32.2H196`,1.15);add(`M${pinX(1)} 4V1.8H90L87 -1`);add(`M${pinX(4)} 4V1.8H190L197 8.6H214`);add(`M${pinX(6)} 4V3.4`);
add('M221 7.6H226L228 9.6V24L226 26.4H221',1.15);add('M221 17H228');add('M167 26V30');
const vias=[[90,30],[94,5],[87,30.5],[131,30.5],[135,17],[156,6],[156,31],[190,6.5],[196,32.2],[202,6],[204,27],[206.6,22.6],[52,31.5],[52,2.5],[35,30.5],[20,30.5],[5,30.5],[232,17],[186,31.5],[160,3.5]];
const pads=[];const pad=(x,y,w,h,r=.3)=>pads.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`);
lanes.forEach(y=>{pad(39.6,y-1.45,2.6,2.9);pad(45,y-1.45,2.6,2.9);pad(54.6,y-.85,3.8,1.7);pad(77.6,y-.85,3.8,1.7);});
for(let i=0;i<mcu.n;i++){pad(96,pinY(i)-.65,4,1.3);pad(124,pinY(i)-.65,4,1.3);pad(pinX(i)-.65,1.2,1.3,4);pad(pinX(i)-.65,28.8,1.3,4);}
pad(136,6.2,3,5.4);pad(151,6.2,3,5.4);[[137.6,24],[144.6,24]].forEach(([x,y])=>{pad(x-1.6,y-.2,3.2,2.6);pad(x-1.6,y+4.4,3.2,2.6);});
pad(155.6,15,4,4);pad(167.6,15,4,4);pad(185.4,13.4,9,9.4);[14.2,18,21.8].forEach(y=>pad(197.8,y-1.1,4,2.2));
[7.6,17,26.4].forEach(y=>{pad(213,y-1.5,2.6,3);pad(219.6,y-1.5,2.6,3);});
const pts=[[176,31],[180,31],[184,31]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.25"/>`).join('');
const C=JSON.parse(fs.readFileSync('themes.json'))[process.argv[2]||'cx'],RED=C.paint,GAP=C.gap,LT=C.lane,GOLD='#e2b45c',SILK=C.print;
const strokes=(c,extra)=>ways.map(([d,w])=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w+extra}" stroke-linejoin="round" stroke-linecap="round"/>`).join('');
const grow=(c,g)=>pads.map(q=>q.replace('/>',` fill="${c}" ${g?`stroke="${c}" stroke-width="${g}"`:''}/>`)).join('')+`<g fill="${c}" ${g?`stroke="${c}" stroke-width="${g}"`:''}>${pts}</g>`;
const via=(c,r)=>vias.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
const silk=`<g fill="none" stroke="${SILK}" stroke-width=".5"><path d="M37.6 3.4V30.6M49.6 3.4V30.6"/><path d="M134.6 4.6H155.4V13.2H134.6z"/><circle cx="163.6" cy="17" r="7.6"/><circle cx="177.8" cy="12.6" r="5.4"/></g><circle cx="96.4" cy="3.4" r=".9" fill="${SILK}"/><circle cx="55" cy="3.6" r=".9" fill="${SILK}"/>`+T(208.6,9.4,4.6,SILK,'PWR','text-anchor="end"').replace('208.6','211')+T(211,18.8,4.6,SILK,'TX','text-anchor="end"')+T(211,28.2,4.6,SILK,'RX','text-anchor="end"')+T(188,29.8,3.6,SILK,'')+T(143,20.6,3.4,SILK,'Y1','text-anchor="middle"')+T(26,4.6,3.4,SILK,'')+T(4,31.8,3.6,SILK,'');
const screw=(c,r)=>`<circle cx="239.5" cy="17" r="${r}" fill="${c}"/>`;
const D={
 color:[W,H,`<rect width="${W}" height="${H}" fill="${RED}"/>`+strokes(GAP,1.5)+grow(GAP,1.3)+via(GAP,1.75)+screw(GAP,8.8)+strokes(LT,0)+via(LT,1.15)+grow(GOLD,0)+screw(GOLD,7.6)+via(C.hole,.5)+silk],
 height:[W,H,`<rect width="${W}" height="${H}" fill="#8c8c8c"/>`+strokes('#4a4a4a',1.5)+grow('#4a4a4a',1.3)+via('#4a4a4a',1.75)+screw('#4a4a4a',8.8)+strokes('#8c8c8c',0)+via('#8c8c8c',1.15)+grow('#7a7a7a',0)+screw('#7a7a7a',7.6)+via('#101010',.5)+silk.replaceAll(SILK,'#a8a8a8')],
 gold:[W,H,`<rect width="${W}" height="${H}" fill="#000"/>`+grow('#fff',0)+screw('#fff',7.6)],
 mcu:[24,24,`<rect width="24" height="24" fill="#23272b"/>`+mark(5.2,1.6,13.6,'#e9edf0','#ff4a3a')+T(12,19.6,3.5,'#b9c0c6','CX-9000','text-anchor="middle"')+`<circle cx="2.8" cy="21.2" r="1" fill="#15181b"/>`],
 buf:[20,23.2,`<rect width="20" height="23.2" fill="#25292d"/>`+T(10,10.4,4.5,'#c3c9ce','CX485','text-anchor="middle"')+T(10,16,3.3,'#959ca2','BUS','text-anchor="middle"')+`<circle cx="2.6" cy="2.8" r="1" fill="#14171a"/>`],
 can:[14.6,5.6,`<rect width="14.6" height="5.6" rx="2.8" fill="#cfd3d6"/>`+T(7.3,4,3.3,'#5a6167','16.000','text-anchor="middle"')],
 cap:[11,11,`<circle cx="5.5" cy="5.5" r="5.5" fill="#d9dcde"/><path d="M1.6 1.6A5.5 5.5 0 0 0 1.6 9.4z" fill="#262a2e"/>`+T(6.6,5.4,2.6,'#3a4046','100','text-anchor="middle"')+T(6.6,8,2.3,'#3a4046','35V','text-anchor="middle"')],
 res:[4.2,2.6,`<rect width="4.2" height="2.6" fill="#1c1f22"/>`+T(2.1,1.95,1.75,'#e6e9eb','330','text-anchor="middle"')],
};
(async()=>{const br=await chromium.launch(),meta={};await Promise.all(Object.entries(D).map(async([n,[w,h,svg]])=>{const s=['mcu','buf','can','cap','res'].includes(n)?28:S,p=await br.newPage({viewport:{width:Math.round(w*s),height:Math.round(h*s)}});await p.setContent(`<style>*{margin:0}body{background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w*s}" height="${h*s}" viewBox="0 0 ${w} ${h}" font-family="'Liberation Sans',Arial,sans-serif">${svg}</svg>`);await p.screenshot({path:'tex/'+n+'.png',omitBackground:true});meta[n]=[w,h];await p.close();}));fs.writeFileSync('tex/meta.json',JSON.stringify(meta));fs.writeFileSync('out/ways.json',JSON.stringify({lanes,pinY:mid.map(pinY),leds:[7.6,17,26.4]}));await br.close();})();
