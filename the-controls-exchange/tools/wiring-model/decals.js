// The few printed faces of the wiring devices, drawn as SVG and saved as PNG. Every other word on a device is written by the page. Units are the units of the drawing.
const {chromium}=require('playwright'),fs=require('fs');
const mark=(x,y,s,c,t='#e8362a')=>`<g transform="translate(${x} ${y}) scale(${s/128})" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M83 25H47L23 49V79L47 103H83" stroke="${c}" stroke-width="14"/><path d="M76 47L108 79M108 47L76 79" stroke="${t}" stroke-width="11"/></g>`;
const T=(x,y,s,c,t,o='')=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" ${o}>${t}</text>`,mid='text-anchor="middle"',b='font-weight="700"',INK='#20262b',PALE='#f1f3f4';
const pol=(r,a)=>[50+r*Math.sin(a*Math.PI/180),50-r*Math.cos(a*Math.PI/180)].map(q=>q.toFixed(2)).join(' ');
const quarter=()=>{let o='';for(let i=0;i<=9;i++)o+=`<path d="M${pol(i%3?41:38,-45+i*10)}L${pol(46,-45+i*10)}" stroke="${PALE}" stroke-width="${i%3?1:1.8}"/>`;return o;};
const dial=()=>[['OFF',-72],['V~',-36],['V⎓',0],['Ω',36],['mA',72]].map(([t,a])=>{const [x,y]=pol(43,a).split(' ').map(Number);return t==='V⎓'?T(x,y+3.4,10,PALE,'V',b+' '+mid)+`<path d="M${x-5} ${y-7.2}h10" stroke="${PALE}" stroke-width="1.2"/><path d="M${x-5} ${y-4.8}h2.4M${x-1.2} ${y-4.8}h2.4M${x+2.6} ${y-4.8}h2.4" stroke="${PALE}" stroke-width="1.1"/>`:T(x,y+3.6,t==='OFF'?8:10,PALE,t,b+' '+mid);}).join('');
const caution='<path d="M12 3L22.4 21H1.6z" fill="none" stroke="#17191b" stroke-width="1.8"/>'+T(12,19,12,'#17191b','!',b+' '+mid);
const D={
 mkd:[24,24,mark(0,0,24,'#dfe4e7')], mkl:[24,24,mark(0,0,24,'#4a5158')],
 quarter:[100,100,quarter()], dial:[100,100,dial()], dmm:[120,20,mark(0,-1,21,PALE)+T(26,14.4,12.5,PALE,'MULTIMETER',b)],
 jacks:[140,14,T(26,11,10.5,PALE,'mA',b+' '+mid)+T(70,11,10.5,PALE,'COM',b+' '+mid)+T(114,11,10.5,'#ff8d80','V Ω',b+' '+mid)],
 volts:[70,24,`<rect width="70" height="24" rx="2" fill="#e3b21f"/><g transform="translate(1.5 .6) scale(.94)">${caution}</g>`+T(27,17,14,'#17191b','120 V',b)],
 ringdial:[60,60,[-120,-80,-40,0,40,80,120].map(a=>{const p=(r)=>`${(30+r*Math.sin(a*Math.PI/180)).toFixed(2)} ${(30-r*Math.cos(a*Math.PI/180)).toFixed(2)}`;return `<path d="M${p(20)}L${p(25)}" stroke="${PALE}" stroke-width="1.6"/>`;}).join('')],
};
(async()=>{const br=await chromium.launch(),meta={};await Promise.all(Object.entries(D).map(async([n,[w,h,svg]])=>{const S=6,p=await br.newPage({viewport:{width:w*S,height:h*S}});await p.setContent(`<style>*{margin:0}body{background:transparent}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w*S}" height="${h*S}" viewBox="0 0 ${w} ${h}" font-family="'Liberation Sans','DejaVu Sans',Arial,sans-serif">${svg}</svg>`);await p.screenshot({path:__dirname+'/tex/'+n+'.png',omitBackground:true});meta[n]=[w,h];await p.close();}));fs.writeFileSync(__dirname+'/tex/meta.json',JSON.stringify(meta));await br.close();})();
