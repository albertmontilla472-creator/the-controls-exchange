# A pump with its drive in a pump room, and above it a fan room with three air handlers. Every measure in inches. Own design; the order of the parts follows public drawings, no product is copied.
# pump.py pass=base|closed|dirt|broken|valve px=.. spp=.. out=..   seq=turn renders eight positions of everything that turns
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import fittings; from fittings import *
from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') if '=' in a else (a,'1') for a in sys.argv[1:]); PASS=args.get('pass','base'); PX=int(args.get('px',1000)); SPP=int(args.get('spp',24)); OUT=args.get('out','out/'+PASS+'.png'); sc=bpy.context.scene
random.seed(11); CLOSED=PASS in ('closed','valvec'); SPOT={}; YAW,PITCH=float(args.get('yaw',21)),float(args.get('pitch',-8))
X1,D,YR,YT=322,92,104,112; TOP=176; ZP=60; ZR=28; YS,YM,YI=92,77,74; R5,R3,T5=3.23,1.75,1.2; K=.75; PXC=64; DX=-25; Y=31
fittings.setup(closed=CLOSED,yaw=YAW,pitch=PITCH,yr=YR,yt=YT,spot=SPOT)
UNITS=[(8,'ahu1'),(112,'ahu2'),(216,'ahu3')]
cutred=mat('cutred','#c8ccd0',.35,.8); bronze=mat('bronzei','#b07c42',.34,.85,bump=.05,bscale=60); sleeve=mat('sleeve','#d8701e',.6); hubm=mat('hubm','#aab1b6',.3,.9); wallp=mat('wallp','#e4e5e1',.9,bump=.05,bscale=90); screen_=mat('screen','#cfd4d7',.25,1); rust=mat('rust','#7a4526',.95,bump=.6,bscale=80); lime=mat('lime','#e6e0cf',.9); vfdc=mat('vfdc','#dfe3e5',.42)
# ---------------------------------------------------------------- the rooms
def rooms():
    P=Part('floor'); P.box(-9,-8,0,X1,0,D,floor_,.3); P.done(); P=Part('fcut'); P.box(-9,-7.9,D-.1,X1,-.5,D+.2,conc,0); P.done()
    P=Part('peb'); [P.box(x,y,D,x+q*1.4,y+q,D+.35,stone,.2,1) for x,y,q in ((random.uniform(-8,X1),random.uniform(-7,-2),random.uniform(.4,1.1)) for i in range(90))]; P.done()
    P=Part('back'); P.box(0,0,-6,X1,YR,0,wall,0); y=0; row=0
    while y<YR:
        P.box(0,y-.16,-.1,X1,y+.16,.05,joint,0); x=8*(row%2)
        while x<X1: P.box(x-.16,y,-.1,x+.16,min(y+8,YR),.05,joint,0); x+=16
        y+=8; row+=1
    P.box(0,0,0,X1,4,.4,slate,.1); P.box(0,YT,-6,X1,TOP,0,wallp,0); P.box(0,YT,0,X1,YT+4,.4,slate,.1); P.done()
    P=Part('left'); P.box(-7,0,0,0,YR,D,conc,0); P.box(-7,YT,0,0,TOP,D,conc,0); P.box(-7.1,0,D-.1,0,TOP,D+.2,conc,0); P.done()
    P=Part('slab'); P.box(-7,YR+2.4,0,X1,YT,D,conc,.1); x=0
    while x<X1:
        for a,b in (((x,YR+2.4),(x+2,YR)),((x+2,YR),(x+6,YR)),((x+6,YR),(x+8,YR+2.4)),((x+8,YR+2.4),(x+10,YR+2.4))): flat(P,((a[0],a[1],0),(b[0],b[1],0),(b[0],b[1],D),(a[0],a[1],D)),galv2)
        x+=10
    P.done(); P=Part('sfl'); P.box(0,YT-.05,0,X1,YT+.12,D+.1,mat('floor2','#a9afb1',.45,bump=.04,bscale=30),.05); P.done()
    P=Part('sfc'); P.box(-7,YR+2.6,D-.1,X1,YT-.4,D+.2,conc,0); [P.box(x,y,D+.05,x+q*1.4,y+q,D+.35,stone,.2,1) for x,y,q in ((random.uniform(-6,X1),random.uniform(YR+3,YT-2),random.uniform(.4,1)) for i in range(80))]; P.done()
    P=Part('beams'); [beam(P,(x,YR-5,0),(x,YR-5,ZR-9),10,6,beamc,.8) for x in ()]; P.done()
# ---------------------------------------------------------------- the pump. Local measures as in the plant (shaft 31 above the floor), then K times smaller and moved to its place
def scaled(build):
    old=set(bpy.data.objects); wins=len(fittings.WINS); build(); bpy.context.view_layer.update(); m=Matrix.Translation(v(PXC,0,ZP))@Matrix.Scale(K,4)
    for o in [q for q in bpy.data.objects if q not in old]: o.matrix_world=m@o.matrix_world
