# Turns the renders into the site's pictures: the opened plant, its covers as a second picture, and one strip for each fan (eight positions and a blurred one).  pics.py <folder of the renders> <out folder>
import sys,json,os,glob,math; import numpy as np; from PIL import Image,ImageDraw,ImageFilter
src,out=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/'; os.makedirs(out,exist_ok=True); sc=json.load(open('out/scene-base.json')); M=sc['M']; S3=sc['spot3']; total=0
base,closed=(Image.open(src+n+'.png').convert('RGBA') for n in ('base','closed')); W,H=base.size; u=W/800
at=lambda x,y,z:tuple(sum(a*b for a,b in zip(M[i],(x,y,z,1)))/sum(a*b for a,b in zip(M[2],(x,y,z,1)))*u for i in (0,1))
def save(im,name,q=86,aq=92):
    global total; p=f'{out}water-plant-{name}.webp'; im.save(p,quality=q,alpha_quality=aq,method=6); s=os.path.getsize(p); total+=s; print(name,im.size,s)
def hull(P):
    P=sorted(set(P)); c=lambda o,a,b:(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]); L=[]; U=[]
    for p in P:
        while len(L)>1 and c(L[-2],L[-1],p)<=0: L.pop()
        L.append(p)
    for p in P[::-1]:
        while len(U)>1 and c(U[-2],U[-1],p)<=0: U.pop()
        U.append(p)
    return L[:-1]+U[:-1]
box=lambda x0,y0,z0,x1,y1,z1:hull([at(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)])
smooth=lambda t:t*t*(3-2*t); ramp=lambda n,a,b:smooth(np.clip((np.arange(n)-a)/(b-a),0,1)); FADE=(1-ramp(W,772*u,798*u))[None,:]*(1-ramp(H,440*u,455.5*u))[:,None]
def fade(im):
    k=np.asarray(im,float).copy(); k[...,3]*=FADE; return Image.fromarray(k.round().astype('uint8'),'RGBA')
half=lambda im:im.resize((1000,round(1000*H/W)),Image.LANCZOS)
b=fade(base); save(b,'2000',84); save(half(b),'1000',86)
# ---- covers: the closed picture where something can be taken off, with holes for the displays that the page draws in front
m=Image.new('L',(W,H)); d=ImageDraw.Draw(m); arc=lambda y,z,r,x0,x1,a0,a1:hull([at(x,y+r*math.cos(math.radians(a)),z+r*math.sin(math.radians(a))) for x in (x0,x1) for a in range(a0,a1+1,2)])
TX,TZ=154,91; d.polygon(box(44.4,201.6,20,263.6,351.4,164),fill=255); d.polygon(hull([at(TX+r*math.cos(math.radians(a)),y,TZ+r*math.sin(math.radians(a))) for r,y in ((67,350.4),(66,378.4)) for a in range(0,360,6)]),fill=255)
d.polygon(box(443.4,202.4,8,664.4,289.2,87.2),fill=255); d.polygon(arc(28,112,16.8,224.5,347.5,37,129),fill=255); d.polygon(arc(57,72,12.9,290.5,355.5,31,121),fill=255)
for p,q,r,_ in sc['runs']:
    R=r+(1.5 if r in (4.31,3.31) else 1 if r<3 else 0)+.35; k=0 if p[0]!=q[0] else 1; lo,hi=sorted((p[k],q[k])); lo-=.8; hi+=.8
    d.polygon(box(lo,p[1]-R,p[2]-R*.2,hi,p[1]+R,p[2]+R) if k==0 else box(p[0]-R,lo,p[2]-R*.2,p[0]+R,hi,p[2]+R),fill=255)
m=m.filter(ImageFilter.GaussianBlur(1.2*u/2.5)); d=ImageDraw.Draw(m); x,y,z,r=S3['dialcoil']; d.polygon([at(x+r*1.08*math.cos(a/8*math.pi),y+r*1.08*math.sin(a/8*math.pi),z) for a in range(16)],fill=0); x,y,z=S3['dp']; d.polygon([at(x+a*4.9,y+e*2.6,z) for a,e in ((-1,-1),(1,-1),(1,1),(-1,1))],fill=0); x,y,z=S3['panel']; d.polygon([at(x+a,y+e,z) for a,e in ((-.8,-.8),(18.6,-.8),(18.6,13.6),(-.8,13.6))],fill=0)
A=np.asarray(closed,float); c=A.copy(); c[...,3]=A[...,3]*np.asarray(m,float)/255; c=fade(Image.fromarray(c.round().astype('uint8'),'RGBA')); save(c,'covers-2000',84); save(half(c),'covers-1000',86)
# ---- the two fans
for key,name in (('fan','tower-fan'),('plug','supply-fan')):
    f=[np.asarray(Image.open(p).convert('RGBA'),float) for p in sorted(glob.glob(f'seq/{key}*.png'))]; assert len(f)==8; f.append(np.mean(f,0)); h,w=f[0].shape[:2]; s=Image.new('RGBA',(w,h*9))
    for i,im in enumerate(f): s.paste(Image.fromarray(im.round().astype('uint8'),'RGBA'),(0,i*h))
    save(s,name,84)
# ---- what the page needs: camera, places, water, openings.  Order of the runs: see chilled(), condenser() and ahu() in plant.py
KEYS=['chwr head']+['chwr all']*5+['chws all']*4+['chws head']+['cws cwp']*3+['cwr cwp']*3+['chws coil']+['chwr coil']*3; assert len(KEYS)==len(sc['runs']),len(sc['runs'])
runs=[[*k.split(),r,p[2],*[[a[:2],e[:2]] for a,e in V]] for k,(p,q,r,V) in zip(KEYS,sc['runs']) if V]; n=lambda v:[round(q,2) for q in v]
json.dump({'M':M,'areas':sc['areas'],'spot3':{k:n(v) for k,v in S3.items() if k in ('panel','cplcw','cplch','dialbyp','dialcoil','fm','dp','bas','vct','vp','noz')},'runs':runs,'open':sc['open']},open('out/site.json','w'),separators=(',',':')); print('total',total,'site',os.path.getsize('out/site.json'))
