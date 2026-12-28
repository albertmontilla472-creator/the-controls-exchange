# Turned, cut and folded shapes for the plant scenes. Everything in inches: x right, y up, z to the viewer. Angles of a pipe along x: 0 up, 90 to the viewer, 180 down. Along y: 0 right, 90 to the viewer.
from kit import *; from parts import *
rad=math.radians
def _pt(axis,r,t,a,c1,c2):
    c,s=r*math.cos(a),r*math.sin(a); return (t,c1+c,c2+s) if axis=='x' else ((c1+c,t,c2+s) if axis=='y' else (c1+c,c2+s,t))
def turned(P,pts,m,axis,c1,c2,seg=64,a0=0,a1=360,smooth=True):
    """pts (r,t) turned around a line along x (c1=y,c2=z), y (c1=x,c2=z) or z (c1=x,c2=y); a0..a1 in degrees"""
    full=abs(a1-a0-360)<1e-6; n=seg if full else seg+1; rings=[[P.bm.verts.new(v(*_pt(axis,r,t,rad(a0+(a1-a0)*i/seg),c1,c2))) for i in range(n)] for r,t in pts]
    f=[P.bm.faces.new((a[i],a[(i+1)%n],b[(i+1)%n],b[i])) for a,b in zip(rings,rings[1:]) for i in range(n if full else n-1)]; P._finish(f,m,smooth); bmesh.ops.recalc_face_normals(P.bm,faces=f); return f
def shell(P,r0,r1,t0,t1,m,axis,c1,c2,window=None,inside=None,cut=None,seg=72):
    """Hollow cylinder with walls from r0 to r1. window=(u0,u1,a0,a1) leaves an opening with clean cut edges."""
    inside=inside or m; cut=cut or m
    def tubepiece(u0,u1,a0=0,a1=360):
        n=max(8,int(seg*(a1-a0)/360)); turned(P,[(r1,u0),(r1,u1)],m,axis,c1,c2,n,a0,a1); turned(P,[(r0,u1),(r0,u0)],inside,axis,c1,c2,n,a0,a1)
    def ringface(u,a0=0,a1=360): n=max(8,int(seg*(a1-a0)/360)); turned(P,[(r0,u),(r1,u)],cut,axis,c1,c2,n,a0,a1,False)
    if not window: tubepiece(t0,t1); ringface(t0); ringface(t1); return
    u0,u1,a0,a1=window; tubepiece(t0,u0); tubepiece(u1,t1); tubepiece(u0,u1,a1,a0+360); ringface(t0); ringface(t1); ringface(u0,a0,a1); ringface(u1,a0,a1)
    for a in (a0,a1): q=[P.bm.verts.new(v(*_pt(axis,r,u,rad(a),c1,c2))) for r,u in ((r0,u0),(r1,u0),(r1,u1),(r0,u1))]; P._finish([P.bm.faces.new(q)],cut)
def disc(P,r,t0,t1,m,axis,c1,c2,seg=64,bev=0):
    turned(P,[(.01,t0),(r-bev,t0),(r,t0+bev),(r,t1-bev),(r-bev,t1),(.01,t1)] if bev else [(.01,t0),(r,t0),(r,t1),(.01,t1)],m,axis,c1,c2,seg,smooth=False)
    return P
def dome(P,r,t,h,m,axis,c1,c2,seg=64,sign=1):
    """Dished head: starts at t with radius r and bulges by h"""
    turned(P,[(r*math.cos(rad(90*k/12)),t+sign*h*math.sin(rad(90*k/12))) for k in range(12)]+[(.01,t+sign*h)],m,axis,c1,c2,seg)
def bolts(P,R,n,t0,t1,s,axis,c1,c2,m=None,a0=0):
    for i in range(n): x,y,z=_pt(axis,R,0,rad(a0+360*i/n),c1,c2); P.cyl(*((y,z) if axis=='x' else ((x,z) if axis=='y' else (x,y))),t0,t1,s,m or inox,axis=axis,seg=6,smooth=False)
def rbox(P,cx,cy,cz,sx,sy,sz,m,ang=0,axis='z',bev=.1,about=None):
    old=set(P.bm.verts); P.box(cx-sx/2,cy-sy/2,cz-sz/2,cx+sx/2,cy+sy/2,cz+sz/2,m,bev,1); new=[q for q in P.bm.verts if q not in old]
    if ang: a={'x':'X','y':'Z','z':'Y'}[axis]; sg=-1 if axis=='z' else 1; bmesh.ops.rotate(P.bm,cent=v(*(about or (cx,cy,cz))),matrix=Matrix.Rotation(rad(ang)*sg,3,a),verts=new)
def flat(P,pts,m,smooth=False):
    P._finish([P.bm.faces.new([P.bm.verts.new(v(*q)) for q in pts])],m,smooth)
def slab_hole(P,y,x0,x1,z0,z1,cx,cz,r,m,n=64):
    """Flat horizontal plate with a round hole"""
    C=[];Q=[]
    for i in range(n):
        a=i*math.tau/n+math.pi/4; c,s=math.cos(a),math.sin(a); k=min(((x1-cx) if c>0 else (cx-x0))/max(abs(c),1e-6),((z1-cz) if s>0 else (cz-z0))/max(abs(s),1e-6)); C.append(P.bm.verts.new(v(cx+r*c,y,cz+r*s))); Q.append(P.bm.verts.new(v(cx+k*c,y,cz+k*s)))
    f=[P.bm.faces.new((C[i],C[(i+1)%n],Q[(i+1)%n],Q[i])) for i in range(n)]; P._finish(f,m)
def beam(P,p0,p1,h,w,m,t=.6):
    """I beam along x, y or z; p0 and p1 are the middle of its section at both ends"""
    (x0,y0,z0),(x1,y1,z1)=p0,p1
    if x0!=x1: P.box(x0,y0-h/2,z0-w/2,x1,y0-h/2+t,z0+w/2,m,.1); P.box(x0,y0+h/2-t,z0-w/2,x1,y0+h/2,z0+w/2,m,.1); P.box(x0,y0-h/2,z0-t/2.4,x1,y0+h/2,z0+t/2.4,m,0)
    elif z0!=z1: P.box(x0-w/2,y0-h/2,z0,x0+w/2,y0-h/2+t,z1,m,.1); P.box(x0-w/2,y0+h/2-t,z0,x0+w/2,y0+h/2,z1,m,.1); P.box(x0-t/2.4,y0-h/2,z0,x0+t/2.4,y0+h/2,z1,m,0)
    else: P.box(x0-w/2,y0,z0-h/2,x0+w/2,y1,z0-h/2+t,m,.1); P.box(x0-w/2,y0,z0+h/2-t,x0+w/2,y1,z0+h/2,m,.1); P.box(x0-t/2.4,y0,z0-h/2,x0+t/2.4,y1,z0+h/2,m,0)
