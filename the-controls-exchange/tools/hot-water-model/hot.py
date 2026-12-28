# Hot water plant with two condensing boilers and one heated room, every measure in inches. Boiler room 10 ft high, the room above it with finned-tube baseboard. Own design; sizes and order of the parts follow public drawings, no product is copied.
# hot.py pass=base|closed|snow px=.. spp=.. out=..   base = opened for a look inside, closed = as it stands in the building, snow = the roofs in winter
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import fittings; from fittings import *
from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PASS=args.get('pass','base'); PX=int(args.get('px',1000)); SPP=int(args.get('spp',24)); OUT=args.get('out','out/'+PASS+'.png'); sc=bpy.context.scene
random.seed(5); CLOSED=PASS=='closed'; SNOW=PASS=='snow'; SPOT={}; YAW,PITCH=float(args.get('yaw',20)),float(args.get('pitch',-8))
X1,D,YR,FL=520,140,120,130; CL,TOP=220,231; WX0,WX1=196,209.6                       # deck, floor of the room above and roof of the boiler room at one height; ceiling and roof of the room; its outside wall
fittings.setup(closed=CLOSED,yaw=YAW,pitch=PITCH,yr=YR,yt=FL,spot=SPOT)
R3,R2,R1=1.75,1.19,.69; T3,T2=1.5,1.0; FZ,BZ=88,40; YS,YB=107,91                    # 3, 2 and 1 1/4 inch pipes; front and back row; height of the supply and of the return main
BX=(276,378); BW,BZ0,BZ1,BH=34,64,112,79                                              # left edge of each boiler
wood=mat('wood','#b98c5f',.5,bump=.06,bscale=14); woodd=mat('woodd','#8f6a45',.55,bump=.06,bscale=20); carpet=mat('carpet','#7f8a92',1,bump=.7,bscale=120); rug=mat('rug','#8e2f2a',1,bump=.6,bscale=140); paint=mat('paint','#e7e8e4',.9,bump=.05,bscale=160); base_=mat('base_','#c9ccca',.6); frame=mat('frame','#f4f5f5',.4); leaf=mat('leaf','#3f8a4c',.6); leaf2=mat('leaf2','#57a05a',.6); pot=mat('pot','#d9d5cc',.6); snowm=mat('snowm','#ffffff',.8,bump=.4,bscale=14)
encl=mat('encl','#eef0ef',.35,.05); fins=mat('fins','#c8ced2',.3,.9); cab=mat('cab','#46515a',.42,.15,bump=.02,bscale=80); cabd=mat('cabd','#2b3238',.45,.1); cabi=mat('cabi','#1e2529',.7,.1); cast=mat('cast','#aeb5b9',.45,.7,bump=.15,bscale=60); hot_=mat('hot_','#8d9296',.35,.9); burn=mat('burn','#b7a58f',.45,.8,bump=.5,bscale=200); ss=mat('ss','#c4c9cc',.22,1); gasy=mat('gasy','#e8b71c',.42); clearp=mat('clearp','#e9f1f3',.15,trans=.35); stonew=mat('stonew','#e8e4da',.95,bump=.8,bscale=90); accent=mat('accent','#c9281f',.4); lin_=mat('lin_','#5d6a74',.6,.1); vin=mat('vin','#93a1ab',.4,.25,bump=.05,bscale=30); hotr=mat('hotr','#8a6f5c',.4,.6,bump=.1,bscale=40); jackb=mat('jackb','#2f6c94',.42)
def roofing(P,x0,x1,y0,y1,parapet=False):
    """Ribbed steel deck, insulation and membrane between y0 and y1"""
    x=x0
    while x<x1-.1:
        for a,b in (((x,y0+3),(x+2.5,y0)),((x+2.5,y0),(x+7,y0)),((x+7,y0),(x+9.5,y0+3)),((x+9.5,y0+3),(x+12,y0+3))): flat(P,tuple((min(q[0],x1),q[1],z) for q,z in ((a,0),(b,0),(b,D),(a,D))),galv2)
        x+=12
    P.box(x0,y0+3,0,x1,y1-1,D,iso,0); P.box(x0,y1-1,0,x1,y1,D+.3,membrane,.1)
def building():
    P=Part('floor'); P.box(-12,-7,0,X1,0,D,floor_,.3); P.done(); P=Part('fcut'); P.box(-12,-6.9,D-.1,X1,-.5,D+.2,conc,0); P.done()
    P=Part('peb'); [P.box(x,y,D,x+q*1.5,y+q,D+.4,stone,.2,1) for x,y,q in [(random.uniform(-10,X1),random.uniform(-6.2,-2),random.uniform(.5,1.2)) for i in range(110)]+[(random.uniform(-10,WX1-3),random.uniform(YR+4,FL-2.6),random.uniform(.4,1)) for i in range(60)]]; P.done()
    P=Part('back'); P.box(0,0,-8,X1,YR+3,0,wall,0); y=0; row=0
    while y<YR:
        P.box(0,y-.17,-.1,X1,y+.17,.05,joint,0); x=8*(row%2)
        while x<X1: P.box(x-.17,y,-.1,x+.17,min(y+8,YR),.05,joint,0); x+=16
        y+=8; row+=1
    P.box(0,0,0,X1,4,.5,slate,.1); P.done()
    def section(P,x0,x1,y0,y1,out):
        """Outside wall in section: plaster, block with insulation, brick. out=-1: outside is to the left"""
        w=x1-x0; q=lambda a,b:(x0+a*w,x0+b*w) if out<0 else (x1-b*w,x1-a*w); (b0,b1),(i0,i1),(g0,g1)=q(0,.36),q(.36,.78),q(.78,1); P.box(b0,y0,0,b1,y1,D,mortar,0); P.box(i0,y0,0,i1,y1,D,iso,0); P.box(g0,y0,0,g1,y1,D,paint,0); y=y0; k=0
        while y<y1-.5:
            z=-(k%2)*4.2
            while z<D: P.box(b0-(.4 if out<0 else -.3),y+.25,max(0,z)+.25,b1-(.3 if out<0 else -.4),min(y+2.7,y1),min(D+.25,z+8.2),brick,.1,1); z+=8.4
            y+=3; k+=1
    P=Part('left'); section(P,-12,0,0,TOP-1,-1); P.done(); P=Part('right'); section(P,WX0,WX1,FL,TOP-1,1); P.done()
    P=Part('slab'); x=-1
    P.box(0,YR+3,0,WX1,FL-1.2,D,conc,0); P.box(0,FL-1.2,0,WX0,FL,D,woodd,0)
    while x<WX1-1:
        for a,b in (((x,YR+3),(x+2,YR)),((x+2,YR),(x+7,YR)),((x+7,YR),(x+9,YR+3)),((x+9,YR+3),(x+12,YR+3))): flat(P,tuple((min(q[0],WX1),q[1],z) for q,z in ((a,0),(b,0),(b,D),(a,D))),galv2)
        flat(P,((x+.2,YR+3.2,D-.1),(x+2.1,YR+.2,D-.1),(x+6.9,YR+.2,D-.1),(x+8.8,YR+3.2,D-.1)),conc); x+=12
    P.done(); P=Part('planks'); z=0; k=0
    while z<D:
        x=-((k*37)%60); 
        while x<WX0: P.box(max(0,x)+.06,FL-.4,z+.06,min(WX0,x+60)-.06,FL,min(D,z+7)-.06,wood,.05,1); x+=60
        z+=7; k+=1
    P.done(); P=Part('rug'); P.box(46,FL,62,150,FL+.5,122,rug,.2); P.box(49,FL+.4,65,147,FL+.6,119,mat('rug2','#a8433a',1,bump=.6,bscale=140),.1); P.done()
    P=Part('roof2'); P.box(0,CL,0,WX0,CL+.8,D,paint,0); roofing(P,0,WX1,CL+1,TOP); P.box(-13,TOP-1,-1,WX1+1,TOP+.6,D+1,alu,.2) if 0 else None; [P.box(a,TOP-3,z0,b,TOP+1.4,z1,alu,.3) for a,b,z0,z1 in ((-13,-11,-1,D+1),(WX1,WX1+1.6,-1,D+1),(-13,WX1+1.6,D-.2,D+1.2))]; P.done()
    P=Part('roof1'); roofing(P,WX1,X1,YR,FL); P.box(WX1,FL,0,WX1+1.6,FL+9,D,membrane,.2); P.box(WX1-.1,FL+8.6,0,WX1+2,FL+9.6,D,alu,.1); P.done()
    P=Part('beams'); [beam(P,(x,YR-5.2,0),(x,YR-5.2,D-1),10,5.6,mat('steelb','#565c61',.6,.15),.7) for x in (252,)]; P.done()
