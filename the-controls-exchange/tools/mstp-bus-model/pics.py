# Turns the renders into the site's pictures: the closed panel, both open ducts as patches, three small patches for faults and the strip of close-ups.  pics.py <folder of the renders> <out folder>
import sys,json,os; import numpy as np; from PIL import Image,ImageFilter
src,out=sys.argv[1].rstrip('/')+'/',sys.argv[2].rstrip('/')+'/'; os.makedirs(out,exist_ok=True); sc=json.load(open('out/scene-closed.json')); total=0
im=lambda n:Image.open(src+n+'.png').convert('RGBA')
closed,base=im('closed'),im('base'); W,H=closed.size; u=W/800
def save(im,name,q=86):
    global total; p=f'{out}mstp-bus-{name}.webp'; im.save(p,quality=q,alpha_quality=92,method=6); s=os.path.getsize(p); total+=s; print(name,im.size,s)
smooth=lambda t:t*t*(3-2*t); ramp=lambda n,a,b:smooth(np.clip((np.arange(n)-a)/(b-a),0,1))
FADE=(1-ramp(H,442*u,459*u))[:,None]*ramp(H,0,9*u)[:,None]*(1-ramp(W,783*u,799*u))[None,:]*ramp(W,0,14*u)[None,:]
def fade(im,box=None,rim=0,foot=0):
    k=np.asarray(im,float).copy(); f=FADE if box is None else FADE[box[1]:box[3],box[0]:box[2]]
    if rim: h,w=k.shape[:2]; f=f*(ramp(h,0,rim)*ramp(h,h-1,h-1-(foot or rim)))[:,None]*(ramp(w,0,rim)*ramp(w,w-1,w-1-rim))[None,:]
    k[...,3]*=f; return Image.fromarray(k.round().astype('uint8'),'RGBA')
b=fade(closed); save(b,'2000',85); save(b.resize((1000,round(1000*H/W)),Image.LANCZOS),'1000',87); AREAS={}
A,B=np.asarray(closed,float)[...,:3],np.asarray(base,float)[...,:3]; seen=np.zeros((H,W),bool)
for n in ('lower','upper'):
    x0,y0,x1,y1=sc['areas'][n]; x0,y0,x1,y1=max(0,x0-(5 if n=='lower' else 16)),max(0,y0-5),min(800,x1+(12 if n=='lower' else 10)),min(460,y1+30); box=[round(v*u) for v in (x0,y0,x1,y1)]; seen[box[1]:box[3],box[0]:box[2]]=True; AREAS[n]=[v/u for v in box]; save(fade(base.crop(box),box,14,52),n,84)
d=np.abs(A-B).max(2)*~seen; print('outside the ducts: largest difference',d.max(),'pixels over 16:',int((d>16).sum())); Image.fromarray(np.clip(d*5,0,255).astype('uint8')).save('out/left.png')
for n in ('broken','noend','third'):
    box=[round(v*u) for v in sc['areas'][n]]; q=im(n); assert abs(q.width-(box[2]-box[0]))<2 and abs(q.height-(box[3]-box[1]))<2,(n,q.size,box); AREAS[n]=[box[0]/u,box[1]/u,(box[0]+q.width)/u,(box[1]+q.height)/u]; save(fade(q,(box[0],box[1],box[0]+q.width,box[1]+q.height),5),n,88)
z=[im(f'zoom{i}').convert('RGB').resize((512,328),Image.LANCZOS) for i in range(10)]; s=Image.new('RGB',(512,3280)); [s.paste(q,(0,i*328)) for i,q in enumerate(z)]; save(s,'close',82)
def even(p,n=40):
    p=np.array(p,float); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; t=np.linspace(0,l[-1],n); return [[round(float(np.interp(q,l,p[:,k])),2) for k in range(3)] for q in t]
lamp=json.load(open('out/zoom3.json')); S3={k:[round(q,2) for q in v] for k,v in sc['spot3'].items()}
json.dump({'M':sc['M'],'areas':AREAS,'spot3':S3,'ways':[even(w) for w in sc['ways']],'xp':sc['xp'],'pz':sc['plugz'],'dev':sc['dev'],'lamps':lamp},open('out/site.json','w'),separators=(',',':')); print('total',total,'site',os.path.getsize('out/site.json'))
