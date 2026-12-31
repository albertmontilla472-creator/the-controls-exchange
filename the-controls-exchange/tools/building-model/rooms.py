# Furniture and rooms of the tall building
fab=mat('fab','#50627a',.95,bump=.3,bscale=200); fabg=mat('fabg','#6f8f7c',.95,bump=.3,bscale=200); fabo=mat('fabo','#c8763c',.95,bump=.3,bscale=200); fabc=mat('fabc','#c9c5bb',.95,bump=.3,bscale=200); plas=mat('plas','#e9ebeb',.45); dgray=mat('dgray','#3b4147',.5); leaf=mat('leafy','#4d7a45',.7); leaf2=mat('leafz','#6a9a55',.7); potm=mat('potm','#e5e3dd',.6); steelm=mat('steelm','#c2c8cb',.28,.9)
SCR=float(args.get('screen',1.1)); scrb=mat('scrb','#3b7fae',.3,emit=SCR); scrw=mat('scrw','#e6eef2',.3,emit=SCR*.8); scrg=mat('scrg','#55b489',.3,emit=SCR); scro=mat('scro','#e09a3a',.3,emit=SCR); sky_=mat('skyw',args.get('skyc','#bfe0f4'),.4,emit=float(args.get('skye',1.3)))
def rotd(P,x,y,z,a=0): return P.done(x,y,z,rot=(0,0,rad(a)))
KEEP={}
def kept(k,f):
    """One mesh for a thing that stands in many places"""
    if k not in KEEP: P=Part(k); f(P); KEEP[k]=P
    return KEEP[k]
def desk(x,y,z,a=0,screens=2,w=60):
    """Desk with screens; the person sits at +z and looks to -z"""
    def f(P):
        P.box(-w/2,28,-15,w/2,29.4,15,wood,.3); [P.box(s*(w/2-3)-1.2,0,-13,s*(w/2-3)+1.2,28,13,plas,.3) for s in (-1,1)]; P.box(-w/2+4,10,-13.4,w/2-4,27,-12.6,plas,.1); P.box(-9,29.4,3,8,30.1,9,dgray,.2); P.box(11,29.4,4,14,30.4,8,dgray,.4)
        for i in range(screens): c=(i-(screens-1)/2)*23; P.box(c-10.6,34,-8.6,c+10.6,47,-7.4,dgray,.3); P.box(c-10,34.6,-7.5,c+10,46.4,-7.2,(scrw,scrb)[i%2],.02); P.box(c-1,29.4,-9.6,c+1,36,-8.6,dgray,.1); P.box(c-5,29.4,-11,c+5,29.9,-4.4,dgray,.2); [P.box(c-8.6+j*4.4,36+(j%2)*1.2,-7.25,c-5+j*4.4,40+(j*3%4),-7.1,(scrb,scrg,scro,scrb)[j%4] if i%2==0 else scrw,.02) for j in range(4)]
    return rotd(kept(f'desk{screens}{w}',f),x,y,z,a)
def chair(x,y,z,a=0,m=None):
    m=m or fab
    def f(P):
        [rbox(P,5.4*math.cos(rad(q)),1.6,5.4*math.sin(rad(q)),11,1,1.8,dgray,-q,'y',.2) for q in range(18,378,72)]; P.cyl(0,0,1.6,15.6,1.1,dgray,axis='y',seg=16); P.box(-9.6,15.6,-9,9.6,19,9.4,m,1.6,3); P.box(-8.8,22,-11,8.8,40,-8.6,m,1.2,3); P.box(-1.4,16,-11.6,1.4,26,-10.4,dgray,.3); [P.box(s*11-1,17,-6,s*11+1,26,-4.6,dgray,.2) or P.box(s*11-1.2,25.6,-6.6,s*11+1.2,26.8,4.6,dgray,.3) for s in (-1,1)]
    return rotd(kept('chair'+m.name,f),x,y,z,a)
def seat(x,y,z,a=0,m=None):
    """Plain chair with four legs"""
    m=m or fabo
    def f(P): [P.cyl(s*7,q,0,17,.6,dgray,axis='y',seg=10) for s in (-1,1) for q in (-7,7)]; P.box(-8.4,17,-8.4,8.4,18.6,8.4,m,.7,3); P.box(-8,21,-9.6,8,33,-8.2,m,.7,3); [P.box(s*7-.5,17,-9.4,s*7+.5,24,-8.6,dgray,.1) for s in (-1,1)]
    return rotd(kept('seat'+m.name,f),x,y,z,a)
def table(x,y,z,w=60,d=30,h=29,m=None,rnd=False):
    m=m or wood
    def f(P):
        if rnd: P.cyl(0,0,h-1.4,h,w/2,m,axis='y',seg=48); P.cyl(0,0,1,h-1.4,1.6,dgray,axis='y',seg=18); P.cyl(0,0,0,1,10,dgray,axis='y',seg=36)
        else: P.box(-w/2,h-1.4,-d/2,w/2,h,d/2,m,.4); [P.box(s*(w/2-4)-1,0,q*(d/2-4)-1,s*(w/2-4)+1,h-1.4,q*(d/2-4)+1,dgray,.2) for s in (-1,1) for q in (-1,1)]
    return rotd(kept(f'table{w}{d}{h}{m.name}{rnd}',f),x,y,z)
def sofa(x,y,z,a=0,w=62,m=None):
    m=m or fab
    def f(P): P.box(-w/2,4,-14,w/2,15,14,m,1.6,3); n=round(w/24); [P.box(-w/2+4+i*(w-8)/n+.3,14.6,-9,-w/2+4+(i+1)*(w-8)/n-.3,18.4,13.6,m,1.4,3) for i in range(n)]; P.box(-w/2,12,-16,w/2,31,-9,m,1.8,3); [P.box(s*(w/2-2.4)-2.6,4,-15,s*(w/2-2.4)+2.6,23,14.4,m,1.4,3) for s in (-1,1)]; [P.cyl(s*(w/2-4),q,0,4,.9,dgray,axis='y',seg=10) for s in (-1,1) for q in (-10,10)]
    return rotd(kept(f'sofa{w}{m.name}',f),x,y,z,a)
