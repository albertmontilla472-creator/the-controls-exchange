# Four-pipe fan coils with their valves: ceiling cassettes that blow to four or three sides, a ducted unit above the ceiling, a console below the window, a tall unit in the corner; and the small ventilation unit with its heat wheel.
fcw=mat('fcw','#eef0f0',.38); fcg=mat('fcg','#9aa4aa',.4,.55); insb=mat('insb','#2a2e31',.95,bump=.3,bscale=90); finh=mat('finh','#d8b08c',.4,.6); fincb=mat('fincb','#8fb4c4',.38,.55); fanb=mat('fanb','#30363b',.45); filterm=mat('filterm','#e8eae6',.95,bump=.4,bscale=200)
PY=dict(chws=113,chwr=118.2,hws=123.4,hwr=128.6)        # height of the four small pipes at a unit
MY=dict(chws=112,chwr=117.5,hws=123,hwr=128); MZ=ZF-112      # the mains on a floor with fan coils: at the back, above the ceiling
SC=1.0
def scaled(f,o,s):
    """Builds something and enlarges it about the point o"""
    global SC; old=set(sc.objects); SC=s; r=f(); SC=1.0; O=v(*o); M=Matrix.Translation(O)@Matrix.Diagonal((s,s,s,1))@Matrix.Translation(-O)
    for q in [q for q in sc.objects if q not in old and q.parent is None]: q.matrix_world=M@q.matrix_basis
    return r
rodtop=lambda n,y0: y0+(F[n+1]-10-y0)/SC
def zonevalve(p,three=0,s=1.0):
    """Small control valve in a level pipe, actuator to the viewer. three: distance to the supply pipe below, where the bypass ends"""
    P=Part('zv'); three/=s; x=y=z=0; turned(P,[(.75,-2.1),(1.0,-2),(1.0,-1.3),(.8,-1.1),(1.15,-.5),(1.15,.5),(.8,1.1),(1.0,1.3),(1.0,2),(.75,2.1)],brs,'x',0,0,28); P.cyl(0,0,.6,1.8,.75,brs,axis='z',seg=20); P.box(-1.75,-1.35,1.7,1.75,2.1,4.6,mat('acth','#dfe3e5',.4),.35,3); P.box(-1.5,.3,4.5,1.5,1.7,4.8,mat('actb','#2f5f86',.4) if not three else mat('actr','#b3402c',.4),.1)
    if three: P.cyl(0,0,-three,-.6,.44,cop,axis='y',seg=16); P.cyl(0,0,-three*.72,-three*.3,.8,brs,axis='y',seg=16); P.box(-.25,-three*.62,.6,.25,-three*.36,1.9,hblu,.1); P.cyl(-three,0,-1,1,.72,cop,axis='x',seg=18)
    o=P.done(*p); o.scale=(s,s,s); return o
def package(n,x0,x1,z,ends=True,pan=True):
    """The valves of one unit: x0 = side of the unit, x1 = side of the mains (either way). Chilled water with a two-way valve, hot water with a three-way valve and its bypass"""
    d=1 if x1>x0 else -1; L=abs(x1-x0); at=lambda f:x0+d*L*f
    for k,h in PY.items():
        y=FC(n)+h; m=cop; tube([(x0,y,z),(x1,y,z)],cop,.66,None,'tp'); ins([(at(.72),y,z),(x1,y,z),(x1,y,MZ+0),(x1,FC(n)+MY[k]-0,MZ)],.66,.7,seams=0,k=k,rev=k[-1]=='s') if ends else None
        ball_valve((at(.62),y,z),(1,0,0),.62,(0,.25,1)); union((at(.12),y,z),(1,0,0),.62)
        if k=='chwr': zonevalve((at(.4),y,z),0,1.45)
        if k=='hwr': zonevalve((at(.4),y,z),PY['hwr']-PY['hws'],1.45)
        if k in('chws','hws'): strainer((at(.27),y,z),(d,0,0),.62,(0,-1,.35))
    if pan: P=Part('pan'); a,b=sorted((x0+d*.6,at(.74))); y=FC(n)+110; P.box(a,y-.9,z-4,b,y-.75,z+5.6,galv,.02); [P.box(a,y-.9,q,b,y+.3,q+.12,galv,0) for q in (z-4,z+5.5)]; [P.box(q,y-.9,z-4,q+.12,y+.3,z+5.6,galv,0) for q in (a,b-.12)]; P.done()
