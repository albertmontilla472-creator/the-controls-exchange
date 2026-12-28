# The MS/TP test panel at one scale, every measure in inches: a steel panel on strut posts with wire duct, six devices on one cable, and a bench with scope, probe, multimeter and tablet.
# Own design; the sizes follow common unit controllers, small drives and DIN rail meters, no maker's product is copied.
# bus.py pass=base|closed|broken|noend|third px=.. spp=.. out=..      camera, areas and the ways of the cable go to out/scene-<pass>.json
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import kit; from kit import *; from parts import *; from solids import *; import fittings; from fittings import *; import time
from bpy_extras.object_utils import world_to_camera_view as w2c
args=dict(a.split('=') for a in sys.argv[1:]); PASS=args.get('pass','base'); PX=int(args.get('px',1000)); SPP=int(args.get('spp',24)); OUT=args.get('out','out/'+PASS+'.png'); sc=bpy.context.scene; random.seed(4); CLOSED=PASS=='closed'; SPOT={}
YAW,PITCH,DIST=float(args.get('yaw',7)),float(args.get('pitch',9)),float(args.get('dist',92))
# ---------------------------------------------------------------- materials
enamel=mat('enamel','#dde1e3',.4,.05,bump=.04,bscale=200); wallm=mat('wallm','#cfd3d2',.8,bump=.1,bscale=60); pvcg=mat('pvcg','#8d969c',.5,bump=.03,bscale=200); pvci=mat('pvci','#6d767c',.6); steelx=mat('steelx','#c3c8cb',.24,1); shaftm=mat('shaftm','#a9afb3',.35,1,bump=.1,bscale=90)
offw=mat('offw','#e4e6e5',.42,bump=.03,bscale=300); lgray=mat('lgrayx','#c5cbcf',.42,bump=.03,bscale=300); slate=mat('slate','#39434b',.42,bump=.04,bscale=300); char=mat('char','#23282c',.45,bump=.05,bscale=300); blackx=mat('blackx','#141618',.38); glassb=mat('glassb','#07090b',.08,coat=1); lcd=mat('lcd','#0c1418',.15); lcdg=mat('lcdg','#aebfa9',.25); lens=mat('lens','#aab2b6',.25,coat=.5)
greenp=mat('greenp','#2f8a3c',.42); grayp=mat('grayp','#767f86',.45); blackt=mat('blackt','#1d2023',.45); hole=mat('hole','#0a0b0c',.9); redm=mat('redm','#c22a22',.4); redh=mat('redh','#a8261d',.6,bump=.06,bscale=160); jacketm=mat('jacketm','#6a3fae',.42,coat=.15); foilm=mat('foilm','#cfd4d8',.3,.9,bump=.3,bscale=120)
ww=mat('ww','#eceded',.45); wb=mat('wb','#1b1d1f',.45); wr=mat('wr','#c42d23',.42); wblue=mat('wblue','#2063c4',.4); wg=mat('wg','#2b8f3c',.42); wo=mat('wo','#d9721e',.42); patchb=mat('patchb','#2b7cc0',.42); cord=mat('cord','#1a1c1e',.6); clear=mat('clear','#dfe4e3',.25,coat=.4)
matm=mat('matm','#33566b',.62,bump=.12,bscale=200); benchm=mat('benchm','#b98f61',.45,bump=.1,bscale=26,coat=.12); benche=mat('benche','#2a2e31',.6); bodyg=mat('bodyg','#cdd3d7',.45,bump=.03,bscale=300); knob=mat('knob','#3a4249',.5); keyg=mat('keyg','#aab2b8',.5); keyy=mat('keyy','#e0ae2a',.45); keyb=mat('keyb','#3f93c4',.45); keygr=mat('keygr','#3fa85a',.45); resb=mat('resb','#d9c59a',.5); bandm=[mat('band%d'%i,c,.5) for i,c in enumerate(('#5b3014','#b3261d','#5b3014','#c79a3a'))]; card=mat('card','#cda670',.75,bump=.1,bscale=90); handle=mat('handle','#d8a51a',.42)
# ---------------------------------------------------------------- measures
W0,W1=0,47.0; BY0,BY1=.8,23.2; DUCT=5.8; UP=19.4; DH=2.0; DZ=2.2; BOT=10.0
DEV=[(1.3,8.9,15.2,1.9),(11.2,17.95,16.3,2.2),(20.3,24.67,17.61,2.0),(27.0,31.37,17.61,2.0),(33.8,38.6,18.3,4.6),(41.2,45.4,13.7,2.6)]; XP=[6.4,13.3,21.5,28.2,36.0,43.4]
PLUGZ=[.95,.8,.85,.85,2.6,1.5]                                                              # how far in front of the panel the terminals sit
D=Part('mini')                                                                            # screws and small things that repeat
def screw(x,y,z,r=.16,m=None):
    P=Part('scr'); P.cyl(x,y,z,z+r*.5,r,m or steelx,seg=16); P.box(x-r*.75,y-r*.13,z+r*.42,x+r*.75,y+r*.13,z+r*.56,hole,0); P.done()
def room():
    P=Part('wall'); P.box(-60,-40,-5.2,110,70,-4.2,wallm,0); P.done()
    P=Part('bench'); P.box(-40,-1.35,-4.2,90,-.02,15.6,benchm,.1); P.box(-40,-1.5,15.5,90,.04,16,benche,.12); P.box(-.6,-.02,1.6,47.6,.06,14.9,matm,.05); P.done()
def post(x):
    channel((x,0,-.95),(x,24.6,-.95),(0,0,1)); P=Part('foot'); P.box(x-1.5,0,-2.6,x+1.5,.22,1.2,galvp,.06); P.box(x-.8,.2,-1.9,x+.8,3,-1.72,galvp,.05); [P.cyl(x+s,z,.2,.42,.24,inox,axis='y',seg=6,smooth=False) for s in (-1.1,1.1) for z in (.6,-2)]; P.cyl(x,24.6,-1.8,-.1,.01,galvp); P.done()
def panel():
    P=Part('plate'); P.box(W0,BY0,-.12,W1,BY1,0,enamel,.05); P.done()
    for y in (3.2,20.6): channel((-1.6,y,-1.0),(W1+1.6,y,-1.0),(0,0,-1),False)
    for x in (.55,W1/2,W1-.55):
        for y in (BY0+.55,BY1-.5): screw(x,y,0,.17)
