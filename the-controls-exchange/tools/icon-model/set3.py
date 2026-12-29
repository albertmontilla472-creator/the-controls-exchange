from base import *
from set2 import laptop, board, screen
from set1 import glass
ICON.clear()
# ------------------------------------------------ cloud
@icon
def cloud_suite(t):
    cloud((2*math.sin(t*tau),14,0),1.12,'#cfe6fa'); g=G((0,-26,4)); g.box(-34,-9,-14,34,9,14,'#4f5d68',2.4); g.box(-28,-3,13.6,-4,3,15.2,'#8fa0ad',.6); [g.cyl(6+i*9,0,13.6,15.8,2.8,lamp(not pulse(t,.1+i*.2,.35+i*.2))) for i in range(3)]; g.end()
cloud_suite.view=(20,14)
@icon
def cloud_portal(t):
    g=G(); window(g,38,31); g.end(); cloud((-4+7*math.sin(t*tau),-6,10),.62,'#9ccdf5')
    for i in range(3): h=G((25,4-i*9,6)); h.box(-7,-2,-1,8,2,1,('#8fa0ad','#8fa0ad','#2fae52')[i],.4); h.end()
cloud_portal.view=(20,12)
@icon
def cloud_data(t):
    cloud((-4,16,-6),1.05,'#cfe6fa'); g=G((12,-34,8))
    for i in range(3): u=5*math.sin(pi*max(0,min(1,(t-.12*i)/.55))); g.cyl(0,0,i*13+u*i,11.4+i*13+u*i,19,m(('#4b8ac4','#5f9fd6','#4b8ac4')[i],'g'),'y',44); g.cyl(0,0,11+i*13+u*i,13+i*13+u*i,17.6,'#e3eff8','y',44)
    g.end()
cloud_data.view=(20,16); cloud_data.fit=(0,)
@icon
def cloud_recover(t):
    cloud((0,8,-6),1.2,'#cfe6fa'); r=G((4,-10,16),rz=360*ease(t)); r.cyl(0,0,-6,-3,24,WHITE,seg=48); r.ring(0,0,0,15.6,4,m('#2fae52','g'),-150,140); q=math.radians(140); tri(r,15.6*math.cos(q)-1,15.6*math.sin(q)-1,-3.4,3.8,10,m('#2fae52','g'),-130); r.end(); h=G((4,-10,16)); h.box(-1.6,-1.6,-2,1.6,10,1.4,DARK,.4); h.box(-1.6,-1.6,-2,8,1.6,1.4,DARK,.4); h.end()
cloud_recover.view=(16,10); cloud_recover.fit=(0,)
@icon
def cloud_remote(t):
    cloud((-4,18,-12),1.12,'#cfe6fa'); laptop((4,-14,6),1); c=G((4+10*math.sin(t*tau),-12+4*math.cos(t*tau)-4,12)); c.slab([(-7,11),(-7,-9),(-2,-4),(2,-12),(6,-10),(2,-2),(9,-2)],-1.5,1.5,WHITE,.4); c.end()
cloud_remote.view=(18,18); cloud_remote.fit=(0,)
# ------------------------------------------------ analytics, access, containers
@icon
def analytics(t):
    g=G((-5,2,-4)); board(g,32,33,PAPER,BLUE)
    for i,(h,c) in enumerate(((20,BLUE),(34,ORANGE),(26,'#2f9a58'),(44,RED))): u=1 if t==0 else ease(max(.02,min(1,(t-.08*i)/.6))); g.box(-25+i*13,-26,1.6,-15.4+i*13,-26+h*u,8,m(c,'g'),1)
    g.end(); glass((13,-9,18),14,k=1.05)
analytics.view=(20,12); analytics.fit=(0,)
@icon
def badge(t):
    u=there(t,.35,.65); g=G((20,0,-6)); g.box(-14,-34,-8,14,34,8,'#3b4750',3); g.box(-8,8,7.6,8,24,9.6,'#5d6c77',1); g.cyl(0,-10,7.6,10.4,5,lamp(.35<t<.8 or t==0,LED,'#e04a3a')); g.end(); h=G((-16+14*u,-4,10+4*u),rz=8); h.box(-17,-24,-1.6,17,20,1.6,WHITE,1.8); h.box(-17.4,12,-2,17.4,20.4,2.2,BLUE,1); h.box(-12,-9,1.4,2,7,2.6,'#cfe3f3',.4); h.cyl(-5,2,2.4,3.4,3.2,'#f0b48a',seg=18); h.slab([(-11,-8),(1,-8),(-1,-3),(-9,-3)],2.4,3.4,'#50708c',.2); h.box(-12,-19,1.4,10,-15,2.6,'#8fa0ad',.3); h.box(-5,20,-1,5,30,1,m('#8d99a2','s'),1); h.end()
badge.view=(20,12); badge.fit=(0,)
def crate(at,c,w=22):
    g=G(at); g.box(-w,-11,-13,w,11,13,m(c),1.2)
    for i in range(6): g.box(-w+4+i*(2*w-10)/5,-9,12.8,-w+6.4+i*(2*w-10)/5,9,14.6,m(c),.4)
    for x in (-w,w-2): g.box(x-.4,-11.4,-13.4,x+2.4,11.4,14.8,m(c),.5)
    return g.end()