def mains(n,xs):
    """The four mains of a floor behind the units, xs: ends to the left and to the right of the shaft"""
    for way,x in zip((-1,1),xs):
        if x is None: continue
        for k in MY:
            r=1.19 if k[0]=='c' else .95; e=branch(k,n,way,r,MY[k]); q=e[0]+way*7; ins([e,(q,e[1],e[2]),(q,e[1],MZ),(x,e[1],MZ)],r,1,seams=44,k=k,rev=k[-1]=='r')
def drain(n,x0,x1,z=ZF-120,y=110.5):
    """Condensate from the units to the drain in the shaft"""
    tube([(x0,FC(n)+y+1.6,z),(x1,FC(n)+y,z)],pvc,.84,2,'cd')
def cassette(n,cx,cz,ways=4,blank='x+'):
    """Ceiling cassette, body cut open in front: fan in the middle, coil around it"""
    y=FC(n)+CLG; h=11.5; w=16.4; x0,x1,z0,z1=cx-w,cx+w,cz-w,cz+w; P=Part('cas'); P.box(x0,y+1,z0,x1,y+h,z0+.8,fcg,.1); P.box(x0,y+1,z0,x0+.8,y+h,z1,fcg,.1); P.box(x1-.8,y+1,z0,x1,y+h,z1,fcg,.1); P.box(x0,y+h-.8,z0,x1,y+h,z1,fcg,.15); [P.box(q,y+h-3,z1-1.6,q+2.2,y+h+.6,z1+1.2,galv,.1) for q in (x0-2.2,x1)]; [P.box(q,y+h-3,z0+1,q+2.2,y+h+.6,z0+3.6,galv,.1) for q in (x0-2.2,x1)]
    P.box(x0+.8,y+1.2,z0+.8,x1-.8,y+2.4,z1-.4,insb,.1); q=11.4                                   # drain pan of foam, then the coil: four rows for chilled water outside, one row for hot water inside
    for a,b,c,d in ((cx-q,cz-q,cx-q+3.4,cz+q),(cx+q-3.4,cz-q,cx+q,cz+q),(cx-q,cz-q,cx+q,cz-q+3.4)): P.box(a,y+2.6,b,c,y+h-1.6,d,fincb,.05)
    for a,b,c,d in ((cx-q+3.5,cz-q+3,cx-q+4.6,cz+q),(cx+q-4.6,cz-q+3,cx+q-3.5,cz+q)): P.box(a,y+2.6,b,c,y+h-1.6,d,finh,.05)
    for s_ in (-1,1):
        for i in range(4): P.cyl(cx+s_*(q-1.7),y+3.6+i*2,cz+q-.2,cz+q+1,.42,cop,axis='z',seg=12)
    P.done(); R=Part('tur'); R.cyl(cx,cz+4,y+3,y+3.6,6.2,fanb,axis='y',seg=40); R.cyl(cx,cz+4,y+h-3.4,y+h-2.8,6.2,fanb,axis='y',seg=40); [R.box(cx+5.2*math.cos(rad(a))-.9,y+3.4,cz+4+5.2*math.sin(rad(a))-.12,cx+5.2*math.cos(rad(a))+.9,y+h-3.2,cz+4+5.2*math.sin(rad(a))+.12,fanb,0) for a in range(0,360,30)]; R.cyl(cx,cz+4,y+h-2.8,y+h-1,2.4,motorm,axis='y',seg=24); R.done()
    g=18.4; P=Part('cpn'); P.box(cx-g,y-1.7,cz-g,cx+g,y-.1,cz+g,fcw,.5,3); P.box(cx-9.4,y-2,cz-9.4,cx+9.4,y-1.6,cz+9.4,mat('grl','#c9ced0',.5),.1)
    for sd,b in (('x-',(cx-16,cz-11,cx-12.4,cz+11)),('x+',(cx+12.4,cz-11,cx+16,cz+11)),('z-',(cx-11,cz-16,cx+11,cz-12.4)),('z+',(cx-11,cz+12.4,cx+11,cz+16))):
        if ways==3 and sd==blank: continue
        P.box(b[0],y-1.95,b[1],b[2],y-1.65,b[3],dark,.05); P.box(b[0]+.6,y-2.7,b[1]+.4,b[2]-.6,y-2.2,b[3]-.4,fcw,.1)
    P.done(); P=Part('crod'); [P.cyl(a,b,y+h,rodtop(n,FC(n)+CLG),.22,galvp,axis='y',seg=8) for a in (x0-1.1,x1+1.1) for b in (z0+2.4,z1)]; P.done()
    return x0,x1
