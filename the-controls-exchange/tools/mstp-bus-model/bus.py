# Builds and renders the MS/TP training board. Own design; no real product is copied.
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import kit; from kit import *
from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PASS=args.get('pass','base'); PX=int(args.get('px',1000)); SPP=int(args.get('spp',24)); OUT=args.get('out','out/'+PASS+'.png')
random.seed(5); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
SPOT={}
# ---------------------------------------------------------------- materials
cut=mat('cut','#cf2f26',.5); steel=mat('steel','#b4babf',.28,1); zinc=mat('zinc','#c9ced2',.32,1); alu=mat('alu','#d3d8db',.3,.9); dark=mat('dark','#0b0c0d',.9); black=mat('black','#1a1c1e',.5); rubber=mat('rubber','#15181a',.72)
duct=mat('duct','#9a9fa3',.5); ductc=mat('ductc','#a9aeb2',.42); ductin=mat('ductin','#4a4e52',.8); char=mat('char','#2c3033',.5,bump=.06,bscale=420); slate=mat('slate','#3a4550',.42,bump=.04,bscale=420); lgray=mat('lgray','#dfe2e4',.4,bump=.03,bscale=420); white=mat('white','#eceeed',.4); mgray=mat('mgray','#8d959b',.5)
green=mat('green','#2f8f3a',.42); greend=mat('greend','#1f6a2a',.5); red=mat('red','#d2322a',.4); blackp=mat('blackp','#22262a',.45); brass=mat('brass','#c9a35c',.3,1); copper=mat('copper','#c9784a',.26,1); glass=mat('glass','#07090b',.09,coat=1); lens=mat('lens','#cfd5d8',.25,coat=.5)
matm=mat('matm','#33566b',.62,bump=.12,bscale=300); bench=mat('bench','#d9d5cc',.5,bump=.04,bscale=90); edge=mat('edge','#2a2e31',.6); jacket=mat('jacket','#6f4aa6',.42,coat=.15); foil=mat('foil','#cfd4d8',.3,.9,bump=.35,bscale=120); holster=mat('holster','#c23a2c',.55); body=mat('body','#c9cfd3',.45); knob=mat('knob','#3a4249',.5)
CU={'R':mat('wR','#c22a22',.42),'K':mat('wK','#1d1f21',.42),'W':mat('wW','#eceeec',.45),'B':mat('wB','#2368c4',.4),'G':mat('wG','#2f8a37',.42),'Y':mat('wY','#e4b622',.42),'O':mat('wO','#e07a1e',.42),'D':mat('wD','#b9c0c5',.35,.9)}
def wood():
    m=bpy.data.materials.new('wood'); m.use_nodes=True; t=m.node_tree; N=t.nodes; L=t.links; b=next(x for x in N if x.type=='BSDF_PRINCIPLED'); b.inputs['Roughness'].default_value=.52; b.inputs['Coat Weight'].default_value=.12
    c=N.new('ShaderNodeTexCoord'); g=N.new('ShaderNodeMapping'); g.inputs['Scale'].default_value=(.035,1,.62); L.new(c.outputs['Object'],g.inputs['Vector'])
    n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.5; n.inputs['Detail'].default_value=5; n.inputs['Distortion'].default_value=1.1; L.new(g.outputs['Vector'],n.inputs['Vector'])
    f=N.new('ShaderNodeMapping'); f.inputs['Scale'].default_value=(.16,1,9); L.new(c.outputs['Object'],f.inputs['Vector']); q=N.new('ShaderNodeTexNoise'); q.inputs['Scale'].default_value=2.2; q.inputs['Detail'].default_value=3; L.new(f.outputs['Vector'],q.inputs['Vector'])
    r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.32; r.color_ramp.elements[0].color=lin('#d0a976'); r.color_ramp.elements[1].position=.66; r.color_ramp.elements[1].color=lin('#e2c593'); L.new(n.outputs[0],r.inputs['Fac'])
    x=N.new('ShaderNodeMix'); x.data_type='RGBA'; x.blend_type='MULTIPLY'; x.inputs[0].default_value=.13; k=N.new('ShaderNodeValToRGB'); k.color_ramp.elements[0].position=.35; k.color_ramp.elements[0].color=lin('#8a6a45'); k.color_ramp.elements[1].position=.6; k.color_ramp.elements[1].color=(1,1,1,1); L.new(q.outputs[0],k.inputs['Fac'])
    L.new(r.outputs['Color'],x.inputs[6]); L.new(k.outputs['Color'],x.inputs[7]); L.new(x.outputs[2],b.inputs['Base Color']); return m
