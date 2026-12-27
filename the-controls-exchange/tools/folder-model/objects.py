# The folder icons as real objects, each with one small movement. Own designs. objects.py what=config,services n=12 spp=64 dir=seq
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy; bpy.ops.wm.read_factory_settings(use_empty=True)
import kit; from kit import *; from parts import *
args=dict(a.split('=') for a in sys.argv[1:]); sc=bpy.context.scene; N=int(args.get('n',12)); SPP=int(args.get('spp',48)); W=int(args.get('w',420)); DIR=args.get('dir','seq'); random.seed(3)
M=lambda n,*a,**k: mat('o_'+n,*a,**k)
def ease(t): return t*t*(3-2*t)
def clear():
    for ob in list(bpy.data.objects):
        if not ob.get('keep'): bpy.data.objects.remove(ob)
    kit.CURVES.clear()
def rot(P,verts0,c,deg,axis):
    new=[q for q in P.bm.verts if q not in verts0]; a={'x':'X','y':'Z','z':'Y'}[axis]; sg=-1 if axis=='z' else 1; bmesh.ops.rotate(P.bm,cent=v(*c),matrix=Matrix.Rotation(math.radians(deg)*sg,3,a),verts=new)
steel_=lambda: M('steel','#c3c9cc',.35,.85,bump=.05,bscale=30)
# ---------------------------------------------------------------- the objects; t runs from 0 to 1
def config(t):
    body=M('cab','#b9c1c5',.42,.15,bump=.03,bscale=150); face=M('cabf','#ccd2d5',.4,.12); dk=M('cabd','#565f66',.5,.2); P=Part('cab'); w,d,h=30,38,31
    P.box(-w,0,-d,-w+1.6,2*h+4,0,body,.6); P.box(w-1.6,0,-d,w,2*h+4,0,body,.6); P.box(-w,2*h+2.4,-d,w,2*h+4,0,body,.6); P.box(-w,0,-d,w,2,0,body,.4); P.box(-w,0,-d,w,2*h+4,-d+1.4,body,.4); P.box(-w+1.4,h+1,-d,w-1.4,h+2.6,-.4,dk,0); P.done()
    for k in (0,1):
        o=ease(t)*27 if k==1 else 0; y=2.2+k*(h+.6); P=Part('dr'); P.box(-w+2,y,o-1,w-2,y+h-1,o+1.8,face,.7,3); P.box(-w+3,y+1,o-34,w-3,y+2,o-1,dk,0)
        for s in (-1,1): P.box(s*(w-3.4)-.4,y+1,o-34,s*(w-3.4)+.4,y+h-9,o-1,face,.1); P.box(s*(w-2.6)-.5,y+12,-30,s*(w-2.6)+.5,y+15,o-1,steel_(),.1)
        P.box(-w+3,y+1,o-34.6,w-3,y+h-9,o-34,face,.1); P.box(-9,y+h-13,o+1.8,9,y+h-11.6,o+5.4,steel_(),.5); P.box(-9,y+h-14.6,o+4.6,9,y+h-11.6,o+5.4,steel_(),.4); P.box(-9.4,y+h-15,o+1.7,9.4,y+h-6,o+2.1,dk,.3); P.done()
        decal('plate' if k else 'plate2',-8.6,y+4.2,o+1.95,17.2); P=Part('lh'); 
        for q in ((-9.6,3.4,9.6,4.2),(-9.6,10,9.6,10.8),(-9.6,3.4,-8.8,10.8),(8.8,3.4,9.6,10.8)): P.box(q[0],y+q[1],o+1.8,q[2],y+q[3],o+2.6,steel_(),.2)
        P.done()
        if k: 
            col=[('fy','#e8bc4a'),('fb','#5a8fc0'),('fr','#cf4a3c'),('fg','#5da26b')]
            for i in range(11):
                z=o-4-i*2.7; Q=Part('fo'); m=M(*col[(0,0,1,0,2,0,0,3,0,1,0)[i]],.7); Q.box(-w+4.4,y+2,z,w-4.4,y+h-7.5,z+.7,m,.1); x=-w+7+(i%4)*12; Q.box(x,y+h-7.8,z,x+11,y+h-4.4,z+.7,m,.3); Q.box(x+1.4,y+h-7,z+.72,x+9.6,y+h-5.2,z+.8,M('pap','#f7f6f1',.8),0); Q.done()
    return (0,33,-10),108
def gear(cx,cy,z0,z1,r,n,a0,m,hub,hole=.36,rim=.74):
    P=Part('gear'); k=n*8; out=[]; prof=[(0,0),(.12,0),(.2,1),(.42,1),(.5,0)]
    pts=[]
    for i in range(n):
        for u,h in ((.0,0),(.1,0),(.22,1),(.48,1),(.6,0)): a=a0+(i+u-.35)*math.tau/n; q=r*(.86 if not h else 1.05); pts.append((cx+q*math.cos(a),cy+q*math.sin(a)))
    f=[]; ri=r*rim*.98; A=[P.bm.verts.new(v(x,y,z0)) for x,y in pts]; B=[P.bm.verts.new(v(x,y,z1)) for x,y in pts]; L=len(pts); ang=[math.atan2(y-cy,x-cx) for x,y in pts]; C=[P.bm.verts.new(v(cx+ri*math.cos(a),cy+ri*math.sin(a),z0)) for a in ang]; E=[P.bm.verts.new(v(cx+ri*math.cos(a),cy+ri*math.sin(a),z1)) for a in ang]
    for i in range(L): j=(i+1)%L; f+=[P.bm.faces.new((A[i],A[j],B[j],B[i])),P.bm.faces.new((B[i],B[j],E[j],E[i])),P.bm.faces.new((A[i],C[i],C[j],A[j]))]
    P._finish(f,m); s=[]
    for i in range(L): j=(i+1)%L; s.append(P.bm.faces.new((C[i],E[i],E[j],C[j])))
    P._finish(s,m,True); bmesh.ops.recalc_face_normals(P.bm,faces=f+s); zc=(z0+z1)/2; th=(z1-z0)*.3
    P.cyl(cx,cy,zc-th,zc+th,ri+.2,m,seg=64); P.cyl(cx,cy,z0-.6,z1+.8,r*hole,m,seg=48); P.cyl(cx,cy,z1+.7,z1+3,r*hole*.55,hub,seg=36); P.cyl(cx,cy,z1+2.9,z1+3.6,r*hole*.3,M('bolt','#8c959b',.3,1),seg=6,smooth=False)
    for i in range(5): a=a0+i*math.tau/5; P.cyl(cx+r*.55*math.cos(a),cy+r*.55*math.sin(a),zc+th-.1,zc+th+.12,r*.13,M('hole','#3a4248',.6,.4),seg=28)
    P.done()
