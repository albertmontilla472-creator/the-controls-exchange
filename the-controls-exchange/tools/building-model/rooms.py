# Projects the rooms and the places of the names into the picture: rooms.py <crop x0,y0,x1,y1 as fractions of the full frame> <width> <height>
import sys,math,json
S=.1; v=lambda x,y,z:(x*S,-z*S,y*S); dot=lambda a,b:sum(i*j for i,j in zip(a,b)); cross=lambda a,b:(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
unit=lambda a:tuple(i/math.sqrt(dot(a,a)) for i in a); ZF=178; ZB=38; PXO=533; W=PXO+786+12; YAW,PITCH,DIST,WIDE,AR=15,-6,5200,1450,.4
for a in sys.argv[4:]: k,q=a.split('='); globals()[k]=float(q)
CX,CY,WIDE,AR=(globals().get(k,d) for k,d in (('cx',W/2),('cy',196),('wide',WIDE),('ar',AR)))
a,e=math.radians(YAW),math.radians(-PITCH); tgt=v(CX,CY,ZF-60); d=DIST*S; loc=tuple(i+j for i,j in zip(tgt,(-math.sin(a)*math.cos(e)*d,-math.cos(a)*math.cos(e)*d,math.sin(e)*d))); FW=unit(tuple(i-j for i,j in zip(tgt,loc))); RT=unit(cross(FW,(0,0,1))); UP=cross(RT,FW); f=DIST/WIDE
x0,y0,x1,y1=map(float,sys.argv[1].split(','))
def at(x,y,z=ZF): q=tuple(i-j for i,j in zip(v(x,y,z),loc)); z=dot(q,FW); X=.5+f*dot(q,RT)/z; Y=.5-f*dot(q,UP)/z/AR; return [round((X-x0)/(x1-x0),4),round((Y-y0)/(y1-y0),4)]
quad=lambda a,b,c,d:[at(a,d),at(c,d),at(c,b),at(a,b)]
ROOMS=[('air-handler',quad(1,257,519,411),(330,268)),('control-loop',quad(104,322,186,411),(146,404)),('vav-box',quad(1,131,203,245),(102,206)),('mstp-bus',quad(210,131,322,219),(262,143)),('inputs-and-outputs',quad(322,131,445,219),(384,211)),('building-network',quad(452,131,519,219),(494,143)),('hot-water-plant',quad(1,1,519,119),(250,9)),('chilled-water-plant',quad(PXO+1,1,PXO+785,167),(PXO+380,9)),
  ('rooftop-unit',[at(20,494,144),at(62,515,144),at(268,515,144),at(268,480,144),at(272,424,144),at(62,418,144),at(28,449,144)],(322,452))]   # stands on the roof, in front of the plane of the rooms
out={'size':[int(sys.argv[2]),int(sys.argv[3])],'rooms':[{'scene':s,'corners':q,'name':at(*n)} for s,q,n in ROOMS]}
json.dump(out,open('rooms.json','w')); print(json.dumps(out)[:400])
