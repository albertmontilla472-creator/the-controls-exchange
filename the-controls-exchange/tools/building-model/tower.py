# Puts the tall building together: tower.py px=900 spp=8 out=out/t.png [only=shell,roof,..] [crop=x0,y0,x1,y1 in inches of the picture plane]
import os,sys,re
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'base.py'),encoding='utf-8').read())
exec(open(T+'coils.py',encoding='utf-8').read()); exec(open(T+'people.py',encoding='utf-8').read())
ONLY=args.get('only'); on=lambda k: (not ONLY and k not in('car','cwt')) or k in (ONLY or '').split(',')
# ------------------------------------------------ the shell
def shell_():
    P=Part('gr')                                           # the ground: soil in section, sidewalk and grass on top
    for x0,x1 in ((-104,-26),(W+26,W+104)):
        P.box(x0,B-26,ZD,x1,-60,ZF,soil2,.4); P.box(x0,-60,ZD,x1,-13,ZF,soil,.4); P.box(x0,-13,ZD,x1,-6,ZF,mat('gravel','#a9a294',1,bump=1,bscale=18),.2); P.box(x0,-6,ZD,x1,-1,ZF,pave if x0<0 else grass,.3)
        for i in range(70): a=random.uniform(x0+2,x1-6); b=random.uniform(B-22,-18); q=random.uniform(1,3.4); P.box(a,b,ZF,a+q*1.5,b+q,ZF+.5,stone,.4,2)
    P.box(-104,B-40,ZD,W+104,B-26,ZF,soil2,.4); P.box(-26,B-26,ZD,W+26,B-14,ZF,mat('gravel','#a9a294',1),.2); P.done()
    P=Part('fd'); P.box(-26,B-14,ZD,W+26,B-.2,ZF,fdn,.2); P.box(-26,B-14,ZD,0,-12,ZF,fdn,.2); P.box(W,B-14,ZD,W+26,-12,ZF,fdn,.2); P.box(-12,B-.6,-8,W,B,ZF+.2,gfl,.1); P.done()
    blockwall(0,W,B,-12,0)
    # floors
    for n in FL:
        for a,b in ((0,SH0),(SH1+8,EL0)): deck(a,b,F[n],ZB-6 if n>1 else -8,{1:stonef,8:tile}.get(n,carpet) if a or n not in(2,3) else gfl)
    for n in FL:                                   # slab edges at the shafts and the back walls
        t=F[n+1] if n<8 else ROOF; back=paint
        if not(n in(2,3)): wall_back(0,SH0,F[n],t-10,ZB,back)
        else: blockwall(0,SH0,F[n],t-10,ZB)
        wall_back(SH1+8,EL0,F[n],t-10,ZB,back); wall_back(EL0,W,F[n]-10,t,ZB,block); wall_back(SH0,SH1+8,F[n]-12,t,ZF-46,block)
    wall_back(SH0,SH1+8,ROOF-12,PH-12,ZF-46,block); wall_back(EL0,W,-12,0,ZB,block)
    for x in (SH0-8,SH1,EL0): 
        for n in FL: cmu(x,F[n],(F[n+1] if n<8 else ROOF)-10,ZB if x!=SH1 else ZF-46,8)
    # outside wall right: metal panels, insulation, block. Left: glass
    P=Part('ow'); P.box(W+8,0,ZD,W+13,PH+16,ZF,clad,.1); P.box(W+4,0,ZD,W+8,PH+16,ZF,iso,0); P.box(W,0,ZD,W+4,PH+16,ZF,block,0); P.done()
    facade()
    # roof beside the plant room, plant room, its roof
    deck(0,SH0,ROOF,ZD,memb); P=Part('ro'); P.box(-13,ROOF-10,ZD,0,ROOF+26,ZF,clad,.2); P.box(-14.5,ROOF+26,ZD-1,1.5,ROOF+28,ZF+.6,parap,.2); P.box(0,ROOF,ZD-6,SH0,ROOF+26,ZD,clad,.1); P.box(0,ROOF+26,ZD-7,SH0,ROOF+28,ZD+1,parap,.2); P.done()
    deck(SH0,W,ROOF,ZB-90,gfl) if 0 else [deck(a,b,ROOF,0,gfl) for a,b in ((SH0-8,SH0),(SH1+8,EL0))]; blockwall(SH1+8,EL0,ROOF,PH-12,ZB-.1); wall_back(EL0,W,ROOF-10,PH-12,ZB,block)
    P=Part('pw'); P.box(SH0-13,ROOF,ZD,SH0-8,PH+14,ZF,clad,.1); P.box(SH0-8,ROOF,ZD,SH0-4,PH,ZF,iso,0); P.box(SH0-4,ROOF,ZD,SH0,PH,ZF,block,0); P.box(SH0-14.5,PH+14,ZD-1,SH0+1,PH+16,ZF+.6,parap,.2); P.box(W,PH+14,ZD-1,W+14.5,PH+16,ZF+.6,parap,.2); P.box(SH0,PH,ZD-6,W,PH+14,ZD,clad,.1); P.box(SH0,PH+14,ZD-7,W,PH+16,ZD+1,parap,.2); P.done()
    deck(SH0,W,PH,ZD,memb,th=12); cmu(EL0,ROOF,PH-12,ZB,8)