# ---------------------------------------------------------------- the heated room
WIN=(66,150,FL+35,FL+79)
def room():
    x0,x1,y0,y1=WIN; P=Part('bw'); P.box(0,FL,-8,x0,CL,0,paint,0); P.box(x1,FL,-8,WX0,CL,0,paint,0); P.box(x0,FL,-8,x1,y0,0,paint,0); P.box(x0,y1,-8,x1,CL,0,paint,0); P.done(); decal('city',x0,y0,-7,x1-x0); P=Part('win')
    for a,b,c,d in ((x0,y0,x0+2,y1),(x1-2,y0,x1,y1),(x0,y0,x1,y0+2),(x0,y1-2,x1,y1),((x0+x1)/2-1.4,y0,(x0+x1)/2+1.4,y1)): P.box(a,b,-6,c,d,-2.6,frame,.3)
    P.box(x0-3,y0-1.6,-1,x1+3,y0,4,frame,.4,3); [P.box(a,b,-.2,c,d,.9,frame,.2) for a,b,c,d in ((x0-3,y0,x0,y1+3),(x1,y0,x1+3,y1+3),(x0-3,y1,x1+3,y1+3))]; P.box(0,FL,0,WX0,FL+3.4,.6,base_,.15); P.done(); SPOT['win']=[x0+2,y0+2,-5,x1-2,y1-2]
    P=Part('stat'); P.box(40,FL+45,.2,46.6,FL+54,1.8,white,.7,3); P.box(41,FL+48.6,1.6,45.6,FL+53,2,black,.2); P.done(); SPOT['stat']=[43.3,FL+50.8,2.1]
    P=Part('pic'); P.box(9.4,FL+45,.1,28.6,FL+60.2,1.2,black,.2); P.done(); decal('frame',10,FL+45.6,1.3,18)
    # low table with a plant and a book
    P=Part('table'); x,z,h=74,104,FL+13; P.box(x,h,z,x+50,h+1.4,z+26,wood,.4,3); [P.box(x+a,FL+.5,z+b,x+a+1.6,h,z+b+1.6,black,.1) for a in (2,46.4) for b in (2,22.4)]; P.box(x+28,h+1.4,z+7,x+39,h+2.6,z+16,mat('book','#2f5f86',.6),.2); P.box(x+29,h+2.6,z+8,x+38,h+3.6,z+15.4,mat('book2','#e6e3da',.7),.2); P.done()
    P=Part('plant'); px,pz,h=x0+13,1.4,y0-1.4; P.cyl(px,pz,h+1.4,h+6.4,2.1,pot,axis='y',seg=28,r2=2.8); P.cyl(px,pz,h+5.4,h+6,2.6,mat('soil','#4b3a2c',.95),axis='y',seg=20); P.done(); P=Part('leaves')
    for i in range(20):
        a=i*2.4; L=5+3*random.random(); lean=.35+.55*random.random(); b=P.bm.verts.new(v(px,h+6,pz)); m1=P.bm.verts.new(v(px+math.cos(a)*L*.45*lean-math.sin(a)*.7,h+6+L*.6,pz+math.sin(a)*L*.45*lean+math.cos(a)*.7)); m2=P.bm.verts.new(v(px+math.cos(a)*L*.45*lean+math.sin(a)*.7,h+6+L*.6,pz+math.sin(a)*L*.45*lean-math.cos(a)*.7)); t=P.bm.verts.new(v(px+math.cos(a)*L*lean,h+6+L*(1-.3*lean),pz+math.sin(a)*L*lean)); P._finish([P.bm.faces.new((b,m1,t,m2))],leaf if i%2 else leaf2)
    P.done()