def duct(y,x0=1.1,x1=W1-1.1,cover=False):
    P=Part('duct'); P.box(x0,y,0,x1,y+DH,.08,pvci,0); x=x0
    while x<x1-.3:                                                                        # fingers with slots between them
        for a,b in ((y,y+.08),(y+DH-.08,y+DH)): P.box(x,a,.05,x+.3,b,DZ,pvcg,0)
        x+=.48
    for a,b in ((y-.02,y+.1),(y+DH-.1,y+DH+.02)): P.box(x0,a,.05,x1,b,.45,pvcg,0)
    if cover: P.box(x0-.02,y-.09,DZ-.02,x1+.02,y+DH+.09,DZ+.1,pvcg,.04); P.box(x0,y-.09,DZ-.3,x1,y-.03,DZ,pvcg,0); P.box(x0,y+DH+.03,DZ-.3,x1,y+DH+.09,DZ,pvcg,0)
    P.done()
def plug(P,x,y,z,n,m,p=.2,up=False,h=.5,d=.42):
    """n terminals with screws; x is the first pole, the wires go in at y"""
    s=1 if up else -1; y0,y1=(y,y+s*h); P.box(x-p*.55,min(y0,y1),z-d/2,x+p*(n-1)+p*.55,max(y0,y1),z+d/2,m,.02)
    for i in range(n):
        q=x+i*p; P.cyl(q,y+s*h*.36,z+d/2-.02,z+d/2+.012,p*.31,steelx,seg=12); P.box(q-p*.24,y+s*h*.36-.012,z+d/2,q+p*.24,y+s*h*.36+.012,z+d/2+.02,hole,0); P.box(q-p*.3,y+s*h*.68,z+d/2-.03,q+p*.3,y+s*h*.9,z+d/2+.006,hole,0)
def w(pts,m,r=.045): return wire(pts,m,r)
def fan(x,y,z,n,cols,to_y,p=.2,spread=1.0,up=False,jitter=.12,zz=1.0,end=None,lanes=None):
    """wires of a row of terminals on their way into the duct and along it. end: bushing where they leave (x, y); lanes: (y of the first lane, y of the last, wires in all, number of the first wire, step)"""
    s=1 if up else -1
    for i in range(n):
        q=x+i*p; m=cols[i%len(cols)]; tx=q*spread+(1-spread)*(x+(n-1)*p/2)+random.uniform(-jitter,jitter); mid=random.uniform(0,.12); x2=tx+random.uniform(-.05,.05)
        if end: w([(q,y-s*.12,z),(q,y+s*.35,z+.05),(tx,(y+to_y)/2,z*.6+zz*.4+mid),(x2,to_y,zz),*leave(x2,zz,to_y,s,lanes[3]+lanes[4]*i,lanes[2],*end,lanes[0],lanes[1],m)],m)
POWER=[]
def pair(x,y,z):
    """the 24 volt terminals of a device: red is hot, black is common. The wires go from device to device, see chain24"""
    POWER.append((x,y,z)); [random.uniform(0,1) for _ in range(6)]
def chain24():
    """24 volts from the two pairs of terminal blocks along all controllers; two wires share a terminal where the line goes on"""
    ends=[*sorted(POWER[:-1]),(40.46,10.95,1.1)]; ly=(6.0,6.13)
    for (xa,ya,za),(xb,yb,zb) in zip(ends,ends[1:]):
        for k,m in enumerate((wr,wb)):
            pb=.4 if xb>40 else .2; a,b=xa+k*.2+.035,xb+k*pb-.035; y,z=ly[k],.8+.03*k
            w([(a,ya+.1,za),(a+.01,ya-.3,za+.04),(a+.08+.03*k,(ya+DUCT+DH)/2,za*.6+.4),(a+.1+.03*k,DUCT+DH,1.02),(a+.16+.1*(1-k),7.0,.9),(a+.75+.1*(1-k),y+.06,z),(a+1.6,y,z),((a+b)/2,y+.015,z),(b-1.6,y,z),(b-.75-.1*k,y+.06,z),(b-.16-.1*k,7.0,.9),(b-.1-.03*k,DUCT+DH,1.02),(b-.06-.03*k,(yb+DUCT+DH)/2,zb*.6+.4),(b,yb-.3,zb+.04),(b,yb+.1,zb)],m)
    x,y,z=POWER[-1]                                                                        # the meter is the first on the other side of the blocks
    for k,m in enumerate((wr,wb)): a,b=40.66+k*.4,x+k*.2; w([(a,11.05,1.1),(a+.01,10.6,1.12),(a+.04,DUCT+DH+.3,1.05),(a+.1,7.25-.12*k,.75),((a+b)/2,6.95-.13*k,.66),(b-.1,7.25-.12*k,.75),(b-.02,DUCT+DH+.3,1.1),(b,y-.3,z+.04),(b,y+.1,z)],m)
def blocks():
    """four terminal blocks: two red ones for 24 volts, two black ones for the common, each two joined by a bar"""
    P=Part('tbs')
    for k in range(4):
        x=40.37+k*.2; m=redm if k<2 else blackt; P.box(x,10.95,.42,x+.185,12.75,1.35,m,.02); P.box(x,11.3,1.3,x+.185,12.4,1.72,m,.03)
        for y in (11.12,12.58): P.cyl(x+.0925,y,1.34,1.36,.065,steelx,seg=12); P.box(x+.04,y-.012,1.355,x+.145,y+.012,1.37,hole,0)
    for x in (40.47,40.87): P.box(x,11.8,1.7,x+.17,11.9,1.76,steelx,.01); [P.cyl(x+q,11.85,1.75,1.8,.05,steelx,seg=10) for q in (0,.17)]
    P.done()
def elbow(x,z=1.2,y0=9.55):
    """short conduit elbow with a cover: from the bottom of the drive through the back of the panel"""
    P=Part('elb'); P.profile([(9.22,z-.47),(9.22,z+.47),(8.78,z+.47),(8.12,z-.2),(8.12,.3),(9.05,.3),(9.05,z-.47)],x-.47,x+.47,galvp,.07); P.cyl(x,z,9.2,9.36,.52,galvp,axis='y',seg=28); P.cyl(x,z,9.34,y0+.02,.44,galvp,axis='y',seg=28); P.cyl(x,z,y0-.12,y0+.0,.56,galvp,axis='y',seg=8,smooth=False); P.cyl(x,8.58,0,.34,.5,galvp,seg=28); P.cyl(x,8.58,0,.1,.6,galvp,seg=8,smooth=False)
    P.done(); c=Part('elc'); c.box(-.4,-.4,0,.4,.4,.05,steelx,.03); [c.cyl(0,q,.05,.09,.085,steelx,seg=12) for q in (-.29,.29)]; [c.box(-.06,q-.01,.088,.06,q+.01,.1,hole,0) for q in (-.29,.29)]
    o=c.done(); o.matrix_world=Matrix.Translation(v(x,8.45,z+.135))@Matrix.Rotation(math.radians(45.4),4,'X')