def facade():
    """Curtain wall on the left side, seen from outside, with its section at the cut; glass in front of the floors 4 and 5"""
    P=Part('fc'); z0=ZD
    for n in FL:
        y0,y1=F[n],(F[n+1] if n<8 else ROOF); lo=y0+(0 if n==1 else 30); hi=y1-34; m=sideg
        P.box(-9,lo,z0,-4,hi,ZF,m,0); P.box(-12,hi,z0,-3,y1+(30 if n<8 else 0),ZF,spand,0)
        if n==1: P.box(-12,-10,z0,-3,0,ZF,stone,0)
        for z in range(int(z0),ZF+1,61): P.box(-13.5,lo,z-1.4,-3,hi,z+1.4,frame,.1); P.box(-13.5,hi,z-.8,-11.5,y1+30 if n<8 else y1,z+.8,frame,.1)
        for y in (lo,hi)+(((lo+hi)/2+16,) if n==1 else ()): P.box(-13.5,y-1.2,z0,-3,y+1.2,ZF+.3,frame,.1)
        P.box(-3,hi,z0,0,y1+(30 if n<8 else 0),ZF,gypb,0); P.box(-3,y0,ZB,0,lo,ZF,gypb,0) if n>1 else None
    P.done()
    P=Part('lv')                                          # louvers of the two fan rooms: outside air below, relief air above
    for n in (2,3):
        for a,b in ((14,72),):
            P.box(-14,F[n]+a,ZF-88,-2,F[n]+b,ZF-18,frame,.2); y=F[n]+a+3
            while y<F[n]+b-2: rbox(P,-14.4,y,ZF-53,3.4,.4,64,alu,-35,'z',0); y+=3.6
    P.done()
    for n in ():                                       # glass front
        P=Part('gf'); y0,y1=F[n],F[n+1]; lo,hi=y0+2,y1-34
        for x0,x1 in ((0,SH0-8),(SH1+8,EL0)):
            P.box(x0,lo,ZF-2,x1,hi,ZF-1,glassd,0); P.box(x0,hi,ZF-4,x1,y1+2,ZF,spand,0); k=round((x1-x0)/56)
            for i in range(k+1): x=x0+(x1-x0)*i/k; P.box(x-1.3,lo-2,ZF-5,x+1.3,y1+2,ZF+1.6,frame,.1)
            for y in (lo,hi,y1+1): P.box(x0,y-1.1,ZF-5,x1,y+1.1,ZF+1.2,frame,.1)
        P.done()
# ------------------------------------------------ machines
def basement():
    ch=363
    bring('plant',ch,B,0,drop=('tube.003',),keep=lambda k,b: (k in 'cpad feet evap wbox tubes baf cond ktubes kbaf suc comp dis dn oil exv sg rv cpan d_ch1 ch'.split() and b[3]<=392 and b[0]>=175 and b[4]<=130) or (k in('tube','mc') and b[0]>=190 and b[3]<=366 and b[4]<=100 and b[1]>=30))
    P1=lambda k,b: k not in('cc','emt','label') and b[0]>=508 and b[3]<=641 and b[4]<=82 and b[2]>=93
    P2=lambda k,b: k not in('cc','emt','label') and b[0]>=11 and b[3]<=141 and b[4]<=84 and b[2]>=50 and b[5]<=95
    for dx in (262,404): bring('plant',dx,B,0,keep=P1)
    for dx in (24,166): bring('plant',dx,B,0,keep=P2)
R10=5.37; R8=4.31; R6=3.31; R4=2.25; R3=1.75; R2=1.19; R1=.69
def cw(pts,r=R10,k='cws'): FLOW.append((k,[tuple(p) for p in pts],r)); tube(pts,green,r,r*2.1,'pipe',8); [band(c+e*(r*2.1/math.tan(u.angle(w)/2)-.15),e,r,.5,green) for a,c,d in _corner(pts,r*2.1) for u,w in [((a-c).normalized(),(d-c).normalized())] for e in (u,w)]
JK=dict(chws=mat('jk_chws','#2b78bd',.42),chwr=mat('jk_chwr','#8fc3e8',.42),hws=mat('jk_hws','#cf4531',.42),hwr=mat('jk_hwr','#f0a48f',.42)); FLOW=[]      # jackets: chilled water blue, hot water red, the supply darker than the return
def ins(pts,r,t=1.5,seams=48,bend=None,k=None,rev=False): FLOW.append((k,[tuple(p) for p in (pts[::-1] if rev else pts)],r+t)); lagged(pts,r,t,JK.get(k,jack),bend or (r+t)*2.05,seams,JK.get(k,pvc),ends=False)
def tee(p,d,R,k=None):
    P=Part('tee'); P.cyl(0,0,-R*1.15,R*1.15,R*1.05,JK.get(k,pvc),axis='x',seg=36); return place(P,p,d)
def vfdbox(x,y,z,h=30,w=15):
    """Variable speed drive on a frame of strut at the wall"""
    P=Part('vfd'); [P.box(x+a,y-14,z,x+a+1.8,y+h+6,z+1.8,galvp,.1) for a in (1.5,w-3.3)]; z+=1.8; P.box(x,y,z,x+w,y+h,z+9,slate,.6,3); P.box(x+.5,y+.5,z+8.8,x+w-.5,y+h-.5,z+9.8,mat('vfdc','#d9dddf',.42),.5,3); P.box(x+2.4,y+h-13,z+9.6,x+w-2.4,y+h-3,z+10.4,black,.4,3); P.box(x+3.6,y+h-9,z+10.3,x+w-3.6,y+h-4,z+10.6,mat('vfl','#9fd3e6',.4,emit=.6),.1); [P.box(x+1.8+i*1.5,y+2,z+9.7,x+2.6+i*1.5,y+7,z+10,slate,.15) for i in range(8)]; P.done()
