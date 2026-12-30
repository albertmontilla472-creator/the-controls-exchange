# into-page.py <marks.json> <app.js of the work folder>: puts new outlines and water lines into the block "Edition 6.71" of the app script
import json,re,sys
d=json.load(open(sys.argv[1])); j=lambda v:json.dumps(v,separators=(',',':'),ensure_ascii=False)
absolute=lambda polys:''.join('M'+'L'.join('%g %g'%(a,b) for a,b in p)+'Z' for p in polys)
marks={k:absolute(v) for k,v in d['marks'].items()}; marks['shaft']='M611 272L716 269L716 1358L611 1364Z'
new={'SIZE=':j(d['size']),'FLOW=':j([f for f in d['flow'] if f[2]!=4.2]),"EDGE=":"'"+absolute(d['edge'])+"'",'OUTLINE=':j(marks),'PART=':j({k:absolute(v) for k,v in d['parts'].items()})}
a=open(sys.argv[2],encoding='utf-8').read(); i=a.index(' // Edition 6.71: a building of six floors'); e=a.index('const MACHINES',i) if 'const MACHINES' in a[i:] else len(a); b=a[i:e]
for k,v in new.items():
    end=r"(?=,FLOW=)" if k=='SIZE=' else r"(?=,EDGE=)" if k=='FLOW=' else r"(?=;\n)"
    b,n=re.subn(r'(?<![A-Za-z])'+k+r'.*?'+end,lambda m:k+v,b,count=1,flags=re.S); assert n==1,k
open(sys.argv[2],'w',encoding='utf-8').write(a[:i]+b+a[e:]); print('ok')
