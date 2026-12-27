from base import *
# ------------------------------------------------ field wiring, HVAC sequences, networks
def board(g,w=38,h=30,c='#eef2f4',edge='#6f7d87'): g.box(-w,-h,-4,w,h,1,edge,2); g.box(-w+3,-h+3,.6,w-3,h-3,2,c,.6); return g
@icon
def wiring(t):
    g=G(); g.box(-40,-30,-16,40,-24,12,'#8c98a1',1)
    for i,c in enumerate(('#d7dde1','#2f9a58','#d7dde1')):
        x=-25+i*25; g.box(x-11,-25,-13,x+11,12,12,c,2); g.cyl(x,-12,11.6,13.6,7,m('#c9d1d6','s'),seg=30); g.box(x-5.4,-13.2,13.4,x+5.4,-10.8,14.2,'#3b464e',.2)
    g.end()
    for i,c in enumerate((RED,GOLD,BLUE)): u=14*swing(max(0,min(1,(t-.14*i)/.55))); w=G((-25+i*25,12+u,0)); w.cyl(0,0,-6,9,2.8,m(COPPER,'s'),'y',20); w.cyl(0,0,6,32,5,m(c,'g'),'y',24); w.end()
wiring.view=(24,18); wiring.fit=(0,)
@icon
def wire_drawing(t):
    g=G(); board(g,38,34,PAPER,BLUE)
    for x in (-26,26): g.box(x-1.8,-26,1.6,x+1.8,26,3.4,'#2f6fb8',.3)
    for i,y in enumerate((16,0,-16)):
        g.box(-26,y-1.2,1.6,26,y+1.2,2.8,'#4b5963',.2); on=pulse(t,.12+i*.22,.5+i*.22)
        for x in (-12,-5): g.box(x-1.4,y-6,1.6,x+1.4,y+6,3.4,'#4b5963',.3)
        g.cyl(12,y,1.6,5,6.4,m('#6dff95','e') if on else m((GREEN,ORANGE,RED)[i],'g'),seg=30)
    g.end()
wire_drawing.view=(18,10)
@icon
def wire_power(t):
    g=G(); C=m('#d98a45','s')
    for i in range(6): g.box(-34,-25,-14+i*4.6,34,25,-11+i*4.6,'#5b6872' if i%2 else '#7b8993',.3)
    g.box(-38,-31,-18,38,-24,16,'#47535c',1); 
    for x in (-17,17):
        for i in range(6): g.cyl(x,2,-21+i*7,-15.6+i*7,20-(3 if 0 else 0),C,'y',36) if 0 else g.box(x-14,-20+i*6.6,-20,x+14,-14.4+i*6.6,18,C,2.4)
    for i,(x,c) in enumerate(((-26,DARK),(-9,DARK),(9,RED),(26,BLUE))): g.cyl(x,4,24,40,3.4,c,'y',18)
    g.end(); f=1 if t==0 or int(t*10)%3 else 0; b=G((0,2,24),k=1.15 if f and t else 1); b.slab([(5,25),(-13,-3),(-1,-3),(-6,-25),(14,5),(2,5),(8,25)],-2.6,2.6,m('#ffe04d','e') if f else m('#f0a91c'),.8); b.end()
wire_power.view=(24,18); wire_power.fit=(0,)
@icon
def wire_relay(t):
    a=-13*there(t,.2,.7); g=G(); g.box(-34,-38,-16,34,-24,16,DARK,2); 
    for x in (-24,-8,8,24): g.box(x-3,-46,-2,x+3,-37,2,m('#d5a94a','s'),.4)
    g.cyl(-14,0,-23,10,13.6,m(COPPER,'s'),'y',36); g.cyl(-14,0,10,14,15,WHITE,'y',36); g.cyl(-14,0,-24,-20,15,WHITE,'y',36); g.cyl(-14,0,13,20,5,m('#9aa6ae','s'),'y'); g.box(23,-24,-6,28,19,6,m('#9aa6ae','s'),.6); g.end()
    h=G((25,24,0),rz=-a); h.box(-52,-2.4,-8,3,2.4,8,m('#c5ced4','s'),.8); h.cyl(-46,0,-7,-2,4,m(GOLD,'s'),'y'); h.end(); k=G(); k.box(-36,-26,-18,36,36,18,mat('cube','#fff4e2',.08,alpha=.1),3); k.cyl(28,-16,18,20,3.4,lamp(t==0 or pulse(t,.15,.8),'#ff6a4a')) if 0 else None; k.end()