def panel(x,y,z,w=30,h=40,name='PLANT'):
    P=Part('bas'); P.box(x,y,z,x+w,y+h,z+8,lgray,.6,3); P.box(x+.6,y+.6,z+7.8,x+w-.6,y+h-.6,z+8.8,mat('door2','#c9ced1',.45,.1),.5,3); P.cyl(x+w-3,y+h*.5,z+8.6,z+9.6,1,black,axis='z',seg=20); P.box(x+4,y+h-14,z+8.7,x+w-9,y+h-5,z+9.3,black,.3); P.box(x+4.8,y+h-13.2,z+9.2,x+w-9.8,y+h-5.8,z+9.5,mat('scr','#2f86a8',.3,emit=.8),.1); [P.cyl(x+a,y+h-20,z+8.6,z+9.4,1.1,c,axis='z',seg=24) for a,c in ((6,mat('lgn','#41b65c',.4,emit=1)),(11,mat('lrd','#7d2420',.4)))]; P.done()
def valve_(p,d,R,h):
    """Shutoff valve between two flanges, with bare pipe on both sides"""
    q=Vector(p); e=Vector(d); P=Part('sp'); P.cyl(0,0,-9.2,9.2,R,steelp,axis='x',seg=36); place(P,p,d); butterfly(p,d,R,h,True); [flange(tuple(q+e*(s*3.4)),d,R) for s in (-1,1)]
def basepipes():
    zs=ZF-30
    # condenser water: from the tower down the shaft, header, both pumps, header in front, chiller, back up
    cw([(412.5,F[1]-20,zs),(412.5,-48,zs),(412.5,-48,72),(50,-48,72),(50,-142,72)]); cw([(192,-50,72),(192,-142,72)])
    cw([(90,-127,72),(90,-92,72),(90,-92,93),(512,-92,93),(512,-92,72),(512,-157.2,72),(552,-157.2,72)],R8 if 0 else R10); cw([(232,-127,72),(232,-92,72),(232,-92,90)])
    cw(k='cwr',pts=[(552,-140.8,72),(531,-140.8,72),(531,-70,72),(428.5,-70,72),(428.5,-70,zs),(428.5,F[1]-20,zs)])
    for x,y in ((512,-122),(531,-106)): butterfly((x,y,72),(0,1,0),R10,(0,0,1),True); [flange((x,y+s*3.2,72),(0,1,0),R10) for s in (-1,1)]
    # chilled water: return from the shaft, air separator, both pumps with their header, evaporator, supply up the shaft
    ins([(462,F[1]-20,zs),(462,-66,zs),(640,-66,zs),(640,-66,112),(712,-66,112)],R8,k='chwr'); ins([(736,-66,112),(1024,-66,112),(1024,-141,112)],R8,k='chwr'); ins([(882,-68,112),(882,-141,112)],R8,seams=0,k='chwr')
    P=Part('sep'); x,y=724,-66; turned(P,[(.1,y-19),(4.6,y-18.4),(8.6,y-15),(9.6,y-11),(9.6,y+11),(8.6,y+15),(4.6,y+18.4),(.1,y+19)],lgrayp,'y',x,112); P.cyl(y,112,x-12,x+12,R8,lgrayp,axis='x',seg=40); P.cyl(x,112,y+18,y+21,.9,brs,axis='y',seg=16); P.cyl(x,112,y+21,y+25.6,1.9,brs,axis='y',seg=24); P.done(); [flange((x+s*12.4,y,112),(1,0,0),R8) for s in (-1,1)]
    ins([(988,-127,112),(988,-98,112),(988,-98,136),(784,-98,136),(784,-131,136)],R8,k='chwr'); ins([(784,-149,136),(784,-186,136),(784,-186,112),(748,-186,112)],R8,k='chwr'); valve_((784,-140,136),(0,1,0),R8,(0,0,1)); groove((749,-186,112),(1,0,0),R8); P=Part('nz'); P.cyl(-186,112,736,750,R8,steelp,axis='x',seg=36); P.done(); ins([(846,-127,112),(846,-98,112),(846,-98,132)],R8,seams=0,k='chwr'); [tee(p,(1,0,0),R8+1.5,k_) for p,k_ in (((846,-98,136),'chwr'),((882,-66,112),'chwr'))]
    ins([(546,-170,112),(530,-170,112)],R8,seams=0,k='chws'); valve_((521,-170,112),(1,0,0),R8,(0,0,1)); ins([(512,-170,112),(492,-170,112),(492,-44,112),(445,-44,112),(445,-44,zs),(445,F[1]-20,zs)],R8,k='chws')
    # bypass for the smallest flow through the chiller: a two-way valve between supply and return
    ins([(494,-104,112),(528,-104,112)],R6-.6,seams=0,k='chws'); ins([(544,-104,112),(580,-104,112),(580,-104,zs),(580,-68,zs)],R6-.6,seams=0,k='chwr'); r=R6-.6; P=Part('sp'); P.cyl(-104,112,528,544,r,steelp,axis='x',seg=32); P.done(); [flange((536+s*3.4,-104,112),(1,0,0),r) for s in (-1,1)]; butterfly((536,-104,112),(1,0,0),r,(0,0,1)); actuator((536,-104,112+r*2.6),'byp',wire=False)
    # flow meter: on the chiller side of the bypass, so that it measures what really goes through the chiller
    P=Part('fm'); P.cyl(492,112,-142,-128,R8+1.6,mat('fmb','#4a6f96',.4),axis='y',seg=48); P.box(490.6,-137,112+R8,493.4,-133,112+R8+4.6,steelp,.3); P.cyl(492,-135,112+R8+4.4,112+R8+8.4,5,mat('fmh','#dfe3e5',.35),axis='z',seg=40); P.cyl(492,-135,112+R8+8.3,112+R8+8.8,3.7,black,axis='z',seg=40); P.box(489.4,-136.4,112+R8+8.7,494.6,-133.6,112+R8+9,scrdp,.1); P.done(); [flange((492,q_,112),(0,1,0),R8) for q_ in (-143,-127)]
    # expansion tank, drives, panel
    P=Part('tank'); tx,tz=1118,40; turned(P,[(11,B),(11,B+1),(10,B+1.4),(10,B+6),(13,B+9)],black,'y',tx,tz); turned(P,[(.1,B+7),(8,B+8),(12,B+11),(13,B+16),(13,B+70),(12,B+75),(8,B+78),(.1,B+79)],tankc,'y',tx,tz); P.done(); tube([(tx,B+78,tz),(tx,-100,tz),(724,-100,tz),(724,-100,112),(724,-84,112)],steelp,.8,3)
    for x in (78,222,838,980): vfdbox(x,B+52,0)
    panel(322,B+44,0,40,52)
