from base import *
# ------------------------------------------------ the first levels of the tree, the palette and the common folders
@icon
def services(t):
    a=60*ease(t); k=12/8; g=G((-14,8,0),rz=a); gearwheel(g,30,12,-6,6,m('#b4bdc3','s'),m(GOLD,'s')); g.end(); h=G((25,20,-1),rz=-a*k+22); gearwheel(h,19,8,-5,5,m('#f2b021','s'),m('#8d979e','s'),tooth=.24); h.end(); j=G((17,-20,1),rz=a*k*8/6+4); gearwheel(j,17,6,-5,5,m('#dd4031'),m('#f2f4f5','s'),tooth=.26); j.end()
services.view=(18,14)
@icon
def config(t):
    o=there(t)*24; g=G(); g.box(-26,-38,-22,26,38,18,'#a7b4bc',2); g.end()
    for k,y in enumerate((-36,-11.4,13.2)):
        q=o if k==2 else 0; d=G((0,y,q)); d.box(-23.5,0,-20,23.5,22.6,21,'#cbd5da',1.4); d.box(-13,12.5,21,13,18,21.8,WHITE,.3); d.box(-9,5,21,9,9,25,'#55626b',1); d.end()
        if q>2:
            f=G((0,y,0))
            for i,c in enumerate((GOLD,BLUE,RED,GOLD)):
                z=q-i*7+12
                if z>18: f.box(-20,18,z-1,20,30-i%2*2,z+1,c,.4)
            f.end()
config.view=(30,22)
def tower(at,k,t,leds=3):
    g=G(at,k=k); g.box(-20,-40,-24,20,40,24,'#4b5a66',3); g.box(-16.5,-36,24,16.5,36,25.5,'#2c363e',1)
    for i in range(leds): y=26-i*13; g.box(-13.5,y-4.4,25,13.5,y+4.4,27,'#8796a1',1); g.cyl(8.6,y,27,28.6,3,lamp(not pulse(t,.12+i*.2,.34+i*.2),off='#31543f'),seg=20)
    g.cyl(0,-24,25,28,6.6,m('#c9d2d8','s')); g.cyl(0,-24,27.6,29,3.6,m('#3aa3ff','e')); return g.end()
@icon
def host(t):
    g=G((-8,8,-8)); g.box(-34,-20,-3,34,26,3,DARK,3); g.box(-30,-16,2.6,30,22,3.6,m('#2f86d6'),1); u=30*2*ease(t)-30 if t else 30; g.box(-24,10,3.4,8,14,4.4,WHITE,.4); g.box(-24,2,3.4,-2+u*.6 if t else 16,6,4.4,'#bfe0fb',.4); g.box(-24,-6,3.4,4,-2,4.4,'#bfe0fb',.4); g.box(-6,-30,-3,6,-20,1,GRAY,1); g.box(-18,-34,-10,18,-30,10,'#66727b',1.4); g.end(); tower((33,-8,8),.62,t)
host.view=(24,14)
@icon
def platform(t):
    tower((-9,2,-6),1,t); lock((22,-17,24),1,10*there(t))
platform.view=(30,16)
@icon
def station(t):
    g=G(rz=9*math.sin(t*tau),rx=-6); O=m('#ee7f22'); D='#7a3410'
    g.slab([(-36,40),(-15,24),(15,24),(36,40),(38,3),(20,-20),(0,-40),(-20,-20),(-38,3)],-11,5,O,3); g.slab([(-32,33),(-20,22),(-32,13)],4,7,D,.8); g.slab([(32,33),(20,22),(32,13)],4,7,D,.8)
    g.slab([(-37,1),(-19,-3),(-7,-20),(-3,-37),(-19,-20)],4,9,WHITE,1.6); g.slab([(37,1),(19,-3),(7,-20),(3,-37),(19,-20)],4,9,WHITE,1.6); g.slab([(-10,22),(10,22),(6,-24),(-6,-24)],4,14,m('#f59a3c'),3.2); g.ball(0,-30,11,6.4,'#1f2428',sy=.8)
    w=pulse(t,.35,.6)
    for s in (-1,1): g.ball(s*16,5,7,5.2,'#1f2428',sy=.2 if w and s>0 else 1); (g.ball(s*16-1.4,7,11.6,1.5,m(WHITE,'e')) if not(w and s>0) else 0)
    g.end()
