from layout import *
import csv,base64
from collections import defaultdict
chain_code=(open('src/atlas.py').read().split('# Planar boundary walk')[1].split('def setlook')[0].split('\n',1)[1])
exec(chain_code)
exec(chain_code.split('def compress')[0].replace('if z!=v:coords.append','coords.append').replace('def trace(','def full_trace('))
from curves import coast_paths
m=np.memmap('build/refined.bin',mode='r',dtype='<u2',shape=(9600,13440))
original=np.load('build/mesh.npy',mmap_mode='r')
pigment=np.fromfile('build/pigment.rgb',np.uint8).reshape(-1,3)

cfg=json.load(open('build/grid.json'))
L,T=cfg['L'],cfg['T']
k=np.where(m<500,m,0).astype('uint16')
pmap=load('w')
lut=np.array([0]+[2 if p['home']=='g' else 1 for p in parts[1:]],np.uint16)
region=lut[k]
region[T+3997:,L+4182:][k[T+3997:,L+4182:]>0]=2
for s in ['c','g']:
 for i in load(s)['shapes']:assert int(i) in range(1,277)
paths=trace(k,'joined')
assert set(paths)==set(range(1,277))-{249}
coast=coast_paths(k,full_trace)

count=np.bincount(k.ravel())
outside=k.copy()
outside[T:T+3997,L:L+7994]=0
outside[4652:9422,7382:11056]=0
delta_count=np.bincount(outside.ravel(),minlength=277);del outside

reg=list(csv.DictReader((here/'register.csv').open(encoding='utf-8-sig')))
out=Path('app/compiled');out.mkdir(exist_ok=True)
shapes={}
for i,rings in paths.items():
 p=parts[i]
 p['fill']='#%02x%02x%02x'%tuple(pigment[i])
 if p.get('parent')=='Erisian Empire' or i in [46,60]:
  p['empire']='documented'
 elif p['id'] in {'et-dwarnov','naamven','sachso','thurush','murmore','ventihelm','mulus','onmelta','korthely','plaice','ine'}:
  p['empire']='inferred'
 if i in [46,56,59]:
  p['seat']={46:'Archduchy',56:'Electorate',59:'Duchy'}[i]
 b=bounds([pt for r in rings for pt in r])
 px,py=pmap['shapes'][str(i)]['pin']
 pin=[px+L,py+T]
 x0,y0,x1,y1=b
 v=k[y0:y1,x0:x1]
 # Largest inscribed circle is a safe target even for thin or concave states.
 field=np.pad(v!=i,1,constant_values=1)
 _,dist=nearest(field)
 yy,xx=np.unravel_index(dist.argmax(),dist.shape)
 pole=[x0+int(xx)-.5,y0+int(yy)-.5]
 if k[int(pin[1]),int(pin[0])]!=i or dist[int(pin[1])-y0+1,int(pin[0])-x0+1]<6**2:pin=pole

 areas=[]
 for r in rings:
  ar=sum(x*y2-x2*y for (x,y),(x2,y2) in zip(r,r[1:]+r[:1]))/2
  if ar<80:continue
  x,y,x1,y1=bounds(r)
  areas.append((ar,[x,y,x1,y1]))
 areas.sort(reverse=True)
 sh=shapes[i]={'d':coast[i],'pin':pin,'pole':pole,'box':b,'key':p['id']}
 if len(areas)>1:sh['pieces']=[dict(box=box) for ar,box in areas]
 assert k[int(pin[1]),int(pin[0])]==i
 delta=int(delta_count[i])
 assert delta>=0
 if delta:
  p['extension']=delta
  print('extension',i,p['name'],delta)
 reg[i-1].update({'Imperial status':p.get('empire',''),'Place index':str(i),'Provisional cells':str(delta),'Merged cells':str(count[i])})
 if i==14:p['info']='Venner’s mainland reaches the southern coastline. The small offshore islands south of the mainland are provisionally linked to Venner because the world map shows land there without political polygons.'
baoth=parts[249]
baoth.update(nation=None,kind='Landmark',point=[5165,2958],info='The Sunken Capital, former seat of the dragon kingdom of Baoth.')
reg[248].update({'Nation key':'','Imperial status':'Landmark','Place index':'','Provisional cells':'','Merged cells':''})
open(out/'places.json','w').write(json.dumps(parts,ensure_ascii=False,separators=(',',':')))
with (out/'register.csv').open('w',encoding='utf-8-sig',newline='') as f:
 wr=csv.DictWriter(f,fieldnames=list(reg[0]));wr.writeheader();wr.writerows(reg)
# The CLI ID image is provided for downstream map editing.
Image.MAX_IMAGE_PIXELS=200000000
Image.fromarray(k).save(out/'owners.png',compress_level=4)
d={**cfg,'shapes':shapes,'runs':runs(k),'areas':{i:path(rr) for i,rr in trace(region,'destinations').items()}}
json.dump(d,open(out/'earth.json','w'),separators=(',',':'))
print('imperial',sum(1 for p in parts[1:] if p.get('empire')))
print('records with extension',sum(1 for p in parts[1:] if p.get('extension')))
