# Chilled water plant for one 500 ton chiller, every measure in inches: mechanical room 14 ft high, roof with cooling tower and air handler. Own design; sizes and order of the parts follow public drawings, no product is copied.
# plant.py pass=base|closed px=.. spp=.. out=..   base = opened for a look inside, closed = as it stands in the building
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import fittings; from fittings import *
from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PASS=args.get('pass','base'); PX=int(args.get('px',1000)); SPP=int(args.get('spp',24)); OUT=args.get('out','out/'+PASS+'.png'); sc=bpy.context.scene
random.seed(7); CLOSED=PASS=='closed'; SPOT={}; ONLY=args.get('only','').split('+') if args.get('only') else None
YAW,PITCH=float(args.get('yaw',21)),float(args.get('pitch',-8))
fittings.setup(closed=CLOSED,yaw=YAW,pitch=PITCH,yr=168,yt=184,spot=SPOT)
def on(k): return ONLY is None or k in ONLY
# ---------------------------------------------------------------- measures
X1,D,YR,YT=786,178,168,184; Z=112; ZC=72; R8,R10,R6,R4=4.31,5.37,3.31,2.25
SEP=722; YS,YM=147,112                                            # height of the supply main and of the return main
# ---------------------------------------------------------------- building
def building():
    P=Part('floor'); P.box(-12,-9,0,X1,0,D,floor_,.3); P.done(); P=Part('fcut'); P.box(-12,-8.9,D-.1,X1,-.5,D+.2,conc,0); P.done()
    P=Part('peb'); [P.box(x,y,D,x+q*1.5,y+q,D+.4,stone,.2,1) for x,y,q in ((random.uniform(-10,X1),random.uniform(-8,-2),random.uniform(.5,1.4)) for i in range(150))]; P.done()
    P=Part('back'); P.box(0,0,-8,X1,YR,0,wall,0); y=0; row=0
    while y<YR:
        P.box(0,y-.2,-.1,X1,y+.2,.06,joint,0); x=8*(row%2)
        while x<X1: P.box(x-.2,y,-.1,x+.2,min(y+8,YR),.06,joint,0); x+=16
        y+=8; row+=1
    P.done(); P=Part('cove'); P.box(0,0,0,X1,4.5,.5,slate,.1); P.done()
    # left wall: block inside, insulation, brick outside, seen in section; the roof edge above it
    P=Part('left'); P.box(-2.5,0,0,0,YR+16,D,wall,0); P.box(-6,0,0,-2.5,YR+16,D,iso,0); y=0; k=0; P.box(-10.2,0,0,-6,YR+34,D,mortar,0)
    while y<YR+34:
        z=-(k%2)*4.2
        while z<D: P.box(-10.6,y+.25,max(0,z)+.25,-6.4,min(y+2.7,YR+34),min(D+.25,z+8.2),brick,.1,1); z+=8.4
        y+=3; k+=1
    P.box(-2.5,YR+16,0,0,YT+18,D,membrane,0); P.box(-6,YR+16,0,-2.5,YT+18,D,iso,0); P.box(-11.6,YT+18,-1,1,YT+19.6,D+1,alu,.3); P.done()
    # roof: ribbed steel deck, insulation, membrane; steel beams below
    P=Part('roof'); x=0
    while x<X1:
        P.box(x,YR+3,0,x+12,YT-9,D,conc,0)
        for a,b in (((x,YR+3),(x+2.5,YR)),((x+2.5,YR),(x+7,YR)),((x+7,YR),(x+9.5,YR+3)),((x+9.5,YR+3),(x+12,YR+3))): flat(P,((a[0],a[1],0),(b[0],b[1],0),(b[0],b[1],D),(a[0],a[1],D)),galv2)
        flat(P,((x+.2,YR+3.2,D-.1),(x+2.6,YR+.2,D-.1),(x+6.9,YR+.2,D-.1),(x+9.3,YR+3.2,D-.1)),conc); x+=12
    P.box(0,YT-9,0,X1,YT-1,D,iso,0); P.box(0,YT-1,0,X1,YT,D+.3,membrane,.1); P.done()
    P=Part('beams'); [beam(P,(x,YR-6.2,0),(x,YR-6.2,D-1),12,6.5,beamc,.9) for x in (138,398,690)]; P.done()
# ---------------------------------------------------------------- pump: base mounted, end suction. s=1: suction to the right, motor to the left
def pump(x,z,s,name):
    X=lambda a:x+s*a; bx=lambda P,a0,y0,z0,a1,y1,z1,m,bev=.3,seg=2: P.box(X(a0),y0,z+z0,X(a1),y1,z+z1,m,bev,seg); Y=31
    P=Part('pd'); bx(P,-74,0,-19,54,4,19,pad,.7,3); P.done()
    P=Part('ib'); bx(P,-69,6.5,-13,49,13,13,plate,.3); bx(P,-68,12.6,-12,48,13.4,12,conc,.1)
    for a in (-58,-9,40):
        for b in (-15.5,15.5): bx(P,a-3,4,b-2.6,a+3,4.8,b+2.6,plate,.1); P.cyl(X(a),z+b,4.8,9.6,1.7,yellow,axis='y',seg=20); bx(P,a-2.6,9.6,b-2.4,a+2.6,10.6,b+2.4,plate,.1); P.cyl(X(a),z+b,10.6,13,.5,inox,axis='y',seg=8)
    P.done()
    P=Part('vol'); lo=lambda a,b:sorted((X(a),X(b)))
    turned(P,[(4.5,X(8.2)),(4.5,X(4.8)),(9.6,X(3.4)),(11.6,X(1.8)),(11.6,X(-1.8)),(9.8,X(-3.2)),(5,X(-3.8)),(5,X(-9))],pumpc,'x',Y,z)
    turned(P,[(5.2,Y+4),(3.7,Y+11),(3.5,Y+13)],pumpc,'y',x,z); turned(P,[(3.4,X(-9)),(3.4,X(-12)),(6.4,X(-12.5)),(6.4,X(-14)),(4.6,X(-14.6)),(4.6,X(-21)),(5.4,X(-21.4)),(5.4,X(-23)),(1.1,X(-23.2)),(1.1,X(-29))],pumpc,'x',Y,z)
    bolts(P,10.4,10,*lo(-3.6,-2.6),.55,'x',Y,z); P.cyl(x,z,Y-15.5,Y-10,3,pumpc,axis='y',seg=20); bx(P,-5,13.4,-6,5,14.8,6,pumpc,.3); bx(P,-20,13.4,-4,-16,27,4,pumpc,.4); bx(P,-22,13.4,-6,-14,14.6,6,pumpc,.3)
    P.done(); flange((X(9.2),Y,z),(1,0,0),4.3); flange((x,Y+14,z),(0,1,0),3.4)
    G=Part('gd'); turned(G,[(5.2,X(-23.4)),(5.2,X(-33.6))],guard,'x',Y,z,40); disc(G,5.2,*lo(-23.4,-23.2),guard,'x',Y,z); disc(G,5.2,*lo(-33.6,-33.4),guard,'x',Y,z); bx(G,-33.6,13.4,-5.2,-23.4,Y,5.2,guard,.2)
    G.done()
    M=Part('mot'); mx0,mx1=lo(-62,-36); mr=8.4; turned(M,[(1.2,X(-33)),(1.2,X(-35.4)),(5,X(-35.6)),(mr-.6,X(-36.6)),(mr-.6,X(-61)),(mr-.2,X(-61.2)),(mr-.2,X(-65.4)),(mr-1.8,X(-66.6)),(.1,X(-66.8))],motorm,'x',Y,z)
    for i in range(36):
        a=rad(i*10); 
        if 60<i*10%360<300 and False: continue
        old=set(M.bm.verts); M.box(mx0+2,Y+mr-.8,z-.14,mx1-3,Y+mr+.7,z+.14,motorm,0); bmesh.ops.rotate(M.bm,cent=v(mx0,Y,z),matrix=Matrix.Rotation(a,3,'X'),verts=[q for q in M.bm.verts if q not in old])
    bx(M,-54,Y-mr-1.2,-7.4,-42,Y-5,7.4,motorm,.5); bx(M,-55,13.4,-8,-52,Y-mr+1,8,motorm,.3); bx(M,-44,13.4,-8,-41,Y-mr+1,8,motorm,.3); bx(M,-53,Y-3.5,mr-.4,-44,Y+4.5,mr+4.6,motorm,.5); M.done()
    fc=Part('fcov'); turned(fc,[(5.4,X(-66.72)),(5.2,X(-66.9)),(2,X(-66.9))],black,'x',Y,z); fc.done()
    SPOT[name]=(X(-28.5),Y,z); return Y
