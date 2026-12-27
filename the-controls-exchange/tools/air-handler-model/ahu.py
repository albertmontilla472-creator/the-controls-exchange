# Builds and renders the cutaway air handler. Own design; no real product is copied.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import kit; from kit import *
from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PASS=args.get('pass','base'); PX=int(args.get('px',1000)); SPP=int(args.get('spp',24)); OUT=args.get('out','out/'+PASS+'.png')
random.seed(5); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
# damper positions 0..1, shown in this picture
OA,RA,EA=float(args.get('oa',.2)),float(args.get('ra',.8)),float(args.get('ea',.2))
# ---------------------------------------------------------------- materials
shell=mat('shell','#c9ced1',.42,bump=.04,bscale=200); inner=mat('inner','#e4e7e8',.4,bump=.03,bscale=160); cut=mat('cut','#cf2f26',.5); foam=mat('foam','#e3c065',.9,bump=.5,bscale=90)
galv=mat('galv','#b9c0c5',.36,.85,bump=.06,bscale=26); galv2=mat('galv2','#9ea6ac',.4,.8,bump=.05,bscale=26); alu=mat('alu','#d3d8db',.3,.9); steel=mat('steel','#b4babf',.28,1); dark=mat('dark','#0b0c0d',.8); black=mat('black','#1a1c1e',.5); rubber=mat('rubber','#141617',.78)
copper=mat('copper','#c9784a',.26,1); brass=mat('brass','#c9a35c',.3,1); finh=mat('finh','#cdd2d5',.34,.8); finc=mat('finc','#8fb8d6',.36,.55); stain=mat('stain','#c4c9cc',.2,1); base=mat('base','#4a5157',.5,.3); conc=mat('conc','#bdb9b1',.9,bump=.35,bscale=70)
DIRTY='dirty' in args; media=mat('media','#7d7362' if DIRTY else '#dfe9ef',.95,bump=.3,bscale=300); card=mat('card','#c9ae85',.9); mesh=mat('mesh','#a9b0b5',.4,.7); motorm=mat('motorm','#2f5876',.42,.2,bump=.05,bscale=300); housing=mat('housing','#aab2b7',.38,.75,bump=.05,bscale=24); wheelm=mat('wheelm','#b9c1c6',.45,.35); shaftm=mat('shaftm','#d5d9dc',.18,1); cast=mat('cast','#3f474d',.55,.3); belt=mat('belt','#191a1b',.7); flexm=mat('flexm','#59626a',.85)
ins=mat('ins','#24272a',.8,bump=.2,bscale=200); insr=mat('insr','#d9dbda',.7); white=mat('white','#eceeed',.4); lgray=mat('lgray','#d6dadc',.42); mgray=mat('mgray','#8d959b',.5); slate=mat('slate','#3d4854',.45); red=mat('red','#d2322a',.4); yellow=mat('yellow','#eec32b',.45); wallm=mat('wallm','#b58a72',.92,bump=.35,bscale=60); brick=mat('brick','#a9694e',.9,bump=.5,bscale=50); wallc=mat('wallc','#d8d4cb',.9,bump=.2,bscale=60); capil=mat('capil','#cf7f4c',.25,1); spring=mat('spring','#d9a92f',.4,.4); clear=mat('clear','#cfe0ea',.06,trans=.9,ior=1.15)
SPOT={}
def rbox(P,cx,cy,cz,sx,sy,sz,m,ang=0,axis='z',bev=.1,about=None):
    """A box that is turned around the scene's x, y or z axis (degrees), about its center or another point"""
    old=set(P.bm.verts); P.box(cx-sx/2,cy-sy/2,cz-sz/2,cx+sx/2,cy+sy/2,cz+sz/2,m,bev,1); new=[q for q in P.bm.verts if q not in old]
    if ang:
        a={'x':'X','y':'Z','z':'Y'}[axis]; sg=-1 if axis=='z' else 1; c=v(*(about or (cx,cy,cz))); bmesh.ops.rotate(P.bm,cent=c,matrix=Matrix.Rotation(math.radians(ang)*sg,3,a),verts=new)
def lathe(P,cx,cy,pts,m,seg=48):
    """pts: list of (r,z); turned around a line parallel to z"""
    rings=[[P.bm.verts.new(v(cx+r*math.cos(i*math.tau/seg),cy+r*math.sin(i*math.tau/seg),z)) for i in range(seg)] for r,z in pts]; new=[]
    for a,b in zip(rings,rings[1:]):
        for i in range(seg): j=(i+1)%seg; new.append(P.bm.faces.new((a[i],a[j],b[j],b[i])))
    P._finish(new,m,True); bmesh.ops.recalc_face_normals(P.bm,faces=new)
def poly(P,pts,m): f=P.bm.faces.new([P.bm.verts.new(v(*q)) for q in pts]); P._finish([f],m); return f
def screw(x,y,z,r=1.1,m=steel): P=Part('sc'); P.cyl(x,y,z,z+.8,r,m,seg=6,smooth=False); P.done()
# ---------------------------------------------------------------- sandwich panels with a red cut edge
def wall(x0,y0,z0,x1,y1,z1,axis,cutside=None,holes=()):
    """axis = thin direction. cutside like '+z': that edge shows the cut: skin red, foam in between"""
    P=Part('wall'); a=[x0,y0,z0]; b=[x1,y1,z1]; i='xyz'.index(axis); t=.7
    o1,o2=list(b),list(a); o1[i]=a[i]+t; o2[i]=b[i]-t
    P.box(*a,*o1,shell if axis!='y' else galv,0); P.box(*o2,*b,inner,0); fa,fb=list(a),list(b); fa[i]+=t; fb[i]-=t; P.box(*fa,*fb,foam,0)
    if cutside:
        j='xyz'.index(cutside[1]); s=cutside[0]=='+'; e=b[j] if s else a[j]
        for w in ((a[i]-.15,a[i]+t+.35),(b[i]-t-.35,b[i]+.15)):
            q0,q1=list(a),list(b); q0[i],q1[i]=w; q0[j],q1[j]=(e-.6,e+.35) if s else (e-.35,e+.6); P.box(*q0,*q1,cut,0)
    P.done()