# ---------------------------------------------------------------- finned-tube baseboard: enclosure with sloped top on the outside wall
EX0,EX1=34,178; EY0,EY1,ED=FL+2.6,FL+16.4,5.2; TY,TZ=FL+8,2.9
def baseboard():
    x0,x1=EX0,EX1; o0,o1=x0+15,x1-6                                        # the front cover between o0 and o1 comes off
    P=Part('bbx'); P.box(x0,EY0,.62,x1,EY1,.9,encl,0); flat(P,((x0,EY1,.6),(x1,EY1,.6),(x1,EY1-3.6,ED),(x0,EY1-3.6,ED)),encl) if CLOSED else None
    def cover(a,b):
        P.box(a,EY0+1.9,ED-.2,b,EY1-3.4,ED,encl,.05); P.box(a,EY0+1.5,ED-1.4,b,EY0+1.9,ED,encl,.05); th=math.degrees(math.atan2(3.6,ED-.6)); L=math.hypot(3.6,ED-.6)
        rbox(P,(a+b)/2,EY1-1.75,(ED+.6)/2,b-a,.2,L,encl,th,'x',.02); n=int((b-a-2)/1.5)
        for i in range(n): x=a+1.4+i*1.5; rbox(P,x,EY1-1.66,(ED+.6)/2,.75,.12,L*.62,dark,th,'x',0)                # outlet grille
    cover(x0,o0); cover(o1,x1)
    if CLOSED:
        n=3; w=(o1-o0)/n
        for i in range(n): cover(o0+i*w,o0+(i+1)*w-.12)
    for x in [o0+i*(o1-o0)/3 for i in range(4)]: P.box(x-.75,EY0+1.4,ED-.05,x+.75,EY1-3.3,ED+.16,encl,.1)       # joint strips
    for x,s in ((x0,1),(x1,-1)): P.profile([(EY0+1.4,.6),(EY1,.6),(EY1-3.6,ED+.1),(EY0+1.4,ED+.1)],min(x,x-s*.6),max(x,x-s*.6),encl,.05)
    P.box(x0+2.4,EY0+3.6,ED,x0+12.6,EY1-4.6,ED+.18,encl,.2); P.cyl(x0+11.4,(EY0+EY1)/2-.6,ED+.1,ED+.4,.5,mgray,axis='z',seg=16); P.done()                                            # access door with its lock
    if not CLOSED:
        P=Part('fin'); x=o0+1
        while x<o1-1: P.box(x,TY-2.12,TZ-2.1,x+.09,TY+2.12,TZ+2.1,fins,0); x+=.62
        P.done(); P=Part('brk')
        for x in (o0+.6,o0+(o1-o0)/3,o0+2*(o1-o0)/3,o1-.8): P.box(x-.6,EY0+.4,.8,x+.6,EY1-.6,1.1,galv,0); P.box(x-.5,TY-2.9,.8,x+.5,TY-2.3,ED-.6,galv,.05); P.box(x-.5,EY1-3.8,.8,x+.5,EY1-3.4,ED-.5,galv,.05); P.box(x-.5,TY-2.9,ED-.9,x+.5,TY-1.4,ED-.6,galv,.05)
        P.done()
    tube([(x0-6,TY,TZ),(x1+6,TY,TZ)],cop,R1,1,'elem'); SPOT['element']=[o0,TY,TZ+2.1,o1,2.12]
    # left end: riser through the floor, ball valve, control valve with its actuator, union
    tube([(9,YS+2,TZ+2),(9,TY,TZ+2),(x0-5,TY,TZ+2),(x0-5,TY,TZ),(x0,TY,TZ)] if 0 else [(9,YB+6,TZ),(9,TY,TZ),(x0,TY,TZ)],cop,R1,1.6); P=Part('esc'); [P.cyl(x,TZ,FL,FL+.5,1.9,chrome,axis='y',seg=28) for x in (9,x1+11)]; P.done(); ball_valve((9,FL+3.6,TZ),(0,1,0),R1*.9,(-1,0,0)); union((14,TY,TZ),(1,0,0),R1)
    V=Part('zv'); turned(V,[(R1*1.5,18),(R1*1.9,18.6),(R1*1.9,20),(R1*2.5,21),(R1*2.5,24),(R1*1.9,25),(R1*1.9,26.4),(R1*1.5,27)],brs,'x',TY,TZ,32); V.cyl(22.5,TZ,TY+1,TY+4.4,.9,brs,axis='y',seg=20); V.box(18.6,TY+4.2,TZ-2,26.4,TY+10.6,TZ+2.6,lgray,.5,3); V.box(19.2,TY+4.8,TZ+2.4,25.8,TY+10,TZ+3.4,slate,.4,3); V.cyl(22.5,TY+7.4,TZ+3.3,TZ+3.9,2.1,white,axis='z',seg=32); V.done(); SPOT['dialv']=[22.5,TY+7.4,TZ+4]; whip([(26.4,TY+9,TZ),(30,TY+12,TZ-1),(31,FL+34,1),(40,FL+44,1),(43,FL+46,1)],.28,cw)
    # right end: air vent, balancing valve, down through the floor to the return
    tube([(x1,TY,TZ),(x1+11,TY,TZ),(x1+11,YB+4,TZ),(x1+11,YB+4,BZ-6),(x1+11,YB,BZ-3)] if 0 else [(x1,TY,TZ),(x1+11,TY,TZ),(x1+11,YB,TZ),(x1+11,YB,BZ-2)],cop,R1,1.6); P=Part('vent'); P.cyl(x1+4,TZ,TY,TY+2.6,.55,brs,axis='y',seg=14); P.cyl(x1+4,TZ,TY+2.6,TY+5.4,1.05,brs,axis='y',seg=20); P.cyl(x1+4,TZ,TY+5.4,TY+6.2,.5,black,axis='y',seg=12); P.done(); balancer((x1+11,FL+4.4,TZ),(0,1,0),R1*.85,(0,0,1))