W_=lambda a,y,z=0:(PXC-a*K,y*K,ZP+z*K)                         # a along the shaft (toward the suction), local -> room
X=lambda a:-a
lo=lambda a,b:sorted((X(a),X(b)))
def bx(P,a0,y0,z0,a1,y1,z1,m,bev=.3,seg=2): P.box(X(a0),y0,z0,X(a1),y1,z1,m,bev,seg)
CUT=(34,146)
def volute():
    outer=[(4.5,8.2),(4.5,4.8),(9.6,3.4),(11.6,1.8),(11.6,-1.8),(9.8,-3.2),(5,-3.8),(5,-9)]; P=Part('vol')
    if CLOSED: turned(P,[(r,X(a)) for r,a in outer],pumpc,'x',Y,0)
    else:
        inner=[(3.5,8.2),(3.5,4.6),(8.8,2.5),(10.7,1.2),(10.7,-1.2),(9,-2.4),(3.6,-2.9),(3.6,-9)]; a0,a1=CUT[1],CUT[0]+360
        turned(P,[(r,X(a)) for r,a in outer],pumpc,'x',Y,0,60,a0,a1); turned(P,[(r,X(a)) for r,a in inner],mat('volin','#4a5b66',.55,.2),'x',Y,0,60,a0,a1)
        for w in CUT:
            for (r0,p0),(r1,p1),(q0,s0),(q1,s1) in zip(outer,outer[1:],inner,inner[1:]):
                f=[P.bm.verts.new(v(X(a),Y+r*math.cos(rad(w)),r*math.sin(rad(w)))) for r,a in ((r0,p0),(r1,p1),(q1,s1),(q0,s0))]; P._finish([P.bm.faces.new(f)],cutred)
        turned(P,[(4.5,X(8.2)),(3.5,X(8.2))],cutred,'x',Y,0)
    turned(P,[(5.2,Y+4 if CLOSED else Y+9.4),(3.7,Y+11),(3.5,Y+13)],pumpc,'y',0,0)
    turned(P,[(3.4,X(-9)),(3.4,X(-12)),(6.4,X(-12.5)),(6.4,X(-14)),(4.6,X(-14.6)),(4.6,X(-21)),(5.4,X(-21.4)),(5.4,X(-23)),(1.1,X(-23.2)),(1.1,X(-23.3))],pumpc,'x',Y,0)
    for i in range(10):                                         # bolts of the casing, not where it is cut open
        a=rad(36*i+18); w=(36*i+18)%360
        if not CLOSED and CUT[0]-6<w<CUT[1]+6: continue
        P.cyl(Y+10.4*math.cos(a),10.4*math.sin(a),*lo(-3.6,-2.6),.55,inox,axis='x',seg=6,smooth=False)
    P.cyl(0,0,Y-15.5,Y-10.4,3,pumpc,axis='y',seg=20); bx(P,-5,13.4,-6,5,14.8,6,pumpc); bx(P,-20,13.4,-4,-16,27,4,pumpc,.4); bx(P,-22,13.4,-6,-14,14.6,6,pumpc); P.cyl(X(-17.8),0,Y+4.4,Y+7,.9,brs,axis='y',seg=14); P.done()
    flange((X(9.2),Y,0),(1,0,0),4.3); flange((0,Y+14,0),(0,1,0),3.4)
def base():
    P=Part('pd'); bx(P,-74,0,-19,43,4,19,pad,.7,3); P.done(); P=Part('ib'); bx(P,-69,6.5,-13,38,13,13,plate); bx(P,-68,12.6,-12,37,13.4,12,conc,.1)
    for a in (-58,-14,30):
        for b in (-15.5,15.5): bx(P,a-3,4,b-2.6,a+3,4.8,b+2.6,plate,.1); P.cyl(X(a),b,4.8,9.6,1.7,yellow,axis='y',seg=20); bx(P,a-2.6,9.6,b-2.4,a+2.6,10.6,b+2.4,plate,.1); P.cyl(X(a),b,10.6,13,.5,inox,axis='y',seg=8)
    P.done()
def motor():
    M=Part('mot'); mx0,mx1=lo(-62,-36); mr=8.4; turned(M,[(1.2,X(-34.6)),(1.2,X(-35.4)),(5,X(-35.6)),(mr-.6,X(-36.6)),(mr-.6,X(-61)),(mr-.2,X(-61.2)),(mr-.2,X(-65.4)),(mr-1.8,X(-66.6)),(.1,X(-66.8))],motorm,'x',Y,0)
    for i in range(36):
        old=set(M.bm.verts); M.box(mx0+2,Y+mr-.8,-.14,mx1-3,Y+mr+.7,.14,motorm,0); bmesh.ops.rotate(M.bm,cent=v(mx0,Y,0),matrix=Matrix.Rotation(rad(i*10),3,'X'),verts=[q for q in M.bm.verts if q not in old])
    bx(M,-54,Y-mr-1.2,-7.4,-42,Y-5,7.4,motorm,.5); bx(M,-55,13.4,-8,-52,Y-mr+1,8,motorm); bx(M,-44,13.4,-8,-41,Y-mr+1,8,motorm); bx(M,-53,Y-3.5,mr-.4,-44,Y+4.5,mr+4.6,motorm,.5); M.done()
    fc=Part('fcov'); turned(fc,[(5.4,X(-66.72)),(5.2,X(-66.9)),(2,X(-66.9))],black,'x',Y,0); [turned(fc,[(r,X(-66.95)),(r+.35,X(-67.05)),(r+.7,X(-66.95))],motorm,'x',Y,0) for r in (2.4,3.4,4.4)]; fc.done()
    if CLOSED:
        G=Part('gd'); turned(G,[(5.2,X(-23.4)),(5.2,X(-34.4))],guard,'x',Y,0,40); disc(G,5.2,*lo(-23.4,-23.2),guard,'x',Y,0); disc(G,5.2,*lo(-34.4,-34.2),guard,'x',Y,0); bx(G,-34.4,13.4,-5.2,-23.4,Y,5.2,guard,.2); G.done()
    else: P=Part('gfeet'); [bx(P,a-.7,13.4,b-1.2,a+.7,13.9,b+1.2,plate,.1) for a in (-24.5,-33) for b in (-5,5)]; P.done()
