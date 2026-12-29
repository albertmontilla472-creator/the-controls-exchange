"""Turns the rendered rack and fan into the pictures of the page "Who is in command?" and writes places.json, two pixels per unit.
python pics.py <folder with the pngs and places.json> <folder for the webp files> <places.json of the page>"""
import sys,json,os
import numpy as np
from PIL import Image,ImageFilter,ImageDraw
src,dst,js=sys.argv[1:4]; os.makedirs(dst,exist_ok=True); D=json.load(open(src+'/places.json')); PX=2
load=lambda n:Image.open(f'{src}/{n}.png').convert('RGBA')
def soft(im,edge=12):
    """the shadow on the wall ends softly at the edge of the picture"""
    a=np.asarray(im).astype(float); h,w=a.shape[:2]; x=np.minimum(np.arange(w),np.arange(w)[::-1])/PX; y=np.minimum(np.arange(h),np.arange(h)[::-1])/PX; e=np.minimum.outer(y,x); ramp=np.clip(e/edge,0,1); ramp=ramp*ramp*(3-2*ramp)
    al=a[...,3]/255; solid=Image.fromarray(((al>=.93)*255).astype('uint8')); near=np.asarray(solid.filter(ImageFilter.MaxFilter(3)))>0; a[...,3]=np.where(near,al*255,np.clip(al-.10,0,1)*255*.8*ramp); return Image.fromarray(a.clip(0,255).astype('uint8'),'RGBA')
def save(im,name,q=84): im.save(f'{dst}/{name}.webp',quality=q,alpha_quality=88,method=6); print(name,im.size,os.path.getsize(f'{dst}/{name}.webp')//1024,'KB')
rack=load('rack'); save(soft(rack),'command-rack')
# the cards: what is different between the rack with and without them, one below the other
cards=load('cards'); diff=np.abs(np.asarray(cards).astype(int)[...,:3]-np.asarray(rack).astype(int)[...,:3]).sum(2); names=[k[5:] for k in D['cards'] if k.startswith('card_')]; boxes=[]
for k in names:
    x,y,w,h=D['cards']['card_'+k]; x0,x1,y0,y1=[round(v*PX) for v in (x-6,x+w+6,y-6,y+22)]; part=diff[y0:y1,x0:x1]>150; ys=np.where(part.mean(1)>.5)[0]; xs=np.where(part.mean(0)>.4)[0]; boxes.append((x0+xs[0],y0+ys[0],x0+xs[-1]+1,y0+ys[-1]+1))
w=min(b[2]-b[0] for b in boxes); h=min(b[3]-b[1] for b in boxes); print('card',w,h,[b[1]%1000 for b in boxes]); sheet=Image.new('RGBA',(w,h*len(names)))
for i,b in enumerate(boxes): sheet.paste(cards.crop((b[0],b[1],b[0]+w,b[1]+h)),(0,i*h))
save(sheet,'command-cards',88)
wall=load('wall'); save(soft(wall),'command-fan'); hub=D['wall']['hub']; W,H=D['wall']['w'],D['wall']['h']
# the open shutter is only needed inside the round hole
open_=load('open'); m=Image.new('L',open_.size,0); r=107; ImageDraw.Draw(m).ellipse([(hub[0]-r)*PX,(hub[1]-r)*PX,(hub[0]+r)*PX,(hub[1]+r)*PX],fill=255); a=np.asarray(open_).copy(); a[...,3]=np.minimum(a[...,3],np.asarray(m.filter(ImageFilter.GaussianBlur(1)))); a[a[...,3]==0]=0; save(Image.fromarray(a),'command-fan-open')
s=118; bl=load('blades').crop([round(v*PX) for v in (hub[0]-s,hub[1]-s,hub[0]+s,hub[1]+s)]); save(bl,'command-fan-blades'); save(load('front'),'command-fan-front',80); k=D['wall']['knob']; save(load('knob').crop([round(v*PX) for v in (k[0]-22,k[1]-22,k[0]+22,k[1]+22)]),'command-fan-knob')
R={k:v for k,v in D['rack'].items() if k in('w','h','title') or k.startswith(('plate','lamp'))}; b=boxes[0]; R['card']=[b[0]/PX,b[1]/PX,w/PX,h/PX]; json.dump({'rack':R,'wall':{k:D['wall'][k] for k in('w','h','name','lamp','knob','hub')},'cards':names},open(js,'w'),separators=(',',':'))