EMTX=46.42
def emtpipe(y0,y1,end,z=.5):
    """thin steel conduit on the panel; end is the side where the wires come out (1 = up)"""
    P=Part('emt'); r=.353; P.cyl(EMTX,z,y0,y1,r,steelx,axis='y',seg=32); y=y1 if end>0 else y0; s=end
    P.cyl(EMTX,z,min(y-s*.75,y+s*.02),max(y-s*.75,y+s*.02),.42,galvp,axis='y',seg=28); P.cyl(EMTX,z,min(y-s*.2,y+s*.14),max(y-s*.2,y+s*.14),.52,galvp,axis='y',seg=6,smooth=False); P.cyl(EMTX,z,min(y+s*.1,y+s*.34),max(y+s*.1,y+s*.34),.43,wblue,axis='y',seg=28); P.cyl(EMTX,z,min(y+s*.3,y+s*.36),max(y+s*.3,y+s*.36),.34,hole,axis='y',seg=24); P.cyl(y-s*.45,z,EMTX-.5,EMTX-.4,.09,steelx,axis='x',seg=10); P.done()
def strap(y,z=.5):
    P=Part('st'); r=.36; turned(P,[(r,y-.2),(r+.05,y-.2),(r+.05,y+.2),(r,y+.2)],galvp,'y',EMTX,z,36); P.box(EMTX-.98,y-.2,0,EMTX-.3,y+.2,.06,galvp,.02); P.box(EMTX-.42,y-.2,.02,EMTX-.34,y+.2,z,galvp,.01); P.cyl(EMTX-.72,y,.05,.14,.13,steelx,seg=14); P.box(EMTX-.82,y-.015,.135,EMTX-.62,y+.015,.15,hole,0); P.done()
def lane(e,y0,y1,n,k):
    """height and depth of wire k of n in a duct; k counts from the wire that enters last on its way to the end, so that no wire crosses another"""
    return y0+(y1-y0)*(k/max(1,n-1)),.17+.11*(k%3)
def bushing(x,y,r=.62,z=.08):
    """hole in the back with a plastic ring: here the wires leave the panel"""
    P=Part('bsh'); turned(P,[(r*.8,z+.02),(r*.84,z+.2),(r*.98,z+.26),(r*1.14,z+.16),(r*1.16,z)],blackt,'z',x,y,40); P.cyl(x,y,z-.005,z+.012,r*.86,hole,seg=36); P.done()
def leave(x,z,ydoor,s,k,n,bx,by,y0,y1,m,r=.045):
    """from the slot of the duct along its lane into the bushing"""
    e=1 if bx>x else -1; y,q=lane(e,y0,y1,n,k); a=k*2.4; dx,dy=.34*math.cos(a)*(k/n)**.5,.34*math.sin(a)*(k/n)**.5
    return [(x,ydoor+s*.25,z-.12),(x+e*.12,ydoor+s*max(.35,abs(y-ydoor)*.75),q+.28),(x+e*.65,y,q),(x+(bx-x)*.35,y+.02,q),(x+(bx-x)*.7,y-.02,q),(bx-e*1.7,by+(y-by)*.75,q),(bx-e*.7,by+dy*1.3+(y-by)*.25,q+.12),(bx+dx*.6,by+dy,.24),(bx+dx,by+dy,-.12)]
def led(x,y,z,r=.06): D.cyl(x,y,z-.02,z+.035,r,lens,seg=12)
def dip(P,x,y,z,on,n=8,k=.1):
    P.box(x-.04,y-.02,z-.05,x+n*k+.04,y+.36,z+.05,redm,.02)
    for i in range(n): P.box(x+i*k+.02,y+.05,z+.04,x+i*k+k-.02,y+.29,z+.056,hole,0); a=y+(.18 if on>>i&1 else .06); P.box(x+i*k+.025,a,z+.05,x+i*k+k-.025,a+.1,z+.085,ww,0)
# ---------------------------------------------------------------- the devices
def lights(i,x,y,z,step=.29,row=False):
    for k,q in enumerate('ptr'): a=(x+k*.75,y,z) if row else (x,y-k*step,z); led(*a); SPOT[q+str(i)]=(a[0],a[1],z+.04)
def supervisor():
    x0,x1,y1,z=DEV[0]; P=Part('sup'); P.box(x0+.5,BOT+.4,0,x1-.5,y1-.4,z-1,steelx,.03); P.box(x0+.12,BOT+.1,z-1.1,x1-.12,y1-.1,z-.25,char,.12); P.box(x0,BOT,z-.35,x1,y1,z,blackx,.16,3); P.box(x0+.1,BOT+.1,z-.04,x1-.1,y1-.1,z+.03,glassb,.05)
    P.box(x0+.62,BOT+.86,z+.02,x1-.62,y1-.55,z+.045,lcd,0); plug(P,XP[0]-.2,BOT+.12,PLUGZ[0],3,greenp); plug(P,x1-1.35,BOT+.12,PLUGZ[0],2,blackt); P.box(x0+.95,BOT-.05,.7,x0+1.6,BOT+.3,1.25,steelx,.03); P.box(x0+1.8,BOT-.05,.7,x0+2.45,BOT+.3,1.25,steelx,.03); P.done()
    decal('ledr',x0+2.75,BOT+.42,z+.04,2.2); lights(0,x0+2.83,BOT+.52,z+.03,row=True); decal('super',x0+.62,y1-.46,z+.036,2.6)
    SPOT['sup']=(x0+.62,y1-.55,z+.05,6.36,3.79)
    P=Part('rj'); P.box(x0+1.02,BOT-.55,.76,x0+1.52,BOT+.05,1.2,clear,.04); P.done(); w([(x0+1.27,BOT-.4,.98),(x0+1.27,BOT-.95,1.0),(x0+1.2,DUCT+DH+.2,.95),(x0+1.15,DUCT+.9,.8),(x0+1.1,DUCT-.3,.8),(x0+1.3,3.2,.7),(x0+1.2,.6,.8)],patchb,.1)
    pair(x1-1.35,BOT-.3,PLUGZ[0])