station.view=(16,8)
@icon
def home(t):
    g=G(); g.box(-27,-32,-20,27,8,20,'#fbf3e2',.8); g.slab([(-27,7),(27,7),(0,33)],-19,19,'#fbf3e2',.2); g.box(-32,-37,-25,32,-31,26,'#8fa05f',1.4); R_=m('#cf3b2c')
    for s in (-1,1): g.slab([(0,40),(0,32),(s*38,-1),(s*38,7)] if s>0 else [(0,32),(0,40),(-38,7),(-38,-1)],-26,26,R_,1)
    g.box(12,18,-8,22,42,2,'#a5512f',.6); g.box(10.6,40,-9.4,23.4,44,3.4,'#7d3a20',.6); g.box(-20,-14,19.5,-8,0,21,m('#ffd257','e'),.5); g.box(10,-14,19.5,22,0,21,m('#ffd257','e'),.5); g.box(-6.6,-31,19,6.6,-6,20.4,m('#4a2712'),.2); g.end(); d=G((-6,-31,20.6),ry=-70*there(t)); d.box(0,0,0,12.4,24.4,2,'#8a4a22',.4); d.ball(10,12,2.6,1.4,GOLD); d.end()
    if 0<t: u=(t*1.6)%1; s=G((17,47+u*10,-3)); s.ball(0,0,0,4+3*u,m('#dfe5e8')); s.end()
home.view=(30,16); home.fit=(0,.4)
@icon
def drivers(t):
    x=26*(there(t,.35,.5)); g=G(); g.box(-38,-32,-14,12,26,12,CASE,3); g.box(-35,18,-10,9,31,8,GREEN,1); g.box(-35,-37,-10,9,-29,8,GREEN,1); g.box(-33,-12,11.5,-3,13,13,'#1e3b2a',.6)
    for i in range(3): g.box(-30+i*9,-9,12.6,-25+i*9,(2,9,5)[i],13.6,m(LED,'e'),.2)
    for i in range(5): g.cyl(-31+i*9,0,30.6,32,2.6,'#dfe7ea','y',20)
    on=t<.05 or t>.86; g.cyl(4,8,11.6,13.6,3.2,lamp(on,'#ffb52e','#6b5a3a')); g.box(11,-15,-9,15,9,7,DARK,.6); g.end(); p=G((14+x,-3,-1)); p.box(-4,-8,-6,9,8,6,m('#d7e4ea'),1); p.box(8,-10,-8,21,10,8,BLUE,2.6,3); p.cyl(0,0,20,28,3.6,BLUE,'x'); p.end()
drivers.view=(22,18); drivers.fit=(0,)
@icon
def program(t):
    g=G(); g.box(-20,-32,-9,20,32,9,'#eef3f6',2.4); g.box(-20.6,16,-9.6,20.6,32.6,10,BLUE,2.2); g.box(-12,22,9.6,6,26,10.8,WHITE,.4)
    for i in range(3): g.box(-13,6-i*13,8.6,(9,3,12)[i],9.6-i*13,9.8,'#8fa0ad',.4)
    for i in range(3): y=8-i*13; g.cyl(y,0,-30,-20,2.2,GRAY,'x'); g.ball(-32,y,0,6.2,m('#59b6ff','e') if pulse(t,.05+i*.1,.3+i*.1) else BLUE)
    g.cyl(-5,0,20,30,2.2,GRAY,'x'); g.ball(33,-5,0,7,m('#7dff9f','e') if pulse(t,.5,.95) else '#35a853'); g.end()
