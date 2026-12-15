from geo import *
from pathlib import Path
import json
out=Path('app/data')
c=np.load('cowners.npy');g=np.load('gowners.npy')
parts=json.load(open('parts.json')); ix={p['name']:i for i,p in enumerate(parts) if i}
X,Y,W,H=4182,2412,3674,4770
G=np.asarray(Image.fromarray(g).resize((W,H),Image.Resampling.NEAREST))
def seq(a):
 j=np.r_[0,np.flatnonzero(a[1:]!=a[:-1])+1]
 return ' '.join(f'{x}·{parts[n]["name"] if n else "-"}' for x,n in zip(j,a[j]))
if __name__=='__main__' and 'show' in sys.argv:
 for y in [2150,2220,2270,2310,2360,2411]:print(y,seq(c[y,X:X+W]))
 for x in [3950,4030,4090,4130,4181]:print(x,seq(c[Y:,x]))
 for x in [0,4,16,38,78,100]:print(x,seq(G[:,x]))
 for y in [2,30,70,130,200]:print(y,seq(G[y]))
 exit()
def join():
 b=c.copy()
 b[Y:,X:X+W]=G[:c.shape[0]-Y]
 # Tie shared county boundaries to their northern continuations using
 # endpoints from the two native label grids. Preserve the outer frontier.
 def link(names,p,q=None):
  ids=[ix[n] for n in names]
  x0=min(x for x,y in p+(q or []))-300;x1=max(x for x,y in p+(q or []))+301
  y0=min(y for x,y in p);yy,xx=np.mgrid[y0:Y,x0+X:x1+X]
  patches=b[y0:Y,x0+X:x1+X]
  def left(line):return (xx-X)<np.interp(yy,[y for x,y in line],[x for x,y in line])
  u=np.isin(patches,ids)
  v=np.where(left(p),ids[0],ids[1])
  if q:v=np.where(left(q),v,ids[-1])
  patches[u]=v[u]
 link(['Lebel','Suslan'],[(65,2360),(79,2384),(104,2395),(111,2412)])
 link(['Suslan','Marshgress','Matelofn'],[(990,2305),(1032,2326),(1125,2349),(1165,2371),(1172,2412)],[(1210,2305),(1240,2321),(1340,2345),(1384,2380),(1384,2412)])
 clip=b[2285:Y,5740:6330]
 clip[clip==ix['Granssat']]=ix['Matelofn']
 link(['Matelofn','Aspenwat'],[(1969,2270),(1932,2297),(1772,2330),(1665,2362),(1641,2412)])
 link(['Aspenwat','Nitread'],[(2210,2310),(2180,2346),(2147,2363),(2134,2412)])
 link(['Nitread','Duvlon'],[(2317,2361),(2284,2379),(2255,2412)])
 link(['Duvlon','Cherryglade'],[(2514,2393),(2550,2400),(2575,2412)])
 # Pinnaport ends at the northern Grimmel sheet edge.
 A=b[2380:Y,7320:7550]; yy,xx=np.mgrid[2380:Y,7320:7550]
 A[(A==ix['Pinnaport'])&(yy>2411-0.0016*(xx-7485)**2)]=ix['Cherryglade']
 # Mulr is within Grimmel. The old western duplicate used to extend into Kimel.
 a=b[Y:3300,4050:X]; a[a==ix['Mulr']]=ix['Kimel']
 yy,xx=np.mgrid[Y:3300,4050:X];r=xx-4050
 def f(xs,ys):return np.interp(r,xs,ys)+Y
 sel=(xx>=4130)&np.isin(a,[ix[n] for n in ['Lebel','Laber','Kimel']])&(yy<2900)
 a[sel]=np.where(yy<f([80,100,132],[295,278,287]),ix['Lebel'],np.where(yy<f([80,100,132],[304,365,401]),ix['Laber'],ix['Kimel']))[sel]
 sel=(yy>2900)&np.isin(a,[ix[n] for n in ['Kimel','Pross','Vennerian Trade Republic']])
 new=np.where(yy>=f([0,40,86,132],[846,839,807,772]),ix['Vennerian Trade Republic'],ix['Kimel'])
 new[(yy>=f([0,71,77,90,120,132],[645,645,616,583,552,545]))&(yy<f([0,71,77,90,120,132],[645,645,662,664,610,577]))]=ix['Pross']
 a[sel]=new[sel]
 # Preserve Cherryglade's off-shore islet. Northwest shelf at the opposite
 # corner carries no colour on the source and has no assigned owner.
 assert np.array_equal(b[Y:,X:X+W],G[:c.shape[0]-Y])
 return b
b=join()
if __name__=='__main__':
 np.save('joined',b)
 print('Lost C entries',set(np.unique(c))-set(np.unique(b)))
 for i in set(np.unique(b))-set(np.unique(c)):print('extra',parts[i]['name'],np.count_nonzero(b==i))
 print('C west',seq(b[Y:,X-1]))
 rng=np.random.default_rng(8)
 colors=rng.integers(35,220,(len(parts),3),dtype=np.uint8); colors[0]=[218,247,254]
 pic=Image.fromarray(colors[b[2040:,3740:]])
 dr=ImageDraw.Draw(pic)
 for i,p in enumerate(parts[1:],1):
  if 'c' in p['source']:
   x,y=p['source']['c'][0]['xy']
   if x<3740 or y<2040:continue
   dr.text((x-3740,y-2040),p['name'],font=ImageFont.load_default(size=34),anchor='mm',fill='white' if b[y,x]==i else 'black',stroke_width=2,stroke_fill='black' if b[y,x]==i else '#f8882a')
 pic.resize((1702,783)).save('result.jpg',quality=94)
