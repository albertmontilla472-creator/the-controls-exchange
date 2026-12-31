# Turns the renders into the site's pictures: the opened unit, its doors and duct fronts as a second picture, the strips of everything that moves and the layers for the faults.  pics.py <folder of the renders> <out folder>
import sys,json,os,glob; import numpy as np; from PIL import Image,ImageDraw,ImageFilter
src,out=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/'; os.makedirs(out,exist_ok=True); sc=json.load(open('out/scene.json')); M=sc['M']; S3=sc['spot3']; total=0
base,closed=(Image.open(src+n+'.png').convert('RGBA') for n in ('base','closed')); W,H=base.size; u=W/800
at=lambda x,y,z:tuple(sum(a*b for a,b in zip(M[i],(x,y,z,1)))/sum(a*b for a,b in zip(M[2],(x,y,z,1)))*u for i in (0,1))
def save(im,name,q=86,aq=92):
    global total; p=f'{out}erv-{name}.webp'; im.save(p,quality=q,alpha_quality=aq,method=6); s=os.path.getsize(p); total+=s; print(name,im.size,s)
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
smooth=lambda t:t*t*(3-2*t); ramp=lambda n,a,b:smooth(np.clip((np.arange(n)-a)/(b-a),0,1)); FADE=(ramp(W,1*u,20*u)*(1-ramp(W,776*u,799*u)))[None,:]*(ramp(H,.5*u,18*u)*(1-ramp(H,(H/u-16)*u,(H/u-.5)*u)))[:,None]
def fade(im):
    k=np.asarray(im,float).copy(); k[...,3]*=FADE; return Image.fromarray(k.round().astype('uint8'),'RGBA')
half=lambda im:im.resize((1000,round(1000*H/W)),Image.LANCZOS)
# ---- covers: the doors of the unit, the fronts of the four ducts and the door of the control panel. The actuator of the exhaust damper keeps moving, so it gets a hole.
m=Image.new('L',(W,H)); d=ImageDraw.Draw(m); T=1.9; U=66
for q in ((0,10.1,46,120,65.9,51),(-41,13-T,43,.1,36+T,45.2),(100-.4,U,41,117.4,112,42.4),(98.7,U,41,118.3,U+1.4,42.2),(98.7,U+21.8,41,118.3,U+23.4,42.2),(159.1,47.7,24.7,175.7,77.3,33.2)): d.polygon(box(*q),fill=255)
d.polygon(box(-46,-5,53.9,-32,112,54),fill=0); d.polygon(box(-46,-5,-15,-44,112,54),fill=0)   # the brick wall stands in front of the beginning of the duct
ex0,ex1=18.6-13.9,18.6-2.6; d.polygon(box(ex0-T,U,36,ex1+T,U+3.7,38.2),fill=255); d.polygon(box(ex0-T,U+3.5,36,ex1+T,U+12,38),fill=255); d.polygon(hull([at(x,y,z) for z in (36,38) for x,y in ((ex0-T,U+11),(ex1+T,U+11),(ex1+5+T,U+18.4),(ex0-T,U+19))]),fill=255); d.polygon(box(ex0-T,U+18,36,ex1+5+T,112,38),fill=255)
d.polygon(box(120,24.6-T,36,124.2,37.4+T,38),fill=255); d.polygon(box(124,24.6-T,36,150+T,37.4+T,38),fill=255); d.polygon(box(131-T,24.6-T,36,150+T,112,38),fill=255)
ax,ay=ex0+(ex1-ex0)*.75,U+7.4; hole=box(ax-1.95,ay-4.95,37.9,ax+1.95,ay+2.3,39); d.polygon(hole,fill=0)
m=m.filter(ImageFilter.GaussianBlur(1.1*u/2.5)); A=np.asarray(closed,float); B=np.asarray(base,float); k=np.asarray(m,float)/255
# outside the covers both pictures get the light of the closed unit, otherwise an edge would show where a cover ends
g=k[...,None]; b=fade(Image.fromarray((B*g+A*(1-g)).round().astype('uint8'),'RGBA')); save(b,'2000',84); save(half(b),'1000',86)
c=A.copy(); c[...,3]=A[...,3]*k; c=fade(Image.fromarray(c.round().astype('uint8'),'RGBA')); save(c,'covers-2000',84); save(half(c),'covers-1000',86)
left=np.abs(A[...,:3]-B[...,:3]).max(2)*(A[...,3]>200)*(1-k)*FADE; Image.fromarray(np.clip(left*4,0,255).astype('uint8')).save('out/left.png'); print('outside the covers: largest difference',left.max().round(),'pixels over 24:',int((left>24).sum()))
# ---- strips: the wheel over one of its eight pieces, one gap of each fan with a blurred picture for full speed, both dampers from closed to open
def frames(n): return [Image.open(p).convert('RGBA') for p in sorted(glob.glob(f'seq/{n}[0-9]*.png'))]
def mean(f):
    a=np.stack([np.asarray(i,float) for i in f]); w=a[...,3:]; t=w.sum(0); r=np.concatenate([(a[...,:3]*w).sum(0)/np.maximum(t,1),t/len(f)],-1); return Image.fromarray(r.round().astype('uint8'),'RGBA')