def suction_diffuser(x,y,z,s):
    """Angle body with strainer: water comes from above and leaves to the pump. It stands on the base of the pump and moves with it. x = middle of the vertical flange, s = side of the open end cover"""
    P=Part('sd'); lo=sorted((x-s*11,x+s*8)); turned(P,[(4.4,x-s*11),(6.6,x-s*7),(6.6,x+s*8),(7.8,x+s*8.2),(7.8,x+s*9.6),(6.6,x+s*9.8),(.1,x+s*10)],iron,'x',y,z); P.cyl(x,z,y+4,y+10,4.6,iron,axis='y',seg=36); bolts(P,7.1,8,*sorted((x+s*9.6,x+s*10.4)),.55,'x',y,z); P.cyl(x-s*1,z,y-10,y-5,1.3,iron,axis='y',seg=14); P.done()
    flange((x,y+10.8,z),(0,1,0),4.31); strutleg(x-s*1,z,y-9.8,13.4)
def suction_top(x,y,z):
    """Above the suction diffuser: rubber joint, then the shutoff valve"""
    flexj((x,y+16.9,z),(0,1,0),R8,9); butterfly((x,y+23.9,z),(0,1,0),R8,(0,0,1),True); flange((x,y+26.4,z),(0,1,0),R8)
def feed(x,z,y,*way):
    """Conduit to a motor: it comes up through the floor, the last piece is flexible so that the pump can move on its springs"""
    emt([(x,.2,z),(x,y,z)],1.2); w=mat('lqt','#5f686e',.55); whip([(x,y,z),(x,y+4,z),*way],1.1,w); a,b=Vector(way[-2]),Vector(way[-1]); d=(b-a).normalized()
    for p,q in (((x,y+.1,z),(0,1,0)),(b,-d)): P=Part('lqc'); P.cyl(0,0,0,2.2,1.5,galvp,axis='x',seg=18); hexa(P,.5,1.5,1.85,galvp); place(P,p,q)
# ---------------------------------------------------------------- the chiller
EX0,EX1=198,362; EY,EZ,ER=28,Z,15.6; KY,KZ,KR=57,ZC,12.75; VY,VZ=69,104
def chiller():
    P=Part('cpad'); P.box(178,0,46,382,4,140,pad,.8,3); P.done(); F=Part('feet')
    for x in (EX0,EX1):
        F.profile([(4.8,54),(4.8,132),(46,132),(74,88),(74,54)],x-.7,x+.7,plate,.12)
        for zz in (58,96,128): F.box(x-5,4.1,zz-4,x+5,4.9,zz+4,rubb,.1); F.box(x-4.6,4.9,zz-3.6,x+4.6,5.8,zz+3.6,plate,.1)
    F.done()
    # evaporator in dark foam, open in front when the plant is opened
    P=Part('evap'); win=None if CLOSED else (226,346,40,126)
    shell(P,ER,ER+1.1,EX0+.8,EX1-.8,foam,'x',EY,EZ,win,cut=foam,seg=96); shell(P,ER-.5,ER,EX0+.7,EX1-.7,steelp,'x',EY,EZ,win and (win[0]+.8,win[1]-.8,win[2]+3,win[3]-3),inside=inner,cut=cutsteel,seg=96); P.done()
    W=Part('wbox')
    for s,x in ((-1,EX0),(1,EX1)):
        q=ER+2.9; turned(W,[(q-.5,x+s*.7),(q,x+s*1.1),(q,x+s*3.6),(q-1.6,x+s*4.2),(q-1.6,x+s*10.8),(q,x+s*11.3),(q,x+s*14.6),(q-.7,x+s*15.2),(.1,x+s*15.2)],foam,'x',EY,EZ,80,smooth=False)
        for (y,z,r,dp) in ((KY,KZ,KR,10),):
            turned(W,[(r+2,x+s*.7),(r+2,x+s*2.4),(r+.2,x+s*2.5),(r+.2,x+s*dp),(r+1.9,x+s*(dp+.1)),(r+1.9,x+s*(dp+1.9)),(r+1.5,x+s*(dp+2.1)),(.1,x+s*(dp+2.2))],shellc,'x',y,z,80,smooth=False)
            bolts(W,r+1.05,24,*sorted((x+s*(dp+1.9),x+s*(dp+2.9))),.62,'x',y,z); bolts(W,r+1.15,24,*sorted((x+s*2.4,x+s*3.2)),.55,'x',y,z)
    W.done()
    if not CLOSED:
        T=Part('tubes'); 
        for iy in range(20):
            y=EY-13+iy*1.12
            if y>EY+7.5: break
            half=math.sqrt(max(0,(ER-1.6)**2-(y-EY)**2))
            for k in range(3): z=EZ+half-.3-k*1.25-(iy%2)*.6; T.cyl(y,z,EX0+1,EX1-1,.43,copper,axis='x',seg=10)
        T.done(); B=Part('baf')
        for x in (252,292,332): B.cyl(EY,EZ,x-.3,x+.3,ER-.7,baffle,axis='x',seg=64)
        B.done()
    # condenser
    P=Part('cond'); win=None if CLOSED else (292,354,34,118)
    shell(P,KR-.5,KR,EX0+.7,EX1-.7,shellc,'x',KY,KZ,win,inside=inner,cut=cutsteel,seg=96); P.done()
    if not CLOSED:
        T=Part('ktubes')
        for iy in range(18):
            y=KY-9+iy*1.12
            if y>KY+9.5: break
            half=math.sqrt(max(0,(KR-1.5)**2-(y-KY)**2))
            for k in range(3): T.cyl(y,KZ+half-.3-k*1.25-(iy%2)*.6,EX0+1,EX1-1,.43,copper,axis='x',seg=10)
        T.done(); B=Part('kbaf'); [B.cyl(KY,KZ,x-.3,x+.3,KR-.7,baffle,axis='x',seg=64) for x in (322,)]; B.done()
    # suction elbow, compressor, motor
    tube([(219,EY+ER-1,VZ+2),(219,VY,VZ),(236,VY,VZ)],foam,7.2,14,'suc',9); C=Part('comp'); turned(C,[(9.6,EY+ER+.4),(9.6,EY+ER+2),(7.4,EY+ER+2.2)],foam,'y',219,VZ+2)
    turned(C,[(8.8,233),(8.8,235),(7.6,235.2),(9.4,239),(14.6,242),(16.6,244.5),(16.9,248),(16.4,251),(13.4,253.6),(12.2,254),(12.2,256),(13.4,256.2),(13.4,258.4),(11,258.8),(11,262),(12.6,262.2),(12.6,264),(11.4,264.2)],shellc,'x',VY,VZ,96)
    bolts(C,12.8,18,258.4,259.4,.6,'x',VY,VZ); bolts(C,8.2,10,232.2,233,.6,'x',VY,VZ); bolts(C,15.4,16,240.2,242.4,.55,'x',VY,VZ)
    turned(C,[(11.4,264.2),(11.4,290),(12.4,290.2),(12.4,291.8),(10.6,293.4),(7,294.4),(.1,294.6)],shellc,'x',VY,VZ,80); bolts(C,11.9,16,291.6,292.6,.5,'x',VY,VZ); [turned(C,[(11.4,x-.6),(11.9,x-.4),(11.9,x+.4),(11.4,x+.6)],shellc,'x',VY,VZ,80) for x in (270,277,284)]
    C.box(268,VY+9,VZ-8,288,VY+16,VZ+8,shellc,.6,3); [C.cyl(272+6*i,VZ,VY+16,VY+18.4,1.4,galvp,axis='y',seg=16) for i in range(3)]                       # terminal box of the motor
    for x in (246,286): C.box(x-2,EY+ER-1,VZ-9,x+2,VY-9,VZ-6,plate,.3); C.box(x-2,EY+ER-3,VZ+5,x+2,VY-8,VZ+8,plate,.3); C.box(x-2.2,VY-11.4,VZ-10,x+2.2,VY-9.6,VZ+9,plate,.3)
    C.done(); tube([(248,VY+9,VZ-13),(248,VY+9,KZ),(248,KY+KR-.5,KZ)],shellc,4.6,9,'dis',8); flange((248,VY+9,VZ-18),(0,0,1),4.4,shellc); P=Part('dn'); turned(P,[(6.4,KY+KR-.6),(6.4,KY+KR+1.4),(4.8,KY+KR+1.6)],shellc,'y',248,KZ); P.done()
    # oil sump with its pump and lines, sight glasses, liquid line with the expansion valve
    O=Part('oil'); turned(O,[(.1,262),(4.2,262.4),(4.2,286),(.1,286.4)],shellc,'x',EY+ER+5.4,VZ+9); O.done(); tube([(266,EY+ER+9,VZ+9),(266,VY-6,VZ+10)],cop,.5,2); tube([(274,EY+ER+9,VZ+9),(274,54,VZ+15),(258,58,VZ+13)],cop,.5,2)
    V=Part('exv'); V.cyl(306,91,38,46,2,steelp,axis='y',seg=20); V.cyl(306,91,45,51,3,brs,axis='y',seg=24); V.cyl(306,91,51,52.4,3.6,brs,axis='y',seg=6,smooth=False); V.cyl(306,91,52.4,60,2.2,inox,axis='y',seg=24); V.box(303.4,60,88.4,308.6,64.5,93.6,black,.5,3); V.done(); tube([(306,48,89),(306,48,KZ+6),(306,44.6,KZ)],steelp,1.9,4); whip([(306,64,91),(300,72,92),(288,VY+6,VZ+13)],.5,cwire); SPOT['exv']=(306,54,91)
    for x,y,z,t in ((236,EY+ER*math.cos(rad(62))+.9,EZ+ER*math.sin(rad(62))+.9,(0,.47,.88)),(352,EY+ER*math.cos(rad(62))+.9,EZ+ER*math.sin(rad(62))+.9,(0,.47,.88))): G=Part('sg'); G.cyl(0,0,0,1.3,2.1,brs,axis='x',seg=24); G.cyl(0,0,1.3,1.5,1.5,glass,axis='x',seg=24); place(G,(x,y,z),t)
    # relief valves with their pipe to the outside
    for x,y,z in ((336,KY+KR,KZ),(344,EY+ER+1,EZ-3)): P=Part('rv'); P.cyl(x,z,y,y+3,1.1,brs,axis='y',seg=16); P.cyl(x,z,y+3,y+7,1.5,brs,axis='y',seg=6,smooth=False); P.done()
    tube([(336,KY+KR+7,KZ),(336,86,KZ),(336,86,40)],steelp,.95,3); tube([(344,EY+ER+8,EZ-3),(344,86,EZ-3),(344,86,40),(336,86,40),(336,YT+60,40),(345,YT+60,40),(345,YT+51,40)],steelp,.95,3.4); boot(336,40,.95); P=Part('rvo'); P.cyl(345,40,YT+50.9,YT+51,.75,dark,axis='y',seg=16); P.done()
    # its panel with a touch screen, on the evaporator
    p=Part('cpan'); px0,py0,pz=200,34,EZ+ER+3; p.box(px0,py0,pz,px0+27,py0+37,pz+9,lgray,.6,3); p.box(px0+.8,py0+.8,pz+8.8,px0+26.2,py0+36.2,pz+9.6,white,.4,2); p.box(px0+4,py0+17,pz+9.4,px0+23,py0+31,pz+10.6,black,.5,3); [p.box(px0+a-1.4,py0+b,EZ+ER-3,px0+a+1.4,py0+b+3,pz+.2,plate,.2) for a in (5,22) for b in (4,)]; p.cyl(px0+24.4,py0+9,pz+9.4,pz+10.4,1,black,axis='z',seg=20); p.cyl(px0+5,py0+6,pz+9.4,pz+11,1.7,red,axis='z',seg=28); p.box(px0+2.4,py0+3.6,pz+9.3,px0+7.6,py0+8.6,pz+9.8,yellow,.3); p.done(); SPOT['panel']=(px0+4.6,py0+17.6,pz+10.7); decal('chp',px0+9.4,py0+4.2,pz+9.75,12.4)
    decal('ch1',300,EY+ER+1.3 if 0 else 6.5,EZ+ER+20,24) if 0 else None
    Q=Part('cplate'); Q.box(EX1-32,6.4,130.6,EX1-6,15.4,131.6,black,.2) if 0 else None; Q.done() if Q.mats else None
    for a in ((px0+13,py0+37,pz+4),): whip([a,(a[0],a[1]+9,a[2]),(a[0]+16,a[1]+13,a[2]-14),(270,VY+18,VZ)],.8)
    emt([(278,VY+20,VZ),(278,YS-14,VZ),(278,YS-14,6),(278,YR,6)],1.5,8,(),70)