def riser(k,x,y0,y1):
    if k[:2]=='cw': cw([(x,y0,ZF-30),(x,y1,ZF-30)] if k=='cwr' else [(x,y1,ZF-30),(x,y0,ZF-30)],R10,k)
    else: ins([(x,y0,ZF-30),(x,y1,ZF-30)],R8 if k[1]=='h' else R4,seams=52,k=k,rev=k in('chwr','hws'))
RX=dict(cws=412.5,cwr=428.5,chws=445,chwr=462,hws=477.5,hwr=490.5)
def shaft():
    for k,y0,y1 in (('cws',F[1]-20,PH-38),('cwr',F[1]-20,PH-38),('chws',F[1]-20,F[7]+126),('chwr',F[1]-20,F[7]+133),('hws',F[1]+146,ROOF-28),('hwr',F[1]+151,ROOF-28)): riser(k,RX[k],y0,y1)
BR=dict(chws=118,chwr=125,hws=131.5,hwr=138)               # height of the four branches above the floor
def branch(k,n,way,r,y=None):
    """Branch from the riser k to the left (way=-1) or right (way=1) on floor n: comes forward, then a shutoff valve. Returns the point where it goes on"""
    y=(FC(n) if n in(1,6,7) else F[n])+(y or BR[k]); x=RX[k]; z=ZF-13; e=SH0-20 if way<0 else SH1+22
    ins([(x,y,ZF-28),(x,y,z),(e,y,z)],r,1,seams=0,k=k,rev=k[-1]=='r'); q=e+way*4; P=Part('sp'); P.cyl(y,z,min(e,q+way*4),max(e,q+way*4),r*.98,cop,axis='x',seg=20); P.done(); ball_valve((q,y,z),(1,0,0),r*.95,(0,1,.4)); return q+way*4,y,z
def words(t,at_,size,m_):
    """Flat letters that look at the viewer"""
    c_=bpy.data.curves.new('words','FONT'); c_.body=t; c_.size=size*S; c_.materials.append(m_); o_=bpy.data.objects.new('words',c_); sc.collection.objects.link(o_); o_.location=v(*at_); o_.rotation_euler=(math.pi/2,0,0); return o_
def fanroom(n,closed=False):
    s=.42; dx,dy,dz=27,F[n]+9.5,ZF-84.4; bring('ahuc' if closed else 'ahu',dx,dy,dz,s,keep=lambda k,b: not(k in('cc','cou','st','strap','clip') and b[0]>=520 and b[1]>165),drop=('bw','pad','pad2','rod','lag','clamp','lab','sheet.005','sheet.006','sheet.007','tdc.005','tdc.006','wrapc.001','tapeb.003','tapeb.004','tapeb.005','drop','louv','cb')); P=Part('pad'); P.box(8,F[n],ZF-92,330,F[n]+4,ZF-2,pad,.4); P.done()
    p=lambda x,y,z=170: (dx+s*x,dy+s*y,dz+s*z); zp=ZF-13
    for k,x,y0,r in (('hwr',172,216,R2),('hws',208,71,R2),('chwr',244,218,1.44),('chws',292,95,1.44)):
        X,Y,Z=p(x,y0); e=branch(k,n,-1,r); ins([e,(X,e[1],zp),(X,Y,zp)],r,1,seams=0,k=k,rev=k[-1]=='r'); label(k if k[0]=='c' else {'hws':'hws','hwr':'hwr'}[k],(X,F[n]+(84 if k[-1]=='s' else 113) if 0 else F[n]+96,zp),(0,1,0),r+1,9,(.2,.1,1)) if k[-1]=='s' else None
    # the marks on the two actuators: red for the three-way valve of the hot water, blue for the two-way valve of the chilled water
    for q0,q1,m_ in ((p(161.6,169.6,184.6),p(179.4,174.4,186.2),mat('actr','#b3402c',.4)),(p(232.6,166.6,189.6),p(252.4,171.4,191.2),mat('actb','#2f5f86',.4))): P=Part('act2'); P.box(*q0,*q1,m_,.15); P.done()
    if closed:
        q0,q1=p(476.6,127.2,151.9),p(505.4,137,152.2); P=Part('plt2'); P.box(*q0,*q1,mat('plt2','#1b1e22',.5),0); P.done(); words('AHU-2',p(482,130,152.5),2.5,white)
        q0,q1=p(626,49,146.2),p(650,58,146.5); P=Part('plt2'); P.box(*q0,*q1,white,0); P.done(); words('AHU-2',p(628,51,146.8),2.1,black)
    # the bypass of the hot water coil: from the supply to the third port of the control valve, with a balancing valve
    a,b=p(208,176),p(177,176); tube([a,b],cop,R1*.95,None,'byp'); ball_valve(((a[0]+b[0])/2,a[1],a[2]),(1,0,0),R1*.9,(0,0,1)); 
    # supply duct up and through the wall with a fire and smoke damper; return duct with an open end
    y=F[n]; x0,x1=332,372; za,zb=ZF-73,ZF-36; ductbox(x0,y+48,za,x1,y+112,zb,60); ductbox(x0,y+112,ZF-100,x1,y+138,zb,60); ductbox(x1,y+112,ZF-100,SH1+8,y+138,ZF-60,48); P=Part('fsd'); P.box(SH0-15,y+110.4,ZF-102,SH0-8,y+139.6,ZF-58,galv2,.2); P.box(SH0-14,y+118,ZF-58,SH0-7,y+130,ZF-51,slate,.5,3); P.cyl(SH0-10.5,y+124,ZF-51,ZF-50,2.4,white,axis='z',seg=24); P.done()
    X=dx+s*466; P=Part('ms'); ya,yb,zc,zd=dy+s*202,dy+s*256,dz+s*28,dz+s*112; P.box(X-.2,ya-1.3,zc-1.3,X+1.4,yb+1.3,zd+1.3,galv,.1); P.box(X+1,ya+.6,zc+.6,X+1.7,yb-.6,zd-.6,dark,0); P.done()
    for x in (100,205): P=Part('hg'); [P.cyl(x,z,yb,F[n+1]-10,.3,galvp,axis='y',seg=8) for z in (zc-1.6,zd+1.6)]; P.done()
