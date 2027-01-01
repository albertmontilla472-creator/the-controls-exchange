# Turns the renders into the site's pictures: the opened unit, its doors as a second picture, the strips of everything that moves and the layers for the faults.  pics.py <folder of the renders> <out folder>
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
# ---- covers: the doors and the grille on the front, the side of the outdoor air hood, the front of the exhaust duct and the window in the roof curb
m=Image.new('L',(W,H)); d=ImageDraw.Draw(m); L,D,U,F=185,60,82,20
d.polygon(box(-.2,F+.6,59.6,174.9,U-.4,62.8),fill=255); d.polygon(box(126,39.6,60,134.4,48.6,65.4),fill=255)
d.polygon(hull([at(*p) for p in ((0,50.9,56.2),(-19.4,43.5,56.2),(-19.4,40.2,56.2),(-3.1,23.2,56.2),(.2,23.2,56.2),(.2,50.9,60.5))]),fill=255)
d.polygon(box(5.6,U+.6,35.8,17.9,U+12.2,37.4),fill=255); d.polygon(box(135.6,-.3,58,157.2,12.9,58.6),fill=255)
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
for n in ('ef','sf','cf'): f=frames(n); assert len(f)==8; sheet(f+[mean(f)],{'ef':'exhaust-fan','sf':'supply-fan','cf':'condenser-fan'}[n],82)
def moving(f):
    a=np.stack([np.asarray(i,float) for i in f]); d=(a[...,:3].max(0)-a[...,:3].min(0)).max(-1); k=Image.fromarray(np.clip((d-5)/14*255,0,255).astype('uint8')).filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(1.6)); a[...,3]*=np.asarray(k,float)[None]/255; return [Image.fromarray(i.round().astype('uint8'),'RGBA') for i in a]     # only the blades and the clamp, so that no edge shows around them
for n in ('oad','ead','rcd','byd'): f=moving(frames(n)); assert len(f)==9; sheet(f,{'oad':'damper-outdoor','ead':'damper-exhaust','rcd':'damper-recirculation','byd':'damper-bypass'}[n],82)
# ---- layers: transparent where they do not differ from the base picture
def layer(area,render,file,lo,hi,q=84):
    x0,y0,x1,y1=[round(v*u) for v in sc['areas'][area]]; im=Image.open(src+render+'.png').convert('RGBA'); assert im.size==(x1-x0,y1-y0),(render,im.size,(x1-x0,y1-y0)); a=np.asarray(im,float).copy(); b=np.asarray(base.crop((x0,y0,x1,y1)),float); diff=np.abs(a[...,:3]-b[...,:3]).max(2)*(a[...,3]>40); k=Image.fromarray(np.clip((diff-lo)/(hi-lo)*255,0,255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1.6)); a[...,3]*=np.asarray(k,float)/255
    e=np.ones(a.shape[:2]); n=6; r=np.linspace(0,1,n); e[:n]*=r[:,None]; e[-n:]*=r[::-1][:,None]; e[:,:n]*=r[None]; e[:,-n:]*=r[::-1][None]; a[...,3]*=e; save(Image.fromarray(a.round().astype('uint8'),'RGBA'),file,q)
layer('wheel','frost','frost',10,24); layer('wheel','dirtwheel','dirty-wheel',12,30); layer('filter','dirtfilter','dirty-filter',12,30); layer('belt','nobelt','broken-belt',14,34); layer('burn','flame','flames',8,26); layer('pan','flood','full-pan',12,30)
n=lambda v:[round(q,2) for q in v]; json.dump({'M':M,'areas':{**sc['areas'],'ice':sc['areas']['wheel'],'dirt':sc['areas']['wheel'],'dust':sc['areas']['filter'],'torn':sc['areas']['belt']},'spot3':{k:n(v) for k,v in S3.items()},'h':round(H/u)},open('out/site.json','w'),separators=(',',':')); print('total',total)