wire_relay.view=(24,14)
@icon
def wire_sensor(t):
    g=G(); g.box(-36,2,-13,2,34,13,WHITE,3); g.box(-31,14,12.4,-9,28,13.8,'#24323c',.6); on=not pulse(t,.35,.55); g.cyl(-3.4,9,12.6,14.6,2.8,lamp(on)); n=.4 if t==0 else .4+.5*swing(t); g.box(-28.6,16.4,13.4,-28.6+17*n,20,14.8,m('#ff8f4a','e'),.2); g.cyl(-17,0,-6,2,6,GRAY,'y'); g.cyl(-17,0,-40,-6,3.6,m('#b9c4cb','s'),'y'); g.ball(-17,-40,0,3.6,m('#b9c4cb','s')); g.end()
    cord([(2,20,0),(14,20,0),(24,10,0),(24,-8,0)],BLUE,3); u=(t*1.2)%1 if t else .3
    for i in range(3): q=(u+i/3)%1; w=G((14+i*0,-14,0)); w.end(); h=G((-2+q*14,-34+i*9,2)); h.box(-9,-1.6,-1.6,7,1.6,1.6,m('#ff7a45','e') if 0 else m('#ff8a4e','g'),1.4); tri(h,9,0,-1.8,1.8,5.4,m('#ff8a4e','g')); h.end()
    p=G((24,-14,0)); p.box(-7,-8,-6,7,8,6,m(BLUE),1.6); p.end()
wire_sensor.view=(22,14); wire_sensor.fit=(0,.5,.9)
@icon
def wire_actuator(t):
    a=-78*there(t,.4,.6); g=G(); g.box(-42,-36,-12,42,-31,12,'#93a1ab',.8); g.box(-42,-4,-12,42,1,12,'#93a1ab',.8); g.end(); d=G((0,-17,0),rz=80+a); d.box(-13.6,-1.6,-11,13.6,1.6,11,m('#6c7a84','s'),.6); d.end()
    h=G((0,-17,0)); h.cyl(0,0,-14,24,3.6,m('#c9d2d8','s')); h.end(); b=G((0,0,16)); b.box(-14,-26,-4,14,36,10,RED,3.4); b.box(-10,8,9.4,10,30,10.8,WHITE,.6); b.end(); k=G((0,-17,27),rz=a); k.cyl(0,0,0,4,9.6,DARK); k.box(-2,-2,3,2,9,5.6,m('#ffd84a'),.4); k.end()
wire_actuator.view=(26,14)
@icon
def wire_ground(t):
    cord([(-34,34,0),(-14,34,0),(0,26,0),(0,8,0)],m('#36a857','g'),6); g=G(); g.cyl(34,0,-46,-32,3,m(COPPER,'s'),'x'); 
    for i in range(1): g.box(-8,28,-6,-0,40,6,'#36a857',1) if 0 else None
    for i,w in enumerate((30,20,10)): on=pulse(t,.2+i*.18,.55+i*.18); g.box(-w,2-i*14,-5,w,8.4-i*14,5,m('#a8ffbe','e') if on else m('#2f9a58','g'),2)
    g.box(-3,-30,-3,3,8,3,'#2f9a58',.4) if 0 else None; g.end(); 
    if t and t<.4: b=G((0,30-t*55,0)); b.ball(0,0,0,8,m('#fff08a','e')); b.end()