D=150; L=560; H=170; T=6
def cabinet():
    # floor and roof strip, back wall
    wall(0,0,0,L,T,D,'y','+z'); P=Part('floor'); P.box(T,T-.2,T,L-T,T+.3,D-1,galv,0); P.done()
    P=Part('back'); P.box(0,T,0,L,H,.8,shell,0); P.box(0,T,T-.8,L,H-T,T,inner,0); P.box(0,T,.8,L,H,T-.8,foam,0); P.done()
    for a,b in ((0,45),(101,L)): wall(a,H-T,0,b,H,58,'y','+z')
    wall(45,H-T,0,101,H,26,'y','+z')
    # panel joints on the back wall
    P=Part('joint')
    for x in (112,162,228,326,438): P.box(x-.4,T,T-.1,x+.4,H-T,T+.25,mgray,0); 
    P.done()
    # left end wall with the opening for the damper, right end wall with the outlet
    for y0,y1,z0,z1 in ((T,26,0,D),(146,H-T,0,58),(26,146,0,12),(26,146,138,D)): wall(0,y0,z0,T,y1,z1,'x','+z' if z1 in (D,58) else None)
    for y0,y1,z0,z1 in ((T,104,0,D-46),(158,H-T,0,58),(104,158,0,34)): wall(L-T,y0,z0,L,y1,z1,'x','+z')
    P=Part('liner'); P.box(L-.2,H-T,0,L+.5,H+.1,58.2,shell,0)          # end of the roof, sleeves in the openings
    for a in ((25.8,12,27,138),(145,12,146.2,138),(26,11.8,146,13),(26,137,146,138.2)): P.box(-.4,a[0],a[1],T+.5,a[2],a[3],galv,0)
    for a in ((44.8,26,46,112),(100,26,101.2,112)): P.box(a[0],H-T-.5,a[1] if 0 else 26,a[2],H+.4,58.4,galv,0)
    P.box(45,H-T-.5,25.8,101,H+.4,27,galv,0); P.done()
    # posts of the frame that stay in front
    P=Part('post')
    for x in (108,): P.box(x-3,T,D-7,x+3,H,D-1,alu,.6); P.box(x-2.8,H-5.8,56,x+2.8,H-.2,D-6.8,alu,.4)
    P.done()
    # base channel, pad
    P=Part('base')
    for z0,z1 in ((0,6),(D-6,D)): P.box(0,-13,z0,L,0,z1,base,.5)
    for z in (0,D-1.6): P.box(0,-13.4,z-3 if z else -3,L,-12,z+6,base,.2); P.box(0,-1.2,z-3 if z else -3,L,0,z+4.6,base,.2)
    for x in range(20,L,104): P.box(x,-13,2,x+6,0,D-2,base,.3)
    P.done(); P=Part('pad'); P.box(-22,-24,-14,L+260,-13.4,D+26,conc,1.2,3); P.done()
    for x in (60,300,520): Q=Part('lift'); Q.cyl(x,-6.6,D-.2,D+.5,3.2,dark,seg=20); Q.done()
    decal('plate',392,-12,D+.6,39)
# ---------------------------------------------------------------- dampers
def blade(P,cx,cy,w,z0,z1,ang,m=galv):
    """Airfoil blade, long side along z; ang 0 = upright"""
    n=8; a=math.radians(ang); pts=[]
    for s in (1,-1):
        for i in range(n): t=i/n; u=s*(1-2*t)*w/2; h=s*1.5*math.sqrt(max(0,1-(1-2*t)**2)); pts.append((u,h))
    pr=[(cx+u*math.sin(a)+h*math.cos(a),cy+u*math.cos(a)-h*math.sin(a)) for u,h in pts]; f=[]
    A=[P.bm.verts.new(v(x,y,z0)) for x,y in pr]; B=[P.bm.verts.new(v(x,y,z1)) for x,y in pr]
    for i in range(len(pr)): j=(i+1)%len(pr); f.append(P.bm.faces.new((A[i],A[j],B[j],B[i])))
    P._finish(f,m,True); e=[P.bm.faces.new(A),P.bm.faces.new(B)]; P._finish(e,galv2); bmesh.ops.recalc_face_normals(P.bm,faces=f+e)
def damper(kind,x,y,span,z0,z1,n,pos,name):
    """kind 'v': blades above each other in a wall (air along x). kind 'h': beside each other (air along y). x,y = middle of the frame"""
    P=Part('dmp'); p=span/n; ang=pos*88
    if kind=='v':
        for s in (-1,1): P.box(x-6,y+s*(span/2+1)-1,z0-2,x+6,y+s*(span/2+1)+1,z1+2,galv2,.2)
        for z in (z0-2,z1): P.box(x-6,y-span/2-1,z,x+6,y+span/2+1,z+2,galv2,.2)
    else:
        for s in (-1,1): P.box(x+s*(span/2+1)-1,y-6,z0-2,x+s*(span/2+1)+1,y+6,z1+2,galv2,.2)
        for z in (z0-2,z1): P.box(x-span/2-1,y-6,z,x+span/2+1,y+6,z+2,galv2,.2)
    link_=[]
    for i in range(n):
        o=(i-(n-1)/2)*p; sg=1 if i%2 else -1
        cx,cy=(x,y+o) if kind=='v' else (x+o,y); a=(sg*ang) if kind=='v' else 90+sg*ang
        blade(P,cx,cy,p*.97,z0+.4,z1-.4,a); P.cyl(cx,cy,z1-1,z1+5.4,1.3,steel,seg=14)
        r=5.2; al=math.radians(a+(45 if kind=='v' else 45)); ex,ey=cx+r*math.sin(al)*1,cy+r*math.cos(al); rbox(P,(cx+ex)/2,(cy+ey)/2,z1+4,1.6,r+2,1,steel,math.degrees(al)*-1,'z',.2); P.cyl(ex,ey,z1+3.2,z1+5.6,.9,brass,seg=12); link_.append((ex,ey))
    for (ax,ay),(bx,by) in zip(link_,link_[1:]):
        d=math.hypot(bx-ax,by-ay); rbox(P,(ax+bx)/2,(ay+by)/2,z1+5.1,1.1,d,.5,steel,-math.degrees(math.atan2(bx-ax,by-ay)),'z',0)
    P.done(); k=n//2; o=(k-(n-1)/2)*p; c=(x,y+o) if kind=='v' else (x+o,y); return c,z1
