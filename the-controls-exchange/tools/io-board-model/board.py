# The input and output board at one scale, every measure in inches: a plywood training board on strut posts with a controller, real sensors, a relay, a fan and a damper, and a bench with beaker, multimeter, laptop and tablet.
# Own design; the sizes follow common unit controllers, sensors and actuators, no maker's product is copied.
# board.py pass=base px=.. spp=.. out=..    pass=offt|offp|offv|offs|offr|offd|open|short|swapt|strand|jumper area=<pass>    seq=fan|damper      camera, areas and the ways of the cables go to out/scene-<pass>.json
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import kit; from kit import *; from parts import *; from solids import *; import fittings; from fittings import *; import time
from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PASS=args.get('pass','base'); PX=int(args.get('px',1000)); SPP=int(args.get('spp',24)); OUT=args.get('out','out/'+PASS+'.png'); SEQ=args.get('seq'); sc=bpy.context.scene; random.seed(7); SPOT={}
YAW,PITCH,DIST=float(args.get('yaw',-6)),float(args.get('pitch',9)),float(args.get('dist',78)); rad=math.radians
# ---------------------------------------------------------------- materials
wallm=mat('wallm','#cfd3d2',.8,bump=.1,bscale=60); steelx=mat('steelx','#c3c8cb',.24,1); shaftm=mat('shaftm','#a9afb3',.35,1,bump=.1,bscale=90); galv=mat('galvx','#aeb5b9',.42,.85,bump=.05,bscale=40); galvi=mat('galvi','#8d9599',.5,.7)
offw=mat('offw','#e4e6e5',.42,bump=.03,bscale=300); lgray=mat('lgrayx','#c5cbcf',.42,bump=.03,bscale=300); slate=mat('slate','#39434b',.42,bump=.04,bscale=300); char=mat('char','#23282c',.45,bump=.05,bscale=300); blackx=mat('blackx','#141618',.38,bump=.03,bscale=300); glassb=mat('glassb','#07090b',.08,coat=1); lcd=mat('lcd','#0c1418',.15); lcdg=mat('lcdg','#aebfa9',.25); lens=mat('lens','#aab2b6',.25,coat=.5)
greenp=mat('greenp','#2f8a3c',.42); orangep=mat('orangep','#d9691c',.42); blackt=mat('blackt','#1d2023',.45); hole=mat('hole','#0a0b0c',.9); redm=mat('redm','#c22a22',.4); redh=mat('redh','#a8261d',.6,bump=.06,bscale=160); lamin=mat('lamin','#5a6065',.5,.7,bump=.4,bscale=300); coilm=mat('coilm','#c9a03a',.5)
ww=mat('ww','#eceded',.45); wb=mat('wb','#1b1d1f',.45); wr=mat('wr','#c42d23',.42); wg=mat('wg','#2b8f3c',.42); wy=mat('wy','#d9b326',.45); wblue=mat('wblue','#2063c4',.4); jack=mat('jack','#dcdfe0',.5,bump=.03,bscale=200); jackg=mat('jackg','#8b9399',.5); cord=mat('cord','#1a1c1e',.6); silic=mat('silic','#dfe6e6',.18,coat=.6); cop=mat('copx','#c67f4e',.3,1); tiem=mat('tiem','#f2f2f0',.5); bulbm=mat('bulbm','#26292c',.55,bump=.05,bscale=200)
matm=mat('matm','#33566b',.62,bump=.12,bscale=200); benchm=mat('benchm','#8f979c',.5,bump=.06,bscale=90); benche=mat('benche','#2a2e31',.6); keyg=mat('keyg','#aab2b8',.5); keyy=mat('keyy','#e0ae2a',.45); knob=mat('knob','#3a4249',.5); alu=mat('alu','#b9bfc3',.34,.8,bump=.03,bscale=300); blade2=mat('blade2','#3f474e',.36,bump=.04,bscale=200); acry=mat('acry','#e9f0f2',.05,trans=.0,alpha=.07,coat=1); acryl=mat('acryl','#f3f6f6',.15,coat=.6); glassx=mat('glassx','#dcebf0',.04,alpha=.26,coat=1); bladem=mat('bladem','#c5cbce',.3,.9,bump=.05,bscale=40); seal=mat('seal','#17191a',.7)
# ---------------------------------------------------------------- measures
W0,W1,BY0,BY1=0,38.4,6.1,21.3; CX0,CX1,CY0,CY1,CZ=14.2,20.95,12.3,18.3,2.2; P=.25                                  # board, controller, pitch of its terminals
KEYS='tpvsrd'; TX={'t':CX0+.35,'p':CX0+1.4,'v':CX0+2.45,'s':CX0+3.5,'r':CX0+4.55,'d':CX0+5.6}; TY,TZ=CY0+.15,.95                 # first pole of every plug; the wires go in at TY
POLES={k:[TX[k]+i*P for i in range(3 if k=='d' else 2)] for k in KEYS}
FX,FY,FR=26.2,10.1,2.75                                                                                              # fan
HX,HY,HZ=33.9,10.25,3.75                                                                                              # hub of the damper shaft
BX,BZ,BR,B0,B1=3.2,9.6,1.75,.28,4.1                                                                                   # beaker: center, radius, floor and level of the water
D=Part('mini')
def screw(x,y,z,r=.16,m=None): Q=Part('scr'); Q.cyl(x,y,z,z+r*.5,r,m or steelx,seg=16); Q.box(x-r*.75,y-r*.13,z+r*.42,x+r*.75,y+r*.13,z+r*.56,hole,0); Q.done()
def room():
    Q=Part('wall'); Q.box(-60,-40,-5.2,110,70,-4.2,wallm,0); Q.done()
    Q=Part('bench'); Q.box(-40,-1.35,-4.2,90,-.02,15.6,benchm,.1); Q.box(-40,-1.5,15.5,90,.04,16,benche,.12); Q.box(-.6,-.02,1.9,39,.06,14.9,matm,.05); Q.done()
