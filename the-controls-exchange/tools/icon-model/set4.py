from base import *
from set3 import block
from set2 import screen
ICON.clear()
# ------------------------------------------------ the nine practice simulators: windows of a programming tool, no company marks
def pane(c,body='#f7fafc',dark=False): g=G(); g.box(-40,-32,-5,40,32,4,'#46545f' if not dark else '#222b32',3,3); g.box(-36.4,-28.4,3.4,36.4,18,5,body,.5); g.box(-37,19,3.4,37,29,5.6,m(c,'g'),.8); [g.cyl(-31+i*6,24,5,6.6,1.9,WHITE) for i in range(2)]; return g
@icon
def irm_sim(t):
    g=G(); B=m('#7a55b8','g'); g.box(-26,-26,-6,26,26,7,B,3)
    for i in range(4):
        q=-17+i*11.4
        for s in (-1,1): g.box(q-2.4,*sorted((s*25,s*38))[:1],-2,q+2.4,sorted((s*25,s*38))[1],2,m('#c9d2d8','s'),.4); a,b=sorted((s*25,s*38)); g.box(a,q-2.4,-2,b,q+2.4,2,m('#c9d2d8','s'),.4)
    g.box(-19,-19,6.6,19,19,8.4,'#f4f0fb',.8); g.end(); n=1 if t==0 else max(.05,min(1,t/.75)); p=[(-15,0),(-8,0),(-4,10),(3,-11),(8,3),(15,3)]; L=[math.dist(a,b) for a,b in zip(p,p[1:])]; q=sum(L)*n
    for a,b,l in zip(p,p[1:],L):
        if q<=0: break
        u=min(1,q/l); s=G((a[0],a[1],9.4),rz=math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))); s.cyl(0,0,0,l*u,1.9,m('#5a34a0','g'),'x',14); s.ball(0,0,0,1.9,m('#5a34a0','g')); s.end(); q-=l
irm_sim.view=(24,18); irm_sim.fit=(0,)
@icon
def qx_sim(t):
    g=pane('#6f8fbd'); 
    for x in (-32,32): g.box(x-1.4,-26,4.8,x+1.4,16,6.2,'#4a6a94',.2)
    for r,y in enumerate((8,-14)):
        g.box(-31,y-1,4.8,31,y+1,5.8,'#4a6a94',.1); on=t==0 or t>.2+r*.3; C=m('#2f86e0','g') if on else m('#b9c6d2')
        for x in ((-20,-13) if r==0 else (-20,-13)): g.box(x-1.5,y-7,4.8,x+1.5,y+7,8,C,.4)
        g.box(-6,y-6.4,4.8,10,y+6.4,8,WHITE if r==0 else '#e6eef8',.8); g.box(-6,y-6.4,4.6,10,y-4,8.4,C,.2); g.ring(21,y,6,5.4,1.7,m(RED,'g') if on else m('#b9c6d2'))
    g.end()
qx_sim.view=(20,12)
@icon
def ppcl_sim(t):
    g=pane('#33424e',WHITE); w=[(0,24,'#2f9a58'),(4,30,BLUE),(8,22,ORANGE),(8,28,BLUE),(4,18,'#2f9a58')]; n=int(t*6) if t else -1
    for i,(a,L,c) in enumerate(w): y=11-i*8.6; g.box(-33,y-1.6,4.8,-27,y+1.6,6,'#93a3af',.2); g.box(-22+a,y-2,4.8,-22+a+L,y+2,7.4,m(c,'g'),.6)
    if 0<=n<5: g.box(-35,11-n*8.6-4,4.7,35,11-n*8.6+4,5.4,m('#ffe27a'),.4)
    g.end()
ppcl_sim.view=(20,12)
@icon
def gfx_sim(t):
    g=pane('#7fae3a'); g.box(-31,2,4.8,-9,14,8,m(ORANGE,'g'),1.2); g.box(8,-6,4.8,31,8,8,m(BLUE,'g'),1.2); g.box(-31,-24,4.8,-9,-12,8,m('#3bb0c9','g'),1.2)
    for a in ((-9,7,1,9),(-1,1,1,9),(-1,1,8,3),(-9,-19,1,-17),(-1,-19,1,-1),(-1,-3,8,-1)): g.box(a[0],a[1],4.8,a[2],a[3],6.4,'#46545f',.1)
    g.end()
    if 0<t<.85:
        u=t/.85
        for y0,y1 in ((8,2),(-18,-2)):
            q=(-9+u*2*9,y0) if u<.5 else (0+(u-.5)*16,y1); b=G((q[0],q[1],9)); b.ball(0,0,0,4,m('#ffd84a','e')); b.end()
gfx_sim.view=(20,12); gfx_sim.fit=(0,)
@icon
def cct_sim(t):
    g=pane('#2f8f8a'); 
    for x,c in ((-24,'#8fc9f2'),(24,'#ffc890')): g.box(x-9,-24,4.8,x+9,14,6.6,m(c),.8); [g.box(x-6,8-i*9,6.2,x+6,11.4-i*9,7.4,WHITE,.3) for i in range(3)]
    g.end(); h=G((0,-5,9),rz=180*ease(t)); O=m('#f0a321','g'); h.cyl(0,0,-20,-16.6,9.4,O,'y',30); h.cyl(0,0,16.6,20,9.4,O,'y',30); h.lathe(0,0,[(.1,-16.6),(8,-16.6),(7,-9),(1.8,0),(7,9),(8,16.6),(.1,16.6)],m('#d5ecfa','g')); h.lathe(0,0,[(.1,-16),(8.4,-16),(7.6,-9),(.1,-6)],m('#e8853a','g')); h.end()