cw=M_('cwire','#d9dcde',.5)
# ---------------------------------------------------------------- one condensing boiler with a vertical fire-tube vessel
VR=12.4; VB,VT=16,53                                                         # the vessel: radius, bottom and top of its water
def boiler(i):
    x0=BX[i]; x1=x0+BW; cx,cz=x0+BW/2,88; y0,y1=4,4+BH; P=Part('bpad'); P.box(x0-7,0,BZ0-8,x1+7,4,BZ1+12,pad,.6,3); P.done(); C=Part('cab'); t=.9; [C.box(x-1.6,4,z-1.6,x+1.6,6,z+1.6,black,.2) for x in (x0+3,x1-3) for z in (BZ0+3,BZ1-3)]; y0=6
    C.box(x0,y0,BZ0,x0+t,y1,BZ1,cab,.2); C.box(x1-t,y0,BZ0,x1,y1,BZ1,cab,.2); C.box(x0,y1-t,BZ0,x1,y1,BZ1,cab,.3); C.box(x0,y0,BZ0,x1,y0+t,BZ1,cabd,.1); C.box(x0,y0,BZ0,x1,y1,BZ0+t,cabd,.1)
    [C.box(x1-.1,y0+9+q*4,BZ0+8,x1+.25,y0+10.6+q*4,BZ0+22,cabd,.1) for q in range(4)]; C.box(x1-.1,y0+2,BZ0+27,x1+.2,y1-3,BZ0+27.4,cabd,0)
    # head with the touch screen
    C.box(x0,y1-15.4,BZ1-6,x1,y1,BZ1+.8,cabd,.5,3); C.box(x0,y1-16.2,BZ1-3,x1,y1-15.4,BZ1+.9,accent,.1); C.box(x1-18,y1-13.6,BZ1+.6,x1-1.4,y1-2,BZ1+1.4,black,.4,3); C.done(); SPOT[f'lcd{i+1}']=[x1-17.4,y1-13,BZ1+1.5,x1-2,y1-2.6]; decal(f'b{i+1}',x0+1.1,y1-10.2,BZ1+.95,14.6)
    if CLOSED:
        C=Part('front'); C.box(x0+.2,y0+.4,BZ1-1,x1-.2,y1-16.4,BZ1+.5,cab,.5,3); C.box(x0+3,y0+24,BZ1+.4,x0+4.6,y0+36,BZ1+2,black,.4,3); C.box(x0+6,y0+4,BZ1+.4,x1-6,y0+11,BZ1+.6,cabd,.1); [C.box(x0+7,y0+4.8+q*1.6,BZ1+.5,x1-7,y0+5.6+q*1.6,BZ1+.8,cabi,.05) for q in range(4)]; C.done()
    else: inside(i,x0,x1,x0+14.4,94)
    # flue of stainless steel and white air intake, from the back through the roof
    fx,ix,fz=x0+9,x0+25,56; tx,tz=(345,70) if i==0 else (fx,fz)
    if i==0:   # below the deck to the right: its end stays more than 10 ft from the higher wall
        tube([(fx,30,fz),(fx,112.2,fz),(fx,112.4,tz),(tx,113.6,tz),(tx,FL+38,tz)],ss,3.1,4.7,'flue',8); rings=[band(p,d,3.32,2,ss) for p,d in (((fx,51,fz),(0,1,0)),((fx,85,fz),(0,1,0)),((fx,104,fz),(0,1,0)),((fx+6,112.6,tz),(1,0,0)),((fx+30,113.1,tz),(1,0,0)),((tx-7,113.5,tz),(1,0,0)),((tx,FL+19,tz),(0,1,0)))]; rings.append(clevis((318,113,tz),3.1,YR,(1,0,0))); [setattr(o,'name','flue') for o in rings]; P=Part('flue'); turned(P,[(3.1,FL+37),(3.1,FL+38),(3.3,FL+38.2),(3.3,FL+39)],ss,'y',tx,tz,48)
    else: P=Part('flue'); turned(P,[(3.1,30),(3.1,FL+38),(3.3,FL+38.2),(3.3,FL+39)],ss,'y',fx,fz,48); [turned(P,[(3.1,y-1),(3.42,y-.8),(3.42,y+.8),(3.1,y+1)],ss,'y',fx,fz,48) for y in (52,86,104,FL+20)]
    disc(P,3,FL+38.6,FL+38.8,dark,'y',tx,tz); P.done(); flash2(tx,tz,3.1); tube([(ix,30,fz),(ix,FL+25,fz),(ix+9,FL+25,fz),(ix+9,FL+17,fz)],pvc,3.1,5.4,'intake',8); flash2(ix,fz,3.1); P=Part('iscr'); P.cyl(ix+9,fz,FL+16.4,FL+17,3,dark,axis='y',seg=28); P.done(); SPOT[f'flue{i+1}']=[tx,FL+39.4,tz]
    # supply on top with its valve, thermometer; return comes from the right and enters behind
    sx=cx-4; pipe([(sx,y1+.4,FZ),(sx,YS,FZ)],R2,T2,seams=0); P=Part('col'); P.cyl(sx,FZ,y1-.2,y1+1,3.4,black,axis='y',seg=28); P.done(); butterfly((sx,y1+6.6,FZ),(0,1,0),R2*1.15,(0,0,1)); 
    rx=x1+19; pipe([(rx,YB,BZ),(rx,22,BZ),(cx+4,22,BZ),(cx+4,22,BZ0+.6)],R2,T2,wins=((0,YB-88 if 0 else 6,YB-66),(0,YB-50,YB-31)),seams=0); m=56; flange((rx,m-3,BZ),(0,1,0),R2*1.15); flange((rx,m+3,BZ),(0,1,0),R2*1.15); butterfly((rx,m,BZ),(0,1,0),R2*1.15,(0,0,1)); act((rx,m,BZ+3.4),f'dial{i+1}',.9)
    # gas from the yellow main: drop with a valve, a tee with a capped leg that catches dirt, a union, then the gas valve
    gx,gz=x1-7,101; dx,ty=gx+8.6,97.8; tube([(dx,114,gz),(dx,89.6,gz)],gasy,1.05,2,'gasd'); tube([(dx,ty,gz),(gx,ty,gz),(gx,y1-.4,gz)],gasy,1.05,2,'gasd'); ball_valve((dx,105.4,gz),(0,1,0),.95,(0,0,1)); union((gx+4.4,ty,gz),(1,0,0),1.0,gasy); G=Part('dirt'); G.cyl(dx,gz,ty-2.3,ty+2.3,1.5,gasy,axis='y',seg=20); G.cyl(ty,gz,dx-2.3,dx,1.5,gasy,axis='x',seg=20); G.cyl(dx,gz,88.6,90.6,1.55,gasy,axis='y',seg=8,smooth=False); G.done(); G=Part('gv'); G.box(gx-3,86.4,gz-3,gx+3,92.4,gz+3.4,mat('gvm','#b9bfc3',.4,.7),.5,3); G.box(gx-2.4,87,gz+3.2,gx+2.4,91.8,gz+4.4,black,.4,3); G.done(); SPOT[f'gas{i+1}']=[gx,89.4,gz+4.5]
    # relief valve and its copper pipe to the floor
    vx,vz=x1-5,74; P=Part('rv'); P.cyl(vx,vz,y1-.2,y1+2.6,.95,brs,axis='y',seg=16); P.cyl(vx,vz,y1+2.6,y1+6.4,1.5,brs,axis='y',seg=24); P.cyl(vx,vz,y1+6.4,y1+7.4,1.7,accent,axis='y',seg=24); P.box(vx-.2,y1+7.4,vz-.3,vx+2.8,y1+7.8,vz+.3,steel,.1); P.done(); tube([(vx+1,y1+4.4,vz),(x1+3.4,y1+4.4,vz),(x1+3.4,8,vz)],cop,.62,1.6); SPOT[f'relief{i+1}']=[x1+3.4,7.4,vz]
    # condensate: clear tube with a trap, neutralizer with stones, floor drain
    nz=BZ1+7; tube([(cx+2,11,BZ1-1),(cx+2,11,BZ1+2.4),(cx+2,7,nz),(cx-1,6.6,nz)],clearp,.5,1.4,'ctube'); N=Part('neut'); nx0,nx1=x0+1,x0+17; N.cyl(6.6,nz,nx0,nx1,2,clearp,axis='x',seg=36); N.cyl(6.5,nz,nx0+.4,nx1-.4,1.65,stonew,axis='x',seg=28); [N.cyl(6.6,nz,a,b,2.2,mgray,axis='x',seg=36) for a,b in ((nx0-.6,nx0+1),(nx1-1,nx1+.6))]; [N.box(a,4,nz-2.4,a+1,5.2,nz+2.4,black,.1) for a in (nx0+2.4,nx1-3.4)]; N.done(); fdx=x0-13.2; tube([(nx0-.4,7.6,nz),(fdx,7.2,nz),(fdx,2.4,nz)],clearp,.5,1,'cdrain'); C=Part('cclip'); C.box(x0-5.8,3.9,nz-1.1,x0-4.8,6.8,nz+1.1,black,.15); C.box(x0-5.9,6.7,nz-1.2,x0-4.7,8,nz+1.2,black,.3); C.done(); F=Part('fdr'); F.cyl(fdx,nz,-.05,.3,3.4,steel,axis='y',seg=30); [F.box(fdx-2.4,.25,nz-2+q*1.2,fdx+2.4,.4,nz-1.5+q*1.2,dark,0) for q in range(4)]; F.done(); SPOT[f'drip{i+1}']=[fdx,2.3,nz]; SPOT[f'trap{i+1}']=[nx0+1,6.6,nz+1.7,nx1-1]
