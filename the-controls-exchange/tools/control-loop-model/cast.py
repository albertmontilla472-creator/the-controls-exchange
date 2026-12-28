# Castings for the control loop as smooth solids: valve bodies whole and cut in half, yokes and actuator housings. Inches; x along the pipe, y up, z to the viewer.
# Own design after the usual shape of two-way globe valves; no maker's product. Writes out/cast.npz.   cast.py [step]
import sys,numpy as np; from skimage.measure import marching_cubes
H=float(sys.argv[1]) if len(sys.argv)>1 else .025; OUT={}
def smin(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1); return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k): return -smin(-a,-b,k)
length=lambda *a:np.sqrt(sum(q*q for q in a))
def ell(X,Y,Z,rx,ry,rz): k=length(X/rx,Y/ry,Z/rz); g=length(X/rx**2,Y/ry**2,Z/rz**2)+1e-9; return k*(k-1)/g
def cyl(U,V,T,r,t0,t1,e=0): d=length(U,V)-r+e; h=np.abs(T-(t0+t1)/2)-(t1-t0)/2+e; return np.minimum(np.maximum(d,h),0)+length(np.maximum(d,0),np.maximum(h,0))-e
def box(X,Y,Z,c,h,e=0):
    q=[np.abs(a-b)-k+e for a,b,k in zip((X,Y,Z),c,h)]; return np.minimum(np.maximum(np.maximum(q[0],q[1]),q[2]),0)+length(*(np.maximum(a,0) for a in q))-e
def prism(U,V,T,n,flat,t0,t1,e=.05,turn=0):
    a=np.arctan2(V,U)-turn; s=2*np.pi/n; a=(a+s/2)%s-s/2; d=length(U,V)*np.cos(a)-flat; h=np.abs(T-(t0+t1)/2)-(t1-t0)/2; return smax(d,h,e)
def line(X,Y,pts):
    d=np.full(X.shape,9e9,'f4')
    for (ax,ay),(bx,by) in zip(pts,pts[1:]): ux,uy=bx-ax,by-ay; t=np.clip(((X-ax)*ux+(Y-ay)*uy)/(ux*ux+uy*uy),0,1); d=np.minimum(d,length(X-ax-ux*t,Y-ay-uy*t))
    return d
def soft(pts,n=3):
    p=[np.array(q,float) for q in pts]
    for _ in range(n): p=[p[0]]+[q for a,b in zip(p,p[1:]) for q in (a*.75+b*.25,a*.25+b*.75)]+[p[-1]]
    return [tuple(q) for q in p]
def grid(lo,hi,h): return np.meshgrid(*[np.arange(a,b+h,h,dtype='f4') for a,b in zip(lo,hi)],indexing='ij')
def mesh(name,f,lo,h,kind=None):
    f=np.pad(f,1,constant_values=.5); V,F,N,_=marching_cubes(f,0); V=(V-1)*h+np.array(lo); c=V[F].mean(1); n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); n/=np.linalg.norm(n,axis=1)[:,None]+1e-12
    m=np.zeros(len(F),'u1') if kind is None else kind(c,n); OUT[name+'_v']=V.astype('f4'); OUT[name+'_f']=F.astype('i4'); OUT[name+'_m']=m; print(name,len(V),len(F),np.bincount(m))
# ---------------------------------------------------------------- the two bodies
BRIDGE=[(-1.62,1.32),(-1.3,.8),(-1.06,.3),(-.86,-.02),(-.6,-.12),(.6,-.12),(.86,-.22),(1.06,-.54),(1.3,-1.04),(1.58,-1.5)]
def small(cut):
    lo,hi=(-2.7,-2.1,-1.5),(2.7,2.2,.06 if cut else 1.5); X,Y,Z=grid(lo,hi,H)
    o=ell(X,Y,Z,1.78,1.52,1.42); o=smin(o,cyl(Y,Z,X,.98,-2.3,2.3),.35); o=smin(o,cyl(X,Z,Y,.95,0,1.98,.05),.3); o=smin(o,cyl(X,Z,Y,1.08,-1.86,0,.05),.3)
    for s in (-1,1): o=smin(o,prism(Y,Z,X,8,1.16,*sorted((s*1.72,s*2.55)),.07,np.pi/8*0),.06)
    outer=o.copy(); c=smin(ell(X,Y,Z,1.5,1.24,1.14),cyl(Y,Z,X,.7,-2.8,2.8),.3)
    s=smax(o,-c,.05); br=line(X,Y,soft(BRIDGE))-.135; br=smin(br,cyl(X,Z,Y,.8,-.42,.12,.06),.12); br=np.maximum(br,outer+.1); s=smin(s,br,.14)
    s=np.maximum(s,-cyl(X,Z,Y,.6,-.6,.3)); s=np.maximum(s,-cyl(X,Z,Y,.62,.9,2.4)); s=np.maximum(s,-cyl(X,Z,Y,.86,-2.6,-1.0))
    for q in (-1,1): s=np.maximum(s,-cyl(Y,Z,X,.83,*sorted((q*1.82,q*2.9))))
    if cut: s=np.maximum(s,Z)
    done(('small','smallcut')[cut],s,outer,lo,(X,Y,Z),cut)
