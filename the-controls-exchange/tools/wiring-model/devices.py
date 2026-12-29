# The devices of the wiring diagrams: brand-neutral, every measure in units of the drawing (the drawing is 400 units wide). Straight view from a little above, so that wires drawn by the page fit exactly.
# devices.py px=2.7 spp=48 only=trn,act     pictures go to out/<name>.png, terminals and faces to out/devices.json
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import kit; from kit import *; from parts import *; from solids import *; import time
args=dict(a.split('=') for a in sys.argv[1:]); PX=float(args.get('px',2.7)); SPP=int(args.get('spp',48)); ONLY=args.get('only'); sc=bpy.context.scene; rad=math.radians; PITCH=rad(16); PAD=16
wall_=mat('w_wall','#dfe2e3',.9); steelx=mat('w_steel','#c8cdd0',.24,1); offw=mat('w_offw','#e6e8e7',.42,bump=.02,bscale=80); lgray=mat('w_lgray','#c3c9cd',.42,bump=.02,bscale=80); slate=mat('w_slate','#39434b',.42,bump=.03,bscale=80); char=mat('w_char','#262b30',.45,bump=.03,bscale=80); blackx=mat('w_black','#16181a',.4,bump=.02,bscale=80)
glass=mat('w_glass','#0a0d10',.08,coat=1); lcd=mat('w_lcd','#b4c3a6',.2,coat=.7); greenp=mat('w_green','#2f8a3c',.42,bump=.015,bscale=80); orangep=mat('w_orange','#d9691c',.42); hole=mat('w_hole','#0a0b0c',.9); redm=mat('w_red','#c22a22',.4); galvx=mat('w_galv','#b3b9bd',.4,.85,bump=.05,bscale=6); wool=mat('w_wool','#e6d28f',.95,bump=.8,bscale=8)
lam=mat('w_lam','#5a6065',.5,.7,bump=.4,bscale=60); wb=mat('w_wb','#1d2023',.4); wr=mat('w_wr','#c42d23',.42); ww=mat('w_ww','#eceded',.45); keyg=mat('w_keyg','#aab2b8',.5); keyy=mat('w_keyy','#e0ae2a',.45); knob=mat('w_knob','#3a4249',.5); tan=mat('w_tan','#c8a064',.45); silic=mat('w_silic','#dfe6e6',.18,coat=.6); lens=mat('w_lens','#9aa3a8',.25,coat=.5); clear=mat('w_clear','#eef4f6',.05,alpha=.16,coat=1); shaft=mat('w_shaft','#a9afb3',.35,1,bump=.1,bscale=10); blade2=mat('w_blade','#3f474e',.36); tipm=mat('w_tip','#d6dadd',.18,1); redh=mat('w_redh','#a8261d',.55,bump=.05,bscale=60); alux=mat('w_alu','#b9bfc3',.34,.8,bump=.03,bscale=60)
OUT={}; ROOTS={}; CUR=None
def spot(k,x,y,z,w=None,h=None): CUR['spots'][k]=(x,y,z,w,h)
def term(k,x,y,z): CUR['terms'][k]=(x,y,z)
def screw(Q,x,y,z,r,a=20):
    Q.cyl(x,y,z-1.5,z+.25,r+1.7,hole,seg=28); Q.cyl(x,y,z-1,z+1.1,r,steelx,seg=28,r2=r*.93); rbox(Q,x,y,z+1.1,r*1.55,r*.26,.5,hole,a,'z',0)