ply=wood(); plye=mat('plye','#b98d5c',.7,bump=.3,bscale=30); plyd=mat('plyd','#8f6a42',.75)
# ---------------------------------------------------------------- repeated parts
def screw(x,y,z,r=1.6): P=Part('scr'); P.cyl(x,y,z,z+1,r,steel,seg=20,r2=r*.86); a=random.uniform(0,3); P.box(x-r*.8,y-.25,z+.85,x+r*.8,y+.25,z+1.05,dark,0); P.done()
def led(n,x,y,z,r=1.1): P=Part('led'); P.cyl(x,y,z,z+.5,r+.45,black,seg=18); P.cyl(x,y,z+.1,z+1.1,r,lens,seg=18,r2=r*.75); P.done(); SPOT[n]=(x,y,z+1.1)
def shellbox(x0,y0,x1,y1,z,m,r=2.4,feet=True):
    P=Part('dev'); P.box(x0,y0,2.4,x1,y1,z,m,r,3)
    for yy in (y0+.4,y1-2.2):
        for i in range(int((x1-x0-12)/4)):
            q=x0+6+i*4; P.box(q,yy-.5 if yy<y0+2 else yy+1.4,6,q+2.4,yy+.2 if yy<y0+2 else yy+2.4,z-6,dark,.05)
    if feet:
        for q in (x0-5,x1-3): P.box(q,y1-14,0,q+8,y1-6,3,m,.8); 
    P.done()
    if feet:
        for q in (x0-2.6,x1+2.6): screw(q,y1-10,3,1.7)
def plug(x,y,z,n,m=green,pitch=8,d=13,h=17,up=False):
    """Screw terminal: n poles around x, wires enter at y (from below, or from above)"""
    s=1 if up else -1; w=n*pitch/2+.8; P=Part('plug'); a,b=(y-h,y) if up else (y,y+h); P.box(x-w,a,z,x+w,b,z+d,m,.7)
    for i in range(n):
        cx=x+(i-(n-1)/2)*pitch; cy=y-s*10.4; q=pitch*.33; P.cyl(cx,cy,z+d-.4,z+d+.25,q+.35,dark,seg=20); P.cyl(cx,cy,z+d,z+d+.7,q,steel,seg=20); P.box(cx-q*.85,cy-.34,z+d+.5,cx+q*.85,cy+.34,z+d+.78,dark,0)
        c=y-s*3; P.box(cx-q,min(c-1.8,c+1.8),z+d-2,cx+q,max(c-1.8,c+1.8),z+d+.1,dark,0); P.box(cx-q,min(y,y+s*.1),z+2.4,cx+q,max(y,y+s*.1)+.05,z+d-3,dark,0)
        if i: P.box(cx-pitch/2-.15,a+.4,z+d-.1,cx-pitch/2+.15,b-.4,z+d+.12,dark,0)
    P.done(); return [(x+(i-(n-1)/2)*pitch,y,z+d*.5) for i in range(n)]
def dip(x,y,z,value):
    P=Part('dip'); P.box(x,y,z,x+35,y+10.6,z+2.6,red,.4)
    for i in range(8):
        q=x+1.1+i*4.2; on=value>>i&1; P.box(q,y+1.6,z+2.3,q+3.2,y+9,z+2.72,dark,0); P.box(q+.35,y+(5.3 if on else 1.9),z+2.4,q+2.85,y+(8.7 if on else 5.3),z+4,white,.25)
    P.done()
def resistor(x,y,z,poles):
    """120 ohm across + and -: brown, red, brown, gold"""
    be=mat('be','#d9bf92',.45,coat=.2); P=Part('res'); P.cyl(y,z,x-5.6,x+5.6,2.1,be,axis='x',seg=26); 
    for q in (-4.6,4.6): P.cyl(y,z,x+q-1.4,x+q+1.4,2.55,be,axis='x',seg=26)
    for q,c in ((-4.6,mat('bn','#6b3a1c',.45)),(-1.8,mat('rd','#c8281f',.45)),(.6,mat('bn','#6b3a1c',.45)),(4.4,mat('gd','#b8923a',.35,.7))): r=2.62 if abs(q)>4 else 2.18; P.cyl(y,z,x+q-.62,x+q+.62,r,c,axis='x',seg=26)
    P.done()
    for q,p in ((-7,poles[0]),(7,poles[1])): s=1 if q>0 else -1; wire([(x+q,y,z),(x+q+s*1.2,y+.4,z),(p[0]+s*1.5,p[1]-2.6,p[2]+3.4),(p[0]+s*1.2,p[1]+3,p[2]+2.4)],steel,.52)