def sheet(f,name,q=84):
    w,h=f[0].size; s=Image.new('RGBA',(w,h*len(f)))
    for i,im in enumerate(f): s.paste(im,(0,i*h))
    save(s,name,q)
f=frames('wheel'); assert len(f)==12; sheet(f,'wheel',82)
for n in ('ef','sf'): f=frames(n); assert len(f)==8; sheet(f+[mean(f)],{'ef':'exhaust-fan','sf':'supply-fan'}[n],82)
def moving(f):
    a=np.stack([np.asarray(i,float) for i in f]); d=(a[...,:3].max(0)-a[...,:3].min(0)).max(-1); k=Image.fromarray(np.clip((d-5)/14*255,0,255).astype('uint8')).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.6)); a[...,3]*=np.asarray(k,float)[None]/255; return [Image.fromarray(i.round().astype('uint8'),'RGBA') for i in a]     # only the blades and the clamp, so that no edge shows around them
for n in ('oad','ead'): f=moving(frames(n)); assert len(f)==9; sheet(f,{'oad':'damper-outdoor','ead':'damper-exhaust'}[n],82)
# ---- layers: transparent where they do not differ from the base picture
def layer(area,render,file,lo,hi,q=84):
    x0,y0,x1,y1=[round(v*u) for v in sc['areas'][area]]; im=Image.open(src+render+'.png').convert('RGBA'); assert im.size==(x1-x0,y1-y0),(render,im.size,(x1-x0,y1-y0)); a=np.asarray(im,float).copy(); b=np.asarray(base.crop((x0,y0,x1,y1)),float); diff=np.abs(a[...,:3]-b[...,:3]).max(2)*(a[...,3]>40); k=Image.fromarray(np.clip((diff-lo)/(hi-lo)*255,0,255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.6)); a[...,3]*=np.asarray(k,float)/255
    e=np.ones(a.shape[:2]); n=6; r=np.linspace(0,1,n); e[:n]*=r[:,None]; e[-n:]*=r[::-1][:,None]; e[:,:n]*=r[None]; e[:,-n:]*=r[::-1][None]; a[...,3]*=e; save(Image.fromarray(a.round().astype('uint8'),'RGBA'),file,q)
layer('wheel','frost','frost',10,24); layer('wheel','dirtwheel','dirty-wheel',12,30); layer('filter','dirtfilter','dirty-filter',12,30); layer('belt','nobelt','broken-belt',14,34)
n=lambda v:[round(q,2) for q in v]; json.dump({'M':M,'areas':{**sc['areas'],'ice':sc['areas']['wheel'],'dirt':sc['areas']['wheel'],'dust':sc['areas']['filter'],'torn':sc['areas']['belt']},'spot3':{k:n(v) for k,v in S3.items()},'h':round(H/u)},open('out/site.json','w'),separators=(',',':')); print('total',total)