def post(x):
    channel((x,0,-1.6),(x,22.4,-1.6),(0,0,1)); Q=Part('foot'); Q.box(x-1.5,0,-3.2,x+1.5,.22,.6,galvp,.06); Q.box(x-.8,.2,-2.5,x+.8,3,-2.32,galvp,.05); [Q.cyl(x+s,z,.2,.42,.24,inox,axis='y',seg=6,smooth=False) for s in (-1.1,1.1) for z in (0,-2.6)]; Q.done()
def board():
    Q=Part('ply'); ply=image_mat('wood',.55); edge=mat('edge','#b98f5c',.6,bump=.3,bscale=90)
    Q.box(W0,BY0,-.75,W1,BY1,-.02,edge,.05); Q.done(); decal('wood',W0+.02,BY0+.02,.0,W1-.04,rough=.42)
    for x in (.7,W1/2,W1-.7):
        for y in (BY0+.6,BY1-.55): screw(x,y,.0,.2)
def plug(Q,x,y,z,n,m,p=P,h=.55,d=.5):
    y0,y1=y,y+h; Q.box(x-p*.55,y0,z-d/2,x+p*(n-1)+p*.55,y1,z+d/2,m,.02)
    for i in range(n): q=x+i*p; Q.cyl(q,y+h*.62,z+d/2-.02,z+d/2+.014,p*.32,steelx,seg=14); Q.box(q-p*.25,y+h*.62-.014,z+d/2,q+p*.25,y+h*.62+.014,z+d/2+.024,hole,0); Q.box(q-p*.3,y+h*.08,z+d/2-.03,q+p*.3,y+h*.34,z+d/2+.006,hole,0)
def w(pts,m,r=.045): return wire(pts,m,r)
def led(x,y,z,r=.065,k=None): D.cyl(x,y,z-.02,z+.04,r,lens,seg=12); SPOT.update({k:(x,y,z+.05)} if k else {})
def box4(x,y,s=4.0,d=2.1,cover=True,m=None):
    """a square steel box with its cover"""
    Q=Part('box4'); Q.box(x,y,0,x+s,y+s,d,m or galv,.18,3); 
    if cover: Q.box(x-.04,y-.04,d-.02,x+s+.04,y+s+.04,d+.07,galv,.12,2); [Q.cyl(x+a,y+b,d+.06,d+.14,.15,steelx,seg=14) for a,b in ((.35,.35),(s-.35,s-.35))]
    for a in (.33,.67): Q.cyl(y+s*a,d*.5,x-.03,x+.02,.44,galvi,axis='x',seg=24); Q.cyl(y+s*a,d*.5,x+s-.02,x+s+.03,.44,galvi,axis='x',seg=24)
    Q.done()
def connector(x,y,z,s=-1,r=.42):
    Q=Part('con'); Q.cyl(x,z,min(y,y+s*.3),max(y,y+s*.3),r*1.25,galvp,axis='y',seg=8,smooth=False); Q.cyl(x,z,min(y+s*.28,y+s*.85),max(y+s*.28,y+s*.85),r,galvp,axis='y',seg=22); Q.done()
def tie(x,y,z=.16,up=False,r=.22):
    """a cable tie on its glued base"""
    Q=Part('tie'); Q.box(x-.36,y-.36,0,x+.36,y+.36,.09,tiem,.03)
    if up: Q.box(x-r-.03,y-.07,.05,x+r+.03,y+.07,z+r+.03,tiem,.05); Q.box(x+r-.02,y-.1,z,x+r+.14,y+.1,z+.2,tiem,.03)
    else: Q.box(x-.07,y-r-.03,.05,x+.07,y+r+.03,z+r+.03,tiem,.05); Q.box(x-.1,y+r-.02,z,x+.1,y+r+.14,z+.2,tiem,.03)
    Q.done()
# ---------------------------------------------------------------- the controller
def controller():
    x0,x1,y0,y1,z=CX0,CX1,CY0,CY1,CZ; Q=Part('ctl'); Q.box(x0,y0,.12,x1,y1,1.05,lgray,.08); Q.box(x0+.12,y0+1.55,.95,x1-.12,y1-.9,z,slate,.2,3); Q.box(x0+.3,y0+1.85,z-.03,x1-.3,y0+1.91,z+.012,lgray,0)
    for a,n in ((x0+.45,8),(x0+2.75,8),(x0+5.0,6)):                                                                    # the upper row stays free
        Q.box(a-.14,y1-.5,.7,a+(n-1)*.2+.14,y1+.02,1.12,greenp,.02); [Q.cyl(a+i*.2,y1-.3,1.1,1.135,.062,steelx,seg=12) for i in range(n)]; [Q.box(a+i*.2-.06,y1-.14,1.1,a+i*.2+.06,y1-.03,1.13,hole,0) for i in range(n)]
    for k in KEYS: plug(Q,TX[k],TY,TZ,3 if k=='d' else 2,blackt if k=='v' else orangep if k in 'rd' else greenp)
    jx,jy=x0+1.27,y0+1.13; Q.box(jx-.02,jy,1.0,jx+.52,jy+.2,1.14,blackt,.01); [Q.cyl(jx+.07+i*.18,jy+.1,1.1,1.36,.024,steelx,seg=8) for i in range(3)]; a=jx+(.16 if PASS=='jumper' else -.02); Q.box(a,jy+.0,1.12,a+.36,jy+.2,1.42,wblue,.03); Q.done()   # the jumper: left mA, right V
    decal('ctl',x0+.4,y1-2.45,z+.03,4.2); decal('ctll',x1-1.05,y0+2.15,z+.03,.92)
    for i,k in enumerate(('pw','al','ry')): led(x1-1.17,y0+3.27-i*.306*1.2,z+.01,k=k)
    decal('rows',x0+.0,y0+.76,1.06,6.75); SPOT['jump']=(jx+.25,jy+.1,1.45); [SPOT.update({k+str(i):(q,TY+.34,TZ+.28)}) for k in KEYS for i,q in enumerate(POLES[k])]
    for a in (x0+.3,x1-.3): screw(a,y1-.7,1.05,.11)
