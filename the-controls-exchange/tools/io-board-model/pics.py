# Turns the renders into the site's pictures: the whole board in two sizes, one small patch for each fault and each loose wire, and the moving parts.  pics.py <out-dir>
import sys, json, os, glob
import numpy as np
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))+'/'; out=sys.argv[1]; os.makedirs(out,exist_ok=True); L=lambda n:Image.open(HERE+n).convert('RGBA'); total=0
def save(im,name,q=86,aq=92):
    global total; p=f'{out}/io-board-{name}.webp'; im.save(p,quality=q,alpha_quality=aq,method=6); s=os.path.getsize(p); total+=s; print(name,im.size,s)
def flat(im,key): a=np.array(im)[...,3]; print(key,'lowest alpha',a.min()) if a.min()<255 else None; return im if a.min()<255 else im.convert('RGB')
base=L('fin/base.png'); W,H=base.size; save(base,'2000',84); save(base.resize((1000,round(1000*H/W)),Image.LANCZOS),'1000',86)
NAMES={'open':'broken-wire','short':'touching-wires','swapt':'swapped-wires','strand':'loose-strand','jumper':'jumper','offt':'off-in-1','offp':'off-in-2','offv':'off-24-vac','offs':'off-in-3','offr':'off-out-1','offd':'off-out-2'}
for key,name in NAMES.items(): save(flat(L(f'fin/{key}.png'),key),name,88)
for key,n in (('fan',8),('damper',16)):
    f=sorted(glob.glob(HERE+f'seq/{key}[0-9]*.png')); assert len(f)==n,(key,len(f)); f=[Image.open(p).convert('RGBA') for p in f]
    if key=='fan': f.append(Image.fromarray(np.mean([np.array(i).astype(float) for i in f],0).round().astype('uint8')))   # the ninth one is the blur of a running fan
    w,h=f[0].size; s=Image.new('RGBA',(w,h*len(f))); [s.paste(im,(0,i*h)) for i,im in enumerate(f)]; save(flat(s,key),key,84)
print('total',total)
sc=json.load(open(HERE+'out/scene-base.json')); r=lambda v:[round(q,2) for q in v]
json.dump({'M':sc['M'],'areas':{k:[round(q,3) for q in v] for k,v in sc['areas'].items()},'spot3':{k:r(v) for k,v in sc['spot3'].items()},'ways':{k:[r(p) for p in v] for k,v in sc['ways'].items()}},open(HERE+'out/site.json','w'),separators=(',',':'))
