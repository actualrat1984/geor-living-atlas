import sys,pickle,re,numpy as np
from PIL import Image,ImageDraw,ImageFont
from godot_var import *
def data(t):return pickle.load(open(t+'.pkl','rb'))
def points(it):
 p=np.array(re.findall(r'Vector2\(\s*([^,]+),\s*([^)]+)\)',it['points']),dtype=float).reshape(-1,2)
 return p+it['position']
def mask(t):
 a=data(t)['mask']['props']['data']
 return np.memmap(t+'.bin',np.uint8,'r',offset=a['data'].offset,shape=(a['height'],a['width'],4))
def rgb(v):return '#%02x%02x%02x'%tuple(round(f*255) for f in v[:3])
def title(s):return ' '.join(s.split())
if __name__=='__main__':
 for t in sys.argv[1:]:
  d=data(t);w,h=map(int,[d['map_width'],d['map_height']])
  m=mask(t);print(t,w,h,len(d['territories']['territories']),len(d['labels']),m.shape,m[0,0],m[h//2,w//2],m[h//4,w//4])
  for k in range(4):print(k,sorted(enumerate(np.bincount(m[::4,::4,k].ravel())),key=lambda a:-a[1])[:6])
  im=Image.fromarray(m[:,:,3]);im.thumbnail((750,660));im.save(t+'mask.png')
  for i,it in enumerate(d['territories']['territories'][:1]):print({k:v for k,v in it.items() if k!='points'})
  with open(t+'.txt','w') as f:
   for mode,l in [('T',d['territories']['territories']),('P',d['paths'])]:
    for i,it in enumerate(l):
     p=points(it)
     if not p.size:continue
     print(mode+str(i),len(p),*np.round(np.r_[p.min(0),p.max(0)]).astype(int),*(k+'='+rgb(v) for k,v in it.items() if 'color' in k and isinstance(v,tuple)),file=f)
   for i,it in enumerate(d['labels']):print(i,title(it['text']),*np.round(it['position']).astype(int),file=f)
