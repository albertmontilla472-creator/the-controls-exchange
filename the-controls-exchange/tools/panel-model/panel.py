# Builds and renders the control panel of the Home page. Own design; no real product is copied.
import sys; sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import kit; from kit import *
args=dict(a.split('=') for a in sys.argv[1:]); PASS=args.get('pass','base'); PX=int(args.get('px',720)); SPP=int(args.get('spp',48)); OUT=args.get('out','out/'+PASS+'.png')
ALT=PASS=='alt'; random.seed(9)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
W,H,DP=246,292,100; CAMX,CAMY,DIST=114,164,(1500 if PASS.startswith('door') else 780); FX,FY,FW,FH=-7,-46,360,372   # frame: left, bottom, width, height at the front plane
# ---------------------------------------------------------------- materials
paint=mat('paint','#a6aaab',.42,bump=.05,bscale=240); paint2=mat('paint2','#9a9e9f',.42,bump=.05,bscale=240); white=mat('white','#eceeed',.38,bump=.02,bscale=200)
zinc=mat('zinc','#c9ced2',.32,1); steel=mat('steel','#b4babf',.28,1); dark=mat('dark','#08090a',.8); black=mat('black','#17191b',.48); blackg=mat('blackg','#1d2023',.3)
duct=mat('duct','#c3c7ca',.5); ductc=mat('ductc','#d3d6d8',.4,bump=.02,bscale=160); ductin=mat('ductin','#565b60',.8)
char=mat('char','#2c3033',.5,bump=.06,bscale=420); char2=mat('char2','#33373b',.46,bump=.05,bscale=420); coal=mat('coal','#1c1e20',.46,bump=.05,bscale=420); slate=mat('slate','#3d4854',.42,bump=.04,bscale=420); slated=mat('slated','#262d35',.5); lgray=mat('lgray','#dfe2e4',.4,bump=.03,bscale=420); mgray=mat('mgray','#b9bec2',.45)
orange=mat('orange','#e8862a',.42); purple=mat('purple','#7d54a8',.42); blue=mat('blue','#2467b8',.42); pgray=mat('pgray','#c4c9cd',.45); pwhite=mat('pwhite','#e6e8e9',.42); green=mat('green','#2f8f3a',.45); yellow=mat('yellow','#eec32b',.45); red=mat('red','#d2322a',.4); brass=mat('brass','#c9a35c',.3,1); rubber=mat('rubber','#141617',.75); cream=mat('cream','#f1f2ef',.42)
lens=mat('lens','#cfd5d8',.25,coat=.5); glass=mat('glass','#07090b',.09,coat=1); clear=mat('clear','#bcd6ea',.08,trans=.85,ior=1.2); jacket=mat('jacket','#6e747a',.55); jacketb=mat('jacketb','#d9d9d3',.5); jacketo=mat('jacketo','#d9762a',.5); jackets=mat('jackets','#c5352b',.5); emt=mat('emt','#a4aab0',.38,1,bump=.02)
CU={'R':mat('wR','#c22a22',.42),'K':mat('wK','#1d1f21',.42),'W':mat('wW','#eceeec',.45),'B':mat('wB','#2562ad',.42),'G':mat('wG','#2f8a37',.42),'Y':mat('wY','#e4b622',.42),'O':mat('wO','#e07a1e',.42),'N':mat('wN','#74492c',.45),'A':mat('wA','#8d949a',.45),'S':mat('wS','#b7bcc0',.3,.9),'V':mat('wV','#75509c',.42)}
sleeve=mat('sleeve','#f3f3ee',.5); bare=mat('bare','#b9a184',.4,.9); warny=mat('warny','#f4c81f',.45); ivory=mat('ivory','#e9e6da',.38); lamin=mat('lamin','#7d848a',.42,.85); bell=mat('bell','#24272a',.4,.25,bump=.05,bscale=300)
LED={}; SPOT={}
def led(n,x,y,z,r=.62): P=Part('led_'+n); P.cyl(x,y,z,z+.45,r+.28,black,seg=16); P.cyl(x,y,z+.1,z+.75,r,lens,seg=16,r2=r*.8); P.done(); LED[n]=(x,y,z+.75)
# ---------------------------------------------------------------- repeated parts
def screwpart(name,r,m=steel):
    P=Part(name); P.cyl(0,0,0,.7,r,m,seg=18,r2=r*.86); P.box(-r*.82,-.2,.55,r*.82,.2,.74,dark,0); return P
SC=screwpart('scr',1.25); SM=screwpart('scrS',.92)
def screw(x,y,z,big=True): (SC if big else SM).done(x,y,z,rot=(0,random.uniform(0,3.1),0))
PLUG={}
def plug(x,y,z,n,m,up=True,pitch=3,dy=0,tag=''):
    """Pluggable screw terminal: n wires, wire side up or down. x,y is the outer left corner of the edge the wires enter."""
    k=(n,m.name,up,pitch)
    if k not in PLUG:
        s=1 if up else -1; P=Part('plug'); h=7.4; P.box(-.35,min(0,-s*h),0,n*pitch+.35,max(0,-s*h),7.4,m,.35)
        for i in range(n):
            cx=(i+.5)*pitch; P.cyl(cx,-s*4.7,7.3,7.65,1.02,dark,seg=16); P.cyl(cx,-s*4.7,7.5,7.95,.9,steel,seg=16); P.box(cx-.75,-s*4.7-.14,7.8,cx+.75,-s*4.7+.14,8.02,dark,0)
            P.box(cx-.95,min(s*.02,-s*1.7),5.2,cx+.95,max(s*.02,-s*1.7),7.46,dark,0); P.box(cx-1,min(0,s*.06),2.2,cx+1,max(0,s*.06),5,dark,0)
            if i: P.box(i*pitch-.1,min(s*.03,-s*h),7.3,i*pitch+.1,max(s*.03,-s*h),7.44,dark,0)
        PLUG[k]=P
    PLUG[k].done(x,y+dy,z); return [(x+(i+.5)*pitch,y+dy,z+3.6) for i in range(n)]
