from geo import *
from pathlib import Path
exec(open('src/layers.py').read().split('def make(t)')[0])
d=data('w');w=8000;h=4000
a=Image.new('I',(w,h))
dr=ImageDraw.Draw(a)
ts=d['territories']['territories']
ps=[smooth(points(v),v['smoothing'])for v in ts]
pal=np.zeros((len(ts)+1,4),np.uint8)
for i,p in sorted(enumerate(ps),key=lambda iv:-abs((iv[1][:,0]*np.roll(iv[1][:,1],1)-iv[1][:,1]*np.roll(iv[1][:,0],1)).sum())):
 dr.polygon(pix(p),fill=i+1)
 pal[i+1,:3]=np.rint(np.array(ts[i]['color'][:3])*255)
 pal[i+1,3]=100
a=np.array(a);land=np.asarray(Image.open('wland.png'))>0
a[~land]=0
# Suppress the old regional geometry wherever either detail sheet supplies the political layer.
master=np.asarray(Image.open('app/data/unified-ids.png'))>0
y,x=np.mgrid[1105:1805,4210:4898]
y1=((y+.5-1105.5)/.09709582).astype(int);x1=((x+.5-4210.15)/.08569352).astype(int)
cover=master[np.clip(y1,0,len(master)-1),np.clip(x1,0,7993)]&(y1<len(master))&(x1<7994)
q=np.asarray(Image.fromarray(cover).convert('L').filter(__import__('PIL.ImageFilter',fromlist=['MaxFilter']).MaxFilter(9)))>0
a[1105:1805,4210:4898][q]=0
edges=((a!=np.roll(a,1,0))|(a!=np.roll(a,1,1)))&(a>0)
res=pal[a];res[edges]=[43,36,35,189]
Image.fromarray(res).save('app/data/context.png',compress_level=7)
print(len(ts),len(np.unique(a))-1)