def dactuator(cx,cy,z,pos,dx=0,dy=-10):
    """Damper actuator on the blade shaft: body, clamp that turns with it"""
    P=Part('dact'); P.box(cx-7,cy-16,z+5.8,cx+7,cy+6,z+15,slate,1.2,3); P.box(cx-6,cy-15,z+15,cx+6,cy-7,z+15.3,lgray,.2); P.cyl(cx,cy,z+5,z+19,1.5,steel,seg=16); P.cyl(cx,cy,z+15,z+17,4.6,black,seg=28); P.done()
    Q=Part('dcl'); rbox(Q,cx,cy+2.6,z+17.6,2.2,9,1.2,yellow,-90*pos,'z',.3,about=(cx,cy,z+17.6)); Q.done()
# ---------------------------------------------------------------- filters, coils, pipes
def filters():
    x0,x1=119,131; P=Part('rack')
    for y in (T+1.4,58.6,110.2,161.6): P.box(x0-1.9,y-1,T,x1+1.9,y+1,D-2.6,galv2,.2)
    for z in (T,75,D-5): P.box(x0-1.6,T,z,x1+1.6,H-T,z+2,galv2,.2)
    P.done()
    for y in (T+2.4,60,111.6):
        for z in (T+2.4,77.4):
            w,h=66,48.2; Q=Part('flt'); 
            for a in ((y,z,y+2.2,z+w),(y+h-2.2,z,y+h,z+w),(y,z,y+h,z+2.2),(y,z+w-2.2,y+h,z+w)): Q.box(x0,a[0],a[1],x1,a[2],a[3],card,.1)
            n=13; st=(w-4.4)/n; f=[]; pr=[]
            for i in range(n): pr+= [(x1-1,z+2.2+i*st),(x0+1,z+2.2+(i+.5)*st)]
            pr.append((x1-1,z+w-2.2)); A=[Q.bm.verts.new(v(x,y+2,q)) for x,q in pr]; B=[Q.bm.verts.new(v(x,y+h-2,q)) for x,q in pr]
            for i in range(len(pr)-1): f.append(Q.bm.faces.new((A[i],A[i+1],B[i+1],B[i])))
            Q._finish(f,media)
            for i in range(1,6): Q.box(x1-1.2,y+2+i*(h-4)/6-.25,z+2,x1-.7,y+2+i*(h-4)/6+.25,z+w-2,mesh,0)
            Q.done()
def coil(x0,x1,y0,y1,rows,fin,name):
    z0,z1=14,136; P=Part('coil'+name)
    for z in (z0-1,z1): P.box(x0-1,y0-3,z,x1+1,y1+3,z+1.4,galv,.1)
    for y in (y0-3.1,y1+.1): P.box(x0-1.3,y,z0-1.3,x1+1.3,y+3,z1+1.8,galv,.2)
    n=78; st=(z1-z0)/n
    for i in range(n): P.box(x0,y0,z0+i*st+.4,x1,y1,z0+i*st+1.02,fin,0)
    P.box((x0+x1)/2-1,y0,z0,(x0+x1)/2+1,y1,z1,galv2,0); P.done()
    # copper bends on the end plate
    px=(x1-x0)/rows; ty=8.6; n=int((y1-y0-4)/ty); U=Part('ub'+name)
    pts=[]
    for r in range(rows):
        cx=x0+(r+.5)*px
        for k in range(n):
            cy=y0+4+k*ty+(ty/2 if r%2 else 0)
            if cy>y1-2: continue
            U.cyl(cx,cy,z1+1.2,z1+2.2,2,copper,seg=14); pts.append((r,k,cx,cy))
    U.done()
    for r in range(rows):
        q=[(cx,cy) for a,k,cx,cy in pts if a==r]
        for i in range(r%2,len(q)-1,2): (ax,ay),(bx,by)=q[i],q[i+1]; wire([(ax,ay,z1+1),(ax,ay+.4,z1+4.6),((ax+bx)/2,(ay+by)/2,z1+7.2),(bx,by-.4,z1+4.6),(bx,by,z1+1)],copper,1.55,key='u')
    return z1
def header(x,y0,y1,z,r): P=Part('hdr'); P.cyl(x,z,y0,y1,r,copper,axis='y',seg=26); P.cyl(x,z,y0-.8,y0,r*.9,copper,axis='y',seg=26); P.cyl(x,z,y1,y1+.8,r*.9,copper,axis='y',seg=26); P.done()
def pipe(x,y,zh,zf,r,m,label,lw,lab_y,valve=None):
    """From a header stub to the front, then down through the pad"""
    wire([(x,y,zh),(x,y,zf-6),(x,y-.6,zf-2.2),(x,y-3.4,zf-.2),(x,y-8,zf),(x,-13,zf)],m,r,key=label)
    F=Part('flr'); F.cyl(x,zf,-13.4,-12.2,r+2.4,steel,axis='y',seg=30); F.done()
    if label: o=decal(label,0,0,0,lw); o.rotation_euler=(0,math.radians(90),0) ; o.location=v(x+4.5*lw/30,lab_y,zf+r+.3)
def valve(x,y,z,r,name,big=1):
    """Ball valve with a quarter turn actuator; the dial shows the position"""
    P=Part('vlv'); P.cyl(x,z,y-11*big,y-7*big,r+2.2,brass,axis='y',seg=8,smooth=False); P.cyl(x,z,y+7*big,y+11*big,r+2.2,brass,axis='y',seg=8,smooth=False); P.cyl(x,z,y-8*big,y+8*big,r+1.4,brass,axis='y',seg=28); P.cyl(x,y,z,z+r+7,2.6,brass,seg=18); P.done()
    w=9.5*big; zz=z+r+5; A=Part('act'); A.box(x-w,y-w*.85,zz,x+w,y+w*1.35,zz+12*big,slate,1.6,3); A.box(x-w+1.4,y-w*.85-1.6,zz+3,x-w+5,y-w*.85,zz+6.6,black,.4); A.done()
    s=15*big; decal('act',x-s/2,y-s/2+1.2*big,zz+12*big+.15,s); SPOT['dial'+name]=(x,y+1.2*big,zz+12*big+.4,5*big)
    wire([(x-w+3.2,y-w*.85,zz+4.8),(x-w+3,y-w*.85-9,zz+6),(x-w-1,y-w*.85-22,zz-1),(x-w-3,-12,zz-6)],black,.9,key='cab')