def rotor(deg,torn=False):
    """What turns: impeller, shaft, both halves of the coupling and its rubber sleeve. The pattern repeats every 60 degrees"""
    if CLOSED: return
    P=Part('rot'); R=9.5; bk,ft=-1.5,1.3
    turned(P,[(.1,X(bk)),(R,X(bk+.25)),(R,X(bk+.65)),(2,X(bk+.7))],bronze,'x',Y,0,72); turned(P,[(3.4,X(3.2)),(4,X(2.2)),(6.2,X(ft+.1)),(R,X(ft-.4)),(R,X(ft)),(6.2,X(ft+.5)),(4.3,X(2.6)),(3.7,X(3.4))],bronze,'x',Y,0,72)
    for k in range(6):
        rows=[]
        for i in range(9):
            t=i/8; r=3.4+(R-3.4)*t; q=rad(deg+k*60)-1.15*t; a0,a1=bk+.5,(ft-.3 if t>.45 else 2.1-1.6*t); th=.24
            rows.append([P.bm.verts.new(v(X(a),Y+r*math.cos(q+e/r),r*math.sin(q+e/r))) for a,e in ((a0,-th),(a1,-th),(a1,th),(a0,th))])
        f=[P.bm.faces.new((p[j],p[(j+1)%4],n[(j+1)%4],n[j])) for p,n in zip(rows,rows[1:]) for j in range(4)]; f.append(P.bm.faces.new(rows[-1])); P._finish(f,bronze); bmesh.ops.recalc_face_normals(P.bm,faces=f)
    turned(P,[(2.6,X(bk)),(2.2,X(bk-1.6)),(1.2,X(bk-1.7)),(1.2,X(-9))],bronze,'x',Y,0,30); P.done()
    H=Part('hubs')
    for a0,a1 in ((-23.4,-26.2),(-30.8,-34)):
        turned(H,[(1.1,X(a0)),(3.1,X(a0)),(3.3,X(a0-.2)),(3.3,X(a1+.2)),(3.1,X(a1)),(1.1,X(a1))],hubm,'x',Y,0,48,smooth=False)
        for k in range(6): a=rad(deg+k*60+12); H.cyl(Y+2.25*math.cos(a),2.25*math.sin(a),*lo(a1-.02,a1-.32),.38,black,axis='x',seg=6,smooth=False); old=set(H.bm.verts); H.box(X((a0+a1)/2)-.55,Y+3.2,-.42,X((a0+a1)/2)+.55,Y+3.62,.42,black,.05); bmesh.ops.rotate(H.bm,cent=v(0,Y,0),matrix=Matrix.Rotation(-a,3,'X'),verts=[q for q in H.bm.verts if q not in old])
    for a0,a1 in ((-26.2,-27.2),(-29.8,-30.8)): turned(H,[(1.4,X(a0)),(4.1,X(a0)),(4.1,X(a1)),(1.4,X(a1))],hubm,'x',Y,0,48,smooth=False)
    H.done(); Q=Part('slv')
    for k in range(48):
        w=(k*7.5+deg)%360
        if torn and (30<w<118 or 160<w<215 or 290<w<330): continue
        r=4.35 if k%8 else 4.7; a=rad(k*7.5+deg); old=set(Q.bm.verts); Q.box(X(-27.25),Y+3,-.29,X(-29.75),Y+r,.29,sleeve,.06,1); bmesh.ops.rotate(Q.bm,cent=v(0,Y,0),matrix=Matrix.Rotation(-a,3,'X'),verts=[q for q in Q.bm.verts if q not in old])
    if torn: random.seed(4); [rbox(Q,X(random.uniform(-33,-23)),13.7,random.uniform(-6,9),random.uniform(.5,1.5),.35,random.uniform(.4,.9),sleeve,random.uniform(0,90),'y',.08) for i in range(26)]
    Q.done()
def diffuser(dirty=False):
    """Suction diffuser: water comes from above, passes the strainer and leaves straight into the pump"""
    x=DX; k=DX+36; P=Part('sd'); body=[(4.4,x+11),(6.6,x+7)]; turned(P,body,iron,'x',Y,0); turned(P,[(6.6,x-8),(7.8,x-8.2),(7.8,x-9.6),(6.6,x-9.8),(.1,x-10)],iron,'x',Y,0)
    shell(P,5.8,6.6,k-44,k-29,iron,'x',Y,0,None if CLOSED else (k-42.6,k-30.4,40,140),inside=innerd,cut=cutred)
    P.cyl(x,0,Y+4,Y+10,4.6,iron,axis='y',seg=36); bolts(P,7.1,8,*sorted((x-9.6,x-10.4)),.55,'x',Y,0); P.cyl(x+1,0,Y-10,Y-5,1.3,iron,axis='y',seg=14); P.cyl(k-43,0,Y-8.6,Y-6,.8,brs,axis='y',seg=12); P.done(); flange((x,Y+10.8,0),(0,1,0),4.31); strutleg(x+1,0,Y-9.8,13.4)
    if CLOSED: return
    C=Part('scr'); r=4.5; [turned(C,[(r,t),(r+.16,t+.1),(r,t+.2)],screen_,'x',Y,0,44) for t in [k-43.6+i*.62 for i in range(24)]]
    for i in range(44): a=rad(i*360/44); C.cyl(Y+r*math.cos(a),r*math.sin(a),k-43.6,k-29,.07,screen_,axis='x',seg=6)
    turned(C,[(r-.2,k-43.8),(r-.2,k-28.9)],mat('scrin','#5d676d',.6,.4),'x',Y,0,44); [turned(C,[(r-.1,t),(r+.35,t),(r+.35,t+.5),(r-.1,t+.5)],inox,'x',Y,0,44) for t in (k-43.9,k-29.2)]; C.done()
    if dirty:
        random.seed(5); Q=Part('dirt')
        for i in range(330):
            a=rad(random.triangular(28,168,112)); t=k+random.uniform(-43.2,-29.4); q=random.uniform(.16,.62); rr=r+.2+q*.3; m=random.choice([rust,rust,rust,lime,mat('mud','#4c4336',.95,bump=.5,bscale=60)]); rbox(Q,t,Y+rr*math.cos(a),rr*math.sin(a),q*1.9,q*.6,q*1.3,m,random.uniform(-40,40),'z',.06)
        for i in range(5): a=rad(random.uniform(60,130)); t=k+random.uniform(-42,-32); rr=r+.7; rbox(Q,t,Y+rr*math.cos(a),rr*math.sin(a),2.6,.12,.35,white,random.uniform(-60,60),'z',.02)
        Q.done()
