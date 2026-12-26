# Turns the renders into the site's pictures: soft wall shadow, cables that fade out, door faces, changed parts.  pics.py <render-dir> <out-dir>
import sys, json, math, os
from PIL import Image, ImageFilter, ImageChops, ImageDraw
src,out=sys.argv[1],sys.argv[2]; os.makedirs(out,exist_ok=True); L=lambda n:Image.open(f'{src}/{n}.png').convert('RGBA')
A=json.load(open('out/anchors.json')); base=L('base'); W=base.width; u=W/360; H=base.height
def shadow(img,dx,dy,blur,op,box=None):
    a=img.getchannel('A'); 
    if box: m=Image.new('L',a.size,0); m.paste(a.crop([round(q*u) for q in box]),(round(box[0]*u),round(box[1]*u))); a=m
    a=ImageChops.offset(a,round(dx*u),round(dy*u)).filter(ImageFilter.GaussianBlur(blur*u)).point(lambda v:round(v*op)); s=Image.new('RGBA',img.size,(18,22,27,0)); s.putalpha(a); return s
def fade(img,y0,y1):
    a=img.getchannel('A'); g=Image.new('L',(1,H)); 
    for y in range(H): t=min(1,max(0,(y/u-y0)/(y1-y0))); g.putpixel((0,y),round(255*(1-t*t*(3-2*t))))
    img=img.copy(); img.putalpha(ImageChops.multiply(a,g.resize(img.size))); return img
def edges(img):                                   # nothing may be cut hard at the frame
    a=img.getchannel('A'); m=Image.new('L',img.size,0); d=round(3*u); ImageDraw.Draw(m).rectangle([d,d,W-1-d,H],fill=255); return m.filter(ImageFilter.GaussianBlur(d/2))
def under(img,s): r=Image.new('RGBA',img.size,(0,0,0,0)); r.alpha_composite(s); r.alpha_composite(img); return r
cab=fade(base,344,371); s=shadow(base,2.5,5,5.5,.34,(0,20,262,327)); s.putalpha(ImageChops.multiply(s.getchannel('A'),edges(s))); final=under(cab,s)
door=L('doorOpen'); ds=shadow(door,-1,6,6,.3); m=Image.new('L',door.size,0); ImageDraw.Draw(m).rectangle([round(256*u),0,W,H],fill=255); ds.putalpha(ImageChops.multiply(ImageChops.multiply(ds.getchannel('A'),m.filter(ImageFilter.GaussianBlur(u))),edges(ds))); dfin=under(door,ds)
def save(img,name,w,q=84):
    i=img if img.width==w else img.resize((w,round(w*img.height/img.width)),Image.LANCZOS); p=f'{out}/{name}.webp'; i.save(p,quality=q,alpha_quality=92,method=6); print(name,i.size,os.path.getsize(p)); return i.size
save(final,'control-panel-1440',W,88); save(final,'control-panel-720',720,90); save(dfin,'control-panel-door-1440',W,86); save(dfin,'control-panel-door-720',720,88)
# door faces, cut from the straight-on renders
def rect(img,ppu,fx,fytop,cx,cy,k,x0,x1,y0,y1):
    X=lambda x:(cx+(x-cx)*k-fx)*ppu; Y=lambda y:(fytop-(cy+(y-cy)*k))*ppu; b=(X(x0),Y(y1),X(x1),Y(y0)); w,h=round(b[2]-b[0]),round(b[3]-b[1]); return img.transform((w,h),Image.EXTENT,b,Image.BICUBIC)
f=rect(L('doorFront'),u,-7,326,114,164,1500/(1500+100-110.2),.4,247.8,0,292); print('front bbox',f.getchannel('A').getbbox(),f.size); save(f,'control-panel-front',992,88)
b=L('doorBack'); bu=b.width/258; b2=rect(b,bu,247,298,247+129,-6+152,1500/(1500+100-104.8),247.8,495.2,0,292); print('back bbox',b2.getchannel('A').getbbox(),b2.size); save(b2,'control-panel-inside',992,88)
# plugs pulled and breakers off: only the places that differ, with soft edges, on an otherwise empty picture
alt=L('alt'); S=A['spot']; boxes={}
for k,(x0,x1,y0,y1) in {'j':(-8.5,6.5,-11,10),'u':(-8.5,6.5,-11.5,9),'t':(-8.5,6.5,-11.5,9),'f':(-8.5,6.5,-11.5,9)}.items(): x,y=S[k+'Plug'][:2]; boxes[k]=[x+x0,y+y0,x+x1,y+y1]
for k,n in (('cb1','cbA'),('cb2','cbB')): boxes[k]=[S[n+'0'][0]+.3,S[n+'0'][1]+11,S[n+'1'][0]-.3,S[n+'1'][1]-11]
d=ImageChops.difference(base.convert('RGB'),alt.convert('RGB')).convert('L').filter(ImageFilter.GaussianBlur(u/3)).point(lambda v:255 if v>16 else 0); print('all differences',[round(q/u,1) for q in d.getbbox()])
m=Image.new('L',alt.size,0)
for k,bx in boxes.items():
    c=[round(q*u) for q in bx]; g=d.crop(c).getbbox(); print(k,[round(q,1) for q in bx],'differs in',[round((q+o)/u,1) for q,o in zip(g,(c[0],c[1],c[0],c[1]))] if g else None); ImageDraw.Draw(m).rectangle(c,fill=255)
inner=m.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(u*.35)); parts=alt.copy(); parts.putalpha(ImageChops.multiply(inner,alt.getchannel('A'))); save(parts,'control-panel-parts',W,88)
A['alt']={k:[round(q,2) for q in v] for k,v in boxes.items()}; json.dump(A,open(out+'/anchors.json','w'))
