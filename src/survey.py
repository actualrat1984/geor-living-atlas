from geo import *
from pathlib import Path
import json
exec(open('src/layers.py').read().split('def make(t)')[0])
d=data('w');w=8000;h=4000
a=Image.new('I',(w,h))
dr=ImageDraw.Draw(a)
ts=d['territories']['territories']
ps=[smooth(points(v),v['smoothing'])for v in ts]
pal=np.zeros((len(ts)+1,3),np.uint8)
for i,p in sorted(enumerate(ps),key=lambda iv:-abs((iv[1][:,0]*np.roll(iv[1][:,1],1)-iv[1][:,1]*np.roll(iv[1][:,0],1)).sum())):
 dr.polygon(pix(p),fill=i+1)
 pal[i+1]=np.rint(np.array(ts[i]['color'][:3])*255)
a=np.array(a)
land=mask('w')[:,:,3]>round(255*d['water_level']-.5)
a[~land]=0
np.save('build/planetland',land);np.save('build/claims',a.astype(np.uint16));np.save('build/colour',pal)
if __name__=='__main__' and 'scan' in sys.argv:
 def seq(row,n):
  x=np.r_[0,(row[1:]!=row[:-1]).nonzero()[0]+1,len(row)]
  return ' '.join('%d·%s'%(u+n,str(row[u]-1) if row[u] else '-') for u,v in zip(x,x[1:]))
 for y in [995,1025,1055,1065,1085,1098,1105,1110,1493,1500,1510,1520,1530]:
  print(y,seq(a[y,4000:5090],4000))
 for x in [3990,4030,4080,4120,4140,4165,4180,4195,4210,4895,4900,4915,4930,4940,4975,5010,5050]:
  print(x,seq(a[954:1550,x],954))
 for y in [1410,1450,1470,1490,1493,1494,1495,1496,1500,1505,1510,1520,1530,1540]:
  print('coast',y,seq(land[y,4200:4600].astype(int),4200))