@icon
def container(t):
    crate((-21,-24,0),'#2f7fd0',19); crate((21,-24,0),'#2f9a58',19); y=22*there(t,.4,.55); crate((0,-1+y*.75,0),ORANGE,19); q=G((0,-1+y*.75,0)); q.ring(0,20,0,6,2,m('#8d99a2','s')); q.cyl(-10,0,11,13,2,m('#8d99a2','s'),'y') ; q.end(); cord([(-14,10+y*.75,0),(0,18+y*.75,0),(14,10+y*.75,0)],m('#8d99a2','s'),1.6)
container.view=(26,18); container.fit=(0,.3)
# ------------------------------------------------ projects and service
def blueprint(at,w,h,k=1,rz=0,roll=True):
    g=G(at,k=k,rz=rz); g.box(-w,-h,-1.5,w,h,1.5,m('#2f6fc0'),.5); 
    for q in ((-w+5,h-9,w-5,h-7.4),(-w+5,-h+7,w-5,-h+8.6),(-w+5,-h+7,-w+6.6,h-7.4),(w-6.6,-h+7,w-5,h-7.4),(-4,-h+7,-2.4,4),(-w+5,3,6,4.6),(10,-h+7,11.6,-4),(10,-5,w-5,-3.4)): g.box(*q[:2],1.3,*q[2:],2.4,WHITE,.1)
    if roll: g.cyl(0,2,-w-2,w+2,5,m('#5b9ae0'),'x',28) if 0 else None
    return g
@icon
def project(t):
    g=blueprint((-5,5,-12),33,27); g.end(); u=9*swing(t); h=G((9,-14+u,8),rz=6*swing(t),rx=10); Y=m('#f7b41e','g')
    P=h.P; old=set(P.bm.faces); h.ball(0,-4,0,24,Y,sy=.92); h.cyl(0,0,-8,-4,31,Y,'y',48); h.box(-3,14,-20,3,20.4,22,m('#e39a10','g'),2) ; h.ball(0,-3,1,24.6,m('#e39a10','g'),sx=.14,sy=.95,sz=1); h.end(); k=G((9,-14+u,8),rx=10); k.box(-40,-60,-40,40,-60,40,Y,0) if 0 else None; k.end()
project.view=(20,18); project.fit=(0,)
@icon
def prj_plans(t):
    u=ease(t/.6) if 0<t<.6 else 1; w=33; x1=-w+2*w*max(.12,u); g=G((0,0,0)); g.box(-w,-26,-1.5,x1,26,1.5,m('#2f6fc0'),.4)
    for a in ((-26,16,14,18),(-26,-18,14,-16),(-26,-18,-24,18),(12,-18,14,18),(-26,0,-6,2),(-6,-18,-4,2)):
        if a[2]<x1: g.box(a[0],a[1],1.3,a[2],a[3],2.6,WHITE,.1)
    g.cyl(-w-3,0,-30,30,6.4,m('#5b9ae0','g'),'y',32); g.cyl(x1+3,0,-30,30,6.4,m('#5b9ae0','g'),'y',32)
    for x in (-w-3,x1+3): g.cyl(x,0,-31,31,2.4,WHITE,'y',20)
    g.end()
prj_plans.view=(20,16); prj_plans.fit=(0,)
@icon
def prj_tag(t):
    g=G((-30,20,0),rz=-26+16*math.sin(t*tau)*(1-t*.5)); g.slab([(-10,0),(4,-19),(66,-19),(66,19),(4,19)],-2.4,2.4,m('#f0cf7e'),1.6); g.cyl(4,0,2.2,3.6,5.4,'#b98a34'); g.cyl(4,0,3.4,4.2,3,DARK); g.text('T1',26,2,2.8,25,'#3a3320',.6); g.box(44,3,2.2,60,6,3.4,'#a88238',.2); g.box(44,-5,2.2,56,-2,3.4,'#a88238',.2); g.end(); cord([(-26,20,3),(-34,30,6),(-26,40,3),(-16,38,0)],m('#8a5a2c'),1.8)
prj_tag.view=(16,12); prj_tag.fit=(0,)
@icon
def prj_calc(t):
    g=G((-8,4,-4)); g.box(-24,-36,-6,24,32,6,'#55636e',4,3); g.box(-18,14,5.6,18,26,7.4,'#cfe3cf',.8); g.text('123' if t==0 else str(100+int(t*12)*37),4,20,7.4,12,'#1c2a20',.4)
    for r in range(4):
        for c in range(4): g.box(-18+c*9.6,3-r*9.6,5.6,-11+c*9.6,9.6-r*9.6,8,ORANGE if c==3 else WHITE,.8)
    g.end(); c=G((20,-20,12),ry=360*ease(t)); c.cyl(0,0,-3.4,3.4,17,m('#f3b72a','g'),seg=48); c.ring(0,0,0,16.4,3.4,m('#d8951a','g')); [c.text('$',0,0,s*3.6,24,'#8a5a0c',.8) for s in (1,)]; c.end()
prj_calc.view=(20,12); prj_calc.fit=(0,)
@icon
def prj_gantt(t):
    g=G(); board(g,39,32,PAPER,BLUE); g.box(-36,20,1.6,36,29,3,m('#5b9ae0'),.4); [g.box(-14+i*17,-28,1.6,-13.2+i*17,20,2.3,'#c9d6df',0) for i in range(3)]
    for i,(x,w,c) in enumerate(((-31,26,'#2f9a58'),(-18,30,ORANGE),(2,28,RED))): u=1 if t==0 else ease(max(.03,min(1,(t-.2*i)/.42))); y=8-i*14; g.box(x,y,1.6,x+w*u,y+8,5.4,m(c,'g'),1.2)
    g.end()
