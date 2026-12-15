"""World fill colours sampled from the corresponding detailed sheet.
Use a guaranteed interior ID for every tiny overview locator.
"""
import numpy as np,json
from pathlib import Path
from PIL import Image
folder=Path('app/data')
parts=json.loads((folder/'places.json').read_text())
for t,file in [('g','grimmel'),('c','central')]:
 a=np.asarray(Image.open(folder/(t+'-ids.png')))
 rgb=np.asarray(Image.open(folder/(file+'.webp')).convert('RGB'))
 shapes=json.loads((folder/(t+'.json')).read_text())['shapes']
 for k,sh in shapes.items():
  i=int(k);part=parts[i]
  if part['home']!=t:continue
  x,y,r,b=sh['box']
  step=max(1,int(((r-x)*(b-y)/40000)**.5))
  mask=a[y:b:step,x:r:step]==i
  colors=rgb[y:b:step,x:r:step][mask]
  if not len(colors):
   colors=rgb[y:b,x:r][a[y:b,x:r]==i]
  med=np.percentile(colors,56,axis=0)
  edge=np.array(list(bytes.fromhex(part['color'][1:])))
  part['fill']='#%02x%02x%02x'%tuple(np.rint(.76*med+.24*edge).astype(int).clip(0,255))
(folder/'places.json').write_text(json.dumps(parts,ensure_ascii=False,indent=2))
world=np.asarray(Image.open(folder/'unified-ids.png'))
m=json.loads((folder/'w.json').read_text())
for i,s in m['shapes'].items():
 x,y,r,b=s['box'];a=world[y:b,x:r]==int(i)
 j,k=np.nonzero(a[::3,::3]);factor=3
 if not len(j):j,k=np.nonzero(a);factor=1
 dist=(j-j.mean())**2+(k-k.mean())**2
 n=dist.argmin()
 px,py=x+int(k[n])*factor,y+int(j[n])*factor
 assert world[py,px]==int(i)
 s['pin']=[px+.5,py+.5]
(folder/'w.json').write_text(json.dumps(m,separators=(',',':')))