# ---------------------------------------------------------------- the cables: a jacket on the board, the open wires in front of the plug
COLS={'t':(ww,wb),'p':(wr,ww),'v':(wr,wb),'s':(ww,wb),'r':(ww,wb),'d':(ww,wb,wr)}; WAYS={}
def cableend(k):
    """the last inch below the plug; a wire that is taken off hangs beside it"""
    x=sum(POLES[k])/len(POLES[k]); yj=TY-1.05; z=.5; off=PASS=='off'+k; loose={'t':(0,),'p':(1,),'v':(0,),'s':(0,),'r':(0,),'d':(0,1,2)}[k] if off else ()
    n=len(COLS[k])
    for i,(q,m) in enumerate(zip(POLES[k],COLS[k])):
        j=x+(i-(n-1)/2)*.07
        if i in loose:
            s=-1 if i==0 else 1 if i==n-1 else .1; e=(q+s*(.2+.06*(k=='d')),TY-.3-.1*(i==1),TZ+.55); w([(j,yj-.1,z),(j+s*.05,yj+.25,z+.25),(q+s*.17,TY-.62,TZ+.35),e],m,.05); w([e,(e[0]+s*.03,e[1]+.17,e[2]+.05)],cop,.03)
        else: w([(q,TY+.05,TZ),(q,TY-.18,TZ+.02),((q+j)/2,TY-.6,TZ*.7+.2),(j,yj+.12,z+.05),(j,yj-.1,z)],m,.05)
    return (x,yj,z)
def run(k,pts,m=jack,r=.115,bend=.5):
    a=cableend(k); path=[*pts,(a[0],pts[-1][1],.2),(a[0],a[1]-.5,.3),a]; tube(path,m,r,bend,'c'+k,4); WAYS[k]=[[round(c,2) for c in p] for p in [*fillet(path,bend),[sum(POLES[k])/len(POLES[k]),TY-.05,TZ]]]
def cables():
    top=(BX+1.35,6.9,BZ-1.2)
    if PASS in ('open','short'): hurt()
    else: run('t',[(BX+1.02,5.9,BZ-.2),(BX+1.3,7.4,BZ-1.6),(6.4,7.7,4.4),(9.5,7.2,.6),(10.4,7.2,.2)])
    run('p',[(2.6,8.55,.8),(2.6,7.9,.5),(3.2,7.75,.2),(9.4,7.75,.2),(10.8,7.75,.2)])
    run('v',[(8.0,16.1,1.0),(8.0,15.3,.9),(8.9,14.8,.3),(12.3,14.8,.2),(12.9,14.2,.2),(12.9,8.9,.2),(13.5,8.3,.2)],jackg,.125)
    run('s',[(32.4,16.1,1.2),(32.4,15.1,.8),(31.8,14.55,.25),(22.7,14.55,.2),(22.1,13.9,.2),(22.1,8.9,.2),(21.5,8.3,.2)])
    run('r',[(23.4,16.0,1.0),(23.4,15.5,.8),(22.9,15.15,.3),(21.95,15.0,.2),(21.55,14.4,.2),(21.55,8.35,.2),(21.0,7.75,.2)])
    run('d',[(36.45,17.0,.75),(36.6,17.55,.4),(37.4,17.6,.2),(37.95,17.0,.2),(37.95,7.2,.2),(37.4,6.65,.2)],jackg,.13)
    for x,y,u in ((13.4,7.75,0),(16.6,7.75,0),(20.2,7.75,0),(6.3,7.75,0),(12.9,11.6,1),(21.8,11.6,1),(37.95,16.0,1),(26.2,14.55,0),(29.9,6.65,0)): tie(x,y,.2,u,{13.4:.66,16.6:.66,20.2:.66,21.8:.42}.get(x,.2))
def hurt():
    """the cable of the thermistor with a wound at x 9 to 11: broken wire, or both wires bare and touching"""
    a=cableend('t'); y,z=7.2,.24; x0,x1=8.7,10.9; tube([(BX+1.02,5.9,BZ-.2),(BX+1.3,7.4,BZ-1.6),(6.4,7.7,4.4),(8.1,y,.6),(x0,y,z)],jack,.115,.5,'ct',4); path=[(x1,y,z),(a[0],y,.2),(a[0],a[1]-.5,.3),a]; tube(path,jack,.115,.5,'ct',4)
    WAYS['t']=[]
    if PASS=='open': w([(x0,y+.03,z),(x0+.5,y+.16,z+.15),(x0+.85,y+.42,z+.35)],ww,.055); w([(x1,y+.03,z),(x1-.5,y+.1,z+.15),(x1-.85,y-.2,z+.4)],ww,.055); w([(x0+.85,y+.42,z+.35),(x0+.98,y+.52,z+.4)],cop,.035); w([(x1-.85,y-.2,z+.4),(x1-.98,y-.28,z+.45)],cop,.035); w([(x0,y-.04,z),(9.8,y-.16,z+.1),(x1,y-.04,z)],wb,.055)
    else:
        for m,s in ((ww,1),(wb,-1)): w([(x0,y+.04*s,z),(x0+.4,y+.16*s,z+.12),(9.55,y+.05*s,z+.2)],m,.055); w([(10.05,y+.05*s,z+.2),(x1-.4,y+.16*s,z+.12),(x1,y+.04*s,z)],m,.055); w([(9.53,y+.05*s,z+.2),(9.8,y+.01*s,z+.24),(10.07,y+.05*s,z+.2)],cop,.045)