def ahu():
    x0,x1,y1,z=DEV[1]; P=Part('ahu'); P.box(x0,BOT,.12,x1,y1,1.0,lgray,.08); P.box(x0+.12,BOT+1.0,.9,x1-.12,y1-1.0,z,slate,.18,3); P.box(x0+.3,BOT+1.35,z-.03,x1-.3,BOT+1.42,z+.012,lgray,0)
    for a in (x0+.35,x0+2.55,x0+4.75): plug(P,a,y1-.45,.85,8,greenp,up=True)
    plug(P,XP[1]-.2,BOT+.45,PLUGZ[1],3,grayp); plug(P,x0+.4,BOT+.45,.85,2,blackt); plug(P,x0+3.2,BOT+.45,.85,8,greenp); plug(P,x0+5.1,BOT+.45,.85,6,greenp)
    dip(P,x1-1.45,BOT+1.75,z+.02,1); P.done(); decal('ahu',x0+.4,y1-2.75,z+.03,3.9); decal('ledw',x0+.55,BOT+1.72,z+.03,(.79)); lights(1,x0+.48,BOT+2.4,z+.02); decal('addrw',x1-1.5,BOT+2.16,z+.03,.95); decal('iow',x0+.45,y1-.98,1.03,5.7); decal('bus',XP[1]-.3,BOT+.5,1.02,.72); decal('v24',x0+.2,BOT+.52,1.02,.6)
    for i in range(8): led(x0+2.0+i*.36,BOT+1.9,z+.02,.045)
    SPOT['dip1']=(x1-1.45,BOT+1.75,z+.1)
    for k,a in enumerate((x0+.35,x0+2.55,x0+4.75)): fan(a,y1+.1,.85,8,(ww,wb,ww,wr,ww,wb,ww,ww) if k<2 else (wr,ww,wr,wb,wr,ww,wb,wr),UP,up=True,spread=.96,end=(2.5,UP+1.02),lanes=(UP+.32,UP+1.66,24,k*8,1))
    pair(x0+.4,BOT-.08,.85); fan(x0+3.2,BOT-.08,.85,8,(ww,wb,ww,wb,wr,ww,wb,ww),DUCT+DH,end=(4.6,6.8),lanes=(7.5,6.35,24,0,1)); fan(x0+5.1,BOT-.08,.85,6,(ww,wb,wo,wb,ww,wr),DUCT+DH,end=(4.6,6.8),lanes=(7.5,6.35,24,8,1))
def vav(i):
    x0,x1,y1,z=DEV[i]; hx,hy=x0+2.55,BOT+5.35; P=Part('vav%d'%i); P.box(x0,BOT+.15,.25,x1,y1,1.05,offw,.14,3); P.box(x0+.1,BOT+1.0,.95,x1-.1,BOT+3.6,1.55,offw,.16,3); P.box(x0+.35,BOT+3.3,.95,x1-.3,y1-.12,z,slate,.32,4); P.box(x0+.6,BOT+3.75,z-.05,x0+.95,BOT+4.6,z+.12,redm,.06)
    P.cyl(hx,hy,z-.05,z+.1,.98,char,seg=40); P.cyl(hx,hy,.1,z+1.35,.25,shaftm,seg=24)                                                    # the damper shaft goes through the hub
    a=.62; ca,sa=math.cos(a),math.sin(a); rot=lambda p,q:(hx+p*ca-q*sa,hy+p*sa+q*ca); P.box(hx-.62,hy-.36,z+.1,hx+.62,hy+.36,z+.5,steelx,.06); P.cyl(hx,hy,z+.1,z+.62,.42,steelx,seg=28)
    for s in (-1,1): P.cyl(hx+s*.5,hy,z+.45,z+.95,.09,steelx,seg=12); P.cyl(hx+s*.5,hy,z+.5,z+.68,.17,inox,seg=6,smooth=False)
    P.box(hx-.5,hy-.1,z+.68,hx+.5,hy+.1,z+.78,steelx,.04); P.cyl(hx,hy,z+1.34,z+1.36,.2,inox,seg=20)
    for q in (.55,1.0): P.cyl(y1-1.1+q-.5,.95,x0+.02-.32,x0+.05,.075,offw,axis='x',seg=12); P.cyl(y1-1.1+q-.5,.95,x0-.36,x0-.3,.1,offw,axis='x',seg=12)
    P.box(x1-1.0,y1-.05,.3,x1-.5,y1+.75,.42,steelx,.03); plug(P,XP[i]-.2,BOT+.42,PLUGZ[i],3,grayp); plug(P,x0+.3,BOT+.42,.85,2,blackt); plug(P,x0+2.15,BOT+.42,.85,10,greenp)
    dip(P,x1-1.3,BOT+1.35,1.57,i); P.done(); screw(x1-.75,y1+.52,.42,.12)
    decal('vav%d'%(i-1),x0+.25,BOT+2.5,1.58,3.0); decal('leds',x0+.42,BOT+1.35,1.58,.79); lights(i,x0+.35,BOT+2.03,1.56); decal('addr',x1-1.35,BOT+1.76,1.58,.95); decal('quarter',hx-1.2,hy-1.2,z+.02,2.4); decal('bus',XP[i]-.3,BOT+.55,1.07,.72); decal('v24',x0+.1,BOT+.57,1.07,.6); decal('io',x0+2.05,BOT+.57,1.07,2.1)
    SPOT['dip%d'%i]=(x1-1.3,BOT+1.35,1.67); SPOT['hub%d'%i]=(hx,hy,z+1.38)
    for k,q in enumerate((.55,1.0)): Y=y1-1.1+q-.5; h=UP+.45+.33*(k+2*(3-i)); tube([(x0-.3,Y,.95),(x0-.75-k*.3,Y,.95),(x0-.75-k*.3,h,.95),(x0+1.2-k*.3,h,.45),(43.2,h,.45),(44.6,UP+.8+.22*(k+2*(3-i)),.4),(44.72,UP+.8+.22*(k+2*(3-i)),-.1)],(clear,wb)[k],.12,.45)
    pair(x0+.3,BOT-.1,.85); fan(x0+2.15,BOT-.1,.85,10,(ww,wb,ww,wb,wo,wb,wr,ww,wb,ww),DUCT+DH,spread=.92,end=((4.6,6.8),(44.75,6.8))[i-2],lanes=((7.5,6.35,24,14,1),(7.5,6.35,14,13,-1))[i-2])