prj_gantt.view=(20,12)
@icon
def prj_check(t):
    g=G(); g.box(-30,-40,-3,30,34,1,m('#c98b4b'),2); g.box(-25.6,-36,.6,25.6,28,2.4,PAPER,.4); g.box(-12,28,0,12,38,5,m('#8d99a2','s'),1.8); g.cyl(0,39,0,5,4,m('#8d99a2','s'))
    for i in range(3):
        y=14-i*19; g.box(-2,y-2.4,2,20,y+2.4,3.4,'#8fa0ad',.3); g.box(-21,y-6.4,2,-8,y+6.4,3.2,'#d5dfe6',.4)
        if t==0 or t>.12+i*.22: tick(g,-14.4,y-1,3,8.6,m('#27a24a','g'))
    g.end()
prj_check.view=(20,10)
@icon
def prj_tools(t):
    a=46*there(t,.35,.6); g=G(); R_=m('#d63d2e','g'); g.box(-36,-34,-19,36,2,19,R_,2.4); g.box(-37,-4,-20,37,3,20,m('#a82a1e'),1); 
    for x in (-20,20): g.box(x-5,-7,19.4,x+5,4,22.4,m('#c9d2d8','s'),.8)
    g.end(); w=G((-10,8+a*.1,-4),rz=18); w.box(-3.4,-10,-2,3.4,22,2,m('#c5ced4','s'),1); w.ring(0,27,0,7,3.4,m('#c5ced4','s'),130,410); w.end(); s=G((12,8+a*.1,0),rz=-14); s.cyl(0,0,-8,14,1.8,m('#c5ced4','s'),'y'); s.cyl(0,0,14,34,4.4,m('#f2b51f','g'),'y'); s.end(); l=G((0,3,-19),rx=-a-28); l.box(-36,0,0,36,5,38,R_,2) ; l.end(); h=G((0,3,-19),rx=-a-28); h.box(-13,8.6,16,13,12,22,DARK,1); h.end()
prj_tools.view=(24,16); prj_tools.fit=(0,.5)
@icon
def prj_beacon(t):
    on=t==0 or int(t*6)%2==0; g=G((0,-26,0)); g.box(-34,-12,-16,34,4,16,'#4a5863',2.4); g.box(-26,-7,15.6,4,-2,17.4,'#8fa0ad',.4); g.cyl(16,-4,15.6,18,3,lamp(not on)); g.cyl(0,0,4,10,22,m('#8d99a2','s'),'y',44); g.end(); d=G((0,-16,0)); D=m('#ff4a38','e') if on else m('#c02a1c','g'); d.cyl(0,0,0,22,18,D,'y',48); d.ball(0,22,0,18,D,sy=.8); d.end()
    for i in range(5): a=math.radians(18+i*36); r=G((0,2,0),rz=math.degrees(a)); r.box(30,-2,-2,40 if on else 33,2,2,m('#ff7a55','e') if on else m('#e9b7ab'),1); r.end()
prj_beacon.view=(20,14); prj_beacon.fit=(0,)
@icon
def prj_meter(t):
    g=G(); g.cyl(0,0,-8,4,38,m('#66747e','s'),seg=56); g.cyl(0,0,3.6,5.6,33,WHITE,seg=56)
    for i,c in enumerate(('#2fa455','#2fa455',GOLD,GOLD,RED,RED)): a0=205-i*39; g.ring(0,0,5.6,25,3.6,m(c),a0-37,a0,n=60)
    g.box(-13,-23,5.4,13,-12,7,'#22303a',.6); g.end(); a=0 if t==0 else 95*math.sin(t*pi)*(1 if t<.5 else 1); n=G((0,0,8.4),rz=38-a); n.slab([(-3,-6),(3,-6),(1,25),(-1,25)],0,2,m(RED),.3); n.cyl(0,0,0,4,5,DARK); n.end()
prj_meter.view=(18,12)
@icon
def prj_cap(t):
    u=8*swing(t); g=G((0,u,0),rx=6*swing(t)); B=m('#2a5fae','g'); g.cyl(0,0,-22,0,20,m('#234f93'),'y',44) if 0 else None; g.lathe(0,0,[(.1,-24),(20,-22),(22,-4),(22,2),(.1,2)],m('#234f93')); g.end(); q=G((0,2+u,0),ry=45,rx=0); q.box(-31,0,-31,31,4.4,31,B,1); q.end(); c=G((0,6.4+u,0)); c.cyl(0,0,0,3,3.4,m(GOLD,'g'),'y'); c.end(); s=7*math.sin(t*tau); cord([(0,9+u,0),(20,8+u,10),(33,2+u,14),(34+s*.3,-14+u,14),(34+s,-20+u,14)],m(GOLD,'g'),1.9); z=G((34+s,-20+u,14)); z.lathe(0,0,[(.1,0),(3,-1),(5.4,-13),(.1,-13)],m(GOLD,'g')); z.end()