def lever_valve(y,r,deg):
    """Butterfly valve in the upright pipe. Lever along the pipe = open"""
    t=r*.42; P=Part('lv'); P.cyl(0,0,-t,t,r*1.5,iron,axis='x',seg=44); P.cyl(0,0,-t-.15,t+.15,r*1.18,rub,axis='x',seg=36); P.cyl(0,0,r*1.35,r*2.5,r*.3,iron,axis='y',seg=20); P.cyl(0,0,r*2.4,r*2.62,r*.95,iron,axis='y',seg=30); [P.cyl(r*.75*math.cos(rad(a)),r*.75*math.sin(rad(a)),r*2.6,r*2.7,.18,black,axis='y',seg=8) for a in range(0,91,15)]; place(P,(0,y,0),(0,1,0),(0,0,1))
    L=Part('lev'); L.box(-r*.2,r*2.66,-r*.2,r*3.4,r*2.86,r*.2,inox,.15); L.box(r*1.5,r*2.58,-r*.3,r*3.6,r*2.95,r*.3,hblu,.3,3); L.cyl(0,0,r*2.6,r*3.05,r*.34,inox,axis='y',seg=6,smooth=False); c,s=math.cos(rad(deg)),math.sin(rad(deg)); place(L,(0,y,0),(-s,c,0),(0,0,1))
    [flange((0,y+q*(r*.42+.75),0),(0,1,0),r) for q in (-1,1)]
def pump():
    base(); volute(); motor(); diffuser(PASS=='dirt'); P=Part('sp'); P.cyl(Y,0,*lo(9.6,-DX-10.6),4.31,steelp,axis='x',seg=40); P.done()
    flexj((DX,Y+16.9,0),(0,1,0),4.31,9); butterfly((DX,Y+23.9,0),(0,1,0),4.31,(0,0,1)); flange((DX,Y+26.4,0),(0,1,0),4.31)
    y=Y+15; reducer((0,y,0),(0,1,0),3.4,4.31,6,steelp); flexj((0,y+11.4,0),(0,1,0),4.31,9); check((0,y+21.6,0),(0,1,0),4.31); lever_valve(y+29,4.31,52 if PASS in ('valve','valvec') else 0)
    face_at('turn',(X(1) if 0 else X(-48.5),Y+4.55 if 0 else Y+.5,13.05),(0,0,1),7.6); face_at('p1',(X(-36),9.8,13.12),(0,0,1),17)
    # two gauges: one before the pump, one behind it
    for a,yy,name,k in ((11.9,Y+4.4,'gs',12.5),(0,Y+19.2,'gd',0)):
        if name=='gs': tube([(X(a),Y,4.2),(X(a),Y,10.6),(X(a),Y+2,10.6)],brs,.5,1.2); c=gauge((X(a),Y+1.6,10.6),(.36,0,.93),4.2,'pgauge',6)
        else: tube([(3.6,yy,0),(9.5,yy,0),(9.5,yy+1.5,0)],brs,.5,1.2); c=gauge((9.5,yy+1,0),(.36,0,.93),4.2,'pgauge',7)
        c=Vector(c); g=c+Vector((.36,0,.93)).normalized()*1.5; SPOT[name]=(PXC+g.x*K,g.y*K,ZP+g.z*K)
# ---------------------------------------------------------------- pipes of the pump room
def meter(x,y,z,r):
    """Magnetic flow meter with a display to the viewer"""
    m=mat('fmc','#2f5f86',.4); [flange((x+s*6.2,y,z),(1,0,0),r) for s in (-1,1)]; P=Part('fm'); P.cyl(y,z,x-5.4,x+5.4,r*1.05,shellc,axis='x',seg=44); turned(P,[(r*1.05,x-3.6),(r*1.62,x-3.2),(r*1.62,x+3.2),(r*1.05,x+3.6)],m,'x',y,z); P.cyl(x,z,y-9,y-4,1.1,m,axis='y',seg=20); P.done(); T=Part('fmt'); c=y-12.6; T.cyl(x,c,z-3.6,z+4,4.4,m,axis='z',seg=40); T.cyl(x,c,z+4,z+4.9,4.6,m,axis='z',seg=40); T.cyl(x,c,z+4.8,z+5.1,3.7,black,axis='z',seg=40); T.done(); SPOT['fm']=(x,c,z+5.2)
