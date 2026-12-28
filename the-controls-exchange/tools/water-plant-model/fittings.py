# Pipe work for the water plants, every measure in inches: insulated and bare pipes with windows, fittings, valves, instruments. Used by plant.py and hot.py.
import kit; from kit import *; from parts import *; from solids import *; from parts import _corner
CLOSED=False; YAW,PITCH=21.0,-8.0; YR=168.0; YT=184.0; SPOT={}; AX={}; WINS=[]
def setup(**k):
    """closed: no windows; yaw, pitch: the camera, so that the windows look at it; yr, yt: underside and top of the roof"""
    globals().update({n.upper():q for n,q in k.items()}); AX.update({'x':(90+PITCH+2,56),'y':(90-YAW,60)})

# ---------------------------------------------------------------- materials
galv=mat('galv','#bcc3c7',.38,.8,bump=.05,bscale=20); galv2=mat('galv2','#a4acb1',.42,.75,bump=.05,bscale=20); steel=mat('steel','#b4babf',.28,1); alu=mat('alu','#d3d8da',.34,.85); dark=mat('dark','#0b0c0d',.8); black=mat('black','#1a1c1e',.5)
wall=mat('wall','#dfe0dc',.9,bump=.12,bscale=60); joint=mat('joint','#cfd0cb',.95); conc=mat('conc','#b9b5ad',.95,bump=.5,bscale=30); stone=mat('stone','#98938a',.95); floor_=mat('floor','#9aa1a4',.38,bump=.04,bscale=30); pad=mat('pad','#c4c1b9',.9,bump=.25,bscale=40); membrane=mat('membrane','#d9dcdc',.8,bump=.08,bscale=16); iso=mat('iso','#e6d9a8',.95,bump=.3,bscale=40); brick=mat('brick','#a4553c',.9,bump=.4,bscale=50); mortar=mat('mortar','#cfc8bb',.95); beamc=mat('beamc','#565c61',.6,.15)
green=mat('green','#2f8a57',.42); shellc=mat('shellc','#8b979f',.42,.12,bump=.03,bscale=60); plate=mat('plate','#6f7b83',.5,.15); foam=mat('foam','#23262a',.9,bump=.35,bscale=60); cutsteel=mat('cutsteel','#c9ced1',.3,.9,bump=.1,bscale=80); inner=mat('inner','#39434a',.6,.2); innerd=mat('innerd','#1b2630',.7); copper=mat('coppert','#c17442',.3,.95); baffle=mat('baffle','#7d878e',.5,.4)
motorm=mat('motorm','#5b6a74',.45,.15,bump=.04,bscale=200); pumpc=mat('pumpc','#34617c',.42,.1); guard=mat('guard','#e07a1c',.45); white=mat('white','#eceeed',.4); lgray=mat('lgray','#d6dadc',.42); lgrayp=mat('lgrayp','#7f8f9a',.42,.12); mgray=mat('mgray','#8d959b',.5); slate=mat('slate','#454f57',.45); red=mat('red','#b3241c',.42); yellow=mat('yellow','#e3b21f',.45); tankc=mat('tankc','#a8322a',.4)
fillm=mat('fillm','#2b3238',.55); fill2=mat('fill2','#414b53',.55); louv=mat('louv','#3a4248',.5); pvcp=mat('pvcp','#cfd6d9',.4); bladec=mat('bladec','#d8dcde',.35,.7); cabinet=mat('cabinet','#dcdfde',.45,.05,bump=.02,bscale=60); cabin=mat('cabin','#c5cbce',.45,.4); media=mat('media','#dfe2df',.95,bump=.3,bscale=200); finc=mat('finc','#86aebc',.4,.5); glass=mat('glass','#2c363d',.1)
strapm=mat('strapm','#8f979c',.45,.7); rubb=mat('rubb','#222427',.7); wool=mat('wool','#e2cf8e',.95,bump=.9,bscale=50)
cwire=mat('cwire3','#26292c',.5)
def flashing(x,z,r):
    P=Part('fls'); turned(P,[(r+9,YT+.1),(r+4,YT+1),(r+1.4,YT+9),(r+.6,YT+9.4)],mat('flash','#3b4247',.7),'y',x,z); turned(P,[(r+1.6,YT+7.4),(r+1.9,YT+7.5),(r+1.9,YT+8.5),(r+1.4,YT+8.6)],inox,'y',x,z); P.done()
def boot(x,z,r):
    """Rubber boot with a clamp, for a conduit or a small pipe that comes through the roof"""
    P=Part('boot'); turned(P,[(r+3.4,YT+.1),(r+1.7,YT+.7),(r+.8,YT+3.6),(r+.3,YT+4)],mat('flash','#3b4247',.7),'y',x,z,32); turned(P,[(r+.8,YT+2.9),(r+1.05,YT+3),(r+1.05,YT+3.5),(r+.7,YT+3.6)],inox,'y',x,z,32); P.done()