def block(Q,x,y,keys,m=None,p=44,h=40,d=30,z=0,up=False):
    """a terminal block: x is the middle of the first pole, y the lower edge. up: the wires come from above, else from below"""
    m=m or greenp; n=len(keys); x0=x-p/2; Q.box(x0,y,z,x0+n*p,y+h,z+d,m,1.4,3)
    for i,k in enumerate(keys):
        c=x+i*p; ys=y+h*(.42 if up else .58)
        if i: Q.box(c-p/2-.5,y+1.2,z+d-.6,c-p/2+.5,y+h-1.2,z+d+.12,hole,0); Q.box(c-p/2-.5,y+h-.6,z+2,c-p/2+.5,y+h+.12,z+d-1.4,hole,0)
        screw(Q,c,ys,z+d,8.6,(18,-24,64,8,-52)[i%5]); spot('@'+k,c,ys,z+d+1.6)
        if up: Q.box(c-8.5,y+h-1,z+6,c+8.5,y+h+.15,z+d-6,hole,0); Q.box(c-6,y+h-2,z+9,c+6,y+h+.2,z+d-9,steelx,0) if 0 else None; term(k,c,y+h,z+d/2)
        else: Q.box(c-8,y+1.2,z+d-1,c+8,y+h*.2,z+d+.15,hole,0); term(k,c,y+h*.12,z+d+.3)
def mark(x,y,z,w=24,dark=True): decal('mkd' if dark else 'mkl',x,y,z,w)
def small(Q,x,y,z,r=4.4,a=30): Q.cyl(x,y,z-.4,z+1.6,r,steelx,seg=24,r2=r*.9); rbox(Q,x,y,z+1.6,r*1.5,r*.3,.5,hole,a,'z',0)
# ---------------------------------------------------------------- the devices
def ctl():
    Q=Part('ctl'); Q.box(0,0,0,392,130,14,lgray,3,3); Q.box(4,3,8,388,84,48,slate,5,4); Q.box(186,9,47,380,53,48.5,blackx,3); Q.box(190,12.5,48,376,49.5,49,glass,2); [small(Q,x,120,14) for x in (10,382)]
    for i in range(3): Q.cyl(148+i*12,31,47.6,49,3,lens,seg=20); spot(f'led{i}',148+i*12,31,49.2)
    Q.done(); mark(14,18,48.3,26); spot('name',46,31,48.3); spot('lcd',190,12.5,49.1,186,37); spot('shelf',0,86,14); spot('names',0,70,48.3); return 392,130
def plug(n):
    def f(): Q=Part('plug'); block(Q,22,0,[str(i) for i in range(n)],up=True,h=44,d=34); Q.done(); return n*44,44
    return f
def duct():
    Q=Part('duct'); Q.box(0,92,0,150,96,60,galvx,.4); Q.box(0,96,0,150,108,58,wool,1.5,3); Q.box(0,108,0,150,109.5,56,foilj,.3)
    Q.cyl(75,30,88,92.4,17,blackx,axis='y',seg=30); Q.cyl(75,30,108,186,4.2,steelx,axis='y',seg=24); Q.cyl(75,30,150,186,5,steelx,axis='y',seg=24); Q.box(63,109.4,18,87,111,42,blackx,.6)
    Q.box(18,34,0,132,90,44,offw,4,4); [small(Q,x,82,44,3.6) for x in (26,124)]; block(Q,53,0,['1','2'],d=36,z=4); Q.done(); mark(62,62,44.4,25,False); spot('names',0,47,44.4); return 150,190
def dp():
    Q=Part('dp'); Q.box(0,38,0,132,160,30,lgray,5,4); Q.cyl(66,108,28,46,44,char,seg=72); Q.cyl(66,108,45,52,37,char,seg=72,r2=34); Q.cyl(66,108,51,60,25,offw,seg=60,r2=23.5); Q.box(64.6,109,60,67.4,129,61.2,redm,.3)
    for a in range(-120,121,30): rbox(Q,66+30.5*math.sin(rad(a)),100+30.5*math.cos(rad(a)),52.2,1.6,5,.8,offw,-a if 0 else a,'z',0) if 0 else None
    for y in (136,80): Q.cyl(y,16,-16,2,6,brs,axis='x',seg=20); Q.cyl(y,16,-18,-13,7,brs,axis='x',seg=20,r2=5)
    [small(Q,x,y,30,3.6) for x in (10,122) for y in (64,150)]; block(Q,26,0,['nc','c','no'],p=40,d=38,z=0); Q.done(); spot('dial',66,108,61.5); spot('names',0,48,30.4); return 132,160
