"""Turns the rendered devices into the pictures of the wiring page: soft edges, two pixels per unit, one sheet for the list,
and devices.json with the places of terminals, screws, screens and lamps. python pics.py <out folder with the pngs> <folder for webp> <devices.json>"""
import sys,json,os
import numpy as np
from PIL import Image
src,dst,js=sys.argv[1:4]; D=json.load(open(src+'/devices.json')); PX=2.0; out={}
LIST=['duct','dp','ring','trn','rh','r500','act','act','relay','vfd','rtub','fst','xf','sc']
def soft(name):
    im=Image.open(f'{src}/{name}.png').convert('RGBA'); d=D[name]; a=np.asarray(im).astype(float); h,w=a.shape[:2]; u=w/d['w']
    x=np.minimum(np.arange(w),np.arange(w)[::-1])/u; y=np.minimum(np.arange(h),np.arange(h)[::-1])/u; e=np.minimum.outer(y,x); ramp=np.clip(e/13,0,1); ramp=ramp*ramp*(3-2*ramp)
    al=a[...,3]/255; shadow=al<.93; a[...,3]=np.where(shadow,np.clip(al-.10,0,1)*255,a[...,3]); k=np.where(shadow,ramp*.8,1.0)
    # the edge of a solid part keeps its own soft pixels
    solid=Image.fromarray(((al>=.93)*255).astype('uint8')); from PIL import ImageFilter
    near=np.asarray(solid.filter(ImageFilter.MaxFilter(3)))>0; k=np.where(near,1.0,k); a[...,3]=np.where(near,al*255,a[...,3]); a[...,3]*=k
    return Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA')
def resize(im,size):
    a=np.asarray(im).astype(float); a[...,:3]*=a[...,3:]/255; b=Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA').resize(size,Image.LANCZOS); a=np.asarray(b).astype(float); q=a[...,3:]; a[...,:3]=np.where(q>0,a[...,:3]*255/np.maximum(q,1),0); return Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA')
r=lambda v:[round(float(x),1) for x in v]; made={}
for name,d in D.items():
    im=soft(name); made[name]=im; resize(im,(round(d['w']*PX),round(d['h']*PX))).save(f'{dst}/wire-{name}.webp',quality=84,alpha_quality=88,method=6)
    s=d['spots']; q={'w':round(d['w'],1),'h':round(d['h'],1),'o':r(s['o']),'t':[r(v) for v in d['terms'].values()]}
    q['t'].sort(key=lambda p:(0 if p[1]>60 or name.startswith('plug') else 1,p[0])); n=[r(v) for k,v in s.items() if k[0]=='@']
    if n: n.sort(key=lambda p:(0 if p[1]>60 or name.startswith('plug') else 1,p[0])); q['n']=n
    for k in ['lcd','led','hub','dial','name','shelf','wireout','com','v','ma']:
        if k in s: q[k]=r(s[k])
    for k in ['names','names2']:
        if k in s: q[k]=round(s[k][1],1)
    if 'shelf' in s: q['shelf']=round(s['shelf'][1],1)
    if name=='ctl': q['leds']=[r(s['led%d'%i]) for i in range(3)]
    if 'lamp0' in s: q['lamps']=[r(s[f'lamp{i}']) for i in range(9) if f'lamp{i}' in s]
    if name in('ring','ring2','act','relay','xf','fan','sc','rtub'): q['ink']='onDark'
    out[name]=q
json.dump(out,open(js,'w'),separators=(',',':'))
# the list: fourteen small pictures in one row, 52 by 44 units, two pixels each
cell=(104,88); sheet=Image.new('RGBA',(cell[0]*len(LIST),cell[1]))
for i,n in enumerate(LIST):
    im=made[n]; box=Image.fromarray(((np.asarray(im)[...,3]>240)*255).astype('uint8')).getbbox(); c=im.crop(box); k=min(98/c.width,84/c.height); c=resize(c,(max(1,round(c.width*k)),max(1,round(c.height*k)))); sheet.alpha_composite(c,(i*cell[0]+(cell[0]-c.width)//2,(cell[1]-c.height)//2))
sheet.save(f'{dst}/wire-list.webp',quality=86,method=6)
print(len(out),sum(os.path.getsize(f'{dst}/{f}') for f in os.listdir(dst))//1024,'KB',os.path.getsize(js),'bytes json')