def roofpad(x,z):
    """Foot of a post on the roof: rubber block, plate and two bolts"""
    P=Part('rpad'); P.box(x-3.4,YT-.1,z-2.6,x+3.4,YT+.6,z+2.6,rubb,.2); P.box(x-2.6,YT+.6,z-2,x+2.6,YT+1,z+2,galvp,.1); [P.cyl(x+a*1.9,z,YT+1,YT+1.6,.42,inox,axis='y',seg=6,smooth=False) for a in (-1,1)]; P.done()
# ---------------------------------------------------------------- pipes: straight pieces can have a window when the plant is opened
def window(p0,p1,r,t,skin):
    """A piece of pipe from p0 to p1 with a window: jacket, insulation and pipe are cut, the inside is dark until the page draws the water"""
    a=0 if p0[0]!=p1[0] else 1; ax='xy'[a]; WINS.append((tuple(p0),tuple(p1),r)); lo,hi=sorted((p0[a],p1[a])); c1,c2=(p0[1],p0[2]) if ax=='x' else (p0[0],p0[2]); m,w=AX[ax]; P=Part('win'); win=(lo+1.2,hi-1.2,m-w,m+w)
    if t: shell(P,r+t-.35,r+t,lo,hi,skin,ax,c1,c2,win,cut=pvc,seg=56); shell(P,r,r+t-.35,lo+.02,hi-.02,wool,ax,c1,c2,(win[0]+.35,win[1]-.35,win[2]+3,win[3]-3),cut=wool,seg=56)
    k=.7 if t else 0; shell(P,r-.42,r,lo+.04,hi-.04,skin if not t else steelp,ax,c1,c2,(win[0]+k,win[1]-k,win[2]+2*k*4,win[3]-2*k*4),inside=innerd,cut=cutsteel,seg=56)
    disc(P,r-.4,lo,lo+.4,innerd,ax,c1,c2); disc(P,r-.4,hi-.4,hi,innerd,ax,c1,c2); P.done()
def pipe(pts,r,t=1.5,skin=None,wins=(),bend=None,seams=36,paint=None):
    """wins: (number of the straight piece, from, to) as distances along it"""
    if CLOSED: wins=()
    q=[Vector(p) for p in pts]; b=bend or (r+t)*2.05
    def solid(line):
        if len(line)<2 or (line[-1]-line[0]).length<.2: return
        l=[tuple(p) for p in line]
        if t: lagged(l,r,t,skin or jack,b,seams,ends=False)
        else:
            tube(l,paint or green,r,b,'pipe',8)
            for a,c,d in _corner(l,b):
                u=(a-c).normalized(); w=(d-c).normalized(); L=b/math.tan(u.angle(w)/2)
                for e in (u,w): band(c+e*(L-.15),e,r,.5,paint or green)
    line=[q[0]]
    for i,(a,c) in enumerate(zip(q,q[1:])):
        d=(c-a).normalized()
        for k,s0,s1 in sorted(w for w in wins if w[0]==i): line.append(a+d*s0); solid(line); window(tuple(a+d*s0),tuple(a+d*s1),r,t,skin or jack if t else (paint or green)); line=[a+d*s1]
        line.append(c)
    solid(line)
def groove(p,d,r):
    P=Part('gc'); P.cyl(0,0,-1.3,1.3,r*1.2,iron,axis='x',seg=40)
    for s in (-1,1): P.box(-1.2,s*r*1.05-.5,-1,1.2,s*(r*1.45),1,iron,.3); P.cyl(0,s*r*1.33,-1.7,1.7,.4,inox,axis='z',seg=8)
    return place(P,p,d,(0,1,.3))
def reducer(p,d,r0,r1,L,m): P=Part('rd'); P.cyl(0,0,0,L,1,m,axis='x',seg=40) if 0 else turned(P,[(r0,0),(r0,.8),(r1,L-.8),(r1,L)],m,'x',0,0); return place(P,p,d)
def check(p,d,r,m=None):
    """Silent check valve between two flanges, arrow on its body"""
    x=Vector(d).normalized(); L=r*.95; flange(Vector(p)-x*L,d,r); flange(Vector(p)+x*L,d,r); P=Part('ck'); turned(P,[(r*1.15,-L),(r*1.42,-L*.4),(r*1.42,L*.4),(r*1.15,L)],m or iron,'x',0,0); return place(P,p,d)