def mains():
    a=-DX*K; xs=PXC-a; pipe([(0,YI,ZP),(xs,YI,ZP),(xs,(Y+27.2)*K,ZP)],R5,T5,wins=((0,6,xs-9.5),(1,12,22)),seams=30,bend=8.2); fl=Part('esc'); P=fl; [disc(P,R5+T5+2,.1,.5,galvp,'x',yy,zz) for yy,zz in ((YI,ZP),(YM,ZR))]; P.done()
    y0=(Y+15+32.4)*K; pipe([(PXC,y0,ZP),(PXC,YS,ZP),(97.6,YS,ZP)],R5,T5,wins=((0,6,30),(1,12,31)),seams=0,bend=8.2); meter(106,YS,ZP,R5)
    pipe([(114.4,YS,ZP),(290,YS,ZP)],R5,T5,wins=((0,126-114.4,154-114.4),(0,162-114.4,258-114.4)),seams=30)          # to AHU-2 and 3, to AHU-3
    pipe([(294,YM,ZR),(0,YM,ZR)],R5,T5,wins=((0,294-278,294-184),(0,294-172,294-80),(0,294-68,294-6)),seams=30)      # from AHU-3, from 2 and 3, all
    for x,y,z in ((290,YS,ZP),(294,YM,ZR)): P=Part('cap'); turned(P,[(R5+T5+.05,x-2.4),(R5+T5+.2,x-2.4),(R5+T5+.2,x+.3),(R5+T5-1,x+1.1),(.1,x+1.3)],pvc,'x',y,z); P.done()
    for x in (90,168,236,280): clevis((x,YS,ZP),R5+T5,YR,(1,0,0))
    for x in (72,182,268): clevis((x,YM,ZR),R5+T5,YR,(1,0,0))
    clevis((26,YI,ZP),R5+T5,YR,(1,0,0))
    for q,(x,_) in enumerate(UNITS): branch(x,q)
def branch(ux,n):
    """Supply up to the coil, return through the control valve and down. The pipes stand in front of the unit"""
    z=74; xs,xr=ux+46,ux+34; xv=ux+66; y1,y2=124,154; e=59.4 if CLOSED else 57.6; t=.9
    xt=122 if n==0 else xs                                        # the branch of AHU-1 leaves the main behind the flow meter and runs back below the slab
    P=Part('tee'); P.cyl(xt,ZP,YS+R5-.4,YS+R5+T5+2,R3+1.7,pvc,axis='y',seg=36); P.cyl(xv,ZR,YM+R5-.4,YM+R5+T5+2,R3+1.7,pvc,axis='y',seg=36); P.done()
    pts=[(xt,YS+R5,ZP),(xt,99.8,ZP),(xt,99.8,z),*([(xs,99.8,z)] if xt!=xs else []),(xs,y1,z),(xs,y1,e)]; k=len(pts)-3; pipe(pts,R3,t,wins=((k,14.4,20.6),*(((2,8,58),) if xt!=xs else ())),seams=0,bend=3.2)
    if xt!=xs: clevis((88,99.8,z),R3+t,YR,(1,0,0))
    butterfly((xs,116.9,z),(0,1,0),R3,(0,0,1)) if 0 else None
    pipe([(xr,y2,e),(xr,y2,z),(xv,y2,z),(xv,144.6,z)],R3,t,wins=((1,5,27),),seams=0,bend=3.2); yv=139.4; [flange((xv,yv+s*4.2,z),(0,1,0),R3) for s in (-1,1)]; P=Part('cv'); turned(P,[(R3*1.1,yv-3.6),(R3*1.75,yv-1.7),(R3*1.75,yv+1.7),(R3*1.1,yv+3.6)],iron,'y',xv,z); P.cyl(xv,yv,z,z+R3*1.6+.4,1.1,iron,axis='z',seg=20); P.done(); actuator((xv,yv,z+R3*1.6),'dial%d'%n,.62,wire=False)
    pipe([(xv,134.2,z),(xv,99.8,z),(xv,99.8,ZR),(xv,YM+R5,ZR)],R3,t,wins=((0,3,19),),seams=0,bend=3.2)
    for x in (xs,xv): P=Part('slv2'); turned(P,[(R3+2.9,YT+.12),(R3+2.9,YT+.5),(R3+t+.1,YT+.9)],galvp,'y',x,z); P.done()
    whip([(xv-2.6,yv-2.4,z+5),(xv-6,yv-6,z+4),(xv-6.5,yv-14,z-4),(xv-6.5,yv-16,59.5)],.4,cwire)
def sensor():
    """Pressure difference at the last unit: before the coil and behind its valve"""
    ux=UNITS[2][0]; z=74; xs,xv=ux+46,ux+66; x=ux+56; zz=z-6; channel((x,YT+.3,zz),(x,137.4,zz),(0,0,1)); P=Part('ft'); P.box(x-3,YT+.1,zz-3,x+3,YT+.6,zz+3,galvp,.1); [P.cyl(x+a*2.1,zz+b*2.1,YT+.6,YT+1.3,.4,inox,axis='y',seg=6,smooth=False) for a in (-1,1) for b in (-1,1)]; P.done(); f=zz+STRUT/2
    P=Part('dps'); P.box(x-4.6,125.4,f,x+4.6,135.6,f+4,lgray,.6,3); P.box(x-3.7,129.8,f+3.8,x+3.7,133.8,f+4.4,black,.2); [P.cyl(x+a,f+2,123.4,125.5,.6,brs,axis='y',seg=12) for a in (-2.1,2.1)]; P.done(); SPOT['dp']=(x,131.8,f+4.5)
    tube([(x-2.1,123.6,f+2),(x-2.1,119.6,f+2),(xs+R3+.4,119.6,z)],cop,.3,1); tube([(x+2.1,123.6,f+2),(x+2.1,121.6,f+2),(xv-R3-.4,121.6,z)],cop,.3,1)