def ducted(n,x0,z,flip=False):
    """Concealed unit with short ducts, its side taken off: filter, two fans, chilled water coil, hot water coil, duct to a line of slots in the ceiling. x0 = left end"""
    y=FC(n)+CLG+4; h=11; d=26; z0,z1=z-d,z; L=46; P=Part('duf'); P.box(x0,y,z0,x0+L,y+h,z0+.6,fcg,.1); P.box(x0,y+h-.6,z0,x0+L,y+h,z1,fcg,.1); P.box(x0,y,z0,x0+L,y+.6,z1,fcg,.1); P.box(x0+L-.6,y,z0,x0+L,y+.8,z1,fcg,0); P.box(x0+.6,y+h-1.2,z0+.6,x0+L-.6,y+h-.6,z1-.2,insb,0); P.box(x0,y,z1-.5,x0+L,y+1,z1,fcg,.1); P.box(x0,y+h-1,z1-.5,x0+L,y+h,z1,fcg,.1)
    P.box(x0+.4,y+1,z0+1,x0+2.2,y+h-1,z1-.3,filterm,.1); P.box(x0+18,y+1,z0+.6,x0+18.5,y+h-1,z1-.4,fcg,0); P.box(x0+26,y+1.4,z0+1,x0+32,y+h-1.2,z1-.6,fincb,.05); P.box(x0+33.6,y+1.4,z0+1,x0+35.4,y+h-1.2,z1-.6,finh,.05); [P.cyl(x0+27.2+i*1.6,y+2.6+j*2.1,z1-.8,z1+.4,.38,cop,axis='z',seg=12) for i in range(4) for j in range(4)]; [P.cyl(x0+34.5,y+2.6+j*2.1,z1-.8,z1+.4,.38,cop,axis='z',seg=12) for j in range(4)]; P.box(x0+24.6,y+.6,z0+1,x0+37,y+1.4,z1-.4,mat('pans','#7f8a90',.4,.6),.1); P.done()
    B=Part('dbl'); cx,cy=x0+11,y+5.4; B.cyl(cx,cy,z1-11,z1-2.4,4.1,galv2,axis='z',seg=36); B.cyl(cx,cy,z1-2.4,z1-2.2,2.9,dark,axis='z',seg=30); B.cyl(cx,cy,z1-2.3,z1-1.6,1.1,fanb,axis='z',seg=20); B.box(cx,y+4.4,z1-10.6,x0+18,y+h-1.6,z1-2.8,galv2,.1); [B.cyl(cx+2.3*math.cos(rad(a)),cy+2.3*math.sin(rad(a)),z1-2.4,z1-1.9,.3,galv,axis='z',seg=6) for a in range(0,360,30)]; B.done()
    # supply duct and slot diffuser, return grille below the filter end
    x1=x0+L; P=Part('sld'); P.box(x1,y+1.2,z0+2,x1+30,y+h-1.6,z1-2,duct,.2); P.box(x1-.8,y+.6,z0+1.4,x1+.8,y+h-1,z1-1.4,galv,.1); P.box(x1+14,FC(n)+CLG+.8,z0+4,x1+20,y+1.2,z1-4,insb,.1); P.box(x1+13,FC(n)+CLG-.5,z0-26,x1+21,FC(n)+CLG+.1,z1+6,fcw,.1); [P.box(x1+14.4+i*2,FC(n)+CLG-.7,z0-25,x1+15.2+i*2,FC(n)+CLG-.45,z1+5,dark,0) for i in range(3)]; P.box(x0-16,FC(n)+CLG-.6,z0,x0+4,FC(n)+CLG+.1,z1,fcw,.1); [P.box(x0-15+i*1.6,FC(n)+CLG-.8,z0+1,x0-14.4+i*1.6,FC(n)+CLG-.5,z1-1,dark,0) for i in range(12)]; P.done(); P=Part('crod'); [P.cyl(a,b,y+h,rodtop(n,FC(n)+CLG),.22,galvp,axis='y',seg=8) for a in (x0+4,x0+L-4) for b in (z0-1,z1+1)]; P.done()