prj_cap.view=(20,24); prj_cap.fit=(0,)
# ------------------------------------------------ labs
@icon
def lab(t):
    gl=mat('fl','#eaf8ff',.06,alpha=.24); L=m('#2fbf5c','g'); g=G((-8,0,0)); g.lathe(0,0,[(.1,-38),(28,-38),(31,-34),(10,8),(10,30),(12.4,34)],gl,seg=48); g.lathe(0,0,[(.1,-36),(26,-36),(28.4,-33),(16.4,-9),(.1,-9)],L,seg=48); g.cyl(0,0,33,37,13,m('#bcd3e0','g'),'y',40); g.end()
    for i,(x,p) in enumerate(((-13,0),(-4,.35),(-9,.65))): q=((t if t else 0)+p)%1; b=G((x,-30+q*56,10-q*8)); b.ball(0,0,0,3.6-1.2*q,m('#a8ffc0','e')); b.end()
    c=G((24,-24,12)); c.box(-13,-12,-7,13,12,7,m(BLUE),2.4); c.box(-8,0,6.6,8,7,8.4,'#dcecf8',.4); [c.cyl(-5+i*5,-6,6.6,8.8,2,lamp(not pulse(t,.1+i*.2,.35+i*.2))) for i in range(3)]; c.end()
lab.view=(18,14); lab.fit=(0,)
@icon
def lab_board(t):
    g=G(); W_=m('#b9793f'); 
    for x,a in ((-24,-10),(24,10)): l=G((x,-6,-8),rz=a); l.box(-2.6,-38,-2,2.6,36,2,W_,.8); l.end()
    g.box(-38,-20,-4,38,34,1,W_,1.6); g.box(-34,-16,.6,34,30,2.2,'#f1f4f5',.4); g.cyl(-17,14,2,7,11.4,m('#66747e','s'),seg=36); g.cyl(-17,14,6.6,8,9,WHITE,seg=36); g.box(4,4,2,29,24,8,m(BLUE),1.6); g.box(8,14,7.6,20,20,9,'#dcecf8',.3); g.cyl(24,17,7.6,9.8,2.4,lamp(not pulse(t,.3,.7))); g.box(-28,-12,2,-8,-3,6,m('#2f9a58'),1); g.cyl(16,-7,2,8,5.6,lamp(t==0 or t>.5,'#ffb52e','#8a7340')); g.end(); n=G((-17,14,8.4),rz=40-110*there(t)); n.box(-1,-2,0,1,8,1.4,RED,.2); n.end(); cord([(-8,-7,5),(0,-10,8),(10,-8,5)],m(RED),1.6); cord([(10,5,6),(4,-1,8),(-12,-1,6)],m('#2b3238'),1.6)
lab_board.view=(20,10); lab_board.fit=(0,)
@icon
def lab_switch(t):
    on=not(.2<t<.65); g=G((-16,-6,0)); g.box(-19,-28,-8,19,28,6,'#dfe6ea',4,3); g.cyl(0,0,5.6,11,9.6,m('#8d99a2','s'),seg=6,smooth=False); g.end(); q=0 if on else 1; a=-32 if on else 32; s=G((-16,-6,8),rx=a); s.cyl(0,0,0,26,4.6,m('#c9d2d8','s'),r2=6.4) ; s.ball(0,0,26,6.4,m('#c9d2d8','s')); s.end(); l=G((22,-6,0)); C=m('#5cff8d','e') if on else m('#3f7f55','g'); l.cyl(0,0,-22,-8,13,DARK,'y',36); l.cyl(0,0,-8,8,11.4,C,'y',40); l.ball(0,8,0,11.4,C); l.end()
    if on:
        for i in range(3): r=G((22,4,0),rz=50+i*40); r.box(20,-1.7,-1.7,27,1.7,1.7,m('#9dffba','e'),.8); r.end()
lab_switch.view=(26,14); lab_switch.fit=(0,.4)
@icon
def lab_crimp(t):
    a=13-9*there(t,.35,.6); S_=m('#8d99a2','s')
    for s in (-1,1):
        g=G((4,10,s*1.6),rz=s*a); g.slab([(s*-3,-6),(s*9,-6),(s*11,8),(s*5,27),(s*-5,29),(s*-4,8)],-4,4,S_,1.4); g.slab([(s*2,-4),(s*10,-6),(s*15,-26),(s*12,-48),(s*4,-48),(s*6,-26)],-4.6,4.6,m('#d63d2e','g'),2.6); g.end()
    c=G((4,10,0)); c.cyl(0,0,-7,7,6.4,DARK,seg=30); c.end(); w=G((-10,33,0)); w.cyl(0,0,-26,2,4,m(BLUE,'g'),'x'); w.cyl(0,0,2,20,3,m('#f0c14a','s'),'x'); w.end()
lab_crimp.view=(16,12); lab_crimp.fit=(0,)
def gate(t,c,oc=GOLD):
    n=(t and (t<.5)); g=G()
    for y in (13,-13): g.cyl(y,0,-34,-18,2.4,GRAY,'x'); g.ball(-36,y,0,6.4,m('#7dff9f','e') if (t==0 or t>.1+(.2 if y<0 else 0)) else m('#4c6b58'))
    p=[(-20,-27),(4,-27)]+[(4+27*math.cos(math.radians(a)),27*math.sin(math.radians(a))) for a in range(-80,81,10)]+[(4,27),(-20,27)]; g.slab(p,-9,9,m(c,'g'),2.6); g.text('&',3,0,9.4,34,WHITE,1); g.cyl(0,0,30,40,2.4,GRAY,'x'); g.ball(41,0,0,7.6,m('#ffe066','e') if (t==0 or t>.5) else m('#8a7340')); g.end()
