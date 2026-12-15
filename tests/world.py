"""Validate the world reference geometry and correspondence with the regional sheet."""
from pathlib import Path
import json,numpy as np,base64
from PIL import Image
root=Path('app/compiled')
world=json.loads((root/'world.json').read_text())
book=json.loads((root/'book.json').read_text())
areas=world['areas']
assert len(areas)==len(set(s['id']for s in areas.values()))==291
assert len(world['labels'])==372
assert areas.keys()==book['world'].keys()
def expand(m):
 a=np.frombuffer(base64.b64decode(m['runs']),'<u2').reshape(-1,2)
 stop=a[:,0].astype('int64');lengths=stop-np.r_[0,stop[:-1]%m['w']]
 assert (lengths>0).all()
 return np.repeat(a[:,1],lengths).reshape((m['h'],m['w']))
Image.MAX_IMAGE_PIXELS=None
for i,m in enumerate(world['sheets']):
 grid=expand(m)
 c=np.bincount(grid.ravel(),minlength=322)
 assert all(a['cells'][i]==c[int(k)]for k,a in areas.items())
 if i:assert not np.any((grid>0)&(np.asarray(Image.open(root/'owners.png'))>0))
 del grid
seen=set();holes=0;loops=0
for k,a in areas.items():
 for j in a['neighbors']:assert int(k) in areas[str(j)]['neighbors']
 for r in a['d'][1:-1].split('ZM'):
  p=r.split();assert len(p)>=3
  loops+=1
  for u,v in zip(p,p[1:]+p[:1]):
   assert u!=v and (u,v) not in seen,(k,u,v)
   seen.add((u,v))
assert not set(d for d,a in book['world'].items()if a['state']=='Unlabelled'and a['doc']>=0)
print('World references verified. 291 area IDs,',loops,'rings and',sum((v,u)in seen for u,v in seen)//2,'paired edges. Zero regional ownership overlaps in the reference grid.')