def console(n,x,z=ZB,cut=True):
    """Unit below the window. The right half of its front is off: fan below, coils above it, valves at the end"""
    y=F[n]; w,h,d=58,25,9.6; P=Part('con'); P.box(x,y+3,z,x+w,y+h,z+.6,fcw,.1); P.box(x,y,z,x+1,y+h,z+d,fcw,.3); P.box(x+w-1,y,z,x+w,y+h,z+d,fcw,.3); P.box(x,y+h-1,z,x+w,y+h,z+d,fcw,.35); P.box(x,y,z,x+w,y+2.6,z+d-1.4,slate,.1); [P.box(x+4+i*1.5,y+h-.1,z+2.4,x+4.7+i*1.5,y+h+.12,z+d-2,dark,0) for i in range(33)]; P.box(x+1,y+3,z+d-.6,x+w*.36,y+h-1.2,z+d,fcw,.2)
    a=x+w*.36; b=x+w-14; P.box(a-6,y+13.6,z+1.4,b,y+20.6,z+4.6,fincb,.05); P.box(a-6,y+13.6,z+4.8,b,y+20.6,z+6.2,finh,.05); [P.cyl(y+15+i*1.8,z+6.4,a,b+.8,.36,cop,axis='x',seg=12) for i in range(3)]; P.box(a-6,y+12.4,z+1,b+1,y+13.4,z+8,mat('pans','#7f8a90',.4,.6),.1)
    for c in (a+3,a+14): P.cyl(c,y+8,z+1.4,z+7.6,3.4,galv2,axis='z',seg=30); P.cyl(c,y+8,z+7.6,z+7.8,2.4,dark,axis='z',seg=26); P.cyl(c,y+8,z+7.6,z+8.3,.9,fanb,axis='z',seg=16)
    P.box(a-6,y+3.2,z+2,b,y+4.4,z+8.6,filterm,.1); P.box(b+.2,y+3,z+.6,b+.8,y+h-1.2,z+d-1,fcw,0); P.done()
    q=b+1.4
    for i,k in enumerate(('chws','chwr','hws','hwr')):     # four small pipes come down inside the wall chase beside the unit
        xx=x+w+3+i*2.6; yy=y+6+i*3.6; tube([(xx,FC(n)+MY[k],MZ),(xx,FC(n)+MY[k],z+3) if 0 else (xx,FC(n)+MY[k]-.1,z+3),(xx,yy,z+3),(b+.6,yy,z+4.4)],cop,.44,1.4,'cp'); ball_valve((b+10.2,yy,z+4),(1,0,0),.4,(0,.3,1)) if i%2==0 else zonevalve((b+7,yy,z+4),(3.6 if i==3 else 0))
    P=Part('chs'); P.box(x+w+.6,y+26,z,x+w+13.4,FC(n)+CLG,z+5.6,gypb,.2); P.done()
