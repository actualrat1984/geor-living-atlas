from geo import *
from imp import imp
import json, os, re
from pathlib import Path
from PIL import ImageFilter
from collections import defaultdict,Counter
V=Path(os.environ.get('VAULT',str(Path.home()/'Documents/Lore/Lore')))/'World'/'Nations'
vault={f.stem.lower():f for f in V.rglob('*.md')}
out=Path('app/data')
out.mkdir(parents=True,exist_ok=True)
def slug(s):return re.sub('[^a-z0-9]+','-',s.lower()).strip('-')
def nice(s):
 return ' '.join(w.title() if w.lower() not in ['of','the'] else w.lower() for w in s.split())
def name(s):
 return {'PINC REP.':'Pinc Republic','GRIMMEL REP.':'Grimmel Republic','GRIMMEL':'Grimmel Republic','PRASSEN ALBRIDGE (ALBRIDGE)':'Prassen-Albridge (Albridge)','ANOS':'Anos Plutocracy','VENNER':'Vennerian Trade Republic','VENNER MELIOR':'Venner Melior','AFBEG':'AfBeg'}.get(s.upper(),nice(s))
def group(n):
 return {'Aelefer (Venner)':'Vennerian Trade Republic','Venner Melior':'Vennerian Trade Republic','Prassen-Albridge (Albridge)':'Prassen-Albridge','Suslan (Geli)':'Suslan','Kennberg (Erenberg)':'Kennberg','Kennberg (Davis)':'Kennberg'}.get(n,n)
def meta(n):
 key={'Aelefer (Venner)':'Aelefer','Venner Melior':'Melior','Suslan (Geli)':'Suslan','Munchon':'Munchon County','Kennberg':'Archduchy of the Kennberg'}.get(n,n)
 f=vault.get(key.lower())
 if f is None:return {}
 txt=f.read_text(errors='replace')
 return dict(vault=f.relative_to(V.parent.parent).as_posix(),**{k:v.strip() for k,v in re.findall(r'^(parent|capital|government): (.+)$',txt.split('---')[1] if txt.startswith('---') else '',re.M) if '[' not in v})
parts=[None];indices={};sources={};labels={};ts={};rawmaps={}
def idx(n):
 if n not in indices:
  indices[n]=len(parts);parts.append(dict(name=n,id=slug(n),nation=slug(group(n)),**meta(n),source={},polygons={},colors={}))
 return indices[n]
