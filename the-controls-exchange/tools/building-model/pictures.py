# The pictures for the page: python pictures.py <folder with do no du nu .png> <out folder>
import sys,os; from PIL import Image,ImageChops
src,out=sys.argv[1:3]; os.makedirs(out,exist_ok=True); NAMES={'do':'day-on','du':'day-off','no':'night-on','nu':'night-off'}; BANDS=8; total=0
def save(im,name,q):
    global total; f=os.path.join(out,name); im.save(f,'WEBP',quality=q,method=6,alpha_quality=80); total+=os.path.getsize(f); return os.path.getsize(f)//1024
def soft(im,edge=70):
    """A closeup fades out at its edges, so that it lies on the big picture without a line"""
    W,H=im.size; m=Image.new('L',(W,H)); m.putdata([255*min(edge,x,y,W-1-x,H-1-y)//edge for y in range(H) for x in range(W)]); im.putalpha(ImageChops.multiply(im.getchannel('A'),m)); return im
for s,n in NAMES.items():
    f=src+'/'+s+'.png'
    if not os.path.exists(f): print('no',f); continue
    a=Image.open(f).convert('RGBA'); W,H=a.size; r=[]
    for w,q in ((1100,82),(2200,78)): r.append(save(a.resize((w,round(w*1647.9/1479.5)),Image.LANCZOS),f'tower-{n}-{w}.webp',q))
    for i in range(BANDS): y0,y1=round(H*i/BANDS),round(H*(i+1)/BANDS); r.append(save(a.crop((0,y0,W,y1)).resize((W,round(W*1647.9/1479.5/BANDS))),f'tower-{n}-{i+1}.webp',76))
    c=Image.open(src+'/car-'+s+'.png').convert('RGBA'); r.append(save(c,f'tower-{n}-car.webp',84))
    for k in ('erv7','erv6','erv1'):                          # the closeups
        if os.path.exists(f'{src}/{k}-{s}.png'): r.append(save(soft(Image.open(f'{src}/{k}-{s}.png').convert('RGBA')),f'tower-{k}-{n}.webp',80))
    print(n,r,'KB')
print('total',total//1024,'KB')