# ---------------------------------------------------------------- inputs
def probe():
    a,b=(BX-.35,1.0,BZ+.1),(BX+.98,5.7,BZ-.15); tube([a,b],steelx,.13,None,'pr'); tube([(BX+.86,5.3,BZ-.13),(BX+1.02,5.9,BZ-.17)],seal,.17,None,'pr'); SPOT['probe']=a
    Q=Part('clip'); Q.box(BX+BR-.55,4.85,BZ-.5,BX+BR+.12,5.05,BZ+.2,steelx,.04); Q.done()
def beaker():
    Q=Part('beak'); prof=[(BR-.12,.06),(BR,.16),(BR,4.95),(BR+.1,5.1),(BR+.06,5.12),(BR-.08,4.95),(BR-.08,.22),(.02,.16)]; turned(Q,prof,glassx,'y',BX,BZ,96); Q.done(); me=decal('beaker',-1.1,1.0,BR+.02,2.2); q=me.data
    for vt in q.vertices: x=vt.co.x/S; h=vt.co.z/S; a=x/BR; vt.co=v(BX+(BR+.02)*math.sin(a),h,BZ+(BR+.02)*math.cos(a))
def transmitter():
    x0,x1,y0,y1=1.35,3.85,8.75,13.5; Q=Part('trn'); Q.box(x0,y0,0,x1,y1,1.0,offw,.18,3); Q.box(x0+.3,y1-2.12,.96,x1-.3,y1-1.08,1.03,blackx,.05); Q.box(x0+.36,y1-2.05,1.0,x1-.36,y1-1.15,1.045,lcdg,0); Q.box(x0+.5,y0+.62,.98,x1-.5,y0+1.45,1.2,blackt,.04)
    for q in (x0+.94,x0+1.56): Q.cyl(q,y0+1.05,1.18,1.25,.2,steelx,seg=20); Q.box(q-.16,y0+1.03,1.24,q+.16,y0+1.07,1.27,hole,0)
    Q.cyl(2.6,.55,y0-.35,y0+.05,.28,blackt,axis='y',seg=8,smooth=False)
    for y in (y1-.9,y1-1.7): Q.cyl(y,.5,x1-.02,x1+.42,.08,brs,axis='x',seg=14); Q.cyl(y,.5,x1+.28,x1+.42,.12,brs,axis='x',seg=14,r2=.07)
    Q.done(); decal('trans',x0+.05,y0+.02,1.012,2.4); SPOT['tlcd']=(x0+.36,y1-1.15,1.06,1.78,.9); SPOT['tp']=(x0+.94,y0+1.05,1.3); SPOT['tm']=(x0+1.56,y0+1.05,1.3); SPOT['tbox']=(x0,y0,x1,y1,1.0)
    a,b=(wr,ww) if PASS!='swapt' else (ww,wr)
    for q,m,j in ((x0+.94,a,-.05),(x0+1.56,b,.05)): w([(q,y0+.92,1.24),(q,y0+.5,1.3),(2.6+j*2,y0+.12,1.15),(2.6+j,y0-.2,.8)],m,.05)
def manometer():
    x0,y0=5.3,8.6; Q=Part('man'); Q.box(x0,y0,0,x0+3.0,y0+6.6,.34,acryl,.1,2); Q.done(); decal('mano',x0,y0,.36,3.0); G=Part('glass'); [screw(x0+1.5,y0+q,.36,.13) for q in (.0+.55+5.45,)]
    for x in (x0+.5,x0+2.5): G.cyl(x,.62,y0+.95,y0+6.2,.2,glassx,axis='y',seg=28); [Q2.box(x-.3,y0+q,.3,x+.3,y0+q+.22,.95,blackt,.05) for q in (1.1,5.6) for Q2 in (G,)]
    G.done(); tube([(x0+.5,y0+1.0,.62),(x0+.5,y0+.45,.62),(x0+2.5,y0+.45,.62),(x0+2.5,y0+1.0,.62)],glassx,.2,.45,'gl'); SPOT['man']=(x0+.5,x0+2.5,y0+3.0,y0+.45,.62,.13)
    # the pressure comes from the bulb on the bench: one tee for the transmitter and the left leg
    t=(4.55,15.6,.55); tube([(x0+.5,y0+6.1,.62),(x0+.5,15.6,.6),t],silic,.14,.4,'si'); tube([t,(4.55,12.6,.5),(4.05,12.6,.5)],silic,.14,.25,'si'); Q=Part('tee'); Q.cyl(4.55,.55,15.2,16.0,.2,offw,axis='y',seg=14); Q.cyl(15.6,.55,4.5,5.0,.2,offw,axis='x',seg=14); Q.done()
    tube([t,(4.55,16.4,.6),(4.55,17.0,.8),(9.75,17.0,1.2),(9.75,7.4,3.6),(9.9,2.0,9.4),(9.9,.55,10.6)],silic,.14,.7,'si') if 0 else tube([t,(4.55,16.4,.6),(8.75,16.4,.6),(8.75,7.6,1.4),(6.3,1.2,10.6),(6.15,.62,11.5)],silic,.14,.8,'si')
    Q=Part('bulb'); turned(Q,[(.02,0),(.45,.05),(.72,.5),(.78,1.1),(.7,1.8),(.4,2.25),(.2,2.4)],bulbm,'z',6.1,.78,40); Q.cyl(6.1,.7,11.2,11.75,.22,steelx,seg=18); Q.done()
    for o in [q for q in bpy.data.objects if q.name.startswith('bulb')]: o.location=v(0,0,11.7)
def currentswitch():
    x0,y0=31.2,16.2; Q=Part('ct'); Q.box(x0,y0,0,x0+2.2,y0+1.0,1.5,blackx,.12,2); Q.box(x0,y0+.95,0,x0+.62,y0+2.55,1.5,blackx,.1,2); Q.box(x0+1.58,y0+.95,0,x0+2.2,y0+2.55,1.5,blackx,.1,2); Q.box(x0,y0+2.5,0,x0+2.2,y0+3.05,1.5,blackx,.12,2); Q.done()
    return x0,y0