# ---------------------------------------------------------------- fan
FX_,FY_=425,80; FZ0,FZ1=38,108; RI=39
def fan():
    P=Part('fan'); n=61; arc=[]
    for i in range(n+1): t=i/n; ph=math.radians(35-305*t); r=50+26*t; arc.append((FX_+r*math.cos(ph),FY_+r*math.sin(ph),ph))
    top,lip=arc[-1],arc[0]; xo=546
    outer=[(x,y) for x,y,_ in arc]
    for z in (FZ0,FZ1):
        f=[]; I=[P.bm.verts.new(v(FX_+RI*math.cos(p),FY_+RI*math.sin(p),z)) for *_,p in arc]; O=[P.bm.verts.new(v(x,y,z)) for x,y in outer]
        for i in range(n): f.append(P.bm.faces.new((I[i],I[i+1],O[i+1],O[i])))
        m=7; inn=[(FX_+RI*math.cos(math.radians(90-55*i/m)),FY_+RI*math.sin(math.radians(90-55*i/m))) for i in range(m+1)]
        ring=[P.bm.verts.new(v(x,y,z)) for x,y in inn]+[P.bm.verts.new(v(x,y,z)) for x,y in ((lip[0],lip[1]),(xo,lip[1]),(xo,top[1]),(top[0],top[1]))]; f.append(P.bm.faces.new(ring)); P._finish(f,housing); bmesh.ops.recalc_face_normals(P.bm,faces=f)
    sheet=outer+[(xo,top[1])]; f=[]
    A=[P.bm.verts.new(v(x,y,FZ0)) for x,y in sheet]; B=[P.bm.verts.new(v(x,y,FZ1)) for x,y in sheet]
    for i in range(len(sheet)-1): q=P.bm.faces.new((A[i],A[i+1],B[i+1],B[i])); f.append(q)
    a=[P.bm.verts.new(v(x,y,z)) for x,y,z in ((lip[0],lip[1],FZ0),(xo,lip[1],FZ0),(xo,lip[1],FZ1),(lip[0],lip[1],FZ1))]; f.append(P.bm.faces.new(a)); P._finish(f,housing,True); P.done()
    for z in (FZ0,FZ1): wire([(x,y,z) for x,y in outer[::3]]+[(xo,top[1],z)],galv2,1,key='flg'); wire([(lip[0],lip[1],z),((lip[0]+xo)/2,lip[1],z),(xo,lip[1],z)],galv2,1,key='flg')
    for i in range(4,58,6): x,y,ph=arc[i]; screw(FX_+(math.hypot(x-FX_,y-FY_)-4)*math.cos(ph),FY_+(math.hypot(x-FX_,y-FY_)-4)*math.sin(ph),FZ1,.9)
    # inlet ring, frame around the outlet
    R=Part('inlet'); lathe(R,FX_,FY_,[(RI+5.5,FZ1+.3),(RI+5,FZ1+2.2),(RI+3.2,FZ1+3.6),(RI+1.2,FZ1+3.4),(RI-.4,FZ1+1.6),(RI-1.2,FZ1-1),(RI-1,FZ1-3)],galv,72); R.done()
    # wheel
    if PASS!='nowheel': wheel(float(args.get('wheel',0)))
    # legs, support of the shaft bearing
    B=Part('legs')
    for x in (372,478): B.box(x-3,17,FZ1-4,x+3,58,FZ1+1,galv2,.4); B.box(x-3,17,FZ0-1,x+3,58,FZ0+4,galv2,.4)
    B.box(384,FY_-6.4,FZ1+4,466,FY_-1.8,FZ1+9,galv2,.4)
    for x in (386,464): B.box(x-2.4,FY_-26,FZ1+1,x+2.4,FY_-1.8,FZ1+5,galv2,.3)
    B.box(FX_-9,FY_-2,FZ1+3,FX_+9,FY_+1,FZ1+10,cast,.8); B.cyl(FX_,FY_,FZ1+3.4,FZ1+9.6,5.8,cast,seg=32); B.cyl(FX_,FY_,FZ1+9.4,FZ1+10,4,steel,seg=24); B.done()
    for x in (FX_-7,FX_+7): Q=Part('bb'); Q.cyl(x,FZ1+6.5,FY_+1,FY_+3,1.6,steel,axis='y',seg=6,smooth=False); Q.done()
    S_=Part('shaft'); S_.cyl(FX_,FY_,FZ0-10,FZ1+27,3,shaftm,seg=28); S_.done()
    # frame on springs
    F=Part('fbase')
    for z in (34,118): F.box(356,11,z-3.6,546,17,z+3.6,base,.6)
    for x in (360,450,540): F.box(x-3,11.4,31,x+3,16.6,121,base,.4)
    F.done()
    for x in (366,536):
        for z in (34,118): 
            C=Part('iso'); C.box(x-6,T,z-6,x+6,T+1.2,z+6,black,.3); C.cyl(x,z,T+1,11,2,steel,axis='y',seg=14); C.done()
            wire([(x+4*math.cos(k*math.pi/4),T+1.4+k*.135,z+4*math.sin(k*math.pi/4)) for k in range(33)],spring,.75,key='spr')
def wheel(turn):
    W=Part('wheel'); rot=math.radians(turn); n=36
    lathe(W,FX_,FY_,[(37.4,FZ1-5.6),(37.4,FZ1-4.2),(44,FZ1-4.2),(44,FZ1-5.6)],wheelm,72); lathe(W,FX_,FY_,[(6,79.6),(43,79.6),(43,78.4),(6,78.4)],wheelm,72); W.cyl(FX_,FY_,70,90,8,cast,seg=36); W.cyl(FX_,FY_,78,82,16,wheelm,seg=48)
    for i in range(n):
        a=rot+i*math.tau/n; q=[]
        for t in range(5): u=t/4; r=31.5+12*u; b=a-.2*u*u-.02; q.append((FX_+r*math.cos(b),FY_+r*math.sin(b)))
        f=[]; A=[W.bm.verts.new(v(x,y,44)) for x,y in q]; B=[W.bm.verts.new(v(x,y,FZ1-5)) for x,y in q]
        for j in range(4): f.append(W.bm.faces.new((A[j],A[j+1],B[j+1],B[j])))
        W._finish(f,wheelm,True)
    W.done()