def services(t):
    a=(1-(1-t)**2)*math.tau/14*4; steel=M('gst','#a9b2b8',.36,.85,bump=.05,bscale=40); gold=M('gau','#e0a92e',.36,.75,bump=.05,bscale=40); red=M('gre','#cf3a2e',.4,.35); R1,R2,R3=24,15.4,12
    gear(-17,31,-4,4,R1,14,a,steel,gold); d=R1+R2-1.4; b=math.radians(24); x2,y2=-17+d*math.cos(b),31+d*math.sin(b); gear(x2,y2,-3.4,3.4,R2,9,-a*14/9+math.radians(24)+math.pi+math.pi/9*1.02,gold,steel); d=R2+R3-1.2; b=math.radians(-72); x3,y3=x2+d*math.cos(b),y2+d*math.sin(b); gear(x3,y3,-3.4,3.4,R3,7,a*2+math.radians(-72)+math.pi/7*1.6,red,steel)
    P=Part('stand'); m=M('bas','#4c555c',.5,.3); P.box(-46,-1,-13,44,3.2,13,m,1.2,3); 
    for x,y in ((-17,31),(x2,y2),(x3,y3)): P.box(x-3,2,-9.4,x+3,y,-6.6,m,.8); P.cyl(x,y,-9,-3,4,m,seg=30)
    for x in (-41,39): P.cyl(x,8,3,4.2,2,steel,axis='y',seg=6,smooth=False)
    P.done(); return (-1,31,0),108
def drivers(t):
    P=Part('ctl'); w=M('case','#dfe3e4',.42); dk=M('casd','#3b444b',.5); g=M('grn','#2e8a50',.5); P.box(-34,8,-26,24,56,0,w,2,3); P.box(-34.2,48,-22,24.2,56.2,-4,g,.5); P.box(-34.2,7.8,-22,24.2,15,-4,g,.5)
    for i in range(10):
        for y in (56.2,): P.cyl(-30.5+i*5.6,-13,y,y+.5,1.5,steel_(),axis='y',seg=16); P.box(-31.6+i*5.6,y+.4,-13.3,-29.4+i*5.6,y+.6,-12.7,dk,0)
        P.box(-32.4+i*5.6,49.4,-4.1,-28.6+i*5.6,53.4,-3.7,dk,.1); P.box(-32.4+i*5.6,9.6,-4.1,-28.6+i*5.6,13.4,-3.7,dk,.1)
    P.done(); decal('ctl',-30,20,.15,50); r=Part('rail'); r.box(-46,24,-30,40,42,-28,steel_(),.3); r.box(-46,22,-30,40,24.4,-26,steel_(),.3); r.box(-46,41.6,-30,40,44,-26,steel_(),.3); r.done()
    on=t>.72; L=M('ledon','#39d26a',.4,emit=5) if on else M('ledoff','#8fa396',.5); Q=Part('leds'); 
    for i in range(3): Q.cyl(4+i*6,33.2-7,0,.9,1.2,L if i<2 or on else M('ledoff','#8fa396',.5),seg=18)
    Q.done(); P=Part('jack'); z=0; P.box(24,24,-20,31,41,-4,M('jack','#b9c0c4',.35,.8),.5); P.box(30.8,27,-18,31.4,38.6,-6,dk,.1); P.done()
    x=31+(1-ease(min(1,t/.75)))*17; Q=Part('plug'); cl=M('plug','#dfe8ec',.12,trans=.7,ior=1.2); b=M('boot','#2f74c0',.5); Q.box(x-6,28,-17,x+8,37,-7,cl,.5); Q.box(x+6,27,-18,x+18,38,-6,b,1.4,3); Q.box(x-2,37,-14,x+12,38.4,-10,cl,.3)
    for i in range(6): Q.box(x-5.6,28.6,-16+i*1.5,x-1,29,-15.4+i*1.5,M('gol','#d8a636',.3,1),0)
    Q.done(); tube([(x+17,32.5,-12),(x+34,32.5,-12),(x+48,18,-6),(x+52,-6,8),(x+80,-6,30)],b,2.6,12)
    return (3,29,-10),108