wire_ground.view=(20,16); wire_ground.fit=(0,)
@icon
def wire_bus(t):
    g=G(); 
    for s in (-1,1): g.cyl(0,0,*sorted((s*26,s*42)),13,m('#4b5963'),'x',36); g.cyl(0,0,*sorted((s*24,s*27)),11,'#a9b6be','x',36)
    g.end(); ph=t*tau
    for k,c in ((0,m(ORANGE,'g')),(1,m('#2f86e0','g'))): cord([(-27+i*4.5,8*math.sin(i*.82+k*pi+ph),8*math.cos(i*.82+k*pi+ph)) for i in range(13)],c,5)
wire_bus.view=(24,16); wire_bus.fit=(0,)
@icon
def wire_meter(t):
    a=-100*there(t,.3,.7); g=G((0,2,0)); g.box(-22,-36,-8,22,36,8,m('#f2b51f'),5,4); g.box(-17,10,7.6,17,30,9.4,'#cfe3cf',1); g.text('24.1' if .3<t<.75 else '24.0',0,20,9.4,15,'#16211a',.5); g.cyl(0,-9,7.6,11,13.6,DARK,seg=40); g.cyl(-10,-29,7.6,9.6,3.4,m('#22282c')); g.cyl(10,-29,7.6,9.6,3.4,RED); g.end()
    k=G((0,-7,13),rz=40+a); k.box(-2.4,-9,0,2.4,11,4,WHITE,1); k.end(); cord([(-10,-27,10),(-14,-40,14),(-30,-34,10),(-34,-6,6)],m('#22282c'),2.4); cord([(10,-27,10),(14,-40,14),(30,-34,10),(34,-6,6)],m(RED),2.4)
    for s,c in ((-1,'#22282c'),(1,RED)): p=G((s*34,-6,6)); p.cyl(0,0,0,20,3.8,m(c),'y'); p.cyl(0,0,20,34,1.4,m('#c9d2d8','s'),'y'); p.end()
wire_meter.view=(16,12)
# ------------------------------------------------ sequences
@icon
def sequence(t):
    g=G((-7,4,-6)); g.box(-27,-38,-3,27,32,1,m('#c98b4b'),2); g.box(-23,-34,.6,23,27,2.4,PAPER,.4); g.box(-11,27,0,11,36,5,m('#8d99a2','s'),1.6)
    for i in range(3):
        y=15-i*15; g.box(-4,y-2,2,16,y+2,3.2,'#8fa0ad',.3); 
        if t==0 or t>.15+i*.2: tick(g,-13,y-1,2.4,7,GREEN)
    g.end(); f=G((20,-20,8)); f.cyl(0,0,-5,1,21,m(BLUE),seg=48); f.cyl(0,0,.6,1.6,18,'#dfeaf2',seg=48); f.end(); fan((20,-20,10),16.5,-240*ease(t),blade='#5d6f7c')
sequence.view=(20,10); sequence.fit=(0,)
@icon
def seq_zone(t):
    a=80*there(t,.4,.6); g=G(); S_=m('#b9c6ce','s')
    g.ring(-32,0,0,17,3,S_,axis='x'); g.cyl(0,0,-34,-6,16,m('#aab8c1'),'x',44); g.box(-8,-24,-20,24,24,20,m('#d3dce1'),1.6); g.box(24,-17,-15,42,17,15,m('#aab8c1'),1); g.box(-2,-16,19.4,18,16,21,'#33414b',.6); g.end(); d=G((8,0,23),rz=90-a); d.box(-10.5,-2,-1,10.5,2,1.6,m(GOLD),.6); d.cyl(0,0,-1,3,3.4,m('#c9d2d8','s')); d.end()
    r=G((34,0,16)); r.end(); u=6*swing(t); q=G((33+u,30,6)); arrow(q,0,0,24,16,-3,3,m('#f0672f','g'),0,1); q.end()