# ---------------------------------------------------------------- the fan room: three air handlers
def unit(ux,name):
    y0,y1,z0,z1=YT+4,YT+52,8,58; F=lambda a:ux+a; P=Part('ahu'); P.box(F(0),YT,z0+1,F(94),YT+4,z1-1,slate,.2); P.box(F(0),y0,z0,F(94),y0+2,z1,cabinet,.2); P.box(F(0),y1-2,z0,F(94),y1,z1,cabinet,.2); P.box(F(0),y0,z0,F(94),y1,z0+2,cabinet,.2); P.box(F(0),y0,z0,F(2),y1,z1,cabinet,.2); P.box(F(92),y0,z0,F(94),y1,z1,cabinet,.2)
    for a in (0,24.6,50.4,91.6): P.box(F(a),y0,z1-2.2,F(a+2.4),y1,z1+.2,galv,.2)
    P.box(F(0),y0,z1-2.2,F(94),y0+2.4,z1+.25,galv,.2); P.box(F(0),y1-2.4,z1-2.2,F(94),y1,z1+.25,galv,.2); P.done()
    def door(a,b,window=False):
        Q=Part('door'); Q.box(F(a),y0+2.8,z1-1.2,F(b),y1-2.8,z1+.9,cabinet,.4,3); [Q.box(F(a)-.4,yy,z1+.4,F(a)+1.2,yy+4,z1+1.5,black,.2) for yy in (y0+8,y1-13)]; [(Q.cyl(F(b-3),yy,z1+.8,z1+1.6,.9,black,axis='z',seg=16),Q.box(F(b-3.6),yy-3.4,z1+1.5,F(b-2.4),yy+.8,z1+2.2,black,.3)) for yy in (y0+12,y1-12)]
        if window: Q.cyl((F(a)+F(b))/2,(y0+y1)/2+5,z1+.7,z1+1.2,5,black,axis='z',seg=40); Q.cyl((F(a)+F(b))/2,(y0+y1)/2+5,z1+1.1,z1+1.3,4.3,glass,axis='z',seg=40)
        Q.done()
    door(2.8,24.2)
    face_at(name,(F(13.5),y1-12.5,z1+1.05),(0,0,1),15)
    P=Part('ducts'); [(P.box(F(a),y1,z0+9,F(b),y1+3,z1-9,black,.2),P.box(F(a)+.3,y1+3,z0+9.3,F(b)-.3,TOP,z1-9.3,galv,.2),P.box(F(a)-.6,y1+3,z0+8.4,F(b)+.6,y1+4.4,z1-8.4,galv2,.2)) for a,b in ((5,23),(60,86))]; P.done()
    if CLOSED: door(27.4,50); door(53.2,91.2,True); P=Part('col'); [P.cyl(F(a),yy,z1-.5,z1+1.6,R3+2.1,black,axis='z',seg=36) for a,yy in ((46,124),(34,154))]; P.done(); return
    C=Part('coil'); a0,a1=36.6,43.4; C.box(F(a0),y0+7,z0+3,F(a1),y1-5,z1-6,finc,0)
    k=a0+.2
    while k<a1-.1: C.box(F(k),y0+7,z1-6.2,F(k+.13),y1-5,z1-5.4,alu,0); k+=.46
    for q in (a0-1.2,a1): C.box(F(q),y0+5.4,z0+3,F(q+1.2),y1-3.4,z1-4.4,galv,.1)
    C.box(F(a0-1.2),y1-5,z0+3,F(a1+1.2),y1-3.4,z1-4.4,galv,.1); C.box(F(a0-3),y0+3.4,z0+3,F(a1+8),y0+5.6,z1-3.4,mat('ss','#c4c9cc',.2,1),.2)
    for i in range(10): yy=y0+9.4+i*3.5; [C.cyl(F(x),yy,z1-5.6,z1-4.8,.5,copper,axis='z',seg=10) for x in (38,40,42)]; tube_path([(F(39)+math.cos(rad(a)),yy,z1-5.2+1.9*math.sin(rad(a))) for a in range(0,181,20)],.42,copper)
    C.done(); [tube_path([(F(x),y0+7,z1-2.2),(F(x),y1-4.6,z1-2.2)],1.25,cop) for x in (34,46)]
    W=Part('wall2'); W.box(F(50.6),y0+2,z0+2,F(52),y1-2,z1-2.4,cabin,0); W.done(); plug(F(52),y0+23,32)
    M=Part('hmot'); yy=y0+23; turned(M,[(1,F(67)),(1,F(71)),(4,F(71.3)),(6,F(72)),(6,F(86)),(5.7,F(86.3)),(5.7,F(88.4)),(.1,F(89))],motorm,'x',yy,32); M.box(F(72),y0+4,25,F(86),yy-5.6,39,mat('rail','#7b858b',.45,.5),.3); M.box(F(77),yy+3,36,F(83),yy+8,40.6,motorm,.4); M.done()