@icon
def lab_gate(t): gate(t,'#2f7fd0')
lab_gate.view=(20,14)
@icon
def scene3d(t):
    r=G((0,-22,0)); r.ring(0,0,0,35,3.6,m('#2fae52','g'),axis='y',n=60); r.end(); g=G((0,2,0),ry=90*ease(t)); s=21; g.box(-s,-s,-s,s,s,s,m('#2f86e0','g'),2,3); g.box(-s+1.4,s-2,-s+1.4,s-1.4,s+1.2,s-1.4,m('#ffc23a','g'),.6)
    for q in range(4): f=G(ry=q*90,parent=g); f.box(-s+1.4,-s+1.4,s-2,s-1.4,s-1.4,s+1.2,m((RED,'#2f86e0')[q%2],'g'),.6); f.end()
    g.end()
scene3d.view=(40,26)
# ------------------------------------------------ programming
def block(g,x,y,w,h,c,body=WHITE): g.box(x-w,y-h,-5,x+w,y+h,5,body,1.8); g.box(x-w-.4,y+h-9,-5.4,x+w+.4,y+h+.4,6,m(c,'g'),1.4); g.box(x-w+4,y-h+4,4.6,x+w-7,y-h+7,5.8,'#8fa0ad',.2)
@icon
def prog_wires(t):
    g=G(); block(g,-23,20,16,13,BLUE); block(g,-23,-20,16,13,VIOLET); block(g,24,0,16,14,ORANGE); g.end(); A=[(-6,18,0),(2,18,0),(2,4,0),(8,4,0)]; B=[(-6,-22,0),(2,-22,0),(2,-6,0),(8,-6,0)]
    for q in (A,B):
        for a,b in zip(q,q[1:]):
            s=G(); L=math.dist(a,b); s.box(min(a[0],b[0])-1.7,min(a[1],b[1])-1.7,-1.7,max(a[0],b[0])+1.7,max(a[1],b[1])+1.7,1.7,m('#46545f'),.4); s.end()
        if 0<t<.8:
            u=t/.8*30; k=0
            for a,b in zip(q,q[1:]):
                L=math.dist(a,b)
                if u<=L: w=u/L; d=G((a[0]+(b[0]-a[0])*w,a[1]+(b[1]-a[1])*w,3)); d.ball(0,0,0,5,m('#ffe066','e')); d.end(); break
                u-=L
prog_wires.view=(20,14); prog_wires.fit=(0,)
@icon
def prog_braces(t):
    g=G(); g.box(-40,-32,-6,40,32,5,'#2b343c',5,4); u=3.4*swing(t); O=m('#ffb52e','g')
    for s in (-1,1): 
        for a,b in (((s*(20+u),21),(s*(26+u),18)),): pass
        x=s*(24+u); g.box(x-2.6,3,4.6,x+2.6,19,9,O,1); g.box(x-2.6,-19,4.6,x+2.6,-3,9,O,1); g.box(min(x,x-s*8)-2,16,4.6,max(x,x-s*8)+2,21.4,9,O,1); g.box(min(x,x-s*8)-2,-21.4,4.6,max(x,x-s*8)+2,-16,9,O,1); g.box(min(x,x+s*6)-2,-3.4,4.6,max(x,x+s*6)+2,3.4,9,O,1)
    for i,c in enumerate(('#ff6a55','#ffd84a','#5fc4ff')): h=7*math.sin(pi*max(0,min(1,(t-.12-.16*i)/.4))); g.ball(-10+i*10,h,8,4.2,m(c,'e'))
    g.end()
prog_braces.view=(20,12); prog_braces.fit=(0,)
@icon
def prog_blocks(t):
    for i,(x,w,c) in enumerate(((-6,29,BLUE),(4,33,ORANGE),(-8,27,'#2fa455'))):
        u=0 if t==0 else (1-ease(max(0,min(1,(t-.18*(2-i))/.4))))*26; g=G((x+(u if i%2 else -u),21-i*21,0)); g.slab([(-w,-9.6),(-w+7,-9.6),(-w+10,-14),(-w+18,-14),(-w+21,-9.6),(w,-9.6),(w,9.6),(-w+21,9.6),(-w+18,5.6),(-w+10,5.6),(-w+7,9.6),(-w,9.6)],-7,7,m(c,'g'),1.6); g.box(-w+25,-3,6.6,w-7,2,8,WHITE,.8); g.end()
prog_blocks.view=(20,14); prog_blocks.fit=(0,)
@icon
def prog_gate(t): gate(t,'#7a55b8')
prog_gate.view=(20,14)
@icon
def prog_states(t):
    P_=[(0,24),(-27,-20),(27,-20)]; n=int(t*3) if t else -1
    for i,(x,y) in enumerate(P_): g=G((x,y,0)); on=i==n; g.cyl(0,0,-6,5,13.6,m('#e6ecf0'),seg=40); g.ball(0,0,4,10.6,m(('#8fd0ff','#8dffb0','#ffc890')[i],'e') if on else m((BLUE,'#2fa455',ORANGE)[i],'g'),sz=.7); g.end()
    for i in range(3):
        a0=(150,270,30)[i]; r=G((0,-6,-2)); r.ring(0,0,0,31,2.6,m('#56646f'),a0-14-10,a0+34-10); q=math.radians(a0+34-6); tri(r,31*math.cos(q),31*math.sin(q),-3,3,7.4,m('#56646f'),math.degrees(q)+90); r.end()