cct_sim.view=(18,12); cct_sim.fit=(0,)
@icon
def snap(t):
    g=G(); g.box(-40,-36,-6,40,36,3,'#1d252c',6,4); g.box(-32,6,2.6,-2,25,8,m('#35b45f','g'),2.4); g.box(0,-25,2.6,32,-6,8,m(ORANGE,'g'),2.4); g.box(-26,14,7.6,-12,17.4,9,WHITE,.4); g.box(8,-17,7.6,24,-13.6,9,WHITE,.4); g.box(-24,-24,2.6,-10,-20,5,m('#ffd84a','e'),.6); g.end(); p=[(-2,16,6),(16,16,6),(16,-6,6)]
    cord([(-2,16,5),(10,16,5),(16,10,5),(16,-6,5)],m('#c9d6df','g'),1.9)
    if 0<t<.8: u=t/.8; q=(-2+18*min(1,u*2),16,6) if u<.5 else (16,16-22*(u*2-1),6); b=G(q); b.ball(0,0,0,5,m('#7dffa0','e')); b.end()
snap.view=(20,14); snap.fit=(0,)
@icon
def kitcontrol(t):
    u=5*math.sin(t*tau); g=G(); block(g,-19,19+u*.5,20,15,'#2fa455'); block(g,20,-19-u*.5,20,15,VIOLET); g.end(); cord([(2,15+u*.5,0),(22,16+u*.3,0),(28,8,0),(26,-4-u*.5,0)],m('#56646f'),2.2); cord([(-1,-23-u*.5,0),(-22,-24,0),(-28,-10,0),(-26,4+u*.5,0)],m('#56646f'),2.2)
    for x,y in ((2,15+u*.5),(-1,-23-u*.5)): b=G((x,y,1)); b.ball(0,0,0,4.4,m(GOLD,'g')); b.end()
kitcontrol.view=(20,14)
@icon
def ebo(t):
    g=G(); g.box(-22,-14,-7,14,34,7,m('#f5c62b','g'),2.4); g.box(-16,14,6.6,8,28,8.4,WHITE,.6); g.box(-16,1,6.6,8,4.6,8,'#8a6a10',.4); g.box(-16,-7,6.6,0,-3.4,8,'#8a6a10',.4)
    for y in (24,4): g.cyl(y,0,-36,-22,2.2,GRAY,'x'); tri(g,-26,y,-2.6,2.6,6,m('#56646f'))
    g.end(); h=G((22,-22,8)); h.box(-17,-14,-6,17,14,6,m('#35a04f','g'),2.4); h.box(-10,1,5.6,10,8,7.4,WHITE,.6); h.box(-10,-8,5.6,4,-4,7,'#d8f3dd',.4); h.end(); cord([(14,8,0),(24,8,2),(24,-4,5),(24,-10,7)],m('#56646f'),2.2)
    if 0<t<.85: u=t/.85; b=G((-34+u*48,24-u*20,9) if u<.7 else (14+(u-.7)*30,8-(u-.7)*40,10)); b.ball(0,0,0,4.8,m('#ff8a4a','e')); b.end()
ebo.view=(20,14); ebo.fit=(0,)
@icon
def palette(t):
    g=G(rz=10*math.sin(t*tau)); pts=[(36*math.cos(math.radians(a)),30*math.sin(math.radians(a))) for a in range(-60,281,12)]+[(8,-14),(14,-22)]; g.slab(pts,-4,4,m('#d9a066'),2); 
    for i,(x,y,c) in enumerate(((-20,8,RED),(-4,18,GOLD),(14,14,'#2fae52'),(25,1,BLUE),(-19,-10,VIOLET))): k=1+.35*math.sin(pi*max(0,min(1,(t-.12*i)/.4))); g.ball(x,y,4,6.6*k,m(c,'g'),sz=.7)
    g.end(); b=G((18,-14,10),rz=38+8*math.sin(t*tau)); b.cyl(0,0,-6,34,2.4,m('#5b3a22'),'y'); b.cyl(0,0,-14,-5,3.2,m('#b9c4cb','s'),'y'); b.cyl(0,0,-26,-13,.6,m(BLUE,'g'),'y',r2=4); b.end()
palette.view=(18,14); palette.fit=(0,)
@icon
def theme(t):
    g=G(rz=-16*math.sin(t*tau)); ring=lambda x,r,a,b,n: [(x+r*math.cos(math.radians(a+(b-a)*k/n)),r*math.sin(math.radians(a+(b-a)*k/n))) for k in range(n+1)]; o,q,M=ring(-2,30,63,297,26),ring(12,27,92,268,26),m('#ffd35a','g'); [g.slab([o[k],o[k+1],q[k+1],q[k]],-6,6,M,0) for k in range(26)]; g.end()
    for k,(x,y,r) in enumerate(((18,14,11),(27,-14,7.4),(6,-4,5.4))): w=1-.55*pulse(t,.15+k*.2,.4+k*.2); s=G((x,y,4),k=w,rz=30*t*0); star_(s,r); s.end()
def star_(g,R):
    P=g.P; p=[((R if i%2==0 else R*.42)*math.sin(i*pi/4),(R if i%2==0 else R*.42)*math.cos(i*pi/4)) for i in range(8)]; a=[P.bm.verts.new(v(x,y,0)) for x,y in p]; f=[]
    for s in (1,-1): q=P.bm.verts.new(v(0,0,s*4)); f+=[P.bm.faces.new((a[i],a[(i+1)%8],q)) for i in range(8)]
    bmesh.ops.recalc_face_normals(P.bm,faces=f); P._finish(f,m('#8fd0ff','g'))
theme.view=(16,10); theme.fit=(0,)
if __name__=='__main__': main()