# ---------------------------------------------------------------- the bus cable
X=[66,190,312,430,552,670]; TOP=[290,284,276,276,302,272]; YP=188; ZP=9; ZC=17
def bez(p,t): a=(1-t)**3; b=3*t*(1-t)**2; c=3*t*t*(1-t); d=t**3; return tuple(a*p[0][k]+b*p[1][k]+c*p[2][k]+d*p[3][k] for k in range(3))
def way(i): a,b=X[i]+10,X[i+1]-10; return [(a,169,ZC),(a+9,106,ZC+5),(b-9,106,ZC+5),(b,169,ZC)]
def track(i,n=160):
    p=[Vector(bez(way(i),k/n)) for k in range(n+1)]; L=[0]
    for a,b in zip(p,p[1:]): L.append(L[-1]+(b-a).length)
    def at(s):
        s=max(0,min(L[-1],s)); k=1
        while k<n and L[k]<s: k+=1
        q=(s-L[k-1])/max(1e-6,L[k]-L[k-1]); c=p[k-1].lerp(p[k],q); t=(p[min(n,k+1)]-p[max(0,k-2)]).normalized(); return c,t,Vector((-t.y,t.x,0)).normalized()
    return at,L[-1]
def tube(at,s0,s1,r,m,inner=None,half=0,wall=.9,n=44,k=30):
    """Jacket along the way; half>0 leaves the front open"""
    P=Part('jk'); a0,a1=math.radians(half),math.radians(360-half); full=half==0; cols=k if full else k+1
    def ring(s,q): c,t,u=at(s); return [P.bm.verts.new(v(*(c+q*(math.sin(a0+(a1-a0)*j/k)*u+math.cos(a0+(a1-a0)*j/k)*Vector((0,0,1)))))) for j in range(cols)]
    def skin(q,mm):
        R=[ring(s0+(s1-s0)*i/n,q) for i in range(n+1)]; f=[P.bm.faces.new((a[j],a[(j+1)%cols],b[(j+1)%cols],b[j])) for a,b in zip(R,R[1:]) for j in range(cols if full else cols-1)]; P._finish(f,mm,True); return R
    A=skin(r,m); B=skin(r-wall,inner or m)
    for a,b in ((A[0],B[0]),(A[-1],B[-1])): P._finish([P.bm.faces.new((a[j],a[(j+1)%cols],b[(j+1)%cols],b[j])) for j in range(cols if full else cols-1)],m)
    bmesh.ops.recalc_face_normals(P.bm,faces=list(P.bm.faces)); P.done()
    if not full:
        for a in (a0,a1):
            pts=[]
            for i in range(n+1): c,t,u=at(s0+(s1-s0)*i/n); pts.append(tuple(c+(r-wall/2)*(math.sin(a)*u+math.cos(a)*Vector((0,0,1)))))
            wire(pts,cut,.72,key='cut')
