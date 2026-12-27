# strip.py <frames dir> <out dir> <name=file ...>: puts the frames of an object under each other and saves one WebP.
# The object stays as it is; its shadow gets lighter towards the rim, so the picture has no visible edge.
import sys,os; import numpy as np; from PIL import Image
src,out=sys.argv[1:3]; os.makedirs(out,exist_ok=True); N=16
def s(t): t=np.clip(t,0,1); return t*t*(3-2*t)
def rims(w,h,right):
    x,y=np.meshgrid(np.arange(w)+.5,np.arange(h)+.5); side=lambda a,b,c,d:s(x/(w*a))*s((w-x)/(w*b))*s(y/(h*c))*s((h-y)/(h*d))
    return side(.04,right,.05,.05),side(.26,.26,.3,.2)                      # for the object, for its shadow
for a in sys.argv[3:]:
    f,n=a.split('='); sheet=None
    for k in range(N):
        im=np.asarray(Image.open(f'{src}/{f}-{k:02d}.png').convert('RGBA'),float); h,w=im.shape[:2]
        if sheet is None: sheet=np.zeros((h*N,w,4)); hard,soft=rims(w,h,.2 if f=='drivers' else .04)
        al=im[...,3]/255; solid=s((al-.55)/.35); im[...,3]*=hard*(solid+(1-solid)*soft); sheet[h*k:h*(k+1)]=im
    p=f'{out}/{n}.webp' if '-' in n else f'{out}/folder-{n}.webp'; Image.fromarray(sheet.round().astype('uint8'),'RGBA').save(p,quality=72,alpha_quality=80,method=6); print(n,os.path.getsize(p)//1024,'KB')