def flash2(x,z,r): P=Part('fls'); turned(P,[(r+4.4,FL+.1),(r+2,FL+.8),(r+.9,FL+5),(r+.3,FL+5.3)],mat('flash','#3b4247',.7),'y',x,z); turned(P,[(r+1,FL+4),(r+1.2,FL+4.1),(r+1.2,FL+4.7),(r+.9,FL+4.8)],inox,'y',x,z); P.done()
def inside(i,x0,x1,cx,cz):
    """The vessel cut open: burner and fire room, tubes for the hot gas, water around them, bottom that collects the condensate"""
    I=Part('lin'); I.box(x0+.9,7,BZ0+1,x1-.9,67,BZ0+1.4,lin_,0); I.box(x0+.9,7,BZ0+1,x0+1.2,67,BZ1-1,lin_,0); I.box(x1-1.2,7,BZ0+1,x1-.9,67,BZ1-1,lin_,0); I.box(x0+1,6.9,BZ0+1,x1-1,7.2,BZ1-.4,lin_,0); I.done(); A0,A1=8,172; a0,a1=172,368; V=Part('ves')
    turned(V,[(VR+.9,VB-8),(VR+.9,VT)],jackb,'y',cx,cz,96,a0,a1); turned(V,[(VR,VB-8),(VR,VT)],vin,'y',cx,cz,96,a0,a1)
    for a in (a0,a1): flat(V,[_q(cx,cz,r,y,a) for r,y in ((VR-.05,VB-8),(VR+.95,VB-8),(VR+.95,VT),(VR-.05,VT))],cutsteel)
    # top plate with the burner door, fire room, tube sheets
    disc(V,VR+1.4,VT,VT+1.1,cast,'y',cx,cz,80); disc(V,VR+.95,VB-9,VB-8,cutsteel,'y',cx,cz,80); FR,FB=8.6,36
    turned(V,[(FR,FB),(FR,VT)],hotr,'y',cx,cz,80,a0,a1); turned(V,[(FR+.4,FB),(FR+.4,VT)],hot_,'y',cx,cz,80,a0,a1)
    for a in (a0,a1): flat(V,[_q(cx,cz,r,y,a) for r,y in ((FR-.05,FB),(FR+.45,FB),(FR+.45,VT),(FR-.05,VT))],cutsteel)
    def half(r,y,h,m):
        f=[(cx+r*math.cos(rad(a)),cz+r*math.sin(rad(a))) for a in range(a0,a1+1,4)]; flat(V,[(x,y+h,z) for x,z in f],m); flat(V,[(x,y,z) for x,z in f],m); z0=f[0][1]; flat(V,((f[0][0],y,z0),(f[-1][0],y,z0),(f[-1][0],y+h,z0),(f[0][0],y+h,z0)),cutsteel)
    half(FR+.4,FB-.6,.6,hot_); half(VR,VB-.6,.7,hot_); V.done()
    B=Part('burner'); B.cyl(cx,cz,VT-13,VT,2.9,burn,axis='y',seg=40); B.cyl(cx,cz,VT-13.5,VT-13,2.9,steel,axis='y',seg=40,r2=2.4)
    for k in range(12): turned(B,[(2.92,VT-12.2+k),(2.98,VT-12.1+k),(2.98,VT-11.8+k),(2.92,VT-11.7+k)],dark,'y',cx,cz,40)
    B.done(); SPOT[f'burner{i+1}']=[cx,VT-13,cz,VT-1,2.95]
    T=Part('ftub')
    for a in range(180,361,18): T.cyl(cx+10.6*math.cos(rad(a)),cz+10.6*math.sin(rad(a)),VB,VT-1,.45,hot_,axis='y',seg=10) if 0 else None
    for r,n,o in ((7.4,13,0),(5.1,9,.5),(2.6,5,0)):
        for k in range(n): a=rad(180+(k+o)*180/(n-(0 if o else 1))) if n>1 else 0; T.cyl(cx+r*math.cos(a),cz+r*math.sin(a)+(-.0),VB,FB-.6,.52,ss,axis='y',seg=12) if a<=rad(362) else None
    for k in range(9): T.cyl(cx-7.6+k*1.9,cz+.4,VB,FB-.6,.56,ss,axis='y',seg=14)
    T.done(); B=Part('bot'); f=[(cx+VR*math.cos(rad(a)),cz+VR*math.sin(rad(a))) for a in range(a0,a1+1,6)]; flat(B,[(x,VB-7.7,z) for x,z in f],inner); B.cyl(x0+19,BZ1-1.6,9.6,12.4,1,pvc,axis='y',seg=16); B.done(); tube([(cx+2,VB-7,cz-2),(x0+19,VB-7,BZ1-4),(x0+19,11,BZ1-1.6)],pvc,.62,1.4)
    # blower and gas valve above the vessel
    F=Part('blow'); by,bz=VT+4.4,100; F.cyl(x0+10,by,bz-3.4,bz+3,4.6,cast,axis='z',seg=48); F.cyl(x0+10,by,bz+3,bz+4,3,black,axis='z',seg=36); F.cyl(x0+10,by,bz+4,bz+6.4,2.2,mat('mblk','#2a2f33',.4,.3),axis='z',seg=28); F.box(x0+10,by+.6,bz-2.6,x0+18,by+4.6,bz+2.2,cast,.5,3); F.box(x0+15.6,VT+1,bz-10,x0+20,by+4.4,bz+1,cast,.6,3); F.box(x0+23,VT+2.6,bz-3,x0+29,VT+8,bz+3,mat('gvm','#b9bfc3',.4,.7),.4,3); F.box(x0+24,VT+3.4,bz+2.8,x0+28,VT+7.4,bz+4,black,.3,3); F.done(); tube([(x0+26,VT+7,bz),(x0+26,VT+12,bz-4)],gasy,.8,1.4); tube([(x0+23.4,VT+5,bz),(x0+20,VT+5,bz-2)],steelp,.8,1); whip([(x0+10,by,bz+6),(x0+8,by+4,bz+7),(x0+14,VT+10,bz+6)],.3,cwire); whip([(x0+26,VT+7.6,bz+3),(x0+24,VT+10,bz+6),(x0+20,VT+11,bz+6)],.3,mat('rw','#b3241c',.5))
cwire=M_('cwire2','#26292c',.5)
def _q(cx,cz,r,y,a): return (cx+r*math.cos(rad(a)),y,cz+r*math.sin(rad(a)))
def act(p,name,s=1.0):
    """Quarter turn actuator with its scale to the viewer"""
    x,y,z=p; w,h=4.3*s,7*s; P=Part('act'); P.cyl(x,y,z-2,z+1,1.2*s,inox,axis='z',seg=14); P.box(x-w,y-h*.55,z,x+w,y+h*.75,z+3.4*s,slate,.5,3); P.box(x-w*.97,y-h*.53,z+3.2*s,x+w*.97,y+h*.73,z+6.6*s,lgray,.6,3); P.cyl(x,y,z+6.4*s,z+7.2*s,3*s,black,axis='z',seg=32); P.cyl(x,y,z+7.1*s,z+7.6*s,2.5*s,white,axis='z',seg=32); P.done(); SPOT[name]=[x,y,z+7.7*s]