SZ=FZ1+13; MX,MY=507,37; RS,RM=21,9.5        # belt plane, motor center, sheave radii
def drive(spokes):
    # belts as two loops around both sheaves
    if PASS not in ('nobelt',):
        d=math.hypot(MX-FX_,MY-FY_); th=math.atan2(MY-FY_,MX-FX_); g=math.acos((RS-RM)/d); pts=[]
        for i in range(25): a=th+g+(math.tau-2*g)*i/24; pts.append((FX_+RS*math.cos(a),FY_+RS*math.sin(a)))
        for i in range(13): a=th-g+2*g*i/12; pts.append((MX+RM*math.cos(a),MY+RM*math.sin(a)))
        for z in (SZ+1.6,SZ+5.4):
            P=Part('belt'); n=len(pts); w=1.35; R=[]
            for i,(x,y) in enumerate(pts):
                (ax,ay),(bx,by)=pts[i-1],pts[(i+1)%n]; l=math.hypot(bx-ax,by-ay); nx,ny=(by-ay)/l,-(bx-ax)/l; R.append([P.bm.verts.new(v(x+nx*o,y+ny*o,zz)) for o,zz in ((-1,z-w*.6),(1.1,z-w),(1.1,z+w),(-1,z+w*.6))])
            f=[]
            for i in range(n):
                a,b=R[i],R[(i+1)%n]
                for k in range(4): f.append(P.bm.faces.new((a[k],a[(k+1)%4],b[(k+1)%4],b[k])))
            P._finish(f,belt,True); bmesh.ops.recalc_face_normals(P.bm,faces=f); P.done()
    # rims of the sheaves: they look the same in every position
    P=Part('rim'); lathe(P,FX_,FY_,[(RS-5,SZ-1),(RS+.8,SZ-1),(RS+.8,SZ+0),(RS-2,SZ+1.6),(RS+.8,SZ+3.2),(RS+.8,SZ+3.8),(RS-2,SZ+5.4),(RS+.8,SZ+7),(RS+.8,SZ+8),(RS-5,SZ+8),(RS-5,SZ-1)],cast,72)
    lathe(P,MX,MY,[(.1,SZ-1),(RM+.6,SZ-1),(RM+.6,SZ),(RM-1.6,SZ+1.6),(RM+.6,SZ+3.2),(RM+.6,SZ+3.8),(RM-1.6,SZ+5.4),(RM+.6,SZ+7),(RM+.6,SZ+8),(RM-2.4,SZ+8)],cast,48); P.done()
    if PASS=='nobelt':        # the torn belts lie on the frame
        wire([(470,18.4,124),(452,18.2,131),(430,8.6,136),(446,7.4,143),(470,7.6,138),(489,8.2,143),(500,7.4,136),(484,9,130),(462,8.4,134),(441,8,140),(424,7.6,133)],belt,1.5,key='torn')
    if spokes: disc()
    SPOT['sheave']=(FX_,FY_,SZ+7.4,RS-4.6); SPOT['msheave']=(MX,MY,SZ+8,RM-2.2)
def disc(flat=False):
    P=Part('spk'); z=SZ+2
    P.cyl(FX_,FY_,SZ-1,SZ+9,7.4,cast,seg=36); P.cyl(FX_,FY_,SZ+8.8,SZ+10.6,3,shaftm,seg=26)
    for i in range(3): a=i*math.tau/3+.5; P.cyl(FX_+5.2*math.cos(a),FY_+5.2*math.sin(a),SZ+8.8,SZ+9.8,1,steel,seg=6,smooth=False)
    for i in range(5): a=i*72; rbox(P,FX_,FY_+11,SZ+3.6,4.6,11,5,cast,a,'z',.8,about=(FX_,FY_,SZ+3.6))
    P.cyl(MX,MY,SZ+1,SZ+7.2,RM-2.2,cast,seg=40); P.cyl(MX,MY,SZ+7,SZ+9.6,2.3,shaftm,seg=24)
    for i in range(3): a=i*math.tau/3; P.cyl(MX+5*math.cos(a),MY+5*math.sin(a),SZ+7,SZ+8.2,.95,steel,seg=6,smooth=False)
    rbox(P,MX,MY+2,SZ+9.4,1,2.4,.8,dark,0); rbox(P,FX_,FY_+2.6,SZ+10.4,1.2,2.6,.8,dark,0); P.done()
def motor():
    P=Part('motor'); r=15; P.cyl(MX,MY,48,106,r-1.4,motorm,seg=48); P.cyl(MX,MY,43,50,r+.4,motorm,seg=48,r2=r+.4); P.cyl(MX,MY,104,110,r+.4,motorm,seg=48,r2=r-1); P.cyl(MX,MY,36,43,r-.6,motorm,seg=48); P.cyl(MX,MY,110,SZ+3,2.4,shaftm,seg=24)
    for i in range(34): rbox(P,MX,MY+r-.5,77,1,2.6,54,motorm,i*360/34,'z',.1,about=(MX,MY,77))
    P.box(MX-13,16.6,52,MX+13,21,102,motorm,.6); P.box(MX+6,MY+8,64,MX+21,MY+21,88,motorm,1,3); P.done()
    for z in (56,98): screw(MX,0,0) if 0 else None
    wire([(MX+20,MY+14,76),(MX+30,MY+14,78),(MX+37,MY+4,80),(MX+38,20,80),(MX+38,T,80)],mgray,2.2,key='cond')