prog_states.view=(16,14)
@icon
def prog_loop(t):
    g=G(); block(g,0,-1,15,13,BLUE); g.end(); r=G(rz=-180*ease(t)); O=m('#f28a24','g')
    for s in (0,180):
        r.ring(0,0,0,33,5.4,O,s+18,s+140); q=math.radians(s+15); tri(r,33*math.cos(q),33*math.sin(q),-6,6,14,O,s+15-90)
    r.end()
prog_loop.view=(14,12); prog_loop.fit=(0,.25)
@icon
def prog_terminal(t):
    g=G(); g.box(-40,-32,-6,40,32,5,'#39454f',3.4,3); g.box(-36,-28,4.6,36,19,6,'#0f1a20',.6); [g.cyl(-32+i*8,26,4.6,6.4,2.6,c) for i,c in enumerate((RED,GOLD,'#2fae52'))]; G_=m('#5cff8f','e'); n=40 if t==0 else t*44
    g.slab([(-31,13),(-22,7),(-31,1),(-31,5),(-27,7),(-31,9)],5.8,7.4,G_,.1); w=[(-17,5,24,G_),(-31,-8,18,m('#8fd6ff','e')),(-31,-20,28,m('#ffc23a','e'))]
    for i,(x,y,L,c) in enumerate(w): u=1 if t==0 else max(0,min(1,(t-.22*i)/.26)); 
    for i,(x,y,L,c) in enumerate(w):
        u=1 if t==0 else max(0,min(1,(t-.22*i)/.26))
        if u>.05: g.box(x,y,5.6,x+L*u,y+4.4,7,c,.2)
    if t==0 or int(t*8)%2==0: g.box(2,-20,5.6,9,-14.6,7,WHITE,.2)
    g.end()
prog_terminal.view=(20,12)
@icon
def release(t):
    # a wrist watch: the hands are drawn by the page and show the time
    g=G(); B=m('#2b3b4d'); g.box(-15,18,-9,15,46,-1,B,3,3); g.box(-15,-46,-9,15,-18,-1,B,3,3); g.cyl(0,0,-8,4,31,m('#2f7fd0','g'),seg=60); g.ring(0,0,4,28.6,3.2,m('#b9c6cf','s')); g.cyl(0,0,3.6,5,26.4,WHITE,seg=60); g.cyl(0,0,31,37,4,m('#b9c6cf','s'),'x',24)
    for i in range(12): a=i*pi/6; k=G(rz=30*i); k.box(-1.2 if i%3 else -1.8,19 if i%3 else 17,4.8,1.2 if i%3 else 1.8,23.6,6,'#3b4650',.2); k.end()
    g.end()
release.view=(0,0)
@icon
def calendar(t):
    # the page draws today's date on the sheet
    g=G(); g.box(-34,-37,-6,34,31,4,'#cfd8de',3); g.box(-32,-34,3.6,32,14,6,WHITE,1); g.box(-34.6,13,-6.4,34.6,33,7,m(RED,'g'),3); [g.ring(x,34,1,5.4,2,m('#6f7b84','s'),axis='x',n=24) for x in (-18,18)]; g.end()
calendar.view=(0,14)
@icon
def field_calc(t):
    n=0 if t==0 else min(4,1+int(t*6)); g=G((0,0,-3),rz=-7); g.box(-31,-41,-8,31,41,5,m('#2f6fc0','g'),7,4); g.box(-25,-35,4,25,35,8,'#2c343b',3); g.box(-20,13,7.6,20,30,9.4,'#d3e8cf',1); g.text('72.4' if not n else ('7','72','72.','72.4')[n-1],0 if not n else -14+4.6*n,21.6,9.4,15,'#1c2a20',.4)
    for r in range(4):
        for c in range(3):
            d=2*pulse(t,.04+.16*[(2,0),(1,1),(3,1),(1,0)].index((r,c)),.14+.16*[(2,0),(1,1),(3,1),(1,0)].index((r,c))) if (r,c) in ((2,0),(1,1),(3,1),(1,0)) else 0; g.box(-20+c*10.6,3-r*10.2,7.6,-11.4+c*10.6,9.6-r*10.2,11-d,WHITE,.9)
    [g.box(12,3-r*10.2,7.6,20.4,9.6-r*10.2,11,ORANGE,.9) for r in range(2)]; g.box(12,-27.6,7.6,20.4,-10.8,11-2*pulse(t,.72,.86),RED,.9); g.end()