def get(t):
 d=data(t);l=labels[t]=d['labels'];ts[t]=d['territories']['territories']
 a=np.load(t+'core.npy')
 mapping=defaultdict(list)
 skip=[2,224] if t=='c' else [3,4,17,18,71]+list(range(42,71))
 for i,it in enumerate(l):
  if i in skip:continue
  x,y=np.rint(it['position']).astype(int);j=int(a[y,x])-1
  assert j>=0
  mapping[j].append(i)
 if t=='c':mapping.update({14:[0],15:[0],16:[0],18:[15],82:[79],241:[237]})
 else:
  for i in [4,5,6,7]:mapping[i]=[1]
  for i in [11,12,13,14,15,16,17,33]:mapping[i]=[17]
  for i in [18,19]:mapping[i]=[0]
  for i in [50,51]:mapping[i]=[18]
  mapping[47]=[38]
 assert set(mapping)==set(range(len(ts[t])))-({10} if t=='g' else set()),mapping.keys()
 lut=np.zeros(len(ts[t])+1,np.int32)
 for j in range(len(ts[t])):
  if t=='g' and j==10:continue
  (i,)=mapping[j]
  s=title(l[i]['text']);n=name(s);k=idx(n)
  lut[j+1]=k
  part=parts[k]
  part['polygons'].setdefault(t,[]).append(j)
  part['colors'][t]=rgb(ts[t][j]['color'])
 ids={}
 for i,it in enumerate(l):
  if (t=='c' and i in [2,224]) or (t=='g' and i in [3,4,71]):continue
  n=name(title(it['text']));k=idx(n);part=parts[k]
  ids[i]=k
  part['source'].setdefault(t,[]).append(dict(i=i,label=it['text'],xy=np.rint(it['position']).astype(int).tolist()))
 if t=='g':
  # 29 imperial divisions share an umbrella polygon. The cuts are paths.
  lab,counts,seeds=imp(.49,22)
  assert all(len(ii)==1 and j for j,ii in seeds.items()) and len(seeds)==29
  z=np.zeros(len(counts),np.int32)
  for j,ii in seeds.items():z[j]=ids[ii[0]]
  for j in np.where(counts>1100)[0]:
   if not j or z[j]:continue
   y,x=np.where(lab==j)
   # Riverbanks and the left map edge divide three additional pockets.
   if x.mean()<45:z[j]=ids[48]
   elif 2390<x.mean()<2490:z[j]=ids[63]
   elif 2200<x.mean()<2400:z[j]=ids[53]
   else:raise ValueError((x.mean(),y.mean()))
  impid,di=nearest(z[lab])
  a2=lut[np.maximum(a,0)]
  q=a[:1300,:3600]==11;a2[:1300,:3600][q]=impid[q]
  assert not np.any((a==11)&(a2==0))
 else:a2=lut[np.maximum(a,0)]
 b,dist=nearest(a2)
 # no cross-water guesses on unpainted islets or the exposed Baoth shore
 land,sz=cc(a>=0)
 has=np.zeros(len(sz),bool);has[np.unique(land[a2>0])]=True
 b[~has[land]]=0
 if t=='c':
  b[(dist>35**2) & (np.arange(b.shape[0])[:,None]<1610) & ((np.arange(b.shape[1])>850)&(np.arange(b.shape[1])<3250))]=0
  co=land[705,1880]
  b[land==co]=idx('Ruins of Baoth')
  part=parts[idx('Ruins of Baoth')]
  part['kind']='Landmark'
  part['source']['c']=[dict(i=224,label=l[224]['text'],xy=np.rint(l[224]['position']).astype(int).tolist())]
 else:
  # Unpainted island off Cherryglade is explicitly coloured in Central.
  b[land==land[342,3450]]=idx('Cherryglade')
 b[a<0]=0
 print(t,'mapped',np.unique(b).size-1, 'area',np.sum(b>0))
 rawmaps[t]=b.astype(np.uint16)
 return rawmaps[t]
def seq(a):
 j=np.r_[0,np.flatnonzero(a[1:]!=a[:-1])+1]
 return ' '.join(f'{x}·{parts[n]["name"] if n else "-"}' for x,n in zip(j,a[j]))
c=get('c');g=get('g')
print('records',len(parts)-1,'nations',len({p['nation'] for p in parts[1:]}),'linked',sum('vault' in p for p in parts[1:]))
print('unlinked',', '.join(p['name'] for p in parts[1:] if 'vault' not in p))
print('shared',', '.join(p['name'] for p in parts[1:] if len(p['source'])==2))
X,Y,W,H=4182,2412,3674,4770
G=np.asarray(Image.fromarray(g).resize((W,H),Image.Resampling.NEAREST))
print('top C',seq(c[Y,X:X+W]))
print('top G',seq(G[0]))
print('west C',seq(c[Y:,X]))
print('west G',seq(G[:,0]))
print('c original labels in g')
for i,l in enumerate(labels['c']):
 x,y=np.rint(l['position']).astype(int)
 if x>=X and y>=Y and x-X<W:
  j=G[y-Y,x-X]
  if c[y,x]!=j:print(i,title(l['text']),x,y,parts[j]['name'] if j else '—')
for t,a in rawmaps.items():np.save(t+'owners',a)
json.dump(parts,open('parts.json','w'),indent=1)
