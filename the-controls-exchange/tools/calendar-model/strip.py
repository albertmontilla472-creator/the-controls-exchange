# Puts the four steps of the pad side by side, takes out the gray of the shadow plane and draws a soft shadow. python strip.py <out/pad0..3.png> -> calendar-pad.webp
import sys; from PIL import Image,ImageFilter; import numpy as np
F=[]
for path in sys.argv[1:5]:
    a=np.array(Image.open(path).convert('RGBA')).astype(float); al=np.clip((a[...,3]-150)/105,0,1); h,w=al.shape
    sh=Image.new('L',(w,h),0); sh.paste(Image.fromarray((al*255).astype('uint8')),(0,5)); yy,xx=np.mgrid[0:h,0:w]
    sh=np.array(sh.filter(ImageFilter.GaussianBlur(4))).astype(float)/255*.34*np.clip(np.minimum.reduce([xx,yy,w-1-xx,h-1-yy])/6,0,1)
    A=al+sh*(1-al); rgb=(a[...,:3]*al[...,None]+np.array([20,24,30])*(sh*(1-al))[...,None])/np.maximum(A,1e-4)[...,None]
    F.append(Image.fromarray(np.dstack([rgb.clip(0,255),A*255]).astype('uint8')))
w,h=F[0].size; W=Image.new('RGBA',(w*len(F),h))
for i,f in enumerate(F): W.paste(f,(w*i,0))
W.resize((round(w*.75)*len(F),round(h*.75)),Image.LANCZOS).save('calendar-pad.webp',quality=90,method=6)