program.view=(26,16)
@icon
def bas(t):
    g=G(); g.box(-34,-36,-16,8,38,14,'#c9d6df',1); g.box(-36,36,-18,10,41,16,'#93a4b0',1); g.box(8,-36,-14,34,14,10,'#7fa3bf',1); g.box(7,12,-15,36,16,12,'#5f8199',1); g.box(-18,41,-6,-6,46,4,'#8b98a1',.8); k=0
    for r in range(4):
        for c in range(3): on=not pulse(t,.05+k*.055,.4+k*.055); k+=1; g.box(-29+c*12.4,22-r*14,13.6,-20.4+c*12.4,31.4-r*14,15,m('#ffc93c','e') if on else m('#4e6b80'),.4)
    for r in range(3):
        for c in range(2): g.box(12+c*11,1-r*13,9.6,20+c*11,8.6-r*13,11,m('#d9eefb'),.3)
    g.box(-16,-35,13.6,-8,-24,15.4,'#46606f',.3); g.end()
bas.view=(30,16)
@icon
def simulator(t):
    g=G((0,8,-6),rx=-8); g.box(-36,-22,-2.4,36,26,2.4,DARK,3); g.box(-32,-18,2,32,22,3,'#eaf3fb',.6); s=1-.14*math.sin(pi*min(1,t/.35)) if t<.35 else 1; g.end(); b=G((0,10,-2),k=s,rx=-8); b.cyl(0,0,0,4,16.5,m('#2fae52','g')); tri(b,1.5,0,3.6,6,10,WHITE); b.end(); h=G(); h.box(-42,-20,-4,42,-15,34,'#aab5bc',2); h.box(-34,-15.4,2,34,-14.4,18,'#5d6a73',.4); h.box(-10,-15.4,21,10,-14.6,30,'#8a969e',.4); h.end()
    for i in range(3): q=G(); on=pulse(t,.35+i*.15,.75+i*.12); q.cyl(-24+i*7,8.4,-14.8,-13.6,2,lamp(on,LED,'#74818a'),'y'); q.end()
simulator.view=(20,24)
@icon
def files(t):
    u=there(t)*12; g=G(); Y=m('#eeb12c'); g.slab([(-36,-28),(36,-28),(36,22),(-2,22),(-8,30),(-32,30),(-36,26)],-9,-6,m('#d6951d'),1); g.end()
    for i,(x,h,a) in enumerate(((-4,0,-4),(4,u*.5,3),(0,u,0))): p=G((x,h,-4+i*2.4),rz=a); p.box(-28,-24,-.7,28,32,.7,PAPER,.3); p.box(-20,22,.6,10,26,1.2,BLUE if i==2 else '#9fb0bb',.2); p.end()
    f=G((0,-28,4),rx=16); f.slab([(-38,0),(38,0),(36,44),(-36,44)],-1.6,1.6,m('#ffc848'),1); f.end()
files.view=(24,18)
@icon
def folder(t):
    g=G(); g.slab([(-36,-28),(36,-28),(36,24),(-2,24),(-8,32),(-32,32),(-36,28)],-7,-3,m('#d6951d'),1); g.box(-31,-24,-2.6,31,25,-1.6,PAPER,.3); g.end(); f=G((0,-28,1),rx=8+16*there(t)); f.slab([(-38,0),(38,0),(36,45),(-36,45)],-1.8,1.8,m('#ffc848'),1.2); f.end()
folder.view=(22,16)
def folder_with(t,a,c,dx,dy):
    folder(0); u=swing(t); g=G((dx*u*8,-7+dy*u*8,9)); arrow(g,0,0,38,34,0,7,c,a,1.6); g.end()
@icon
def folder_up(t): folder_with(t,90,m('#2fae52','g'),0,1)
@icon
def folder_back(t): folder_with(t,180,m('#2f86e0','g'),-1,0)
@icon
def folder_forward(t): folder_with(t,0,m('#2f86e0','g'),1,0)
for q_ in (folder_up,folder_back,folder_forward): q_.view=(14,12)
def drive(at,k,t):
    g=G(at,k=k); g.box(-38,-13,-24,38,13,24,'#b7c2c9',3); g.box(-34,-9,23.4,34,9,24.8,'#8794a0',1); g.box(-28,-1.6,24.4,8,1.6,25.6,'#47535c',.4); g.cyl(24,0,24.6,26.6,3.8,lamp(not pulse(t,.2,.4) and not pulse(t,.55,.75))); return g.end()