# ---------------------------------------------------------------- ducts, wall of the building, instruments
def duct(x0,x1,y0,y1,z0,z1,cutx,m=galv,sides='tb'):
    """Sheet metal duct along x; its front is open from cutx[0] to cutx[1]"""
    P=Part('duct'); t=.9; P.box(x0,y0,z0,x1,y1,z0+t,m,0)
    if 't' in sides: P.box(x0,y1-t,z0,x1,y1,z1,m,0)
    if 'b' in sides: P.box(x0,y0,z0,x1,y0+t,z1,m,0)
    for a,b in ((x0,cutx[0]),(cutx[1],x1)):
        if b>a: P.box(a,y0,z1-t,b,y1,z1,m,0)
    a,b=max(x0,cutx[0]),min(x1,cutx[1])
    for y in (y0,y1): P.box(a,y-t*.9,z1-.4,b,y+t*.9,z1+.7,cut,0)
    for x in cutx:
        if x0<x<x1: P.box(x-.9,y0,z1-.4,x+.9,y1,z1+.7,cut,0)
    P.done()
def marks():
    decal('dra',440,220,RZ1+.4,80); decal('dsa',681,126,112.6,38)
def flange(x,y0,y1,z0,z1,w=2.2,m=galv2):
    P=Part('flng'); 
    for a in ((y0-w,z0-w,y0,z1+w),(y1,z0-w,y1+w,z1+w),(y0-w,z0-w,y1+w,z0)): P.box(x-1,a[0],a[1],x+1,a[2],a[3],m,.1)
    P.done()
RY0,RY1,RZ0,RZ1=202,256,28,112
def ducts():
    # return duct, drop into the mixing box, relief part
    P=Part('ret'); t=.9; P.box(-62,RY1-t,RZ0,820,RY1,RZ1,galv,0); P.box(-62,RY0,RZ0,820,RY1,RZ0+t,galv,0); P.box(-62,RY0,RZ0,45,RY0+t,RZ1,galv,0); P.box(101,RY0,RZ0,820,RY0+t,RZ1,galv,0); P.box(214,RY0,RZ1-t,820,RY1,RZ1,galv,0)
    for y in (RY0,RY1): P.box(-62 if y==RY1 else -62,y-.8,RZ1-.4,45 if y==RY0 else 214,y+.8,RZ1+.7,cut,0)
    P.box(101,RY0-.8,RZ1-.4,214,RY0+.8,RZ1+.7,cut,0); P.box(213.1,RY0,RZ1-.4,214.9,RY1,RZ1+.7,cut,0)
    for x in (45,101): P.box(x-t/2,H,RZ0,x+t/2,RY0,RZ1,galv,0); P.box(x-.8,H,RZ1-.4,x+.8,RY0,RZ1+.7,cut,0)
    P.box(45,H,RZ0,101,RY0,RZ0+t,galv,0); P.done()
    for x in (150,300,420,540,660): flange(x,RY0,RY1,RZ0,RZ1)
    for x in (300,420,540,660): Q=Part('fr'); Q.box(x-1,RY0-2.2,RZ1,x+1,RY1+2.2,RZ1+2.2,galv2,.1); Q.done()
    # cross breaks on the closed part
    for a,b in ((302,418),(542,658),(662,780)): wire([(a,RY0+1,RZ1),(b,RY1-1,RZ1)],galv2,.35,key='xb'); wire([(a,RY1-1,RZ1),(b,RY0+1,RZ1)],galv2,.35,key='xb')
    # supply duct with canvas connector
    P=Part('flexc')
    for a in ((106,36,107.4,110),(155,36,156.4,110),(107,36,156,37.4),(107,108.6,156,110)): P.box(546,a[0],a[1],L-1,a[2],a[3],flexm,.2)
    P.done(); duct(L,820,104,158,34,112,(L+4,676)); flange(L+1.6,104,158,34,112); flange(676,104,158,34,112)
    Q=Part('fr2'); Q.box(675,101.8,112,677,160.2,114.2,galv2,.1); Q.done()
    # outdoor air duct through the wall
    duct(-62,0,26,146,12,138,(-62,0))
    # building wall, cut
    P=Part('bw'); x0,x1=-78,-62
    for y0,y1,z0,z1 in ((-13.4,24,-14,D),(148,200,-14,D),(258,286,-14,D),(24,148,-14,10),(24,148,140,D),(200,258,-14,26),(200,258,114,D)): P.box(x0,y0,z0,x1-1.6,y1,z1,wallm,0); P.box(x1-1.6,y0,z0,x1,y1,z1,wallc,0)
    for y0,y1 in ((-13.4,286),):
        for a,b in ((x0-.3,x0+.8),(x1-.8,x1+.3)): P.box(a,y0,D-.5,b,y1,D+.6,cut,0)
        P.box(x0,y1-.9,D-.5,x1,y1+.3,D+.55,cut,0)
    P.box(x0+.8,200,26.5,x1-.8,258,D-.2,wallm,0) if 0 else None
    n=30; h=(286+13.4)/n
    for i in range(n): P.box(x0+.9,-13.4+i*h+.35,D-1,x0+(8.6 if i%2 else 5.4),-13.4+(i+1)*h-.35,D+.3,brick,.25,1); P.box(x0+(9.4 if i%2 else 6.2),-13.4+i*h+.35,D-1,x1-.9,-13.4+(i+1)*h-.35,D+.3,brick,.25,1)
    P.done()
    P=Part('pad2'); P.box(-78,-24,-14,-22,-13.4,D+26,conc,1); P.done()
    for y0,y1,z0,z1 in ((24,148,10,140),(200,258,26,114)):       # louvers on the outside
        P=Part('louv'); P.box(-92,y0-2,z0-2,-78,y0,z1+2,alu,.3); P.box(-92,y1,z0-2,-78,y1+2,z1+2,alu,.3); P.box(-92,y0,z0-2,-78,y1,z0,alu,.3); P.box(-92,y0,z1,-78,y1,z1+2,alu,.3); n=int((y1-y0)/10)
        for i in range(n): rbox(P,-85,y0+(i+.5)*(y1-y0)/n,(z0+z1)/2,16,1,z1-z0,alu,38,'z',.2)
        P.done()
