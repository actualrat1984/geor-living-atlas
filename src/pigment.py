"""Compute print inks and restore unowned lake shore from the terrain channel."""
from layout import *
m=np.memmap('build/refined.bin',dtype='<u2',mode='r+',shape=(9600,13440))
cc=np.array(Image.open('app/data/central-land.png'))>0
z=m[2240+30:2240+1620,3200+940:3200+3150]
z[(z==0)&cc[30:1620,940:3150]]=898
m.flush()
source=np.load('build/mesh.npy',mmap_mode='r')
orig=np.zeros((900,3),dtype=np.uint8)
g=np.memmap('build/g.rgb','u1',mode='r',shape=(4770,3674,3))
c=np.memmap('build/c.rgb','u1',mode='r',shape=(3997,7994,3))
p=np.fromfile('build/paint.rgb',dtype=np.uint8).reshape(-1,3)
a=c[::3,::3];b=g[::3,::3]
for i,q in enumerate(parts):
 if not i:continue
 if i<=10 or i>=250:colors=b[source[4652:9422:3,7382:11056:3]==i]
 else:colors=a[source[2240:6237:3,3200:11194:3]==i]
 orig[i]=np.percentile(colors,57,axis=0)
 hsv=np.array(list(bytes.fromhex(q['fill'][1:])))
 p[i]=np.rint((.53*orig[i]+.47*hsv)*.81+[38,34,28]).clip(0,255)
p[898]=[163,178,117]
orig[898]=orig[249]
# Six contrasting, muted inks for the interior of Orion.
for i,color in {88:'bbbd74',89:'87bc91',90:'ddbb79',91:'6595a4',92:'62a899',93:'bec7a1',94:'96a865',97:'c4ca57',99:'94b06b',51:'8cc567'}.items():
 p[i]=list(bytes.fromhex(color))
p.tofile('build/pigment.rgb');orig.tofile('build/median.rgb')