field_calc.view=(18,14); field_calc.fit=(0,)
@icon
def bas_words(t):
    # an open book of words: a page turns over and brings the same letter again
    INK='#46525d'; g=G((0,0,-2),rx=-4); g.box(-43,-32,-7,43,32,-3.4,m('#2f6fc0','g'),2.4); g.box(-39.5,-28.5,-3.6,-.6,28.5,2.4,WHITE,1.6); g.box(.6,-28.5,-3.6,39.5,28.5,2.4,WHITE,1.6)
    def lines(k): [k.box(7,17-i*10,2.2,(33,28,34,25,31)[i],20.6-i*10,3.2,m(RED if i==0 else INK),.2) for i in range(5)]
    g.text('A',-20,1,2.6,40,m(RED),1.4); lines(g); [g.box(43*s-1.2,-6-(s>0)*8,-5,43*s+4.6*(s>0)+1.2,4-(s>0)*8,-2,m(ORANGE,'g'),.6) for s in (1,)]
    if t:
        u=ease(max(0,min(1,(t-.08)/.8))); q=G((0,0,2.5+7*math.sin(math.pi*u)),ry=-180*u,parent=g); q.box(.6,-28,0,39,28,.7,WHITE,.3)
        if u<.5: b=G((0,0,-1.4),parent=q); lines(b); b.end()
        else: b=G((0,0,.2),ry=180,parent=q); b.text('A',-20,1,.2,40,m(RED),1.2); b.end()
        q.end()
    g.end()
bas_words.view=(26,10); bas_words.fit=(0,.5)
@icon
def wiring_diagrams(t):
    # a green screw terminal with three wires: the red wire comes out, slides back in, and its screw turns tight
    G1=m('#2a9a48','g'); g=G(); g.box(-36,-31,-8,36,6,13,G1,2.6)
    for i in (-1,0,1): g.box(i*23-7.5,2,-1,i*23+7.5,7.6,10,'#14202a',.8); g.cyl(i*23,-12,12.6,16.2,9.2,m('#d8dfe4','s'))
    for x in (-11.5,11.5): g.box(x-1,-30,12,x+1,5,13.8,'#1b7434',.2)
    for i in (-1,1): r=G((i*23,-12,16),rz=20*i); r.box(-7.6,-1.6,-.4,7.6,1.6,.7,'#39434b',.2); r.end()
    g.end(); u=0 if t==0 else 11*there(t,.12,.5)
    for i,c in ((-1,BLUE),(0,RED),(1,'#2b3238')):
        d=u if i==0 else 0; cord([(i*23,5+d,4),(i*23,16+d,4),(i*31,27+d,4),(i*31,40+d*.4,4)],m(c,'g'),6)
    a=-20 if t==0 else -20+180*ease(max(0,min(1,(t-.5)/.45))); s=G((0,-12,16),rz=a); s.box(-7.6,-1.6,-.4,7.6,1.6,.7,'#39434b',.2); s.end()
wiring_diagrams.view=(24,16)
@icon
def trend_patterns(t):
    # a paper chart: the red curve swings, and in the movement the swing dies out and comes back
    g=G((0,0,-2),rx=-4); g.box(-42,-33,-6,42,33,-1.5,m('#5d6c77','g'),3); g.box(-38,-29,-1.6,38,29,1,WHITE,1.4)
    for y in (-16,0,16): g.box(-38,y-.6,.8,38,y+.6,1.7,'#c9d4dc',0)
    g.box(-38,-1.3,1,38,1.3,2.4,m(BLUE),.1); g.end()
    a=1 if t==0 else abs(math.cos(math.pi*min(1,t/.92)))
    cord([(-36+i*2.25,(6+15*min(1,i/9))*a*math.sin(i*.62),4.2) for i in range(33)],m(RED,'g'),2.7)
trend_patterns.view=(22,12); trend_patterns.fit=(0,)
@icon
def points_list(t):
    # a clipboard with a list: a blue, an orange and a blue tag, and in the movement the tags come up one after another
    g=G(); g.box(-31,-39,-5,31,35,0,m('#9a6234','g'),4); g.box(-26,-35,-.4,26,27,1.6,WHITE,1.2)
    g.box(-13,26,0,13,38,5,m('#c9d2d9','s'),2.4); g.cyl(0,37,-1,6,6.5,m('#c9d2d9','s')); g.cyl(0,37,5.4,6.4,3,'#39434b')
    for y in (13,-5,-23): g.box(-3,y-2.6,1.2,20,y+2.6,2.4,'#8d99a3',.4)
    g.end()
    for i,(y,c) in enumerate(((13,BLUE),(-5,'#ee8a1d'),(-23,BLUE))):
        w=(t-.22*i)/.52; u=there(w,.45,.55) if 0<w<1 else 0; s=G((0,0,9*u)); s.box(-21,y-6,1.2,-8,y+6,4.6,m(c,'g'),1.4); s.end()
points_list.view=(22,14); points_list.fit=(0,)
@icon
def troubleshooting(t):
    # a red flashlight: in the movement it blinks twice, goes out for a moment and shines again
    on=not(.18<=t<.3 or .42<=t<.62); g=G((-6,4,0),rz=-38); steel=m('#c9d2d9','s'); dark=m('#2b3238','g'); red=m(RED,'g')
    g.cyl(0,0,-34,4,11.5,red,axis='y'); g.cyl(0,0,-38,-33,12,dark,axis='y')
    for y in (-24,-17): g.cyl(0,0,y-1.6,y+1.6,12.4,dark,axis='y')
    g.cyl(0,0,3,13,11.6,dark,axis='y',r2=19.5); g.cyl(0,0,12.4,20,20.2,steel,axis='y'); g.cyl(0,0,19,21,16.6,m('#ffe27a','e') if on else m('#7d8a94','g'),axis='y')
    g.box(-4,-9,10.4,4,1,14.6,dark,1.2); g.box(-2.6,-5.5 if on else -8,13.6,2.6,-.4 if on else -3,16.4,steel,.8)
    if on: g.slab([(-16,22),(16,22),(27,41),(-27,41)],-1.6,1.6,m('#ffc91a','g'),.4)
    g.end()