def stack(n,x,z=ZB):
    """Tall unit in the corner, its access panel off: filter and coils below, fan above, valves at the side; supply grille near the ceiling"""
    y=F[n]; w,d,h=30,24,CLG+FC(n)-F[n]; P=Part('stk'); P.box(x,y,z,x+w,y+h,z+.8,gypb,0); P.box(x,y,z,x+1,y+h,z+d,gypb,.1); P.box(x+w-1,y,z,x+w,y+h,z+d,gypb,.1); P.box(x,y+64,z+d-1,x+w,y+h,z+d,gypb,.1); P.box(x,y,z+d-1,x+w,y+5,z+d,gypb,.1); P.box(x+3,y+78,z+d-.2,x+w-3,y+94,z+d+.5,fcw,.2); [P.box(x+4,y+79.6+i*1.7,z+d+.3,x+w-4,y+80.4+i*1.7,z+d+.7,dark,0) for i in range(8)]
    [P.box(a,b,z+d-.8,c,e,z+d+.3,fcw,.1) for a,b,c,e in ((x+1,y+5,x+3,y+64),(x+w-3,y+5,x+w-1,y+64),(x+1,y+62.4,x+w-1,y+64),(x+1,y+5,x+w-1,y+6.6))]
    P.box(x+3,y+8,z+d-4.6,x+w-11,y+26,z+d-3.4,filterm,.1); P.box(x+3,y+8,z+d-8,x+w-11,y+30,z+d-5,fincb,.05); P.box(x+3,y+31,z+d-8,x+w-11,y+36,z+d-5,finh,.05); P.box(x+2.4,y+6.6,z+4,x+w-10,y+7.8,z+d-3,mat('pans','#7f8a90',.4,.6),.1); P.box(x+2,y+38,z+4,x+w-10,y+39,z+d-3,fcg,0); P.cyl(x+10.4,y+48,z+8,z+d-4,6.4,galv2,axis='z',seg=40); P.cyl(x+10.4,y+48,z+d-4,z+d-3.8,4.6,dark,axis='z',seg=36); P.cyl(x+10.4,y+48,z+d-4,z+d-2.8,2.2,motorm,axis='z',seg=24); P.box(x+10.4,y+50,z+9,x+16.6,y+60,z+d-5,galv2,.1); P.done()
    for i,k in enumerate(('chws','chwr','hws','hwr')):
        xx=x+w-8.6+i*2; yy=y+12+i*7; tube([(xx,FC(n)+MY[k],MZ),(xx,FC(n)+MY[k]+.1,z+8),(xx,yy,z+8),(x+w-11,yy,z+d-6)],cop,.44,1.2,'cp'); 
        if i in(0,2): ball_valve((xx,yy+24,z+8),(0,1,0),.4,(0,0,1))
    zonevalve((x+w-6.4,y+27,z+12)); zonevalve((x+w-6.4,y+42,z+12),6)
def erv(n,end=1040):
    """Ventilation for the rooms with fan coils: outside air and exhaust air meet in a heat wheel"""
    y=FC(n)+CLG+4; x,z1=10,ZF-86; z0=z1-34; P=Part('erv'); P.box(x,y,z0,x+66,y+20,z0+.8,fcg,.1); P.box(x,y+19.2,z0,x+66,y+20,z1,fcg,.1); P.box(x,y,z0,x+66,y+.8,z1,fcg,.1); [P.box(q,y,z0,q+.8,y+20,z1,fcg,.1) for q in (x,x+65.2)]; P.box(x,y+9.6,z0,x+66,y+10.2,z1-.2,fcg,0); [P.box(x+a,y+.8,z0+1,x+a+1.6,y+19.2,z1-.3,filterm,.05) for a in (8,)]; P.cyl(y+10,(z0+z1)/2,x+28,x+34,9,mat('whl','#c9b48a',.8,bump=1,bscale=160),axis='x',seg=60); P.cyl(y+10,(z0+z1)/2,x+27.6,x+34.4,1.4,blackm,axis='x',seg=20)
    for a,b in ((50,14.6),(16,5)): P.cyl(x+a,y+b,z1-16,z1-1,3.7,galv2,axis='z',seg=32); P.cyl(x+a,y+b,z1-1,z1-.8,2.5,dark,axis='z',seg=28)
    P.done(); [ductbox(-3,y+b,z0+6,x,y+b+7,z1-6,99) for b in (1.6,11.6)]; ductbox(x+66,y+11,z0+2,SH0-8,y+19,z0+16,56); ductbox(SH1+8,y+11,z0-8,end,y+19,z0+4,56)