def ring(two=False):
    Q=Part('ring'); shell(Q,20,44,14,44,blackx,'z',66,118,seg=84); Q.box(8,38,6,124,86,46,blackx,4,3); Q.box(-4,56,0,136,64,8,blackx,2); Q.cyl(100,70,45.6,47.4,9,offw,seg=32); rbox(Q,100,70,47.6,12.4,2.4,.8,hole,35,'z',0); Q.cyl(32,70,45.6,47.6,3.4,lens,seg=20); block(Q,44,0,['1','2'],d=36,z=4); Q.done(); spot('led',32,70,47.8); spot('trim',100,70,47.5); spot('names',0,48,46.4)
    tube([(-62,160,52),(18,160,52),(46,136,56),(66,118,40),(70,116,6),(110,116,4),(200,116,4)],wb,5,16,'hot'); two and tube([(-62,144,52),(12,144,52),(42,124,58),(56,112,42),(62,108,6),(110,98,4),(200,98,4)],ww,5,16,'hot2'); spot('wirein',-62,160,52); spot('wireout',200,116,4); return 132,164
def trn():
    Q=Part('trn'); Q.box(0,40,0,124,166,42,offw,5,4); Q.box(12,104,41,112,154,43,blackx,2.5); Q.box(16,108,42.4,108,150,43.6,lcd,1)
    for y in (134,92): Q.cyl(y,20,122,142,5.6,brs,axis='x',seg=20); Q.cyl(y,20,136,142,7.6,brs,axis='x',seg=20,r2=4.6)
    block(Q,40,0,['+','-'],d=38,z=2); Q.done(); mark(14,66,42.4,26,False); spot('names',0,49,42.4); spot('lcd',16,108,43.8,92,42); return 124,166
def rh():
    Q=Part('rh'); Q.box(8,40,0,124,166,34,offw,7,5); Q.box(26,108,33,106,150,34.8,blackx,3); Q.box(29,111,34,103,147,35.2,glass,1.5)
    for i in range(5): Q.box(34,66+i*5,33.4,98,68.2+i*5,34.25,hole,.2)
    block(Q,22,0,['24','c','o'],d=36,z=0); Q.done(); mark(57,89,34.4,17,False); spot('names',0,51,34.4); spot('lcd',29,111,35.3,74,36); return 132,166
def act():
    Q=Part('act'); Q.box(0,38,6,132,176,52,slate,8,5); Q.cyl(66,120,50,57,45,char,seg=72); Q.cyl(66,120,56,58,42,blackx,seg=72); Q.box(104,66,51,124,80,54,redm,2)
    block(Q,22,0,['c','24','y'],d=40,z=2); Q.done(); decal('quarter',16,70,58.3,100); mark(8,63,52.4,20); spot('hub',66,120,58); spot('names',0,50,52.4); return 132,176
def hub():
    Q=Part('hub'); Q.cyl(0,0,0,16,16,steelx,seg=44); rbox(Q,0,0,12,46,22,14,steelx,0,'z',2.5); [Q.cyl(s*17,0,16,24,4.2,inox,seg=6,smooth=False) for s in (-1,1)]; Q.cyl(0,0,14,26,9,shaft,seg=36); rbox(Q,0,30,2.6,5,26,3.4,redm,0,'z',.8); o=Q.done(); spot('hub',0,0,0); return 0,0
def relay():
    Q=Part('relay'); Q.box(-20,66,0,120,90,5,galvx,.6); [Q.box(-20,y,0,120,y+3,10,galvx,.5) for y in (62,91)]; Q.box(6,36,4,94,122,34,blackx,3,3); Q.box(17,56,32,83,101,72,offw,3,3); Q.box(24,62,71.4,76,95,72.6,lgray,1); Q.cyl(68,68,72.2,74,3.2,lens,seg=20)
    block(Q,28,0,['a1','a2'],blackx,d=34,z=2); block(Q,28,120,['11','14'],blackx,d=34,z=2,up=True,h=38); Q.done(); mark(31,65,72.8,26,False); spot('led',68,68,74.4); spot('names',0,46.5,34.4); spot('names2',0,109,34.4); return 100,158