@icon
def backup(t):
    drive((0,-20,0),1,t); a=-24*swing(t); g=G((0,2,0),rz=a); g.ring(0,0,0,23,5,m('#2f86e0','g'),22,180); q=math.radians(14); tri(g,23*math.cos(q),23*math.sin(q)-3,-5,5,12.5,m('#2f86e0','g'),-94); g.end()
backup.view=(22,20)
@icon
def document(t):
    g=G(ry=26*math.sin(t*tau)); paper(g,27,37,-2.5,2.5,cut=16); g.slab([(11,37),(27,21),(11,21)],2.4,4.4,'#c6d3dc',.3); g.box(-19,20,2.4,4,26,3.8,m('#2f7fd0'),.3)
    for i in range(4): g.box(-19,9-i*10,2.4,(19,14,19,6)[i],12.6-i*10,3.4,'#8fa0ad',.3)
    g.end()
document.view=(24,10)
@icon
def history(t):
    g=G((16,-14,-6)); 
    for i in range(3): g.cyl(0,0,-20+i*13,-8.6+i*13,20,m('#5f9fd6','g') if i%2==0 else m('#4b8ac4','g'),'y',44); g.cyl(0,0,-8.8+i*13,-7+i*13,18.6,'#dceaf5','y',44)
    g.end(); p=[(-38,-20),(-24,2),(-10,-8),(8,16),(20,6),(38,34)]; n=1 if t==0 else ease(t/.8); L=[math.dist(a,b) for a,b in zip(p,p[1:])]; q=sum(L)*max(.06,n); out=[p[0]]
    for a,b,l in zip(p,p[1:],L):
        if q<=0: break
        u=min(1,q/l); out.append((a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u)); q-=l
    h=G((0,0,20)); O=m('#f5891f')
    for a,b in zip(out,out[1:]): 
        L_=math.dist(a,b); an=math.degrees(math.atan2(b[1]-a[1],b[0]-a[0])); s=G((a[0],a[1],20),rz=an); s.cyl(0,0,0,L_,3.6,O,'x',20); s.end(); h.ball(b[0],b[1],0,3.8,O)
    h.ball(p[0][0],p[0][1],0,3.8,O); h.ball(out[-1][0],out[-1][1],0,6,m('#ffbf5e','g')); h.end()
history.view=(14,16); history.fit=(0,)
@icon
def alarm(t):
    a=22*math.sin(t*tau*1.5)*(1-t); g=G((0,34,0),rz=a); B=m('#f6b626','g'); g.lathe(0,0,[(.1,0),(9,-2),(15,-9),(18,-22),(21,-40),(30,-53),(34,-58),(33,-63),(.1,-63)],B); g.lathe(0,0,[(31,-55.4),(35.2,-56),(35.2,-60),(31,-61)],m('#d8901a','g')); g.ring(0,3,0,5.5,2.4,m('#c9821a','s')); g.end(); c=G((0,34,0),rz=a*1.5); c.ball(0,-68,0,8.4,m('#c9821a','s')); c.end()
alarm.view=(20,10)
def calendar_body(g,c=RED):
    g.box(-32,-34,-6,32,28,6,WHITE,2.4); g.box(-32.6,13,-6.6,32.6,30,7,c,2.4)
    for x in (-18,18): g.cyl(x,30,-3,3,3.4,'#5e6a72','x') if 0 else g.box(x-3,24,-3,x+3,36,8.4,'#59656d',1.4)
