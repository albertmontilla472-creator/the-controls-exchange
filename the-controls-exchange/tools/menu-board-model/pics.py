# Makes the site's pictures of the board: its plain red becomes exactly the red of the menu band, so no edge shows.  pics.py <out-dir>
import sys, os, json; import numpy as np; from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__))+'/'; out=sys.argv[1]; os.makedirs(out,exist_ok=True); BAND=np.array([225,47,35])/255; K=4
l=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4); g=lambda a:np.where(a<=.0031308,a*12.92,1.055*np.clip(a,0,None)**(1/2.4)-.055)
L=lambda n:l(np.asarray(Image.open(HERE+n).convert('RGB')).astype(float)/255)
flat=np.asarray(Image.open(HERE+'fin/flat.png').convert('RGB')).astype(float)/255; print('plain red before',(flat.mean((0,1))*255).round(1),'spread',(np.ptp(flat,axis=(0,1))*255).round(1))
def fit(im,shape): return np.stack([np.asarray(Image.fromarray(im[...,i].astype('float32')).resize((shape[1],shape[0]),Image.BICUBIC)) for i in range(3)],-1)
def level(n):
    a=L(n); return Image.fromarray((np.clip(g(a*l(BAND)/fit(l(flat),a.shape)),0,1)*255).round().astype('uint8'))
sc=json.load(open(HERE+'out/scene.json')); W,H=sc['W'],sc['H']; size=(W*K,round(H*K)); base=level('fin/base.png').resize(size,Image.LANCZOS)
p=out+'/menu-board.webp'; base.save(p,quality=88,method=6); print('board',base.size,os.path.getsize(p))
if os.path.exists(HERE+'fin/lit.png'):
    # only the two lamps with their glow; everything else is transparent, so the picture lies exactly over the board
    lit=level('fin/lit.png').resize(size,Image.LANCZOS); X0=190; a=Image.new('L',size); y0=sc['led']['tx'][1]-5
    for x in range(size[0]):
        u=x/K; q=max(0,min(1,(u-210)/3,(225-u)/3))
        if q:
            for y in range(size[1]): a.putpixel((x,y),round(255*q*max(0,min(1,(y/K-y0)/1.2))))
    lit.putalpha(a); p=out+'/menu-board-lit.webp'; lit.crop((X0*K,0,size[0],size[1])).save(p,quality=88,method=6); print('lit lamps',os.path.getsize(p))
base.save(HERE+'out/base.png')