def programming(t):
    def blk(x,y,w,h,c,z=0):
        P=Part('bl'); P.box(x,y,z-5,x+w,y+h,z,M('blw','#f3f5f5',.4),1.2,3); P.box(x-.1,y+h-7,z-5.1,x+w+.1,y+h+.1,z+.6,M(*c,.42),1.2,3); P.box(x+3,y+h-4.4,z+.5,x+w*.62,y+h-2.8,z+.75,M('txt','#ffffff',.5),.1)
        for i in range(int((h-9)//5.4)): P.box(x+3,y+h-12-i*5.4,z-.05,x+w*(.55 if i%2 else .7),y+h-10.6-i*5.4,z+.2,M('txg','#a9b2b8',.6),.05)
        P.done()
    blue,brown,green=('b1','#3f78a8'),('b2','#b06c2b'),('b3','#3d8f55'); blk(-47,42,30,21,blue); blk(-47,8,30,21,blue); blk(-6,21,26,32,brown); blk(31,26,20,21,green)
    runs=[[(-17,50,1),(-11,50,1),(-11,41,1),(-6,41,1)],[(-17,16,1),(-11,16,1),(-11,30,1),(-6,30,1)],[(20,36,1),(31,36,1)]]; wm=M('wir','#2e9d57',.35); 
    for q in runs:
        tube(q,wm,.95,3)
        for p in (q[0],q[-1]): P=Part('pin'); P.cyl(p[0],p[1],-1,2.6,2.1,M('pin','#d9a02c',.3,.9),seg=22); P.done()
    def along(q,u):
        L=[math.dist(a,b) for a,b in zip(q,q[1:])]; s=u*sum(L)
        for (a,b),l in zip(zip(q,q[1:]),L):
            if s<=l: return [a[i]+(b[i]-a[i])*s/l for i in range(3)]
            s-=l
        return q[-1]
    gl=M('glow','#ffd84a',.3,emit=9)
    for q,a,b in ((runs[0],0,.55),(runs[1],0,.55),(runs[2],.6,1)):
        u=(t-a)/(b-a)
        if 0<u<1: p=along(q,u); P=Part('pu'); P.cyl(p[0],p[1],-.4,3.4,2.5,gl,seg=24); P.done()
    lit=t>=1; P=Part('lamp'); P.cyl(41,33,.0,1.6,3.6,M('lring','#8b949a',.3,.9),seg=32); P.cyl(41,33,1,2.6,2.7,M('lon','#3ddc6f',.3,emit=4) if lit else M('loff','#6f8a78',.4),seg=32); P.done()
    P=Part('board'); P.box(-54,0,-9,58,70,-6.4,M('brd','#d7dde1',.55),1.4,3); P.done(); return (2,35,-4),122
def building(t):
    P=Part('bld'); wall=M('bw','#c9b7a3',.8,bump=.2,bscale=40); fr=M('bf','#eef0ef',.5); dk=M('bd','#6b747b',.5); w,d,n,h=27,24,5,12.4; P.box(-w-1,0,-d-1,w+1,3,d+1,M('bs','#a7adb0',.7),.4); P.box(-w,3,-d,w,3+n*h,d,wall,.3); P.box(-w-1.2,3+n*h,-d-1.2,w+1.2,3+n*h+2.4,d+1.2,fr,.5); P.box(-14,3+n*h+2.4,-14,4,3+n*h+9,4,M('rtu','#b8c0c4',.4,.5),.6); P.cyl(-5,-5,3+n*h+9,3+n*h+10.6,5.4,dk,axis='y',seg=30)
    P.box(8,3+n*h+2.4,-12,16,3+n*h+6,-2,M('rtu','#b8c0c4',.4,.5),.5)
    for k in range(n):
        y=3+k*h; P.box(-w-.4,y+h-1.4,-d-.4,w+.4,y+h-.2,d+.4,fr,.15)
        if k==0: P.box(-5,y,d-.2,5,y+9.6,d+1.4,M('door','#33414b',.2,.2),.3); P.box(-7,y+9.8,d-.2,7,y+11,d+6,M('rd','#cf3a2e',.45),.4)
        on=t*(n+.8)>=k+.8
        for i in range(6):
            for side in (0,1):
                m=M('won','#ffd98a',.4,emit=2.6) if on and (i*7+k*5+side*3)%6 else M('woff','#5b7586',.12,.3); a=-w+4+i*7.9
                if side==0 and not(k==0 and i in (2,3)): P.box(a,y+3,d,a+5.6,y+9,d+.5,m,.1)
                if side==1 and i<6: b=-d+2.6+i*7.2; P.box(w,y+3,b,w+.5,y+9,b+4.8,m,.1)
    P.done(); g=Part('grd'); g.box(-44,-1.6,-34,44,0,38,M('lawn','#86a86f',.95,bump=.8,bscale=60),1.6,3); g.box(-6,-.2,25,6,.3,38,M('path','#c9c6bd',.9),.1); g.done()
    for x,z,s in ((-36,22,1),(-37,-6,1.15),(36,30,.8)):
        T=Part('tree'); T.cyl(x,z,0,6*s,1*s,M('trunk','#7a5a3e',.8),axis='y',seg=12); T.done(); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3,radius=5.6*s*S,location=v(x,10.4*s,z)); o=bpy.context.object; o.data.materials.append(M('leaf','#4f8a4a',.9,bump=1,bscale=18)); [setattr(p,'use_smooth',True) for p in o.data.polygons]
    return (0,33,0),118
def simulators(t):
    al=M('lal','#c4cacd',.3,.9,bump=.02,bscale=200); dk=M('ldk','#1b1f23',.5); P=Part('lap'); P.box(-40,0,-26,40,3.6,28,al,1.4,4); P.box(-35,3.5,-20,35,3.8,6,dk,.4)
    for r in range(5):
        for k in range(14):
            if r==4 and 3<k<10: continue
            P.box(-34+k*4.9,3.7,-19.2+r*5,-29.7+k*4.9,4.4,-14.8+r*5,M('key','#30363b',.55),.3)
    P.box(-14.6,3.7,.8,14.2,4.4,5.2,M('key','#30363b',.55),.3); P.box(-12,3.5,9.6,12,3.72,25,M('pad','#aeb5b9',.35,.7),.3); P.done(); a=8+ease(t)*98; e=bpy.data.objects.new('lid',None); link(e); e.location=v(0,3.4,-26); e.rotation_euler=(math.radians(-(a-90)),0,0)
    L=Part('lid'); L.box(-40,0,-1.8,40,52,0,al,1.2,3); L.box(-38.4,2.4,-.1,38.4,50.6,.25,dk,.5); L.done(0,0,0,e); s=decal('sheet',-36.6,4,.36,73.2,e); m=MATS['img_sheet'].node_tree; b=next(n for n in m.nodes if n.type=='BSDF_PRINCIPLED'); x=next(n for n in m.nodes if n.type=='TEX_IMAGE')
    if not b.inputs['Emission Color'].links: m.links.new(x.outputs['Color'],b.inputs['Emission Color'])
    b.inputs['Emission Strength'].default_value=.55*max(0,min(1,(t-.45)/.4)); H=Part('hng'); H.cyl(3.4,-26,-26,26,1.5,dk,axis='x',seg=20); H.done(); return (0,24,-6),112
def protocols(t):
    r=M('bus','#cf2f26',.42); P=Part('busp'); P.done; tube([(-54,28,0),(54,28,0)],r,2.4); w=M('case','#dfe3e4',.42); dk=M('casd','#3b444b',.5); g=M('grn','#2e8a50',.5); pos=[(0,1),(-34,-1),(0,-1),(34,-1)]
    def dev(x,up,big,on):
        y0=36 if up>0 else 0; h=24 if up>0 else 18; ww=22 if up>0 else 13; D=Part('dev'); D.box(x-ww,y0,-7,x+ww,y0+h,7,w,1.6,3); yy=y0-1.4 if up>0 else y0+h-1.6; D.box(x-ww*.8,yy,-5,x+ww*.8,yy+3,8,g,.4)
        for i in range(5): D.cyl(x-ww*.6+i*ww*.3,yy+1.5,7.9,8.3,.9,steel_(),seg=12)
        if up>0: D.box(x-14,y0+8,6.9,x+6,y0+19,7.4,M('scr','#22313b',.2),.5)
        L=M('ledon','#39d26a',.4,emit=6) if on else M('ledoff','#8fa396',.5); D.cyl(x+(12 if up>0 else 7.4),y0+(13 if up>0 else 7),6.9,8.2,1.9 if up>0 else 1.7,L,seg=22); D.done(); 
        if up>0: decal('ctl',x-13,y0+8.6,7.5,18.4)
        else: Q=Part('lab'); Q.box(x-9,y0+3,6.9,x+3,y0+11,7.15,M('labw','#f8f8f5',.6),.2); Q.done()
        tube([(x,y0 if up>0 else y0+h,2),(x,28,2)],r,1.5); K=Part('tee'); K.cyl(28,0,x-3.4,x+3.4,3.3,dk,axis='x',seg=26); K.done()
    k=min(3,int(t*3.999)); x_=[0,-34,0,34]
    dev(0,1,1,k==0 and t<.99 or t>=.999)
    for i,x in ((1,-34),(2,0),(3,34)): dev(x,-1,0,(k==i and t<.99) or t>=.999)
    return (0,30,0),124
def wiring(t):
    P=Part('rail'); P.box(-52,20,-14,52,40,-12,steel_(),.3); P.box(-52,17,-14,52,20.4,-9,steel_(),.3); P.box(-52,39.6,-14,52,43,-9,steel_(),.3); P.done(); cols=['#c9ced1','#c9ced1','#3f78b8','#c9ced1','#3d8f55','#c9ced1','#c9ced1']; W_=11.4
    for i,c in enumerate(cols):
        x=-40+i*W_; P=Part('tb'); m=M('tb%s'%c,c,.5); P.box(x,8,-10,x+W_-.7,52,6,m,.9,3); P.box(x+1.6,20,5.8,x+W_-2.3,40,11,m,.8,3)
        for y in (13.4,46.6): P.cyl(x+W_/2-.35,y,5,6.3,3.4,M('tbh','#22282d',.6),seg=26); P.cyl(x+W_/2-.35,y,5.2,6.6,2.9,steel_(),seg=26); a=(0 if (i!=3 or y<20) else t*300)+i*23; rbox_(P,x+W_/2-.35,y,6.7,4.8,.8,.3,M('slot','#2a3035',.7),a)
        P.box(x+2.6,7.6,-5,x+W_-3.3,8.4,1,M('tbh','#22282d',.6),.2); P.done(); Q=Part('num'); Q.box(x+2.2,27,10.9,x+W_-2.9,33,11.2,M('labw','#f8f8f5',.6),.1); Q.done()
        if i in (0,1,2,3,4,5): wm=M('wi%d'%i,['#d2322a','#1f2326','#e9ebeb','#d2322a','#2f8a4a','#e08a2a'][i],.45); xx=x+W_/2-.35; tube([(xx,9,-2),(xx,-2,-2),(xx+(i-2.5)*2.4,-16,4),(xx+(i-2.5)*2.6,-40,4)],wm,1.55,8); F=Part('fer'); F.cyl(xx,-2,3,8,1.9,M('fe','#cf3a2e',.5) if i%2 else M('fe2','#3f78b8',.5),axis='y',seg=16); F.done()
    x=-40+3*W_+W_/2-.35; y=46.6; dz=(1-ease(min(1,t*4)))*5; D=Part('drv'); o=Vector((x,y,6.7+dz)); ax=Vector((0,.0,1)); D.cyl(x,y,6.8+dz,36+dz,1.25,M('blade','#c9ced1',.22,1),seg=20); D.box(x-2.2,y-.3,6.7+dz,x+2.2,y+.3,9+dz,M('blade','#c9ced1',.22,1),.05); red_=M('hnd','#cf2f26',.38); yel=M('hny','#e9b62c',.42)
    lathe_(D,x,y,[(.1,35+dz),(2.4,35+dz),(3.1,38+dz),(2.7,41+dz),(4.8,45+dz),(5.2,60+dz),(4.7,64+dz),(5.1,67+dz),(4.2,70+dz),(.1,70.4+dz)],red_)
    old=set(D.bm.verts)
    for i in range(6): a=math.radians(i*60+t*300); D.box(x+4.7*math.cos(a)-.7,y+4.7*math.sin(a)-.7,46+dz,x+4.7*math.cos(a)+.7,y+4.7*math.sin(a)+.7,60+dz,yel,.3)
    D.done(); return (4,25,12),118
def rbox_(P,cx,cy,cz,sx,sy,sz,m,ang): old=set(P.bm.verts); P.box(cx-sx/2,cy-sy/2,cz-sz/2,cx+sx/2,cy+sy/2,cz+sz/2,m,.05); rot(P,old,(cx,cy,cz),ang,'z')
def lathe_(P,cx,cy,pts,m,seg=40):
    rings=[[P.bm.verts.new(v(cx+r*math.cos(i*math.tau/seg),cy+r*math.sin(i*math.tau/seg),z)) for i in range(seg)] for r,z in pts]; new=[]
    for a,b in zip(rings,rings[1:]):
        for i in range(seg): j=(i+1)%seg; new.append(P.bm.faces.new((a[i],a[j],b[j],b[i])))
    P._finish(new,m,True); bmesh.ops.recalc_face_normals(P.bm,faces=new)
def networks(t):
    k=int(round(t*(N-1))); P=Part('sw'); bk=M('swb','#2b3238',.45,.3); P.box(-50,18,-30,50,34,0,bk,.8,3); P.box(-50,17.9,-.2,50,34.1,.6,M('swf','#3a434a',.4,.3),.3)
    for s in (-1,1): P.box(s*50-(0 if s>0 else 6),18,-3,s*50+(6 if s>0 else 0),34,.6,steel_(),.3)
    rng=random.Random(k*13+1); G=M('ledon','#39d26a',.4,emit=6); A=M('ledam','#ffb52e',.4,emit=6); O=M('ledd','#52605a',.5); port=lambda i,r:(-33+i*6.6,20 if r else 27)
    for r in (0,1):
        for i in range(12):
            x,y=port(i,r); P.box(x-2.5,y,.5,x+2.5,y+4.4,.9,M('por','#0e1114',.7),.1); use=(i*5+r*3)%7<4; P.box(x-2.4,y+4.9,.5,x-.6,y+5.8,.95,(G if rng.random()<.72 or k==N-1 else O) if use else O,0); P.box(x+.6,y+4.9,.5,x+2.4,y+5.8,.95,(A if rng.random()<.4 and k<N-1 else O) if use else O,0)
    P.cyl(-43,28,.4,1.2,1.5,G,seg=20); P.done(); decal('ctl',-48.4,19.2,.8,9) if 0 else None; cols=['#2f74c0','#2f74c0','#e0a92e','#2f74c0','#cf3a2e','#2f74c0']; j=0
    for r in (0,1):
        for i in range(12):
            if (i*5+r*3)%7<4:
                x,y=port(i,r); c=M('pc%d'%(j%6),cols[j%6],.5); j+=1; Q=Part('pl'); Q.box(x-2.1,y+.5,.6,x+2.1,y+3.9,4,M('plug','#dfe8ec',.12,trans=.7,ior=1.2),.3); Q.box(x-2.4,y+.2,3.6,x+2.4,y+4.2,9.4,c,.9,3); Q.done(); dx=(i-5.5)*1.6; tube([(x,y+2.2,9),(x,y+2.2,15+r*3),(x+dx*.4,6-r*4,19+r*3),(x+dx,-26,14)],c,1.25,7)
    return (2,17,-4),124
def projects(t):
    P=Part('cb'); P.box(-20,0,-3,20,62,0,M('clip','#8a5f3c',.6,bump=.1,bscale=14),1.6,3); P.box(-9,57,-.4,9,65,3,steel_(),1.6,3); P.cyl(0,64.4,2.6,3.6,1.8,M('hole','#3a4248',.6,.4),seg=24); P.box(-13,54.6,.4,13,58,2.4,steel_(),.8,3); P.done(); n=min(3,int(t*4.2)-0) if t>.05 else 0; decal('list%d'%max(0,min(3,int(t*3.99))),-17.6,7.6,.4,35.2)
    # rolled drawings and a meter
    R_=Part('roll'); pm=M('plan','#eef4f8',.75); 
    for x,z,r,h in ((31,-16,5.4,66),(41,-10,4.6,58)):
        R_.cyl(x,z,0,h,r,pm,axis='y',seg=36); R_.cyl(x,z,h-.4,h+.15,r*.72,M('plin','#8ba9c0',.8),axis='y',seg=30); R_.cyl(x,z,h*.42,h*.42+2.4,r+.25,M('band','#cf3a2e',.6),axis='y',seg=30)
    R_.done(); y=M('dmm','#e3ab22',.5); D=Part('dmm'); D.box(-46,0,2,-25,38,11,y,2.4,4); D.box(-44.4,1.6,10.6,-26.6,36.4,12,M('dmf','#2b3238',.5),1.4,3); D.cyl(-35.5,14,11.8,14,5.6,M('dmk','#454f56',.5),seg=36); D.box(-36.1,14,13.8,-34.9,19,14.5,M('txt','#ffffff',.5),.1)
    for x,c in ((-40.6,'#1b1f22'),(-35.5,'#cf2f26'),(-30.4,'#1b1f22')): D.cyl(x,4.8,11.8,12.6,1.6,M('j'+c,c,.5),seg=18)
    D.done(); decal('meter',-43.4,24.4,12.15,15.8); return (0,32,0),112
def labs(t):
    on=t>.5; P=Part('lb'); P.box(-46,0,-12,46,3,26,M('wood','#b98a58',.6,bump=.12,bscale=12),1,3); old=set(P.bm.verts); P.box(-44,3,-9,44,58,-6,M('peg','#e6e9ea',.55),1,3); P.done()
    for x in (-34,34): Q=Part('br'); Q.box(x-1,3,-12,x+1,40,-9,steel_(),.2); Q.box(x-1,2.8,-12,x+1,4,8,steel_(),.2); Q.done()
    C=Part('lc'); C.box(-18,26,-6,18,50,2,M('case','#dfe3e4',.42),1.4,3); C.box(-15,48,-4,15,51,3,M('grn','#2e8a50',.5),.4); C.box(-15,25,-4,15,28,3,M('grn','#2e8a50',.5),.4); C.done(); decal('ctl',-13,30,2.15,26)
    # switch at the left, lamp at the right, both wired to the controller
    H=Part('sw'); H.box(-39,28,-6,-25,46,-1,steel_(),.5); H.cyl(-32,37,-1.2,.6,3.2,M('nut','#8c959b',.3,1),seg=6,smooth=False); old=set(H.bm.verts); H.cyl(-32,37,0,8,1.15,M('lev','#d5dadd',.2,1),seg=18,r2=1.7); rot(H,old,(-32,37,0),-26+52*ease(min(1,t*2)),'x'); H.done(); L=Part('lamp'); L.cyl(32,37,-6,-2,6.4,M('lring','#8b949a',.3,.9),seg=36); L.done()
    bpy.ops.mesh.primitive_uv_sphere_add(segments=36,ring_count=20,radius=5*S,location=v(32,37,-1.6)); o=bpy.context.object; o.data.materials.append(M('bon','#ff5a3c',.25,emit=5) if on else M('boff','#8f2a22',.2,coat=.5)); [setattr(p,'use_smooth',True) for p in o.data.polygons]
    tube([(-32,28,-4),(-32,14,-3),(-9,14,-3),(-9,25,-1)],M('w1','#d2322a',.45),1.1,6); tube([(9,25,-1),(9,14,-3),(32,14,-3),(32,30.6,-4)],M('w2','#1f2326',.45),1.1,6); T_=Part('tr'); T_.box(-7,6,-6,7,13,1,M('trf','#59636b',.5,.3),.6); T_.done(); return (0,29,4),112
def standard(t):
    a=ease(t)*158; cov=M('cov','#8e1f1a',.5,bump=.08,bscale=60); pg=M('pge','#f4f1e6',.85); w,h,d=36,48,8; e=bpy.data.objects.new('bk',None); link(e); e.location=v(-1,9,8); e.rotation_euler=(math.radians(-36),0,0)
    B_=Part('stand'); wd=M('wood','#b98a58',.6,bump=.12,bscale=12); B_.box(-43,-3.4,-4.6,43,52,-2,wd,1,3); B_.box(-43,-5.4,-4.6,43,-2.6,11.5,wd,.9,3); B_.done(0,0,0,e); L_=Part('leg'); L_.box(-30,-1,-34,28,2.4,14,wd,1,3); L_.done(); P=Part('bk'); P.box(0,-1,-1.2,w+1,h+1,0,cov,.3); P.box(0,0,0,w-1,h,d,pg,.2)
    for i in range(9): P.box(w-1.2,.2,.5+i*.85,w-.95,h-.2,.7+i*.85,M('pgl','#d6d0bf',.9),0); P.box(.5,-.05,.5+i*.85,w-1.4,.1,.7+i*.85,M('pgl','#d6d0bf',.9),0)
    P.box(-1.2,-1,-1.2,.2,h+1,d+1,cov,.5); P.done(0,0,0,e); decal('page',.2,.2,d+.1,w-1.6,e); f=bpy.data.objects.new('cv',None); link(f,e); f.location=v(-.4,0,d+.6); f.rotation_euler=(0,0,math.radians(-0)); f.rotation_euler=(0,0,math.radians(a)); 
    C=Part('cv'); C.box(0,-1,0,w+1,h+1,1.2,cov,.3); C.done(0,0,0,f); decal('cover',.5,.0,1.35,w-.2,f); I=Part('in'); I.box(.6,0,-.12,w-.4,h,0,pg,0); I.done(0,0,0,f); R_=Part('rib'); R_.box(8,-9,d-.2,10.4,2,d+.3,M('ribb','#d9a92f',.5),.05); R_.done(0,0,0,e)
    S_=Part('desk'); S_.box(-46,-2.4,-6,46,0,46,M('wood','#b98a58',.6,bump=.12,bscale=12),1,3); S_.done() if 0 else None; return (-2,30,14),118
def host(t):
    k=int(round(t*(N-1))); P=Part('srv'); bk=M('srvb','#343c43',.42,.4); fr=M('srvf','#242a2f',.5,.2); P.box(-50,2,-40,50,40,0,bk,.8,3); P.box(-50.2,1.8,-.4,50.2,40.2,1.2,fr,.5)
    for s in (-1,1): P.box(s*46-2,8,1,s*46+2,34,4.4,steel_(),.9,3)
    rng=random.Random(k*7+3); G=M('ledon','#39d26a',.4,emit=6); B=M('ledbl','#4aa8ff',.4,emit=6); O=M('ledd','#52605a',.5); out=ease(t)*0
    for r in range(3):
        for c in range(4):
            x=-40+c*16; y=6+r*11; P.box(x,y,1,x+15,y+10,2.4,M('bay','#4b555d',.4,.4),.4)
            for i in range(5): P.box(x+1.4,y+1.8+i*1.4,2.3,x+9,y+2.4+i*1.4,2.6,fr,0)
            P.box(x+10.4,y+1.6,2.3,x+13.6,y+8.6,3.2,steel_(),.3); P.cyl(x+3,y+8.9,2.3,2.8,.6,G if rng.random()<.6 or k==N-1 else O,seg=12); P.cyl(x+6,y+8.9,2.3,2.8,.6,B if rng.random()<.5 and k<N-1 else O,seg=12)
    P.box(26,6,1,42,38,2.2,M('vent','#1a1f23',.6),.4)
    for i in range(9): P.box(27.4,8+i*2.4,2.1,40.6,9.2+i*2.4,2.6,fr,.1)
    P.cyl(34,34,2,3.2,2.2,steel_(),seg=26); P.cyl(34,34,3,3.5,1.5,B,seg=22); P.done()
    for x in (-42,42): Q=Part('ft'); Q.box(x-4,-.4,-36,x+4,2.2,-4,M('rub','#1c1f22',.8),.5); Q.done()
    return (0,21,-10),124
def platform(t):
    host(1); u=ease(t); P=Part('lk'); br=M('lok','#e0a92e',.32,.85,bump=.04,bscale=60); x,y,z=20,2,18; P.box(x-14,y,z-5,x+14,y+22,z+5,br,2.6,4); P.cyl(x,y+13,z+4.8,z+5.5,3,M('kh','#2a2420',.6),seg=24); P.box(x-1.1,y+5,z+4.8,x+1.1,y+12,z+5.5,M('kh','#2a2420',.6),.2); P.done(); up=u*7; tube([(x-8,y+16+up*.9,z),(x-8,y+34+up,z),(x+8,y+34+up,z),(x+8,y+(16+up*2.4 if u<.02 else 23+up),z)],M('sh','#d3d9dc',.18,1),2.3,8); return (0,24,-4),124
def station(t):
    k=int(round(t*(N-1))); drivers(1); return (3,29,-10),108
def files(t):
    y=M('fold','#e6b64a',.62,bump=.05,bscale=80); y2=M('fold2','#d9a53a',.62); pm=M('papr','#fbfaf6',.85); u=ease(t); P=Part('fl'); P.box(-38,0,-3,38,50,-1.6,y2,.6,3); P.box(-38,48,-3,-8,57,-1.6,y2,1.6,3); P.done(); decal('plate3',-35,49.4,-1.5,24)
    for i,(x,h,r) in enumerate(((-3,12,-2.2),(3,19,1.6),(-1,8,0))):
        e=bpy.data.objects.new('pg',None); link(e); e.location=v(x,2+h*u*(1-.12*i),-.8+i*1.2); e.rotation_euler=(0,math.radians(r*u),0); Q=Part('pg'); Q.box(-29,0,0,29,46,.35,pm,.05); Q.done(0,0,0,e); decal('sheet%d'%i,-29,0,.45,58,e)
    f=bpy.data.objects.new('fr',None); link(f); f.location=v(0,0,3); f.rotation_euler=(math.radians(8+18*u),0,0); F=Part('fr'); F.box(-39,0,0,39,45,1.4,y,.7,3); F.done(0,0,0,f); decal('fmark',-9,13,1.5,18,f); return (0,34,0),108
def lost(t):
    # the trunk goes on, one controller is gone: its plug hangs free and swings
    r=M('bus','#cf2f26',.42); w=M('case','#dfe3e4',.42); dk=M('casd','#3b444b',.5); g=M('grn','#2e8a50',.5); tube([(-66,46,0),(66,46,0)],r,2.4)
    k=int(round(t*(N-1))); blink=k in (3,4,8,9,13,14)
    for x in (-44,44):
        D=Part('dev'); D.box(x-15,2,-8,x+15,24,8,w,1.6,3); D.box(x-12,22.4,-5,x+12,25.6,9,g,.4)
        for i in range(5): D.cyl(x-9+i*4.5,24,8.9,9.3,.9,steel_(),seg=12)
        D.cyl(x+9,9,7.9,9.2,1.9,M('ledon','#39d26a',.4,emit=6) if x<0 or not blink else M('ledoff','#8fa396',.5),seg=22); D.box(x-10,5,7.9,x+4,14,8.2,M('labw','#f8f8f5',.6),.2); D.box(x-8,8.6,8.2,x+2,9.6,8.3,dk,0); D.done(); tube([(x,25,2),(x,46,2)],r,1.5); K=Part('tee'); K.cyl(46,0,x-3.4,x+3.4,3.3,dk,axis='x',seg=26); K.done()
    K=Part('tee'); K.cyl(46,0,-3.4,3.4,3.3,dk,axis='x',seg=26); K.done(); a=math.radians(17)*math.cos(t*math.tau*1.5)*(1-t)**1.2+math.radians(5); e=bpy.data.objects.new('sw',None); link(e); e.location=v(0,46,2); e.rotation_euler=(0,-a,0)
    before=set(bpy.data.objects); tube([(0,0,0),(0,-17,0)],r,1.5); P=Part('plug'); P.box(-7,-25,-4,7,-16,4,g,.7); 
    for i in (-1,0,1): P.cyl(i*4.4,-20.4,3.9,4.5,1.5,steel_(),seg=18); P.box(i*4.4-1.1,-20.7,4.4,i*4.4+1.1,-20.1,4.7,dk,0); P.box(i*4.4-1.5,-25.2,-2,i*4.4+1.5,-24.6,2,dk,0)
    P.done()
    for o in set(bpy.data.objects)-before:
        if o.parent is None and o is not e: o.parent=e
    F=Part('foot'); c=M('dash','#9aa4ab',.6)
    for i in range(6): F.box(-15+i*5.4,0,-8,-12+i*5.4,.25,-7.2,c,0); F.box(-15+i*5.4,0,7.2,-12+i*5.4,.25,8,c,0)
    for i in range(3): F.box(-15,0,-6.6+i*5.4,-14.2,.25,-3.6+i*5.4,c,0); F.box(14.2,0,-6.6+i*5.4,15,.25,-3.6+i*5.4,c,0)
    F.done(); return (0,26,0),140
def nothing(t):
    # a glass goes over a list and finds an empty line
    P=Part('desk'); P.box(-34,0,-1.6,34,58,0,M('brd2','#c98f4e',.6,bump=.1,bscale=14),1.4,3); P.done(); decal('blank',-30,5,.25,60); u=ease(t); x=-15+30*u+5*math.sin(u*math.pi); y=44-22*u; z=15; e=bpy.data.objects.new('gl',None); link(e); e.location=v(x,y,z); m=M('rim','#cf2f26',.35,.2); s=M('rimm','#d3d9dc',.2,1); G=Part('glass'); G.ring(0,0,-1.6,1.6,13.4,11.4,s) if hasattr(G,'ring') else None
    lathe_(G,0,0,[(11.6,-1.4),(13.4,-1.4),(13.9,0),(13.4,1.4),(11.6,1.4),(11.6,-1.4)],s,64); a=math.radians(-48); G.done(0,0,0,e); L=Part('lens'); lathe_(L,0,0,[(.01,.7),(6,.55),(11.7,0),(6,-.55),(.01,-.7)],M('lens','#eaf6ff',.02,trans=.96,ior=1.12),64); L.done(0,0,0,e)
    h=bpy.data.objects.new('hd',None); link(h,e); h.rotation_euler=(0,-a,0); H=Part('hand'); H.cyl(0,0,13.4,17.4,1.9,s,axis='x',seg=28); H.cyl(0,0,17,20,2.6,s,axis='x',seg=28); H.cyl(0,0,19.8,42,3,m,axis='x',seg=32); H.cyl(0,0,41.8,43.4,2.7,s,axis='x',seg=28); H.done(0,0,0,h); return (4,27,4),100
def saved(t):
    # a card drops into an empty tray with a star on the front
    b=M('tray','#c4ccd0',.42,.2); dk=M('trd','#5c666d',.55); P=Part('tray'); P.box(-32,0,-28,32,2,20,b,.8,3); P.box(-32,0,-28,-29.6,24,20,b,.8,3); P.box(29.6,0,-28,32,24,20,b,.8,3); P.box(-32,0,-28,32,30,-25.8,b,.8,3); P.box(-32,0,18,32,20,20.4,M('trf2','#d5dbde',.42,.12),.8,3); P.box(-29.6,1.9,-25.8,29.6,2.1,18,dk,0); P.done(); decal('star',-10,2.6,20.7,20)
    for i,(z,c) in enumerate(((-20,'#e8bc4a'),(-13,'#5a8fc0'))): Q=Part('dv'); m=M('dv%d'%i,c,.7); Q.box(-28.6,2.2,z,28.6,27,z+.8,m,.1); Q.box(-26+i*18,26.6,z,-9+i*18,32,z+.8,m,.5); Q.done()
    u=1-(1-min(1,t/.8))**2.2; e=bpy.data.objects.new('cd',None); link(e); e.location=v(0,2.6+44*(1-u),2); e.rotation_euler=(math.radians(-5),math.radians(7*(1-u)),0); C=Part('cd'); C.box(-26,0,0,26,30,.6,M('pap','#f7f6f1',.8),.2); C.done(0,0,0,e); decal('card',-26,0,.7,52,e); return (0,24,0),104
def notes(t):
    # a pencil writes the first line
    e=bpy.data.objects.new('nb',None); link(e); e.location=v(0,3,0); e.rotation_euler=(math.radians(-58),0,0); cv=M('cov2','#2f6f9f',.5); pm=M('pap','#f7f6f1',.8); P=Part('nb'); P.box(-27,-1,-2.6,27,62,-1.6,cv,.8,3); P.box(-26,0,-1.6,26,60,0,pm,.3); P.done(0,0,0,e); decal('lines',-26,0,.12,52,e); s=steel_()
    R_=Part('sp')
    for i in range(15): R_.cyl(-23.8+i*3.4,59,-3.4,1.6,.55,s,seg=10); R_.cyl(-23.8+i*3.4,62.2,-3.4,1.6,.55,s,seg=10); R_.box(-24.3+i*3.4,58.6,1.2,-23.3+i*3.4,62.6,2,s,.2)
    R_.done(0,0,0,e); L=[(42.5,34),(36.1,40),(29.7,24)]; tot=sum(w for y,w in L); at=t*tot; W_=Part('ink'); ink=M('ink','#2d4f86',.5); px,py=-20,42.5
    for y,w in L:
        q=max(0,min(w,at)); at-=w
        if q>.3:
            n=max(1,int(q/1.5))
            for i in range(n): x=-20+i*1.5; yy=.75*math.sin(i*2.1)+.5*math.sin(i*1.3+y); W_.box(x,y+yy-.35,.12,x+1.65,y+yy+.35+.5*math.sin(i*1.7),.3,ink,0)
            px,py=-20+q,y
    W_.done(0,0,0,e); p=bpy.data.objects.new('pc',None); link(p,e); p.location=v(px+.4,py,.3); lift=.0; p.rotation_euler=(math.radians(-34),math.radians(33),0)
    K=Part('pen'); lathe_(K,0,0,[(.05,0),(.5,1.6)],M('lead','#2b2f33',.4),18); lathe_(K,0,0,[(.5,1.6),(2.1,7)],M('cone','#e3c08d',.7),18); K.cyl(0,0,7,44,2.15,M('pnc','#e9b22c',.4),seg=6,smooth=False); K.cyl(0,0,44,48,2.2,steel_(),seg=24); K.cyl(0,0,48,52,2.05,M('rubb','#d9767a',.7),seg=24); K.done(0,0,0,p); return (3,24,16),92
OBJ=dict(lost=lost,nothing=nothing,saved=saved,notes=notes,files=files,config=config,services=services,drivers=drivers,programming=programming,building=building,simulators=simulators,protocols=protocols,wiring=wiring,networks=networks,projects=projects,labs=labs,standard=standard,host=host,platform=platform)
# ---------------------------------------------------------------- light, ground that only shows the shadow, camera
def keep(o): o['keep']=1; return o
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); bg.inputs[0].default_value=lin('#eef1f3'); bg.inputs[1].default_value=.75
def area(p,t,size,power,color='#ffffff'):
    l=bpy.data.lights.new('a','AREA'); l.energy=power; l.color=lin(color)[:3]; l.size=size*S; o=keep(bpy.data.objects.new('a',l)); sc.collection.objects.link(o); o.location=v(*p); o.rotation_euler=(v(*t)-v(*p)).to_track_quat('-Z','Y').to_euler()