def flexj(p,d,r,L):
    """Rubber expansion joint with two arches and control rods"""
    x=Vector(d).normalized(); flange(Vector(p)-x*L/2,d,r); flange(Vector(p)+x*L/2,d,r); P=Part('ej'); n=24; turned(P,[(r*1.12+r*.26*abs(math.sin(math.tau*k/n)),-L/2+1+(L-2)*k/n) for k in range(n+1)],rubb,'x',0,0)
    for a in (40,160,280): y,z=(r*1.78+1)*math.cos(rad(a)),(r*1.78+1)*math.sin(rad(a)); P.cyl(y,z,-L/2-2,L/2+2,.4,inox,axis='x',seg=8); [P.cyl(y,z,s*L/2-.5,s*L/2+.5,1.1,inox,axis='x',seg=6,smooth=False) for s in (-1,1)]
    return place(P,p,d)
def well(p,out,kind='thermo',s=1.0):
    if kind=='thermo': thermo(p,(math.sin(rad(YAW))*.6,0,1),9,'thermo',s,out)
    elif kind=='gauge': gauge(p,(math.sin(rad(YAW))*.6,0,1),2.7,'pgauge',5,out)
    else: sensor_well(p,out,s*.62)
def cone_stand(x,z,y1,r=1.3):
    P=Part('stand'); P.cyl(x,z,.6,y1,r,galvp,axis='y',seg=20); P.box(x-4,0,z-4,x+4,.7,z+4,galvp,.1); [P.cyl(x+a*3,z+b*3,.7,1.7,.5,inox,axis='y',seg=6,smooth=False) for a in (-1,1) for b in (-1,1)]; P.done()
STRUT=1.9
def channel(a,b,web,slots=True):
    """Slotted strut from a to b; web = the side with the slots"""
    a,b,w=Vector(a),Vector(b),Vector(web); L=(b-a).length; h=STRUT/2; g=.17; P=Part('chn'); P.box(0,h-g,-h,L,h,h,galvp,.03); [P.box(0,-h,s0,L,h,s1,galvp,.03) for s0,s1 in ((-h,-h+g),(h-g,h))]; [P.box(0,-h,s0,L,-h+g,s1,galvp,0) for s0,s1 in ((-h,-h*.42),(h*.42,h))]
    if slots:
        k=1.1
        while k<L-1: P.box(k-.55,h-.05,-.3,k+.55,h+.02,.3,dark,.12,2); k+=2
    return place(P,a,b-a,w)
def strutframe(x,y,z,R):
    """Support made of strut: two posts on base plates, a cross piece, and a clamp around the pipe"""
    s=STRUT; top=y-R-.05; w=7.4; yc=top-s/2; channel((x,yc,z-w-2.4),(x,yc,z+w+2.4),(1,0,0))
    for q in (z-w,z+w):
        channel((x,.5,q),(x,top-s,q),(0,0,1)); P=Part('foot'); P.box(x-3,0,q-3,x+3,.5,q+3,galvp,.1); [P.cyl(x+a*2.2,q+c*2.2,.5,1.3,.45,inox,axis='y',seg=6,smooth=False) for a in (-1,1) for c in (-1,1)]; P.box(x-1.35,.4,q-1.35,x+1.35,4.6,q+1.35,galvp,.15) if 0 else None
        for y0,y1 in ((.4,4.4),(top-s-2.8,top-.2)): P.box(x+s/2,y0,q-.8,x+s/2+.28,y1,q+.8,galvp,.05); [P.cyl(yy,q,x+s/2+.28,x+s/2+.8,.52,inox,axis='x',seg=6,smooth=False) for yy in (y0+.9,y1-.9)]
        P.box(x-1,.45,q+s/2,x+1,3.6,q+s/2+.25,galvp,.05); P.cyl(x,2.4,q+s/2+.25,q+s/2+.75,.5,inox,axis='z',seg=6,smooth=False); P.done()
    P=Part('clm'); turned(P,[(R+.05,x-.75),(R+.42,x-.75),(R+.42,x+.75),(R+.05,x+.75)],galvp,'x',y,z,40); P.box(x-.75,y+R,z-.75,x+.75,y+R+1.9,z-.18,galvp,.05); P.box(x-.75,y+R,z+.18,x+.75,y+R+1.9,z+.75,galvp,.05); P.cyl(x,y+R+1.15,z-1.5,z+1.5,.28,inox,axis='z',seg=10); P.cyl(x,y+R+1.15,z+.75,z+1.3,.55,inox,axis='z',seg=6,smooth=False); P.done()
def strutleg(x,z,y1,y0=0):
    """One short post of strut with a small saddle, for a fitting that stands low above the floor or above the base of its pump. y0 = what it stands on"""
    channel((x,y0+.5,z),(x,y1-.6,z),(0,0,1)); P=Part('leg'); P.box(x-3,y0,z-3,x+3,y0+.5,z+3,galvp,.1); [P.cyl(x+a*2.2,z+c*2.2,y0+.5,y0+1.3,.45,inox,axis='y',seg=6,smooth=False) for a in (-1,1) for c in (-1,1)]; P.box(x-2.6,y1-.6,z-2.6,x+2.6,y1,z+2.6,galvp,.1); P.box(x-1,y0+.45,z+STRUT/2,x+1,y0+3.6,z+STRUT/2+.25,galvp,.05); P.cyl(x,y0+2.4,z+STRUT/2+.25,z+STRUT/2+.75,.5,inox,axis='z',seg=6,smooth=False); P.done()
