"""Atlas compiler. Coordinates are native Wonderdraft pixels, Y south."""
from combine import *
from collections import defaultdict
import gzip,csv,base64
from io import BytesIO
# Planar boundary walk, omitting only straight runs. Each cell contributes
# an oriented edge wherever it differs from its neighbour, including holes.
def trace(a,t):
 edges=defaultdict(dict)
 h,w=a.shape;pad=np.pad(a,1)
 unit=w+1
 for m,off,step in [(pad[:-2,1:-1],0,1),(pad[1:-1,2:],1,unit),(pad[2:,1:-1],unit+1,-1),(pad[1:-1,:-2],unit,-unit)]:
  y,x=np.nonzero((a!=m)&(a!=0))
  for j,p in zip(a[y,x].tolist(),(y*unit+x+off).tolist()):
   e=edges[j]
   if p in e:e[p]=(e[p],step)
   else:e[p]=step
 result={}
 npoints=0
 for k,e in edges.items():
  paths=[]
  while e:
   first=pos=next(iter(e));v=0;coords=[]
   while True:
    z=e.pop(pos)
    if type(z)==tuple:
     right={1:unit,unit:-1,-1:-unit,-unit:1}.get(v,z[0])
     z,rem=z if z[0]==right else z[::-1]
     e[pos]=rem
    if z!=v:coords.append((pos%unit,pos//unit))
    pos+=z;v=z
    if pos==first:break
   npoints+=len(coords);paths.append(coords)
  result[k]=paths
 print(t,'vertices',npoints,'objects',len(result),flush=True)
 return result
def compress(r):
 # Douglas-Peucker for highlights only. Picking always uses lossless rows.
 if len(r)<12:return r
 def simplify(x,y,q):
  a,b=x;c,d=y;dx=c-a;dy=d-b
  if not q:return [x]
  k,j=max((abs((i-a)*dy-(l-b)*dx),j)for j,(i,l)in enumerate(q))
  if k*k<.72**2*(dx*dx+dy*dy):return [x]
  return simplify(x,q[j],q[:j])+simplify(q[j],y,q[j+1:])
 a,b=r[0];i=max(range(len(r)),key=lambda i:(r[i][0]-a)**2+(r[i][1]-b)**2)
 v=simplify(r[0],r[i],r[1:i])+simplify(r[i],r[0],r[i+1:])
 return v if len(v)>=3 else r
def path(rings):
 return ''.join('M'+' '.join('%s,%s'%p for p in compress(r))+'Z' for r in rings)
def bounds(pts):
 x,y=zip(*pts);return [min(x),min(y),max(x),max(y)]
def runs(a):
 h,w=a.shape
 y,x=np.nonzero(a[:,1:]!=a[:,:-1]);x+=1
 data=np.zeros((len(y)+h,2),'<u2')
 start=(np.cumsum(np.bincount(y,minlength=h))+np.arange(h))
 data[start,0]=w;data[start,1]=a[:,-1]
 data[np.arange(len(y))+y,0]=x;data[np.arange(len(y))+y,1]=a[y,x-1]
 return base64.b64encode(data.tobytes()).decode()
def setlook(a):
 near=np.zeros_like(a,bool)
 for k in [0,1]:
  near|=(a!=np.roll(a,1,axis=k))|(a!=np.roll(a,-1,axis=k))
 near[:,[0,-1]]=1;near[[0,-1]]=1
 return nearest(near.astype(int))[1]
def getpins(a,dist,k,bb):
 x,y,r,s=bb
 area=a[y:s,x:r]==k
 dd=dist[y:s,x:r]*area
 py,px=np.unravel_index(np.argmax(dd),dd.shape)
 return [int(px+x),int(py+y)]
def geom(a,t):
 table=trace(a,t);z={};height,width=a.shape
 if t!='w':dist=setlook(a)
 if t!='w':Image.fromarray(a).save(out/(t+'-ids.png'))
 if t=='w':Image.fromarray(a).save(out/'unified-ids.png')
 for k,vv in table.items():
  bb=bounds([q for v in vv for q in v])
  z[k]={'d':path(vv),'box':bb}
  if t!='w':
   q=getpins(a,dist,k,bb)
   assert a[q[1],q[0]]==k,(q,k)
   z[k]['pin']=q
  if t!='w' and len(vv)>1:
   components=[]
   for v in vv:
    ar=sum(x*y2-x2*y for (x,y),(x2,y2) in zip(v,v[1:]+v[:1]))/2
    if ar>=80:
     r=bounds(v);u=getpins(a,dist,k,r)
     if a[u[1],u[0]]==k:components.append((ar,r,u))
   if len(components)>1:z[k]['pieces']=[dict(box=r,pin=u)for ar,r,u in sorted(components,reverse=True)]
 return dict(w=width,h=height,shapes=z,runs=runs(a))
m=np.zeros((Y+H,b.shape[1]),np.uint16)
m[:len(b)]=b;m[Y:,X:X+W]=G
assert (m[:len(b)]==b).all()
assert set(np.unique(m))==set(range(len(parts)))
# An imperial frontier divides the navigation regions, even where maps share land.
southern=set([ix[title(l['text']).title()]for l in data('g')['labels'][42:71]])
dest=np.ones(len(parts),np.uint8);dest[0]=0
for k,p in enumerate(parts[1:],1):
 if 'g'in p['source'] and k not in southern and k!=ix['Vennerian Trade Republic']:dest[k]=2
destworld=dest[m]
destworld[len(b):][m[len(b):]>0]=2
# political master, seamless at the latitude of the southern edge
maps={t:geom(a,t) for t,a in [('c',b),('g',g),('w',m)]}
maps['w']['areas']={k:path(vv) for k,vv in trace(destworld,'route').items()}
maps['w']['runs']=runs(destworld)
maps['w']['transform']=[4210.15,1105.5,.08569352,.09709582]
# Match vault spelling only with a unique exact note. Preserve the map otherwise.
parts[ix['Ruins of Baoth']]['vault']='World/Locations/Continents/Erisdar/Central Erisdar/Ruins of Baoth.md'
for k,p in enumerate(parts[1:],1):
 n=p['name'];p['home']='g' if dest[k]==2 or ('c'not in p['source']) else 'c'
 p['color']=p['colors'].get('c',p['colors'].get('g','#b1ae6a'))
 p['maps']=[t for t in ['c','g'] if k in maps[t]['shapes']]
 if 'parent'in p and len(p['parent'])>54:del p['parent']
 if 'vault' in p and 'Erisian Empire/' in p['vault']:p['parent']='Erisian Empire'
 if n=='Vennerian Trade Republic':
  p['info']='The three Venner Sea islands, the western shore and the southern island holdings share Venner’s record.'
 if n in ['Kennberg (Davis)','Kennberg (Erenberg)','Prassen-Albridge (Albridge)','Suslan (Geli)','Venner Melior','Aelefer (Venner)']:
  p['kind']='Holding'
 if n in ['Kimel','Miwat','Auvbach','Cherryglade']:
  p['review']={'Kimel':'The narrow strip west of Mulr is assigned to Kimel from the Central sheet.','Miwat':'An unlettered pocket east of the river is assigned to Miwat from the Central sheet.','Auvbach':'The west bank beneath the Auvbach lettering has been included in Auvbach.','Cherryglade':'The offshore island follows the colour in Central Erisdar.'}[n]
 if n=='Ruins of Baoth':p['color']='#9a9660'
 if n=='Venner Melior':p['parent']='Vennerian Trade Republic'
 if n=='Aelefer (Venner)':p['parent']='Vennerian Trade Republic'
 assert p['id']==p['nation'] or p['nation'] in [q['id'] for q in parts[1:]]
 assert p['home'] in p['maps']
 assert len([x for x in parts[1:] if x['id']==p['id']])==1
assert len({i for p in parts[1:] for i in p['polygons'].get('c',[])})==256
assert len({i for p in parts[1:] for i in p['polygons'].get('g',[])})==55
for t in ('c','g'):
 for k,sh in maps[t]['shapes'].items():
  p=parts[k]
  sh['key']=p['id']
 for j,p in enumerate(parts[1:],1):
  for s in p['source'].get(t,[]):
   x,y=s['xy']
   if (c if t=='c' else g)[y,x]!=j:print('external label',t,p['name'],x,y)
atlas=dict(parts=parts,maps=maps)
json.dump(parts,open(out/'places.json','w'),ensure_ascii=False,indent=2)
for t,mp in maps.items():
 json.dump(mp,open(out/(t+'.json'),'w'),separators=(',',':'))
with open(out/'register.csv','w',newline='',encoding='utf-8-sig')as f:
 wr=csv.writer(f);wr.writerow(['Stable key','Nation key','Display name','Maps','Central label','Grimmel label','Central polygons','Grimmel polygons','Vault path','For review'])
 for p in parts[1:]:wr.writerow([p['id'],p['nation'],p['name'],','.join(p['maps']),*[' / '.join(s['label'].replace('\n',' ')for s in p['source'].get(t,[]))for t in 'cg'],*[','.join(map(str,p['polygons'].get(t,[]))) for t in 'cg'],p.get('vault',''),p.get('review','') or ('' if p.get('vault') else 'Confirm vault spelling')])
print('bytes',len(json.dumps(atlas)))