WIN=(.24,.76); RJ=5.4
def cable(i,poles,swap=False,broken=False):
    at,L=track(i); a,b=L*WIN[0],L*WIN[1]; tube(at,0,a,RJ,jacket,foil); tube(at,b,L,RJ,jacket,foil); tube(at,a,b,RJ,jacket,foil,64)
    pa,pb=poles[i],poles[i+1]; R=1.62; pitch=17; n=int(L/pitch*9)
    for name,ph,col,k in (('+',0,CU['W'],0),('-',math.pi,CU['B'],1),('s',math.pi/2,CU['D'],2)):
        rr=.8 if name=='s' else 1.72; h=[]
        for j in range(n+1):
            s=L*j/n; c,t,u=at(s); q=ph+s/pitch*math.tau; off=R if name!='s' else 3.1; w=c+off*(math.cos(q)*u+math.sin(q)*Vector((0,0,1))); h.append((s,tuple(w)))
        def pole(p,k,side): return (p[k][0]+side*1.7,p[k][1]+2.5,p[k][2])
        k0=(1-k if swap and i==3 and k<2 else k); k1=(1-k if swap and i==2 and k<2 else k)
        A=pole(pa,k0,1.2 if k0<2 else 1); B=pole(pb,k1,-1.2 if k1<2 else -1)
        mid=lambda p,q,z: (p[0]*.62+q[0]*.38,p[1]*.5+q[1]*.5-1,p[2]+z)
        lead=[A,(A[0]+.2,A[1]-6,A[2]+1.2),mid(A,h[0][1],1.6+k*.8)]; tail=[mid(B,h[-1][1],1.6+k*.8),(B[0]-.2,B[1]-6,B[2]+1.2),B]
        if broken and k==1:
            l=[q for s,q in h if s<L*.43]; g=[q for s,q in h if s>L*.58]; e=l[-1]; f=g[0]
            wire(lead+l+[(e[0]+5,e[1]-6.5,e[2]+6)],col,rr); wire([(e[0]+4.6,e[1]-6,e[2]+5.6),(e[0]+8,e[1]-11.4,e[2]+7.6)],copper,1.05,key='cu'); wire([(f[0]-5,f[1]-6,f[2]+5.6)]+g+tail,col,rr); wire([(f[0]-7.6,f[1]-11,f[2]+7.4),(f[0]-4.6,f[1]-5.5,f[2]+5.2)],copper,1.05,key='cu')
        else: wire(lead+[q for _,q in h]+tail,col,rr)
    for s in (a,b):                              # the edge of the opening
        c,t,u=at(s); P=Part('rim'); n=26
        rings=[[P.bm.verts.new(v(*(c+t*d+q*(math.sin(j*math.tau/n)*u+math.cos(j*math.tau/n)*Vector((0,0,1)))))) for j in range(n)] for d,q in ((-.5,RJ+.35),(.5,RJ+.35))]
        f=[P.bm.faces.new((rings[0][j],rings[0][(j+1)%n],rings[1][(j+1)%n],rings[1][j])) for j in range(n)]; P._finish(f,cut,True); P.done()
# ---------------------------------------------------------------- board and bench
def boardwork():
    P=Part('bench'); P.box(-44,-17,-36,784,-1,232,bench,1.6,3); P.box(-44.3,-17.2,-36.2,784.3,-14.6,232.3,edge,.4); P.box(-10,-1,16,750,.6,220,matm,.6); P.done()
    P=Part('board'); P.box(-16,4,-13,756,346,0,ply,.8,2); P.done()
    P=Part('layers')                             # the layers of the plywood at the edges
    for z in (-10.6,-7.4,-4.2): P.box(-16.15,4.2,z,756.15,346.15,z+1.4,plyd,0)
    P.done(); P=Part('feet')
    for x in (4,722):
        P.box(x,-1,-13,x+14,3,60,zinc,.6); P.box(x,-1,0,x+14,34,2.6,zinc,.5); q=x+6
        P.box(q,3,2,q+2,14,34,zinc,.3)
    P.done()
    for x in (11,729): screw(x,14,2.6,2.2); screw(x,26,2.6,2.2)
    x0,x1,y0,h=2,738,317,22; P=Part('hduct'); P.box(x0,y0,0,x1,y0+h,1.6,duct,.2); P.box(x0+1,y0+1.6,1.6,x1-1,y0+h-1.6,20,ductin,0); n=int((x1-x0)/5)
    for i in range(n):
        a=x0+i*5+.9
        for yy in (y0,y0+h-1.4): P.box(a,yy,1.6,a+3.2,yy+1.4,27,duct,.3,1)
    for yy in (y0,y0+h-1.4): P.box(x0,yy,1.6,x1,yy+1.4,7,duct,0); P.box(x0,yy,24.8,x1,yy+1.4,27.4,duct,.2)
    P.box(x0-.3,y0-.8,27,x1+.3,y0+h+.8,29.6,ductc,.9,3); P.done()
def drop(p,cols,sp=2):
    for (x,y,z),c in zip(p,cols):
        g=317-y; e=x+random.uniform(-sp,sp); wire([(x,y-2,z),(x+random.uniform(-.4,.4),y+g*.3,z+2.6),(e,y+g*.7,z+4),(e,319,z+3),(e+random.uniform(-3,3),325,z-1)],CU[c],1.1)