# ---------------------------------------------------------------- power
def transformer():
    box4(1.1,16.6,4.0); decal('volts',1.6,17.7,2.18,3.0); connector(3.1,20.6,1.05,1); tube([(3.1,21.3,1.05),(3.1,27,1.05)],galvp,.36,None,'emt'); Q=Part('xf'); x0=5.6
    Q.cyl(18.6,1.05,5.05,5.75,.42,galvp,axis='x',seg=20); Q.box(x0,17.15,.25,x0+2.6,20.0,.95,char,.12,2); Q.box(x0-.02,17.05,.9,x0+2.62,20.1,1.75,lamin,.03); Q.box(x0+.08,17.15,1.7,x0+2.52,20.0,2.5,char,.3,4); [Q.cyl(a,b,1.7,2.05,.1,steelx,seg=6,smooth=False) for a in (x0+.02+.14,x0+2.44) for b in (17.2,19.95)]
    Q.cyl(x0+1.72,17.75,2.45,2.62,.24,steelx,seg=6,smooth=False); Q.cyl(x0+1.72,17.75,2.6,2.7,.16,blackt,seg=20); Q.done(); decal('xf',x0+.22,18.05,2.52,2.2); decal('xfl',x0+.22,17.28,2.52,2.2); SPOT['brk']=(x0+1.72,17.75,2.72); led(x0+.62,17.75,2.5,.08,'psu'); SPOT['xbox']=(1.1,16.6,8.2,20.6,2.2)
    for i,m in enumerate((wr,wb)): w([(7.85+i*.2,17.2,1.3),(7.95+i*.1,16.8,1.35),(7.98+i*.05,16.3,1.1),(7.98+i*.04,15.9,1.0)],m,.05)
    Q=Part('bush'); Q.cyl(7.95,1.3,16.95,17.2,.2,blackt,axis='y',seg=16); Q.done()
# ---------------------------------------------------------------- outputs
def relay():
    box4(24.4,16.1,4.0); x0=22.6; Q=Part('rel'); Q.box(x0,16.75,.2,x0+1.5,19.35,1.95,blackx,.1,3); Q.cyl(18.1,1.05,x0+1.45,24.5,.4,blackx,axis='x',seg=20); Q.cyl(18.1,1.05,24.1,24.4,.52,steelx,axis='x',seg=6,smooth=False); Q.cyl(x0+.75,16.98,1.93,2.0,.1,lens,seg=14); Q.done(); decal('rel',x0+.0,17.12,1.965,1.5); SPOT['rl']=(x0+.75,16.98,2.02); SPOT['relay']=(x0,16.75,x0+1.5,19.35,1.95); decal('volts',25.0,17.2,2.18,2.8)
    for i,m in enumerate((ww,wb)): w([(23.2+i*.2,16.8,.9),(23.25+i*.15,16.4,1.0),(23.34+i*.08,16.05,1.0),(23.36+i*.06,15.8,.95)],m,.05)
    connector(26.4,16.1,1.05,-1); tube([(26.4,15.4,1.05),(26.4,14.0,1.05),(26.4,FY+FR+.32,1.05)],cord,.2,None,'fan'); connector(26.4,FY+FR+.05,1.05,1,.34)
    # the hot wire of the fan leaves the box, goes through the ring and comes back
    x,y=currentswitch(); y1=y+1.72
    for y_ in (y1,y1+1.1-2.0): Q=Part('bush'); Q.cyl(y_,1.05,28.42,28.62,.3,blackt,axis='x',seg=18); Q.done()
    tube([(28.5,y1,1.05),(30.2,y1,1.0),(31.0,y1,.75)],wb,.095,.4,'hot'); tube([(28.5,y1-.9,1.05),(29.2,y1-.9,1.0),(29.9,y1+.35,.95),(31.8,y1+.35,.75)],wb,.095,.4,'hot') if 0 else None
    tube([(31.0,y1,.75),(34.0,y1,.75),(34.4,y1+.0,.75),(34.4,19.85,.75),(29.6,19.85,.8),(29.4,y1-.9,1.0),(28.5,y1-.9,1.05)],wb,.095,.45,'hot')
    decal('ctx',x+.1,y-.02,1.515,2.0) if 0 else decal('ctx',x+.1,y-.62,1.53,2.0) if 0 else None
    Q=Part('ctf'); Q.box(x-.3,y-1.25,0,x+2.5,y+.95,1.62,blackx,.14,3); Q.cyl(x+1.1,y-.62,1.6,1.72,.3,offw,seg=26); Q.done(); decal('ctx',x+.02,y-1.22,1.635,2.16); SPOT['trimmer']=(x+1.1,y-.62+.09,1.74); led(x+2.2,y+.7,1.62,.07,'sw'); SPOT['ct']=(x-.3,y-1.25,x+2.5,y+3.05,1.6)
    for i,m in enumerate((ww,wb)): w([(32.2+i*.2,y-1.2,.9),(32.3+i*.12,y-1.5 if 0 else 14.95+.02,1.2)],m,.05) if 0 else None