# ---------------------------------------------------------------- mains, air separator, tank, pump, bypass
PX_,PY,SX,RX,LX=146,31,196,230,98
def mains():
    s1,s2=BX[0]+BW/2-4,BX[1]+BW/2-4; r1,r2=BX[0]+BW+19,BX[1]+BW+19
    pipe([(s2+9,YS,FZ),(RX,YS,FZ),(RX,PY,FZ),(SX+7.6,PY,FZ)],R3,T3,wins=((0,s2+9-s2+6,s2+9-s1-40) if 0 else (0,14,34),(0,48,s2+9-s1-8),(0,s2+9-s1+8,s2+9-RX-8),(1,8,40),(1,46,66)),seams=0); P=Part('cap'); P.cyl(YS,FZ,s2+8.6,s2+10,R3+T3,pvc,axis='x',seg=40); P.done()
    for x in (s1,s2): P=Part('tee'); P.cyl(x,FZ,YS-4.6,YS-3,R2+T2+.5,pvc,axis='y',seg=36); P.done()
    # air separator: a short vessel where the water turns, vent on top, drain below
    P=Part('sep'); sy=PY+1; turned(P,[(.1,sy-13.6),(3.4,sy-13),(5.2,sy-10.6),(5.4,sy-8),(5.4,sy+8),(5.2,sy+10.6),(3.4,sy+13),(.1,sy+13.6)],mat('sepm','#7f8f9a',.42,.12),'y',SX,FZ); P.cyl(PY,FZ,SX-8,SX+8,R3,mat('sepm','#7f8f9a',.42,.12),axis='x',seg=36); P.cyl(SX,FZ,sy+13,sy+16,.7,brs,axis='y',seg=14); P.cyl(SX,FZ,sy+16,sy+20.4,1.5,brs,axis='y',seg=24); P.cyl(SX,FZ,sy+20.4,sy+21.2,.6,brs,axis='y',seg=12); P.cyl(SX,FZ,sy-18,sy-13,.55,brs,axis='y',seg=12); P.done(); ball_valve((SX,sy-15.6,FZ),(0,1,0),.6,(0,0,1)); [flange((SX+s*8,PY,FZ),(1,0,0),R3) for s in (-1,1)]; face_at('as1',(SX,sy+1,FZ+5.6),(0,0,1),6); strutframe(171.4,PY,FZ,R3); strutframe(110,PY,FZ,R3+T3)
    # pump in the line, valves, strainer and flexible joints on both sides
    butterfly((SX-10.6,PY,FZ),(1,0,0),R3,(0,1,0)); flange((SX-13.2,PY,FZ),(1,0,0),R3); flange((SX-10.8,PY,FZ),(1,0,0),R3) if 0 else None; inline(PX_,PY,FZ); flexj((PX_+14,PY,FZ),(1,0,0),R3,5.4); P=Part('sp'); P.cyl(PY,FZ,PX_+17,SX-13.2,R3,steelp,axis='x',seg=32); P.cyl(PY,FZ,LX+1,PX_-28.6,R3,steelp,axis='x',seg=32) if 0 else None; P.done()
    flexj((PX_-14,PY,FZ),(1,0,0),R3,5.4); check((PX_-20.6,PY,FZ),(1,0,0),R3); butterfly((PX_-24.9,PY,FZ),(1,0,0),R3,(0,1,0)); flange((PX_-27.5,PY,FZ),(1,0,0),R3)
    # riser and the supply main to the building, out through the left wall
    pipe([(PX_-28.1,PY,FZ),(LX,PY,FZ),(LX,YS,FZ),(-12,YS,FZ)],R3,T3,wins=((1,10,36),(1,44,64),(2,12,32),(2,71,95)),seams=0)
    # return main behind it, from the left wall to the boilers
    mx=125; pipe([(-12,YB,BZ),(mx-5.8,YB,BZ)],R3,T3,wins=((0,21,49),(0,82,127)),seams=0); hmeter(mx,YB,BZ); m0=mx+5.8; pipe([(m0,YB,BZ),(r2,YB,BZ),(r2,YB-5,BZ)],R3,T3,wins=((0,134.4-m0,158-m0),(0,170-m0,214-m0),(0,238-m0,288-m0),(0,r1+8-m0,r1+54-m0)),seams=0); sensor_well((51,YB,BZ+R3+T3-.2),(0,-.3,1),.5); P=Part('te2'); P.cyl(r1,BZ,YB-6,YB-3.4,R2+T2+.6,pvc,axis='y',seg=36); P.cyl(r2,BZ,YB-6.4,YB-4.6,R2+T2+.6,pvc,axis='y',seg=36); P.done()
    # bypass between the two mains
    bx,by=58,78; pipe([(bx,YS-3,FZ),(bx,YS-8,FZ)],R2,T2,seams=0); pipe([(bx,YS-18,FZ),(bx,by-12,FZ),(bx,by-12,BZ),(bx,YB-3,BZ)],R2,T2,wins=((0,1.6,16),),seams=0); m=YS-13; flange((bx,m-3,FZ),(0,1,0),R2*1.15); flange((bx,m+3,FZ),(0,1,0),R2*1.15); butterfly((bx,m,FZ),(0,1,0),R2*1.15,(0,0,1)); act((bx,m,FZ+3.4),'dialb',.9)
    # supply of the baseboard: from the main back to the wall and up. A shutoff valve belongs to it
    tube([(9,YS+2,FZ),(9,YS+6.6,FZ),(9,YS+6.6,2.9),(9,FL+2,2.9)],cop,R1,1.8)
    # sensor for the difference of both pressures, on the left wall
    P=Part('dps'); P.box(.2,64,60,4,76,70,lgray,.5,3); P.box(3.8,69,62,4.3,74,68,black,.1); [P.cyl(2.2,z,76,78,.6,brs,axis='y',seg=12) for z in (62.4,67.6)]; P.done(); tube([(2.2,78,67.6),(2.2,86,67.6),(2.2,98,FZ-1),(2.2,YS-3,FZ)],cop,.32,2); tube([(2.2,78,62.4),(2.2,82,62.4),(2.2,84,BZ+2),(2.2,YB-3,BZ)],cop,.32,2)
    # expansion tank with its pipe to the separator, fill valve with regulator
    tx,tz=228,26; P=Part('tank'); red2=mat('tankc','#a8322a',.4); turned(P,[(6.4,0),(6.4,.5),(6,.8),(6,4),(8,6)],black,'y',tx,tz); turned(P,[(.1,4.6),(4.4,5.2),(7,7.2),(8,10),(8,46),(7,49),(4.4,51),(.1,51.6)],red2,'y',tx,tz); P.cyl(tx,tz,51,54,.8,brs,axis='y',seg=14); P.done(); tube([(tx,53,tz),(tx,62,tz),(SX,62,tz),(SX,62,FZ-6),(SX,PY+12,FZ-3)] if 0 else [(tx,53,tz),(tx,64,tz),(tx-14,64,tz),(tx-14,64,FZ-8),(SX+1,PY+13,FZ-3)],steelp,.6,3); ball_valve((tx,59,tz),(0,1,0),.6,(0,0,1))
    fx,fy=214,72; tube([(fx+25,YR,3.6),(fx+25,fy,3.6),(fx,fy,3.6),(fx,64,3.6),(fx,64,tz)],cop,.55,1.6); ball_valve((fx+25,84,3.6),(0,1,0),.6,(0,0,1)); P=Part('rpz'); P.cyl(fy,3.6,fx+9,fx+21,1.25,brz,axis='x',seg=24); [P.cyl(fx+a,3.6,fy,fy+2.4,.8,brz,axis='y',seg=16) for a in (12,18)]; P.cyl(fx+15,3.6,fy-3.4,fy,1.5,brz,axis='y',seg=24); [P.box(fx+a-1,fy-1.4,2.2,fx+a+1,fy+1.4,5,brz,.2) for a in (9,21)]; P.cyl(fx+4.4,3.6,fy-1.3,fy+1.3,1.3,brz,axis='y',seg=24); P.cyl(fx+4.4,3.6,fy+1.3,fy+4.2,1.4,brs,axis='y',seg=24,r2=.8); P.cyl(fx+4.4,3.6,fy+4.2,fy+5.4,.35,steel,axis='y',seg=10); P.done(); label('fill',(fx+25,97,3.6),(0,-1,0),.62,6,(0,.1,1)) if 0 else None; SPOT['fill']=[fx,fy,5]
    # what belongs in a boiler room: emergency switch for the burners and an alarm for carbon monoxide
    P=Part('safe'); P.box(162,58,.4,168,66,2.4,accent,.3,3); P.box(164.2,60,2.3,165.8,63.6,3.4,white,.2); P.done(); decal('estop',162.4,64.1,2.45,5.2); P=Part('co'); P.box(162,72,.4,168.4,77,2.2,white,.7,3); P.cyl(165.2,74.6,2.1,2.4,1.2,mgray,axis='z',seg=20); P.done(); decal('co',162.6,72.5,2.45,2.2)
    # instruments
    q=(math.sin(rad(YAW))*.6,0,1); gauge((RX-11,PY+R3+1,FZ),q,3.8,'pgauge',4); SPOT['gauge']=[RX-11,PY+R3+1+4+3.61,FZ+1.15]; sensor_well((RX+R3+T3-.2,70,FZ),(1,0,.15),.5); tv((RX,84,FZ+R3+T3-.2)); sensor_well((244,YB,BZ+R3+T3-.2),(0,-.3,1),.5); SPOT['supply']=[RX+6,70,FZ+1]; SPOT['back']=[244,YB-1.4,BZ+7]
    for x in (45,110,163,262,350): clevis((x,YB,BZ),R3+T3,YR,(1,0,0))
    for x in (49.5,88,250,330,398): clevis((x,YS,FZ),R3+T3,YR,(1,0,0))
    # gas main
    tube([(X1,114,101),(BX[0]+BW+1.6,114,101)],gasy,1.05,2,'gasm'); [clevis((x,114,101),1.2,YR,(1,0,0)) for x in (330,430)]; P=Part('gt'); [P.cyl(x+BW+1.6,101,111.6,113,1.5,gasy,axis='y',seg=20) for x in BX]; P.cyl(114,101,BX[0]+BW+.2,BX[0]+BW+3,1.5,gasy,axis='x',seg=20); P.done()
