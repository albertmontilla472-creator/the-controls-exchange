# Turns the renders into the site's pictures: the board, patches for wires that are off and for faults, the strips of the fan and the damper, the strip of close-ups.  pics.py <folder of the renders> <out folder>
import sys,json,os; import numpy as np; from PIL import Image
src,out=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/'; os.makedirs(out,exist_ok=True); sc=json.load(open('out/scene-base.json')); total=0
im=lambda n:Image.open(src+n+'.png').convert('RGBA')
base=im('base'); W,H=base.size; u=W/800
def save(im,name,q=86):
    global total; p=f'{out}io-board-{name}.webp'; im.save(p,quality=q,alpha_quality=92,method=6); s=os.path.getsize(p); total+=s; print(name,im.size,s)
smooth=lambda t:t*t*(3-2*t); ramp=lambda n,a,b:smooth(np.clip((np.arange(n)-a)/(b-a),0,1))
def edge(w,h,k): return (1-ramp(h,442*k,459*k))[:,None]*ramp(h,0,9*k)[:,None]*(1-ramp(w,783*k,799*k))[None,:]*ramp(w,0,14*k)[None,:]
def soft(im,f,rim=0):
    k=np.asarray(im,float).copy(); h,w=k.shape[:2]
    if rim: f=f*(ramp(h,0,rim)*ramp(h,h-1,h-1-rim))[:,None]*(ramp(w,0,rim)*ramp(w,w-1,w-1-rim))[None,:]
    k[...,3]*=f; return Image.fromarray(k.round().astype('uint8'),'RGBA')
b=soft(base,edge(W,H,u)); save(b,'2000',85); save(b.resize((1000,round(1000*H/W)),Image.LANCZOS),'1000',87); AREAS={}
def area(n,q,k): x0,y0,x1,y1=[round(v*k) for v in sc['areas'][n]]; assert abs(q.width-(x1-x0))<2 and abs(q.height-(y1-y0))<2,(n,q.size,(x0,y0,x1,y1)); return x0,y0
NAMES=dict(open='broken-wire',short='touching-wires',swapt='swapped-wires',strand='loose-strand',jumper='jumper',offt='off-in-1',offp='off-in-2',offv='off-24-vac',offs='off-in-3',offr='off-out-1',offd='off-out-2')
for n in ['off'+k for k in 'tpvsrd']+['open','short','swapt','strand','jumper']:
    q=im(n); x0,y0=area(n,q,u); d=np.abs(np.asarray(q,float)[...,:3]-np.asarray(base.crop((x0,y0,x0+q.width,y0+q.height)),float)[...,:3]).max(2)>14; ys,xs=np.where(d); m=8; c=[max(0,xs.min()-m),max(0,ys.min()-m),min(q.width,xs.max()+m),min(q.height,ys.max()+m)]
    q=q.crop(c); x0+=c[0]; y0+=c[1]; AREAS[n]=[x0/u,y0/u,(x0+q.width)/u,(y0+q.height)/u]; save(soft(q,edge(W,H,u)[y0:y0+q.height,x0:x0+q.width],5),NAMES[n],88)
def film(n,count,q_):
    f=[im(f'{n}{i}') for i in range(count)]; k=f[0].width/(sc['areas'][n][2]-sc['areas'][n][0]); k=1600/800; x0,y0=area(n,f[0],k); a=np.stack([np.asarray(q,float)[...,:3] for q in f]); d=(a.max(0)-a.min(0)).max(2)>16; ys=np.where(d.sum(1)>2)[0]; xs=np.where(d.sum(0)>2)[0]; m=7; c=[max(0,int(xs.min())-m),max(0,int(ys.min())-m),min(d.shape[1],int(xs.max())+m),min(d.shape[0],int(ys.max())+m)]; w,h=c[2]-c[0],c[3]-c[1]
    s=Image.new('RGBA',(w,h*count)); e=edge(1600,920,2)[y0+c[1]:y0+c[3],x0+c[0]:x0+c[2]]
    for i,q in enumerate(f): s.paste(soft(q.crop(c),e,5),(0,i*h))
    AREAS[n]=[(x0+c[0])/2,(y0+c[1])/2,(x0+c[2])/2,(y0+c[3])/2]; save(s,n,q_)
film('fan',9,82); film('damper',16,82)
z=[im(f'zoom{i}').convert('RGB').resize((512,328),Image.LANCZOS) for i in range(19)]; s=Image.new('RGB',(512,328*19)); [s.paste(q,(0,i*328)) for i,q in enumerate(z)]; save(s,'close',80)
def even(p,n=40):
    p=np.array(p,float)[::-1]; l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; t=np.linspace(0,l[-1],n); return [[round(float(np.interp(q,l,p[:,k])),2) for k in range(3)] for q in t]
json.dump({'M':sc['M'],'areas':{k:[round(q,2) for q in v] for k,v in AREAS.items()},'spot3':{k:[round(q,2) for q in v] for k,v in sc['spot3'].items()},'ways':{k:even(w) for k,w in sc['ways'].items()}},open('out/site.json','w'),separators=(',',':')); print('total',total,'site',os.path.getsize('out/site.json')); print(AREAS)