# ---------------------------------------------------------------- chilled water: overhead supply, return, pump, bypass
def chilled():
    p=pump(584,Z,1,'cplch'); Y=31
    # return main, drop, strainer, pump, check valve, up and over to the evaporator
    pipe([(X1,YM,Z),(620,YM,Z),(620,Y+27,Z)],R8,1.5,wins=((0,8,44),(0,X1-662,X1-638),(1,16,40)),seams=44) if 0 else (pipe([(X1,YM,Z),(SEP+11,YM,Z)],R8,1.5,wins=((0,8,X1-SEP-14),),seams=44),pipe([(SEP-11,YM,Z),(620,YM,Z),(620,Y+33.4,Z)],R8,1.5,wins=((0,SEP-11-662,SEP-11-636),(1,16,40)),seams=44)); separator(); suction_diffuser(620,Y,Z,1); suction_top(620,Y,Z); reducer((620,Y+27.4,Z),(0,1,0),R8,R8,6.4,steelp)
    P=Part('sp'); P.cyl(Y,Z,593,609,4.31,steelp,axis='x',seg=40); P.done()
    y=Y+15; reducer((584,y,Z),(0,1,0),3.4,R8,6,steelp); flexj((584,y+11.4,Z),(0,1,0),R8,9); check((584,y+21.6,Z),(0,1,0),R8); butterfly((584,y+29,Z),(0,1,0),R8,(0,0,1),True); flange((584,y+31.6,Z),(0,1,0),R8)
    pipe([(584,y+32.6,Z),(584,YM,Z),(408,YM,Z),(408,20,Z),(388,20,Z)],R8,1.5,wins=((1,16,64),(1,104,160),(2,14,46)),seams=44); butterfly((408,42,Z),(0,1,0),R8,(0,0,1),True) if 0 else None; groove((386,20,Z),(1,0,0),R8); P=Part('nz'); P.cyl(20,Z,374,388,R8,steelp,axis='x',seg=36); P.cyl(20,Z,376,384.2,R8+1.2,foam,axis='x',seg=36); P.done()
    # leaves at the other end: up, along the ceiling to the building
    P=Part('nz2'); P.cyl(36,Z,176,186,R8,steelp,axis='x',seg=36); P.cyl(36,Z,179.8,184,R8+1.2,foam,axis='x',seg=36); P.done(); groove((178,36,Z),(1,0,0),R8)
    pipe([(176,36,Z),(160,36,Z),(160,52.4,Z)],R8,1.5,seams=0); shutoff(160,56,Z,R8); pipe([(160,59.6,Z),(160,YS,Z),(322,YS,Z)],R8,1.5,wins=((0,16.4,68.4),(1,18,140)),seams=44); meter(334,YS,Z); pipe([(346,YS,Z),(X1,YS,Z)],R8,1.5,wins=((0,16,174),(0,220,296),(0,336,420)),seams=44)
    # bypass between the two mains
    x=668; by0,by1=YM+R8+1.5,YS-R8-1.5
    pipe([(x,by0-1,Z),(x,by0+3.4,Z)],R6,1.5,seams=0); pipe([(x,by1+1,Z),(x,by1-3.4,Z)],R6,1.5,seams=0); m=(by0+by1)/2; flange((x,m-3.4,Z),(0,1,0),R6); flange((x,m+3.4,Z),(0,1,0),R6); butterfly((x,m,Z),(0,1,0),R6,(0,0,1)); actuator((x,m,Z+R6*2.6),'dialbyp'); P=Part('sp'); [P.cyl(x,Z,a,b,R6,steelp,axis='y',seg=36) for a,b in ((by0+1,m-3),(m+3,by1-1))]; P.done()
    for yy in (by0-.6,by1+.6): P=Part('tee'); P.cyl(x,Z,yy-1,yy+1,R6+2.4,pvc,axis='y',seg=40); P.done()
    # instruments: temperature sensor, thermometer, gauge
    well((160+R8+1.4,104,Z),(1,0,.15),'sensor'); well((160,118,Z+R8+1.2),(0,.5,.87) if 0 else (.35,.25,.9),'sensor') if 0 else None; SPOT['supply']=(160+R8+6,104,Z+1); well((620+R8+1.4,84,Z),(1,0,.15),'sensor'); well((584+R8,y+5,Z),(1,0,.3),'gauge') if 0 else None
    thermo((160,72,Z+R8+1.4),(math.sin(rad(YAW)),0,math.cos(rad(YAW))),9,'thermo',1,(0,.72,.7)); thermo((408,64,Z+R8+1.4),(math.sin(rad(YAW)),0,math.cos(rad(YAW))),9,'thermo',1,(0,.72,.7))
    gauge((595,Y+4.4,Z+0),(math.sin(rad(YAW)),0,math.cos(rad(YAW))),2.6,'pgauge',9); tube([(595,Y+9,Z),(588,Y+17,Z+5)],cop,.35,1)
    for x in (196,262,420,486,560,720): clevis((x,YS,Z),R8+1.5,YR,(1,0,0))
    for x in (436,510): clevis((x,YM,Z-0),R8+1.5,YR,(1,0,0)) if 0 else trapeze(x,YM-R8-1.5,Z,YR)
    trapeze(694,YM-R8-1.5,Z,YR); trapeze(758,YM-R8-1.5,Z,YR)