seq_zone.view=(26,18)
@icon
def seq_ahu(t):
    g=G(); g.box(-42,-24,-16,42,24,-13,'#8c9aa4',.6); g.box(-42,20,-16,42,25,14,m('#c4d0d7'),1); g.box(-42,-25,-16,42,-20,14,m('#c4d0d7'),1); g.box(-42,-22,-16,-38.4,22,14,m('#aab8c1'),.4); g.box(38.4,-22,-16,42,22,14,m('#aab8c1'),.4); g.box(-36,-33,-12,-24,-25,10,DARK,1); g.box(24,-33,-12,36,-25,10,DARK,1)
    for i in range(6): g.box(-34+i*3,-20,-10,-32.6+i*3,20,10,'#f3e6b8',.2)
    for x,c in ((-11,'#e2503f'),(-1,'#3a8ee0')):
        for i in range(5): g.cyl(-15+i*8,2,x-3.6,x+3.6,3.2,m(c,'g'),'x')
        g.box(x-3.6,-20,-10,x+3.6,20,1,m(c),.4)
    g.cyl(22,0,-10,2,17,'#46535d',seg=44); g.end(); fan((22,0,3),15.4,-300*ease(t))
seq_ahu.view=(18,14); seq_ahu.fit=(0,)
@icon
def seq_econ(t):
    a=62*there(t,.4,.6); g=G(); F='#7f8d97'
    for q in ((-30,-34,34,-28),(-30,28,34,34),(-30,-34,-24,34),(28,-34,34,34)): g.box(q[0],q[1],-9,q[2],q[3],9,F,1)
    g.end()
    for i in range(4): b=G((2,21-i*14,0),rx=-(30+a)); b.box(-26,-7.6,-1.2,26,7.6,1.2,m('#a9c9e2'),.5); b.end()
    u=8*swing(t); q=G((-12+u,-3,22)); arrow(q,0,0,46,26,-3,3,m('#2f86e0','g'),0,1.4); q.end()
seq_econ.view=(26,14)
@icon
def seq_reset(t):
    g=G(); board(g,38,32); g.box(-28,-24,1.6,-25,24,3.6,'#5d6c77',.3); g.box(-28,-24,1.6,29,-21,3.6,'#5d6c77',.3); g.end(); u=.5 if t==0 else .5+.42*math.sin(t*tau); p=[(-20,16),(-6,16),(14,-10),(28,-10)]
    for a,b in zip(p,p[1:]): L=math.dist(a,b); s=G((a[0],a[1],5),rz=math.degrees(math.atan2(b[1]-a[1],b[0]-a[0]))); s.cyl(0,0,0,L,2.8,m(BLUE,'g'),'x',18); s.ball(0,0,0,2.8,m(BLUE,'g')); s.end()
    k=G((-6+20*u,16-26*u,8)); k.ball(0,0,0,8,m(RED,'g')); k.end()
seq_reset.view=(20,12)
@icon
def seq_chiller(t):
    g=G()
    for y,c in ((-14,'#2f7fd0'),(10,'#4b96dc')): g.cyl(y,0,-36,36,13,m(c,'g'),'x',44); [g.cyl(y,0,x-1.6,x+1.6,15,m('#5e6c77'),'x',44) for x in (-36,36)]
    for x in (-38.4,34): g.box(x,-36,-13,x+4.4,28,13,'#47535c',.8)
    g.cyl(-6,0,22,38,10,m('#8d99a2','s'),'y',36); g.box(-20,24,-8,8,32,8,'#66747e',1.6); g.end(); f=G((8,-2,22),rz=120*ease(t)); f.cyl(0,0,-4,0,15,WHITE,seg=44)
    for i in range(3): a=i*60; L=G(rz=a,parent=f); L.box(-11.6,-1.4,-.4,11.6,1.4,2,m('#2f86e0'),.4); [L.box(s*7-1,-4,-.4,s*7+1,4,2,m('#2f86e0'),.4) for s in (-1,1)]; L.end()
    f.end()