VDROP=('bwall','win','gls','part','slab','peb','de','d_sky','books','cross','d_screen','leaves','occ','pot','tv','tees','tiles','dex','main','mwrap','mwrap2','tap','lag','d_stat','stat','hb')
def offices(n):
    """Rooms served by VAV boxes: the supply duct runs above the ceiling, one box for each room, hot water for the reheat coils with three-way valves"""
    y=F[n]+CLG; s=1/6.4; ceiling(SH1+8,EL0,y); partition(786,F[n],F[n+1]-10,ZB)
    ductbox(SH1+8,F[n]+114,ZF-104,930,F[n]+138,ZF-64); ductbox(930,F[n]+116,ZF-100,1040,F[n]+134,ZF-68)
    es=branch('hws',n,1,.95); er=branch('hwr',n,1,.95)
    for i,dx in enumerate((562,852)):
        bring('vav',dx,y,ZF-168*s,s,drop=VDROP,keep=lambda k,b:b[4]>0); Y,Z=y+15.3,ZF-26.25+88*s; P=Part('to'); P.cyl(dx-8,Y,ZF-66,ZF-58,6.4,galv,axis='z',seg=32,r2=4.4); P.done(); spiral([(dx-8,Y,ZF-60),(dx-8,Y,Z),(dx+18,Y,Z)],4.1)
        q=lambda a,b_,c: (dx+a*s,y+b_*s,ZF-26.25+c*s)
        for k,(e,xx) in enumerate(((es,512),(er,440))):
            top=q(xx,180,131); 
            if i==1 or 1: tube([(dx+xx*s,e[1],e[2]),(dx+xx*s,e[1],top[2]),q(xx,150,131)],cop,.44,1.2,'rh')
    x2=852+520*s; [ins([e,(x2-(0 if k==0 else 72*s),e[1],e[2])],.95,1,seams=60,k=('hws','hwr')[k],rev=k==1) for k,e in enumerate((es,er))]
def borrowed(model,script,*names):
    """Takes single functions out of the script of a trainer model"""
    t=open(T+'src/'+model+'/'+script,encoding='utf-8').read()
    for n in names: i=t.index('\ndef '+n+'('); j=re.search(r'\n(?=\S)',t[i+1:]); exec(t[i+1:i+1+j.start()],globals())
borrowed('hot','hot.py','inline')
def flashing_at(x,z,r,y):
    P=Part('fls'); turned(P,[(r+6,y+.1),(r+3,y+1),(r+1.2,y+8),(r+.5,y+8.3)],mat('flash','#3b4247',.7),'y',x,z); turned(P,[(r+1.3,y+6.6),(r+1.6,y+6.7),(r+1.6,y+7.6),(r+1.1,y+7.7)],inox,'y',x,z); P.done()