def big(n,x,z=ZF-22,s=1.3): return scaled(lambda: ducted(n,x,z),(x,FC(n)+CLG,z),s)
def cas(n,x,z=108,ways=4,b='x+',s=1.12): scaled(lambda: cassette(n,x,z,ways,b),(x,FC(n)+CLG,z),s); return x+16.4*s
def fan_floor(n):
    left,right=SH0-8,SH1+8; y=FC(n)+CLG
    if n==6:
        ceiling(0,left,y); partition(196,F[n],y,ZB); console(6,58); big(6,228); package(6,289,340,ZF-12); mains(6,(110,1048)); ceiling(right,EL0,y,holes=[(c-20,c+20,87,129) for c in (640,890)]); erv(6)
        for c in (640,890): package(6,cas(6,c)+1,c+72,ZF-14)
        drain(6,60,SH0-10); drain(6,1040,SH1+12); lights(8,190,y,66,2,40); lights(206,380,y,66,2,40); lights(right+10,1060,y,66,5)
    else:
        ceiling(0,left,y,holes=[(210,250,87,129)]); package(7,cas(7,230,108,3,'x-')+1,302,ZF-14); mains(7,(150,1050)); ceiling(right,EL0,y); partition(800,F[n],y,ZB); big(7,590); package(7,651,702,ZF-12); stack(7,1032); erv(7); drain(7,60,SH0-10); drain(7,1040,SH1+12); lights(8,380,y,66,4); lights(right+6,794,y,110,3); lights(812,1026,y,110,2)
        # sensor for the pressure difference at the farthest coil: it leads the speed of the chilled water pumps
        P=Part('dps'); P.box(1050,FC(7)+110,ZF-32,1060,FC(7)+122,ZF-23,lgray,.5,3); P.box(1051.6,FC(7)+113.6,ZF-23.3,1058.4,FC(7)+119.6,ZF-22.6,black,.1); P.box(1052.4,FC(7)+115,ZF-22.7,1057.6,FC(7)+118.4,ZF-22.4,scrdp,.05); P.done(); [tube([(1044,FC(7)+MY[k],MZ+1.4),(1053+i*4,FC(7)+MY[k],MZ+8),(1053+i*4,FC(7)+126,MZ+20),(1053+i*4,FC(7)+126,ZF-28),(1053+i*4,FC(7)+122,ZF-28)],cop,.4,1.4,'dpt') for i,k in enumerate(('chws','chwr'))]
scrdp=mat('scrdp','#9fd3e6',.4,emit=.8)
def roof_floor():
    """The top floor with its open ceiling: ducts of the rooftop unit"""
    y=F[8]+128; z=ZF-92; r=12; x0=150; P=Part('rj'); P.box(131,ROOF-40,85,169,ROOF-36,147,galv,.1); P.done(); ductbox(133,y-13,z-15,167,ROOF-38,z+15,99); spiral([(167,y,z),(SH0-8,y,z)],r); spiral([(SH1+8,y,z),(1040,y,z)],r); P=Part('ec'); P.cyl(y,z,1038,1042,r+.6,galv,axis='x',seg=44); P.done()
    for x in (215,300,372,560,660,760,860,960):
        P=Part('drm'); P.box(x-11,y-7,z+r-1.5,x+11,y+3,z+r+2.4,fcw,.4,3); [P.box(x-10,y-6+i*1.5,z+r+2.2,x+10,y-5.3+i*1.5,z+r+2.9,mat('grl','#c9ced0',.5),0) for i in range(6)]; P.done()
    P=Part('ec'); [P.box(a,y-r-3,z-r-3,a+1.2,y+r+3,z+r+3,galv2,.2) for a in (SH0-9.4,SH1+8.2)]; P.done(); ductbox(64,F[8]+116,86,98,ROOF-38,146,99); P=Part('rgr'); P.box(62,F[8]+114.6,84,100,F[8]+116.4,148,fcw,.2); P.done()
