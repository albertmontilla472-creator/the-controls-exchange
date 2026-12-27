# Makes the site's pictures of the board: its plain color becomes exactly the color of the menu bar, so no edge shows.  pics.py <out-dir> [theme]
import sys, os, json; import numpy as np; from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))+'/'; out=sys.argv[1]; os.makedirs(out,exist_ok=True); NAME=sys.argv[2] if len(sys.argv)>2 else 'cx'; C=json.load(open(HERE+'themes.json'))[NAME]; BAND=np.array([int(C['bar'][i:i+2],16) for i in (1,3,5)])/255; END='' if NAME=='cx' else '-'+NAME; K=4
l=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4); g=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.clip(a,0,None)**(1/2.4)-.055)
L=lambda n:l(np.asarray(Image.open(HERE+n).convert('RGB')).astype(float)/255)
flat=np.asarray(Image.open(HERE+'fin/flat.png').convert('RGB')).astype(float)/255; print('plain color before',(flat.mean((0,1))*255).round(1),'spread',(np.ptp(flat,axis=(0,1))*255).round(1))
def fit(im,shape): return np.stack([np.asarray(Image.fromarray(im[...,i].astype('float32')).resize((shape[1],shape[0]),Image.BICUBIC)) for i in range(3)],-1)
def level(n):
    # a light or red board is scaled to the color of the bar; on a dark board the gray haze of the lights is taken away, so that the parts keep their own colors
    a=L(n); f=fit(l(flat),a.shape); return Image.fromarray((np.clip(g(np.clip(a-f+l(BAND),0,None) if C.get('dark') else a*l(BAND)/f),0,1)*255).round().astype('uint8'))
sc=json.load(open(HERE+'out/scene.json')); W,H=sc['W'],sc['H']; size=(W*K,round(H*K)); base=level('fin/base.png').resize(size,Image.LANCZOS)
p=out+'/menu-board'+END+'.webp'; base.save(p,quality=88,method=6); print('board',base.size,os.path.getsize(p))
if os.path.exists(HERE+'fin/lit.png'):
    # only the two lamps with their glow; everything else is transparent, so the picture lies exactly over the board
    lit=level('fin/lit.png').resize(size,Image.LANCZOS); X0=190; a=Image.new('L',size); y0=sc['led']['tx'][1]-5
    for x in range(size[0]):
        u=x/K; q=max(0,min(1,(u-210)/3,(225-u)/3))
        if q:
            for y in range(size[1]): a.putpixel((x,y),round(255*q*max(0,min(1,(y/K-y0)/1.2))))
    lit.putalpha(a); p=out+'/menu-board'+END+'-lit.webp'; lit.crop((X0*K,0,size[0],size[1])).save(p,quality=88,method=6); print('lit lamps',os.path.getsize(p))
base.save(HERE+'out/base.png')