def hang(x,y,z,R,top): clevis((x,y,z),R,top,(1,0,0))
def turned_ring(p): P=Part('esc2'); P.cyl(p[0],p[1],p[2]-.4,p[2]+.4,2.4,steelm,axis='z',seg=32); P.done()
def roof():
    H=ROOF; bring('rtu',62,H,ZF-104,drop=('roof','seam','joist','pad','rback','rwall','ceil','hang','trunk','coll','diff','grille','win','door','stat','f_stat','take'),keep=lambda k,b:b[1]>-39)
    # gas of the rooftop unit: along the roof to the back wall, on rubber blocks
    tube([(336,H+4.4,164),(374,H+4.4,164),(374,H+4.4,ZD+1)],gasy_,.66,1.6); P=Part('blk2'); [P.box(370,H,z-3,378,H+3.5,z+3,blackm,.3) for z in (120,60,0,-60,-120,-180,-232)]; P.done()
    # boiler room: two condensing boilers, two pumps in line that run at one speed
    dx,dz=606,ZF-140; hot_e=bring('hot',dx,H,dz,drop=('left','right','roof1','roof2','flue','intake','iscr','back','floor','peb','fcut','beams','slab','fls','ch','cc','vfd','d_vfdh','fm','dps','lab','sep','f_as1','f_thermo','f_pgauge','gg','gst','tv','sp','cpl','mot','pp','vol','ej','un','brk','elem','fin','zv','ck','esc','stat','table','mc.005','emt','cap','tube.010','tube.011','tube.012','tube.013','lag.004','lag.005','lag.006','lag.007','lag.008','lag.009','d_city','d_frame','vent','bbx','rug','pic','plant','win','leaves','planks','pt','bw','cb','oat','gasm'),keep=lambda k,b:b[4]<=125 and (b[0]>=255 or k in('tank','bas','d_plc','safe','d_estop','co','d_co','rpz','tube','bv')) and not (k in('act','bf','fl','bv','elb','band','foot','chn','clm') and b[0]<255 and b[1]<200 and not(b[0]>225)) and not(k in('elb','band') and b[1]>82))
    for o in sc.objects:                                   # the pipes of the boilers get the colors of the headers
        k=o.get('src',''); c={'lag':'hws','lag.002':'hws','lag.001':'hwr','lag.003':'hwr','elb.008':'hwr'}.get(k)
        if c and o.parent is hot_e: [setattr(s,'material',JK[c]) for s in o.material_slots]
    ys,yb,z1,z0=H+107,H+91,FZ_+dz,BZ_+dz; s1,s2,r1,r2=[q+dx for q in (289,391,329,431)]; R=R3+1.5; zs=ZF-30
    ins([(s2+9,ys,z1),(816,ys,z1),(816,H+80,z1),(786,H+80,z1)],R3,k='hws'); [tee((x,ys,z1),(1,0,0),R,'hws') for x in (s1,s2)]
    P=Part('sep'); x,y=778,H+80; turned(P,[(.1,y-14),(3.4,y-13.4),(5.2,y-11),(5.4,y-8),(5.4,y+8),(5.2,y+11),(3.4,y+13.4),(.1,y+14)],lgrayp,'y',x,z1); P.cyl(y,z1,x-8,x+8,R3,lgrayp,axis='x',seg=36); P.cyl(x,z1,y+13.4,y+16,.7,brs,axis='y',seg=14); P.cyl(x,z1,y+16,y+20,1.5,brs,axis='y',seg=24); P.done(); [flange((x+q*8.4,y,z1),(1,0,0),R3) for q in (-1,1)]
    tube([(dx+228,H+53,26+dz),(dx+228,H+60,26+dz),(778,H+60,26+dz),(778,H+60,z1),(778,H+66,z1)],cop,.5,2)
    ins([(769,H+80,z1),(656,H+80,z1),(656,H+31,z1),(631,H+31,z1)],R3,k='hws'); ins([(744,H+80,z1),(744,H+31,z1),(719,H+31,z1)],R3,k='hws'); tee((744,H+80,z1),(1,0,0),R,'hws')
    for px,xl in ((702,662+4),(614,578)):                  # valve, strainer, joint, pump, joint, check valve, valve
        p=H+31; inline(px,p,z1); [flexj((px+q*14,p,z1),(1,0,0),R3,5.4) for q in (-1,1)]; check((px-20.6,p,z1),(1,0,0),R3); [strutframe_at(px+q,p,z1,R3,H) for q in (-24.5,17.5)]
    ins([(676,H+31,z1),(672,H+31,z1),(672,H+97,z1),(672,H+97,zs)],R3,seams=0,k='hws'); ins([(588,H+31,z1),(572,H+31,z1),(572,H+97,z1),(572,H+97,zs-3)],R3,seams=0,k='hws')
    [butterfly((x,H+58,z1),(0,1,0),R3,(0,0,1)) or [flange((x,H+58+q*2.2,z1),(0,1,0),R3) for q in (-1,1)] for x in (572,672,656,744)]
    ins([(672,H+97,zs),(477.5,H+97,zs),(477.5,H-30,zs)],R4,k='hws'); ins([(r2,yb-6,z0),(r2,yb,z0),(536,yb,z0),(536,H+70,z0),(490.5,H+70,z0),(490.5,H+70,zs),(490.5,H-30,zs)],R3,k='hwr',rev=True); [tee((x,yb,z0),(1,0,0),R,'hwr') for x in (r1,)]
    for x in (540,625,700,860,930): hang(x,yb,z0,R,PH-12)
    for x in (520,610): hang(x,H+97,zs,R4+1.5,PH-12)
    for x in (830,900): hang(x,ys,z1,R,PH-12)
    tube([(dx+311.6,H+114,101+dz),(1036,H+114,101+dz),(1036,H+114,ZB)],gasy_,1.05,2); turned_ring((1036,H+114,ZB+.4)); [clevis((x,H+114,101+dz),1.2,PH-12,(1,0,0)) for x in (960,)]; P=Part('ms')              # motor starters of the two pumps: constant speed
    for x in (588,622): P.box(x,H+50,0+ZB,x+13,H+72,ZB+6,lgray,.5,3); P.box(x+4,H+60,ZB+6,x+9,H+66,ZB+7.2,black,.3); P.cyl(x+4,H+55,ZB+6,ZB+6.8,.8,mat('lgn','#41b65c',.4,emit=1),axis='z',seg=16); P.cyl(x+9,H+55,ZB+6,ZB+6.8,.8,mat('lrd','#7d2420',.4),axis='z',seg=16)
    P.done(); emt([(594.5,H+72,ZB+3),(594.5,PH-12,ZB+3)],.8,None,(),50); emt([(628.5,H+72,ZB+3),(628.5,PH-12,ZB+3)],.8,None,(),50)
    for x in (285+dx,387+dx):                              # flues and combustion air through the roof
        zf=56+dz; P=Part('flue'); turned(P,[(3.1,H+30),(3.1,PH+128),(3.3,PH+128.2),(3.3,PH+129)],ss_,'y',x,zf,48); [turned(P,[(3.1,y-1),(3.42,y-.8),(3.42,y+.8),(3.1,y+1)],ss_,'y',x,zf,48) for y in (H+52,H+86,PH+36,PH+72,PH+104)]; disc(P,3,PH+128.6,PH+128.8,dark,'y',x,zf); P.done(); flashing_at(x,zf,3.1,PH); tube([(x+16,H+30,zf),(x+16,PH+30,zf),(x+25,PH+30,zf),(x+25,PH+22,zf)],pvc,3.1,5.4,'intake',8); flashing_at(x+16,zf,3.1,PH)
    # cooling tower on steel above the plant room, pipes from the shaft
    TY=PH+26; tdx=488; bring('plant',tdx,TY-184,0,drop=('fls','fl.034'),keep=lambda k,b:b[1]>=184 and b[3]<=286 and b[0]>=40)
    P=Part('dn'); [P.box(x,PH,z-3,x+7,PH+18,z+3,plate,.2) for x in (536,640,744) for z in (40,146)]; [beam(P,(530,PH+22,z),(764,PH+22,z),9,6,mat('steelb','#565c61',.6,.15),.7) for z in (40,146)]; P.done()
    yb_=TY+28; yt=TY+152; cw([(tdx+44,yb_,72),(412.5,yb_,72),(412.5,yb_,zs),(412.5,PH-40,zs)]); cw(k='cwr',pts=[(428.5,PH-40,zs),(428.5,PH+24,zs),(428.5,PH+24,40),(500,PH+24,40),(500,yt,40),(500,yt,72),(tdx+60,yt,72)]); flange((tdx+44,yb_,72),(1,0,0),R10); flange((tdx+47,yt,72),(1,0,0),R10)
    for x in (412.5,428.5): flashing_at(x,zs,R10,PH)
    for p in ((512,yb_,72),(525,yt,72)): butterfly(p,(1,0,0),R10,(0,0,1),True); [flange((p[0]+s*3.2,p[1],p[2]),(1,0,0),R10) for s in (-1,1)]
    strutframe_at(470,yb_,72,R10,PH); strutframe_at(462,PH+24,40,R10,PH) if 0 else None
