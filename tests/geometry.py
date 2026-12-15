"""Independent checks using only the published data package."""
from pathlib import Path
import base64, csv, json
import numpy as np
from PIL import Image
base=Path(__file__).resolve().parent.parent/'app/data'
def read(file):
 return json.loads((base/file).read_text('utf-8'))
parts=read('places.json')
ids={p['id']:i for i,p in enumerate(parts) if i}
assert len(ids)==len(parts)-1==276
assert all(parts[ids[p['nation']]]['nation']==p['nation'] for p in parts[1:])
print(len(ids),'unique places /',len({p['nation'] for p in parts[1:]}),'shared records including landmark')
reg=list(csv.DictReader((base/'register.csv').open(encoding='utf-8-sig')))
assert [p['id'] for p in parts[1:]]==[r['Stable key'] for r in reg]
def expand(m):
 spans=np.frombuffer(base64.b64decode(m['runs']),dtype='<u2').reshape((-1,2))
 ends=spans[:,0].astype('int64')
 assert (ends<=m['w']).all() and (ends==m['w']).sum()==m['h']
 starts=np.r_[0,ends[:-1]%m['w']]
 assert (ends>starts).all() and ends[-1]==m['w']
 return np.repeat(spans[:,1],ends-starts).reshape(m['h'],m['w'])
def grid(t):
 return np.array(Image.open(base/(t+'-ids.png')))
c=grid('c');g=grid('g');world=grid('unified')
assert c.shape==(3997,7994) and g.shape==(5790,3890)
X,Y,W,H=4182,2412,3674,4770
scaled=np.asarray(Image.fromarray(g).resize((W,H),Image.Resampling.NEAREST))
assert np.array_equal(scaled[:len(c)-Y],c[Y:,X:X+W])
assert np.array_equal(world[:len(c)],c) and np.array_equal(world[Y:,X:X+W],scaled)
assert not (world[len(c):,:X].any() or world[len(c):,X+W:].any())
print('Common cells', (len(c)-Y)*W, 'including coast and sea. Mismatches 0.')
placements={j:(n,x,y) for j,n,x,y,z in read('central-placement.json')[2]}
for j,(n,x,y) in placements.items():assert c[y,x]==n,(j,n,x,y)
for t,actual in [('c',c),('g',g),('w',world)]:
 m=read(t+'.json')
 available=set(np.unique(actual))-{0}
 assert available==set(map(int,m['shapes']))
 if t=='w':
  assert available==set(ids.values())
  for i,shape in m['shapes'].items():
   px,py=map(int,shape['pin']);assert world[py,px]==int(i)
  route=expand(m)
  assert np.array_equal(route>0,world>0)
  assert set(np.unique(route))=={0,1,2}
  for n in [1,2]:
   served=set(np.unique(world[route==n]))
   assert all('cg'[n-1] in parts[k]['maps'] for k in served)
   print('World route','cg'[n-1],len(served),'places')
  for wx,wy,expect in [(4510,1291,1),(4712,1638,2)]:
   x,y,u,v=m['transform']
   assert route[int((wy-y)/v),int((wx-x)/u)]==expect
  continue
 assert np.array_equal(expand(m),actual)
 with Image.open(base/('central.webp' if t=='c' else 'grimmel.webp')) as img:assert img.size==(m['w'],m['h'])
 assert available=={i for i,p in enumerate(parts)if i and t in p['maps']}
 poly=[k for p in parts[1:] for k in p['polygons'].get(t,[])]
 assert sorted(poly)==[i for i in range(256 if t=='c' else 56) if t=='c' or i!=10]
 count=0
 for i,p in enumerate(parts[1:],1):
  for label in p['source'].get(t,[]):
   x,y=label['xy']
   if t=='c' and label['i'] in placements:
    k,x,y=placements[label['i']];assert k==i
   if t=='g' and label['i'] in [17,18]:
    assert actual[y,x]==0 and p['polygons'][t]=={17:[11,12,13,14,15,16,17,33],18:[50,51]}[label['i']]
    continue
   assert actual[y,x]==i,(t,p['name'],x,y,actual[y,x])
   count+=1
 print(t,len(available),'places,',count,'on-land label centres,',actual.size,'cells reproduced by pointer data.')
for x,y,key in [(2035,2430,'pinc-republic'),(983,3469,'elmfer'),(868,3846,'romanium-dwarnov'),(1829,1761,'grimmel-republic'),(1820,3176,'grimmel-republic'),(2612,1178,'limese-league'),(2413,2385,'limese-league')]:
 assert g[y,x]==ids[key]
assert c[2136,1193]==ids['azura']
assert g[1959,470]==0 and c[3605,4654]==0
for name in 'haebeas sylran ryarion eyinor isylver mathn'.split():
 x,y=parts[ids[name]]['source']['c'][0]['xy']
 assert c[y,x]==ids[name] and c[y,x]!=ids['orion']