seq_chiller.view=(24,16); seq_chiller.fit=(0,)
@icon
def seq_boiler(t):
    g=G(); g.box(-28,-36,-18,20,28,18,m('#d0402f'),3); g.box(-30,26,-20,22,33,20,'#7c2a20',1.6); g.cyl(-10,0,33,46,6,m('#8d99a2','s'),'y'); g.box(-19,-24,17.4,11,8,19.6,'#2a2426',3); g.cyl(16,18.6,17.4,20,4.6,WHITE); g.cyl(20,0,26,36,3.6,m('#ef5a45','g'),'x') if 0 else None; g.end()
    cord([(20,14,0),(32,14,0),(38,8,0),(38,-34,0)],m('#e8563f','g'),4.4); cord([(20,-24,0),(27,-24,0),(28,-28,0),(28,-36,0)],m('#3a8ee0','g'),4.4); w=.7*math.sin(t*tau*2); flame((-4,-10,21),.62,w)
seq_boiler.view=(24,14); seq_boiler.fit=(0,)
@icon
def seq_schedule(t):
    g=G((-5,4,0),rz=-180*ease(t) if 0 else 0,ry=0); g.end(); d=G((-5,4,-4),rz=-360*ease(t)); d.slab([(33*math.cos(math.radians(a)),33*math.sin(math.radians(a))) for a in range(90,271,10)],-4,4,m('#2b4f96','g'),1); d.slab([(33*math.cos(math.radians(a)),33*math.sin(math.radians(a))) for a in range(-90,91,10)],-4,4,m('#58b2f0','g'),1)
    d.cyl(14,0,3.4,6.4,9,m('#ffd23a','e'))
    for i in range(7): a=math.radians(i*51.4); d.cyl(14+13*math.cos(a),13*math.sin(a),3.4,5.4,1.8,m('#ffd23a','e'),seg=14)
    d.cyl(-15,2,3.4,6.4,8.4,m('#f3efd2')); d.cyl(-11.6,5,6,6.8,7.2,m('#2b4f96','g')); d.end(); l=G((21,-20,6),rz=-14*swing(t)); l.slab([(-17,-15),(-13,2),(0,14),(18,17),(17,0),(8,-13),(-6,-17)],-3,3,m('#3fae52','g'),2); l.box(-13,-1.2,2.6,14,1.2,4,m('#d8f5da'),.3) if 0 else None; l.end()
seq_schedule.view=(16,10); seq_schedule.fit=(0,)
@icon
def seq_library(t):
    for i,(c,w) in enumerate(((BLUE,34),(GOLD,30),('#2f9a58',32),(RED,27))):
        u=16*swing(t) if i==2 else 0; g=G((u-1+i%2*3,-30+i*15.6,0),ry=(-6,5,-3,8)[i]); g.box(-w,0,-22,w,15,22,m(c),1.6); g.box(-w+2,2.4,-20,w+1,12.6,22.6,PAPER,.3); g.box(-w-.4,0,-22.4,w+.4,2.6,23,m(c),.8); g.box(-w-.4,12.4,-22.4,w+.4,15,23,m(c),.8); g.box(-w-1,0,-22,-w+4,15,23,m(c),1.6); g.end()
seq_library.view=(30,24); seq_library.fit=(0,)
def screen(g,w=38,h=28,c='#13232b'): g.box(-w,-h+4,-5,w,h+4,5,'#3b4750',3,3); g.box(-w+4,-h+8,4.4,w-4,h,6,c,.6); g.box(-6,-h-6,-4,6,-h+5,2,GRAY,1); g.box(-18,-h-10,-10,18,-h-5,10,'#66747e',1.6)
@icon
def seq_trend(t):
    g=G((0,3,0)); screen(g); 
    for y in (-10,2,14): g.box(-32,y-.5,5.6,32,y+.5,6.6,'#2a4552',0)
    g.end(); ph=t*tau; cord([(-31+i*4.4,3+11*math.sin(i*.75-ph)*(1-.0*i),9) for i in range(15)],m('#5cff8f','e'),2.7)
seq_trend.view=(20,12); seq_trend.fit=(0,)
# ------------------------------------------------ networks and cybersecurity
@icon
def network(t):
    g=G((-3,-16,-4)); g.box(-39,-12,-20,39,12,18,'#5b6a75',2.4); 
    for i in range(4): x=-28+i*14; g.box(x-5.4,-6,17.4,x+5.4,4,19,'#1b2227',.4); g.cyl(x,8,17.6,19.4,1.8,lamp(not pulse(t,.1+i*.15,.3+i*.15)))
    g.end(); s=G((18,14,12),k=1+.1*swing(t)); s.slab([(0,26),(20,18),(19,-2),(12,-15),(0,-24),(-12,-15),(-19,-2),(-20,18)],-4,4,m('#2f86e0','g'),2.4); tick(s,0,-1,3.6,12,WHITE); s.end()