def plug(x,y,z):
    P=Part('cone'); turned(P,[(16,x),(13.4,x+.6),(11,x+3.4),(10.6,x+6)],galv,'x',y,z,64); P.done(); W=Part('wheel'); R=15; turned(W,[(11.4,x+5.4),(12.8,x+6),(R,x+7.6)],bladec,'x',y,z,64); turned(W,[(.1,x+15.4),(R,x+15.4),(R,x+15),(.1,x+15)],bladec,'x',y,z,64,smooth=False)
    for k in range(9):
        a=rad(k*40); rows=[]
        for i in range(6): t=i/5; r=9+(R-9)*t; q=a-.62*t; rows.append([W.bm.verts.new(v(xx,y+r*math.cos(q),z+r*math.sin(q))) for xx in (x+6.4+1*t,x+15.2)])
        W._finish([W.bm.faces.new((p[0],p[1],q[1],q[0])) for p,q in zip(rows,rows[1:])],bladec,True)
    W.done()
# ---------------------------------------------------------------- on the back wall: the drive, the controller; expansion tank
def controls():
    x,y=150,24; P=Part('vfd'); P.box(x,y,.4,x+22,y+43,11,slate,.8,3); P.box(x+.6,y+.6,10.8,x+21.4,y+42.4,12,vfdc,.7,3); P.box(x+3,y+22.6,11.8,x+19,y+39.6,12.9,black,.6,3); [P.box(x+2.2+i*1.9,y+2.4,11.9,x+3.3+i*1.9,y+7.6,12.2,slate,.2) for i in range(10)]; [P.cyl(x+q,y+25.2,12.8,13.3,1,m,axis='z',seg=20) for q,m in ((6.4,mat('kgr','#2f8f55',.4)),(11,mat('krd','#b3241c',.4)),(15.6,mat('kgy','#707a82',.4)))]; P.done(); SPOT['drive']=(x+11,y+33,13); decal('vfdp',x+4.2,y+14.4,12.2,13.6); decal('warn',x+4.2,y+8.6,12.2,13.6)
    emt([(x+5,y+43,6),(x+5,YR,6)],.9,None,(),50); emt([(x+17,y,6),(x+17,.2,6)],.9,None,(),50)
    # disconnect beside the drive
    P=Part('disc'); dx=x+30; y+=9; P.box(dx,y+10,.4,dx+10,y+30,6.6,lgray,.5,3); P.box(dx+.5,y+10.5,6.4,dx+9.5,y+29.5,7.2,vfdc,.4,3); P.box(dx+9.8,y+18,2.4,dx+10.8,y+23,4.8,black,.2); P.box(dx+10.6,y+20,2.8,dx+11.6,y+26,4.4,red,.3); P.done(); emt([(dx+5,y+30,3.6),(dx+5,YR,3.6)],.9,None,(),50); emt([(x+22,y+15,4.4),(dx,y+15,4.4)],.9,None,(),900)
    # the controller of the plant
    P=Part('bas'); bx0,by=208,32; P.box(bx0,by,.4,bx0+26,by+34,7.6,lgray,.6,3); P.box(bx0+.6,by+.6,7.4,bx0+25.4,by+33.4,8.4,mat('door2','#c9ced1',.45,.1),.5,3); P.cyl(bx0+23,by+17,8.2,9.2,.9,black,axis='z',seg=20); [P.box(bx0-.4,by+q,6,bx0+.5,by+q+4,8,black,.2) for q in (5,25)]; P.done(); SPOT['bas']=(bx0,by,8.5); decal('plc',bx0+4.6,by+6,8.6,16); [emt([(bx0+q,by+34,4),(bx0+q,YR,4)],.8,None,(),50) for q in (7,19)]
    # the feed of the motor comes out of the floor
    mx=PXC+48.5*K; fx,fz=mx+25,ZP+13; emt([(fx,.2,fz),(fx,8,fz)],.9); w=mat('lqt','#5f686e',.55); way=[(fx,11,fz),(fx-3.4,17,fz),(mx+9,23,ZP+8.6),(mx+3.4,23.2,ZP+8.2)]; whip([(fx,8,fz),*way],.8,w); a,b=Vector(way[-2]),Vector(way[-1]); d=(b-a).normalized()
    for p,q in (((fx,8.1,fz),(0,1,0)),(b,-d)): P=Part('lqc'); P.cyl(0,0,0,1.7,1.15,galvp,axis='x',seg=18); hexa(P,.4,1.2,1.4,galvp); place(P,p,q)
    # expansion tank with its pipe to the return main
    P=Part('tank'); x,z=270,30; k=.86; turned(P,[(9*k,0),(9*k,.6),(8.6*k,1),(8.6*k,6),(11.6*k,8)],black,'y',x,z); turned(P,[(.1,6),(6*k,6.8),(10*k,9),(12*k,13),(12*k,48),(10*k,52),(6*k,54.4),(.1,55)],tankc,'y',x,z); P.cyl(x,z,54,57,.9,brs,axis='y',seg=14); P.done(); tube([(x,57,z),(x,YM-R5,z)],steelp,.8,3); ball_valve((x,64,z),(0,1,0),.85,(0,0,1))
    P=Part('fx'); x=300; P.cyl(x,4,26,44,2.4,red,axis='y',seg=24); P.cyl(x,4,44,46,2.4,red,axis='y',seg=24,r2=1.1); P.cyl(x,4,46,48.4,.9,black,axis='y',seg=14); P.box(x-2.8,48,3,x+1.8,49,5,black,.2); P.done()
    P=Part('fd'); P.cyl(178,72,-.1,.25,3.6,steel,axis='y',seg=30); [P.box(175.3,.2,69.3+i*1.4,180.7,.35,69.9+i*1.4,dark,0) for i in range(5)]; P.done()
