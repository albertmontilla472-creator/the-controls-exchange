# close.py <mask.png.json> <tiles.json>: the places of the closeups, for "tower.py tiles=...". Prints the boxes for CLOSE in the app script
# A closeup is a part of the big picture with 8.5 pixels for one inch. The page puts it over the picture while that machine is open.
import json,math,sys
X0,Y0,X1,Y1=json.load(open(sys.argv[1]))['plane']; a,e=math.radians(15),math.radians(6); W,H,PIXELS=192,160,8.5
right=(math.cos(a),-math.sin(a),0); ahead=(math.sin(a)*math.cos(e),math.cos(a)*math.cos(e),-math.sin(e)); up=(right[1]*ahead[2]-right[2]*ahead[1],right[2]*ahead[0]-right[0]*ahead[2],right[0]*ahead[1]-right[1]*ahead[0])
def plane(x,y,z): return [sum(p*q for p,q in zip((x,-z,y),d)) for d in (right,up)]
CEILING={'erv7':756,'erv6':600,'erv1':132}; tiles=[]                       # height of the ceiling below each ventilator
for name,c in CEILING.items():
    q=[plane(x,y,z) for x in (2,160) for y in (c,c+44) for z in (140,178)]; x=(min(p[0] for p in q)+max(p[0] for p in q)-W)/2; top=(min(p[1] for p in q)+max(p[1] for p in q)+H)/2-14
    tiles.append([name,x,top-H,x+W,top,PIXELS]); print(name,[round(v,2) for v in (x-X0,Y1-top,W,H)])
json.dump(tiles,open(sys.argv[2],'w'))