def devices():
    poles=[]
    def base(i,w,z,m,name,feet=True):
        x0,x1=X[i]-w/2,X[i]+w/2; y1=TOP[i]; h=META[name][1]; y0=y1-h; shellbox(x0,y0,x1,y1,z,m,feet=feet); decal(name,x0,y0,z+.12); SPOT['top%d'%i]=(X[i],y1,z); SPOT['box%d'%i]=(x0,y0,x1,y1,z); return x0,y0,x1,y1,z+.12
    def leds(i,x,y1,z,off): 
        for k,n in enumerate(('p','t','r')): led(n+str(i),x,y1-off-k*7,z)
    # supervisor
    x0,y0,x1,y1,z=base(0,108,30,char,'sup'); leds(0,x0+77-1.2,y1,z-.1,26); SPOT['sup']=(x0+5,y1-20,z); P=Part('glassy'); P.box(x0+5,y1-60,z-.1,x0+69,y1-20,z+.25,glass,.6); P.done(); P=Part('sw'); P.box(x0+92,y1-55.6,z,x0+101,y1-48.4,z+1.4,black,.4); P.box(x0+96.6,y1-54.8,z+1,x0+100.4,y1-49.2,z+3.2,white,.4); P.done()
    for q in (12,):
        J=Part('rj'); J.box(x0+q,y0-1,8,x0+q+15,y0+11,z+1,steel,.5); J.box(x0+q+2,y0+.6,z,x0+q+13,y0+9,z+1.3,dark,.2); J.done()
    U=Part('usb'); U.box(x0+84,y0-1,10,x0+97,y0+5.6,z+.8,steel,.4); U.box(x0+85.4,y0+.4,z,x0+95.6,y0+4.2,z+1.1,dark,.1); U.done()
    # air handler controller
    x0,y0,x1,y1,z=base(1,104,26,lgray,'ahu'); leds(1,x0+9-1.2,y1,z-.1,34); dip(x0+62,y1-47,z-.1,1); P=Part('btn'); P.cyl(x0+42,y1-43,z-.1,z+1.6,4.2,mgray,seg=26); P.done()
    for a,cols in ((20,'YWOW'),(52,'YWYW'),(84,'WOKW')): drop(plug(x0+a,y1+7,7,4,blackp,6,12,14,True),cols)
    # two VAV controllers
    for i,n in ((2,'vav1'),(3,'vav2')):
        x0,y0,x1,y1,z=base(i,86,24,lgray,n); leds(i,x0+9-1.2,y1,z-.1,52); same=PASS=='same' and i==3; dip(x0+46.5,y1-45,z-.1,2 if i==2 or same else 3); SPOT['dip%d'%i]=(x0+46.5,y1-45,z)
        cx,cy=x0+23,y1-36; P=Part('hub'); P.cyl(cx,cy,z-.1,z+5,11.4,mgray,seg=40); P.cyl(cx,cy,z+5,z+8,8.6,blackp,seg=40); P.cyl(cx,cy,z+8,z+17,3.4,steel,seg=24)
        P.box(cx-7.4,cy-2.2,z+8,cx+7.4,cy+2.2,z+12.4,steel,.5); P.cyl(cx-5.8,cy,z+12.4,z+15,1.7,steel,seg=6,smooth=False); P.done()
        drop(plug(x0+18,y1+7,7,2,blackp,6,12,14,True),'YW'); drop(plug(x0+60,y1+7,7,4,blackp,6,12,14,True),'OWYW')
    # variable speed drive
    x0,y0,x1,y1,z=base(4,80,44,slate,'drive'); P=Part('fins')
    for i in range(15): P.box(x0+6+i*4.6,y1-.4,8,x0+8.4+i*4.6,y1+2.4,38,blackp,.3)
    P.box(x0+9,y1-82,z-.1,x0+71,y1-28,z+3,mgray,2.4,3); P.done(); decal('keypad',x0+10,y1-81,z+3.12); SPOT['drive']=(x0+15,y1-33.6,z+3.12); P=Part('glassy'); P.box(x0+15,y1-54.6,z+3,x0+65,y1-33.6,z+3.35,glass,.4); P.done(); led('p4',x0+17,y1-22.8,z-.1); led('t4',x0+24,y1-22.8,z-.1); led('r4',x0+31,y1-22.8,z-.1)
    # power meter
    x0,y0,x1,y1,z=base(5,84,28,lgray,'meter'); SPOT['meter']=(x0+8,y1-14.6,z); P=Part('glassy'); P.box(x0+8,y1-38.6,z-.1,x0+76,y1-14.6,z+.25,glass,.4); P.done(); P=Part('dials')
    for q,a in ((9.6,0),(22.4,5)):
        cx,cy=x0+q,y1-54; P.cyl(cx,cy,z+.1,z+1.8,3.1,blackp,seg=26); decal('dial',cx-6,cy-6,z+.1); w=a*36*math.pi/180; P.box(cx-.45,cy-2.7,z+1.7,cx+.45,cy+2.7,z+2.1,white,.1) if not a else rbox(P,cx,cy,z+1.9,.9,5.4,.4,white,a*36)
    P.done(); [led(n+'5',x0+62+k*6,y1-60,z-.1) for k,n in enumerate('ptr')]
    drop(plug(x0+42,y1+7,7,6,blackp,6,12,14,True),'KRWKRW')
    for i in range(6):
        zf=SPOT['box%d'%i][4]; poles.append(plug(X[i],YP,ZP if i!=4 else ZP+14,3)); pp=poles[-1]; SPOT['pole%d'%i]=(pp[0][0],pp[0][1]+10.4,pp[0][2]+7.4); SPOT['minus%d'%i]=(pp[1][0],pp[1][1]+10.4,pp[1][2]+7.4)
    return poles