def drive():
    x0,x1,y1,z=DEV[4]; P=Part('drive'); P.box(x0-.05,BOT-.7,0,x1+.05,y1+.35,.14,steelx,.04); P.box(x0+.15,BOT+1.0,.1,x1-.15,y1-.05,2.2,steelx,.03)
    for i in range(15): P.box(x0+.3+i*.29,BOT+1,.2,x0+.38+i*.29,y1+.06,2.1,pvci,0)
    P.box(x0,BOT+1.35,2.1,x1,y1,z,char,.22,3); P.box(x0+.08,BOT-.45,.12,x1-.08,BOT+1.4,2.3,char,.08); P.box(x0+.3,BOT+5.05,z-.06,x1-.3,y1-.45,z+.06,offw,.12,3)
    for i in range(9): P.box(x0+.55+i*.43,y1-.02,2.5,x0+.75+i*.43,y1+.015,z-.4,hole,0)
    P.box(x0+.62,BOT+6.35,z+.05,x1-.62,y1-.72,z+.075,lcd,0); plug(P,XP[4]-.2,BOT+.3,PLUGZ[4],3,greenp); plug(P,x0+.35,BOT+.3,2.6,6,greenp); P.box(x0+.2,BOT+.2,2.25,x0+2.95,BOT+1.3,2.42,greenp,0); P.box(x0+3.06,BOT-.4,2.2,x1-.14,BOT+1.34,2.86,slate,.07)
    P.done(); decal('power',x0+3.17,BOT+.3,2.875,1.35); [screw(x,BOT-.22,2.86,.1) for x in (x0+3.24,x1-.32)]; decal('keys',x0+.62,BOT+5.15,z+.075,3.4).name; decal('drive',x0+.4,BOT+3.75,z+.012,3.3); decal('warn',x0+.45,BOT+2.35,z+.012,1.7); decal('ledw',x1-1.0,BOT+2.4,z+.012,.79); lights(4,x1-1.08,BOT+3.08,z); decal('busw',XP[4]-.3,BOT+.86,2.44,.72)
    SPOT['drive']=(x0+.62,y1-.72,z+.08,3.56,1.23)
    [elbow(x) for x in (37.12,38.14)]
    fan(x0+.35,BOT-.15,2.6,4,(ww,wb,wr,wb),DUCT+DH,zz=1.4,end=(44.75,6.8),lanes=(7.5,6.35,14,3,-1))
def rail(y,x0,x1):
    P=Part('din'); P.box(x0,y-.69,.12,x1,y+.69,.18,steelx,0); [P.box(x0,y+s*.6-.09,.18,x1,y+s*.6+.09,.42,steelx,0) for s in (-1,1)]; P.done()
def meter():
    x0,x1,y1,z=DEV[5]; rail(11.85,40.3,46.3); rail(16.6,40.3,46.3); P=Part('met'); P.box(x0,BOT,.4,x1,y1,1.75,lgray,.08); P.box(x0+.02,BOT+.72,1.6,x1-.02,y1-.72,z,lgray,.12,3); P.box(x0+.35,BOT+1.65,z-.03,x1-1.15,y1-.95,z+.03,blackx,.05); P.box(x0+.45,BOT+1.72,z+.02,x1-1.25,y1-1.02,z+.04,lcdg,0); plug(P,XP[5]-.2,BOT+.4,PLUGZ[5],3,greenp); plug(P,x0+.4,BOT+.4,1.5,2,blackt); plug(P,x0+.42,y1-.4,1.5,10,greenp,p=.36,up=True); P.done()
    decal('meter',x0+.3,y1-.93+.02,z+.02,1.75).name; decal('mkeys',x0+.35,BOT+1.02,z+.02,2.5); decal('leds',x1-.82,BOT+1.9,z+.02,.76); lights(5,x1-.9,BOT+2.53,z+.01); decal('bus',XP[5]-.3,BOT+.46,1.77,.72); SPOT['meter']=(x0+.45,y1-1.02,z+.05,2.5,.96)
    pair(x0+.4,BOT-.1,1.5)
    for i,m in enumerate((wb,wr,wblue,ww,ww,wb,ww,wb,ww,wb)):                             # three phases and neutral, then the leads of three current transformers
        q=x0+.42+.36*i; k=9-i; h=y1+.3+.056*k; c=EMTX-.2+.045*k; w([(q,y1-.1,1.5),(q,y1+.1,1.53),(q+.05,h-.05,1.5),(q+.22,h,1.42),(max(q+.5,44.4+.1*i),h,1.2),(45.75,h-.01,.85),(c-.14,h-.06,.6),(c,h-.3-.02*k,.5+.05*(k%3-1)),(c,y1-.45,.5+.05*(k%3-1))],m)
def supply():
    y0,y1=14.85,18.35; x0=41.2; P=Part('tr'); P.box(x0,y0,.4,x0+3.25,y1,1.9,lgray,.08); P.box(x0+.02,y0+.6,1.8,x0+3.23,y1-.6,2.7,lgray,.12,3)
    for i in range(9): P.box(x0+.35+i*.3,y1-.02,.7,x0+.5+i*.3,y1+.012,1.7,hole,0)
    plug(P,x0+.6,y1-.15,1.6,2,blackt,p=.34,up=True,h=.3); plug(P,x0+1.9,y1-.15,1.6,3,blackt,p=.34,up=True,h=.3); P.done(); decal('v24s',x0+.42,y1-.5,1.915,.7); decal('v120',x0+1.86,y1-.5,1.915,.76); decal('xfmr',x0+.3,y0+.95,2.73,2.6); led(x0+1.15,y0+1.08,2.7,.08); SPOT['psu']=(x0+1.15,y0+1.08,2.75)
    P=Part('brk'); a=x0+3.4; P.box(a,y0+.1,.4,a+.72,y1-.1,1.75,offw,.05); P.box(a,y0+.95,1.7,a+.72,y1-.95,2.65,offw,.06); P.box(a+.18,y0+1.3,2.6,a+.54,y0+2.2,2.68,hole,0); [P.cyl(a+.36,q,1.7,1.78,.14,steelx,seg=14) for q in (y0+.45,y1-.45)]; P.done(); SPOT['lever']=(a+.2,y0+2.2,2.72,.32,.9); decal('brk',a+.12,y0+.98,2.67,.48) if 0 else None
    Y=y1; w([(a+.36,Y-.25,1.55),(a+.37,Y+.1,1.5),(a+.55,Y+.27,1.3),(EMTX-.42,Y+.36,.9),(EMTX-.17,Y+.68,.56),(EMTX-.15,Y+1.1,.5)],wb,.055)                                          # hot from the conduit to the breaker
    w([(a+.36,y0+.35,1.55),(a+.37,y0+.02,1.5),(a+.62,y0-.12,1.3),(a+.95,y0+.25,1.0),(a+1.0,y0+1.7,.85),(a+.98,Y-.15,.85),(a+.66,Y+.5,1.1),(x0+2.9,Y+.6,1.45),(x0+2.1,Y+.5,1.62),(x0+1.9,Y+.25,1.62),(x0+1.9,Y+.02,1.6)],wb,.055)    # and on to the transformer
    w([(x0+2.24,Y+.02,1.6),(x0+2.25,Y+.3,1.62),(x0+2.5,Y+.68,1.6),(x0+3.4,Y+.75,1.3),(EMTX-.5,Y+.74,.9),(EMTX-.02,Y+.86,.56),(EMTX+.02,Y+1.1,.5)],ww,.055); w([(x0+2.58,Y+.02,1.6),(x0+2.6,Y+.35,1.64),(x0+2.95,Y+.82,1.6),(x0+3.8,Y+.87,1.25),(EMTX-.3,Y+.86,.8),(EMTX+.12,Y+.95,.54),(EMTX+.15,Y+1.12,.46)],wg,.055)
    for k,m in enumerate((wr,wb)): X_=x0-.54+.2*k; w([(x0+.6+.34*k,Y+.02,1.6),(x0+.6+.33*k,Y+.3,1.62),(x0+.32+.22*k,Y+.5+.13*k,1.4),(x0-.18+.12*k,Y+.36+.14*k,.95),(X_+.03,Y-.3,.7),(X_,16.6,.58),(X_,14.2,.68),(X_,13.1,1.05),(X_,12.5,1.1)],m,.055)     # 24 volts to the terminal blocks
    P=Part('tie'); [P.box(x0-.62,y,.5,x0-.26,y+.07,.68,blackt,.02) for y in (14.9,17.4)]; P.done(); emtpipe(Y+1.2,27,-1); emtpipe(-.3,13.2,1); [strap(y) for y in (22.05,8.75,3.6)]
