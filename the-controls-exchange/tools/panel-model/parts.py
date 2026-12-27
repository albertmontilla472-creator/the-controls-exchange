# Real-world parts for the 3D scenes: pipes with insulation and labels, valves, strainers, gauges, flanges, hangers, conduit, boxes.
# Own simplified drawings of common hardware, no maker's product. Every part lies along +x in its own measures and is then placed.
from kit import *
C_=Matrix(((1,0,0),(0,0,-1),(0,1,0)))                       # scene (x right, y up, z to the viewer) -> Blender
def turn(d,up=(0,1,0)):
    """Rotation that brings the part's x to d and its y as near to up as possible (both in scene axes)"""
    x=Vector(d).normalized(); u=Vector(up)
    if abs(x.dot(u.normalized()))>.99: u=Vector((0,0,1)) if abs(x.z)<.9 else Vector((1,0,0))
    z=x.cross(u).normalized(); y=z.cross(x); R=Matrix((x,y,z)).transposed(); return (C_@R@C_.transposed()).to_4x4()
def place(P,p,d=(1,0,0),up=(0,1,0),k=1):
    o=P.done(); o.matrix_world=Matrix.Translation(v(*p))@turn(d,up)@Matrix.Scale(k,4); return o
M_=lambda n,*a,**k: mat('p_'+n,*a,**k)
steelp=M_('steelpipe','#5b6065',.45,.75,bump=.15,bscale=60); blackp=M_('blackpipe','#2a2c2f',.5,.5,bump=.2,bscale=70); galvp=M_('galv','#aeb4b8',.38,.85,bump=.1,bscale=40); cop=M_('copper','#b8693f',.3,1,bump=.06,bscale=50); sold=M_('solder','#c4c1b8',.35,.9)
brs=M_('brass','#b98f4c',.32,.95,bump=.05,bscale=80); brz=M_('bronze','#9a6d3d',.4,.85,bump=.15,bscale=60); inox=M_('inox','#c6cacd',.24,1); iron=M_('iron','#3c4146',.6,.35,bump=.3,bscale=50); chrome=M_('chrome','#d9dcde',.12,1); blk=M_('black','#17191b',.5); rub=M_('rubber','#1c1d1f',.75,bump=.15,bscale=90)
jack=M_('jacket','#e8e4da',.62,bump=.35,bscale=28); pvc=M_('pvc','#efeeea',.35); foilj=M_('foil','#c3c7ca',.33,.85,bump=.5,bscale=34); arma=M_('armaflex','#26282a',.85,bump=.25,bscale=120); tape=M_('tape','#f4f2ec',.45)
hred=M_('handred','#b3241c',.42); hyel=M_('handyel','#d9a514',.45); hblu=M_('handblu','#1f5a9e',.45); wht=M_('white','#e9ebec',.42); lgr=M_('lgray','#c9ced1',.45); dgr=M_('dgray','#454b51',.5); org=M_('orange','#d8641b',.45)
def fillet(pts,b):
    """Straight pieces with round corners of radius b, as a list of points"""
    q=[Vector(p) for p in pts]; out=[q[0]]
    for a,c,d in zip(q,q[1:],q[2:]):
        u=(a-c).normalized(); w=(d-c).normalized(); th=u.angle(w)
        if abs(th-math.pi)<.01: out.append(c); continue
        t=min(b/math.tan(th/2),(a-c).length*.499,(d-c).length*.499); r=t*math.tan(th/2); m=(u+w).normalized(); o=c+m*(r/math.sin(th/2)); p0,p1=c+u*t,c+w*t; e0,e1=p0-o,p1-o; an=e0.angle(e1); n=max(4,int(an/.16))
        for i in range(n+1): f=i/n; out.append(o+(e0*math.sin((1-f)*an)+e1*math.sin(f*an))/math.sin(an))
    out.append(q[-1]); return out
def tube(pts,m,r,bend=None,name='tube',res=5):
    """A pipe through pts (corners get a real elbow)"""
    line=fillet(pts,3*r if bend is None else bend); c=bpy.data.curves.new(name,'CURVE'); c.dimensions='3D'; c.bevel_depth=r*S; c.bevel_resolution=res; c.use_fill_caps=True; c.materials.append(m); s=c.splines.new('POLY'); s.points.add(len(line)-1)
    for p,q in zip(s.points,line): p.co=(*v(*q),1)
    s.use_smooth=True; return link(bpy.data.objects.new(name,c))