def fan(turn=0,blur=False):
    ra=FR
    if SEQ!='fanblades':
        Q=Part('fanb'); [Q.box(FX+sx*(ra-.35)-.5,FY+sy*(ra-.35)-.5,0,FX+sx*(ra-.35)+.5,FY+sy*(ra-.35)+.5,1.95,char,.25,3) for sx in (-1,1) for sy in (-1,1)]; shell(Q,ra-.15,ra+.08,.0,1.95,char,'z',FX,FY,seg=96); Q.box(FX-1.3,FY+ra-.05,0,FX+1.3,FY+ra+.12,1.9,char,.05); [Q.cyl(FX+sx*(ra-.32),FY+sy*(ra-.32),1.94,2.05,.17,steelx,seg=16) for sx in (-1,1) for sy in (-1,1)]
        disc(Q,1.05,.2,.55,char,'z',FX,FY,48); [Q.box(FX-.1,FY-ra,.05,FX+.1,FY,.3,char,.03) for _ in (0,)]; Q.box(FX,FY-.1,.05,FX+ra,FY+.1,.3,char,.03); Q.box(FX-ra,FY-.1,.05,FX,FY+.1,.3,char,.03); Q.done()
    Q=Part('blades'); disc(Q,.95,.5,1.62,blackx,'z',0,0,56,.08)
    for b in range(5):
        a0=b*72+turn; rows=[]
        for i in range(7):
            t=i/6; r_=.9+(ra-.24-.9)*t; rows.append([Q.bm.verts.new(v(r_*math.cos(rad(a0+22*t+q*(52-10*t)/6)),r_*math.sin(rad(a0+22*t+q*(52-10*t)/6)),.62+.92*(q/6)**.9*(1-.25*t)-.02)) for q in range(7)])
        f=[Q.bm.faces.new((rows[i][q],rows[i+1][q],rows[i+1][q+1],rows[i][q+1])) for i in range(6) for q in range(6)]; Q._finish(f,blade2,True)
    o=Q.done(FX,FY,0); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=.06*S; h=decal('hub',-.9,-.9,1.64,1.8); h.matrix_world=Matrix.Translation(v(FX,FY,0))   # the label is on the motor, and the motor stands still
    if blur:                                                                                                           # a real picture of a turning fan: the shutter stays open for one fifth of a turn
        sc.render.use_motion_blur=True; sc.render.motion_blur_shutter=1; sc.render.motion_blur_position='START'
        for q in (o,):
            for fr,t in ((1,0),(2,72)): q.rotation_mode='XYZ'; q.rotation_euler=(0,-rad(t),0); q.keyframe_insert('rotation_euler',frame=fr); q.location=v(FX,FY,0); q.keyframe_insert('location',frame=fr)
        for q in (o,):
            try: [setattr(k,'interpolation','LINEAR') for c in q.animation_data.action.layers[0].strips[0].channelbags[0].fcurves for k in c.keyframe_points]
            except Exception as e: print('keys',e)
    if 1:                                                                                                              # the wire guard
        for k in range(1,7): r_=.42*k+.1; tube([(FX+r_*math.cos(q/32*math.tau),FY+r_*math.sin(q/32*math.tau),2.06+.12*(1-(r_/ra)**2)) for q in range(33)],steelx,.035,None,'gu',3)
        for k in range(4): a=k*math.pi/2+math.pi/4; tube([(FX+.45*math.cos(a),FY+.45*math.sin(a),2.17),(FX+ra*.8*math.cos(a),FY+ra*.8*math.sin(a),2.09),(FX+(ra+.55)*math.cos(a),FY+(ra+.55)*math.sin(a),2.04)],steelx,.045,None,'gu',3)
def damper(open_=.45):
    x0,x1,y0,y1=HX-3.5,HX+3.4,HY-3.45,HY+3.45; z=3.0; Q=Part('duct')                                                   # a short piece of duct along the board, with a clear side so the blade can be seen
    Q.box(x0,y0,.0,x1,y0+.06,z,galv,0); Q.box(x0,y1-.06,.0,x1,y1,z,galv,0); Q.box(x0,y0,0,x1,y1,.06,galvi,0)
    for x in (x0,x1): Q.box(x-.09,y0-.55,-.0,x+.09,y0+.02,z+.55,galv,.02); Q.box(x-.09,y1-.02,-.0,x+.09,y1+.55,z+.55,galv,.02); Q.box(x-.09,y0,z-.02,x+.09,y1,z+.55,galv,.02)
    for x in (x0,x1): [Q.cyl(b,z+.28,x-.16,x+.16,.14,inox,axis='x',seg=6,smooth=False) for b in (y0+.5,y1-.5)]
    Q.done(); Q=Part('side'); Q.box(x0+.09,y0+.0,z-.02,x1-.09,y1,z+.06,acry,0); Q.done(); Q=Part('strip')
    for a,b,c,d in ((x0+.09,y0,x1-.09,y0+.5),(x0+.09,y1-.5,x1-.09,y1)): Q.box(a,b,z+.03,c,d,z+.12,galv,.02); [Q.cyl(a+.5+i*(c-a-1)/4,(b+d)/2,z+.1,z+.18,.11,steelx,seg=14) for i in range(5)]
    Q.done()
    a=rad(90*(1-open_)); B=Part('blade'); R_=3.28; B.box(-R_,-.045,.12,R_,.045,z-.1,bladem,.02); B.box(-R_,-.1,.12,-R_+.3,.1,z-.1,seal,.04); B.box(R_-.3,-.1,.12,R_,.1,z-.1,seal,.04); B.cyl(0,0,.1,z+1.9,.25,shaftm,seg=24); B.box(-.5,-.16,.3,.5,.16,.5,bladem,.03); B.box(-.5,-.16,z-.6,.5,.16,z-.4,bladem,.03); o=B.done(); o.matrix_world=Matrix.Translation(v(HX,HY,0))@Matrix.Rotation(-a,4,'Y')
    # the actuator is clamped on the shaft and hangs up from it; a small bracket keeps it from turning
    z0=z+.14; A=Part('act'); A.box(HX-1.32,HY-1.32,z0,HX+1.32,HY+4.6,z0+1.35,slate,.34,4); A.cyl(HX,HY,z0+1.3,z0+1.45,1.04,char,seg=48); A.box(HX-.95,HY+1.45,z0+1.28,HX-.45,HY+2.0,z0+1.5,redm,.08); A.box(HX-.45,HY+4.5,z0,HX+.45,HY+5.2,z0+.1,steelx,.03); A.cyl(HX+.4,.95+z0-.35,HY+4.5,HY+4.95,.3,blackt,axis='y',seg=8,smooth=False); A.done(); decal('act',HX-1.12,HY+2.35,z0+1.362,2.24); decal('quarter',HX-1.25,HY-1.25,z0+1.47,2.5); screw(HX,HY+5.0,z0+.1,.13)
    Q=Part('brc'); Q.box(HX-.45,HY+5.1,.0,HX+.45,HY+5.2,z0+.1,steelx,.02); Q.done()
    H=Part('hubp'); t=z0+1.45; H.cyl(0,0,t-.02,t+.42,.44,steelx,seg=32); H.box(-.66,-.36,t+.02,.66,.36,t+.36,steelx,.08); [H.cyl(s*.52,0,t+.3,t+.85,.09,steelx,seg=12) for s in (-1,1)]; [H.cyl(s*.52,0,t+.42,t+.58,.18,inox,seg=6,smooth=False) for s in (-1,1)]; H.box(-.52,-.1,t+.58,.52,.1,t+.68,steelx,.04); H.box(-.07,.4,t+.02,.07,.92,t+.12,redm,.02); o=H.done(); o.matrix_world=Matrix.Translation(v(HX,HY,0))@Matrix.Rotation(rad(-45+90*open_),4,'Y'); SPOT['hub']=(HX,HY,t+.7); SPOT['act']=(HX-1.32,HY-1.32,HX+1.32,HY+4.6,z0+1.4); SPOT['duct']=(x0,y0,x1,y1,z)
    # its three wires meet the cable on a small terminal block