area((-120,190,150),(0,25,0),90,3400,'#fff4e6'); area((170,90,150),(0,30,0),110,1500,'#e9f2ff'); area((20,150,-120),(0,40,0),80,1500)
g=keep(bpy.data.objects.new('ground',bpy.data.meshes.new('ground'))); g.data.from_pydata([v(-400,-.05,-400),v(400,-.05,-400),v(400,-.05,400),v(-400,-.05,400)],[],[(0,1,2,3)]); sc.collection.objects.link(g); g.is_shadow_catcher=True
c=bpy.data.cameras.new('c'); cam=keep(bpy.data.objects.new('c',c)); sc.collection.objects.link(cam); sc.camera=cam; c.sensor_fit='HORIZONTAL'; c.sensor_width=36; c.clip_end=400
q=sc.render; q.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=SPP; sc.cycles.use_denoising=True; sc.cycles.max_bounces=6; q.film_transparent=True; q.resolution_x=W; q.resolution_y=round(W*2/3); q.image_settings.file_format='PNG'; q.image_settings.color_mode='RGBA'; sc.view_settings.view_transform='Khronos PBR Neutral'; q.threads_mode='FIXED'; q.threads=int(args.get('threads',2))
import time
from bpy_extras.object_utils import world_to_camera_view as wcv
FIT={}
RUN={'drivers':(-60,58,0,60),'networks':(-54,54,-18,36),'wiring':(-56,56,-26,74)}
def fit(name):
    c.lens=100; c.shift_x=c.shift_y=0; X=[]; Y=[]
    for t in (0,.35,.7,1):
        clear(); tgt,wd=OBJ[name](t); yaw,pitch,dist=math.radians(float(args.get('yaw',27))),math.radians(float(args.get('pitch',20))),620; T_=v(*tgt); cam.location=T_+v(dist*math.sin(yaw)*math.cos(pitch),dist*math.sin(pitch),dist*math.cos(yaw)*math.cos(pitch)); cam.rotation_euler=(T_-cam.location).to_track_quat('-Z','Y').to_euler(); bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); lim=RUN.get(name)
        for ob in bpy.data.objects:
            if ob.get('keep') or ob.type not in ('MESH','CURVE'): continue
            o=ob.evaluated_get(dg); me=o.to_mesh(); 
            for p in list(me.vertices)[::max(1,len(me.vertices)//1500)]:
                w_=o.matrix_world@p.co
                if lim:
                    q_=(w_.x/S,w_.z/S)
                    if not(lim[0]<=q_[0]<=lim[1] and lim[2]<=q_[1]<=lim[3]): continue
                u=wcv(sc,cam,w_); X.append(u.x-.5); Y.append((u.y-.5)*q.resolution_y/q.resolution_x)
            o.to_mesh_clear()
    x0,x1,y0,y1=min(X),max(X),min(Y),max(Y); asp=q.resolution_y/q.resolution_x; k=min(.91/(x1-x0),.9*asp/(y1-y0)); FIT[name]=(100*k,(x0+x1)/2*k,(y0+y1)/2*k)
for name in args['what'].split(','):
    fit(name)
    for k in ([int(z) for z in args['frames'].split(',')] if 'frames' in args else range(N)):
        clear(); s0=time.time(); tgt,wd=OBJ[name](k/(N-1)); yaw,pitch,dist=math.radians(float(args.get('yaw',27))),math.radians(float(args.get('pitch',20))),620; T_=v(*tgt); cam.location=T_+v(dist*math.sin(yaw)*math.cos(pitch),dist*math.sin(pitch),dist*math.cos(yaw)*math.cos(pitch)); cam.rotation_euler=(T_-cam.location).to_track_quat('-Z','Y').to_euler(); c.lens=FIT[name][0]; c.shift_x,c.shift_y=FIT[name][1:]; g.hide_render=name in ('wiring','networks','drivers','programming')
        os.makedirs(HERE+DIR,exist_ok=True); q.filepath=HERE+DIR+'/%s-%02d.png'%(name,k); bpy.ops.render.render(write_still=True); print('DONE',name,k,round(time.time()-s0,1),flush=True)