def sensors():
    # averaging sensor behind the filters, low limit behind the heating coil
    def serp(x,m,name,n=7,r=.75):
        p=[(x,152,T+1)]
        for i in range(n): y=150-i*20; p+=[(x,y,20),(x,y-1,75),(x,y,128),(x,y-10,133)] if i%2==0 else [(x,y,128),(x,y-1,75),(x,y,20),(x,y-10,15)]
        wire(p,m,r,key=name)
        R=Part('hold'); 
        for z in (15,133): R.box(x-.6,24,z-.6,x+.6,154,z+.6,mgray,.1)
        R.done()
    serp(146,capil,'mat'); serp(216,capil,'frz')
    B=Part('mbox'); B.box(140,146,T,152,160,T+9,white,1); B.box(209,143,T,223,158,T+9,lgray,1); B.cyl(216,145.6,T+9,T+11,1.6,red,seg=18); B.done(); decal('frz',209.4,147,T+9.2,13)
    # supply and return air sensors, duct pressure, smoke detector
    def probe(x,ytop,lng,zc,w=9): P=Part('prb'); P.box(x-w/2,ytop,zc-5,x+w/2,ytop+9,zc+5,white,1.2,3); P.cyl(x,zc,ytop-2,ytop,3,black,axis='y',seg=20); P.cyl(x,zc,ytop-lng,ytop-1,.95,shaftm,axis='y',seg=16); P.done(); wire([(x+w/2,ytop+4,zc),(x+w/2+8,ytop+6,zc),(x+w/2+16,ytop+3,zc-12)],mgray,.8,key='sw')
    probe(592,158,34,98); SPOT['sat']=(592,130,98); probe(170,RY1,30,98); SPOT['rat']=(170,RY1-24,98)
    P=Part('dsp'); P.box(618,158,84,640,176,100,white,1.2,3); P.cyl(622,92,136,158,.9,brass,axis='y',seg=14); P.done(); rb=Part('tip'); rb.cyl(136,92,612,622,.9,brass,axis='x',seg=14); rb.done(); SPOT['dsp']=(614,136,92)
    P=Part('smk'); P.box(652,118,112.6,670,142,122,white,1,3); P.cyl(661,130,60,112,1,shaftm,seg=12); P.done(); decal('smk',653,126,122.2,16)
    # outdoor sensor in its shield, on the outside
    P=Part('oat'); 
    for i in range(6): P.cyl(-100,124,168+i*3,168.9+i*3,5.6-.2*i,white,axis='y',seg=30)
    P.cyl(-100,124,166,188,1.2,mgray,axis='y',seg=12); P.box(-100,186,123,-78,188,125,mgray,.2); P.done(); SPOT['oat']=(-100,176,124)
    # filter gauge on the post
    G=Part('gau'); G.cyl(108,92,D-1,D+7,11,black,seg=48); G.cyl(108,92,D+6.6,D+7.4,10,steel,seg=48); G.done(); decal('gauge',99,83,D+7.5,18); SPOT['gauge']=(108,92,D+8,7)
    for a,b in ((103,96),(113,140)): wire([(a,82,D+2),(a,70,D+3),((a+b)/2,62,D-2),(b,58,D-14),(b,57,120)],mat('tube','#9fc7dd',.25,trans=.4),.9,key='tb')
def frontgear():
    # stand at the right with the drive and the controller
    P=Part('stand')
    for x in (584,680): P.box(x-2.4,-13.4,118,x+2.4,98,122.8,alu,.4)
    for y in (22,88): P.box(582,y,118,682,y+4.4,122.8,alu,.4)
    P.done(); V=Part('vfd'); V.box(590,30,123,624,82,146,black,1.6,3); V.done(); decal('vfd',592,33,146.2,30); SPOT['vfd0']=(596,65,146.4); SPOT['vfd1']=(618,53,146.4)
    for i in range(9): pass
    C=Part('ctl'); C.box(636,30,123,676,84,142,mat('cab','#c7ccce',.42,bump=.04,bscale=200),1,3); C.cyl(673,57,142,143.6,2,black,seg=20); C.done(); decal('ctl',638,35,142.2,34); SPOT['ctl']=(655,57,142)
    for x,z in ((600,134),(612,134),(646,132),(656,132),(666,132)): Q=Part('cn'); Q.cyl(x,z,-13.4,30,2,emt_,axis='y',seg=20); Q.cyl(x,z,27,30.4,3.2,emt_,axis='y',seg=20); Q.done()
emt_=mat('emt','#a4aab0',.38,1)
# ---------------------------------------------------------------- build
cabinet(); ducts(); filters()
def dampers():
    c,z=damper('v',-9,86,116,16,134,5,OA,'oa'); dactuator(c[0],c[1],z,OA); SPOT['oad']=(-9,86,134)
    c,z=damper('h',73,186,52,32,106,3,RA,'ra'); dactuator(c[0]+17.4,c[1],z,RA); SPOT['rad']=(73,186,106)
    c,z=damper('v',-24,229,52,32,106,3,EA,'ea'); dactuator(c[0],c[1],z,EA); SPOT['ead']=(-24,229,106)
dampers(); marks()
zc=coil(172,192,16,156,2,finh,'h'); coil(238,280,20,156,6,finc,'c')
P=Part('pan'); P.box(230,T+.4,10,318,T+1.2,142,stain,0)
for a in ((230,10,231,142),(317,10,318,142),(230,141,318,142),(230,10,318,11)): P.box(a[0],T+.4,a[1],a[2],T+9,a[3],stain,.1)
P.done()
for x in (176,188): R=Part('cs'); R.box(x-2,T,20,x+2,13.4,130,galv2,.2); R.done()
for x in (242,276): R=Part('cs2'); R.box(x-2,T,20,x+2,17.4,130,galv2,.2); R.done()
header(176.5,20,150,144,3.2); header(188.5,20,150,144,3.2); header(245,24,150,145,4.4); header(273,24,150,145,4.4)
pipe(188.5,26,144,166,3.4,copper,'hws',14,11); pipe(176.5,146,144,166,3.4,copper,'hwr',14,2) if 0 else pipe(176.5,146,144,160,3.4,copper,'hwr',14,11)
pipe(273,32,145,172,6.4,ins,'chws',19,11); pipe(245,146,145,164,6.4,ins,'chwr',19,11)
valve(176.5,58,160,3.4,'h',.86); valve(245,58,164,5.2,'c',1)
fan(); drive(PASS not in ('nospoke','parts','nobelt') and 'seq' not in args and 'nospoke' not in args); motor(); sensors(); frontgear()
for i,(x,z) in enumerate(((345,20),)):                     # marine light in the fan section
    P=Part('light'); P.box(336,150,T,376,162,T+8,lgray,1.4,3); P.box(338,146.4,T+1,374,151,T+7,mat('lamp','#fffdf4',.3,emit=2.2),1.2,3); P.done()