def actuatorblock():
    x,y=36.1,16.15; tube([(HX+.4,HY+4.9,3.75),(HX+.45,15.75,3.7),(35.6,15.55,1.6),(36.2,15.35,.7),(36.35,15.62,.6)],jackg,.11,.35,'ab'); Q=Part('tb'); Q.box(x-.24,y-.3,0,x+.94,y+.42,.62,offw,.04)
    for i in range(3): Q.cyl(x+i*.35,y+.06,.6,.645,.125,steelx,seg=16); Q.box(x+i*.35-.1,y+.045,.64,x+i*.35+.1,y+.075,.655,hole,0); [Q.box(x+i*.35-.1,y+a,.38,x+i*.35+.1,y+b,.55,hole,0) for a,b in ((-.32,-.29),(.41,.44))]
    Q.done()
    for i,m in enumerate((wr,wb,ww)): q=x+i*.35; w([(q,y-.25,.46),(q,y-.38,.5),(36.35+(i-1)*.06,15.6,.6)],m,.05); w([(q,y+.36,.46),(q,y+.52,.5),(36.45+(i-1)*.06,17.0-.02,.72)],m,.05)
    if PASS=='strand': w([(x+.06,y+.5,.5),(x+.13,y+.38,.62),(x+.22,y+.3,.66),(x+.31,y+.4,.56)],cop,.018); w([(x+.05,y+.5,.5),(x+.11,y+.46,.66),(x+.24,y+.47,.68)],cop,.016)
    SPOT['ab']=(x-.24,y-.3,x+.94,y+.42,.62)
# ---------------------------------------------------------------- the bench
def tilted(paint,x,y,z,a):
    kit.ROOT=E=bpy.data.objects.new('lean',None); sc.collection.objects.link(E); paint(); kit.ROOT=None; E.location=v(x,y,z); E.rotation_euler=(-rad(a),0,0)
    c,s=math.cos(rad(a)),math.sin(rad(a)); return lambda p,q,r=0:(x+p,y+q*c+r*s,z-q*s+r*c)
def quad(f,x,y,w_,h,r=0): return [c for p in ((x,y+h),(x+w_,y+h),(x,y),(x+w_,y)) for c in f(p[0],p[1],r)]
def dmm():
    W,H=3.5,7.2
    def paint():
        Q=Part('dm'); Q.box(0,0,-1.75,W,H,-.12,redh,.42,4); Q.box(.24,.24,-.4,W-.24,H-.24,.03,char,.24,3); Q.box(.42,H-2.1,0,W-.42,H-.62,.07,blackx,.1,3); Q.box(.55,H-1.98,.05,W-.55,H-.74,.08,lcdg,0); Q.cyl(W/2,2.9,0,.1,.86,blackx,seg=44); Q.cyl(W/2,2.9,.08,.42,.56,knob,seg=36,r2=.5); Q.box(W/2-.13,2.4,.38,W/2+.13,3.42,.5,knob,.05)
        for i in range(4): Q.box(.55+i*.62,4.55,0,1.03+i*.62,4.8,.09,(keyy,keyg,keyg,keyg)[i],.05)
        for x in (.85,1.75,2.65): Q.cyl(x,.95,0,.09,.24,(blackx,blackx,redm)[int(x>2)*2],seg=22); Q.cyl(x,.95,.08,.1,.12,hole,seg=16)
        Q.cyl(1.75,.95,.05,.8,.17,blackt,seg=18); Q.done(); decal('dmm',.6,H-.58,.045,2.3); decal('dial',W/2-1.4,1.52,.045,2.8); decal('jacks',.35,1.24,.045,2.8); Q=Part('stand'); Q.box(.6,.6,-1.9,W-.6,5,-1.8,redh,.05); Q.done()
    f=tilted(paint,8.3,.1,9.4,17); SPOT['dmm']=quad(f,.55,5.22,2.4,1.24,.09); SPOT['dial']=f(1.75,2.9,.52); SPOT['com']=f(1.75,.95,.8); SPOT['volt']=f(2.65,.95,.12); SPOT['amp']=f(.85,.95,.12)