def hmeter(x,y,z):
    """Magnetic flow meter: flanged body, below it a transmitter with a display to the viewer"""
    b=mat('fmc','#2f5f86',.4); [flange((x+s*4.9,y,z),(1,0,0),R3) for s in (-1,1)]; P=Part('fm'); P.cyl(y,z,x-4.2,x+4.2,R3*1.1,shellc,axis='x',seg=40); turned(P,[(R3*1.1,x-2.7),(R3*1.75,x-2.3),(R3*1.75,x+2.3),(R3*1.1,x+2.7)],b,'x',y,z); P.cyl(x,z,y-7.4,y-2.6,.9,b,axis='y',seg=18); c=y-11.2; P.cyl(x,c,z-3,z+3.4,4.1,b,axis='z',seg=40); P.cyl(x,c,z+3.4,z+4.3,4.35,b,axis='z',seg=40); P.cyl(x,c,z+4.2,z+4.45,3.5,black,axis='z',seg=40); P.done(); SPOT['fm']=[x,c,z+4.55]; whip([(x+3.2,c-2.4,z-1),(x+5,c-6,z-6),(x+6.4,c-14,8),(x+9,c-19,5)],.35,cwire) if 0 else None
def tv(p):
    """Thermometer on an upright pipe: the well goes in level, the glass stands"""
    x,y,z=p; P=Part('tv'); P.cyl(x,y,z,z+2.6,.75,brs,axis='z',seg=16); P.box(x-1.1,y-1.2,z+2.2,x+1.1,y+9.4,z+4,blk,.4,3); P.done(); face_at('thermo',(x,y+4.6,z+4.05),(0,0,1),1.75)
def inline(x,y,z):
    """Vertical in-line pump: suction from the right, motor on top"""
    P=Part('pp'); P.cyl(x,z,y-7.6,y-6.4,.8,brs,axis='y',seg=6,smooth=False); P.done(); V=Part('vol'); turned(V,[(.1,y-6.6),(5,y-6),(7.2,y-3.6),(7.6,y),(7.2,y+3),(5.6,y+4.4),(5.6,y+5)],pumpc,'y',x,z,56); V.cyl(y,z,x-9,x+9,R3*1.25,pumpc,axis='x',seg=36); turned(V,[(7,y+5),(7,y+6.4),(4.4,y+6.8),(4.2,y+7.4)],pumpc,'y',x,z,56); turned(V,[(4.2,y+7.4),(4.2,y+13.2)],pumpc,'y',x,z,40,132,368); turned(V,[(3.7,y+13.2),(3.7,y+7.4)],pumpc,'y',x,z,40,132,368); turned(V,[(4.2,y+13.2),(5.4,y+13.6),(5.4,y+14.6)],pumpc,'y',x,z,56); disc(V,4.1,y+7,y+7.5,pumpc,'y',x,z); disc(V,4.1,y+13.1,y+13.5,pumpc,'y',x,z); bolts(V,6.2,8,y+6.4,y+7.2,.5,'y',x,z); V.done(); [flange((x+s*9.4,y,z),(1,0,0),R3) for s in (-1,1)]
    P=Part('cpl'); P.cyl(x,z,y+7,y+14,.9,inox,axis='y',seg=20); P.cyl(x,z,y+8.2,y+12.4,2,steel,axis='y',seg=28); P.cyl(x,z,y+10.1,y+10.5,2.3,black,axis='y',seg=28); P.done(); M=Part('mot'); mr=5.2; turned(M,[(5.8,y+14.6),(5.8,y+15.8),(mr-.4,y+16.2),(mr-.4,y+29),(mr,y+29.2),(mr,y+32),(mr-1.2,y+33),(.1,y+33.2)],motorm,'y',x,z,48)
    for k in range(30):
        a=rad(k*12); old=set(M.bm.verts); M.box(x+mr-.6,y+16.6,z-.1,x+mr+.5,y+28.6,z+.1,motorm,0); bmesh.ops.rotate(M.bm,cent=v(x,0,z),matrix=Matrix.Rotation(-a,3,'Z'),verts=[q for q in M.bm.verts if q not in old])
    M.box(x+1,y+19,z+mr-1,x+6.4,y+25,z+mr+2.4,motorm,.4,3); M.done(); SPOT['cpl']=[x,y+10.3,z]; whip([(x+6.4,y+23,z+mr+1),(x+9,y+24,z+mr+1),(x+10.6,y+29,z+mr-1),(x+10.6,y+36,z+2),(x+10.6,y+44,z)],.55)
