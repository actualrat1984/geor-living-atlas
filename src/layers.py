from raw import *
import os
def smooth(p,t=.2,closed=True):
 if t<=0 or len(p)<3:return p
 a=p if closed else p[1:-1]
 a0=np.roll(p,1,0) if closed else p[:-2];a1=np.roll(p,-1,0) if closed else p[2:]
 left=a+(a0-a)*t;right=a+(a1-a)*t
 pts=np.array([(1-f)**2*left+2*(1-f)*f*a+f*f*right for f in np.linspace(0,1,8)]).transpose(1,0,2).reshape(-1,2)
 return pts if closed else np.vstack([p[0],pts,p[-1]])
def pix(p):return [tuple(x) for x in np.rint(p).astype(int).tolist()]
def make(t):
 d=data(t)
 size=(int(d['map_width']),int(d['map_height']))
 im=Image.new('I',size);draw=ImageDraw.Draw(im)
 ts=d['territories']['territories'];labels=d['labels']
 poly=[smooth(points(v),v['smoothing']) for v in ts]
 for i,p in sorted(enumerate(poly),key=lambda pair:-abs((pair[1][:,0]*np.roll(pair[1][:,1],1)-pair[1][:,1]*np.roll(pair[1][:,0],1)).sum())):
  draw.polygon(pix(p),fill=i+1)
 a=np.array(im)
 land=np.array(Image.open(t+'land.png'),dtype=bool)
 a[~land]=-1
 out={}
 for i,l in enumerate(labels):
  x,y=np.round(l['position']).astype(int);j=a[y,x]-1
  if j in out or j<0:print(t,i,title(l['text']),j,out.get(j))
  else:out[j]=i
 print('missed',sorted(set(range(len(ts)))-out.keys()))
 print('land without polygons',np.count_nonzero(a==0)/land.sum())
 Image.fromarray((a==0).astype(np.uint8)*255).resize((1400 if t=='c' else 800,700 if t=='c' else 1190),Image.Resampling.BOX).save(t+'gaps.png')
 if t=='g':
  im2=Image.fromarray((a==11).astype(np.uint8)*255)
  dr=ImageDraw.Draw(im2)
  for i,v in enumerate(d['paths']):
   dr.line(pix(points(v)),fill=0,width=5)
  im2.crop((0,0,3600,1300)).save('imp.png')
  im2.crop((0,0,3600,1300)).resize((1404,507)).save('imp2.png')
 np.save(t+'core',a)
for t in 'cg':make(t)