def shutoff(x,y,z,r):
    """Butterfly valve with a handwheel between two flanges, in an upright pipe"""
    k=r*.42+.75; butterfly((x,y,z),(0,1,0),r,(0,0,1),True); [flange((x,y+s*k,z),(0,1,0),r) for s in (-1,1)]
def separator():
    """Air separator: the return water turns in a short vessel, air rises to the vent on top"""
    x=SEP; P=Part('sep'); turned(P,[(.1,YM-19),(4.6,YM-18.4),(8.6,YM-15),(9.6,YM-11),(9.6,YM+11),(8.6,YM+15),(4.6,YM+18.4),(.1,YM+19)],lgrayp,'y',x,Z); P.cyl(YM,Z,x-12,x+12,R8,lgrayp,axis='x',seg=40); P.cyl(x,Z,YM+18,YM+21,.9,brs,axis='y',seg=16); P.cyl(x,Z,YM+21,YM+25.6,1.9,brs,axis='y',seg=24); P.cyl(x,Z,YM+25.6,YM+26.6,.8,brs,axis='y',seg=12); P.done(); [flange((x+s*12.4,YM,Z),(1,0,0),R8) for s in (-1,1)]
    ball_valve((x,YM-23,Z),(0,1,0),.9,(0,0,1)); P=Part('sepd'); P.cyl(x,Z,YM-28,YM-18.4,.6,brs,axis='y',seg=12); P.done(); face_at('as1',(x,YM,Z+9.75),(0,0,1),9)
def meter(x,y,z):
    """Magnetic flow meter: flanged body, transmitter with a display to the viewer"""
    flange((x-9.4,y,z),(1,0,0),R8); flange((x+9.4,y,z),(1,0,0),R8); P=Part('fm'); P.cyl(y,z,x-8,x+8,R8*1.05,shellc,axis='x',seg=44); turned(P,[(R8*1.05,x-5),(R8*1.62,x-4.4),(R8*1.62,x+4.4),(R8*1.05,x+5)],mat('fmc','#2f5f86',.4),'x',y,z)
    P.cyl(x,y-1 if 0 else z,y-13,y-6,1.5,mat('fmc','#2f5f86',.4),axis='y',seg=20); P.done(); T=Part('fmt'); c=y-17; T.cyl(x,c,z-5,z+5.4,5.6,mat('fmc','#2f5f86',.4),axis='z',seg=40); T.cyl(x,c,z+5.4,z+6.6,5.9,mat('fmc','#2f5f86',.4),axis='z',seg=40); T.cyl(x,c,z+6.5,z+6.8,4.7,black,axis='z',seg=40); T.done(); SPOT['fm']=(x,c,z+6.9)
# ---------------------------------------------------------------- condenser water: green steel pipe
def condenser():
    Y=pump(66,ZC,-1,'cplcw'); x=26
    pipe([(44,212,ZC),(x,212,ZC),(x,Y+32.4,ZC)],R10,0,wins=((1,92,146),)); flashing(x,ZC,R10); suction_diffuser(x+4,Y,ZC,-1) if 0 else suction_diffuser(x,Y,ZC,-1); suction_top(x,Y,ZC)
    y=Y+15; P=Part('sp2'); P.cyl(Y,ZC,36,57,4.31,green,axis='x',seg=40); P.done(); reducer((x,Y+32.4,ZC),(0,-1,0),R10,R8,5,green)
    reducer((66,y,ZC),(0,1,0),3.4,R8,6,green); flexj((66,y+11.4,ZC),(0,1,0),R8,9); check((66,y+21.6,ZC),(0,1,0),R8); butterfly((66,y+29,ZC),(0,1,0),R8,(0,0,1),True); flange((66,y+31.6,ZC),(0,1,0),R8); reducer((66,y+32.4,ZC),(0,1,0),R8,R10,5,green)
    pipe([(66,y+37,ZC),(66,108,ZC),(140,108,ZC),(140,KY-8.2,ZC),(170,KY-8.2,ZC)],R10,0,wins=((1,16,58),(2,16,42)),bend=11)
    strutframe(158,KY-8.2,ZC,R10); reducer((170,KY-8.2,ZC),(1,0,0),R10,R8,5,green); pipe([(175,KY-8.2,ZC),(189,KY-8.2,ZC)],R8,0); groove((181,KY-8.2,ZC),(1,0,0),R8)
    pipe([(189,KY+8.2,ZC),(175,KY+8.2,ZC)],R8,0); groove((183,KY+8.2,ZC),(1,0,0),R8) ; reducer((175,KY+8.2,ZC),(-1,0,0),R8,R10,3,green)
    pipe([(172,KY+8.2,ZC),(162,KY+8.2,ZC),(162,77.9,ZC)],R10,0,bend=10.6); shutoff(162,82,ZC,R10); pipe([(162,86.1,ZC),(162,128,ZC),(278,128,ZC),(278,336,ZC),(262,336,ZC)],R10,0,wins=((0,2.6,25.6),(1,16,60),(2,66,190)),bend=10.6); flashing(278,ZC,R10); flange((263.6,336,ZC),(1,0,0),R10)
    for xx in (106,216): clevis((xx,108 if xx==106 else 128,ZC),R10,YR,(1,0,0))
    gauge((55,Y+4.4,ZC),(math.sin(rad(YAW)),0,math.cos(rad(YAW))),2.6,'pgauge',9); tube([(55,Y+9,ZC),(62,Y+17,ZC+5)],cop,.35,1); thermo((140,80,ZC+R10-.4),(math.sin(rad(YAW)),0,math.cos(rad(YAW))),9,'thermo',1,(0,.72,.7)); sensor_well((278+R10-.3,214,ZC),(1,0,.2),.62); sensor_well((x-R10+.3,96,ZC),(-1,0,.2),.62)