@icon
def schedule(t):
    g=G((-6,4,-8)); calendar_body(g,BLUE)
    for r in range(3):
        for c in range(4): g.box(-26+c*13.4,3-r*12,5.6,-16.4+c*13.4,10.6-r*12,7,m(GOLD) if (r,c) in ((0,1),(1,2)) else m('#b9d3e8') ,.3)
    g.end(); k=G((19,-19,8)); k.cyl(0,0,-4,3,22,m('#46525b','s')); k.cyl(0,0,2.6,4,18.4,WHITE)
    for i in range(4): a=i*pi/2; k.cyl(14.6*math.cos(a),14.6*math.sin(a),3.8,4.6,1.5,'#46525b',seg=12)
    k.end(); e=ease(t)
    for L,w,s in ((9,3.4,1),(14.4,2.4,12)): h=G((19,-19,12.4+s*.05),rz=-(60 if s==1 else 0)-360*e*(1 if s>1 else 1/12)); h.box(-w/2,-2,0,w/2,L,1.4,'#22282c',.3); h.end()
    c=G((19,-19,13)); c.cyl(0,0,0,1.6,2.6,RED); c.end()
schedule.view=(18,12)
@icon
def security(t):
    lock((0,-8,0),1.35,11*there(t,.3,.6))
security.view=(28,16)
def glass(at,R,c=BLUE,k=1,lens='#cfeaff'):
    g=G(at,k=k); g.ring(0,0,0,R,3.6,m('#8d99a2','s')); g.cyl(0,0,-1,1,R-1,m(lens),seg=48); g.cyl(-R*.3,R*.32,.8,1.6,R*.22,WHITE); g.end(); h=G(at,rz=-45,k=k); h.cyl(0,0,R+2,R+9,3,m('#8d99a2','s'),'x'); h.cyl(0,0,R+8,R+32,5.4,m(c,'g'),'x'); h.ball(R+32,0,0,5.4,m(c,'g')); return h.end()
@icon
def query(t):
    a=t*tau; glass((-10+7*math.sin(a),11+5*(1-math.cos(a))*-1,0),23)
query.view=(16,14); query.fit=(0,)
@icon
def protocol_communications(t):
    r=G(); r.cyl(6,0,-42,42,4,m('#d8382b','g'),'x'); r.end(); P_=((0,28),(-28,-20),(0,-20),(28,-20)); n=int(t*4) if t else -1
    for i,(x,y) in enumerate(P_):
        g=G((x,y,0)); g.cyl(0,0,-18 if i==0 else 12,-8 if i==0 else 24,2.4,m('#d8382b','g'),'y'); g.box(-11.5,-11,-9,11.5,11,9,m('#4a5862') if i==0 else m(BLUE),2); g.box(-8,1,8.6,8,7,10,'#dcecf8',.4); g.cyl(5.5,-5,8.8,10.6,2.8,lamp(n==i or t==0)); g.end()
    if t: x=-38+76*t; b=G((x,6,0)); b.ball(0,0,0,7,m('#ffd84a','e')); b.end()
protocol_communications.view=(18,18)
@icon
def video(t):
    g=G(); g.box(-40,-28,-6,40,28,5,'#2b343b',4,3); g.box(-35,-15,4.4,35,23,6,m('#2b6fb8'),.8); g.box(-35,-23,4.4,35,-18.6,6,'#6a7780',.4); u=.42 if t==0 else (.42+t)%1; g.box(-35,-23,5.4,-35+70*u,-18.6,6.8,m(RED),.4); g.ball(-35+70*u,-20.8,7,4,WHITE); g.end(); k=1-.18*swing(min(1,t*2.4)); b=G((0,4,5),k=k); b.cyl(0,0,0,4,14.6,m(RED,'g')); tri(b,1.6,0,3.6,6.4,9,WHITE); b.end()
video.view=(22,14)
@icon
def collection(t):
    u=there(t)
    for i,(x,y,a) in enumerate(((12,9,-5),(2,2,0),(-9,-6,4))):
        g=G((x+u*(10-10*i),y+u*(3-3*i),-10+i*8),rz=a-u*(9-9*i)); paper(g,22,29,-1.4,1.4,cut=12); g.slab([(10,29),(22,17),(10,17)],1.3,2.8,'#c6d3dc',.2); g.box(-15,11,1.3,3,16,2.4,(GOLD,GREEN,BLUE)[i],.2)
        for r in range(3): g.box(-15,2-r*9,1.3,(15,10,14)[r],5-r*9,2.2,'#8fa0ad',.2)
        g.end()
