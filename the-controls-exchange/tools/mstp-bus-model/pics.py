# Turns the renders into the site's pictures: the whole board in two sizes and one small patch for each fault.  pics.py <out-dir>
import sys, json, os
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))+'/'; out=sys.argv[1]; os.makedirs(out,exist_ok=True); L=lambda n:Image.open(HERE+n).convert('RGBA'); total=0
def save(im,name,q=86,aq=92):
    global total; p=f'{out}/mstp-bus-{name}.webp'; im.save(p,quality=q,alpha_quality=aq,method=6); s=os.path.getsize(p); total+=s; print(name,im.size,s)
base=L('fin/base.png'); W,H=base.size; save(base,'2000',84); save(base.resize((1000,round(1000*H/W)),Image.LANCZOS),'1000',86)
for key,name in (('noend','no-terminator'),('third','third-terminator'),('swap','swapped-wires'),('same','same-address'),('broken','broken-wire')): save(L(f'fin/{key}.png').convert('RGB'),name,90)
sc=json.load(open(HERE+'out/scene-base.json')); r=lambda v:[round(q,2) for q in v]
json.dump({'M':sc['M'],'areas':{k:[round(q,3) for q in v] for k,v in sc['areas'].items()},'spot3':{k:r(v) for k,v in sc['spot3'].items()},'ways':[[r(p) for p in w] for w in sc['ways']]},open(HERE+'out/site.json','w'),separators=(',',':')); print('total',total)