# ---------------------------------------------------------------- cooling tower: galvanized, counterflow, fan on top
TX0,TX1,TZ0,TZ1,TB=46,262,20,162,202; TX,TZ=(TX0+TX1)/2,(TZ0+TZ1)/2; BAS,LOU,CAS=TB+22,TB+74,TB+148; FR=62
def tower():
    P=Part('dun'); [beam(P,(TX0-6,TB-7,z),(TX1+6,TB-7,z),13.4,8,galvp,.8) for z in (TZ0+14,TZ1-14)]; [P.box(x-6,YT,z-7,x+6,TB-13.6,z+7,conc,.4) for x in (TX0+8,TX,TX1-8) for z in (TZ0+14,TZ1-14)]; P.done()
    # basin
    P=Part('basin'); t=.5; P.box(TX0,TB,TZ0,TX1,TB+.8,TZ1,galv2,0); P.box(TX0,TB,TZ0,TX0+t,BAS,TZ1,galv,0); P.box(TX1-t,TB,TZ0,TX1,BAS,TZ1,galv,0); P.box(TX0,TB,TZ0,TX1,BAS,TZ0+t,galv,0)
    P.box(TX0,TB,TZ1-t,TX1,BAS if CLOSED else TB+13,TZ1,galv,0); P.box(TX0-.8,TB-.2,TZ0-.8,TX1+.8,TB+1.4,TZ1+.8,galv,.2)
    if CLOSED: P.box(TX0-1.2,BAS-1.6,TZ0-1.2,TX1+1.2,BAS,TZ1+1.2,galv,.2)
    [P.box(x-1,TB+1,TZ1-.2,x+1,(BAS if CLOSED else TB+13)-.4,TZ1+1.2,galv,.15) for x in (TX0+1,TX0+72,TX1-72,TX1-1)]; [P.box(TX1-.2,TB+1,z-1,TX1+1.2,BAS-.4,z+1,galv,.15) for z in (TZ0+1,TZ,TZ1-1)]
    P.done(); P=Part('strn'); P.box(TX0+3,TB+1,ZC-12,TX0+20,TB+16,ZC+12,galv2,.2); P.done(); flange((TX0-1,212,ZC),(1,0,0),R10)
    # frame
    P=Part('frame'); [P.box(x-1.6,BAS-1,z-1.6,x+1.6,CAS,z+1.6,galv,.2) for x in (TX0+1.6,TX1-1.6) for z in (TZ0+1.6,TZ1-1.6)]; [P.box(x-1.2,BAS-1,TZ1-3,x+1.2,LOU if not CLOSED else CAS,TZ1,galv,.2) for x in (TX0+72,TX1-72)]
    for y in ((BAS,) if CLOSED else ()): P.box(TX0,y-1,TZ1-2,TX1,y+1,TZ1+.4,galv,.2)
    P.box(TX0,LOU-1.6,TZ1-3,TX1,LOU+1.6,TZ1+.6,galv,.2); P.box(TX1-3,LOU-1.6,TZ0,TX1+.6,LOU+1.6,TZ1,galv,.2); P.box(TX0,CAS-3,TZ1-3,TX1,CAS,TZ1+.6,galv,.2); P.box(TX1-3,CAS-3,TZ0,TX1+.6,CAS,TZ1,galv,.2); P.done()
    # inlet louvers: dark, set back
    P=Part('louv'); n=9
    for i in range(n):
        y=BAS+3+(LOU-BAS-6)*(i+.5)/n
        if CLOSED: rbox(P,TX,y,TZ1-3.4,TX1-TX0-4,.5,7,louv,38,'x',0)
        rbox(P,TX1-3.4,y,TZ,7,.5,TZ1-TZ0-4,louv,-38,'z',0); rbox(P,TX0+3.4,y,TZ,7,.5,TZ1-TZ0-4,louv,38,'z',0); rbox(P,TX,y,TZ0+3.4,TX1-TX0-4,.5,7,louv,-38,'x',0)
    P.done()
    # casing
    P=Part('case'); P.box(TX0,LOU,TZ0,TX0+.6,CAS,TZ1,galv,0); P.box(TX1-.6,LOU,TZ0,TX1,CAS,TZ1,galv,0); P.box(TX0,LOU,TZ0,TX1,CAS,TZ0+.6,galv,0)
    if CLOSED: P.box(TX0,LOU,TZ1-.6,TX1,CAS,TZ1,galv,0)
    for y in (LOU+22,LOU+45):
        if CLOSED: P.box(TX0,y-.8,TZ1-.1,TX1,y+.8,TZ1+1.1,galv,.3)
        P.box(TX1-.1,y-.8,TZ0,TX1+1.1,y+.8,TZ1,galv,.3)
    P.box(TX1-.1,LOU,TZ-1.2,TX1+1.3,CAS,TZ+1.2,galv,.2)
    slab_hole(P,CAS,TX0,TX1,TZ0,TZ1,TX,TZ,FR-2,galv); slab_hole(P,CAS+.9,TX0-.6,TX1+.6,TZ0-.6,TZ1+.6,TX,TZ,FR-2,galv); P.box(TX0-.6,CAS-.1,TZ1,TX1+.6,CAS+.95,TZ1+.7,galv,.1); P.box(TX1,CAS-.1,TZ0,TX1+.7,CAS+.95,TZ1+.7,galv,.1); P.done()
    if CLOSED:
        D_=Part('door'); D_.box(TX1-58,LOU+6,TZ1-.2,TX1-30,LOU+44,TZ1+1.6,galv2,.6); [D_.box(TX1-31.6,LOU+q,TZ1+1.4,TX1-28,LOU+q+3,TZ1+2.8,black,.3) for q in (13,34)]; D_.done()
    face_at('ct1',(TX0+46,LOU+56,TZ1+1.9) if CLOSED else (TX0+30,TB+6.6,TZ1+1.4),(0,0,1),40 if CLOSED else 26)
    # fan ring with its guard
    w=None if CLOSED else (CAS+4,CAS+25.4,22,158); F=Part('ring'); prof=[(FR+4,CAS+.6),(FR+1.4,CAS+3),(FR,CAS+8),(FR,CAS+21),(FR+3,CAS+26)]
    a0,a1=(0,360) if CLOSED else (160,380); turned(F,prof,galv,'y',TX,TZ,96,a0,a1); turned(F,[(r-.6,y) for r,y in prof],galv2,'y',TX,TZ,96,a0,a1)
    if not CLOSED:
        for a in (160,20): flat(F,[_p('y',r,y,a) for r,y in prof]+[_p('y',r-.9,y,a) for r,y in prof[::-1]],cutsteel)
        turned(F,[(FR+4,CAS+.6),(FR+1.6,CAS+2.6)],galv,'y',TX,TZ,96,20,160)
    F.done()
    if CLOSED or True:
        G=Part('gring'); g0,g1=(0,360) if CLOSED else (160,380)
        for r in range(8,64,5): ring=[_p('y',r,CAS+27.2,a) for a in range(int(g0),int(g1)+1,6)]; tube_path(ring,.22)
        for a in range(0,360,20):
            if CLOSED or not 20<a<160: tube_path([_p('y',4,CAS+27.6,a),_p('y',FR+2.6,CAS+26.6,a)],.3)
    fan(float(args.get('fan',0)))
    # motor outside with its hood, belt inside
    M=Part('tmot'); M.box(TX1+.4,CAS-26,TZ+18,TX1+16,CAS-6,TZ+40,galv,1.2,3); M.box(TX1+.2,CAS-30,TZ+20,TX1+13,CAS-26,TZ+38,galv2,.3); M.done()
    # ladder with cage at the right end, handrail on top
    L=Part('lad'); lx=TX1+5; za,zb=TZ1-26,TZ1-8
    for z in (za,zb): L.box(lx-.4,YT,z-1.2,lx+.4,CAS+42,z+1.2,alu,.1)
    for i in range(int((CAS-YT)/12)): L.cyl(lx,YT+10+12*i,za,zb,.5,alu,axis='z',seg=10)
    [L.box(TX1,y,z-.8,lx,y+1.6,z+.8,alu,.1) for y in (BAS-6,LOU,LOU+45,CAS-4) for z in (za,zb)]; L.done()
    for y in [TB+84+18*i for i in range(6)]: tube_path([(lx+14*math.sin(rad(a)),y,(za+zb)/2+13*-math.cos(rad(a))) for a in range(0,181,12)],.6,alu)
    for a in (45,90,135): x,z=lx+14*math.sin(rad(a)),(za+zb)/2-13*math.cos(rad(a)); tube_path([(x,TB+84,z),(x,TB+84+90,z)],.5,alu)
    for h in (21,42):
        tube_path([(TX1-1,CAS+h,TZ1-30),(TX1-1,CAS+h,TZ0+2),(TX0+2,CAS+h,TZ0+2),(TX0+2,CAS+h,TZ1-2),(TX1-1,CAS+h,TZ1-2),(TX1-1,CAS+h,TZ1-6)],.75,alu)
    for x,z in [(x,TZ0+2) for x in (TX0+2,TX0+74,TX1-74,TX1-1)]+[(x,TZ1-2) for x in (TX0+2,TX0+74,TX1-74,TX1-1)]+[(TX1-1,TZ),(TX0+2,TZ),(TX1-1,TZ1-30)]: tube_path([(x,CAS,z),(x,CAS+42,z)],.75,alu)
    # make-up water with its valve and the drain
    tube([(TX0-8,YT,TZ1-24),(TX0-8,BAS-5,TZ1-24),(TX0+1,BAS-5,TZ1-24)],cop,1.1,4); ball_valve((TX0-8,YT+22,TZ1-24),(0,1,0),1.1,(0,0,1)); flashing(TX0-8,TZ1-24,1.1)
    if not CLOSED: wet_parts()
def _p(axis,r,t,a): x,z=TX,TZ; return (x+r*math.cos(rad(a)),t,z+r*math.sin(rad(a)))
def fan(turn_):
    P=Part('hub'); y=CAS+14; turned(P,[(.1,y+7),(5,y+6.6),(9,y+3),(9,y-5),(7,y-6)],galv2,'y',TX,TZ); P.cyl(TX,TZ,CAS-22,y-4,1.6,steel,axis='y',seg=16); P.done(); B=Part('blades'); n=6
    for k in range(n):
        a=rad(k*360/n+turn_); ca,sa=math.cos(a),math.sin(a); f=[]; rows=[]
        for i in range(9):
            t=i/8; r=8+(FR-3-8)*t; w=(15-4*t); pitch=rad(34-20*t); row=[]
            for s,c in ((-.5,0),(-.25,.9),(0,1.2),(.25,.9),(.5,0)): q=s*w; dy=-q*math.sin(pitch)+c*.9; q*=math.cos(pitch); row.append(B.bm.verts.new(v(TX+r*ca-q*sa,y+dy,TZ+r*sa+q*ca)))
            rows.append(row)
        f=[B.bm.faces.new((p[j],p[j+1],q[j+1],q[j])) for p,q in zip(rows,rows[1:]) for j in range(4)]; B._finish(f,bladec,True); bmesh.ops.recalc_face_normals(B.bm,faces=f)
    B.done()
