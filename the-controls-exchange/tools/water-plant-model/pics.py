# Turns the renders into the site's pictures: soft edges at the right and at the bottom, one strip for each fan (eight positions and a blurred one).  pics.py <out-dir>
import sys, json, os, glob
from PIL import Image
import numpy as np
HERE=os.path.dirname(os.path.abspath(__file__))+'/'; out=sys.argv[1]; os.makedirs(out,exist_ok=True); L=lambda n:Image.open(HERE+n).convert('RGBA'); total=0
def save(im,name,q=86,aq=92):
    global total; p=f'{out}/water-plant-{name}.webp'; im.save(p,quality=q,alpha_quality=aq,method=6); s=os.path.getsize(p); total+=s; print(name,im.size,s)
base=L('fin/base.png'); W,H=base.size; u=W/800; smooth=lambda t:t*t*(3-2*t); ramp=lambda n,a,b:smooth(np.clip((np.arange(n)-a)/(b-a),0,1))
fade=(1-ramp(W,772*u,798*u))[None,:]*(1-ramp(H,440*u,455.5*u))[:,None]; k=np.asarray(base,float).copy(); k[...,3]*=fade; b=Image.fromarray(k.round().astype('uint8'),'RGBA'); save(b,'2000',84); save(b.resize((1000,round(1000*H/W)),Image.LANCZOS),'1000',86)
for key,name in (('fan','tower-fan'),('plug','supply-fan')):
    f=[np.asarray(L(os.path.relpath(p,HERE)),float) for p in sorted(glob.glob(HERE+f'seq/{key}*.png'))]; assert len(f)==8; f.append(np.mean(f,0)); h,w=f[0].shape[:2]; s=Image.new('RGBA',(w,h*9))
    for i,im in enumerate(f): s.paste(Image.fromarray(im.round().astype('uint8'),'RGBA'),(0,i*h))
    save(s,name,84)
sc=json.load(open(HERE+'out/scene-base.json')); r=lambda v:[round(q,2) for q in v]; spot={k:r(v) for k,v in sc['spot3'].items() if k!='exv'}
json.dump({'M':sc['M'],'areas':{k:[round(q,3) for q in v] for k,v in sc['areas'].items()},'spot3':spot},open(HERE+'out/site.json','w'),separators=(',',':')); print('total',total,sorted(spot))