def rbox(P,cx,cy,cz,sx,sy,sz,m,ang=0,axis='z',bev=.1):
    old=set(P.bm.verts); P.box(cx-sx/2,cy-sy/2,cz-sz/2,cx+sx/2,cy+sy/2,cz+sz/2,m,bev,1); new=[q for q in P.bm.verts if q not in old]
    if ang: a={'x':'X','y':'Z','z':'Y'}[axis]; bmesh.ops.rotate(P.bm,cent=v(cx,cy,cz),matrix=Matrix.Rotation(math.radians(ang),3,a),verts=new)
# ---------------------------------------------------------------- instruments on the bench
ZF=172
def scope():
    x,y,k=10,6,1.16; q=lambda a: x+a*k; h=lambda b: y+b*k; P=Part('scope'); P.box(x-3,y-3,ZF-58,q(176)+3,h(104)+3,ZF-3,body,5,4); P.box(x-1,y-1,ZF-6,q(176)+1,h(104)+1,ZF,mat('bezel','#dfe3e6',.45),4,4)
    for a in (q(9),q(150)): P.box(a,.6,ZF-50,a+18,y,ZF-8,rubber,1)
    P.done(); decal('scope',x,y,ZF+.1,176*k); P=Part('glassy'); P.box(q(10),h(16),ZF,q(118),h(92),ZF+.5,glass,.8); P.done(); SPOT['scope']=(q(10),h(92),ZF+.6); P=Part('knobs')
    for cx,cy,r in ((q(138),h(64.6),7),(q(160),h(64.6),7),(q(138),h(37),7),(q(160),h(37),5.2)): P.cyl(cx,cy,ZF,ZF+3,r+.9,mgray,seg=32); P.cyl(cx,cy,ZF+3,ZF+11,r,knob,seg=32,r2=r*.88); a=random.uniform(-1.2,1.2); rbox(P,cx+math.sin(a)*r*.5,cy+math.cos(a)*r*.5,ZF+11.1,1,r*.8,.5,white,-math.degrees(a))
    for cx in (q(136),q(162)): P.cyl(cx,h(15),ZF,ZF+3,6.6,steel,seg=30); P.cyl(cx,h(15),ZF+3,ZF+11,4.8,steel,seg=30); P.cyl(cx,h(15),ZF+10.9,ZF+11.2,3.4,dark,seg=24)
    P.cyl(q(136),h(15),ZF+7,ZF+20,6,rubber,seg=30); P.cyl(q(136),h(15),ZF+20,ZF+27,4.2,rubber,seg=24,r2=2.4); P.done(); SPOT['bnc']=(q(136),h(15),ZF+27)