SLOT=3.6
def sleeve_text(name,x,y,z,L,R):
    me=bpy.data.meshes.new('st'); vs=[]; f=[]; n=8; a=math.pi*.94
    for i in range(n+1):
        th=-a/2+a*i/n
        for q in (0,L): vs.append(v(x+R*math.sin(th),y+q,z+R*math.cos(th)))
    for i in range(n): f.append((2*i,2*i+2,2*i+3,2*i+1))
    me.from_pydata(vs,[],f); u=me.uv_layers.new()
    for pl in me.polygons:
        for li in pl.loop_indices: k=me.loops[li].vertex_index; u.data[li].uv=((k%2),1-(k//2)/n)
    me.materials.append(image_mat(name,.5)); link(bpy.data.objects.new('st',me))
def slot(x,x0): return x0+round((x-x0)/SLOT)*SLOT
def into(p,yd,cols,s=1,tags='',r=.55,bow=None,x0=0):
    """Wires from plug holes into the nearest slots of a duct whose side is at yd"""
    tags=tags.split()+['']*30; n=-1
    for (x,y,z),c in zip(p,cols):
        if c in ' .': continue
        if c=='_': n+=1; [random.uniform(0,1) for _ in range(7)]; continue      # no wire here, the others keep their shape
        n+=1; gap=abs(yd-y); sx=slot(x+random.uniform(-1.6,1.6),x0); b=bow if bow is not None else random.uniform(.6,2.6); zz=z+b*random.uniform(1.2,2.2)
        wire([(x,y-s*1.2,z),(x+random.uniform(-.15,.15),y+s*gap*.22,z+b*.35),(x*.45+sx*.55+random.uniform(-.5,.5),y+s*gap*.62,zz),(sx,yd+s*.6,z+b*.6+random.uniform(-1,1.4)),(sx+random.uniform(-3,3),yd+s*7,z-2)],CU[c],r)
        if tags[n] and gap>7:                      # a printed sleeve, its text runs along the wire
            L=4.6; ya=(y+s*gap*.13) if s>0 else (y-gap*.13-L); P=Part('slv'); P.cyl(x+.05,z+b*.3,ya,ya+L,r+.3,sleeve,axis='y',seg=16); P.done()
            sleeve_text('slv_'+tags[n],x+.05,ya+.1,z+b*.3,L-.2,r+.32)
# ---------------------------------------------------------------- enclosure
def enclosure():
    P=Part('box'); t=1.6
    P.box(0,0,0,W,H,t,paint,.2); P.box(.1,.1,0,t,H-.1,DP-1.4,paint,.1); P.box(W-t,.1,0,W-.1,H-.1,DP-1.4,paint,.1); P.box(.1,H-t,0,W-.1,H-.1,DP-1.4,paint,.1); P.box(.1,.1,0,W-.1,t,DP-1.4,paint,.1)
    l=7
    for a in ((0,H-l,W,H),(0,0,W,l),(0,l,l,H-l),(W-l,l,W,H-l)): P.box(a[0],a[1],DP-1.6,a[2],a[3],DP,paint,.35)
    for a in ((l-1.2,H-l,W-l+1.2,H-l+1.2),(l-1.2,l-1.2,W-l+1.2,l),(l-1.2,l,l,H-l),(W-l,l,W-l+1.2,H-l)): P.box(a[0],a[1],DP-6,a[2],a[3],DP+1.2,paint2,.35)
    P.done()
    Q=Part('back'); Q.box(9,9,5,W-9,H-9,6.6,white,.3); Q.done()
    for x in (14.5,W-14.5):
        for y in (14.5,H-14.5):
            N=Part('nut'); N.cyl(x,y,6.6,7.3,3,zinc,seg=24); N.cyl(x,y,7.3,9.6,2.2,zinc,seg=6,smooth=False); N.cyl(x,y,9.6,11.6,1.05,steel,seg=16); N.done()
    for y in (38,H/2,H-38):                      # hinge halves on the box
        K=Part('hinge'); K.box(W-.4,y-9,DP-9,W+2.2,y+9,DP+1,zinc,.4); K.cyl(W+1.8,DP+3.2,y-9,y+9,2.1,steel,axis='y',seg=20)
        for q in (-3,3): K.box(W-.6,y+q-.15,DP+.6,W+4.2,y+q+.15,DP+5.6,dark,0)
        K.done()
def hduct(y0,x0,x1,h=14):
    P=Part('hduct'); P.box(x0,y0,6.6,x1,y0+h,8.4,duct,.2); P.box(x0+1.4,y0+1.6,8.4,x1-1.4,y0+h-1.6,30,ductin,0)
    n=int((x1-x0)/SLOT)
    for i in range(n):
        a=x0+i*SLOT+.65
        for yy in (y0,y0+h-1.1): P.box(a,yy,8.4,a+2.3,yy+1.1,40,duct,.25,1)
    for yy in (y0,y0+h-1.1): P.box(x0,yy,8.4,x1,yy+1.1,13,duct,0); P.box(x0,yy,37.6,x1,yy+1.1,40.2,duct,.2)
    P.box(x0-.2,y0-.7,39.6,x1+.2,y0+h+.7,42,ductc,.7,3); P.box(x0-.2,y0-.7,36.8,x1+.2,y0-.1,40,ductc,.2); P.box(x0-.2,y0+h+.1,36.8,x1+.2,y0+h+.7,40,ductc,.2); P.done()
def vduct(x0,y0,y1,w=14):
    P=Part('vduct'); P.box(x0,y0,6.6,x0+w,y1,8.4,duct,.2); P.box(x0+1.6,y0+1.4,8.4,x0+w-1.6,y1-1.4,30,ductin,0)
    for i in range(int((y1-y0)/SLOT)):
        a=y0+i*SLOT+.65
        for xx in (x0,x0+w-1.1): P.box(xx,a,8.4,xx+1.1,a+2.3,40,duct,.25,1)
    for xx in (x0,x0+w-1.1): P.box(xx,y0,8.4,xx+1.1,y1,13,duct,0); P.box(xx,y0,37.6,xx+1.1,y1,40.2,duct,.2)
    P.box(x0-.7,y0,39.6,x0+w+.7,y1,42,ductc,.7,3); P.box(x0-.7,y0,36.8,x0-.1,y1,40,ductc,.2); P.box(x0+w+.1,y0,36.8,x0+w+.7,y1,40,ductc,.2); P.done()
def rail(y,x0,x1):
    P=Part('rail'); P.box(x0,y-5,6.8,x1,y+5,7.8,zinc,.1); 
    for s in (-1,1): P.box(x0,y+s*5-.4,6.8,x1,y+s*5+.4,11.2,zinc,.15); P.box(x0,min(y+s*5,y+s*7.4),10.4,x1,max(y+s*5,y+s*7.4),11.3,zinc,.2)
    x=x0+4
    while x<x1-9: P.box(x,y-1.4,7.7,x+7.4,y+1.4,7.92,dark,.05); x+=11.4
    P.done()
# duct frame: x 12-26 and 220-234; y 96-110, 180-194, 268-282
L0,R0=12,220; Y1,Y2,Y3=96,180,268
def ducts():
    vduct(L0,Y1,Y3); vduct(R0,Y1,Y3); hduct(Y1,L0+14.8,R0-.8); hduct(Y2,L0+14.8,R0-.8); hduct(Y3,L0,R0+14)
    for yd in (Y1,Y2,Y3):                      # wires that run inside the ducts, seen through the slots
        for k in range(16): wire([(28,yd+random.uniform(2.6,11),random.uniform(14,33)),(90+random.uniform(-20,20),yd+random.uniform(2.6,11),random.uniform(14,33)),(160+random.uniform(-20,20),yd+random.uniform(2.6,11),random.uniform(14,33)),(218,yd+random.uniform(2.6,11),random.uniform(14,33))],CU[random.choice('RKWWKWKWWKRKA')],.56)
    for x in (L0,R0):
        for k in range(12): wire([(x+random.uniform(2.6,11),98,random.uniform(14,33)),(x+random.uniform(2.6,11),180,random.uniform(14,33)),(x+random.uniform(2.6,11),272,random.uniform(14,33))],CU[random.choice('RKWWKWKWWKRKA')],.56)
# ---------------------------------------------------------------- devices
def jace(x,y):                                  # 80 x 54, CX-9000
    P=Part('jace'); P.profile([(y,9),(y,27),(y+13.6,27),(y+14.6,38),(y+39.4,38),(y+40.4,27),(y+54,27),(y+54,9)],x,x+80,char,.8)
    for yy in (y+2.2,y+50.4):                   # vents
        for i in range(24):
            q=x+3+i*3.2
            if yy>y+20 and (5<q-x<18 or 38<q-x<71): continue
            if yy<y+20 and 28<q-x<68: continue
            P.box(q,yy,26.9,q+2,yy+1.3,27.12,dark,.05)
    for q in (x-2.2,x+79.2):                    # mounting ears
        for yy in (y+6,y+42): P.box(q-1.6,yy,9,q+4.6,yy+6,11.5,black,.5)
    P.box(x+.5,y+14.2,37.9,x+79.5,y+14.5,38.15,dark,0); P.done()
    decal('jace',x+.7,y+14.5,38.12,78.6); decal('jaceTop',x+.8,y+41,27.12,78.4); decal('jaceBot',x+.8,y+.6,27.12,78.4,rough=.5)
    f=78.6/80
    for n,a,b in (('jTXA',56.6,5.6),('jRXA',60.6,5.6),('jTXB',69.1,5.6),('jRXB',73.1,5.6),('jSTAT',58.6,19.9),('jBEAT',63.6,19.9),('jPRI',68.6,19.9),('jSEC',73.6,19.9)): led(n,x+.7+a*f,y+14.5+(26-b)*f,38.1)
    pw=plug(x+6,y+55.6,22,3,blackg); a=plug(x+41,y+55.6+(3 if ALT else 0),22,3,blue,pitch=3.4); c=plug(x+58,y+55.6,22,3,blackg,pitch=3.4); SPOT['jPlug']=(x+46,y+55.6,29)
    into(pw,Y3,'RKG',1,'24V COM GND'); into(a,Y3,'WBA',1,'NET+ NET- SHD',bow=1.4); into(c,Y3,'   ')
    for q,cc in ((34,CU['B']),(48,CU['A'])):     # network jacks and patch cords
        J=Part('rj'); J.box(x+q-4,y-.6,14,x+q+4,y+8,27.6,steel,.4); J.box(x+q-2.9,y-.8,16.2,x+q+2.9,y+.4,25.6,dark,.1); J.box(x+q-2.6,y-6.5,17.4,x+q+2.6,y+1,24.4,mat('rjb','#dfe7ee',.2,trans=.5,ior=1.2),.4); J.box(x+q-2.9,y-9,17,x+q+2.9,y-4.8,24.8,cc,1); J.done(); wire([(x+q,y-7,21),(x+q+.4,y-12,22),(x+q+1,y-18,19)],cc,2.1)
    U=Part('usb'); U.box(x+58.4,y-.2,17,x+65.6,y+6.4,27.5,steel,.3); U.box(x+59.4,y+1.4,27.4,x+64.6,y+4,27.7,dark,.1); U.done()
def u24(x,y):                                   # 62 x 44, CX-U24
    P=Part('u24'); P.profile([(y,9),(y,23),(y+9.4,23),(y+10.2,34),(y+33.8,34),(y+34.6,23),(y+44,23),(y+44,9)],x,x+62,coal,.7)
    for q in (x+8,x+48): P.box(q,y+43.6,10,q+6,y+46.6,14,red,.5); P.box(q,y-2.6,10,q+6,y+.4,14,red,.5)
    P.done(); decal('u24',x+.5,y+10.4,34.12,61)
    f=61/62
    for i,n in enumerate(('uPWR','uBEAT','uTX','uRX')): led(n,x+.5+(37+i*4.4)*f,y+10.4+(24-6.9)*f,34.1)
    top=y+45.4; bot=y-1.4
    into(plug(x+1.6,top,18,2,blackg),Y2,'RK',1,'24V COM'); into(plug(x+9.6,top,18,6,orange),Y2,'WKWKWK',1,'AO1 COM AO2 COM AO3 COM'); into(plug(x+29.4,top,18,6,purple),Y2,'WKWKWK',1,'UI1 COM UI2 COM UI3 COM'); b=plug(x+50.4,top+(3 if ALT else 0),18,3,blue); into(b,Y2,'WBA',1,'NET+ NET- SHD',bow=1.6); SPOT['uPlug']=(x+55,top,26)
    into(plug(x+2.4,bot,18,4,pgray,False),Y1+14,'WKWK',-1,'BI1 COM BI2 COM'); into(plug(x+16,bot,18,9,purple,False),Y1+14,'WKWKWKWK.',-1,'UI4 COM UI5 COM UI6 COM UI7 COM'); into(plug(x+45,bot,18,5,orange,False),Y1+14,'OWOWR',-1,'BO1 C1 BO2 C2 24V')
def t35(x,y):                                   # 54 x 44, CX-T35
    P=Part('t35'); P.profile([(y,9),(y,24),(y+7.4,24),(y+8.2,33),(y+35.8,33),(y+36.6,24),(y+44,24),(y+44,9)],x,x+54,slate,.9)
    for yy,s in ((y,-1),(y+44,1)):
        ya,yb=(y+.5,y+6.9) if s<0 else (y+37.1,y+43.5); P.box(x+1.4,ya,23.8,x+52.6,yb,26,slated,.4)
        for i in range(16 if s<0 else 12):
            cx=x+3.2+i*3.17; cy=ya+3.6 if s<0 else yb-3.6; P.cyl(cx,cy,25.8,26.2,1.2,dark,seg=16); P.cyl(cx,cy,26,26.5,1,steel,seg=16); P.box(cx-.85,cy-.14,26.4,cx+.85,cy+.14,26.6,dark,0); P.box(cx-1.05,(ya-.1 if s<0 else yb-1.4),24.4,cx+1.05,(ya+1.4 if s<0 else yb+.1),26.06,dark,0)
    P.done(); decal('t35',x+.5,y+8.6,33.12,53); f=53/54; dx,dy=x+.5,y+8.6
    B=Part('bezel'); B.box(dx+9.2*f,dy+(28-22)*f,33,dx+35.4*f,dy+(28-3.4)*f,34.4,black,.7,3); B.box(dx+10.3*f,dy+(28-20.9)*f,34.2,dx+34.3*f,dy+(28-4.5)*f,34.55,glass,.15); B.done(); SPOT['screen0']=(dx+10.3*f,dy+(28-4.5)*f,34.55); SPOT['screen1']=(dx+34.3*f,dy+(28-20.9)*f,34.55)
    K=Part('knob'); kx,ky=dx+40.7*f,dy+(28-12.6)*f; K.cyl(kx,ky,33,34,4.4,black,seg=40); K.cyl(kx,ky,34,39.6,3.7,slated,seg=40,r2=3.4); K.cyl(kx,ky,39.5,39.9,3.1,mat('knobf','#59646f',.25,.6),seg=40)
    for i in range(22): a=i*math.tau/22; K.cyl(kx+math.cos(a)*3.62,ky+math.sin(a)*3.62,34.4,39,.24,slated,seg=6)
    K.done(); SPOT['knob']=(kx,ky,39.9)
    D=Part('dip'); D.box(dx+2.9*f,dy+(28-16.6)*f,33,dx+6.3*f,dy+(28-4.6)*f,34,red,.25)
    for i in range(6): yy=dy+(28-6-i*1.8)*f; on=i in (0,3); D.box(dx+3.5*f,yy-.55,33.9,dx+5.7*f,yy+.55,34.05,dark,0); q=dx+(3.6 if on else 4.7)*f; D.box(q,yy-.45,34,q+.9,yy+.45,34.7,cream,.1)
    D.done()
    for n,b in (('tTX',8.9),('tRX',12.7),('tPWR',16.5)): led(n,dx+46.6*f,dy+(28-b)*f,33.1)
    pt=[(x+3.2+i*3.17,y+43.6,23.6) for i in range(12)]; pb=[(x+3.2+i*3.17,y+.4,23.6) for i in range(16)]
    into(pt,Y2,'RKWKWKWK..WG',1,'24V COM UI1 COM UI2 COM UI3 COM C1 GND'); into(pb,Y1+14,'WKWKWKWK..YWYWKR',-1,'UI4 COM UI5 COM AO1 COM AO2 COM BO1 C1 BO2 C2 COM 24V'); b=plug(x+42,y+45.6+(3 if ALT else 0),19,3,blue,pitch=3.1); into(b,Y2,'WBA',1,'NET+ NET- SHD',bow=1.6); SPOT['tPlug']=(x+46.6,y+45.6,27)
def f18(x,y):                                   # 60 x 44, CX-F18
    P=Part('f18'); P.profile([(y,9),(y,22),(y+8.4,22),(y+9,35),(y+35,35),(y+35.6,22),(y+44,22),(y+44,9)],x,x+60,lgray,1.4)
    P.box(x+26,y+43.4,9,x+34,y+47,11,mgray,.6); P.done(); decal('f18',x+.8,y+9.4,35.12,58.4); f=58.4/60; dx,dy=x+.8,y+9.4
    for i,n in enumerate(('fPOWER','fFAULT','fSA','fFC','fEOL')): led(n,dx+5.4*f,dy+(26-6.1-i*3.1)*f,35.1)
    for i,n in enumerate((0,0,4)):              # address dials 0-0-4
        cy=dy+(26-6.4-i*5)*f; cx=dx+23.6*f; Q=Part('dial'); Q.box(cx-2.2,cy-2.2,35,cx+2.2,cy+2.2,36,blackg,.3); Q.cyl(cx,cy,36,36.5,1.6,cream,seg=24); a=n*math.tau/10
        for k in range(8): r=k*.18; Q.cyl(cx+math.sin(a)*r,cy+math.cos(a)*r,36.45,36.6,.24 if k<6 else .36,dark,seg=8)
        Q.done()
    top=y+45.4; bot=y-1.4
    into(plug(x+2,top,17,5,blackg),Y2,'WKWKR',1,'BI1 COM BI2 COM 24V'); into(plug(x+18.6,top,17,6,blackg),Y2,'WKWKOW',1,'UI1 COM UI2 COM BO1 C1'); into(plug(x+38.4,top,17,2,blackg),Y2,'RK',1,'24V COM'); b=plug(x+48.6,top+(3 if ALT else 0),17,3,blue); into(b,Y2,'WBA',1,'NET+ NET- SHD',bow=1.6); SPOT['fPlug']=(x+53,top,25)
    into(plug(x+2.6,bot,17,8,pwhite,False),Y1+14,'WKWKWKWK',-1,'UI3 COM UI4 COM UI5 COM UI6 COM'); into(plug(x+28,bot,17,4,pwhite,False),Y1+14,'WKOW',-1,'AO1 COM BO2 C2'); into(plug(x+41.6,bot,17,3,orange,False),Y1+14,'O.W',-1,'BO3 C3'); into(plug(x+51.6,bot,17,2,blackg,False),Y1+14,'RK',-1,'24V COM')
def transformer(x,y):                           # 40 x 56: mounting plate, laminated core, black end bells, leads out of the top
    P=Part('xf'); P.box(x-1,y-1,6.6,x+41,y+57,8.0,zinc,.6)
    P.box(x+3.4,y+7,8,x+36.6,y+50,15,bell,2.4,4)
    for i in range(16): z=15+i*.95; P.box(x+1.6,y+5.4,z,x+38.4,y+51.6,z+.8,lamin,.06,1)
    P.box(x+1.9,y+5.7,15,x+38.1,y+51.3,30.2,coal,0); P.box(x+1.4,y+5.2,30.2,x+38.6,y+51.8,31.6,bell,.9,3); P.box(x+5.0,y+8.0,31.4,x+35.0,y+49.0,45,bell,5.4,7)
    for a in (x+4.3,x+35.7):
        for b in (y+8.1,y+48.9): P.cyl(a,b,31.5,32.0,1.75,zinc,seg=22); P.cyl(a,b,32.0,34.2,1.4,steel,seg=6,smooth=False); P.cyl(a,b,34.2,35.6,.8,steel,seg=14)
    P.done()
    for a in (x+1.7,x+38.3):
        for b in (y+1.2,y+54.8): screw(a,b,8.0,False)
    decal('xf',x+6.2,y+19.2,45.1,27.6)
    B=Part('rst'); B.cyl(x+31.6,y+13.4,44.6,45.6,3.1,zinc,seg=6,smooth=False); B.cyl(x+31.6,y+13.4,45.4,46.6,2.5,blackg,seg=28); B.cyl(x+31.6,y+13.4,46.4,48.6,1.8,red,seg=24,r2=1.6); B.done(); SPOT['reset']=(x+31.6,y+13.4,48.6)
    for i,c in enumerate('KWRK'):
        cx=x+9.8+i*6.8; Q=Part('bsh'); Q.cyl(cx,23,y+51.4,y+53.6,1.9,black,axis='y',seg=18); Q.done()
        wire([(cx,y+51,23),(cx,y+55,23.4),(cx+random.uniform(-.7,.7),y+59.5,26+i%2),(slot(cx,0),Y3+1,25),(slot(cx,0),Y3+8,22)],CU[c],.86)
def breaker(x,y,n,off=False):                   # 9 x 46
    P=Part('cb'); P.profile([(y,9),(y,28),(y+11,28),(y+12,36),(y+34,36),(y+35,28),(y+46,28),(y+46,9)],x+.15,x+8.85,cream,.45)
    for yy in (y+5.5,y+40.5): P.cyl(x+4.5,yy,27.9,28.15,1.9,dark,seg=18)
    for yy in (y+.05,y+44.4): P.box(x+2.4,yy-.2,22,x+6.6,yy+1.7,28.06,dark,.1)
    P.box(x+2.2,y+23.4,35.9,x+6.8,y+33.2,36.15,dark,.3); P.done(); screw(x+4.5,y+5.5,27.9); screw(x+4.5,y+40.5,27.9); decal(n,x+.2,y+11.7,36.12,8.6)
    a=-1 if off else 1; k=Part('tog'); k.profile([(-2.6,-2),(2.6,-2),(2.2,7.5),(-2.2,7.5)],-1.9,1.9,blackg,.4); k.done(x+4.5,y+28.3+a*1.7,35.5,rot=(-a*.42,0,0)); SPOT[n]=(x+4.5,y+28.3,36)
    into([(x+4.5,y+45.6,24.5)],Y3,'R',1,'24V',r=.78); into([(x+4.5,y+.6,24.5)],Y2+14,'R',-1,n.upper(),r=.78)
def relay(x,y):                                 # 15 x 46, socket with a clear plug-in relay
    P=Part('ry'); P.profile([(y,9),(y,20),(y+9,20),(y+10,14),(y+36,14),(y+37,20),(y+46,20),(y+46,9)],x,x+15,blackg,.5); P.done()
    for cx in (x+3.4,x+7.5,x+11.6):
        screw(cx,y+4.4,20,False); screw(cx,y+41.6,20,False)
    I=Part('ryi'); I.box(x+3,y+13,14,x+12,y+21,30,mat('coil','#b9692f',.35,.4),1); I.box(x+3.4,y+23,14,x+5.2,y+33,34,brass,.2); I.box(x+7,y+23,14,x+8.6,y+33,34,brass,.2); I.box(x+2.4,y+21.4,14,x+12.6,y+22.4,32,steel,.1); I.done()
    C=Part('ryc'); C.box(x+1.2,y+11,14,x+13.8,y+35,38,clear,.8); C.done(); led('ry',x+11.2,y+32.6,38,.6)
    into([(q,y+45.4,16.5) for q in (x+3.4,x+7.5,x+11.6)],Y3,'YWK',1,'BO1 C1 COM'); into([(q,y+.6,16.5) for q in (x+3.4,x+7.5,x+11.6)],Y2+14,'OWR',-1,'NO C NC')
def terminals(y):                               # field terminal strip, rail center at y
    def block(m,name,h=28,lev=False):
        P=Part('tb_'+name); P.profile([(-h/2,9),(-h/2,24),(-h/2+7,30),(-3.4,30),(-3.4,34),(3.4,34),(3.4,30),(h/2-7,30),(h/2,24),(h/2,9)],.12,5.88,m,.22)
        for s in (-1,1):
            P.cyl(3,s*7,29.9,30.2,1.75,dark,seg=18); P.cyl(3,s*7,30,30.7,1.5,steel,seg=18); P.box(1.7,s*7-.2,30.5,4.3,s*7+.2,30.8,dark,0)
            P.box(1.3,min(s*11.4,s*(h/2+.1)),20,4.7,max(s*11.4,s*(h/2+.1)),25.6,dark,.1)
        if lev: P.box(.7,-6,33.6,5.3,6,41,blackg,.8,3); P.cyl(3,1.5,40.9,41.4,.75,red,seg=14)
        return P
    g=block(pgray,'g'); b=block(blackg,'b'); hot=block(red,'r'); e=block(green,'e'); k=block(black,'k',28,True); end=Part('end'); end.box(0,-11,9,4.6,11,28,mgray,.6); end.cyl(2.3,0,27.9,28.9,1.7,steel,seg=18)
    x=40; end.done(x,y); x+=5
    F=[]; 
    for i in range(2): (g if i else k).done(x,y); F.append(x+3); x+=6.1
    end.done(x+.3,y); x+=6.2; X=[]
    kinds='ggbrgbgbrgegrbgggbebe'                       # 11, 19 and 21 are ground terminals: they are joined to the rail, and the shields of the cables end on them
    for c in kinds: {'g':g,'b':b,'r':hot,'e':e}[c].done(x,y); X.append(x+3); x+=6
    for i in range(6): xg=X[(10,18,20)[i//2]]; i%=2; yb=Part('stripe'); yb.box(xg-2.9,y-13.6 if i else y+9.4,24.6,xg+2.9,(y-13.6 if i else y+9.4)+4.2,27.6,yellow,.2); yb.done()
    end.done(x+.3,y); decal('strip',X[0]-3,y-1.65,34.15,126)
    top=[(q,y+13.4,22.8) for q in X]; into(top,Y1,'WWKRWKWKRW_WRKWWWK_KG',1,' '.join(str(k+1) for k in range(21))); into([(q,y+13.4,22.8) for q in F],Y1,'KW',1,'L N')
    return F,X
def field(F,X,y):                               # cables from below: jacket, then the separate wires
    groups=[(0,3,'WRK',0,jacketb),(4,4,'WKRG',0,jacketo),(8,4,'RWS.',0,jacketb),(12,4,'RKWG',0,jacketb),(16,4,'WKS.',0,jacketb)]
    for i,(a,n,cols,_,j) in enumerate(groups):
        xs=X[a:a+n]; cx=sum(xs)/n+(-1.5,0,1,-.5,.5)[i]; jt=34+(i%2)*3
        wire([(cx,-60,46),(cx,0,46),(cx,14,46),(cx+.4,26,40),(cx+.2,jt,33)],j,2.7)
        if i in (0,2,3): wire([(cx+.9,-60,48.3),(cx+.9,0,48.3),(cx+.9,14.6,48.3),(cx+1.3,27.3,42.0),(cx+1.1,jt+1.2,35.1)],jackets,.62)
        C=Part('boot'); C.cyl(cx+.2,33.4,jt-1.4,jt+2.4,3.05,black,axis='y',seg=22); C.done()
        for k,(q,c) in enumerate(zip(xs,cols)):
            if c=='.': continue
            off=(k-(n-1)/2)*1.5; wire([(cx+off*.8,jt-1,33+random.uniform(-1,1)),(cx+off*1.5,jt+4.5,34+random.uniform(0,2)),(q+random.uniform(-.4,.4),y-14-3.4,27.5),(q,y-13,22.8),(q,y-11,22.6)],CU[c],.42 if c=='S' else .74)
        o=decal('tag%d'%i,cx-4.4+.2,16.4,49.6,9); Tg=Part('tagb'); Tg.cyl(cx+.1,46,16.2,21.8,3.1,sleeve,axis='y',seg=26); Tg.done()
        G=Part('gland'); G.cyl(cx,46,-9,-1,5.6,black,axis='y',seg=6,smooth=False); G.cyl(cx,46,-15,-8,4.6,black,axis='y',seg=26,r2=5); G.cyl(cx,46,1.6,5.4,5.4,black,axis='y',seg=6,smooth=False); G.done()
    # power: steel conduit on the left
    x=F[0]-6; E=Part('emt'); E.cyl(x,46,-60,-9,5.4,emt,axis='y',seg=32); E.cyl(x,46,-12,-1,7,emt,axis='y',seg=32); E.cyl(x,46,-5,-1.6,8,emt,axis='y',seg=8,smooth=False); E.cyl(x,46,1.6,4.6,7.6,emt,axis='y',seg=8,smooth=False); E.cyl(x,46,4.6,8.4,5.8,emt,axis='y',seg=32); E.cyl(x,46,8.2,8.5,4.6,dark,axis='y',seg=28); E.done()
    for c,ox,tx,ty,tz in (('K',-1.6,F[0],y-13,22.8),('W',1.4,F[1],y-13,22.8)): wire([(x+ox,2,46),(x+ox,14,46),(x+ox+1.5,28,41),(tx-.5,y-20,29),(tx,ty,tz),(tx,ty+2,tz)],CU[c],1.1)
    wire([(x,2,48),(x-1,12,49),(x-3.5,22,44),(27.5,30,32),(26.5,34,20)],CU['G'],1.1)
    B=Part('gbar'); B.box(18,33,8,32.4,72,12,brass,.4); B.box(20,35,6.6,24,39,8,black,.2); B.box(20,66,6.6,24,70,8,black,.2); B.done()
    for i in range(7): screw(25.2,37+i*5.2,12); 
    for i,yy in enumerate((42.2,52.6,63)): wire([(26,yy,13.4),(30.5,yy+1.4,16),(33.6,yy+8,19),(30+i*1.2,Y1-7,20),(slot(30+i*3.6,0),Y1+2,19),(slot(30+i*3.6,0),Y1+8,18)],CU['G'],1)
def divider():
    D=Part('div'); D.box(61.4,9.6,6.6,62.4,55,43,zinc,.15); D.box(62.4,9.6,6.6,68,55,7.6,zinc,.15); [D.cyl(65.4,b,7.5,8.5,1.1,steel,seg=16) for b in (15,49)]; D.done()
def outlet(x,y):                                # 29 x 47 cover, duplex receptacle on a steel box
    P=Part('hbox'); P.box(x+1.5,y+1.5,6.6,x+27.5,y+44.5,31,zinc,1.4,3); P.box(x,y,31,x+29,y+46,32.3,zinc,1.0,3); P.box(x+5.8,y+5.6,32.2,x+23.2,y+40.4,34.6,ivory,1.0,3)
    for cy in (y+13.6,y+32.4):
        P.cyl(x+14.5,cy,34.4,36.2,7.5,ivory,seg=44); P.box(x+10.4,cy+.2,36.1,x+11.3,cy+4.4,36.45,dark,0); P.box(x+17.5,cy-.1,36.1,x+18.4,cy+4.7,36.45,dark,0); P.cyl(x+14.5,cy-3.1,36.1,36.45,1.35,dark,seg=18); P.box(x+13.15,cy-3.1,36.1,x+15.85,cy-1.9,36.45,dark,0)
    P.done(); screw(x+14.5,y+23,34.6,False); [screw(x+14.5,b,32.3,False) for b in (y+3,y+43)]; SPOT['outlet0']=(x,y+46,32); SPOT['outlet1']=(x+29,y,32)
    cx=x+14.5; E=Part('emt2'); E.cyl(cx,20,-80,-9,4.6,emt,axis='y',seg=32); E.cyl(cx,20,-12,-1,6,emt,axis='y',seg=32); E.cyl(cx,20,-5,-1.6,7,emt,axis='y',seg=8,smooth=False); E.cyl(cx,20,1.6,4.2,6.6,emt,axis='y',seg=8,smooth=False); E.cyl(cx,20,4.0,y+2.2,4.8,emt,axis='y',seg=32); E.cyl(cx,20,y-3.2,y+.2,6.4,emt,axis='y',seg=8,smooth=False); E.done()
def screwdriver(x,y,z):                         # the small green pocket screwdriver every tech carries, resting on the duct
    gm=mat('greenie','#1f9a4a',.16,trans=.35,ior=1.4,coat=.6); P=Part('drv'); P.cyl(y,z,x,x+19,2.35,gm,axis='x',seg=8,smooth=False); P.cyl(y,z,x-1.6,x,1.7,gm,axis='x',seg=20,r2=2.2); P.cyl(y,z,x+19,x+21,1.7,gm,axis='x',seg=20,r2=1.3); P.cyl(y,z,x+21,x+46,.82,steel,axis='x',seg=16); P.box(x+45.6,y-.9,z-.28,x+49.4,y+.9,z+.28,steel,.1)
    P.box(x+1,y+2.1,z-.7,x+20,y+2.7,z+.7,steel,.2); P.done()
# ---------------------------------------------------------------- door
AX,AZ=W+1.8,DP+3.2
def door(root):
    """Built closed: hinge at x=0, free edge at x=-W; z from the hinge axis. The outer side is at z=+7."""
    kit.ROOT=root; x0,x1=-W-1.4,-1.2; zf=7; P=Part('door'); P.box(x0,0,zf-1.6,x1,H,zf,paint,.9,3)
    for a in ((x0,0,x0+1.6,H),(x1-1.6,0,x1,H),(x0,0,x1,1.6),(x0,H-1.6,x1,H)): P.box(a[0],a[1],-1.6,a[2],a[3],zf-.4,paint,.5)
    g=7
    for a in ((x0+g,g,x0+g+4,H-g),(x1-g-4,g,x1-g,H-g),(x0+g,g,x1-g,g+4),(x0+g,H-g-4,x1-g,H-g)): P.box(a[0],a[1],zf-5,a[2],a[3],zf-1.4,rubber,1.2,3)
    P.done()
    # outside: plate, latch, warning label
    ox=(x0+x1)/2; decal('plate',ox-59,H-92,zf+1.3,118); Q=Part('plq'); Q.box(ox-59,H-92,zf,ox+59,H-52,zf+1.2,blackg,.5); Q.done()
    for a in (ox-55,ox+55): screw(a,H-72,zf+1.3)
    decal('name1',ox-49,H-122,zf+1.3,98); Q=Part('nm'); Q.box(ox-49,H-122,zf,ox+49,H-105,zf+1.2,blackg,.4); Q.done(); [SM.done(a,H-113.5,zf+1.3) for a in (ox-46,ox+46)]
    K=Part('latch'); K.box(x0+9,H/2-17,zf,x0+22,H/2+17,zf+2.2,black,1.6,3); K.box(x0+12.4,H/2-13,zf+2,x0+18.6,H/2+9,zf+6.4,blackg,1.6,3); K.cyl(x0+15.5,H/2+12.4,zf+2,zf+3.6,2.7,steel,seg=28); K.box(x0+15.1,H/2+10.7,zf+3.5,x0+15.9,H/2+14.1,zf+3.75,dark,0); K.done(); decal('warn',ox-13,34,zf+.12,26)
    # inside: plate, print pocket with the drawings, latch cam
    def inner(n,xc,yb,z,w):
        o=decal(n,0,0,0,w); o.rotation_euler=(0,0,math.pi); o.location=v(xc+w/2,yb,z); return o
    zi=zf-1.7; inner('plate',ox,H-78,zi-1.3,104); Q=Part('plqi'); Q.box(ox-52,H-78,zi-1.2,ox+52,H-78+104*40/118,zi,blackg,.4); Q.done()
    for a in (ox-48,ox+48): s=SC.done(a,H-60.4,zi-1.3); s.rotation_euler=(0,.6,math.pi)
    inner('sheet',ox+8,84,zi-3.4,112).rotation_euler=(0,-.02,math.pi); b=Part('sheets'); b.box(ox-54,80,zi-3.1,ox+58,160,zi-2.6,cream,.05); b.box(ox-62,78,zi-2.4,ox+40,150,zi-1.9,mat('sheetb','#dfe7f1',.6),.05); b.done()
    R=Part('pocket'); R.box(ox-78,30,zi-11,ox+78,108,zi-9.4,mat('pock','#4c5257',.5),.8); R.box(ox-78,30,zi-11,ox+78,32,zi,mat('pock'),.6); R.box(ox-78,30,zi-11,ox-76,108,zi,mat('pock'),.6); R.box(ox+76,30,zi-11,ox+78,108,zi,mat('pock'),.6); R.box(ox-78,102,zi-12.2,ox+78,108,zi-10.6,mat('pockl','#5f666c',.45),.6); R.done()
    inner('data1',ox-82,H-66,zi-.12,38)
    Z=Part('rods')
    for a,b in ((14,H/2-6),(H/2+6,H-14)): Z.box(x0+14.2,a,zi-3.4,x0+16.8,b,zi-2.0,zinc,.4)
    for b in (40,H-40): Z.box(x0+12.2,b-3,zi-4.4,x0+18.8,b+3,zi,zinc,.5)
    Z.done(); C=Part('cam'); C.box(x0+13,H/2-6,zi-3,x0+18,H/2+6,zi,zinc,.6); C.box(x0+4,H/2-2.4,zi-4.6,x0+17,H/2+2.4,zi-3,zinc,.5); C.done()
    kit.ROOT=None
# ---------------------------------------------------------------- build
ox=30
if PASS in ('base','alt'):
    enclosure(); ducts(); rail(229,28,218); rail(145,28,218); rail(68,36,214)
    jace(33,202); transformer(124,203); breaker(174,206,'cb1',ALT); breaker(183.4,206,'cb2',ALT); relay(197,206)
    u24(29,123); t35(95.4,123); f18(154,123)
    F,X=terminals(68); field(F,X,68); divider(); outlet(191,11.5); decal('tapeyA',L0+22,Y1+4.4,42.12,42); decal('tapeyC',140,Y1+4.5,42.12,19); decal('tapeyB',R0-19.5,3.0+58.2,7.0,1) if 0 else None; screwdriver(160,Y1+16.8,40)
    for n,x,y in (('tape0',66,Y3+5),('tape12',60,Y2+5),('tape9',119,Y2+5),('tape4',190,Y2+5)): decal(n,x,y,42.12)
    SPOT.update({'dTopR':(R0+7,Y3+7,42),'dMidR':(R0+7,Y2+7,42),'jDuct':(SPOT['jPlug'][0],Y3+7,42)}); SPOT.update({q+'Duct':(SPOT[q+'Plug'][0],Y2+7,42) for q in 'utf'})
    SPOT.update({'jEdge':(SPOT['jPlug'][0],Y3-1,26),**{q+'Edge':(SPOT[q+'Plug'][0],Y2-1,26) for q in 'utf'}})
    for q,(x,y,w,h,z) in {'jace':(33,202,80,54,38),'u24':(29,123,62,44,34),'t35':(95.4,123,54,44,33),'f18':(154,123,60,44,35),'cbA':(174,206,9,46,36),'cbB':(183.4,206,9,46,36),'xf':(124,203,40,56,45)}.items(): SPOT[q+'0']=(x,y+h,z); SPOT[q+'1']=(x+w,y,z)
elif PASS.startswith('door'):
    e=bpy.data.objects.new('hinge',None); sc.collection.objects.link(e); e.location=v(AX,0,AZ); door(e)
    ang={'doorOpen':102.5,'doorFront':0,'doorBack':180}[PASS]; e.rotation_euler=(0,0,math.radians(ang))
    if PASS=='doorBack': CAMX_=0
# ---------------------------------------------------------------- light, wall shadow, camera
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#e9eaeb'); bg.inputs[1].default_value=float(args.get('sky',1.25))
def area(p,t,size,power,color='#ffffff',sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; l.shape='RECTANGLE'; l.size_y=(sy or size)*S; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler(); return o
back=PASS=='doorBack'; dx=W if back else 0
area((-260+dx,560,620),(110+dx,130,20),260,float(args.get('key',15000)),'#fff6ea'); area((560+dx,330,760),(150+dx,150,20),360,float(args.get('fill',5200)),'#f3f6fa'); area((120+dx,-200,700),(120+dx,140,20),300,2600)
if PASS in ('base','alt'): area((123,276,92),(123,150,10),200,float(args.get('lamp',300)),'#fff6e8',8)        # small lamp under the top edge of the box
c=bpy.data.cameras.new('c'); o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); sc.camera=o
fx,fy,fw,fh=FX,FY,FW,FH; cx,cy=CAMX,CAMY
if PASS=='doorFront': pass
if back: fx=W+1; fw=W+12; fy=-6; fh=H+12; cx=fx+fw/2; cy=fy+fh/2
o.location=v(cx,cy,DP+DIST); o.rotation_euler=(math.pi/2,0,0); c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.lens=36*DIST/fw; c.shift_x=(fx+fw/2-cx)/fw; c.shift_y=(fy+fh/2-cy)/fw; c.clip_end=1000; c.clip_start=1
r=sc.render; r.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.use_adaptive_sampling=True; sc.cycles.adaptive_threshold=.012; sc.cycles.max_bounces=6; sc.cycles.transparent_max_bounces=12; sc.cycles.caustics_reflective=sc.cycles.caustics_refractive=False
r.film_transparent=True; r.resolution_x=PX; r.resolution_y=round(PX*fh/fw); r.image_settings.file_format='PNG'; r.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; sc.view_settings.exposure=float(args.get('ev',0)); r.threads_mode='FIXED'; r.threads=int(args.get('threads',4))
def proj(p):
    k=DIST/(DP+DIST-p[2]); return [round((CAMX+(p[0]-CAMX)*k-FX),2),round(FH-(CAMY+(p[1]-CAMY)*k-FY),2),round(k,4)]
if PASS=='base': json.dump({'frame':[FX,FY,FW,FH],'cam':[CAMX,CAMY,DIST],'axis':[AX,AZ],'led':{k:proj(q) for k,q in LED.items()},'spot':{k:proj(q) for k,q in SPOT.items()}},open(HERE+'out/anchors.json','w'),indent=1)
if 'crop' in args:
    a=[float(q) for q in args['crop'].split(',')]; r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x=a[0]/fw,a[2]/fw; r.border_min_y,r.border_max_y=1-a[3]/fh,1-a[1]/fh
r.filepath=HERE+OUT; import time; t=time.time(); bpy.ops.render.render(write_still=True); print('DONE',PASS,round(time.time()-t,1),'s',len(bpy.data.objects),'objects')