def plant(x,y,z,h=50,k=0):
    P=Part('plant'); turned(P,[(.1,0),(6,0),(7.6,13),(8,14),(7,14),(6.6,12.6),(.1,12.6)],potm,'y',0,0,36); q=random.Random(int(x)*7+int(y))
    for i in range(34):
        a=q.uniform(0,360); L=q.uniform(.45,1)*(h-14); t=q.uniform(12,46); c=(L*.5*math.sin(rad(t))*math.cos(rad(a)),13+L*.5*math.cos(rad(t))+L*.16,L*.5*math.sin(rad(t))*math.sin(rad(a))); M=Matrix.Translation(v(*c))@Matrix.Rotation(-rad(a),4,'Z')@Matrix.Rotation(rad(t),4,'Y')@Matrix.Diagonal((.22*S,2.1*S,L*.52*S,1)); old=set(P.bm.faces); r=bmesh.ops.create_uvsphere(P.bm,u_segments=8,v_segments=8,radius=1); bmesh.ops.transform(P.bm,matrix=M,verts=r['verts']); P._finish([f_ for f_ in P.bm.faces if f_ not in old],(leaf,leaf2)[i%2],True)
    P.done(x,y,z)
def door(x,y,m=None,w=36,h=84,glass=False,z=ZB):
    """Door in the back wall"""
    P=Part('door'); m=m or walnut; P.box(x-2,y,z-.4,x+w+2,y+h+2,z+1.1,steelm if glass else dgray,.2); P.box(x,y+.4,z+1,x+w,y+h,z+1.8,m,.15); P.box(x+w-5.4,y+38,z+1.8,x+w-1.8,y+39,z+3.6,steelm,.3)
    if glass: P.box(x+5,y+12,z+1.7,x+w-7,y+h-6,z+2,glassd,.05)
    else: P.box(x+w-12,y+44,z+1.7,x+w-7,y+h-8,z+2,mat('dkgl','#6f8794',.15),.05)
    P.done()
def window_(x,y,w,h,z=ZB):
    P=Part('winb'); P.box(x-1.6,y-1.6,z-.4,x+w+1.6,y+h+1.6,z+1.4,whitep,.2); P.box(x,y,z+1,x+w,y+h,z+1.6,sky_,0); [P.box(x+w*i/2-.7,y,z+1.4,x+w*i/2+.7,y+h,z+2.4,whitep,.1) for i in range(0,3)]; P.box(x-2.6,y-2.8,z,x+w+2.6,y-1.4,z+5,whitep,.3); i=0
    while i*1.7<h*.34: P.box(x+.4,y+h-1.4-i*1.7,z+2.4,x+w-.4,y+h-.9-i*1.7,z+4,plas,.05); i+=1
    P.done()
def picture(x,y,w,h,c,z=ZB):
    P=Part('picf'); P.box(x,y,z,x+w,y+h,z+1.2,dgray,.2); P.box(x+1,y+1,z+1.1,x+w-1,y+h-1,z+1.5,whitep,0); q=random.Random(int(x+y)); [P.box(x+3+q.uniform(0,w-14),y+3+q.uniform(0,h-14),z+1.4+i*.06,x+9+q.uniform(0,w-14),y+8+q.uniform(0,h-12),z+1.6+i*.08,mat('pc'+k,k,.8),.02) if False else P.cyl(x+w*(.28+.22*i),y+h*(.36+.14*(i%2)),z+1.4+i*.1,z+1.5+i*.12,min(w,h)*(.3-.05*i),mat('pc'+k,k,.8),axis='z',seg=40) for i,k in enumerate(c)]; P.done()
def tvscreen(x,y,w=56,h=32,z=ZB,kind=0):
    """Screen on the wall with a building graphic: an air handler in bars and boxes"""
    P=Part('tvs'); P.box(x,y,z+1,x+w,y+h,z+3,blackm,.4); P.box(x+.9,y+.9,z+2.9,x+w-.9,y+h-.9,z+3.2,mat('scrd','#16364a',.3,emit=SCR*.8),0); f=lambda a,b,c,d,m: P.box(x+w*a,y+h*b,z+3.15,x+w*c,y+h*d,z+3.35,m,0)
    if kind==0: f(.08,.4,.92,.62,mat('scrl','#4c6f84',.3,emit=SCR*.8)); [f(a,.36,a+.05,.66,m) for a,m in ((.2,scrg),(.38,mat('scrr','#d8503c',.3,emit=SCR)),(.5,scrb),(.68,scrw))]; [f(.1+i*.21,.14,.24+i*.21,.26,(scrw,scrg)[i%2]) for i in range(4)]; f(.08,.8,.5,.88,scrw)
    else: [f(.1+i*.1,.16,.16+i*.1,.24+.09*((i*5)%6),(scrg,scrb)[i%2]) for i in range(8)]; f(.08,.84,.46,.9,scrw)
    P.done()
def whiteboard(x,y,w=70,h=40,z=ZB):
    P=Part('wbd'); P.box(x,y,z,x+w,y+h,z+1.4,steelm,.2); P.box(x+1,y+1,z+1.3,x+w-1,y+h-1,z+1.7,whitep,0); c=[mat('mkb','#2d5fa3',.7),mat('mkr','#c23b2c',.7),mat('mkg','#3b8b55',.7)]; [P.box(x+8,y+h-8-i*4,z+1.6,x+8+w*(.5,.36,.44)[i%3],y+h-7.4-i*4,z+1.9,c[i%3],0) for i in range(5)]; P.box(x+w*.66,y+10,z+1.6,x+w*.9,y+10.6,z+1.9,c[0],0); P.box(x+w*.66,y+24,z+1.6,x+w*.9,y+24.6,z+1.9,c[0],0); P.box(x+w*.66,y+10,z+1.6,x+w*.665+.4,y+24.6,z+1.9,c[0],0); P.box(x+w*.9-.4,y+10,z+1.6,x+w*.9,y+24.6,z+1.9,c[0],0); P.box(x+6,y-1.6,z,x+w-6,y,z+3,steelm,.2); P.done()