def wet_parts():
    """Inside the tower: sheets of the fill, spray pipes with nozzles, drift eliminators"""
    y0,y1=LOU+3,LOU+43; F=Part('fill'); F.box(TX0+3,y0+.6,TZ0+4,TX1-3,y1-.6,TZ1-14,fillm,0); step=3.3; k=0; x=TX0+4
    while x<TX1-4:
        n=26; f=[]; A=[]; B=[]
        for i in range(n+1): y=y0+(y1-y0)*i/n; dx=(1.15 if (i+k)%2 else -1.15); A.append(F.bm.verts.new(v(x+dx-.42,y,TZ1-7))); B.append(F.bm.verts.new(v(x+dx+.42,y,TZ1-7)))
        C=[F.bm.verts.new(v(x+(1.15 if (i+k)%2 else -1.15)+.42,y0+(y1-y0)*i/n,TZ1-15)) for i in range(n+1)]
        for i in range(n): f.append(F.bm.faces.new((A[i],B[i],B[i+1],A[i+1]))); f.append(F.bm.faces.new((B[i],C[i],C[i+1],B[i+1])))
        F._finish(f,fill2 if k%2 else fillm); x+=step; k+=1
    F.done(); H=Part('spray'); ys=LOU+58; H.cyl(ys,TZ,TX0+4,TX1,4.2,pvcp,axis='x',seg=36); noz=[]
    for i in range(7):
        x=TX0+20+i*(TX1-TX0-40)/6; H.cyl(x,ys,TZ0+8,TZ1-6,1.7,pvcp,axis='z',seg=20); H.cyl(x,ys,TZ1-6,TZ1-5,2,pvcp,axis='z',seg=20); noz.append(round(x,1))
        for z in range(TZ0+20,TZ1-8,26): H.cyl(x,z,ys-3.4,ys-1.4,1,mat('noz','#c8641e',.5),axis='y',seg=14); H.cyl(x,z,ys-4.6,ys-3.4,1.9,mat('noz','#c8641e',.5),axis='y',seg=14,r2=.8)
    H.done(); SPOT['noz']=noz; E=Part('elim'); x=TX0+4
    while x<TX1-3:
        f=[]; ye=LOU+64
        for (ya,xa),(yb,xb) in zip(((0,0),(2.4,1.8),(4.8,0)),((2.4,1.8),(4.8,0))) if 0 else (((0,0),(2.6,1.9)),((2.6,1.9),(5.2,0))): flat(E,((x+xa,ye+ya,TZ1-5),(x+xb,ye+yb,TZ1-5),(x+xb,ye+yb,TZ0+4),(x+xa,ye+ya,TZ0+4)),fill2)
        flat(E,((x-.3,ye,TZ1-4.9),(x+.3,ye,TZ1-4.9),(x+2.2,ye+2.6,TZ1-4.9),(x+.3,ye+5.2,TZ1-4.9),(x-.3,ye+5.2,TZ1-4.9),(x+1.6,ye+2.6,TZ1-4.9)),fill2); x+=2.7
    E.done()
# ---------------------------------------------------------------- air handler on the roof, one of several
HX0,HX1,HY0,HY1,HZ0,HZ1=446,662,200,288,10,84
def ahu():
    P=Part('curb'); P.box(HX0+3,YT,HZ0+3,HX1-3,HY0,HZ1-3,galv2,.3); P.box(HX0-1,HY0-1.4,HZ0-1,HX1+1,HY0+3,HZ1+1,mat('rail','#7b858b',.45,.5),.3); P.done()
    P=Part('cab'); t=2; P.box(HX0,HY0+3,HZ0,HX1,HY0+5,HZ1,cabinet,0); P.box(HX0,HY0+3,HZ0,HX1,HY1,HZ0+t,cabinet,0); P.box(HX1-t,HY0+3,HZ0,HX1,HY1,HZ1,cabinet,0); P.box(HX0-2,HY1-t,HZ0-2,HX1+2,HY1+.8,HZ1+2,cabinet,.4)
    if CLOSED: P.box(HX0,HY0+3,HZ1-t,HX1,HY1,HZ1,cabinet,0)
    else: P.box(HX0+.3,HY0+5,HZ0+t,HX1-t,HY1-t,HZ0+t+.3,cabin,0); P.box(HX0,HY0+5,HZ0,HX1-t,HY0+5.3,HZ1,cabin,0); [P.box(x-1,HY0+3,HZ1-2.4,x+1,HY1-1,HZ1,cabinet,.2) for x in (HX0+1,508,572,HX1-1)]; P.box(HX0,HY0+3,HZ1-2.2,HX1,HY0+7,HZ1+.2,cabinet,.2)
    P.done()
    if CLOSED:
        P=Part('doors')
        for a,b in ((HX0+5,503),(577,HX1-6)):
            P.box(a,HY0+9,HZ1-.2,b,HY1-6,HZ1+1.4,cabinet,.5,3); P.box((a+b)/2-6,HY0+52,HZ1+1.2,(a+b)/2+6,HY0+68,HZ1+1.8,black,.5); P.box((a+b)/2-5,HY0+53,HZ1+1.6,(a+b)/2+5,HY0+67,HZ1+2,glass,.3); [P.box(b-5,HY0+q,HZ1+1.2,b-2.6,HY0+q+6,HZ1+3.4,black,.4) for q in (22,62)]; [P.box(a-.8,HY0+q,HZ1+1,a+.8,HY0+q+5,HZ1+2.2,black,.2) for q in (18,64)]
        P.box(509,HY0+6,HZ1-.1,571,HY1-3,HZ1+.6,cabinet,.2); P.done()
    # return duct at the inlet end: it comes over the roof from the building behind and stands on strut. No outside air is taken in here, the tower is too close
    dx0,dx1,dy0,dy1,dz1=402,440,212,274,72; P=Part('rduct'); P.box(dx0,dy0,-8,dx1,dy1,dz1,cabinet,.6); [P.box(dx0-1,dy0-1,z-1,dx1+1,dy1+1,z+1,galv,.3) for z in (18,)]; P.box(dx1-1.2,dy0-1,16,dx1+.4,dy1+1,dz1+1,galv,.2); P.box(dx1+.4,dy0+.6,17,HX0-.6,dy1-.6,dz1-.6,rubb,.3); P.box(HX0-.8,dy0-1,15,HX0+.2,dy1+1,dz1+1,galv,.2); P.done()
    P=Part('rwall'); [P.box(HX0,ya,HZ0,HX0+1,yb,HZ1,cabinet,0) for ya,yb in ((HY0+3,dy0),(dy1,HY1-1))]; [P.box(HX0,dy0,za,HX0+1,dy1,zb,cabinet,0) for za,zb in ((HZ0,17),(dz1-1,HZ1))]; P.box(HX0-.6,dy0,17,HX0-.3,dy1,dz1-1,dark,0); P.done()
    for z in (8,58): channel((dx0-3,dy0-STRUT/2-.1,z),(dx1+1,dy0-STRUT/2-.1,z),(0,0,1)); [(channel((x,YT+.5,z),(x,dy0-STRUT-.1,z),(0,0,1)),roofpad(x,z)) for x in (dx0+1,dx1-3)]
    # supply duct to the building
    P=Part('hduct'); P.box(HX1-1,HY0+14,HZ0+12,X1+20,HY1-22,HZ1-14,cabinet,.6); [P.box(x-1,HY0+13,HZ0+11,x+1,HY1-21,HZ1-13,galv,.3) for x in (HX1+2,HX1+48,X1+4)]; [P.box(HX1+44,YT,z-1,HX1+46,HY0+14,z+1,galv,.1) for z in (HZ0+16,HZ1-18)]; P.done()
    P=Part('oad'); [rbox(P,HX0+4,HY0+14+i*9.4,47,1,9.6,68,galv,38 if i%2 else -38,'z',0) for i in range(8)]; [P.box(HX0+1,HY0+6,z,HX0+7,HY1-3,z+2,galv2,.1) for z in (HZ0+2,HZ1-5)]; [P.box(HX0+1,y,HZ0+2,HX0+7,y+2,HZ1-3,galv2,.1) for y in (HY0+6,HY1-5)]; P.done()
    if not CLOSED:
        # filters, coil with pan, fan wheel with its motor
        P=Part('filt'); 
        for r in range(3):
            for c in range(3): y=HY0+7+r*25.6; z=HZ0+4+c*23; P.box(478,y,z,482,y+25,z+22.4,mat('ffr','#cdbf9f',.9),.2); [P.box(477.4+(.0 if j%2 else .7),y+1.4,z+1+j*1.05,482.2,y+23.6,z+1.5+j*1.05,media,0) for j in range(20)]
        P.done(); C=Part('coil'); C.box(520,HY0+10,HZ0+4,548,HY1-5,HZ1-7,finc,0)
        for i in range(48): x=520.4+i*.58; C.box(x,HY0+10,HZ1-7.2,x+.16,HY1-5,HZ1-6.2,alu,0)
        C.box(518.6,HY0+8,HZ0+3,519.8,HY1-4,HZ1-5,galv,.1); C.box(548.2,HY0+8,HZ0+3,549.4,HY1-4,HZ1-5,galv,.1); C.box(518.6,HY1-5.4,HZ0+3,549.4,HY1-4,HZ1-5,galv,.1); C.box(512,HY0+5.4,HZ0+3,566,HY0+8.4,HZ1-4,mat('ss','#c4c9cc',.2,1),.2)
        for i in range(15): y=HY0+13+i*4.7; [C.cyl(x,y,HZ1-6.4,HZ1-5.4,.7,copper,axis='z',seg=10) for x in (524,530,536,542)]; [tube_path([(x+3*math.cos(rad(a))+3,y,HZ1-6+2.6*math.sin(rad(a))) for a in range(0,181,20)],.55,copper) for x in (524,536)]
        C.done(); [tube_path([(x,HY0+12,HZ1-1.6),(x,HY1-8,HZ1-1.6)],1.9,cop) for x in (522.5,545.5)]
        W=Part('wall2'); W.box(574,HY0+5,HZ0+2,576,HY1-2,HZ1-3,cabin,0); W.done()
        plug(float(args.get('plug',0)))
        M=Part('hmot'); turned(M,[(1.3,602),(1.3,607),(6,607.4),(8.6,608.6),(8.6,632),(8.2,632.4),(8.2,636),(.1,637)],motorm,'x',HY0+45,47); M.box(612,HY0+20,38,630,HY0+37,56,mat('rail','#7b858b',.45,.5),.3); M.box(604,HY0+17,34,636,HY0+20,60,mat('rail','#7b858b',.45,.5),.3); M.box(604,HY0+5,34,608,HY0+17,60,galv2,.2); M.box(632,HY0+5,34,636,HY0+17,60,galv2,.2); M.box(614,HY0+50,53,626,HY0+58,58,motorm,.4); M.done()
    face_at('ahu1',(541,HY0+72,HZ1+1.2) if 0 else ((620,HY1-13,HZ1+1.9) if CLOSED else (614,HY0+4.9,HZ1+.6)),(0,0,1),26 if CLOSED else 14)
    # the branch to its coil. The water runs against the air: supply low on the leaving side, return high on the entering side. All pipes stay in front of the fixed panel, the doors stay free
    xs,xr,xd,y,zr,yv=545.5,522.5,574,214,100,240; end=HZ1+(.4 if CLOSED else -1); pipe([(xs,YS+6,Z),(xs,y,Z),(xs,y,end)],R4,1,wins=((0,38,50),),seams=30,bend=6.4); flashing(xs,Z,R4+1); P=Part('t4'); P.cyl(xs,Z,YS+5,YS+8,R4+2.4,pvc,axis='y',seg=36); P.done(); butterfly((xs,YT+16,Z),(0,1,0),R4,(0,0,1))
    pipe([(xr,272,end),(xr,272,zr),(xd,272,zr),(xd,yv+7.4,zr)],R4,1,wins=((1,11,37),),seams=30,bend=6.4); [flange((xd,yv+q,zr),(0,1,0),R4) for q in (-5.8,5.8)]; P=Part('cv'); turned(P,[(R4*1.1,yv-4.8),(R4*1.7,yv-2.2),(R4*1.7,yv+2.2),(R4*1.1,yv+4.8)],iron,'y',xd,zr); P.cyl(xd,yv,zr,zr+R4*1.6+.4,1.5,iron,axis='z',seg=20); P.done(); actuator((xd,yv,zr+R4*1.6),'dialcoil',.8,wire=False)
    pipe([(xd,yv-7.4,zr),(xd,130,zr),(644,130,zr),(644,YM,zr),(644,YM,Z-2)],R4,1,wins=((0,3.6,26.6),(1,16,54)),seams=30,bend=6.4); flashing(xd,zr,R4+1); butterfly((xd,YT+16,zr),(0,1,0),R4,(0,0,1)); clevis((585,130,zr),R4+1,YR,(1,0,0))
    # a post of strut holds the return pipe, the pressure sensor and the junction box. The sensor measures before the coil and behind the valve
    px,pz=558.7,94; channel((px,YT+.5,pz),(px,267.6,pz),(0,0,1)); roofpad(px,pz); channel((px,267.7,pz-2),(px,267.7,zr+4),(1,0,0)); P=Part('ubolt'); turned(P,[(R4+1.03,px-.4),(R4+1.4,px-.4),(R4+1.4,px+.4),(R4+1.03,px+.4)],galvp,'x',272,zr,32); P.done()
    P=Part('dps'); zz=pz+STRUT/2; P.box(px-6.2,230,zz,px+6.2,244,zz+5,lgray,.7,3); P.box(px-4.8,236.6,zz+4.8,px+4.8,241.6,zz+5.4,black,.2); [P.cyl(px+a,zz+2.4,227.6,230.2,.8,brs,axis='y',seg=12) for a in (-2.8,2.8)]; P.done(); SPOT['dp']=(px,239,zz+5.5)
    tube([(px-2.8,228,zz+2.4),(px-2.8,205.4,zz+2.4),(px-6,205.4,Z),(xs+R4+.6,205.4,Z)],cop,.35,2); tube([(px+2.8,228,zz+2.4),(px+2.8,222,zz+2.4),(px+7,222,zr),(xd-R4-.6,222,zr)],cop,.35,2)
    cx,cz=px+4.9,pz-1.6; emt([(cx,YT+.4,cz),(cx,252,cz)],.6); boot(cx,cz,.6); P=Part('hbox'); P.box(cx-2.2,252,cz-1.6,cx+2.2,257.4,cz+2.4,galvp,.3); P.box(cx-2.3,251.9,cz+2.3,cx+2.3,257.5,cz+2.7,galvp,.15); [P.cyl(cx,yy,cz+2.6,cz+3,.35,inox,axis='z',seg=10) for yy in (252.8,256.6)]; P.box(px+.6,253,pz-.8,cx-2,256.4,pz-.5,galvp,.05); P.done()
    whip([(cx-1,252,cz+.6),(cx-1,248,cz+1),(px+2.6,247,zz+2.4),(px+2.6,243.6,zz+2.4)],.42,cwire); whip([(cx+1.2,252,cz+.6),(cx+1.6,247,cz+4),(xd-5.4,240,zr+6),(xd-3.2,238.6,zr+6.6)],.42,cwire)