# ---------------------------------------------------------------- the bus: one cable from device to device, both wires and the shield at every plug
WAYS=[]; YD=[6.55,6.95,6.5,6.9,6.6]
def busend(i,side,z):
    """the open end of a cable below a plug: jacket, foil, two wires and the bare one"""
    x=XP[i]; q=x+side*.2; y=BOT-.72; P=PLUGZ[i]
    cable_y=BOT-1.02; w([(x-.2,BOT-.02,P),(x-.2+side*.03,BOT-.34,P+.03),(q-.05,y,z+.03),(q-.03,cable_y,z)],ww,.05); w([(x,BOT-.02,P+.02),(x+side*.05,BOT-.34,P+.06),(q+.04,y,z+.05),(q+.03,cable_y,z)],wblue,.05); w([(x+.2,BOT-.02,P),(x+.2+side*.03,BOT-.36,P-.02),(q+.08,y,z-.03),(q+.02,cable_y,z)],steelx,.028)
    F=Part('foil'); F.cyl(q,z,cable_y-.02,cable_y+.1,.085,foilm,axis='y',seg=14); F.done(); return (q,cable_y,z)
def bus():
    for i in range(5):
        za,zb=[max(1.15,PLUGZ[k]*.86) for k in (i,i+1)]; a=busend(i,1,za); b=busend(i+1,-1,zb); y=YD[i]; z=1.35-(i%2)*.32; mid=(a[0]+b[0])/2
        pts=[a,(a[0]+.06,BOT-1.7,za),(a[0]+.75,y+.02,z),(mid,y-.12,z),(b[0]-.75,y+.02,z),(b[0]-.06,BOT-1.7,zb),b]
        if PASS=='broken' and i==3: broken(pts,mid,y,z)
        else: tube(pts,jacketm,.105,.75,'bus',4)
        WAYS.append([[round(c,2) for c in p] for p in ([XP[i],BOT-.2,PLUGZ[i]],*fillet(pts,.75),[XP[i+1],BOT-.2,PLUGZ[i+1]])])
def broken(pts,mid,y,z):
    x0,x1=mid-.75,mid+.75; yl=lambda x:y-.12+.02*abs(x-mid); tube([*pts[:3],(x0,yl(x0),z)],jacketm,.105,.75,'bus',4); tube([(x1,yl(x1),z),*pts[4:]],jacketm,.105,.75,'bus',4)
    for x,s in ((x0,1),(x1,-1)): F=Part('foil'); F.cyl(y-.12,z,min(x-s*.04,x+s*.16),max(x-s*.04,x+s*.16),.088,foilm,axis='x',seg=14); F.done()
    w([(x0,y-.1,z),(mid-.3,y-.02,z+.06),(mid+.3,y-.24,z+.05),(x1,y-.1,z)],ww,.055); w([(x0,y-.14,z),(mid-.35,y-.28,z+.1),(mid-.14,y-.52,z+.3)],wblue,.055); w([(x1,y-.14,z),(mid+.4,y+.05,z+.1),(mid+.2,y+.3,z+.32)],wblue,.055); w([(x0,y-.12,z),(mid,y+.02,z-.08),(x1,y-.12,z)],steelx,.03)
def resistor(i):
    x,y,z=XP[i],BOT-.42,PLUGZ[i]+.2; P=Part('res'); P.cyl(y,z,x-.22,x+.02,.06,resb,axis='x',seg=14); [P.cyl(y,z,x-.2+k*.055,x-.175+k*.055,.064,m,axis='x',seg=14) for k,m in enumerate(bandm)]; P.done(); w([(x-.2,BOT-.1,z-.18),(x-.27,y+.05,z),(x-.22,y,z)],steelx,.016); w([(x,BOT-.1,z-.18),(x+.07,y+.05,z),(x+.02,y,z)],steelx,.016)
def ground():
    P=Part('gbar'); x0,y,z=1.7,8.6,.0; [P.cyl(x,y,z,z+.45,.13,offw,seg=12) for x in (x0+.15,x0+1.65)]; P.box(x0,y-.16,z+.42,x0+1.8,y+.16,z+.56,brs,.03); [P.cyl(x0+.3+k*.3,y,z+.55,z+.66,.1,steelx,seg=6,smooth=False) for k in range(5)]; P.done()
    w([(XP[0]+.2,BOT-.05,PLUGZ[0]),(XP[0]+.05,BOT-.5,1.3),(4.6,BOT-1.3,1.25),(3.4,8.95,1.0),(2.9,8.62,.72)],wg,.055); w([(2.0,8.6,.7),(1.55,8.2,.9),(1.4,DUCT+DH+.1,1),(1.45,DUCT+.9,.8),(1.4,DUCT-.3,.8),(1.3,2.6,.5),(1.4,.4,.5)],wg,.075); SPOT['ground']=(2.6,8.6,.7)