def big(cut):
    k=1.72; h=H*1.5; lo,hi=(-4.4,-3.7,-3.7),(4.4,4.0,.09 if cut else 3.7); X,Y,Z=grid(lo,hi,h)
    o=ell(X,Y,Z,3.05,2.7,2.55); o=smin(o,cyl(Y,Z,X,1.62,-4.0,4.0),.6); o=smin(o,cyl(X,Z,Y,1.62,0,3.1),.5); o=smin(o,cyl(X,Z,Y,1.75,-2.9,0),.5)
    for s in (-1,1): o=smin(o,cyl(Y,Z,X,3.5,*sorted((s*3.6,s*4.25)),.04),.16)
    o=smin(o,cyl(X,Z,Y,2.25,2.86,3.32,.05),.12); o=smin(o,cyl(X,Z,Y,2.3,-3.2,-2.72,.05),.12)
    outer=o.copy(); c=smin(ell(X,Y,Z,2.68,2.32,2.16),cyl(Y,Z,X,1.28,-4.6,4.6),.45)
    s=smax(o,-c,.08); br=line(X,Y,soft([(a*k,b*k) for a,b in BRIDGE]))-.2; br=smin(br,cyl(X,Z,Y,1.42,-.72,.2,.08),.2); br=np.maximum(br,outer+.16); s=smin(s,br,.24)
    s=np.maximum(s,-cyl(X,Z,Y,1.12,-1,.5)); s=np.maximum(s,-cyl(X,Z,Y,1.05,1.6,4.2)); s=np.maximum(s,-cyl(X,Z,Y,1.4,-4.2,-1.8))
    if cut: s=np.maximum(s,Z)
    done(('big','bigcut')[cut],s,outer,lo,(X,Y,Z),cut,h)
def done(name,s,outer,lo,G,cut,h=None):
    h=h or H; n0=s.shape
    def kind(c,n):
        i=[np.clip(((c[:,k]-lo[k])/h).round().astype(int),0,n0[k]-1) for k in range(3)]; o=outer[i[0],i[1],i[2]]; m=np.where(o<-.06,2,0).astype('u1')
        if cut: m[(n[:,2]*np.sign(1)>.6)&(c[:,2]>-h*.8)]=1; m[(n[:,2]<-.6)&(c[:,2]>-h*.8)]=1
        return m
    mesh(name,s,lo,h,kind)
# ---------------------------------------------------------------- yoke: two legs between the bonnet and the actuator
def yoke(name,h,w,k=1):
    lo,hi=(-w-1,-.2,-1.2*k),(w+1,h+.5,1.2*k); q=H*1.2; X,Y,Z=grid(lo,hi,q); o=cyl(X,Z,Y,1.0*k,0,.62*k,.05); o=smin(o,box(X,Y,Z,(0,.34*k,0),(w+.1,.26*k,.5*k),.08),.25)
    for s in (-1,1):
        leg=box(X,Y,Z,(s*w,h/2+.1,0),(.17*k,h/2,.56*k),.06); rib=box(X,Y,Z,(s*(w-.16*k),h/2+.1,0),(.22*k,h/2-.1,.13*k),.05); o=smin(o,smin(leg,rib,.12),.3)
    o=smin(o,box(X,Y,Z,(0,h+.12,0),(w+.5*k,.16,.95*k),.08),.2); o=np.maximum(o,-cyl(X,Z,Y,.66*k,-1,2)); o=np.maximum(o,-cyl(X,Z,Y,.7*k,h-.5,h+1)); mesh(name,o,lo,q)
def housing():
    q=H*1.6; lo,hi=(-4.1,-.1,-3.1),(4.1,4.1,3.1); X,Y,Z=grid(lo,hi,q)
    t=np.clip(Y/1.5,0,1); a=box(X/(.93+.07*t),Y,Z/(.93+.07*t),(0,.8,0),(3.55,.8,2.55),.42); a=np.maximum(a,Y-1.56); a=np.minimum(a,box(X,Y,Z,(0,.1,0),(1.5,.1,1.1),.05)); mesh('base',a.astype('f4'),lo,q)
    t=np.clip((Y-1.6)/2,0,1); b=box(X/(1-.1*t*t),Y-.0*X,Z/(1-.1*t*t),(0,2.4,0),(3.7,1.15,2.7),.55); b=np.maximum(b,1.62-Y); b=smax(b,ell(X,Y-1.0,Z,7.4,2.42,6.4),.25); g=np.abs(Y-1.95)-.035; b=np.maximum(b,-np.maximum(g,-(b+.05))); mesh('lid',b.astype('f4'),lo,q)
small(0); small(1); big(0); big(1); yoke('yoke',4.0,1.32); yoke('yokeb',5.0,1.6,1.25); housing(); np.savez_compressed('out/cast.npz',**OUT)
