"""Export the world reference at both source resolutions after relax.cpp.
Political IDs in the published regional layer take precedence throughout.
Use the exact same land and slit corrections as the raster plate renderer.
"""
from geo import *
import base64,csv,json
from collections import defaultdict
from pathlib import Path
Image.MAX_IMAGE_PIXELS=None
exec(open('src/atlas.py').read().split('# Planar boundary walk')[1].split('def setlook')[0].split('\n',1)[1])
from curves import coast_paths
exec(open('src/atlas.py').read().split('# Planar boundary walk')[1].split('def compress')[0].split('\n',1)[1].replace('if z!=v:coords.append','coords.append').replace('def trace(','def full_trace('))
out=Path('app/compiled')
mesh=np.memmap('build/refined.bin',mode='r',dtype='<u2',shape=(9600,13440))
g=json.load(open('build/grid.json'))
regional=np.asarray(Image.open(out/'owners.png'))
assert np.array_equal(np.where(mesh<500,mesh,0),regional)
del regional
x,y,dx,dy=[g[k] for k in ['x','y','sx','sy']]
x1,y1=x+dx*g['w'],y+dy*g['h']
world=np.load('build/ambient.npy')
world[round(y):round(y1),round(x):round(x1)]=0
inset=np.where((mesh>500)&(mesh<=821),mesh-500,0).astype('uint16')
pal=np.load('build/colour.npy')
sets={};sheets=[]
def pin(a,rings,k):
 pts=[p for r in rings for p in r];l,t,r,b=bounds(pts)
 inside=np.pad(a[t:b,l:r]==k,1)
 _,d=nearest((~inside).astype('int32'))
 j,i=np.unravel_index(d.argmax(),d.shape)
 assert inside[j,i] and a[t+j-1,l+i-1]==k
 return (l+i-.5,t+j-.5,float(d[j,i]))
def xy(i,j):return (x+i*dx,y+j*dy)
def make(a,inner):
 h,w=a.shape
 s={'w':w,'h':h,'runs':runs(a),'shapes':{}}
 sheets.append(s)
 def freeze(u,v):
  if inner:return u in (0,w) or v in (0,h)
  return (u in (round(x),round(x1)) and round(y)<=v<=round(y1)) or (v in (round(y),round(y1)) and round(x)<=u<=round(x1))
 curves=coast_paths(a,full_trace,freeze)
 counts=np.bincount(a.ravel())
 for k,rr in trace(a,'regional margin' if inner else 'planet').items():
  i,j,rad=pin(a,rr,k)
  color='#%02x%02x%02x'%tuple((pal[k]*.38+[90,92,56]).astype(int))
  owner=sets.setdefault(k,dict(source=k-1,id='wd-%03d'%(k-1),pin=[],radius=-1,fill=color,cells=[0,0],labels=[],box=[8000,4000,0,0]))
  owner['cells'][int(inner)]=int(counts[k])
  reach=rad**.5*(min(dx,dy) if inner else 1)
  if reach>owner['radius']:owner.update(pin=xy(i,j) if inner else (i,j),radius=round(reach,5))
  box=bounds([p for r in rr for p in r])
  bbox=[*xy(*box[:2]),*xy(*box[2:])] if inner else box
  owner['box']=[op(a1,b1)for op,a1,b1 in zip([min,min,max,max],owner['box'],bbox)]
  s['shapes'][k]=dict(box=box,d=curves[k])
make(world,False);make(inset,True)
labels=json.load(open(out/'labels.json'))
for i,(name,u,v)in enumerate(labels):
 k=int(inset[int((v-y)/dy),int((u-x)/dx)] if x<=u<x1 and y<=v<y1 else world[int(v),int(u)])
 if k:sets[k]['labels'].append(i)
from weld import weld
weld(sheets,sets,g)
from weld import blend_cuts
blend_cuts(sets,g)
neighbors=defaultdict(set)
for a in [world,inset]:
 for u,v in [(a[:-1],a[1:]),(a[:,:-1],a[:,1:])]:
  sel=(u!=v)&(u>0)&(v>0)
  for s,t in zip(u[sel].tolist(),v[sel].tolist()):neighbors[s].add(t);neighbors[t].add(s)
for n,t in sets.items():t['neighbors']=sorted(neighbors[n])
payload=dict(sheets=sheets,areas=sets,labels=labels)
(out/'world.json').write_text(json.dumps(payload,separators=(',',':'),ensure_ascii=False))
print(len(sets),'retained references,',sum(bool(p['labels']) for p in sets.values()),'with label centres')