# ---------------------------------------------------------------- the bench
def tilted(paint,x,y,z,a):
    """things standing on the bench, leaning back by a degrees around their lower front edge"""
    kit.ROOT=E=bpy.data.objects.new('lean',None); sc.collection.objects.link(E); paint(); kit.ROOT=None; E.location=v(x,y,z); E.rotation_euler=(-rad(a),0,0)
    c,s=math.cos(rad(a)),math.sin(rad(a)); return lambda p,q,r=0:(x+p,y+q*c+r*s,z-q*s+r*c)
rad=math.radians
def quad(f,x,y,w_,h,r=0): return [c for p in ((x,y+h),(x+w_,y+h),(x,y),(x+w_,y)) for c in f(p[0],p[1],r)]
def scope():
    W,H=13.6,7.3
    def paint():
        P=Part('sc'); P.box(0,.25,-3.6,W,H,-.3,bodyg,.3,3); P.box(.05,.3,-.5,W-.05,H-.05,0,bodyg,.22,3); P.box(.3,.75,-.05,9.1,H-.35,.04,blackx,.12,3); P.box(.5,.95,.02,8.9,H-.55,.05,glassb,0); [P.box(x,0,-.9,x+1.2,.35,-.2,rub,.08) for x in (.8,W-2)]
        for x,y,r in ((9.95,5.15,.36),(11.1,5.15,.36),(12.6,5.15,.42),(9.95,3.55,.28),(11.1,3.55,.28),(12.6,3.55,.34)): P.cyl(x,y,-.05,.1,r*1.2,keyg,seg=28); P.cyl(x,y,.05,.62,r,knob,seg=28,r2=r*.92); P.box(x-.03,y+r*.2,.6,x+.03,y+r*.85,.64,ww,0)
        for i in range(4): P.box(9.6+i*.92,2.35,-.02,10.3+i*.92,2.62,.12,(keyy,keyb,keyg,keygr)[i],.05)
        for x in (10.0,11.4,12.8): P.cyl(x,1.3,0,.12,.34,steelx,seg=24); P.cyl(x,1.3,.1,.5,.22,steelx,seg=20); P.cyl(x,1.3,.48,.52,.15,hole,seg=16)
        P.done(); decal('scope',9.5,6.1,.012,3.7); decal('knobs',9.3,4.3,.012,4.1); decal('chan',9.2,1.7,.012,4.4)
        P=Part('bnc'); P.cyl(10.0,1.3,.3,.95,.27,blackt,seg=20); P.cyl(10.0,1.3,.9,1.35,.17,blackt,seg=16); P.done()
    f=tilted(paint,2.3,.1,9.0,9); SPOT['scope']=quad(f,.5,.95,8.4,5.8,.05); a=f(10,1.3,1.25); b=(23.8,.62,11.2)
    tube([a,(a[0],a[1]-.1,a[2]+.6),(a[0]+1.2,.22,12.9),(17.2,.2,13.6),(21.4,.2,13.2),(22.8,.5,11.4),b],cord,.1,.9)
def probe():
    P=Part('pod'); P.box(23.8,.08,10.5,27.8,1.0,11.9,slate,.22,3); P.cyl(.6,11.2,23.55,23.85,.24,blackt,axis='x',seg=18); P.cyl(.72,10.9,27.75,28.0,.13,redm,axis='x',seg=14); P.cyl(.45,11.5,27.75,28.0,.13,blackt,axis='x',seg=14); P.done()
    me=decal('probe',0,0,0,3.5); me.matrix_world=Matrix.Translation(v(24.05,1.012,11.65))@Matrix.Rotation(-math.pi/2,4,'X'); SPOT['pp']=(28.0,.72,10.9); SPOT['pm']=(28.0,.45,11.5)
def dmm():
    W,H=3.5,7.2
    def paint():
        P=Part('dm'); P.box(0,0,-1.75,W,H,-.12,redh,.42,4); P.box(.24,.24,-.4,W-.24,H-.24,.03,char,.24,3); P.box(.42,H-2.1,0,W-.42,H-.62,.07,blackx,.1,3); P.box(.55,H-1.98,.05,W-.55,H-.74,.08,lcdg,0); P.cyl(W/2,2.9,0,.1,1.0,blackx,seg=44); P.cyl(W/2,2.9,.08,.42,.56,knob,seg=36,r2=.5); P.box(W/2-.13,2.4,.38,W/2+.13,3.42,.5,knob,.05)
        for i in range(4): P.box(.55+i*.62,4.55,0,1.03+i*.62,4.8,.09,(keyy,keyg,keyg,keyg)[i],.05)
        for x in (.85,1.75,2.65): P.cyl(x,.95,0,.09,.24,(blackx,blackx,redm)[int(x>2)*2],seg=22); P.cyl(x,.95,.08,.1,.12,hole,seg=16)
        for x,m in ((1.75,blackt),(2.65,redm)): P.cyl(x,.95,.05,.8,.17,m,seg=18)
        P.done(); decal('dmm',.6,H-.58,.045,2.3); decal('dial',W/2-1.4,1.52,.045,2.8); decal('jacks',.35,1.24,.045,2.8)
        P=Part('stand'); P.box(.6,.6,-1.9,W-.6,5,-1.8,redh,.05); P.done()
    f=tilted(paint,18.2,.1,9.2,17); SPOT['dmm']=quad(f,.55,H_:=5.22,2.4,1.24,.09); SPOT['dial']=f(1.75,2.9,.52); SPOT['com']=f(1.75,.95,.8); SPOT['volt']=f(2.65,.95,.8)
def tablet():
    W,H=10.0,6.7
    def paint():
        P=Part('tab'); P.box(0,0,-.34,W,H,0,char,.16,4); P.box(.06,.06,-.05,W-.06,H-.06,.02,glassb,.12,3); P.done()
    f=tilted(paint,31.4,.45,8.6,15); SPOT['tablet']=quad(f,.42,.42,W-.84,H-.84,.03); P=Part('ts'); P.box(34.0,.06,5.4,38.8,.2,9.6,steelx,.06); P.box(34.0,.1,9.5,38.8,.7,9.75,steelx,.05); P.box(35.4,.15,5.6,37.4,4.8,5.75,steelx,.05); P.done()
