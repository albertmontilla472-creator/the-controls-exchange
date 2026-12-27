# sheet.py <dir> <out> <name...>: icons big and at real size on light and dark
import sys,glob; from PIL import Image; from finish import one
d,out=sys.argv[1:3]; names=sys.argv[3:]; cols=min(12,len(names)); rows=-(-len(names)//cols); H=190; s=Image.new('RGB',(cols*170,rows*H),'#fff')
from PIL import ImageDraw; g=ImageDraw.Draw(s)
for i,n in enumerate(names):
    x,y=i%cols*170,i//cols*H; g.rectangle((x+85,y,x+170,y+H),fill='#1f2225'); fr=sorted(glob.glob(f'{d}/{n}-*.png'))
    im=one(fr[0],56); mid=one(fr[len(fr)//2],56)
    for k,bg in ((0,'#fff'),(1,'#1f2225')):
        X=x+k*85; L=im.resize((78,78),Image.LANCZOS); s.paste(L,(X+3,y+2),L); L=mid.resize((56,56)); s.paste(L,(X+3,y+84),L)
        for j,w in enumerate((18,20,24)): q=im.resize((w,w),Image.LANCZOS); s.paste(q,(X+4+j*26,y+146),q)
    g.text((x+3,y+174),n,fill='#c22')
s.save(out)