network.view=(22,18)
@icon
def net_ip(t):
    u=22*there(t,.35,.5); g=G(); g.box(2,-30,-16,40,30,14,'#c3ced5',3); g.box(8,-24,13.4,34,24,15,'#8d9ba5',.8) if 0 else None; g.box(1,-15,-12,4,15,10,'#1b2227',.4); [g.cyl(34,y,13.4,15.6,2.8,lamp(t<.06 or t>.88,c)) for y,c in ((20,LED),(11,'#ffb52e'))]; g.end()
    p=G((-6-u,0,-1)); p.box(-12,-13,-10,14,13,9,m('#d9e8ef'),1.4); [p.box(2,-9+i*5.4,8.4,13,-6.6+i*5.4,10,m(GOLD,'s'),.2) for i in range(4)]; p.box(-28,-12,-9,-11,12,8,BLUE,3,3); p.cyl(0,0,-46,-27,5.4,m(BLUE,'g'),'x'); p.end()
net_ip.view=(24,18); net_ip.fit=(0,)
@icon
def net_hub(t):
    g=G(); n=[(0,33),(-34,-25),(34,-25)]
    for x,y in n: L=math.hypot(x,y); s=G(rz=math.degrees(math.atan2(y,x))); s.cyl(0,0,0,L,3,GRAY,'x'); s.end()
    for i,(x,y) in enumerate(n): on=pulse(t,.45+i*.1,.8+i*.06); g.box(x-11,y-10,-9,x+11,y+10,9,m('#8dffb0','e') if on else m('#2fa455'),2); g.box(x-6,y-4,8.6,x+6,y+3,10,'#0f3d20',.4)
    g.cyl(0,0,-8,10,15,m('#2f7fd0','g'),seg=6,smooth=False); g.end()
    if 0<t<.55: 
        for x,y in n: b=G((x*t/.55,y*t/.55,4)); b.ball(0,0,0,6,m('#ffe066','e')); b.end()
net_hub.view=(18,16); net_hub.fit=(0,)
@icon
def net_wall(t):
    g=G((0,-6,-4)); g.box(-38,-32,-7,38,26,5,'#e2d2c2',.6)
    for r in range(4):
        o=9 if r%2 else 0
        for i in range(-1,4):
            x0,x1=max(-38,-38+o+i*20),min(38,-38+o+i*20+18)
            if x1-x0>3: g.box(x0,-31+r*14.4,-8,x1,-19+r*14.4,7,m(('#c8503a','#b8432f','#d45f47')[(r*2+i)%3]),1)
    g.end(); flame((2,2,12),1.15,.7*math.sin(t*tau*2))
net_wall.view=(22,14); net_wall.fit=(0,)
@icon
def net_cert(t):
    g=G((0,4,-4)); g.box(-38,-26,-3,38,30,1,m('#4f8fd0'),1.4); g.box(-34,-22,.6,34,26,2.2,PAPER,.4); g.box(-18,14,2,18,19,3.2,m(BLUE),.3); [g.box(-24,6-i*8,2,(20,12,4)[i],9-i*8,3,'#8fa0ad',.2) for i in range(3)]; g.end()
    r=G((20,-22,2)); r.slab([(-10,0),(-2,0),(-6,-24),(-12,-18),(-17,-22)],-1,1,RED,.3); r.slab([(10,0),(2,0),(6,-24),(12,-18),(17,-22)],-1,1,RED,.3); r.end(); s=G((20,-14,5),rz=60*ease(t)); s.slab([((15 if i%2 else 12)*math.cos(i*pi/12),(15 if i%2 else 12)*math.sin(i*pi/12)) for i in range(24)],-2,3,m(GOLD,'g'),.4); s.cyl(0,0,2.6,4.4,7.6,m('#ffd766','g')); s.end()
