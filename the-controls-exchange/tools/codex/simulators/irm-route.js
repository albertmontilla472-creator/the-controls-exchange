// Draws links the way a wire sheet does: right angles on a grid of G pixels, around blocks, one shared trunk for each output. Shared by every simulator.
const WireRouter=(()=>{
 // blocks: [{x,y,w,h}] in pixels. wires: [{id,source,x1,y1,x2,y2}] from the right edge of a block to the left edge of another.
 // clear: also keep corners and ends of different outputs apart, for diagrams with little room, where wires that touch would look connected.
 // Returns a Map of id -> list of [x,y] points.
 function route(blocks,wires,G=15,clear=false){
  let maxX=0,maxY=0;for(const b of blocks){maxX=Math.max(maxX,b.x+b.w);maxY=Math.max(maxY,b.y+b.h);}
  const cols=Math.ceil(maxX/G)+6,rows=Math.ceil(maxY/G)+6,size=cols*rows,wall=new Uint8Array(size),lineH=new Int32Array(size),lineV=new Int32Array(size),bend=new Int32Array(size);
  for(const b of blocks)for(let r=Math.floor(b.y/G);r<Math.ceil((b.y+b.h)/G);r++)for(let c=Math.floor(b.x/G);c<Math.ceil((b.x+b.w)/G);c++)if(r>=0&&c>=0)wall[r*cols+c]=1;
  const cost=new Float32Array(size*4),from=new Int32Array(size*4),seen=new Int32Array(size*4);let stamp=0;
  const names=new Map(),result=new Map(),step=[1,-1,cols,-cols];
  const done=[],order=[...wires].sort((a,b)=>(Math.abs(a.x2-a.x1)+Math.abs(a.y2-a.y1))-(Math.abs(b.x2-b.x1)+Math.abs(b.y2-b.y1)));
  for(const w of order){
   if(!names.has(w.source))names.set(w.source,names.size+1);const me=names.get(w.source);
   const c1=Math.round(w.x1/G),r1=Math.floor(w.y1/G),c2=Math.round(w.x2/G)-1,r2=Math.floor(w.y2/G),start=r1*cols+c1,goal=r2*cols+Math.max(0,c2);
   const path=search(start,goal,c2,r2,me);done.push({w,me,start,goal,c2,r2,path});if(path)mark(path,me);
  }
  // Outputs that still touch another one get out of each other's way. All wires of an output move together, so they keep one trunk.
  if(clear)for(let turn=0;turn<6;turn++){
   let moved=false;
   for(let me=1;me<=names.size;me++){
    const mine=done.filter(e=>e.me===me&&e.path),old=mine.map(e=>e.path),score=()=>mine.reduce((s,e)=>s+touching(e.path,me),0);
    for(const a of [lineH,lineV,bend])a.fill(0);for(const o of done)if(o.me!==me&&o.path)mark(o.path,o.me);const was=score();if(!was)continue;
    for(const e of mine){e.path=search(e.start,e.goal,e.c2,e.r2,me)||e.path;mark(e.path,me);}
    if(old.some((p,k)=>p.join()!==mine[k].path.join()))moved=true;
   }
   if(!moved)break;
  }
  for(const {w,path,start,goal} of done){
   const cells=path||[start,goal],points=[[w.x1,w.y1]];
   for(const cell of cells)points.push([(cell%cols)*G+G/2,Math.floor(cell/cols)*G+G/2]);
   points.push([w.x2,w.y2]);
   result.set(w.id,squeeze(path?points:[[w.x1,w.y1],[(points[1][0]),w.y1],[points[1][0],w.y2],[w.x2,w.y2]]));
  }
  return result;
  function mark(path,me){for(let k=0;k<path.length;k++){const a=path[k-1],b=path[k],n=path[k+1];if(a===undefined||n===undefined||Math.abs(b-a)===1||Math.abs(n-b)===1)lineH[b]=lineH[b]&&lineH[b]!==me?-1:me;if((a!==undefined&&Math.abs(b-a)!==1)||(n!==undefined&&Math.abs(n-b)!==1))lineV[b]=lineV[b]&&lineV[b]!==me?-1:me;if(a!==undefined&&n!==undefined&&Math.abs(b-a)!==Math.abs(n-b))bend[b]=me;}
  }
  // What a step from cell to next costs when it touches the wire of another output.
  function clash(cell,dir,d,next,me){
   const other=v=>v&&v!==me,at=(a,k)=>k>=0&&k<size?a[k]:0;let g=(other(d<2?lineH[next]:lineV[next])?60:0)+(other(bend[next])?60:0);
   if(d!==dir)g+=(other(lineH[cell])||other(lineV[cell])?60:0)+(other(at(dir<2?lineH:lineV,cell+step[dir]))?25:0)+(other(at(d<2?lineH:lineV,cell-step[d]))?25:0);return g;
  }
  function touching(path,me){let dir=0,sum=0;for(let k=1;k<path.length;k++){const d=step.indexOf(path[k]-path[k-1]);sum+=clash(path[k-1],dir,d,path[k],me);dir=d;}return sum;}
  function search(start,goal,c2,r2,me){
   if(start<0||start>=size||goal<0||goal>=size)return null;
   stamp++;const heap=[],keys=[];
   const push=(key,f)=>{let k=heap.length;heap.push(f);keys.push(key);while(k){const p=(k-1)>>1;if(heap[p]<=heap[k])break;swap(p,k);k=p;}};
   const swap=(a,b)=>{const h=heap[a],y=keys[a];heap[a]=heap[b];keys[a]=keys[b];heap[b]=h;keys[b]=y;};
   const pop=()=>{const key=keys[0],h=heap.pop(),y=keys.pop();if(heap.length){heap[0]=h;keys[0]=y;let k=0;for(;;){let m=2*k+1;if(m>=heap.length)break;if(m+1<heap.length&&heap[m+1]<heap[m])m++;if(heap[k]<=heap[m])break;swap(k,m);k=m;}}return key;};
   const guess=cell=>Math.abs(cell%cols-c2)+Math.abs(Math.floor(cell/cols)-r2);
   cost[start*4]=0;seen[start*4]=stamp;from[start*4]=-1;push(start*4,guess(start));let best=-1,left=clear?250000:60000;
   while(heap.length&&left--){
    const key=pop(),cell=key>>2,dir=key&3,base=cost[key];
    if(cell===goal){best=key;break;}
    const col=cell%cols;
    for(let d=0;d<4;d++){
     if((d^1)===dir)continue;if(d===0&&col===cols-1||d===1&&col===0)continue;
     const next=cell+step[d];if(next<0||next>=size||(wall[next]&&next!==goal))continue;
     const along=d<2?lineH[next]:lineV[next],cross=d<2?lineV[next]:lineH[next];
     let g=base+1+(d===dir?0:4)+(along===me?-0.4:along&&!clear?14:0)+(cross&&cross!==me?1.5:0);
     if(d!==dir){const turn=d<2?lineV[cell]:lineH[cell],other=d<2?lineH[cell]:lineV[cell];if(!clear&&((turn&&turn!==me)||(other&&other!==me)))g+=10;}
     if(clear)g+=clash(cell,dir,d,next,me);
     if(next===goal&&d!==0)g+=d===1?40:4;
     const at=next*4+d;if(seen[at]===stamp&&cost[at]<=g)continue;
     seen[at]=stamp;cost[at]=g;from[at]=key;push(at,g+guess(next)*0.6);
    }
   }
   if(best<0)return null;
   const path=[];for(let k=best;k>=0;k=from[k])path.push(k>>2);return path.reverse();
  }
 }
 // Drop the points in the middle of straight runs.
 function squeeze(points){
  const out=[];for(const p of points){const a=out[out.length-2],b=out[out.length-1];if(b&&b[0]===p[0]&&b[1]===p[1])continue;if(a&&((a[0]===b[0]&&b[0]===p[0])||(a[1]===b[1]&&b[1]===p[1])))out.pop();out.push(p);}
  return out;
 }
 // An SVG path with rounded corners.
 function draw(points,radius=5){
  let d='M'+points[0].join(' ');
  for(let k=1;k<points.length-1;k++){const [a,b,c]=[points[k-1],points[k],points[k+1]],toward=(p,q)=>{const len=Math.hypot(q[0]-p[0],q[1]-p[1])||1,r=Math.min(radius,len/2);return [p[0]+(q[0]-p[0])/len*r,p[1]+(q[1]-p[1])/len*r];};d+='L'+toward(b,a).join(' ')+'Q'+b.join(' ')+' '+toward(b,c).join(' ');}
  return d+'L'+points[points.length-1].join(' ');
 }
 return {route,draw,squeeze};
})();