def _corner(pts,b):
    q=[Vector(p) for p in pts]; return [(a,c,d) for a,c,d in zip(q,q[1:],q[2:]) if abs((a-c).angle(d-c)-math.pi)>.01]
def lagged(pts,r,t=2.2,m=None,bend=None,seams=26,cover=pvc,ends=True):
    """Insulated pipe: jacket, glued seams, smooth covers over the elbows, taped ends"""
    m=m or jack; R=r+t; b=bend or max(3*r,R*1.35); tube(pts,m,R,b,'lag',8)
    for a,c,d in _corner(pts,b):
        u=(a-c).normalized(); w=(d-c).normalized(); th=u.angle(w); L=b/math.tan(th/2)+1.1*R*.35; tube([c+u*L,c,c+w*L],cover,R*1.045,b,'elb',8)
    q=[Vector(p) for p in pts]
    for i,(a,c) in enumerate(zip(q,q[1:])):
        L=(c-a).length; u=(c-a).normalized(); lo=(b*1.25 if i else 1.5); hi=L-(b*1.25 if i<len(q)-2 else 1.5)
        if ends and i==0: band(a,u,R,2.2)
        if ends and i==len(q)-2: band(c-u*2.2,u,R,2.2)
        if seams:
            n=int((hi-lo)//seams)
            for k in range(1,n+1): band(a+u*(lo+(hi-lo)*k/(n+1)-.7),u,R*1.0,1.4,tape)
def band(p,d,R,w,m=None):
    P=Part('band'); P.cyl(0,0,0,w,R*1.02,m or tape,axis='x',seg=36); return place(P,p,d)
def label(name,p,d,R,w,front=(0,0,1)):
    """Printed label wrapped around the front half of a pipe; name is a picture in tex/"""
    W,H=META[name]; h=H*w/W; me=bpy.data.meshes.new('lab'); n=14; a=min(math.pi*.96,h/R); vs=[]; f=[]; uv=me.uv_layers
    for i in range(n+1):
        th=-a/2+a*i/n
        for s in (0,w): vs.append(Vector((s,-9999,0)) if 0 else Vector((s-w/2,R*1.03*math.sin(th),R*1.03*math.cos(th))))
    for i in range(n): f.append((2*i,2*i+1,2*i+3,2*i+2))
    me.from_pydata([v(*q) for q in vs],[],f); u=me.uv_layers.new(); k=0
    for pl in me.polygons:
        for li in pl.loop_indices: vi=me.loops[li].vertex_index; u.data[li].uv=((vi%2),(vi//2)/n)
        pl.use_smooth=True
    me.materials.append(image_mat(name,.5)); o=bpy.data.objects.new('lab',me); link(o); fr=Vector(front); x=Vector(d).normalized(); up=fr.cross(x); o.matrix_world=Matrix.Translation(v(*p))@turn(x,up); return o
def hexa(P,x0,x1,r,m): P.cyl(0,0,x0,x1,r,m,axis='x',seg=6,smooth=False)
# ---------------------------------------------------------------- threaded and soldered parts, r = radius of the pipe
def ball_valve(p,d,r,up=(0,1,0),color=hyel,open_=1,k=1):
    P=Part('bv'); hexa(P,-r*2.5,-r*1.5,r*1.62,brs); hexa(P,r*1.5,r*2.5,r*1.62,brs); P.cyl(0,0,-r*1.6,r*1.6,r*1.5,brs,axis='x',seg=28); P.cyl(0,0,-r*.8,r*.8,r*1.75,brs,axis='x',seg=28); P.cyl(0,0,r*1.2,r*2.5,r*.62,brs,axis='y',seg=18); P.cyl(0,0,r*2.45,r*2.75,r*.55,inox,axis='y',seg=6,smooth=False)
    if open_: P.box(-r*.6,r*2.3,-r*.55,r*6.2,r*2.5,r*.55,inox,.12); P.box(r*1.9,r*2.2,-r*.72,r*6.4,r*2.66,r*.72,color,r*.22,3)
    else: P.box(-r*.55,r*2.3,-r*.6,r*.55,r*2.5,r*6.2,inox,.12); P.box(-r*.72,r*2.2,r*1.9,r*.72,r*2.66,r*6.4,color,r*.22,3)
    return place(P,p,d,up,k)
def union(p,d,r,m=None):
    P=Part('un'); m=m or brs; hexa(P,-r*1.7,-r*.95,r*1.35,m); hexa(P,r*.95,r*1.7,r*1.35,m); P.cyl(0,0,-r*.95,r*.95,r*1.75,m,axis='x',seg=8,smooth=False); return place(P,p,d)
def strainer(p,d,r,up=(0,-1,0)):
    """Y strainer; its leg points to up and along the flow"""
    P=Part('ys'); hexa(P,-r*3,-r*2,r*1.55,brz); hexa(P,r*2,r*3,r*1.55,brz); P.cyl(0,0,-r*2.1,r*2.1,r*1.4,brz,axis='x',seg=28); o=place(P,p,d,up)
    Q=Part('ys2'); Q.cyl(0,0,0,r*4.2,r*1.3,brz,axis='x',seg=28); Q.cyl(0,0,r*4.2,r*5,r*1.6,brz,axis='x',seg=8,smooth=False); Q.cyl(0,0,r*5,r*5.5,r*.7,brs,axis='x',seg=6,smooth=False); Q.cyl(0,0,r*5.5,r*6.6,r*.42,brs,axis='x',seg=16); x=Vector(d).normalized(); u=Vector(up); place(Q,Vector(p)-x*r*.6,x*.72+u*.7,up); return o
def coupling(p,d,r,m=None):
    P=Part('cp'); P.cyl(0,0,-r*1.1,r*1.1,r*1.14,m or cop,axis='x',seg=30); P.cyl(0,0,-r*1.18,-r*1.1,r*1.1,sold,axis='x',seg=30); P.cyl(0,0,r*1.1,r*1.18,r*1.1,sold,axis='x',seg=30); return place(P,p,d)
def pt_plug(p,out,s=1):
    """Test plug for a thermometer or a pressure gauge"""
    P=Part('pt'); P.cyl(0,0,0,3.2*s,.75*s,brs,axis='x',seg=16); hexa(P,1.4*s,2.6*s,1.25*s,brs); P.cyl(0,0,3.2*s,4.3*s,1.05*s,brs,axis='x',seg=6,smooth=False); return place(P,p,out)
def balancer(p,d,r,up=(0,0,1)):
    P=Part('cb'); hexa(P,-r*2.8,-r*1.8,r*1.6,brz); hexa(P,r*1.8,r*2.8,r*1.6,brz); P.cyl(0,0,-r*1.9,r*1.9,r*1.45,brz,axis='x',seg=28); P.cyl(0,0,r*1.1,r*2.6,r*1.25,brz,axis='y',seg=24); P.cyl(0,0,r*2.6,r*3,r*1.9,blk,axis='y',seg=32); P.cyl(0,0,r*3,r*3.2,r*1.5,wht,axis='y',seg=32); P.box(-r*.2,r*3,-r*1.7,r*.2,r*3.9,r*1.7,blk,.15); o=place(P,p,d,up)
    x=Vector(d).normalized(); 
    for s in (-1,1): pt_plug(Vector(p)+x*s*r*1.35+Vector(up)*r*1.2,Vector(up)*.8+x*s*.45,r*.42)
    return o
def hose(p0,p1,r,sag=0):
    a,b=Vector(p0),Vector(p1); d=(b-a).normalized(); tube([a+d*r*2,a.lerp(b,.5)-Vector((0,sag,0)),b-d*r*2],M_('braid','#a9aeb2',.38,.9,bump=.9,bscale=190),r*1.25,(b-a).length*.9,'hose')
    for q,s in ((a,1),(b,-1)): P=Part('he'); P.cyl(0,0,0,r*2.4,r*1.45,inox,axis='x',seg=24); hexa(P,-r*1.1,.2,r*1.55,brs); place(P,q+d*s*.1,d*s)
# ---------------------------------------------------------------- flanged parts for bigger pipes
def flange(p,d,r,m=None,bolts=8,gap=0,t=None):
    P=Part('fl'); m=m or iron; t=t or max(.9,r*.18); R=r*1.72+1.2
    for s in ((-t-gap/2,-gap/2),(gap/2,gap/2+t)): P.cyl(0,0,*s,R,m,axis='x',seg=44)
    P.cyl(0,0,-t-gap/2-r*.5,-t-gap/2,r*1.2,m,axis='x',seg=36); P.cyl(0,0,t+gap/2,t+gap/2+r*.5,r*1.2,m,axis='x',seg=36)
    if not gap: P.cyl(0,0,-.12,.12,R*.93,rub,axis='x',seg=36)
    for i in range(bolts):
        a=(i+.5)*math.tau/bolts; y,z=(R*.8)*math.cos(a),(R*.8)*math.sin(a); b=max(.38,r*.095); P.cyl(y,z,-t-gap/2-b*1.3,t+gap/2+b*1.3,b*.6,inox,axis='x',seg=10)
        for s in (-1,1): e=t+gap/2; P.cyl(y,z,*sorted((s*e,s*(e+b*1.1))),b,inox,axis='x',seg=6,smooth=False)
    return place(P,p,d)
def butterfly(p,d,r,up=(0,1,0),wheel=False,color=None):
    t=r*.42; P=Part('bf'); P.cyl(0,0,-t,t,r*1.5,iron,axis='x',seg=44); P.cyl(0,0,-t-.15,t+.15,r*1.18,rub,axis='x',seg=36); P.cyl(0,0,r*1.35,r*2.5,r*.3,iron,axis='y',seg=20); P.cyl(0,0,r*2.4,r*2.62,r*.62,iron,axis='y',seg=24)
    if wheel:
        P.box(-r*.55,r*2.6,-r*.55,r*.55,r*3.4,r*.75,iron,r*.15,3); P.cyl(0,r*3,r*.7,r*1.5,r*.14,inox,axis='z',seg=12); o=place(P,p,d,up); handwheel(Vector(p)+Vector(up)*r*3+Vector(d).normalized().cross(Vector(up))*r*1.5,Vector(d).normalized().cross(Vector(up)),r*1.25,color or hred); return o
    P.box(-r*.2,r*2.62,-r*.16,r*3.6,r*2.8,r*.16,color or blk,.2); P.box(r*2.4,r*2.55,-r*.24,r*3.7,r*2.9,r*.24,color or blk,.3,3); return place(P,p,d,up)
def handwheel(p,axis,R,m=None):
    m=m or hred; P=Part('hw'); n=40; w=R*.09; f=[]; rings=[]
    for i in range(n):
        a=i*math.tau/n; rings.append([P.bm.verts.new(v(w*math.sin(b),(R+w*math.cos(b))*math.cos(a),(R+w*math.cos(b))*math.sin(a))) for b in [j*math.tau/10 for j in range(10)]])
    for i in range(n):
        for j in range(10): f.append(P.bm.faces.new((rings[i][j],rings[(i+1)%n][j],rings[(i+1)%n][(j+1)%10],rings[i][(j+1)%10])))
    P._finish(f,m,True); bmesh.ops.recalc_face_normals(P.bm,faces=f); P.cyl(0,0,-R*.14,R*.14,R*.2,m,axis='x',seg=20); P.cyl(0,0,R*.14,R*.24,R*.1,inox,axis='x',seg=6,smooth=False); o=place(P,p,axis)
    for i in range(5):
        a=i*math.tau/5; Q=Part('sp'); Q.cyl(0,0,R*.12,R*.98,R*.07,m,axis='x',seg=8); b=turn(axis); x=Vector(axis).normalized(); u=x.orthogonal().normalized(); w_=x.cross(u); place(Q,p,u*math.cos(a)+w_*math.sin(a))
    return o
def gate(p,d,r,up=(0,1,0),color=None):
    """Flanged gate valve with a rising stem and a handwheel"""
    x=Vector(d).normalized(); u=Vector(up); L=r*2; flange(Vector(p)-x*L,d,r); flange(Vector(p)+x*L,d,r); P=Part('gv'); P.cyl(0,0,-L,L,r*1.2,iron,axis='x',seg=36); P.cyl(0,0,0,r*2.4,r*1.15,iron,axis='y',seg=36); P.cyl(0,0,r*2.4,r*2.75,r*1.65,iron,axis='y',seg=36); P.cyl(0,0,r*2.75,r*4.1,r*.62,iron,axis='y',seg=28,r2=r*.4)
    for s in (-1,1): P.box(s*r*.75-r*.12,r*2.7,-r*.2,s*r*.75+r*.12,r*4.7,r*.2,iron,.2)
    P.box(-r*.87,r*4.6,-r*.25,r*.87,r*4.95,r*.25,iron,.25); P.cyl(0,0,r*4,r*6.2,r*.13,inox,axis='y',seg=14); o=place(P,p,d,up); handwheel(Vector(p)+u*r*5.1,u,r*1.35,color); return o
def flex(p,d,r,L):
    """Braided flexible connector between two flanges"""
    x=Vector(d).normalized(); a=Vector(p)-x*L/2; b=Vector(p)+x*L/2; flange(a,d,r); flange(b,d,r); P=Part('fx'); P.cyl(0,0,-L/2+1,L/2-1,r*1.16,M_('braid','#a9aeb2',.38,.9,bump=.9,bscale=190),axis='x',seg=40)
    for s in (-1,1): P.cyl(0,0,*sorted((s*(L/2-1),s*(L/2-3))),r*1.24,inox,axis='x',seg=40)
    return place(P,p,d)
# ---------------------------------------------------------------- instruments
def gauge(p,out,R=4,face='pgauge',stem=5,up=(0,1,0)):
    """Dial gauge on a siphon with a needle valve; out = where the dial looks"""
    q=Vector(p); u=Vector(up); f=Vector(out).normalized(); P=Part('gst'); P.cyl(0,0,0,stem,R*.13,brs,axis='x',seg=14); hexa(P,stem*.25,stem*.6,R*.25,brs); P.box(stem*.36,-R*.1,-R*.75,stem*.5,R*.1,0,brs,.1); place(P,q,u,f); c=q+u*(stem+R*.95)
    G=Part('gg'); G.cyl(0,0,-R*.32,R*.2,R,blk,axis='x',seg=48); G.cyl(0,0,R*.2,R*.27,R*1.04,chrome,axis='x',seg=48); place(G,c,f)
    if face in META: face_at(face,c+f*R*.29,f,2*R*.94)
    return c
def face_at(name,c,f,w,up=(0,1,0)):
    """Printed picture, its middle at c, looking to f"""
    W,H=META[name]; h=H*w/W; me=bpy.data.meshes.new('f'); f=Vector(f).normalized(); u=Vector(up); x=u.cross(f).normalized(); y=f.cross(x); c=Vector(c); me.from_pydata([v(*(c+x*a+y*b)) for a,b in ((-w/2,-h/2),(w/2,-h/2),(w/2,h/2),(-w/2,h/2))],[],[(0,1,2,3)]); uv=me.uv_layers.new()
    for i,q in enumerate([(0,0),(1,0),(1,1),(0,1)]): uv.data[i].uv=q
    me.materials.append(image_mat(name,.45)); return link(bpy.data.objects.new('f_'+name,me))
def thermo(p,out=(0,0,1),h=17,face='thermo',s=1,up=(0,1,0)):
    """Industrial glass thermometer in its well"""
    q=Vector(p); u=Vector(up); f=Vector(out); P=Part('th'); hexa(P,0,2.2*s,1.7*s,brs); P.cyl(0,0,2.2*s,4*s,.9*s,inox,axis='x',seg=16); P.box(4*s,-1.5*s,-2.1*s,(4+h)*s,1.5*s,2.1*s,blk,.7*s,3); place(P,q,u,f)
    if face in META: face_at(face,q+u*(4+h/2)*s+f*1.56*s,f,3.1*s)
def sensor_well(p,out,s=1,wire_to=None,body=None):
    """Immersion sensor: brass well, aluminium head with a screwed cover, conduit"""
    P=Part('sw'); hexa(P,0,2*s,1.6*s,brs); P.cyl(0,0,2*s,3.6*s,.9*s,galvp,axis='x',seg=16); P.cyl(0,0,3.4*s,7.6*s,3.2*s,body or lgr,axis='x',seg=36); P.cyl(0,0,7.6*s,8.8*s,3.5*s,body or lgr,axis='x',seg=36); P.box(8.8*s,-2.6*s,-.5*s,9.3*s,2.6*s,.5*s,body or lgr,.1); place(P,p,out)
# ---------------------------------------------------------------- hangers, conduit, boxes
def clevis(p,R,top,d=(1,0,0)):
    """Clevis hanger around a pipe (R outside radius) with its rod up to the height top"""
    x=Vector(d).normalized(); w=max(1.2,R*.22); P=Part('ch'); n=20; f=[]; k=R*1.05
    pts=[(k*math.cos(a),k*math.sin(a)) for a in [math.radians(180+180*i/n) for i in range(n+1)]]; pts=[(-k*.98,R*1.5)]+pts+[(k*.98,R*1.5)]
    for (z0,y0),(z1,y1) in zip(pts,pts[1:]): a=[P.bm.verts.new(v(s*w,y,z)) for s,y,z in ((-1,y0,z0),(1,y0,z0),(1,y1,z1),(-1,y1,z1))]; f.append(P.bm.faces.new(a))
    P._finish(f,galvp,True); P.box(-w,R*1.5,-k,w,R*1.62,k,galvp,.05); P.cyl(0,0,R*1.35,R*1.62,.9,inox,axis='y',seg=6,smooth=False); P.cyl(0,R*1.38,-k*1.12,k*1.12,.42,inox,axis='z',seg=10); P.cyl(0,0,R*1.6,top-p[1],.55,galvp,axis='y',seg=10); return place(P,p,x)
def strut(p0,p1,s=2.2):
    """Slotted channel between two points"""
    a,b=Vector(p0),Vector(p1); L=(b-a).length; P=Part('st'); P.box(0,-s/2,-s/2,L,-s*.38,s/2,galvp,0); P.box(0,-s/2,-s/2,L,s/2,-s*.38,galvp,0); P.box(0,-s/2,s*.38,L,s/2,s/2,galvp,0); P.box(0,s*.38,-s/2,L,s/2,-s*.2,galvp,0); P.box(0,s*.38,s*.2,L,s/2,s/2,galvp,0); return place(P,a,b-a)
def emt(pts,r=1.05,bend=None,straps=(),couple=62):
    """Conduit with bends, couplings and connectors at both ends"""
    m=M_('emt','#b3b8bb',.34,.9,bump=.04,bscale=40); tube(pts,m,r,bend or r*7,'emt'); q=[Vector(p) for p in pts]
    for a,b in zip(q,q[1:]):
        L=(b-a).length; d=(b-a).normalized()
        for k in range(1,int(L//couple)+1): coup(a+d*k*couple,d,r)
    for a,b in ((q[0],q[1]),(q[-1],q[-2])): d=(b-a).normalized(); P=Part('cc'); P.cyl(0,0,0,r*2.4,r*1.32,galvp,axis='x',seg=18); hexa(P,r*2.2,r*3.2,r*1.55,galvp); P.cyl(0,0,-.2,.5,r*1.7,galvp,axis='x',seg=8,smooth=False); place(P,a,d)
def coup(p,d,r): P=Part('cou'); P.cyl(0,0,-r*1.7,r*1.7,r*1.25,galvp,axis='x',seg=18); return place(P,p,d)
def jbox(p,out,s=8,depth=4.2,m=None,cover=True):
    """Square steel box with a flat cover"""
    P=Part('jb'); m=m or galvp; P.box(0,-s/2,-s/2,depth,s/2,s/2,m,.4)
    if cover:
        P.box(depth,-s/2-.1,-s/2-.1,depth+.35,s/2+.1,s/2+.1,m,.2)
        for a,b in ((-1,-1),(1,1)): P.cyl(a*s*.4,b*s*.4,depth+.3,depth+.6,.42,inox,axis='x',seg=12)
    return place(P,p,out)
def whip(pts,r=.95,m=None): return tube(pts,m or M_('mc','#a7adb1',.4,.85,bump=.8,bscale=210),r,14,'mc')