def thermostat(x,y,z=ZB): P=Part('tst'); P.box(x,y,z,x+3.6,y+4.6,z+1.1,plas,.4,3); P.box(x+.6,y+2.1,z+1,x+3,y+4,z+1.25,scrb,.05); P.done()
def exitsign(x,y,z=ZB): P=Part('exs'); P.box(x,y,z,x+13,y+8,z+2,plas,.3); P.box(x+1,y+1,z+1.9,x+12,y+7,z+2.2,mat('exr','#d8372a',.4,emit=2.2),0); [P.box(x+2+i*2.6,y+2.2,z+2.1,x+3.6+i*2.6,y+5.8,z+2.35,mat('exw','#ffe9e4',.4,emit=2),0) for i in range(4)]; P.done()
def cabinet(x,y,z,w=36,h=42,d=16,m=None,drawers=3): P=Part('cab'); P.box(x,y,z,x+w,y+h,z+d,m or plas,.3); [P.box(x+.8,y+1+i*(h-1.4)/drawers,z+d-.1,x+w-.8,y+(i+1)*(h-1.4)/drawers,z+d+.7,m or plas,.2) or P.box(x+w/2-3,y+(i+.62)*(h-1.4)/drawers,z+d+.6,x+w/2+3,y+(i+.62)*(h-1.4)/drawers+.8,z+d+1.5,steelm,.2) for i in range(drawers)]; P.done()
def books(x,y,z,w=36,n=4):
    P=Part('bsh'); h=n*13+2; P.box(x,y,z,x+w,y+h,z+1,wood,.1); [P.box(x+a,y,z,x+a+1,y+h,z+11,wood,.1) for a in (0,w-1)]; q=random.Random(int(x))
    for i in range(n+1): P.box(x,y+i*13,z,x+w,y+i*13+1,z+11,wood,.1)
    for i in range(n):
        a=x+2
        while a<x+w-5: b=q.uniform(1.2,2.6); P.box(a,y+i*13+1,z+1,a+b,y+i*13+1+q.uniform(7.6,11),z+q.uniform(8,10),mat('bk%d'%(q.randrange(6)),['#8c3b32','#2f5d7c','#c9b07a','#47705a','#e5e2d8','#4a4a56'][int(b*7)%6],.8),.1); a+=b+.15
    P.done()
