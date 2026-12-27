# Turns the renders into the site's pictures: the whole building in two sizes and small patches for the laptop, the loose cable and the loop.  pics.py <out-dir>
import sys, json, os
import numpy as np
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))+'/'; out=sys.argv[1]; os.makedirs(out,exist_ok=True); L=lambda n:Image.open(HERE+n).convert('RGBA'); total=0
def save(im,name,q=86,aq=92):
    global total; p=f'{out}/building-network-{name}.webp'; im.save(p,quality=q,alpha_quality=aq,method=6); s=os.path.getsize(p); total+=s; print(name,im.size,s)
base=L('fin/base.png'); W,H=base.size; save(base,'2000',84); save(base.resize((1000,round(1000*H/W)),Image.LANCZOS),'1000',86)
sc=json.load(open(HERE+'out/scene-ways.json')); k=W/800
def soft(im,key,rim=14):                          # the edge of a patch fades into the picture below it, so that no seam shows
    x0,y0,x1,y1=[round(q*k) for q in sc['areas'][key]]; a=np.array(im).astype(float); under=np.array(base.crop((x0,y0,x0+im.width,y0+im.height))).astype(float); assert abs((x1-x0)-im.width)<2 and abs((y1-y0)-im.height)<2,(key,im.size,x1-x0,y1-y0)
    h,w=a.shape[:2]; d=np.minimum.outer(np.minimum(np.arange(h),np.arange(h)[::-1]),np.full(w,1e9)); d=np.minimum(d,np.minimum(np.arange(w),np.arange(w)[::-1])[None,:]); m=np.clip(d/rim,0,1)[...,None]
    return Image.fromarray((under*(1-m)+a*m).round().clip(0,255).astype('uint8'))
for key,name in {'l1':'laptop-floor-1','l2':'laptop-floor-2','cable':'loose-cable','loop':'patch-cable'}.items(): im=soft(L(f'fin/{key}.png'),key); save(im if np.array(im)[...,3].min()<255 else im.convert('RGB'),name,88)
# the loop with the laptop on the same floor lies on the picture of that laptop
b2=base.copy(); x,y=[round(q*k) for q in sc['areas']['l2'][:2]]; b2.paste(L('fin/l2.png'),(x,y)); base=b2; im=soft(L('fin/loop2.png'),'loop2'); save(im.convert('RGB'),'patch-cable-laptop',88)
print('total',total); r=lambda v:[r(q) if isinstance(q,list) else round(q,2) for q in v]
json.dump({'M':sc['M'],'areas':sc['areas'],'spot3':{a:r(v) for a,v in sc['spot3'].items()},'ways':{a:[r(p) for p in v] for a,v in sc['ways'].items()},'gaps':sc['gaps']},open(HERE+'out/site.json','w'),separators=(',',':'))