def instruments():
    scope()
    x,y=242,4; P=Part('dmm'); P.box(x-5,y-3,ZF-30,x+65,y+121,ZF-4,holster,7,5); P.box(x-1,y,ZF-8,x+61,y+117,ZF,mat('dmb','#353c42',.5,bump=.05,bscale=400),4,4); P.done(); decal('dmm',x,y+.5,ZF+.1); SPOT['dmm']=(x+4,y+109.5,ZF+.6)
    P=Part('glassy'); P.box(x+4,y+81.5,ZF,x+56,y+109.5,ZF+.5,mat('lcdg','#a9b8a4',.35,coat=.4),.6); P.done(); P=Part('dial'); P.cyl(x+30,y+50.5,ZF,ZF+5,11.6,knob,seg=40,r2=10.8); P.done(); SPOT['dial']=(x+30,y+50.5,ZF+5.1)
    P=Part('jacks')
    for q,m,n in ((12,blackp,''),(30,blackp,'com'),(48,red,'volt')):
        P.cyl(x+q,y+13.5,ZF,ZF+1.6,4,m,seg=28); P.cyl(x+q,y+13.5,ZF+1.5,ZF+1.8,2.4,dark,seg=22)
        if n: P.cyl(x+q,y+13.5,ZF+1.7,ZF+13,3.1,m,seg=26); P.cyl(x+q,y+13.5,ZF+13,ZF+19,2.2,m,seg=22,r2=1.5); SPOT[n]=(x+q,y+13.5,ZF+19)
    P.done()
    x,y=348,.6; z=ZF-8; P=Part('psu'); P.box(x,y,z-52,x+78,y+56,z,lgray,3,3); P.done(); decal('psu',x,y+1,z+.12); P=Part('psuw'); P.box(x+49.4,y+11.4,z,x+62.6,y+28.4,z+1.4,blackp,.6); P.done(); SPOT['switch']=(x+50.6,y+27.2,z+1.6); led('psu',x+16,y+16,z,2.6)
    for i in range(9): P=Part('vent'); P.box(x+8+i*3.4,y+27,z-.05,x+9.8+i*3.4,y+36,z+.2,dark,.05); P.done()
    wire([(x+76,y+10,z-30),(x+88,3,z-32),(520,3,z-60),(690,3,44),(746,3,22),(752,40,18),(747,180,14),(744,306,14),(736,328,13),(728,328,12)],rubber,2.6,key='cord')
    for yy in (110,220): P=Part('clip'); P.box(742,yy,0,756,yy+7,20,zinc,1); P.done()
    # a coil of cable, three resistors and a small screwdriver
    cx,cz=604,112
    for k in range(9): r=44-(k%3)*1.4+random.uniform(-1,1); yy=5.8+(k//3)*8.8+random.uniform(-.8,.8); q=k%3*9.6; wire([(cx+(r-q)*math.cos(a),yy+math.sin(a*2+k)*.9,cz+(r-q)*math.sin(a)) for a in (j*math.tau/24 for j in range(25))],jacket,4.6,key='coil')
    wire([(cx+30,31,cz+26),(cx+54,24,cz+38),(cx+84,9,cz+52),(cx+110,6,cz+50)],jacket,4.6,key='coil'); wire([(cx+108,6,cz+50),(cx+118,6.6,cz+49),(cx+130,3,cz+44)],CU['W'],1.7,key='e'); wire([(cx+108,5,cz+51),(cx+119,4,cz+54),(cx+129,2.6,cz+60)],CU['B'],1.7,key='e')
    for a in (.7,2.6,4.6): P=Part('tie'); P.box(cx+36*math.cos(a)-15*abs(math.cos(a))-2,1.4,cz+36*math.sin(a)-15*abs(math.sin(a))-2,cx+36*math.cos(a)+15*abs(math.cos(a))+2,33,cz+36*math.sin(a)+15*abs(math.sin(a))+2,black,1); 
    gm=mat('greenie','#1f9a4a',.16,trans=.35,ior=1.4,coat=.6); P=Part('drv'); xx,yy,zz=462,4,176; P.cyl(yy,zz,xx,xx+34,3.6,gm,axis='x',seg=8,smooth=False); P.cyl(yy,zz,xx-2.4,xx,2.8,gm,axis='x',seg=20,r2=3.4); P.cyl(yy,zz,xx+34,xx+37,2.8,gm,axis='x',seg=20,r2=2); P.cyl(yy,zz,xx+37,xx+76,1.25,steel,axis='x',seg=16); P.box(xx+75,yy-1.3,zz-.45,xx+81,yy+1.3,zz+.45,steel,.1); P.done()
    for x,z in ((462,150),(492,141)): resistor(x,3.2,z,[(x-22,6,z-6),(x+22,6,z-5)])
def ground():
    P=Part('lug'); P.cyl(-2,166,0,3,5,brass,seg=6,smooth=False); P.cyl(-2,166,3,5.4,2.6,steel,seg=24); P.done()
# ---------------------------------------------------------------- build
boardwork(); poles=devices(); instruments(); ground()
for i in range(5): cable(i,poles,PASS=='swap',PASS=='broken' and i==3)
wire([(poles[0][2][0]-.6,poles[0][2][1]+2,poles[0][2][2]),(poles[0][2][0]-3,179,22),(40,166,24),(10,159,14),(-2,166,6)],CU['G'],1.7)
resistor(poles[0][0][0]+4,YP-5.5,ZP+16,poles[0])
if PASS!='noend': resistor(poles[5][0][0]+4,YP-5.5,ZP+16,poles[5])
if PASS=='third': resistor(poles[3][0][0]+4,YP-5.5,ZP+16,poles[3])
for i in range(6): SPOT['res%d'%i]=(poles[i][0][0]+4,YP-5.5,poles[i][0][2]+9.5)
# ---------------------------------------------------------------- light and camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=float(args.get('sky',.8))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-200,760,900),(330,150,40),360,float(args.get('key',52000)),'#fff4e6'); area((980,420,900),(400,140,30),520,float(args.get('fill',22000)),'#eff5fb'); area((340,120,1300),(360,140,30),700,9000)
YAW,PITCH,DIST=float(args.get('yaw',13)),float(args.get('pitch',15)),2300; TX,TY,TZ=[float(q) for q in args.get('t','359,142,60').split(',')]
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=math.radians(YAW),math.radians(PITCH)
o.location=v(TX+DIST*math.sin(a)*math.cos(b),TY+DIST*math.sin(b),TZ+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX,TY,TZ)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',444)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',908)); c.shift_x=float(args.get('sx',0)); c.shift_y=float(args.get('sy',0)); c.clip_end=2000; c.clip_start=1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=6; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
bpy.context.view_layer.update()
def proj(p): q=w2c(sc,o,v(*p[:3])); return [round(q.x*FW,2),round((1-q.y)*FH,2)]
def border(q): r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
def around(pts,pad=2):
    q=[proj(p) for p in pts]; k=PX/FW; x=[a for a,_ in q]; y=[b for _,b in q]; return [math.floor((min(x)-pad)*k)/k,math.floor((min(y)-pad)*k)/k,math.ceil((max(x)+pad)*k)/k,math.ceil((max(y)+pad)*k)/k]