def fan():
    Q=Part('fanb'); R=58; CY=114; Q.box(12,38,0,104,62,38,char,2,2); [Q.box(R+sx*46-12,CY+sy*46-12,0,R+sx*46+12,CY+sy*46+12,40,char,5,3) for sx in (-1,1) for sy in (-1,1)]; shell(Q,53,58,0,40,char,'z',R,CY,seg=96); disc(Q,20,3,10,char,'z',R,CY,48); [rbox(Q,R,CY,5,4,106,4,char,a,'z',.4) for a in (45,-45)]
    for sx in (-1,1): [small(Q,R+sx*48,CY+sy*48,40,4,sx*sy*30) for sy in (-1,1)]
    block(Q,36,0,['l','n'],blackx,d=36,z=0); Q.done(); spot('hub',R,CY,28); spot('names',0,49,38.4); return 116,172
def blades():
    Q=Part('bl'); disc(Q,19,8,30,blackx,'z',0,0,56,2)
    for b in range(5):
        a0=b*72; rows=[]
        for i in range(8):
            t=i/7; r_=17+(50-17)*t; rows.append([Q.bm.verts.new(v(r_*math.cos(rad(a0+20*t+q*(54-10*t)/8)),r_*math.sin(rad(a0+20*t+q*(54-10*t)/8)),10+18*(q/8)**.9*(1-.25*t))) for q in range(9)])
        f=[Q.bm.faces.new((rows[i][q],rows[i+1][q],rows[i+1][q+1],rows[i][q+1])) for i in range(7) for q in range(8)]; Q._finish(f,blade2,True)
    o=Q.done(); m=o.modifiers.new('s','SOLIDIFY'); m.thickness=1.3*S; mark(-10,-10,30.4,20); spot('hub',0,0,0); return 0,0
def feed():
    Q=Part('feed'); Q.box(0,38,0,96,140,34,lgray,5,4); Q.box(26,66,33,70,126,36,blackx,2); Q.box(36,74,34,60,118,44,char,2,3); Q.box(40,98,43,56,115,54,blackx,2,3); block(Q,26,0,['l','n'],blackx,d=36,z=0); Q.done(); [small(Q,x,128,34,3.2) for x in (8,88)] if 0 else None; spot('names',0,49,34.4); return 96,140