def tools():
    c=(44.6,9.6); pts=[]                                                                        # a coil of the purple cable
    for k in range(5): 
        r=2.15-.16*(k%2); pts+=[(c[0]+r*math.cos(t/16*math.tau),.17+.2*(k+t/16)*.8,c[1]+r*math.sin(t/16*math.tau)) for t in range(16)]
    pts+=[(c[0]+2.15,1.0,c[1]),(c[0]+1.6,.7,c[1]+2.0),(c[0]+.2,.18,c[1]+3.4),(c[0]-1.6,.17,c[1]+3.8)]; tube(pts,jacketm,.105,.3,'coil',4)
    e=pts[-1]; F=Part('foil'); F.cyl(e[1],e[2],e[0]-.16,e[0]+.02,.088,foilm,axis='x',seg=14); F.done(); w([e,(e[0]-.5,.16,e[2]-.06),(e[0]-1.0,.13,e[2]-.25)],ww,.05); w([e,(e[0]-.5,.16,e[2]+.05),(e[0]-1.05,.13,e[2]+.12)],wblue,.05); w([e,(e[0]-.4,.14,e[2]),(e[0]-.9,.09,e[2]+.4)],steelx,.028)
    P=Part('sd'); P.cyl(.36,13.2,24.6,27.4,.3,handle,axis='x',seg=10); P.cyl(.36,13.2,27.4,27.7,.18,handle,axis='x',seg=12); P.cyl(.36,13.2,27.6,31.0,.08,steelx,axis='x',seg=12); P.done()
    for x,z in ((36.2,12.7),(37.9,13.3)): P=Part('res'); P.cyl(.13,z,x-.14,x+.14,.07,resb,axis='x',seg=14); [P.cyl(.13,z,x-.12+k*.065,x-.09+k*.065,.075,m,axis='x',seg=14) for k,m in enumerate(bandm)]; P.done(); w([(x-.7,.08,z+.1),(x-.3,.12,z),(x+.3,.12,z),(x+.8,.08,z-.1)],steelx,.016)
room(); post(-.95); post(W1+.95); panel(); duct(DUCT,cover=CLOSED); duct(UP,cover=CLOSED); supervisor(); ahu(); vav(2); vav(3); drive(); meter(); supply(); bus(); resistor(0); ground()
if PASS!='noend': resistor(5)
if PASS=='third': resistor(3)
for i,(a,b,_,_) in enumerate(DEV): decal('plate%d'%i,(a+b)/2-2.1,21.85,.02,4.2)
chain24(); blocks(); bushing(2.5,UP+1.02); bushing(44.75,UP+1.14); bushing(4.6,6.8); bushing(44.75,6.8)
if CLOSED: decal('busmark',23.6,DUCT+.62,DZ+.115,4.0)
scope(); probe(); dmm(); tablet(); tools(); D.done()
# ---------------------------------------------------------------- light and camera
wo_=bpy.data.worlds.new('w'); sc.world=wo_; wo_.use_nodes=True; bg=next(n for n in wo_.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9ecee'); bg.inputs[1].default_value=float(args.get('sky',.75))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
area((-16,62,84),(20,10,2),40,float(args.get('key',560)),'#fff6ea'); area((84,34,84),(32,10,2),46,float(args.get('fill',240)),'#f1f6fb')
TX,TY,TZ=float(args.get('cx',23.7)),float(args.get('cy',9.9)),0
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o; a,b=rad(YAW),rad(PITCH)
o.location=v(TX+DIST*math.sin(a)*math.cos(b),TY+DIST*math.sin(b),TZ+DIST*math.cos(a)*math.cos(b)); o.rotation_euler=(v(TX,TY,TZ)-o.location).to_track_quat('-Z','Y').to_euler()
FW,FH=800,float(args.get('fh',460)); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/float(args.get('fw',50.6)); c.shift_x=float(args.get('sx',0)); c.shift_y=float(args.get('sy',0)); c.clip_end=2000; c.clip_start=.1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=6; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*FH/FW); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
bpy.context.view_layer.update()
def proj(p): q=w2c(sc,o,v(*p[:3])); return [round(q.x*FW,2),round((1-q.y)*FH,2)]
def border(q): r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=q[0]/FW,q[2]/FW; r.border_min_y,r.border_max_y=1-q[3]/FH,1-q[1]/FH
def around(pts,pad=2):
    q=[proj(p) for p in pts]; x=[a for a,_ in q]; y=[b for _,b in q]; k=2.5; return [max(0,math.floor((min(x)-pad)*k)/k),max(0,math.floor((min(y)-pad)*k)/k),min(FW,math.ceil((max(x)+pad)*k)/k),min(FH,math.ceil((max(y)+pad)*k)/k)]
def corners(x0,y0,z0,x1,y1,z1): return [(x,y,z) for x in (x0,x1) for y in (y0,y1) for z in (z0,z1)]
AREAS={'lower':around(corners(1,DUCT-.2,0,W1-1,DUCT+DH+.2,DZ+.2)),'upper':around(corners(1,UP-.2,0,W1-1,UP+DH+.2,DZ+.2)),'broken':around(corners(31,DUCT+.1,.6,33.6,DUCT+DH-.2,1.8)),'noend':around(corners(XP[5]-.5,BOT-.8,PLUGZ[5]-.2,XP[5]+.4,BOT+.1,PLUGZ[5]+.4)),'third':around(corners(XP[3]-.5,BOT-.8,PLUGZ[3]-.2,XP[3]+.4,BOT+.1,PLUGZ[3]+.4))}
def matrix():
    mi=o.matrix_world.inverted(); k=FW*c.lens/36
    def cam(p): return mi@v(*p)
    z=cam((0,0,0)); d=[cam(e)-z for e in ((1,0,0),(0,1,0),(0,0,1))]; w_=[-d[0].z,-d[1].z,-d[2].z,-z.z]; ox=FW/2-FW*c.shift_x; oy=FH/2+FW*c.shift_y
    mx=[k*q.x+ox*(-q.z) for q in (*d,z)]; my=[-k*q.y+oy*(-q.z) for q in (*d,z)]; s=w_[3]; return [[round(q/s,9) for q in row] for row in (mx,my,w_)]
json.dump({'M':matrix(),'spot3':{k:[round(q,3) for q in p] for k,p in SPOT.items()},'areas':AREAS,'ways':WAYS,'xp':XP,'plugz':PLUGZ,'dev':DEV,'frame':[FW,FH]},open(HERE+f'out/scene-{PASS}.json','w'))
if 'norender' in args: raise SystemExit
if 'crop' in args: border([float(z) for z in args['crop'].split(',')])
if 'area' in args: border(AREAS[args['area']])
r.filepath=HERE+OUT; t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',PASS,round(time.time()-t,1),'s',len(bpy.data.objects),'objects')