def laptop():
    W,H,DP=12.2,7.7,8.2; x,z=13.4,6.2
    def paint(): Q=Part('lid'); Q.box(0,0,-.24,W,H,0,alu,.2,4); Q.box(.12,.12,-.04,W-.12,H-.12,.02,glassb,.16,3); Q.done()
    f=tilted(paint,x,.5,z,16); SPOT['pc']=quad(f,.35,.55,W-.7,H-.9,.03); Q=Part('deck'); Q.box(x,.06,z,x+W,.52,z+DP,alu,.2,4); Q.cyl(.5,z-.02,x+1,x+W-1,.2,blackx,axis='x',seg=18); Q.box(x+4.3,.5,z+5.3,x+8.1,.535,z+7.9,lgray,.04); Q.done(); me=decal('keyb',0,0,0,11.3); me.matrix_world=Matrix.Translation(v(x+.55,.536,z+5.1))@Matrix.Rotation(-math.pi/2,4,'X') if 0 else Matrix.Translation(v(x+.55,.53,z+5.15))@Matrix.Rotation(-math.pi/2,4,'X')
def tablet():
    W,H=10.0,6.7
    def paint(): Q=Part('tab'); Q.box(0,0,-.34,W,H,0,char,.16,4); Q.box(.06,.06,-.05,W-.06,H-.06,.02,glassb,.12,3); Q.done()
    f=tilted(paint,27.6,.45,8.6,15); SPOT['tablet']=quad(f,.42,.42,W-.84,H-.84,.03); Q=Part('ts'); Q.box(30.2,.06,5.4,35.0,.2,9.6,steelx,.06); Q.box(30.2,.1,9.5,35.0,.7,9.75,steelx,.05); Q.box(31.6,.15,5.6,33.6,4.8,5.75,steelx,.05); Q.done()
# ---------------------------------------------------------------- build
if SEQ=='fan': fan(float(args.get('turn',0)),'blur' in args)
OPEN=float(args.get('open',.45))
room(); post(-1.0); post(W1+1.0); board(); controller(); cables(); probe(); beaker(); transmitter(); manometer(); transformer(); relay()
if SEQ!='fan': fan()
damper(OPEN); actuatorblock(); dmm(); laptop(); tablet()
for n,x,y,w_ in ((0,9.3,8.35,3.35),(1,1.2,14.3,3.0),(2,8.7,19.75,3.7),(3,30.8,20.35,3.7),(4,22.6,20.4,3.0),(5,35.0,18.4,3.2),(6,23.0,13.35,2.8)): decal('p%d'%n,x,y,.02,w_)
D.done()
# ---------------------------------------------------------------- light and camera
wo_=bpy.data.worlds.new('w'); sc.world=wo_; wo_.use_nodes=True; bg=next(n for n in wo_.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=float(args.get('sky',.75))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-16,56,74),(17,10,2),36,float(args.get('key',440)),'#fff6ea'); area((70,30,74),(26,10,2),40,float(args.get('fill',190)),'#f1f6fb')
TX_,TY_,TZ_=float(args.get('cx',19.2)),float(args.get('cy',9.05)),0
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=rad(YAW),rad(PITCH)
o.location=v(TX_+DIST*math.sin(a)*math.cos(b),TY_+DIST*math.sin(b),TZ_+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX_,TY_,TZ_)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',460)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',44.4)); c.clip_end=2000; c.clip_start=.1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=6; sc.cycles.transparent_max_bounces=16; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; r.threads_mode='FIXED'; r.threads=int(args.get('threads',4)); sc.frame_set(1)
bpy.context.view_layer.update()
def proj(p): q=w2c(sc,o,v(*p[:3])); return [round(q.x*FW,2),round((1-q.y)*FH,2)]
def border(q): r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
def around(pts,pad=2):
    q=[proj(p) for p in pts]; x=[a for a,_ in q]; y=[b for _,b in q]; k=2.5; return [max(0,math.floor((min(x)-pad)*k)/k),max(0,math.floor((min(y)-pad)*k)/k),min(FW,math.ceil((max(x)+pad)*k)/k),min(FH,math.ceil((max(y)+pad)*k)/k)]
def corners(x0,y0,z0,x1,y1,z1): return [(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
AREAS={'off'+k:around(corners(POLES[k][0]-.55,TY-1.2,.3,POLES[k][-1]+.55,TY+.2,TZ+.7)) for k in KEYS}
AREAS.update(open=around(corners(8.5,6.8,.1,11.1,7.75,.8)),short=around(corners(8.5,6.8,.1,11.1,7.75,.8)),swapt=around(corners(1.9,8.3,.8,3.4,10.1,1.3)),strand=around(corners(35.8,15.8,.3,37.1,17.1,.8)),jumper=around(corners(CX0+1.1,CY0+1.05,1,CX0+1.95,CY0+1.45,1.5)),fan=around(corners(FX-FR-.1,FY-FR-.1,0,FX+FR+.1,FY+FR+.1,2.2)),damper=around(corners(HX-3.45,HY-3.4,0,HX+3.35,HY+3.4,3.1)+corners(HX-1.2,HY-1.2,4,HX+1.2,HY+1.2,5.6)))
def matrix():
    mi=o.matrix_world.inverted(); k=FW*c.lens/36
    def cam(p): return mi@v(*p)
    z=cam((0,0,0)); d=[cam(e)-z for e in ((1,0,0),(0,1,0),(0,0,1))]; w_=[-d[0].z,-d[1].z,-d[2].z,-z.z]; ox=FW/2; oy=FH/2
    mx=[k*q.x+ox*(-q.z) for q in (*d,z)]; my=[-k*q.y+oy*(-q.z) for q in (*d,z)]; s=w_[3]; return [[round(q/s,9) for q in row] for row in (mx,my,w_)]
SPOT['bath']=(BX,BZ,BR-.09,B0,B1); SPOT['fan']=(FX,FY,FR)
json.dump({'M':matrix(),'spot3':{k:[round(q,3) for q in p] for k,p in SPOT.items()},'areas':AREAS,'ways':WAYS,'frame':[FW,FH]},open(HERE+f'out/scene-{PASS}.json','w'))
if 'norender' in args: raise SystemExit
if 'crop' in args: border([float(z) for z in args['crop'].split(',')])
if 'area' in args: border(AREAS[args['area']])
r.filepath=HERE+OUT; t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',PASS,round(time.time()-t,1),'s',len(bpy.data.objects),'objects')