def corners(x0,y0,z0,x1,y1,z1): return [(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
AREAS={'noend':around(corners(X[5]-16,171,8,X[5]+18,202,32)),'third':around(corners(X[3]-18,171,8,X[3]+18,202,32)),'swap':around(corners(X[3]-18,162,8,X[3]+18,196,32)),'same':around(corners(X[3]+2,229,22,X[3]+40,244,30)),'broken':around(corners(X[3]+30,94,8,X[4]-30,136,36))}
def matrix():
    mi=o.matrix_world.inverted(); k=FW*c.lens/36
    def cam(p): return mi@v(*p)
    z=cam((0,0,0)); d=[cam(e)-z for e in ((1,0,0),(0,1,0),(0,0,1))]; w=[-d[0].z,-d[1].z,-d[2].z,-z.z]; ox=FW/2-FW*c.shift_x; oy=FH/2+FW*c.shift_y
    mx=[k*q.x+ox*(-q.z) for q in (*d,z)]; my=[-k*q.y+oy*(-q.z) for q in (*d,z)]; s=w[3]; return [[round(q/s,9) for q in row] for row in (mx,my,w)]
if __name__=='__main__':
    json.dump({'M':matrix(),'spot3':SPOT,'areas':AREAS,'ways':[way(i) for i in range(5)],'frame':[FW,FH]},open(HERE+'out/scene.json','w')); import time
    if 'area' in args: border(AREAS[args['area']])
    if 'crop' in args: border([float(z) for z in args['crop'].split(',')])
    if 'where' in args:
        xs=[proj(p) for p in corners(-44,-17,-36,784,330,214)]; print('FRAME',min(q[0] for q in xs),max(q[0] for q in xs),min(proj(p)[1] for p in corners(-16,4,-13,756,330,0)),max(q[1] for q in xs))
    r.filepath=HERE+OUT; t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',PASS,round(time.time()-t,1),'s',len(bpy.data.objects),'objects')