collection.view=(22,10); collection.fit=(0,.5)
@icon
def route(t):
    g=G(); g.cyl(0,0,-42,42,4,m('#9a6236'),'y'); g.ball(0,43,0,4.6,m('#7d4c27')); g.box(-15,-45,-12,15,-41,12,'#7fae58',2); g.end()
    for i,(y,c,s) in enumerate(((22,BLUE,1),(-4,'#2f9a58',-1))): h=G((0,y,5),ry=30*math.sin(tau*max(0,min(1,(t-.12*i)/.85)))); h.slab([(s*x,q) for x,q in ((-26,-9),(24,-9),(37,0),(24,9),(-26,9))],-3,3,c,1.2); h.box(-16,-2,2.6,15,2,3.8,WHITE,.4); h.end()
route.view=(20,12)
@icon
def news(t):
    g=G((4,4,-5),rz=-5); g.box(-32,-28,-2.4,32,28,2.4,'#c3ced6',.6); g.end(); f=G((-34,0,2),ry=-24*there(t)); f.box(2,-32,-2.4,64,26,2.4,PAPER,.6); f.box(8,12,2.2,58,20,3.6,'#3c4850',.4); f.box(8,-10,2.2,32,7,3.6,m('#58a7e8'),.4); f.slab([(9,-9),(20,2),(31,-9)],3.4,4.2,GREEN,.2)
    for i in range(4): f.box(37,3-i*8,2.2,(58,55,58,50)[i],6-i*8,3.2,'#93a3af',.2)
    for i in range(2): f.box(8,-19-i*7,2.2,32-i*7,-16-i*7,3.2,'#93a3af',.2)
    f.end()
news.view=(20,14); news.fit=(0,.5)
@icon
def info(t):
    g=G(ry=360*ease(t)); 
    g.cyl(0,0,-6,6,36,m('#2f7fd0','g'),seg=64); g.ring(0,0,0,36,5,m('#1e5fa6','g'))
    for z,s in ((6,1),(-6,-1)): g.cyl(0,17,*sorted((z-s,z+s*2.4)),5.6,WHITE); g.box(-5,-22,min(z-s,z+s*2.4),5,7,max(z-s,z+s*2.4),WHITE,1); g.box(-9,2,min(z-s,z+s*2.4),2,7,max(z-s,z+s*2.4),WHITE,.8); g.box(-10,-23,min(z-s,z+s*2.4),10,-18,max(z-s,z+s*2.4),WHITE,.8)
    g.end()
info.view=(18,12); info.fit=(0,)
def star(g,R,z,c,r=.44):
    P=g.P; n=10; p=[((R if i%2==0 else R*r)*math.sin(i*pi/5),(R if i%2==0 else R*r)*math.cos(i*pi/5)) for i in range(n)]; a=[P.bm.verts.new(v(x,y,0)) for x,y in p]; f=[]
    for s in (1,-1): q=P.bm.verts.new(v(0,0,s*z)); f+=[P.bm.faces.new((a[i],a[(i+1)%n],q)) for i in range(n)]
    bmesh.ops.recalc_face_normals(P.bm,faces=f); P._finish(f,c); return g
@icon
def bookmark(t):
    g=G(ry=360*ease(t)); star(g,41,14,m('#f7b71f','g')); g.end()