dr=Part('drain'); dr.cyl(312,142,-6,12,1.8,copper,axis='y',seg=20); dr.done(); wire([(312,-4,142),(312,-6,150),(312,-3,157),(312,-6,162),(312,-13,162)],copper,1.8,key='dr')
# ---------------------------------------------------------------- light and camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=float(args.get('sky',1.05))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-200,760,820),(260,90,60),420,float(args.get('key',52000)),'#fff6ea'); area((980,420,900),(320,90,40),520,float(args.get('fill',26000)),'#f1f6fb'); area((280,60,1000),(280,90,40),700,9000); area((560,140,620),(425,80,80),120,2600)
YAW,PITCH,DIST=float(args.get('yaw',21)),float(args.get('pitch',10)),2300; TX,TY,TZ=300,120,70
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=math.radians(YAW),math.radians(PITCH)
o.location=v(TX+DIST*math.sin(a)*math.cos(b),TY+DIST*math.sin(b),TZ+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX,TY,TZ)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',362)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',826)); c.shift_x=float(args.get('sx',-.004)); c.shift_y=float(args.get('sy',.012)); c.clip_end=2000; c.clip_start=1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=6; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
bpy.context.view_layer.update()
def proj(p): q=w2c(sc,o,v(*p[:3])); return [round(q.x*FW,2),round((1-q.y)*FH,2)]
def border(q): r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
def around(pts,pad=2):
    q=[proj(p) for p in pts]; k=PX/FW; x=[a for a,_ in q]; y=[b for _,b in q]; return [math.floor((min(x)-pad)*k)/k,math.floor((min(y)-pad)*k)/k,math.ceil((max(x)+pad)*k)/k,math.ceil((max(y)+pad)*k)/k]
def corners(x0,y0,z0,x1,y1,z1): return [(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
AREAS={'oa':around(corners(-21,24,12,12,148,152)),'ra':around(corners(42,162,30,104,204,126)),'ea':around(corners(-36,200,30,-10,258,126)),'belt':around([(FX_-24,FY_+24,130),(FX_-24,6,140),(MX+14,FY_+24,130),(MX+14,6,146),(FX_-24,FY_-24,130)]+corners(FX_-41,FY_-41,FZ1-4,FX_+41,FY_+41,FZ1+4)),'filter':around(corners(115,6,6,133,166,150)),'wheel':around(corners(FX_-41,FY_-41,FZ1-4,FX_+41,FY_+41,FZ1+4),1)}
def matrix():
    mi=o.matrix_world.inverted(); k=FW*c.lens/36; rows=[]
    def cam(p): return mi@v(*p)
    z=cam((0,0,0)); d=[cam(e)-z for e in ((1,0,0),(0,1,0),(0,0,1))]
    w=[-d[0].z,-d[1].z,-d[2].z,-z.z]; ox=FW/2-FW*c.shift_x; oy=FH/2+FW*c.shift_y
    mx=[k*q.x+ox*(-q.z) for q in (*d,z)]; my=[-k*q.y+oy*(-q.z) for q in (*d,z)]; s=w[3]
    return [[round(q/s,9) for q in row] for row in (mx,my,w)]
if __name__=='__main__':
    M=matrix(); chk=lambda p:[round(sum(a*b for a,b in zip(M[i],(*p,1)))/sum(a*b for a,b in zip(M[2],(*p,1))),2) for i in (0,1)]; print('CHECK',proj((425,80,120)),chk((425,80,120)),proj((-60,250,20)),chk((-60,250,20)))
    json.dump({'M':M,'spot3':{k:[round(q,2) for q in p] for k,p in SPOT.items()},'areas':AREAS,'frame':[FW,FH]},open(HERE+'out/scene.json','w'))
    if PASS=='disc':
        for ob in [q for q in bpy.data.objects if q.type in ('MESH','CURVE')]: bpy.data.objects.remove(ob)
        disc(); c.type='ORTHO'; c.shift_x=c.shift_y=0; o.rotation_euler=(math.pi/2,0,0); r.resolution_y=PX
        for n,x,y,w_ in (('spokes',FX_,FY_,2*(RS-4.2)),('mspokes',MX,MY,2*(RM-1.9))): c.ortho_scale=w_*S; o.location=v(x,y,600); r.filepath=HERE+'fin/%s.png'%n; bpy.ops.render.render(write_still=True); print('DONE',n,w_)
        raise SystemExit
    if 'area' in args: args['crop']=','.join(map(str,AREAS[args['area']]))
    if 'seq' in args:
        import time
        for name in args['seq'].split('|'):
            border(AREAS[name]); n=int(args.get('n',19)) if name!='wheel' else int(args.get('nw',8))
            for k in range(n):
                t=time.time()
                if name=='wheel':
                    for ob in [q for q in bpy.data.objects if q.name.split('.')[0]=='wheel']: bpy.data.objects.remove(ob)
                    wheel(-k*10/n)
                else:
                    for ob in [q for q in bpy.data.objects if q.name.split('.')[0] in ('dmp','dact','dcl')]: bpy.data.objects.remove(ob)
                    OA=RA=EA=0; globals()[name.upper()]=k/(n-1); dampers()
                r.filepath=HERE+args.get('dir','seq')+'/%s%02d.png'%(name,k); bpy.ops.render.render(write_still=True); print('DONE',name,k,round(time.time()-t,1),flush=True)
        json.dump(AREAS,open(HERE+'out/areas.json','w')); raise SystemExit
    if 'crop' in args:
        q=[float(z) for z in args['crop'].split(',')]; r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
    if PASS=='base': json.dump({'spot':{k:proj(q) for k,q in SPOT.items()}},open(HERE+'out/anchors.json','w'),indent=1)
    r.filepath=HERE+OUT; import time; t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',PASS,round(time.time()-t,1),'s',len(bpy.data.objects),'objects')
