# Turns the renders into the site's pictures: the opened unit, its panels as a second picture, the strips for the economizer, the supply fan and the condenser fans, and the layers for four faults.  pics.py <folder of the renders> <out folder>
import sys,json,os,glob; import numpy as np; from PIL import Image,ImageDraw,ImageFilter
src,out=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/'; os.makedirs(out,exist_ok=True); sc=json.load(open('out/scene.json')); M=sc['M']; S3=sc['spot3']; total=0
base,closed=(Image.open(src+n+'.png').convert('RGBA') for n in ('base','closed')); W,H=base.size; u=W/800
at=lambda x,y,z:tuple(sum(a*b for a,b in zip(M[i],(x,y,z,1)))/sum(a*b for a,b in zip(M[2],(x,y,z,1)))*u for i in (0,1))
def save(im,name,q=86,aq=92):
    global total; p=f'{out}rooftop-unit{"-" if name else ""}{name}.webp'; im.save(p,quality=q,alpha_quality=aq,method=6); s=os.path.getsize(p); total+=s; print(name,im.size,s)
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
smooth=lambda t:t*t*(3-2*t); ramp=lambda n,a,b:smooth(np.clip((np.arange(n)-a)/(b-a),0,1)); FADE=(ramp(W,1*u,24*u)*(1-ramp(W,770*u,799*u)))[None,:]*(1-ramp(H,(H/u-20)*u,(H/u-.5)*u))[:,None]
def fade(im):
    k=np.asarray(im,float).copy(); k[...,3]*=FADE; return Image.fromarray(k.round().astype('uint8'),'RGBA')
half=lambda im:im.resize((1000,round(1000*H/W)),Image.LANCZOS)
# ---- panels: the front of the unit, the near sides of both hoods, and the curb with its two openings
m=Image.new('L',(W,H)); d=ImageDraw.Draw(m)
d.polygon(box(-.4,19.2,83,168.4,82.2,85.6),fill=255); d.polygon(box(113,30,84,129,47,93),fill=255)
d.polygon(hull([at(x,y,z) for z in (6,78.6) for x,y in ((0,79.9),(0,35.2),(-3,35.2),(-25.6,67),(-25.6,70.4))]),fill=255); d.polygon(hull([at(x,y,z) for z in (9,75.6) for x,y in ((0,32.5),(-9.4,28.1),(-9.4,24.5),(0,19.5))]),fill=255)
for x0,x1 in ((1.6,37),(66.6,110)): d.polygon(box(x0,-.2,81,x1,14.2,84.6),fill=255)
d.polygon(box(-.4,-.3,82,168.4,19.8,85.6),fill=255)                    # rail and curb: they hide the air behind them
m=m.filter(ImageFilter.GaussianBlur(1.1*u/2.5)); A=np.asarray(closed,float); B=np.asarray(base,float); k=np.asarray(m,float)/255
# outside the panels both pictures get the light of the closed unit, otherwise an edge shows where a panel ends; the condenser fans keep theirs because their strip was made with it
g=Image.new('L',(W,H)); x0,y0,x1,y1=[round(v*u) for v in sc['areas']['fans']]; ImageDraw.Draw(g).rectangle((x0,y0,x1-1,y1-1),fill=255); g=np.maximum(np.asarray(g.filter(ImageFilter.GaussianBlur(1.2*u)),float)/255,k)[...,None]
b=fade(Image.fromarray((B*g+A*(1-g)).round().astype('uint8'),'RGBA')); save(b,'2000',84); save(half(b),'1000',86)
c=A.copy(); c[...,3]=A[...,3]*k; c=fade(Image.fromarray(c.round().astype('uint8'),'RGBA')); save(c,'covers-2000',84); save(half(c),'covers-1000',86)
left=np.abs(A[...,:3]-B[...,:3]).max(2)*(A[...,3]>200)*(1-k)*FADE; Image.fromarray(np.clip(left*4,0,255).astype('uint8')).save('out/left.png'); print('outside the panels: largest difference',left.max().round(),'pixels over 24:',int((left>24).sum()))
# ---- strips: the economizer from closed to open, one gap of each wheel in eight steps and a blurred picture for full speed
def frames(n): return [Image.open(p).convert('RGBA') for p in sorted(glob.glob(f'seq/{n}*.png'))]
def mean(f):                                                          # average with the transparency taken into account
    a=np.stack([np.asarray(i,float) for i in f]); w=a[...,3:]; t=w.sum(0); r=np.concatenate([(a[...,:3]*w).sum(0)/np.maximum(t,1),t/len(f)],-1); return Image.fromarray(r.round().astype('uint8'),'RGBA')
def sheet(f,name,q=84):
    w,h=f[0].size; s=Image.new('RGBA',(w,h*len(f)))
    for i,im in enumerate(f): s.paste(im,(0,i*h))
    save(s,name,q)
f=frames('eco'); assert len(f)==13; sheet(f,'economizer',80)
for n in ('wheel','fans'): f=frames(n); assert len(f)==8; sheet(f+[mean(f)],n,82)
# ---- layers: transparent where they do not differ from the base picture
def layer(name,file,lo,hi,q=84):
    x0,y0,x1,y1=[round(v*u) for v in sc['areas'][name]]; im=Image.open(src+name+'.png').convert('RGBA'); assert im.size==(x1-x0,y1-y0),(name,im.size,(x1-x0,y1-y0)); a=np.asarray(im,float).copy(); b=np.asarray(base.crop((x0,y0,x1,y1)),float); diff=np.abs(a[...,:3]-b[...,:3]).max(2)*(a[...,3]>40); k=Image.fromarray(np.clip((diff-lo)/(hi-lo)*255,0,255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.6)); a[...,3]*=np.asarray(k,float)/255; a[...,3]*=FADE[y0:y1,x0:x1]
    e=np.ones(a.shape[:2]); n=6; r=np.linspace(0,1,n); e[:n]*=r[:,None]; e[-n:]*=r[::-1][:,None]; e[:,:n]*=r[None]; e[:,-n:]*=r[::-1][None]; a[...,3]*=e; save(Image.fromarray(a.round().astype('uint8'),'RGBA'),file,q)
layer('filter','filter',12,30); layer('belt','belt',14,34); layer('lint','lint',12,30); layer('cock','gas-valve',14,34)
n=lambda v:[round(q,2) for q in v]; json.dump({'M':M,'areas':sc['areas'],'spot3':{k:n(v) for k,v in S3.items()},'h':round(H/u)},open('out/site.json','w'),separators=(',',':')); print('total',total)