print('Enclaves, split territories, source polygon coverage, label placement, world routes and pointer masks passed.')

# Validate the actual packaged map independently of the native sheet tests.
base=base.parent/'compiled'
Image.MAX_IMAGE_PIXELS=200000000
m=read('earth.json');L,T=m['L'],m['T']
npk=read('places.json')
assert all(a['id']==b['id'] and (a['nation']==b['nation'] or (a['kind']=='Landmark' and a['nation'] is None)) for a,b in zip(npk[1:],parts[1:]))
z=np.asarray(Image.open(base/'owners.png'))
assert z.shape==(m['h'],m['w'])==(9600,13440)
assert np.array_equal(z,expand(m))
central=z[T:T+3997,L:L+7994]
assert np.array_equal(central>0,(c>0)&(c!=249))
assert not (z==249).any() and '249' not in m['shapes'] and len(m['shapes'])==275
assert set(map(int,m['shapes']))==set(ids.values())-{249}
assert sum(p.get('empire')=='documented' for p in npk[1:])==194
assert sum(p.get('empire')=='inferred' for p in npk[1:])==11
for i,p in enumerate(npk[1:],1):
 if i==249: continue
 for label in p['source'].get('c',[]):
  x,y=label['xy']
  if label['i'] in placements: _,x,y=placements[label['i']]
  assert central[y,x]==i,(i,p['name'],x,y)
for a,b in [(93,91),(93,88),(88,89),(88,91),(89,90),(90,92),(92,91),(97,99),(97,51),(99,51)]:
 sub=central[1870:2380,2450:3900]
 assert any(np.any((sub==a)&(np.roll(sub,s,d)==b)) for d in [0,1] for s in [-1,1]),(a,b)
print('Baoth is outside the ownership grid. Central land and label anchors preserved. Checked ten shared frontiers.')

assert np.array_equal(z[T+Y:T+Y+H,L+X:L+X+W],scaled)
print('Joined 129,024,000 cells. Exact Grimmel ownership and packaged hit data match.')
for i,s in m['shapes'].items():
 x,y=s['pin']
 assert z[int(y),int(x)]==int(i) and s['key']==npk[int(i)]['id']
for side,p1,p2 in [('north',z[T,L:L+7994],z[T-1,L:L+7994]),('west',z[T:T+3997,L],z[T:T+3997,L-1]),('east',z[T:T+3997,L+7994],z[T:T+3997,L+7993]),('south',z[T+3996,L:L+4182],z[T+3997,L:L+4182])]:
 assert np.array_equal(p1,p2)
 print(side,len(p1),'paired edge cells, 0 changes across the crop')
def count(a):
 return sum(np.bincount(row.ravel(),minlength=277) for row in np.array_split(a,32))
diff=count(z)-count(central)-count(scaled[3997-Y:])
assert (diff[1:]>=0).all()
assert sum(diff[1:]>0)==20
for i,p in enumerate(npk[1:],1):
 assert diff[i]==p.get('extension',0)
assert diff[ids['darkne']]>100000 and diff[ids['vennerian-trade-republic']]>500000
print('Verified 20 provisional extensions. Darkne and Venner have',diff[ids['darkne']],diff[ids['vennerian-trade-republic']],'additional cells respectively.')
for j in range(8):
 for i in range(10):
  with Image.open(base/f'tiles/{i}-{j}.webp') as a:
   assert a.size==(1344+4*(i>0)+4*(i<9),1200+4*(j>0)+4*(j<7))
   a.verify()
print('All 80 tile sizes and bleeds passed.')

# The unpainted offshore chain is present in the world terrain mask.
for wx,wy in [(4435.4,1565.5),(4458,1556),(4477.4,1552.9),(4489.6,1549.6)]:
 col=int((wx-m['x'])/m['sx']);row=int((wy-m['y'])/m['sy'])
 assert np.any(z[row-6:row+7,col-6:col+7]==ids['vennerian-trade-republic']),(wx,wy)
print('Sampled provisional offshore groups south of Venner.')

# Every interior vector edge must also occur with endpoints reversed.
from collections import Counter
sh=m['shapes'];a=z
cnt=Counter()
for k,v in sh.items():
 for r in v['d'][1:-1].split('ZM'):
  p=r.split(' ')
  cnt.update(zip(p,p[1:]+p[:1]))
unmatched=[(p,q)for p,q in cnt if (q,p) not in cnt]
print('Vector pairs',len(cnt),'Unpaired edges',len(unmatched))
bad=[]
for p,q in unmatched:
 x,y=[int((float(i)+float(j))*.5) for i,j in zip(p.split(','),q.split(','))]
 if a[y-2:y+3,x-2:x+3].all():bad.append((p,q))
print(len(bad),'not touching unowned terrain',bad[:4])
assert not bad
print("Paired every land-to-land edge with its reverse.")