def vfd():
    Q=Part('vfd'); Q.box(0,36,0,240,196,56,lgray,7,5); Q.box(12,62,55,228,186,58,slate,5,3); Q.box(20,108,57,132,178,60,blackx,3); Q.box(25,113,59,127,173,60.8,lcd,1.5)
    for i in range(4): Q.box(148+(i%2)*36,142-(i//2)*26,57,178+(i%2)*36,162-(i//2)*26,62,keyg,3,3)
    Q.cyl(163,86,57,62,11,mat('w_go','#2f9a48',.4),seg=32); Q.cyl(199,86,57,62,11,redm,seg=32); [Q.box(24+i*10,195.6,8,28+i*10,196.4,48,hole,0) for i in range(20)]
    block(Q,30,0,['s1','c1','ai','c2','r1','r2'],p=36,d=40,z=2); Q.done(); mark(20,74,58.4,26); spot('names',0,49,56.4); spot('lcd',25,113,61,102,60); return 240,196
def rtub():
    """the control board of a rooftop unit with its terminals for a thermostat"""
    Q=Part('rtub'); pcb=mat('w_pcb','#1f6a45',.38,coat=.35); silk=mat('w_silk','#dfe9e2',.6); violet=mat('w_violet','#7a4fb0',.3,coat=.5,alpha=.92); case=mat('w_case','#20262c',.4,bump=.02,bscale=80); trace=mat('w_trace','#2c7f55',.38,coat=.35); gold=mat('w_gold','#c9a14a',.3,1)
    Q.box(0,30,0,320,172,6,galvx,1,2); Q.box(5,35,7,315,167,11,pcb,.6)
    for x in (12,308):
        for y in (58,160): small(Q,x,y,11,4,25)
    for i in range(7): x=28+i*44; Q.box(x-.9,68,10.7,x+.9,84,11.3,trace,0); Q.cyl(x,63,11,13.4,3.4,lens,seg=20); spot('lamp%d'%i,x,63,13.8)
    for y in (88,93,98): Q.box(112,y,10.7,300,y+1.1,11.25,trace,0)
    for i in range(4): x=146+i*41; Q.box(x,104,11,x+33,152,42,case,1.6,3); Q.box(x+5,122,41.6,x+28,138,42.3,silk,.2); [Q.box(x+6+j*8,99,10.7,x+9+j*8,104,12.4,gold,.2) for j in range(3)]
    Q.box(24,92,11,56,110,24,blackx,1.4); Q.box(28,95,23,52,107,36,violet,1.4,3); Q.box(31,99,35.6,37,103,36.6,tipm,.2); Q.box(43,99,35.6,49,103,36.6,tipm,.2)
    Q.box(74,90,11,104,114,14.4,blackx,.5); Q.cyl(78,110,14.2,14.8,1.6,lgray,seg=16); [Q.box(76+j*5,87,10.8,78+j*5,117,12,tipm,.1) for j in range(6)]
    for x in (72,94): Q.cyl(x,142,11,36,9,slate,seg=36); Q.cyl(x,142,35.6,36.4,7.6,alux,seg=36)
    Q.box(20,128,11,56,150,27,offw,1.2)
    for j,(x,y) in enumerate(((112,146),(122,146),(112,132),(122,132))): Q.box(x,y,11,x+5,y+9,13.4,(tan,blackx,tan,blackx)[j],.4)
    block(Q,28,0,['r','c','g','y1','y2','w1','w2'],blackx,d=34,z=4,h=44); Q.done(); mark(286,40,11.6,20) if 0 else None; spot('names',0,51,11.4)
    for x,m in ((26,wr),(34,wb),(42,mat('w_wg2','#2b8f3c',.42)),(50,ww)): tube([(x,139,24),(x,158,30),(x,186,20)],m,2.7,7,'har'+str(x))
    return 320,172
def fst():
    Q=Part('fst'); Q.box(0,38,0,112,124,36,lgray,5,4); Q.box(16,68,35,96,114,37,blackx,2); Q.box(20,88,36,92,94,38,offw,.5); Q.box(48,82,36.5,51,100,39.5,redm,.4); block(Q,34,0,['1','2'],d=38,z=0); Q.done()
    tube([(104,118,16),(104,142,16),(8,142,16),(8,156,16),(104,156,16),(104,168,16),(20,168,16)],cop,2.6,6.4,'cap'); spot('names',0,51,36.4); return 112,170
def smk():
    Q=Part('smk'); Q.box(0,38,0,112,158,36,offw,6,4); Q.cyl(56,108,34,50,36,offw,seg=72,r2=33); [rbox(Q,56+25*math.sin(rad(a)),108+25*math.cos(rad(a)),50,3,10,1.2,hole,a,'z',.2) for a in range(0,360,24)]; Q.cyl(56,108,49,56,14,lgray,seg=48,r2=12); Q.cyl(98,148,35.6,37.6,3.4,lens,seg=20); block(Q,34,0,['1','2'],d=38,z=0); Q.done(); spot('led',98,148,37.8); spot('names',0,50,36.4); return 112,158
def xf():
    Q=Part('xf'); Q.box(0,42,0,124,54,6,galvx,1); Q.box(8,46,4,116,146,26,char,3,3); Q.box(4,64,24,120,142,56,lam,1); Q.box(14,40,30,110,132,74,char,8,4); block(Q,40,0,['24','c'],blackx,d=38,z=2); Q.done(); mark(47,82,74.6,30); spot('names',0,54,74.6)
    for x,m in ((40,wb),(62,ww),(84,mat('w_wg','#2b8f3c',.42))): tube([(x,138,20),(x,156,20),(x,186,20)],m,4,6,'pri'+str(x))
    return 124,186
def sc_():
    Q=Part('sc'); Q.box(0,34,0,120,128,12,lgray,3,3); Q.box(5,40,8,115,124,42,slate,5,4); block(Q,22,0,['+','-','s'],p=38,d=34,z=0); Q.cyl(98,72,41.6,43.4,3.2,lens,seg=20); Q.cyl(86,72,41.6,43.4,3.2,lens,seg=20); Q.done(); mark(12,92,42.4,20); spot('name',36,102,42.4); spot('names',0,53,42.4); spot('tx',86,72,43.6); spot('rx',98,72,43.6); return 120,128
def resistor(c1,c2,c3):
    def f():
        Q=Part('res'); turned(Q,[(.1,-13),(4.6,-13),(5.6,-11),(5.6,-7),(4.5,-5),(4.5,5),(5.6,7),(5.6,11),(4.6,13),(.1,13)],tan,'x',0,8,40)
        for x,c,r in ((-9,c1,5.75),(-3,c2,4.65),(1,c3,4.65),(9,'#c39a3a',5.75)): turned(Q,[(r,x-1.2),(r,x+1.2)],mat('band'+c,c,.4),'x',0,8,40)
        Q.done(); tube([(-22,-14,8),(-22,0,8),(22,0,8),(22,-14,8)],tipm,1.1,3,'lead'); spot('mid',0,0,13); term('a',-22,-14,8); term('b',22,-14,8); return 0,0
    return f
def meter():
    W,H=176,330; Q=Part('dm'); Q.box(0,0,0,W,H,44,redh,20,5); Q.box(11,11,30,W-11,H-11,50,char,11,4); Q.box(18,H-108,48,W-18,H-26,52,blackx,5); Q.box(26,H-100,51,W-26,H-44,53,lcd,2); Q.cyl(W/2,122,49,53,56,blackx,seg=80)
    for i in range(4): Q.box(24+i*33,196,49,51+i*33,210,54,(keyy,keyg,keyg,keyg)[i],3,3)
    for x,m in ((44,blackx),(88,blackx),(132,redm)): Q.cyl(x,38,49,53,11,m,seg=36); Q.cyl(x,38,52.6,53.4,6,hole,seg=24)
    Q.done(); decal('dmm',28,H-43,52.3,96); decal('dial',W/2-55,67,53.4,110); decal('jacks',18,53,50.4,140); spot('lcd',26,H-100,53.3,W-52,56); spot('dial',W/2,122,53); spot('com',88,38,53); spot('v',132,38,53); spot('ma',44,38,53); return W,H
def dialk():
    Q=Part('kn'); Q.cyl(0,0,0,14,28,knob,seg=60,r2=25); rbox(Q,0,0,15,12,50,8,knob,0,'z',3); rbox(Q,0,17,19.3,3,14,.8,offw,0,'z',.2); Q.done(); spot('hub',0,0,0); return 0,0
def mplug(m):
    def f(): Q=Part('mp'); Q.cyl(0,0,0,16,9.4,m,seg=30); Q.box(-6,-26,3,6,4,15,m,3,3); Q.done(); spot('hub',0,0,0); spot('lead',0,-26,9); return 0,0
    return f
def probe(m):
    """tip at 0,0, the handle straight up; the page turns the picture around the tip"""
    def f():
        Q=Part('pr'); turned(Q,[(.2,0),(1.5,5),(1.7,34),(4.4,35),(4.6,46),(8.8,49),(9.4,53),(6.6,57),(6.4,66),(7.2,80),(7,120),(5.6,136),(3.4,150),(.2,151)],m,'y',0,10,44); turned(Q,[(.15,-.2),(1.7,5),(1.9,34.4)],tipm,'y',0,10,28)
        for h in range(6): turned(Q,[(7.6,84+h*5),(7.6,86+h*5)],m,'y',0,10,44)
        Q.done(); spot('tip',0,0,10); spot('end',0,150,10); return 0,0
    return f
LIST=dict(ctl=ctl,plug2=plug(2),plug3=plug(3),plug4=plug(4),duct=duct,dp=dp,ring=ring,trn=trn,rh=rh,act=act,hub=hub,relay=relay,fan=fan,blades=blades,feed=feed,vfd=vfd,rtub=rtub,fst=fst,smk=smk,xf=xf,sc=sc_,r500=resistor('#2f8a3c','#17191b','#5b3a20'),r250=resistor('#c22a22','#2f8a3c','#5b3a20'),r120=resistor('#5b3a20','#c22a22','#5b3a20'),meter=meter,dial=dialk,plugb=mplug(blackx),plugr=mplug(redm),prober=probe(redm),probeb=probe(blackx),ring2=lambda:ring(True))
# ---------------------------------------------------------------- light, camera, pictures
wo_=bpy.data.worlds.new('w'); sc.world=wo_; wo_.use_nodes=True; bg=next(n for n in wo_.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#eceff1'); bg.inputs[1].default_value=.72
def area(p,t,size,power,color='#ffffff'):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler()
area((-220,420,420),(80,80,0),300,9000,'#fff8ee'); area((520,200,460),(80,80,0),340,4200,'#eef4fb')
G=Part('wall'); G.box(-900,-900,-4,1300,1300,-.4,wall_,0); g=G.done(); g.is_shadow_catcher=True
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); sc.collection.objects.link(cam); sc.camera=cam; c.type='ORTHO'; c.clip_end=5000; cam.rotation_euler=(math.pi/2-PITCH,0,0)
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.015; sc.cycles.max_bounces=5; sc.cycles.transparent_max_bounces=12; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; r.threads_mode='FIXED'; r.threads=int(args.get('threads',2))
flat2=lambda p:(p[0],p[1]*math.cos(PITCH)-p[2]*math.sin(PITCH))      # seen from above, what stands out moves down
NOWALL=('r250','hub','blades','dial','plugb','plugr','prober','probeb','r500','r120'); res={}
def run(name):
    global CUR
    CUR={'terms':{},'spots':{'o':(0,0,0,None,None)}}; E=bpy.data.objects.new('root_'+name,None); sc.collection.objects.link(E); kit.ROOT=E; kit.CURVES.clear(); LIST[name](); kit.ROOT=None; bpy.context.view_layer.update()
    pts=[]
    for o in E.children_recursive:
        if o.type in('MESH','CURVE'): e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me=e.to_mesh(); pts+=[flat2((q.x/S,q.z/S,-q.y/S)) for q in (o.matrix_world@w.co for w in me.vertices)]; e.to_mesh_clear()
    pad=PAD if name not in NOWALL else 3; x0,x1=min(p[0] for p in pts)-pad,max(p[0] for p in pts)+pad; y0,y1=min(p[1] for p in pts)-pad,max(p[1] for p in pts)+pad; w,h=x1-x0,y1-y0
    g.hide_render=name in NOWALL; r.resolution_x,r.resolution_y=round(w*PX),round(h*PX); c.ortho_scale=max(w,h)*S; c.sensor_fit='AUTO'
    mx,my=(x0+x1)/2,(y0+y1)/2; q=v(mx,my*math.cos(PITCH),-my*math.sin(PITCH)); d=Vector((0,-math.cos(PITCH),math.sin(PITCH))); cam.location=q+d*140
    f=lambda p:[round(flat2(p)[0]-x0,2),round(y1-flat2(p)[1],2)]
    res[name]={'w':round(w,2),'h':round(h,2),'terms':{k:f(p) for k,p in CUR['terms'].items()},'spots':{k:f(p)+([round(p[3],2),round(p[4]*math.cos(PITCH),2)] if p[3] else []) for k,p in CUR['spots'].items()}}
    for k,p in CUR['spots'].items():
        if p[3]: a=f((p[0],p[1]+p[4],p[2])); res[name]['spots'][k][:2]=a      # a face starts at its upper left corner
    r.filepath=HERE+'out/'+name+'.png'; t=time.time(); bpy.ops.render.render(write_still=True) if 'norender' not in args else None; print('DONE',name,round(time.time()-t,1),flush=True)
    for o in list(E.children_recursive)+[E]: bpy.data.objects.remove(o,do_unlink=True)
names=ONLY.split(',') if ONLY else list(LIST)
for n in names: run(n)
p=HERE+'out/devices.json'; old=json.load(open(p)) if os.path.exists(p) else {}; old.update(res); json.dump(old,open(p,'w'),indent=1)