def plug(turn_):
    """Plug fan: inlet cone, wheel with twelve blades"""
    y,z=HY0+45,47; P=Part('cone'); turned(P,[(24,576),(20,577),(16.5,582),(16,586)],galv,'x',y,z,72); P.done(); W=Part('wheel'); R=22; turned(W,[(17,585),(19,586),(R,588.4)],bladec,'x',y,z,72); turned(W,[(.1,602.4),(R,602.4),(R,601.8),(.1,601.8)],bladec,'x',y,z,72,smooth=False)
    for k in range(12):
        a=rad(turn_+k*30); f=[]; rows=[]
        for i in range(6): t=i/5; r=13+(R-13)*t; q=a-.62*t; rows.append([W.bm.verts.new(v(x,y+r*math.cos(q),z+r*math.sin(q))) for x in (586.4+1.6*t,602)])
        f=[W.bm.faces.new((p[0],p[1],q[1],q[0])) for p,q in zip(rows,rows[1:])]; W._finish(f,bladec,True)
    W.done()
# ---------------------------------------------------------------- on the back wall: drives, plant controller, expansion tank
def starter(x,y):
    """Motor starter of the condenser pump, which runs at one speed"""
    P=Part('mst'); P.box(x,y,.4,x+13,y+23,7.6,lgray,.6,3); P.box(x+.6,y+.6,7.4,x+12.4,y+22.4,8.4,mat('vfdc','#d9dddf',.42),.5,3); P.box(x+12.8,y+13,2.6,x+13.9,y+18.4,5.4,black,.2); P.box(x+13.6,y+15.6,3,x+14.6,y+20.6,5,red,.3); [P.cyl(x+a,y+17.6,8.3,9.1,1.15,m,axis='z',seg=24) for a,m in ((3.2,mat('pgr','#2f8f55',.35)),(9.8,mat('prd','#b3241c',.35)))]; P.cyl(x+6.5,y+13.2,8.3,9,1.5,black,axis='z',seg=28); P.box(x+6.1,y+12.2,8.9,x+6.9,y+14.8,9.9,black,.15); P.done(); decal('mst',x+1.5,y+4,8.6,10); emt([(x+6.5,y+23,4.4),(x+6.5,YR,4.4)],1,None,(),50); emt([(x+6.5,y,4.4),(x+6.5,.2,4.4)],1,None,(),50)