net_cert.view=(18,12)
@icon
def net_login(t):
    g=G(); window(g,38,31); g.end(); h=G((-16,-4,6)); h.ball(0,8,0,7.6,m('#f0b48a'),sz=.6); h.slab([(-13,-12),(13,-12),(11,-1),(5,3),(-5,3),(-11,-1)],-2,4,m(BLUE),1.4); h.end(); d=G((14,0,6)); d.box(-13,-4,-1,17,6,1,WHITE,.8); d.box(-13,-19,-1,17,-9,2.4,m('#2fae52'),1.6); n=3 if t==0 else min(3,int(t*5))
    for i in range(3): d.cyl(-7+i*8,1,.8,2.6,2.7,DARK if i<n else '#d5dee4') 
    d.end()
net_login.view=(20,12)
def laptop(at,k=1,c='#3aa3ff'):
    g=G(at,k=k); g.box(-30,-14,-2,30,24,2,DARK,2.4); g.box(-26,-10,1.6,26,20,2.8,m(c),.6); g.box(-36,-20,-2,36,-15,30,'#aab5bc',2); g.box(-28,-15.4,4,28,-14.4,18,'#5d6a73',.3); return g.end()
@icon
def net_remote(t):
    g=G((-10,12,-14),ry=0); g.ball(0,0,0,27,m('#4aa3ec','g')); g.end(); w=G((-10,12,-14),ry=120*ease(t)); [w.ring(0,0,0,27.4,1.4,WHITE,axis='z') for _ in (0,)]; w.end(); w=G((-10,12,-14),ry=60+120*ease(t)); w.ring(0,0,0,27.4,1.4,WHITE,axis='z'); w.end(); w=G((-10,12,-14),ry=120+120*ease(t)); w.ring(0,0,0,27.4,1.4,WHITE,axis='z'); w.end(); w=G((-10,12,-14)); w.ring(0,0,0,27.4,1.4,WHITE,axis='y'); w.end()
    laptop((14,-14,10),.78,'#dcebf7'); lock((14,-9,16),.55)
net_remote.view=(18,18); net_remote.fit=(0,)
@icon
def net_server(t):
    g=G((-7,2,-4)); 
    for i in range(3): y=22-i*21; g.box(-29,y-9,-18,29,y+9,16,'#5b6a75',2.4); g.box(-24,y-3,15.6,2,y+3,17.4,'#8fa0ad',.6); [g.cyl(12+j*8,y,15.6,17.8,2.7,lamp(not pulse(t,.1+i*.2+j*.1,.3+i*.2+j*.1))) for j in range(2)]
    g.end(); a=-360*ease(t); r=G((20,-20,18),rz=a); r.cyl(0,0,-6,-3,20,WHITE,seg=44); r.ring(0,0,0,12.6,3.6,m('#2fae52','g'),30,330); q=math.radians(30); tri(r,12.6*math.cos(q),12.6*math.sin(q)-1,-3,3.4,8.4,m('#2fae52','g'),-50); r.end()
net_server.view=(22,14); net_server.fit=(0,)
@icon
def net_tester(t):
    n=int(t*7) if t else -1; g=G((-6,0,0)); g.box(-20,-38,-9,20,30,9,m('#f2b51f'),4,3); g.box(-14,-31,8.4,14,23,10,'#2c363d',1); 
    for i in range(6): g.cyl(-7,18-i*8.6,9.6,11.8,2.9,lamp(i==n or t==0,LED,'#3f5147')); g.box(-1,16.4-i*8.6,9.6,10,19.6-i*8.6,10.8,'#a9b6be',.2)
    g.box(-12,29,-6,2,38,6,DARK,1.4); g.end(); cord([(-11,36,0),(-11,44,0),(2,46,0),(24,44,0),(32,30,0),(32,-34,0)],m('#3a8ee0','g'),4.4)
net_tester.view=(20,12)
if __name__=='__main__': main()