def strutframe_at(x,y,z,R,y0):
    """Frame of strut that stands on y0"""
    s=STRUT; top=y-R-.05; w=7.4; channel((x,top-s/2,z-w-2.4),(x,top-s/2,z+w+2.4),(1,0,0))
    for q in (z-w,z+w): channel((x,y0+.5,q),(x,top-s,q),(0,0,1)); P=Part('foot'); P.box(x-3,y0,q-3,x+3,y0+.5,q+3,galvp,.1); P.done()
    P=Part('clm'); turned(P,[(R+.05,x-.75),(R+.42,x-.75),(R+.42,x+.75),(R+.05,x+.75)],galvp,'x',y,z,40); P.done()
FZ_,BZ_=88,40; ss_=mat('ss','#c4c9cc',.22,1); gasy_=mat('gasy','#e8b71c',.42)
exec(open(T+'rooms.py',encoding='utf-8').read())
for k,f in (('shell',shell_),('base',basement),('bpipe',basepipes),('shaft',shaft),('ahu',lambda:(fanroom(2),fanroom(3,True))),('off',lambda:(offices(2),offices(3))),('fc',lambda:(fan_floor(6),fan_floor(7))),('top',roof_floor),('roof',roof),('one',lambda:(lobby(),shop(),netroom(),outside_unit())),('rooms',lambda:(vavrooms(2),vavrooms(3),fcrooms(),cafeteria())),('elev',elevator),('safe',safety),('cwt',lambda: weight(F[6]+.5)),('car',lambda: car(float(args.get('cary',F[6]+.5))))):
    if on(k): f()