def trapeze(x,y,z,top):
    strut((x,y-1,z-12),(x,y-1,z+12),1.6); P=Part('tz'); [P.cyl(x,z+s*10.6,y-3,top,.32,galvp,axis='y',seg=8) for s in (-1,1)]; [P.cyl(x,z+s*10.6,y-3,y-2,.8,inox,axis='y',seg=6,smooth=False) for s in (-1,1)]; P.done()
def actuator(p,name,s=1.0,face=True,wire=True):
    """Quarter turn actuator in front of a valve, its scale looks to the viewer"""
    x,y,z=p; w,h=4.3*s,7*s; P=Part('act'); P.cyl(x,y,z-2,z+1,1.2*s,inox,axis='z',seg=14); P.box(x-w,y-h*.55,z,x+w,y+h*.75,z+3.4*s,slate,.6,3); P.box(x-w*.97,y-h*.53,z+3.2*s,x+w*.97,y+h*.73,z+6.6*s,lgray,.7,3); P.cyl(x,y,z+6.4*s,z+7.2*s,3*s,black,axis='z',seg=32); P.cyl(x,y,z+7.1*s,z+7.6*s,2.5*s,white,axis='z',seg=32); P.done(); SPOT[name]=(x,y,z+7.7*s,2.4*s); wire and whip([(x-w,y-h*.4,z+4*s),(x-w-5,y-h*.4-1,z+3*s),(x-w-7,y+8,z-2),(x-w-7,YR if y<YR else y+20,z-6)] if y<YR else [(x-w,y-h*.4,z+4*s),(x-w-4,y-h-4,z+2),(x-w-6,YT+10,z-6),(x-w-6,YT,z-8)],.45,cwire)
def tube_path(pts,r,m=None):
    c=bpy.data.curves.new('tp','CURVE'); c.dimensions='3D'; c.bevel_depth=r*S; c.bevel_resolution=2; c.use_fill_caps=True; c.materials.append(m or galvp); s=c.splines.new('POLY'); s.points.add(len(pts)-1)
    for p,q in zip(s.points,pts): p.co=(*v(*q),1)
    return link(bpy.data.objects.new('tp',c))
# ---------------------------------------------------------------- which part of a line can the camera see
def visible(sc,o,a,b,r_,near):
    """Pieces of the line a-b that the camera sees, tested at the middle and at both sides"""
    dg=bpy.context.evaluated_depsgraph_get(); O=o.location; a,b=Vector(a),Vector(b); u=(b-a).normalized(); L=(b-a).length; side=Vector((0,1,0)) if abs(u.x)>.5 else Vector((1,0,0)); n=max(2,int(L/.35)); ok=[]
    for i in range(n+1):
        good=True
        for k in (-.6,0,.6):
            p=v(*(a+u*(L*i/n)+side*r_*k)); d=(p-O); hit=sc.ray_cast(dg,O,d.normalized()); good&=not hit[0] or (hit[1]-O).length>d.length-near*S
        ok.append(good)
    out=[]; i=0
    while i<=n:
        if ok[i]:
            j=i
            while j<n and ok[j+1]: j+=1
            if j-i>3: out.append([tuple(round(q,2) for q in a+u*(L*i/n)),tuple(round(q,2) for q in a+u*(L*j/n))])
            i=j
        i+=1
    return out
def openings(sc,o,x0,x1,dx,y0,y1,dy,front,near):
    """An opening seen from the camera: columns [x from, x to, [[y from, y to], ..]] where nothing stands in front. front(y) = its depth"""
    dg=bpy.context.evaluated_depsgraph_get(); O=o.location; out=[]; nx=round((x1-x0)/dx); ny=round((y1-y0)/dy)
    for i in range(nx):
        x=x0+dx*(i+.5); s=[]; start=None
        for j in range(ny+1):
            ok=False
            if j<ny: p=v(x,y0+dy*(j+.5),front(y0+dy*(j+.5))); d=p-O; hit=sc.ray_cast(dg,O,d.normalized()); ok=not hit[0] or (hit[1]-O).length>d.length-near*S
            if ok and start is None: start=j
            if not ok and start is not None: s.append([round(y0+dy*start,2),round(y0+dy*j,2)]); start=None
        if out and out[-1][2]==s: out[-1][1]=round(x0+dx*(i+1),2)
        elif s: out.append([round(x0+dx*i,2),round(x0+dx*(i+1),2),s])
        else: out.append([0,0,s])
    return [q for q in out if q[2]]