troubleshooting.view=(20,16); troubleshooting.fit=(0,)
@icon
def brand_translator(t):
    # two people say the same thing: a blue and a red speech bubble that answer each other
    def bubble(at,w,h,tail,c,mark,up):
        g=G(at,rz=2.5*math.sin(math.pi*up)*(1 if tail>0 else -1)); g.box(-w,-h,-5,w,h,5,c,7,4); g.slab([(tail*w*.30,-h+2),(tail*w*.78,-h+2),(tail*w*.86,-h-15)],-4.4,4.4,c,.8)
        for y,x0,x1 in mark: g.box(x0,y-3.1,4.6,x1,y+3.1,7,WHITE,1)
        g.end()
    u=there(t*2,.35,.55) if 0<t<.5 else 0; v=there(t*2-1,.35,.55) if t>.5 else 0
    bubble((11,15+4*u,-9+7*u),30,19,1,m('#2f6fc0','g'),((7,-20,20),(-6,-20,8)),u)
    bubble((-12,-10+4*v,9+7*v),29,20,-1,m(RED,'g'),((7,-16,16),(-6,-16,16)),v)
brand_translator.view=(16,12); brand_translator.fit=(0,)
@icon
def command_rack(t):
    # a rack with three slots: the blue card is pulled out, so the orange one below counts, and it comes back
    steel=m('#8e989f','g'); dark=m('#2b3238','g'); g=G((0,0,-3),rx=-4); g.box(-31,-41,-8,31,41,-3,dark,3); [g.box(s*31-3.4,-41,-8,s*31+3.4,41,9,steel,2) for s in (-1,1)]; g.box(-34,34,-8,34,42,9,steel,2)
    u=there(t,.4,.6) if 0<t<1 else 0
    for y,c,k in ((9,BLUE,1),(-15,'#ee8a1d',0),(-39,None,0)):
        if c: d=22*u*k; g.box(-23,y+2,-1.5,23,y+21+d,1.5,m(c,'g'),1.6); g.box(-16,y+13+d,1.2,(9 if k else 14),y+16.6+d,2.4,WHITE,.6)
        g.box(-29,y-1,1.5,29,y+10,7,steel,1.6)
    g.end()
command_rack.view=(18,14); command_rack.fit=(0,.5)
@icon
def sequence_reader(t):
    # a sheet with sentences: the yellow marker goes over one line, and the red valve of that sentence answers
    g=G((-7,0,-3),rx=-4); g.box(-28,-39,-5,28,39,0,WHITE,2.4); [g.box(-21,24-i*11,-.4,(20,15,21,11,18)[i],27.6-i*11,1.4,m('#6d7983'),.3) for i in range(5)]
    u=1 if t==0 or t>=.62 else ease(min(1,t/.5)); g.box(-23.5,10.4,-.2,-23.5+42*max(.02,u),19.4,.9,m('#ffd23a'),.3); g.end()
    v=there((t-.45)/.5,.4,.6) if .45<t<.95 else 0; q=G((21,-17,6)); q.cyl(0,0,-22,22,9,m(RED,'g'),axis='x'); [q.cyl(0,0,x-3,x+3,13,m(RED,'g'),axis='x') for x in (-19,19)]; q.cyl(0,0,8,23,3.4,m('#c9d2d9','s'),axis='y'); w=G((0,24,0),ry=180*v,parent=q); w.cyl(0,0,-2.4,2.4,15,m('#2f6fc0','g'),axis='y'); w.box(-15,1.6,-2.6,15,4.6,2.6,m('#dfe8f2','g'),1); w.end(); q.end()
sequence_reader.view=(20,14); sequence_reader.fit=(0,)
@icon
def rooftop_unit(t):
    # a packaged unit on the roof: the condenser fan on top turns
    body=m('#b7c0c7','g'); dark=m('#2b3238','g'); g=G((0,-4,0)); g.box(-44,-30,-24,44,-24,24,m('#7b858c','g'),1.5); g.box(-41,-24,-22,41,18,22,body,2.4); g.box(-41.6,18,-22.6,41.6,21,22.6,m('#9aa4ab','g'),1)
    [g.box(4,-19+i*6.4,21.4,37,-16.4+i*6.4,23.6,dark,.6) for i in range(6)]; g.box(-37,-20,21.4,-21,14,23.4,m('#9fa9b0','g'),1); g.box(-18,-20,21.4,-2,14,23.4,m('#9fa9b0','g'),1); [g.box(x,-6,23,x+2.4,2,25.4,dark,.6) for x in (-24.6,-5.6)]
    g.cyl(20,0,20.6,27,18,m('#8e989f','g'),axis='y'); g.cyl(20,0,26.6,27.6,15.6,dark,axis='y'); f=G((20,28,0),ry=-120*(t%1),parent=g)
    for i in range(3): b=G((0,0,0),ry=i*120,parent=f); b.box(2,-.8,-4.6,15,.9,4.6,m('#dfe5e9','g'),.8); b.end()
    f.cyl(0,0,-1.4,2.6,4.2,m(RED,'g'),axis='y'); f.end(); g.end()
rooftop_unit.view=(26,24); rooftop_unit.fit=(0,)
if __name__=='__main__': main()
