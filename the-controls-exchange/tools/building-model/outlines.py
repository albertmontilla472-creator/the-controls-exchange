# The outlines of the machines and the lines of the water for the page: picture inches from the top left corner, whole numbers
# python outlines.py <mask.png> <mask2.png> <picture with transparent ground> <out.json>
import sys,json,os; sys.path.insert(0,os.environ.get('CVLIB','.'))
import cv2,numpy as np
def outlines(src,out,close,grow,eps,least):
    J=json.load(open(src+'.json')); a=cv2.imread(src)[:,:,2]; H,W=a.shape; X0,Y0,X1,Y1=J['plane']; k=(X1-X0)/W; odd=lambda v:max(1,int(v/k))|1; e=lambda v:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(odd(v),odd(v)))
    for i,n in enumerate(J['marks']):
        m=(np.abs(a.astype(int)-(i+1)*4)<=1).astype(np.uint8); ys,xs=np.nonzero(m)
        if not len(ys): print('NOTHING',n); continue
        pad=90; y0,y1,x0,x1=max(0,ys.min()-pad),ys.max()+pad,max(0,xs.min()-pad),xs.max()+pad; m=cv2.copyMakeBorder(m[y0:y1,x0:x1],200,200,200,200,cv2.BORDER_CONSTANT)
        m=cv2.morphologyEx(m,cv2.MORPH_OPEN,e(1.2)); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,e(close)); m=cv2.dilate(m,e(grow)); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,e(grow*1.6)); m=cv2.GaussianBlur(m*255,(odd(grow*1.5),)*2,0); m=(m>127).astype(np.uint8)
        cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cs=sorted(cs,key=cv2.contourArea,reverse=True)
        if not cs: print('NOTHING LEFT',n); continue
        big=cv2.contourArea(cs[0]); p=[]
        for c in cs:
            if cv2.contourArea(c)<max(big*least,20/k/k): continue
            hull=cv2.convexHull(c)
            if cv2.contourArea(c)>cv2.contourArea(hull)*(.84 if eps>.9 else .5): c=hull
            c=cv2.approxPolyDP(c,eps/k,True)[:,0,:]; p.append([[int(round((x-200+x0)*k)) if eps>.9 else round((x-200+x0)*k,1),int(round((y-200+y0)*k)) if eps>.9 else round((y-200+y0)*k,1)] for x,y in c.tolist()])
        out[n]=p
    return J,k
out={}; J,k=outlines(sys.argv[1],out,11,5,1.3,.12); parts={}; outlines(sys.argv[2],parts,4,2.6,.45,.12)
X0,Y0,X1,Y1=J['plane']; b=cv2.imread(sys.argv[3],cv2.IMREAD_UNCHANGED); s=(X1-X0)/b.shape[1]
m=(b[:,:,3]>120).astype(np.uint8); m=cv2.copyMakeBorder(m,40,40,40,40,cv2.BORDER_CONSTANT); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5))); cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); cs=[c for c in cs if cv2.contourArea(c)>200]
sil=[[[int(round((x-40)*s)),int(round((y-40)*s))] for x,y in cv2.approxPolyDP(c,1.2,True)[:,0,:].tolist()] for c in cs]
flow=[(f[0],[[round(x-X0),round(Y1-y)] for x,y in f[1]],round(f[2],1)) for f in J['flow'] if f[0]]
json.dump(dict(size=[round(X1-X0,1),round(Y1-Y0,1)],marks=out,parts=parts,edge=sil,flow=flow),open(sys.argv[4],'w'))
c=(b[:,:,:3]*(b[:,:,3:]/255.)+(1-b[:,:,3:]/255.)*240).astype(np.uint8); c=cv2.resize(c,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC); t=2/s
for q,col in ((out,(0,120,255)),(parts,(255,60,200)),({'e':sil},(60,200,60))):
    for ps in q.values():
        for p in ps: cv2.polylines(c,[(np.array(p)*t*8).astype(int)],True,col,1,cv2.LINE_AA,3)
cv2.imwrite(sys.argv[4].replace('.json','.png'),c)
print(len(out),len(parts),{n:sum(len(q) for q in v) for n,v in {**out,**parts}.items()}); print(len(json.dumps([out,parts,sil],separators=(',',':'))),'letters outlines',len(json.dumps(flow,separators=(',',':'))),'water',[len(q) for q in sil])