def controls():
    def vfd(x,y,name,face,roof=False):
        """roof: the motor stands on the roof, so both conduits go up"""
        P=Part(name); P.box(x,y,.5,x+20,y+42,11,slate,.8,3); P.box(x+.6,y+.6,10.8,x+19.4,y+41.4,11.8,mat('vfdc','#d9dddf',.42),.7,3); P.box(x+3,y+20,11.6,x+17,y+37,12.6,black,.6,3); [P.box(x+2+i*1.9,y+2.6,11.7,x+3+i*1.9,y+9,12,slate,.2) for i in range(9)]; P.done(); SPOT[name]=(x,y,12.7); decal(face,x+3.5,y+11,12,13); [emt([(x+a,y+42,6),(x+a,YR,6)],1.2,None,(),50) for a in ((5,15) if roof else (10,))]; None if roof else emt([(x+10,y,6),(x+10,.2,6)],1.2,None,(),50)
    vfd(72,45,'vct','vfdt',True); starter(49,51); feed(134,96,14,(131,24,95),(125,29,85),(119.6,30,83)); feed(505,121,14,(509,24,123),(524,30,123),(530.4,30,123)); vfd(478,45,'vp','vfdp'); P=Part('bas'); x,y=424,43; P.box(x,y,.4,x+32,y+44,9,lgray,.7,3); P.box(x+.7,y+.7,8.8,x+31.3,y+43.3,9.8,mat('door2','#c9ced1',.45,.1),.6,3); P.cyl(x+28.6,y+22,9.6,10.8,1.1,black,axis='z',seg=20); [P.box(x-.5,y+q,7,x+.6,y+q+5,9.6,black,.2) for q in (6,32)]; [P.cyl(x+a,y+38,9.6,10.6,1.3,black,axis='z',seg=24) for a in (7,25)]; P.done(); SPOT['bas']=(x,y,10); decal('plc',x+5,y+7,10,22); emt([(x+9,y+44,5),(x+9,YR,5)],1,None,(),50); emt([(x+23,y+44,5),(x+23,YR,5)],1,None,(),50)
    # expansion tank with its pipe to the return main, make-up water with regulator
    P=Part('tank'); x,z=SEP-4,40; turned(P,[(9,0),(9,.6),(8.6,1),(8.6,7),(11.6,9)],black,'y',x,z); turned(P,[(.1,6.8),(6,7.6),(10,10.4),(12,14.6),(12,58),(10,62.4),(6,65),(.1,65.8)],tankc,'y',x,z); turned(P,[(12.06,36),(12.1,36.1),(12.1,36.9),(12.06,37)],tankc,'y',x,z); P.cyl(x,z,65,68,1,brs,axis='y',seg=14); P.done(); tube([(x,68,z),(x,82,z),(x,82,Z-20),(x,YM-6,Z-20),(x,YM-6,Z-6)] if 0 else [(x,68,z),(x,YM+4,z),(x+4,YM+4,Z-8)],steelp,.85,4); ball_valve((x,90,z),(0,1,0),.9,(0,0,1)); decal('tk1',x-6,30,z+12.2,12) if 0 else None
    # refrigerant sensor and fire extinguisher
    P=Part('fx'); x=400; P.cyl(x,5,30,50,2.7,red,axis='y',seg=24); P.cyl(x,5,50,52,2.7,red,axis='y',seg=24,r2=1.2); P.cyl(x,5,52,54.6,1,black,axis='y',seg=14); P.box(x-3.2,54,4,x+2,55.2,6,black,.2); P.done()
    P=Part('rs'); P.box(388,15,.4,397,25,4,lgray,.6,3); P.cyl(392.5,19,3.8,4.6,1.5,black,axis='z',seg=20); P.done(); emt([(392.5,25,2),(392.5,70,2),(424,70,2)],.6,2,(),0) if 0 else emt([(392.5,25,2),(392.5,YR,2)],.6,None,(),50)
    # floor drain and the drain pipe beside the chiller pad
    P=Part('fd'); P.cyl(392,146,-.1,.25,4,steel,axis='y',seg=30); [P.box(389,.2,143+i*1.5,395,.35,143.6+i*1.5,dark,0) for i in range(5)]; P.done()
if __name__=='__main__':
    for k,f in (('building',building),('chiller',chiller),('chilled',chilled),('condenser',condenser),('tower',tower),('ahu',ahu),('controls',controls)):
        if on(k): f()
# ---------------------------------------------------------------- labels on the pipes
def labels():
    F=(math.sin(rad(YAW))*.8,.1,1)
    if on('chilled'): label('chws',(500 if 0 else 236,YS,Z),(1,0,0),R8+1.5,22,(0,.1,1)); label('chws',(596,YS,Z),(1,0,0),R8+1.5,22,(0,.1,1)); label('chwr',(548,YM,Z),(1,0,0),R8+1.5,22,(0,.1,1)) if 0 else None; label('chwr',(476 if 0 else 456,YM,Z),(1,0,0),R8+1.5,22,(0,.1,1)); label('chwr',(692,YM,Z),(1,0,0),R8+1.5,22,(0,.1,1))
    if on('condenser'): label('cws',(26,134,ZC),(0,1,0),R10,22,F); label('cwr',(278,268 if CLOSED else 304,ZC),(0,1,0),R10,22,F); label('cwr',(244,128,ZC),(1,0,0),R10,22,(0,.1,1))
labels()
# ---------------------------------------------------------------- light and camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=float(args.get('sky',.95))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-260,900,1050),(330,200,80),460,float(args.get('key',90000)),'#fff6ea'); area((1150,420,1000),(400,150,60),520,float(args.get('fill',42000)),'#f1f6fb')
for x in (140,400,660): q=area((x,166,112),(x,0,100),34,float(args.get('room',1500)),'#fffaf0',110); q.visible_camera=False; q.visible_glossy=False
if not CLOSED:
    for p,t,sx,sy,e in (((286,40,175),(286,28,110),120,30,380),((326,84,130),(324,57,76),56,20,160),((154,TB+150,TZ1+60),(154,TB+60,TZ1-10),200,80,2600),((554,HY0+110,HZ1+70),(554,HY0+40,40),200,60,1800)): q=area(p,t,sx,e*float(args.get('ins',1)),'#ffffff',sy); q.visible_camera=False; q.visible_glossy=False
DIST=2600; TX_,TY_,TZ_=float(args.get('cx',346)),float(args.get('cy',192)),90
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=rad(YAW),rad(PITCH)
o.location=v(TX_+DIST*math.sin(a)*math.cos(b),TY_-DIST*math.sin(b),TZ_+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX_,TY_,TZ_)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',456)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',752)); c.clip_end=2000; c.clip_start=1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=6; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
bpy.context.view_layer.update()
def proj(p): q=w2c(sc,o,v(*p[:3])); return [round(q.x*FW,2),round((1-q.y)*FH,2)]
AREAS={'fan':[(TX+x,y,TZ+z) for x in (-FR-3,FR+3) for y in (CAS+4,CAS+24) for z in (-20,FR+3)],'plug':[(x,HY0+45+a,47+b) for x in (575,604) for a in (-25,25) for b in (-25,25)]}
def rect(n):
    q=[proj(p) for p in AREAS[n]]; return [math.floor(min(a[0] for a in q))-1,math.floor(min(a[1] for a in q))-1,math.ceil(max(a[0] for a in q))+1,math.ceil(max(a[1] for a in q))+1]
if 'part' in args: args['crop']=','.join(map(str,rect(args['part'])))
if 'crop' in args: q=[float(k) for k in args['crop'].split(',')]; r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
# the camera as a 3 x 4 matrix, from points of the model to points of the picture
def camera():
    import numpy as np
    pts=[(x,y,z) for x in (0,350,700) for y in (0,200,390) for z in (0,90,170)]; A=[]; 
    for p in pts:
        q=w2c(sc,o,v(*p)); X,Y=q.x*FW,(1-q.y)*FH; h=[*p,1]; A.append([*h,0,0,0,0,*[-X*k for k in h]]); A.append([0,0,0,0,*h,*[-Y*k for k in h]])
    _,_,V=np.linalg.svd(np.array(A)); M=V[-1].reshape(3,4); return (M/M[2,3]).tolist()
RUNS=[]; OPEN={}
if PASS=='base' and 'part' not in args and 'seq' not in args:
    for p,q,r_ in fittings.WINS: u=(Vector(q)-Vector(p)).normalized(); RUNS.append([tuple(p),tuple(q),r_,visible(sc,o,Vector(p)+u*2,Vector(q)-u*2,r_*.7,r_+.15)])
    arc=lambda y0,z0,r0:(lambda y:z0+math.sqrt(max(0,r0*r0-(y-y0)**2))-1.4); OPEN={'low':openings(sc,o,226,347,1,13,41,.7,arc(EY,EZ,15.4),2.6),'high':openings(sc,o,292,355,1,46,69,.7,arc(KY,KZ,12.4),2.6),'tower':openings(sc,o,TX0,TX1,1.5,TB+13,CAS-2,1,lambda y:TZ1-3.4,.2)}
    json.dump({'M':camera(),'spot3':SPOT,'areas':{n:rect(n) for n in AREAS},'runs':RUNS,'open':OPEN},open(HERE+'out/scene-base.json','w')); print({k:len(q) for k,q in OPEN.items()})
if 'norender' in args: sys.exit(0)
if 'seq' in args:
    n=args['seq']; os.makedirs('seq',exist_ok=True); names=('hub','blades') if n=='fan' else ('wheel',); per=60 if n=='fan' else 30
    for i in range(8):
        for o_ in [q for q in bpy.data.objects if q.name.split('.')[0] in names]: bpy.data.objects.remove(o_,do_unlink=True)
        fan(i*per/8) if n=='fan' else plug(i*per/8); [bpy.data.objects.remove(q,do_unlink=True) for q in list(bpy.data.objects) if n!='fan' and q.name.startswith('cone.')]
        r.filepath=os.path.abspath(f'seq/{n}{i:02d}.png'); bpy.ops.render.render(write_still=True)
    sys.exit(0)
sc.render.filepath=os.path.abspath(OUT); print('objects',len(bpy.data.objects)); bpy.ops.render.render(write_still=True)