bookmark.view=(18,8); bookmark.fit=(0,)
@icon
def notes(t):
    g=G(rx=-14); g.box(-27,-36,-4,27,32,-1,'#c98a2c',1); g.box(-26,-35,-2,26,31,3,PAPER,.6)
    for i in range(6): g.cyl(-20+i*8,0,29,36,2,m('#6f7b84','s'),'y',12) if 0 else g.ring(-20+i*8,32,1,4,1.3,m('#6f7b84','s'),axis='x',n=18)
    u=1 if t==0 else min(1,t/.8); W=[(12,30),(1,34),(-10,24)]; at=u*88; x=y=0
    for yy,w in W:
        q=max(0,min(w,at)); at-=w; g.box(-18,yy,2.6,-18+max(q,.2),yy+3.4,4,m('#2f6fb8'),.3)
        if q>0: x,y=-18+q,yy
    for i in range(2): g.box(-18,-21-i*8,2.6,14,-20-i*8,3.4,'#c3d3df',.1)
    g.end(); p=G((x+1,y+1,7),rz=-38,rx=20); p.cyl(0,0,0,8,.8,m('#e8c79a'),'y',16,r2=4) ; p.cyl(0,0,8,40,4,m('#f0a321'),'y',6,smooth=False); p.cyl(0,0,40,44,4.2,m('#aab4bb','s'),'y'); p.cyl(0,0,44,50,4,m('#e0665c'),'y'); p.end()
notes.view=(16,14); notes.fit=(0,)
@icon
def software(t):
    u=there(t)*12; g=G(); gl=mat('jar','#f2fbff',.08,alpha=.2)
    for i,(x,y,z,c) in enumerate(((-14,-32,4,RED),(1,-32,10,BLUE),(-6,-31,-10,GOLD),(9,-32,-6,GREEN),(-9,-18,2,VIOLET),(6,-18,3,ORANGE),(-2,-5,2,'#36a3d8'))):
        h=G((x,y+2*swing(min(1,t*1.4)) if t else y,z),ry=i*23,rz=(i%3-1)*8); h.box(-6.6,0,-6.6,6.6,13,6.6,c,1.6); h.end()
    g.lathe(0,0,[(.1,-37),(24,-37),(28,-33),(28,12),(20,21),(20,26)],gl); g.end(); l=G((0,u,0),rz=u*1.3); l.cyl(0,0,25,37,22.6,m('#e2574a'),'y',44); l.cyl(0,0,27,30,23.6,m('#c23a2e'),'y',44); l.end()
software.view=(20,18)
@icon
def graphics(t):
    g=G(); g.box(-40,-32,-5,40,32,2,m('#c98b4b'),2.4); g.box(-34,-26,1.4,34,26,3,m('#8fd0f7'),.5); g.end(); y=8-18*(1-ease(t/.8)) if t else 8; s=G((14,y,4)); s.cyl(0,0,-1.5,2,9,m('#ffcf33','e')); s.end(); h=G((0,0,5)); h.slab([(-34,-26),(-34,-10),(-16,12),(2,-12),(10,-26)],-1,2.4,m('#3f8f56'),.6); h.slab([(-6,-26),(14,-2),(34,-18),(34,-26)],1.6,4,m('#5cb46f'),.6); h.end()
graphics.view=(22,12)
def case(g,w,h,d,term=GREEN,c=CASE): g.box(-w,-h,-d,w,h,d,c,2.6); g.box(-w+3,h-3,-d+4,w-3,h+6,d-3,term,1); g.box(-w+3,-h-6,-d+4,w-3,-h+3,d-3,term,1)
@icon
def controller(t):
    g=G(); case(g,38,24,12); n=6
    for i in range(n):
        x=-29+i*11.6
        for s in (1,-1): g.cyl(x,0,*sorted((s*29.4,s*31)),2.7,'#dfe7ea','y',18); g.box(x-3.4,*((24,8.4) if s>0 else (-30,8.4)),x+3.4,*((30,9.8) if s>0 else (-24,9.8)),'#1f5c38',.3)
    g.box(-31,-10,11.4,7,14,13.2,'#1c3a4c',.8); g.box(-26,6,12.8,-4,10,14,m('#8fd6ff','e'),.2); g.box(-26,-2,12.8,2,1.6,14,m('#5fb0dc'),.2); 
    for i in range(3): g.cyl(20,10-i*10,11.6,13.8,3.6,lamp(not pulse(t,.1+i*.2,.35+i*.2),(LED,'#ffb52e','#ff5a48')[i]))
    g.end()