def pendant(x,y,z,top): P=Part('pdl'); turned(P,[(1.2,y+7),(1.6,y+6.4),(7.6,y+.6),(8,y),(7.3,y),(1.4,y+5.6)],mat('pnd','#3f4a52',.45),'y',x,z,40); P.cyl(x,z,y+1,y+3.2,3,lampm,axis='y',seg=24); P.cyl(x,z,y+7,top,.25,blackm,axis='y',seg=8); P.done()
# ------------------------------------------------ floor by floor
LX1,RX0=SH0-8,SH1+8
def lobby():
    y=F[1]; top=FC(1)+CLG; ceiling(0,LX1,top); ceiling(RX0,EL0,top); partition(786,y,top,ZB); mains(1,(70,776))
    big(1,182); package(1,243,296,ZF-12); big(1,582); package(1,643,696,ZF-12); lights(14,380,top,110,3); erv(1,776); drain(1,120,SH0-10); drain(1,700,SH1+12)
    P=Part('rec'); P.box(150,y,84,262,y+42,96,walnut,.4); P.box(146,y+42,80,266,y+44,100,stonef,.3); P.box(150,y+4,96,262,y+6,96.8,mat('ledl','#fff2d0',.4,emit=2),.1); P.box(150,y,60,158,y+30,84,walnut,.3); P.box(150,y+28,60,262,y+29.4,84,wood,.2); P.done()
    P=Part('sgn'); P.box(150,y+66,ZB,262,y+96,ZB+1,mat('sgb','#2f3a42',.5),.2); [P.box(158+48*(i//4),y+88-(i%4)*5.6,ZB+.9,158+48*(i//4)+(34,26,30,22,28,36,20,32)[i],y+90.4-(i%4)*5.6,ZB+1.3,(mat('sgr','#d8503c',.5),whitep)[i%4>0],0) for i in range(8)]; P.done(); tvscreen(284,y+52,60,34,kind=1); door(344,y,glass=True); exitsign(355,y+92); thermostat(330,y+54)
    P=Part('scr2'); P.box(196,y+31,70,216,y+43,71.2,dgray,.3); P.done(); person(208,y,62,0,'stand',12); person(120,y,122,150,'talk',5); person(300,y,120,-90,'walk',22); person(92,y,146,60,'stand',31)
    sofa(46,y,60,0,62,fab); table(46,y,104,34,20,15,walnut); plant(98,y,56,58); plant(16,y,158,46); sofa(330,y,140,-90,46,fabg) if 0 else None; picture(20,y+56,46,34,('#c8763c','#3f6f9f','#5e8f73'))
    # entrance: canopy and doors on the glass side, steps on the sidewalk
    P=Part('can'); P.box(-92,y+112,30,-13,y+118,166,frame,.4); P.box(-90,y+111.4,34,-14,y+112.2,162,lampm if args.get('lamp','5')!='0' else whitep,.1); [P.box(-88,y-1,q,-85,y+112,q+3,frame,.2) for q in (36,157)]; [P.box(-15,y,q,-3,y+92,q+2,steelm,.1) for q in (60,97,134)]; P.box(-15,y+90,60,-3,y+93,136,steelm,.1); [P.box(-15.6,y+34,q,-14.8,y+58,q+1.2,steelm,.3) for q in (93,102)]; P.done(); person(-58,-1,112,90,'walk',40); person(-76,-1,140,-90,'walk',17)
def shop():
    """Controls shop: the test panel with its bus and the training board on benches"""
    y=F[1]; h=y+35
    for x,w in ((536,96),(662,92)): P=Part('bch'); P.box(x,h-1.6,ZB,x+w,h,ZB+30,wood,.3); [P.box(x+a,y,ZB+b,x+a+2,h-1.6,ZB+b+2,dgray,.2) for a in (2,w-4) for b in (2,26)]; P.box(x+3,y+8,ZB+3,x+w-3,y+9.2,ZB+27,wood,.2); P.done()
    k=1.62; bring('bus',544,h,ZB+6,k,drop=('wall','bench')); bring('io',672,h,ZB+7,k*1.12,drop=('wall','bench'))
    P=Part('bins'); [P.box(546+i*15,y+9.2,ZB+6,559+i*15,y+17,ZB+22,(mat('bnb','#2f6db0',.6),mat('bnr','#c64434',.6),mat('bny','#e0b13c',.6))[i%3],.6,3) for i in range(5)]; [P.box(672+i*18,y+9.2,ZB+5,686+i*18,y+19,ZB+24,blackm,.6,3) for i in range(4)]; P.done()
    for x in (596,716): P=Part('stl'); P.cyl(x,ZB+46,22,23.6,7,fab,axis='y',seg=32) if 0 else P.cyl(x,ZB+46,y+22,y+24,7,fab,axis='y',seg=32); P.cyl(x,ZB+46,y+1,y+22,1.1,steelm,axis='y',seg=14); P.cyl(x,ZB+46,y,y+1,8.6,dgray,axis='y',seg=32); P.done()
    door(746,y); thermostat(738,y+56); person(642,y,ZB+44,222,'tablet',14); person(756,y,ZB+42,232,'point',25,sleeve='short')
    P=Part('crt'); P.box(762,y+4,108,782,y+6,140,mat('crr','#c23b2c',.4),.3); P.box(762,y+30,108,782,y+32,140,mat('crr','#c23b2c',.4),.3); [P.box(a,y+3,b,a+1.6,y+31,b+1.6,dgray,.1) for a in (762,780.4) for b in (108,138.4)]; [P.cyl(b+1,y+1.6,a,a+1.4,1.6,blackm,axis='x',seg=16) if 0 else P.cyl(y+1.6,b+1,a,a+1.4,1.6,blackm,axis='x',seg=16) for a in (762,780) for b in (108,138)]; P.box(764,y+32,112,776,y+37,122,mat('bny','#e0b13c',.6),.4); P.done()
    lights(RX0+10,776,FC(1)+CLG,110,3)
def rack(x,y,z,h=84,seed=1):
    """Open rack with switches, patch panels and servers"""
    P=Part('rck'); q=random.Random(seed); [P.box(x+a,y,z+b,x+a+1.8,y+h,z+b+1.8,blackm,.1) for a in (0,22.2) for b in (0,28)]; P.box(x,y,z,x+24,y+3,z+30,blackm,.2); P.box(x,y+h-2,z,x+24,y+h,z+30,blackm,.2); u=y+5; g=mat('ldg','#48d06a',.4,emit=2.2); b_=mat('ldb','#4aa8ff',.4,emit=2.2); o_=mat('ldo','#ffb13c',.4,emit=2.2)
    while u<y+h-6:
        t=q.choice('sspvb'); hh={'s':1.75,'p':1.75,'v':3.5,'b':1.75}[t]
        if t!='b':
            P.box(x+2,u,z+(8 if t=='v' else 16),x+22,u+hh-.12,z+29.4,{'s':dgray,'p':blackm,'v':mat('srv_','#565e66',.45,.4)}[t],.1)
            if t=='s': [P.box(x+3.4+i*.72,u+.4,z+29.3,x+3.9+i*.72,u+.9,z+29.6,(g,g,o_)[q.randrange(3)],0) for i in range(24)]
            if t=='p': [wire([(x+4+i*1.45,u+.9,z+29.6),(x+4.2+i*1.3,u-.6-q.uniform(0,1.4),z+31.6),(x+23.2,u-1+q.uniform(-1,1),z+31),(x+23.4,u+q.uniform(2,9),z+30)],(cblue_,cyel_)[q.randrange(5)==0],.16,None,'rk') for i in range(12)]
            if t=='v': [P.box(x+3+i*3.1,u+.4,z+29.3,x+5.6+i*3.1,u+hh-.6,z+29.7,blackm,.05) for i in range(5)]; P.box(x+19.4,u+1,z+29.3,x+20,u+1.6,z+29.8,b_,0); P.box(x+19.4,u+2,z+29.3,x+20,u+2.6,z+29.8,g,0)
        u+=hh
    P.done()
cblue_,cyel_=mat('cbl','#2f74c0',.5),mat('cyl_','#e6b83a',.5)
def netroom():
    """Network room with its own cooling unit that never stops"""
    y=F[1]; top=FC(1)+CLG; lights(800,EL0-6,top,110,2); z=ZB+6; [rack(808+i*26,y,z,84,i+4) for i in range(3)]; P=Part('try'); P.box(800,y+100,ZB+14,1062,y+101,ZB+26,steelm,.1); [P.box(800+i*9,y+101,ZB+14,801+i*9,y+103,ZB+26,steelm,.05) for i in range(30)]; [P.cyl(y+102+i%3*.7,ZB+16+i*1.2,802,1050,.4,(cblue_,cyel_,cblue_)[i%3],axis='x',seg=8) for i in range(7)]; P.done()
    P=Part('spl'); a=918; P.box(a,y+92-6,ZB,a+44,y+100-3,ZB+9,plas,.9,3); P.box(a+2,y+86.6,ZB+7.6,a+42,y+88.6,ZB+9.4,dgray,.3); P.box(a+36,y+92,ZB+8.9,a+41,y+94,ZB+9.2,scrg,.05); P.done(); P=Part('lns'); P.box(a+44,y+90,ZB,1066,y+94,ZB+3.4,plas,.3); P.done()
    door(1024,y,dgray); P=Part('pdt'); P.box(1026,y+84,ZB,1026,y+84,ZB,plas,0) if 0 else None; P.done() if 0 else None
    desk(958,y,100,180,3,76); chair(958,y,74,0); person(958,y,76,0,'sit_type',9); tvscreen(896+70,y+40,50,30) if 0 else None; bcab(896,y+38,ZB); person(1012,y,128,-80,'walk',28)
def bcab(x,y,z):
    """Control enclosure of the building"""
    P=Part('bcb'); P.box(x,y,z,x+24,y+36,z+8,lgray,.5,3); P.box(x+.8,y+.8,z+7.9,x+23.2,y+35.2,z+8.8,mat('door2','#c9ced1',.45,.1),.4,3); P.box(x+6,y+20,z+8.7,x+18,y+29,z+9.2,blackm,.3); P.box(x+6.8,y+20.8,z+9.1,x+17.2,y+28.2,z+9.4,scrb,.05); P.cyl(x+21,y+18,z+8.7,z+9.6,.9,blackm,axis='z',seg=18); P.done(); emt([(x+12,y+36,z+4),(x+12,FC(1)+CLG,z+4)],.8,None,(),60)
def outside_unit():
    """Outdoor unit of the network room beside the building"""
    x,y,z=W+40,-1,70; P=Part('odu'); P.box(x-3,y,z-3,x+45,y+4,z+19,conc,.5); [P.box(x+a,y+4,z,x+a+4,y+6,z+16,dgray,.2) for a in (4,34)]; P.box(x,y+6,z,x+42,y+42,z+16,plas,.7,3); P.cyl(x+17,y+24,z+15.9,z+16.5,14.4,dgray,axis='z',seg=48); [P.cyl(x+17,y+24,z+16.4+i*.02,z+16.8+i*.02,14-i*2.6,(plas,dgray)[i%2],axis='z',seg=48) for i in range(5)]; [rbox(P,x+17,y+24,z+17,28,.5,.4,plas,a,'z',0) for a in range(0,180,30)]; P.box(x+35,y+9,z+15.8,x+41,y+22,z+16.4,mat('odd','#c9cdcf',.5),.2); P.done(); [tube([(W+12,y+14+i*3,z+8),(x+36+i*1.4,y+14+i*3,z+17.6) if 0 else (x-6,y+14+i*3,z+8),(x+1,y+14+i*3,z+8)],insb,(.9,.6)[i],3,'lset') for i in (0,1)]
def office_row(n,x0,x1,z,cnt,look=0,back=True,people=(0,1,2,3)):
    y=F[n]; w=(x1-x0)/cnt
    for i in range(cnt):
        c=x0+w*(i+.5); desk(c,y,z,180 if back else 0,2,min(60,w-10)); q=(-1 if back else 1); chair(c,y,z+q*27,0 if back else 180,(fab,fabg)[i%2]) 
        if i in people: person(c,y,z+q*25,0 if back else 180,'sit_type',look+i*5)
def vavrooms(n):
    y=F[n]
    if n==2:
        office_row(2,RX0+12,776,112,3,3,True,(0,2)); door(524,y); picture(590,y+54,40,28,('#5e8f73','#c9a24a')); books(730,y,ZB+1,44,5); plant(700,y,54,50); thermostat(576,y+54); person(676,y,62,-40,'cup',18); cabinet(646,y,ZB+1,40,30,16)
        table(925,y,112,150,44,29,walnut); [seat(866+i*40,y,80,0,fab) or (person(866+i*40,y,80,0,'sit',i*7+1) if i!=1 else None) for i in range(4)]; [seat(866+i*40,y,146,180,fab) for i in (0,1,2)]; tvscreen(886,y+44,78,44); door(1022,y,glass=True); thermostat(1008,y+54); person(1000,y,68,-55,'point',16); plant(822,y,60,48); exitsign(1034,y+92)
    else:
        office_row(3,RX0+12,776,112,3,20,True,(0,1)); door(740,y); whiteboard(560,y+40,80,44); plant(716,y,56,52); person(662,y,64,190,'point',8); person(686,y,72,-120,'stand',24); thermostat(728,y+54); books(526,y,ZB+1,30,4)
        office_row(3,800,1000,112,3,11,True,(1,2)); door(806,y); picture(870,y+52,56,32,('#3f6f9f','#c8763c','#c9a24a')); cabinet(950,y,ZB+1,44,40,16,plas,3); P=Part('prn'); P.box(955,y+40,ZB+2,979,y+56,ZB+17,plas,.6,3); P.box(957,y+50,ZB+16.8,966,y+54,ZB+17.4,scrb,.05); P.done(); thermostat(856,y+54); person(1026,y,96,-80,'walk',33); sofa(1036,y,58,0,46,fabo)
def glassfloors():
    for n in ():
        y=F[n]; office_row(n,14,LX1-8,118,5,n*4,True,(0,1,3) if n==4 else (0,2,4)); office_row(n,RX0+14,EL0-14,118,7,n*9,True,(0,2,3,5) if n==4 else (1,2,4,6)); person(150+n*20,y,66,90,'walk',n*5); person(700+n*30,y,70,-90,'cup',n*7+1); [plant(x,y,60,58) for x in (376,RX0+20,1050)]; books(60,y,ZB+1,60,5); books(900,y,ZB+1,72,5); whiteboard(600,y+40,90,44); door(320,y); door(1000,y)
        P=Part('bld'); q=random.Random(n)                    # blinds at a few of the panes
        for x0,x1 in ((0,LX1),(RX0,EL0)):
            k=round((x1-x0)/56)
            for i in range(k):
                if q.random()<.45:
                    a=x0+(x1-x0)*i/k+2; b=x0+(x1-x0)*(i+1)/k-2; h=q.uniform(14,46); j=0
                    while j*2.4<h: P.box(a,y+121-j*2.4,ZF-7,b,y+122.6-j*2.4,ZF-6.3,plas,0); j+=1
        P.done()
def fcrooms():
    y=F[6]; window_(20,y+36,92,58); desk(120,y,118,180,2,64); chair(120,y,92,0); person(120,y,94,0,'sit_type',21); books(150,y,ZB+1,40,5); seat(60,y,142,150,fabg); person(60,y,142,150,'sit',13); thermostat(136,y+54); plant(20,y,64,40)
    table(290,y,112,96,40,29,walnut); [seat(262+i*56,y,84,0,fabo) for i in (0,1)]; person(262,y,84,0,'sit',4); [seat(262+i*56,y,144,180,fabo) for i in (0,1)]; person(318,y,143,180,'sit',10); tvscreen(248,y+46,62,36,kind=1); door(330,y,glass=True); thermostat(320,y+54) if 0 else None
    office_row(6,RX0+14,790,114,4,6,True,(0,2,3)); office_row(6,800,1040,114,3,15,True,(0,1)); door(526,y); picture(600,y+52,60,34,('#8b6fa0','#c9a24a','#3f6f9f')); thermostat(580,y+54); cabinet(700,y,ZB+1,90,32,16,plas,2); plant(742,y,52,34) if 0 else None; plant(1050,y,64,54); person(676,y,64,30,'cup',27); person(560,y,68,90,'walk',36); whiteboard(850,y+40,90,44); person(960,y,70,-130,'talk',19); exitsign(538,y+92)
    y=F[7]; whiteboard(110,y+38,110,46); [table(80+i*110,y,120,84,20,29) for i in (0,1,2)]; person(84,y,66,30,'point',7); door(344,y); thermostat(334,y+54)
    for i in range(3):
        for j in (-1,1): seat(80+i*110+j*20,y,146,180,fab); (person(80+i*110+j*20,y,145,180,'sit_type' if (i+j)%2 else 'sit',i*5+j+9) if (i,j)!=(1,1) else None)
    cabinet(530,y,ZB+1,120,35,22,plas,1); P=Part('ktc'); P.box(528,y+36,ZB+1,652,y+37.4,ZB+25,stonef,.2); P.box(530,y+58,ZB,650,y+84,ZB+13,plas,.3); [P.box(530+i*30,y+58.6,ZB+13,559+i*30,y+83.4,ZB+13.8,plas,.2) for i in range(4)]; P.box(560,y+37.4,ZB+5,574,y+51,ZB+18,blackm,.6,3); P.box(562,y+46,ZB+17.9,572,y+49,ZB+18.4,scro,.05); P.box(600,y+36.8,ZB+6,624,y+37.7,ZB+20,steelm,.4); tube([(612,y+37,ZB+4),(612,y+48,ZB+4),(612,y+48,ZB+12),(612,y+45,ZB+12)],steelm,.6,2); P.done()
    P=Part('frg'); P.box(660,y,ZB+1,692,y+70,ZB+29,steelm,.6,3); P.box(660.6,y+24,ZB+29,691.4,y+69.4,ZB+31,steelm,.6,3); P.box(660.6,y+1,ZB+29,691.4,y+23,ZB+31,steelm,.6,3); P.box(663,y+34,ZB+31,664.2,y+56,ZB+33,dgray,.3); P.done()
    table(610,y,122,42,42,29,wood,True); [seat(610+a,y,122+b,r,fabo) for a,b,r in ((-32,0,90),(32,0,-90))]; person(578,y,122,90,'sit',26); person(642,y,122,-90,'sit',34); person(584,y,78,150,'cup',11); door(740,y); picture(706,y+52,28,30,('#c8763c','#5e8f73')) if 0 else None; thermostat(730,y+54)
    sofa(880,y,62,0,76,fabg); person(864,y,64,0,'sit',30); person(898,y,64,0,'sit',37); table(880,y,106,46,22,16,walnut); seat(950,y,110,-90,fabo); window_(960,y+34,60,58) if 0 else picture(850,y+52,60,34,('#3f6f9f','#5e8f73','#c9a24a')); door(970,y); plant(838,y,58,48); person(1000,y,112,-100,'talk',23); person(966,y,122,80,'cup',2)
def cafeteria():
    y=F[8]; [pendant(x,y+92,104,ROOF-12) for x in (70,150,290,360,560,660,760,860,960,1040)]
    P=Part('cnt'); P.box(24,y,ZB+16,180,y+36,ZB+40,walnut,.4); P.box(20,y+36,ZB+12,184,y+38,ZB+44,stonef,.3); P.box(20,y+44,ZB+34,184,y+45,ZB+44,glassd,.1); [P.box(a,y+38,ZB+40,a+1,y+45,ZB+41,steelm,.1) for a in (22,100,181)]; [P.box(34+i*30,y+38,ZB+20,54+i*30,y+41,ZB+34,steelm,.4) for i in range(5)]; [P.box(36+i*30,y+40.4,ZB+22,52+i*30,y+41.6,ZB+32,mat('fd%d'%i,('#c8763c','#7fa04b','#d9b44a','#a94c39','#e6ddc8')[i],.9,bump=1,bscale=140),.3) for i in range(5)]; P.box(24,y+60,ZB,180,y+84,ZB+1.6,mat('sgb','#2f3a42',.5),.2); [P.box(30+i*50,y+64+j*4,ZB+1.5,30+i*50+(36,28,32)[j%3],y+65+j*4,ZB+1.8,whitep,0) for i in range(3) for j in range(4)]; P.done()
    person(70,y,ZB+8,0,'stand',16,'bun',shirt='#eef0f0'); person(130,y,ZB+8,-20,'talk',4,shirt='#eef0f0'); person(100,y,100,190,'stand',29); person(140,y,106,170,'tablet',38); door(344,y,glass=True); plant(318,y,60,60)
    for i,(x,z) in enumerate(((236,128),(330,122),(566,104),(676,130),(786,100),(896,130),(1000,104))):
        table(x,y,z,40,40,29,wood,True); [seat(x+a*30,y,z+2,90 if a<0 else -90,(fabo,fab,fabg)[i%3]) for a in (-1,1)]; [person(x+a*30,y,z+2,90 if a<0 else -90,'sit_eat' if (i+a)%2 else 'sit',i*4+a+9) for a in (-1,1) if (i,a) not in((1,1),(4,-1),(6,1))]
    door(730,y,glass=True); [picture(x,y+52,54,36,c) for x,c in ((590,('#c8763c','#c9a24a')),(850,('#3f6f9f','#5e8f73')))]; plant(530,y,62,60); plant(1052,y,62,60); thermostat(716,y+54); person(620,y,66,90,'walk',12); person(960,y,70,-90,'walk',26); exitsign(742,y+92)
def elevator():
    """Shaft with doors, rails, counterweight and the machine on top. The car is its own picture, so that it can move"""
    cx=1126; e=lambda y: y
    for n in FL:
        y=F[n]; P=Part('eld'); P.box(cx-27,y,ZB,cx+27,y+90,ZB+1.4,dgray,.2); P.box(cx-22,y+.6,ZB+1.2,cx-.2,y+86,ZB+2.2,elev,.1); P.box(cx+.2,y+.6,ZB+1.2,cx+22,y+86,ZB+2.2,elev,.1); P.box(cx-28,y-2.4,ZB,cx+28,y+.4,ZB+5,steelm,.2); P.box(cx-28,y+88,ZB,cx+28,y+95,ZB+4,galv,.2); P.done()
    P=Part('rls'); [P.box(cx+s*46-.6,-70,ZB+56,cx+s*46+.6,PH-40,ZB+59,steelm,.1) or P.box(cx+s*47.4-.5,-70,ZB+53,cx+s*47.4+.5,PH-40,ZB+62,steelm,.1) for s in (-1,1)]; [P.box(cx+s*48-1,y,ZB+52,cx+s*52+1,y+3,ZB+63,dgray,.1) for s in (-1,1) for y in range(-50,PH-60,78)]; [P.box(cx+s*31-.5,-70,ZB+9,cx+s*31+.5,PH-40,ZB+11,steelm,.1) for s in (-1,1)]; P.done()
    # pit: a closed concrete trough with buffers
    P=Part('pit'); P.box(EL0,-84,-8,W,-74,ZF,fdn,.2); P.box(EL0,-74,-8,EL0+8,-10,ZF,fdn,.2); P.box(W-6,-74,-8,W,-10,ZF,fdn,.2); [P.cyl(cx+a,ZB+58,-74,-50,3,mat('buf','#d8a21f',.45),axis='y',seg=24) for a in (-16,16)]; [P.cyl(cx+a,ZB+58,-50,-42,1.8,steelm,axis='y',seg=20) for a in (-16,16)]; [P.box(1080,-70+i*12,ZB+4,1092,-69+i*12,ZB+5.4,steelm,.1) for i in range(6)]; P.done()
    y=PH-52; P=Part('mch'); [P.box(EL0+8,y,z,W,y+7,z+5,mat('steelb','#565c61',.6,.15),.2) for z in (ZB+30,ZB+72)]; P.box(cx-26,y+7,ZB+30,cx+30,y+9,ZB+78,mat('steelb','#565c61',.6,.15),.2); P.cyl(cx,y+22,ZB+50,ZB+60,13,dgray,axis='z',seg=56); [P.cyl(cx,y+22,ZB+51+i*1.7,ZB+51.8+i*1.7,13.3,blackm,axis='z',seg=56) for i in range(5)]; P.cyl(cx,y+22,ZB+60,ZB+76,10.6,mat('mtrg','#3c7a5a',.4),axis='z',seg=48); P.cyl(cx,y+22,ZB+76,ZB+78,8,steelm,axis='z',seg=40); P.box(cx-15,y+9,ZB+62,cx+15,y+13,ZB+76,mat('mtrg','#3c7a5a',.4),.4); P.done(); P=Part('rope'); [P.cyl(cx+a,ZB+55,-70,y+12,.45,steelm,axis='y',seg=10) for a in (-13,-10.6,-8.2)]; P.done(); P=Part('mcc'); P.box(EL0+12,ROOF-6,ZB,EL0+34,ROOF+56,ZB+12,lgray,.4,3) if 0 else None; P.done() if 0 else None
def car(y,people=OCC):
    """The car, open to the viewer. y: its floor"""
    cx=1126; x0,x1=cx-42,cx+42; z0,z1=ZB+14,ZF-16; P=Part('car'); P.box(x0,y-6,z0,x1,y,z1,dgray,.3); P.box(x0+1.4,y,z0+1.4,x1-1.4,y+.5,z1-.4,mat('carf','#6b5a4a',.6),.05); P.box(x0,y,z0,x0+1.4,y+92,z1,elev,.1); P.box(x1-1.4,y,z0,x1,y+92,z1,elev,.1); P.box(x0,y+92,z0,x1,y+98,z1,dgray,.3); P.box(x0+1.4,y,z0,x1-1.4,y+92,z0+1.4,walnut,.1); P.box(cx-22,y+.5,z0+1.3,cx+22,y+84,z0+2.4,elev,.1); P.box(cx-.2,y+.5,z0+2.3,cx+.2,y+84,z0+2.6,dgray,0); P.box(x1-9,y+34,z0+1.3,x1-3.4,y+62,z0+2.2,steelm,.2); [P.cyl(x1-6.2,y+38+i*3,z0+2.1,z0+2.6,.8,mat('btn','#ffd98a',.4,emit=2),axis='z',seg=14) for i in range(8)]; P.box(x0+1.4,y+90.6,z0+10,x1-1.4,y+92,z1-10,lampe,.1); P.box(x0+1.6,y+34,z0+12,x0+3,y+36,z1-8,steelm,.4)
    P.box(x0-3,y-9,ZB+54,x0,y+104,ZB+61,mat('steelb','#565c61',.6,.15),.2); P.box(x1,y-9,ZB+54,x1+3,y+104,ZB+61,mat('steelb','#565c61',.6,.15),.2); P.box(x0-3,y+100,ZB+54,x1+3,y+106,ZB+61,mat('steelb','#565c61',.6,.15),.2); P.done()
    if people: person(cx-14,y+.5,ZB+66,10,'stand',20); person(cx+13,y+.5,ZB+74,-30,'cup',33)
def weight(y):
    """Counterweight behind the car"""
    cx=1126; P=Part('cwt'); P.box(cx-30,y,ZB+5,cx+30,y+84,ZB+12,mat('steelb','#565c61',.6,.15),.3); [P.box(cx-27,y+4+i*7,ZB+11.9,cx+27,y+10.4+i*7,ZB+13,mat('cwtb','#7b8389',.6),.2) for i in range(11)]; P.done()
# ------------------------------------------------ what the check of the design asked for
def safety():
    # refrigerant: leak detector near the floor, fan that draws near the floor, alarm light, relief pipe to the roof
    y=B; P=Part('lkd'); P.box(496,y+14,0,503,y+23,4,plas,.4,3); P.box(497.4,y+18,3.9,501.6,y+21.4,4.3,scrg,.05); P.done(); emt([(499.5,y+23,2),(499.5,y+150,2)],.7,None,(),50); P=Part('alm'); P.box(300,y+94,0,306,y+103,4,mat('alr','#c8311f',.4),.5,3); P.cyl(303,y+100,4,6,1.8,plas,axis='z',seg=20); P.done(); door(268,y,dgray,z=0)
    P=Part('rxf'); P.box(772,y+8,0,796,y+190-6,12,duct,.3); P.box(770,y+8,11.8,798,y+30,13,frame,.2); [P.box(772,y+10+i*2.2,12.8,796,y+10.8+i*2.2,13.6,alu,.05) for i in range(9)]; P.done()
    lagz=[(699,B+76,72),(699,-58,72),(504,-58,72),(504,-60,ZF-40),(504,PH+40,ZF-40),(504,PH+40,ZF-34)]; tube(lagz,mat('rlf','#8f4a3a',.5),1.3,4,'rlf'); tube([(707,B+51,109),(707,-116,109),(707,-116,72),(700,-116,72)],mat('rlf','#8f4a3a',.5),.8,2.4,'rlf'); flashing_at(504,ZF-40,1.4,PH)
    # city water: riser with a small booster set in the basement, fill for the cooling tower
    P=Part('bst'); P.box(380,y,22,470,y+5,66,pad,.4); P.box(388,y+5,30,462,y+8,60,mat('steelb','#565c61',.6,.15),.3)
    for x in (406,440): P.cyl(x,45,y+8,y+13,6,black,axis='y',seg=32); P.cyl(x,45,y+13,y+34,4.6,inox,axis='y',seg=32); P.cyl(x,45,y+34,y+38,5.4,black,axis='y',seg=32); P.cyl(x,45,y+38,y+54,4.8,mat('bmtr','#2f6db0',.4),axis='y',seg=32); P.cyl(x,45,y+54,y+56,4.2,black,axis='y',seg=32)
    P.cyl(y+11,56,380,470,2,cop,axis='x',seg=20); P.cyl(y+11,34,380,470,2,cop,axis='x',seg=20); P.box(456,y+14,54,468,y+34,60,lgray,.4,3); P.box(458,y+24,59.9,466,y+31,60.4,scrb,.05); P.done(); tube([(470,y+11,34),(484,y+11,34),(484,-36,34),(506,-36,34),(506,-36,ZF-36),(506,PH+20,ZF-36),(506,PH+20,20),(700,PH+20,20),(700,PH+100,20),(700,PH+100,36)],cop,1.2,3,'dcw'); flashing_at(506.4,ZF-35,1.4,PH) if 0 else None; tube([(380,y+11,56),(362,y+11,56),(362,y+11,2)],cop,1.6,3,'dcw')
    for n in ():                                        # the floors behind the glass get the same four pipes, at the back
        for k,x in RX.items():
            if k[:2]!='cw': ins([(x,F[n]+BR[k],ZF-30),(x,F[n]+BR[k],ZF-46)],1.6,1,seams=0)
    # fan rooms: return air opening with its damper, louvers
    for n in (2,3):
        yy=F[n]; P=Part('rtn'); P.box(214,yy+112,ZB-1,274,yy+138,ZB+3,galv2,.3); [P.box(216,yy+114+i*3.6,ZB+2.6,272,yy+115+i*3.6,ZB+4.6,dark if i%2 else alu,.05) for i in range(7)]; P.box(275,yy+118,ZB,281,yy+130,ZB+6,slate,.5,3); P.done()
    P=Part('lv2')
    for n,(a,b,z0,z1) in [(n,q) for n in (2,3) for q in ((88,116,-110,-40),)]+[(n,q) for n in () for q in ((14,72,-150,-80),(88,116,-245,-190))]+[(n,q) for n in (1,6,7) for q in (((105,125,138,168),(118,136,-100,-64)) if n>1 else ((135,155,138,168),(138,155,-100,-64)))]:
        P.box(-14,F[n]+a,z0,-2,F[n]+b,z1,frame,.2); y_=F[n]+a+3
        while y_<F[n]+b-2: rbox(P,-14.4,y_,(z0+z1)/2,3.4,.4,z1-z0-6,alu,-35,'z',0); y_+=3.6
    P.done()
    # roof: exhaust fan of the restrooms, guard at the edge
    x,z=338,-150; P=Part('exf'); P.box(x-14,ROOF,z-14,x+14,ROOF+12,z+14,memb,.4); P.box(x-15,ROOF+12,z-15,x+15,ROOF+14,z+15,galv,.2); turned(P,[(12,ROOF+14),(12,ROOF+20),(17,ROOF+22),(18,ROOF+28),(15,ROOF+36),(8,ROOF+40),(.1,ROOF+41)],galv,'y',x,z,48); P.done()
    P=Part('grd'); [P.cyl(-6,q,ROOF+28,ROOF+44,.8,steelm,axis='y',seg=12) for q in range(-240,180,46)]; [P.cyl(-6,ROOF+a,-246,ZF,.8,steelm,axis='z',seg=12) for a in (36,44)]; P.done()