if on('shell'): [lights(RX0+8,780,F[n]+CLG,110,3) or lights(796,EL0-10,F[n]+CLG,110,3) for n in (2,3)]
# ------------------------------------------------ light: day or night, with people or without
def sunlight(e,c,at=(-420,620,760),soft=.18): s=bpy.data.lights.new('sun','SUN'); s.energy=e; s.angle=soft; s.color=lin(c)[:3]; o=bpy.data.objects.new('sun',s); sc.collection.objects.link(o); o.rotation_euler=(v(0,0,0)-v(*at)).to_track_quat('-Z','Y').to_euler(); return o
sunlight(*((2.2,'#fff4e4') if not NIGHT else (.75,'#9db8ea',(-520,760,560),.3)))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#dfe8f0' if not NIGHT else '#7f9ad0'); bg.inputs[1].default_value=(.8 if OCC else .66) if not NIGHT else .22 if OCC else .15
LK=float(args.get('room',{(0,1):.55,(0,0):.13,(1,1):.62,(1,0):.03}[(int(NIGHT),int(OCC))])); PK=max(LK,.3 if not NIGHT else .2); WC='#fffaf0' if OCC else '#dfe8fb'
for n in (0,)+FL:
    y0=lvl(n); y1=-14 if n==0 else (ROOF-14 if n==8 else FC(n)+CLG-4); plant_=n in(0,)
    for a,b in (((0,SH0),(SH1,EL0)) if n else ((0,W),)):
        k=PK if n==0 or (n in(2,3) and a==0) else LK; y1_=F[n+1]-14 if n in(2,3) and a==0 else y1
        area(((a+b)/2,y1_,100),((a+b)/2,y0,100),b-a-20,(b-a)*9*k*(2.2 if n==0 else 1),WC if k==LK else '#fffaf0',110)
        if n not in(0,8): yy=FC(n)+CLG+20; area(((a+b)/2,yy,ZF+58),((a+b)/2,yy,90),b-a-16,(b-a)*(3.4 if not NIGHT else 1.5 if OCC else .9),'#ffffff',22)         # above the ceilings
        if not OCC and n and not(n in(2,3) and a==0): x_=b-(b-a)/8; area((x_,y1_,100),(x_,y0,100),30,260 if NIGHT else 200,'#ffe2b0',20)                                    # emergency light
area(((SH1+EL0)/2,PH-16,110),((SH1+EL0)/2,ROOF,110),520,5600*PK,'#fffaf0',110)
for n in (1,6,7): y=FC(n)+CLG+22; q=area((ERVX+30,y+4,ZF+46),(ERVX+44,y,130),86,float(args.get('vl',1))*(620 if not NIGHT else 300 if OCC else 190),'#ffffff',30); q.visible_glossy=False       # the open ventilators
for y0,y1,x0,x1,e in ((B,-14,0,W,.9),(F[2],F[4]-6,0,SH0,1.3),(ROOF,PH-12,SH1,EL0,1),(F[1]-10,PH-12,SH0,SH1,1.1),(F[1],PH-12,EL0+8,W,.35)):      # soft light from the front, so that the machines can be seen
    if NIGHT or not OCC: area(((x0+x1)/2,(y0+y1)/2,ZF+300),((x0+x1)/2,(y0+y1)/2,60),x1-x0,(x1-x0)*(y1-y0)*.05*e*(1 if OCC else .42 if NIGHT else .3),'#eef3ff',y1-y0)
if NIGHT: [area((x,y,ZF+140),(x,y-120,60),120,p,'#ffe9c8',40) for x,y,p in ((180,ROOF+190,5200),(650,PH+300,7000))]
if on('car'): cy_=float(args.get('cary',F[6]+.5)); area((1126,cy_+88,110),(1126,cy_,110),60,420 if OCC else 300,'#fff1d8',60)
a_,e_=math.radians(YAW),math.radians(-PITCH); FWD=Vector((math.sin(a_)*math.cos(e_),math.cos(a_)*math.cos(e_),-math.sin(e_))); RTV=Vector((math.cos(a_),-math.sin(a_),0)); UPV=RTV.cross(FWD)
def plane(x,y,z=ZF):
    """Place in the picture plane, in inches"""
    p=v(x,y,z)/S; return p.dot(RTV),p.dot(UPV)
cr=[float(q) for q in args['crop'].split(',')] if 'crop' in args else None
q=[plane(x,y,z) for x in (-104,W+104) for y in (B-40,PH+230) for z in (ZD if 1 else 0,ZF)]; X0,X1,Y0,Y1=min(p[0] for p in q)-14,max(p[0] for p in q)+14,min(plane(x,B-40,ZF)[1] for x in (-104,W+104))-14,plane(700,PH+235,60)[1]+8
if cr: X0,Y0,X1,Y1=cr
exec(open(T+'marks.py',encoding='utf-8').read())
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co; cam.type='ORTHO'; cam.ortho_scale=max(X1-X0,Y1-Y0)*S; cam.clip_end=5000; cam.clip_start=1
c=RTV*((X0+X1)/2*S)+UPV*((Y0+Y1)/2*S)-FWD*2000; co.location=c; co.rotation_euler=FWD.to_track_quat('-Z','Y').to_euler()
r=sc.render; r.engine='CYCLES'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.03; sc.cycles.max_bounces=5; sc.cycles.transparent_max_bounces=12; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False; r.film_transparent=True
K=PX/(X1-X0); r.resolution_x=PX; r.resolution_y=round((Y1-Y0)*K); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
if args.get('mask'): masks()
print('PLANE',[round(q,1) for q in (X0,Y0,X1,Y1)],r.resolution_x,r.resolution_y,flush=True)
for q in json.load(open(args['tiles'])) if 'tiles' in args else [None]:        # tiles=list.json: several parts of the picture in one run, [name, x0, y0, x1, y1, pixels for one inch]
    if q:
        x0,y0,x1,y1=q[1:5]; cam.ortho_scale=max(x1-x0,y1-y0)*S; co.location=RTV*((x0+x1)/2*S)+UPV*((y0+y1)/2*S)-FWD*2000; r.resolution_x=round((x1-x0)*q[5]); r.resolution_y=round((y1-y0)*q[5])
    r.filepath=os.path.abspath(OUT.replace('*',q[0]) if q else OUT); bpy.context.view_layer.update(); bpy.ops.render.render(write_still=True); print('DONE',r.filepath.split('/')[-1],flush=True)
os._exit(0)