rooms(); scaled(pump)
def turning(deg,torn=False): scaled(lambda:rotor(deg,torn))
if args.get('seq')!='turn': turning(float(args.get('turn',0)),PASS=='broken')
mains(); sensor(); controls(); [unit(*u) for u in UNITS]
label('chws',(208,YS,ZP),(1,0,0),R5+T5,15,(0,.1,1)); label('chwr',(128,YM,ZR),(1,0,0),R5+T5,15,(0,.1,1)); label('chwr',(28 if 0 else 46,YI,ZP),(1,0,0),R5+T5,12,(0,.1,1)) if 0 else None
# ---------------------------------------------------------------- light and camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=float(args.get('sky',.95))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-130,420,520),(150,90,40),220,float(args.get('key',21000)),'#fff6ea'); area((520,200,480),(180,70,30),250,float(args.get('fill',10500)),'#f1f6fb')
for x in (60,160,262): q=area((x,102.5,66),(x,0,60),20,float(args.get('room',420)),'#fffaf0',60); q.visible_camera=False; q.visible_glossy=False
if not CLOSED:
    for p,t,sx,sy,e in (((PXC+4,34,ZP+46),(PXC,20,ZP),20,14,70),((PXC-19,34,ZP+46),(PXC-19,22,ZP),16,14,60),*[((ux+62,YT+34,100),(ux+58,YT+26,40),50,30,300) for ux,_ in UNITS]): q=area(p,t,sx,e*float(args.get('ins',1)),'#ffffff',sy); q.visible_camera=False; q.visible_glossy=False
DIST=1250; TX_,TY_,TZ_=[float(q) for q in args.get('at','163,84.5,46').split(',')]
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=rad(YAW),rad(PITCH)
o.location=v(TX_+DIST*math.sin(a)*math.cos(b),TY_-DIST*math.sin(b),TZ_+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX_,TY_,TZ_)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',456)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',346)); c.clip_end=2000; c.clip_start=1
R=sc.render; R.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=6; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
R.film_transparent=True; R.resolution_x=PX; R.resolution_y=round(PX*FH/FW); R.image_settings.file_format='PNG'; R.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); R.threads_mode='FIXED'; R.threads=int(args.get('threads',4))
bpy.context.view_layer.update()
def proj(p): q=w2c(sc,o,v(*p[:3])); return [round(q.x*FW,2),round((1-q.y)*FH,2)]
def around(pts,pad=1.2):
    q=[proj(p) for p in pts]; x=[a for a,_ in q]; y=[b for _,b in q]; k=2.5; return [math.floor((min(x)-pad)*k)/k,math.floor((min(y)-pad)*k)/k,math.ceil((max(x)+pad)*k)/k,math.ceil((max(y)+pad)*k)/k]
def ring(a0,a1,r): return [W_(a,Y+r*math.cos(rad(w)),r*math.sin(rad(w))) for a in (a0,a1) for w in range(0,360,15)]
AREAS={'wheel':around(ring(3.4,-3,10.4)),'near':around(ring(-23.4,-27.2,4.6)),'far':around(ring(-27.2,-34.4,4.9)),'dirt':around(ring(-DX+9,-DX-9,7.2)),'broken':around([*ring(-22,-35,5.4),W_(-22,13,10),W_(-36,13,10)]),'valve':around([W_(q,y,z) for q in (-17,17) for y in (68,94) for z in (-7,15)])}
def border(q): R.use_border=True; R.use_crop_to_border=True; R.border_min_x,R.border_max_x=q[0]/FW,q[2]/FW; R.border_min_y,R.border_max_y=1-q[3]/FH,1-q[1]/FH
def matrix():
    import numpy as np
    A=[]
    for p in [(x,y,z) for x in (0,150,320) for y in (0,90,180) for z in (0,50,95)]:
        q=w2c(sc,o,v(*p)); XX,YY=q.x*FW,(1-q.y)*FH; h=[*p,1]; A.append([*h,0,0,0,0,*[-XX*k for k in h]]); A.append([0,0,0,0,*h,*[-YY*k for k in h]])
    _,_,V=np.linalg.svd(np.array(A)); M=V[-1].reshape(3,4); return (M/M[2,3]).tolist()
RUNS=[]
if PASS=='base' and 'seq' not in args:
    for p,q,r_ in fittings.WINS: u=(Vector(q)-Vector(p)).normalized(); RUNS.append([tuple(p),tuple(q),r_,visible(sc,o,Vector(p)+u*1.7,Vector(q)-u*1.7,r_*.7,r_+.15)])
    json.dump({'M':matrix(),'spot3':{k:[round(q,2) for q in p] for k,p in SPOT.items()},'areas':AREAS,'runs':RUNS},open(HERE+'out/scene.json','w'))
if 'norender' in args: raise SystemExit
import time
if 'crop' in args: border([float(z) for z in args['crop'].split(',')])
if args.get('seq')=='turn':
    q=[AREAS[k] for k in ('wheel','near','far')]; border([min(p[0] for p in q),min(p[1] for p in q),max(p[2] for p in q),max(p[3] for p in q)])
    for k in range(8):
        t=time.time(); [bpy.data.objects.remove(ob) for ob in list(bpy.data.objects) if ob.name.split('.')[0] in ('rot','hubs','slv')]; turning(k*60/8); R.filepath=HERE+'seq/turn%02d.png'%k; bpy.ops.render.render(write_still=True); print('DONE turn',k,round(time.time()-t,1),flush=True)
    raise SystemExit
if PASS in ('dirt','broken','valve','valvec') and 'full' not in args: border(AREAS[PASS[:5] if PASS=='valvec' else PASS])
R.filepath=HERE+OUT if not OUT.startswith('/') else OUT; t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',PASS,round(time.time()-t,1),'s',len(bpy.data.objects),'objects')