controller.view=(22,20)
@icon
def lineup(t):
    for i,(x,h,c) in enumerate(((-27,24,'#8fa0ad'),(0,34,DARK),(27,28,BLUE))):
        u=9*math.sin(pi*max(0,min(1,(t-.18*i)/.5))); g=G((x,-34+u,0)); g.box(-11.6,0,-13,11.6,2*h,13,c,2.4); g.box(-8,2*h-16,12.4,8,2*h-6,14,'#dfeefa',.4); g.box(-8,8,12.4,8,2*h-22,14,'#26303a' if i!=1 else '#5c6b76',.4); g.cyl(0,4.6,12.6,14.4,2,m(LED,'e')); g.end()
lineup.view=(24,16); lineup.fit=(0,)
@icon
def points(t):
    for i,(c,l) in enumerate((('#2fb457','#8dffab'),('#f08a2c','#ffd08a'),('#8a55c8','#d3a6ff'))):
        y=25-i*25; on=pulse(t,.05+i*.25,.4+i*.25); g=G((0,y,0)); g.ball(-25,0,0,11.4,m(l,'e') if on else m(c,'g')); g.box(-9,-8.6,-7,39,8.6,7,'#dfe6ea',2.4); g.box(-3,-2,6.6,(28,20,33)[i],2,8,'#5d6c77',.4); g.cyl(0,0,-16,-8,3,GRAY,'x'); g.end()
points.view=(20,14)
@icon
def wall_module(t):
    g=G(); g.box(-30,-37,-5,30,37,7,WHITE,6,4); g.box(-23,-10,6.4,23,29,8,'#17242c',1.4); d='72' if not pulse(t,.3,.75) else '71'; g.text(d,-3,9,8,33,m('#8fe8ff','e'),.8); g.cyl(16,20,7.8,8.6,2.6,m('#8fe8ff','e'),seg=16); k=2.2*pulse(t,.15,.4)
    tri(g,-11,-23,6,9-k,7.4,m(BLUE),-90); k=2.2*pulse(t,.6,.85); tri(g,11,-23,6,9-k,7.4,m(RED),90); g.end()
wall_module.view=(20,12)
@icon
def plc(t):
    g=G(); g.box(-41,-34,-14,41,-28,12,'#7e8a93',1); g.box(-41,28,-14,41,34,-6,'#7e8a93',1)
    for i,(c,w) in enumerate((('#414d57',22),(BLUE,15),(ORANGE,15),('#2f9a58',15),(BLUE,0))):
        if not w: continue
        x=-40+[0,24,41,58][i]; g.box(x,-29,-12,x+w,31,12,c if i else '#c3ccd2',1.6)
        if i==0: g.box(x+3,8,11.6,x+w-3,25,13.2,'#1c3a4c',.5); g.box(x+6,14,12.8,x+w-7,19,14,m('#8fd6ff','e'),.2); g.cyl(x+w/2,-14,11.6,14.4,5,DARK)
        else:
            for r in range(4): on=((int(t*8)+r+i)%4!=0) if t else r!=i%4; g.cyl(x+w/2,23-r*8,11.6,13.4,2.5,lamp(on,'#c9ff6a' if i!=3 else '#ffe27a','#2a3b45'))
            g.box(x+3,-25,11.6,x+w-3,-8,14,'#26303a',.6)
    g.end()
plc.view=(22,14)
@icon
def fan_coil(t):
    g=G(); g.box(-40,-26,-15,40,24,12,'#aab6bd',2.4); g.box(-34,-20,11.4,10,18,13,'#2c363d',.6)
    for i in range(5): g.cyl(12-i*7.4,14,-33,9,2,m(COPPER,'s'),'x') if i<5 else 0
    g.cyl(20,-1,11.6,13,19,'#2c363d',seg=48); g.end(); fan((20,-1,13),17,-240*ease(t)); 
    for i in range(3): u=(t*1.5+i*.3)%1 if t else .35; w=G((-24+i*13,28+u*12,4)); w.ring(-3,0,0,5,1.8,m('#ff7a45','e'),-80,80); w.ring(2,8,0,5,1.8,m('#ff7a45','e'),100,260); w.end()
fan_coil.view=(20,16); fan_coil.fit=(0,)
if __name__=='__main__': main()