def controls():
    P=Part('bas'); x,y=126,42; P.box(x,y,.4,x+27,y+37,8,lgray,.6,3); P.box(x+.6,y+.6,7.8,x+26.4,y+36.4,8.7,mat('door2','#c9ced1',.45,.1),.5,3); P.cyl(x+24,y+18,8.5,9.5,.9,black,axis='z',seg=20); [P.box(x-.4,y+q,6,x+.5,y+q+4,8.6,black,.2) for q in (5,27)]; [P.cyl(x+a,y+32,8.5,9.3,1.1,black,axis='z',seg=24) for a in (6,21)]; P.done(); SPOT['bas']=[x,y,8.9]; decal('plc',x+4.5,y+6.4,8.85,18); emt([(x+13,y+37,4),(x+13,YR,4)],.8,None,(),50)
    x,y=82,44; P=Part('vfd'); P.box(x,y,.5,x+15,y+34,9,slate,.6,3); P.box(x+.5,y+.5,8.8,x+14.5,y+33.5,9.7,mat('vfdc','#d9dddf',.42),.5,3); P.box(x+2.4,y+17,9.5,x+12.6,y+30,10.3,black,.5,3); [P.box(x+1.6+i*1.5,y+2,9.6,x+2.4+i*1.5,y+7,9.9,slate,.15) for i in range(8)]; P.done(); SPOT['vfd']=[x,y,10.4]; decal('vfdh',x+2,y+9,9.8,11); emt([(x+7.5,y+34,5),(x+7.5,YR,5)],.9,None,(),50); emt([(x+12,y+34,5),(x+12,YR-6,5),(x+12,YR-6,30)],.8,5,(),50); emt([(PX_+10.6,YR,88),(PX_+10.6,75,88)],.8,None,(),50)
    # outside air sensor in its shield on the outside wall, one light strip in the boiler room
    P=Part('oat'); ox,oy,oz=WX1+.3,FL+76,112; P.box(ox-.2,oy-1.6,oz-1.6,ox+3,oy+1.6,oz+1.6,white,.3); [P.cyl(ox+6,oz,oy-5+q*2,oy-4+q*2,3.4-.12*abs(q-2.5),white,axis='y',seg=36,r2=2.6) for q in range(6)]; P.cyl(ox+6,oz,oy-4,oy+7,1,white,axis='y',seg=16); P.done(); SPOT['oat']=[ox+6,oy,oz+3]
def signs():
    F=(math.sin(rad(YAW))*.8,.1,1); W=(0,.1,1)
    label('hws',(322,YS,FZ),(-1,0,0) if 0 else (1,0,0),R3+T3,14,W) if 0 else None
def flow_label(n,p,d,w,front):
    """The arrow of a label shows the way of the water: d points there"""
    label(n,p,d,R3+T3,w,front)
def snow():
    P=Part('snow'); rnd=random.Random(3)
    def cover(x0,x1,y,z0,z1,h,step=8):
        nx,nz=int((x1-x0)/step),int((z1-z0)/step); V=[[P.bm.verts.new(v(x0+(x1-x0)*i/nx,y+(h*(.75+.45*rnd.random()) if 0<i<nx and 0<j<nz else h*.55),z0+(z1-z0)*j/nz)) for j in range(nz+1)] for i in range(nx+1)]; f=[P.bm.faces.new((V[i][j],V[i+1][j],V[i+1][j+1],V[i][j+1])) for i in range(nx) for j in range(nz)]; P._finish(f,snowm,True); bmesh.ops.recalc_face_normals(P.bm,faces=f); P.box(x0,y,z1-.4,x1,y+h*.56,z1+.2,snowm,.3); P.box(x1-.4,y,z0,x1+.2,y+h*.56,z1,snowm,.3)
    cover(-13,WX1+1.8,TOP+1.2,-1,D+1.2,4); cover(WX1+2,X1,FL+.1,0,D+.3,3.4)
    for i in (0,1): x0=BX[i]; P.cyl(x0+25,56,FL+28,FL+29,2.4,snowm,axis='y',seg=20) if 0 else None
    P.done()
for f in (building,room,baseboard,lambda:boiler(0),lambda:boiler(1),mains,controls): f()
flow_label('hwsl',(38,YS,FZ),(1,0,0),14,(0,.1,1)); flow_label('hwsl',(356,YS,FZ),(1,0,0),14,(0,.1,1)); flow_label('hwr',(176,YB,BZ),(1,0,0),14,(0,.1,1)); label('gasl',(354,114,101),(1,0,0),1.05,9,(0,-.3,1))
if SNOW: snow()
# ---------------------------------------------------------------- light and camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=float(args.get('sky',.95))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-160,560,680),(200,120,60),300,float(args.get('key',34000)),'#fff6ea'); area((760,260,640),(240,90,50),340,float(args.get('fill',17000)),'#f1f6fb')
for p,t,s,e in (((110,118,94),(110,0,70),26,520),((330,118,120),(330,0,100),26,620),((98,CL-2,80),(98,FL,60),70,700)): q=area(p,t,s,e*float(args.get('room',1)),'#fffaf0',110); q.visible_camera=False; q.visible_glossy=False
if not CLOSED:
    for x in BX: q=area((x+BW/2,46,150),(x+BW/2,34,88),30,float(args.get('ins',520)),'#ffffff',50); q.visible_camera=False; q.visible_glossy=False
    q=area((106,FL+22,30),(106,TY,TZ),120,120,'#ffffff',12); q.visible_camera=False; q.visible_glossy=False
DIST=1900; TX_,TY_,TZ_=float(args.get('cx',208)),float(args.get('cy',107.5)),70
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=rad(YAW),rad(PITCH)
o.location=v(TX_+DIST*math.sin(a)*math.cos(b),TY_-DIST*math.sin(b),TZ_+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX_,TY_,TZ_)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',460)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',476)); c.clip_end=2000; c.clip_start=1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=6; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
bpy.context.view_layer.update()
if 'crop' in args: q=[float(k) for k in args['crop'].split(',')]; r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
def camera():
    import numpy as np
    A=[]
    for p in [(x,y,z) for x in (0,200,440) for y in (0,120,230) for z in (0,70,140)]: q=w2c(sc,o,v(*p)); X,Y=q.x*FW,(1-q.y)*FH; h=[*p,1]; A.append([*h,0,0,0,0,*[-X*k for k in h]]); A.append([0,0,0,0,*h,*[-Y*k for k in h]])
    M=np.linalg.svd(np.array(A))[2][-1].reshape(3,4); return (M/M[2,3]).tolist()
RUNS=[]
if PASS=='base':
    for p,q,r_ in fittings.WINS:
        u=(Vector(q)-Vector(p)).normalized(); RUNS.append([tuple(p),tuple(q),r_,visible(sc,o,Vector(p)+u*1.9,Vector(q)-u*1.9,r_*.7,r_+.15)])
    e=SPOT['element']; SPOT['fins']=[k for k in visible(sc,o,(e[0]+1,e[1],e[2]),(e[3]-1,e[1],e[2]),1.8,.25)]
    x0,y0,z0,x1,y1=SPOT['win']; SPOT['winx']=visible(sc,o,(x0,(y0+y1)/2+8,z0),(x1,(y0+y1)/2+8,z0),2,2.2)
json.dump({'M':camera(),'spot3':SPOT,'runs':RUNS},open(HERE+'out/scene-'+PASS+'.json','w'))
sc.render.filepath=os.path.abspath(OUT)
if 'norender' in args: sys.stdout.flush(); os._exit(0)
print('objects',len(bpy.data.objects)); bpy.ops.render.render(write_still=True)
