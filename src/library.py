"""Compile the private World tree only. Never write into the vault."""
from pathlib import Path
from chronology import parse_timeline
import csv,hashlib,json,re,sys,yaml,collections as c,os,time
out=Path(__file__).resolve().parents[1]/'app/compiled'
vault=Path(sys.argv[1]).expanduser().resolve()
assert (vault/'World').is_dir()
def norm(s):return re.sub(r'[^\w]+',' ',s.casefold()).strip()
def dump(f,v):
 tmp=out/(f+'.new')
 tmp.write_text(json.dumps(v,ensure_ascii=False,separators=(',',':')))
 tmp.replace(out/f)
def build():
 files=sorted((vault/'World').rglob('*.md'))
 pset=json.loads((out/'places.json').read_text())
 docs=[];byPath={};byName=c.defaultdict(list);aliases=c.defaultdict(list)
 errors=[];links=c.defaultdict(list);missing=c.Counter();issues=[];events=[];broad=[]
 for file in files:
  if not file.resolve().is_relative_to(vault/'World') or file.is_symlink() or '_drafts' in file.parts:continue
  path=file.relative_to(vault).as_posix()
  t=file.read_text(encoding='utf-8-sig')
  m=re.match(r'^---\s*\n([\s\S]*?)\n---\s*\n',t)
  f={}
  if m:
   try:
    f=yaml.safe_load(m[1]) or {}
    if not isinstance(f,dict):f={}
    t=t[m.end():]
   except yaml.YAMLError:errors.append(path)
  a=f.get('aliases',[])
  a=[s for s in (a if isinstance(a,list) else [a]) if isinstance(s,str)]
  i=len(docs);byPath[path]=i;byName[norm(file.stem)].append(i)
  for s in a:aliases[norm(s)].append(i)
  fields={k:str(v) for k,v in f.items() if k in ('government','capital','population','parent','region','language','race','species','religion','ruler','status','location','danger-level','founded','currency') and v}
  docs.append(dict(uid=hashlib.sha256(path.encode()).hexdigest()[:16],path=path,name=file.stem,cat=path.split('/')[1].split(',')[0].replace('Worlds','Cosmos'),alias=a,fields=fields,text=t.strip(),links={},back=[]))
 def resolve(s):
  s=s.strip().removesuffix('.md')
  if '/' in s:
   v=[k for k in byPath if k==s+'.md' or k.endswith('/'+s+'.md')]
   return [byPath[k] for k in v]
  return list(dict.fromkeys(byName[norm(s)] or aliases[norm(s)]))
 for i,d in enumerate(docs):
  for raw in re.findall(r'(?<!!)\[\[([^\]\n|#]+)',d['text']+' '+' '.join(d['fields'].values())):
   if raw in d['links']:continue
   ids=resolve(raw)
   if len(ids)==1:
    j=ids[0];d['links'][raw]=j
    if j!=i:docs[j]['back'].append(i)
   elif re.search(r'\.(png|webp|mp4|jpg|pdf)$',raw,re.I):continue
   else:missing[raw]+=1;d['links'][raw]=-2 if ids else -1
  if d['name']=='Complete Timeline':
   events,broad=parse_timeline(d['text'])
 lines={}
 for k,p in enumerate(pset[1:],1):
  idx=byPath.get(p.get('vault'),-1)
  rank=p.get('seat','')
  if idx>=0:
   d=docs[idx];d.setdefault('places',[]).append(k)
   folder=Path(d['path']).parent.name
   rank=rank or {'Counties':'County','Free Cities':'Free city','Church States':'Church state','Order States':'Order state','Duchies':'Duchy'}.get(folder,'')
   if p['id']=='orion':rank='Duchy'
   if p['id']=='grimmel-republic':rank='Republic'
   if p['id']=='anos-plutocracy':rank='Plutocracy'
   if p['id']=='vennerian-trade-republic':rank='Trade republic'
   if p['id']=='erisian-theocracy':rank='Theocracy'
  layer='Ethimas' if p['name'] in 'Haebeas Ryarion Sylran Eyinor Isylver Mathn'.split() else 'Azurian' if p['name'] in 'Auris Azura Phipreph Armoor Zures Venbell'.split() else 'Surface'
  lines[k]={'doc':idx,'rank':rank,'layer':layer,'stub':idx>=0 and 'thin stub' in docs[idx]['text'].lower()}
 # True shared segments only. Exclude projected cross-altitude edges.
 mesh=json.loads((out/'earth.json').read_text());edges={};neighbors=c.defaultdict(set)
 for key,s in mesh['shapes'].items():
  k=int(key)
  for ring in s['d'][1:-1].split('ZM'):
   a=ring.split()
   for u,v in zip(a,a[1:]+a[:1]):
    pair=(v,u)
    if pair in edges:
     j=edges[pair]
     if lines[k]['layer']==lines[j]['layer'] and k!=j:neighbors[k].add(j);neighbors[j].add(k)
    else:edges[u,v]=k
 for k,item in lines.items():
  item['adj']=sorted(neighbors[k])
  if item['doc']<0:continue
  d=docs[item['doc']]
  m=re.search(r'(?im)^[- *]*Borders\s*\**:\**\s*([^\n]+)',d['text'])
  if not m:continue
  for j in set(d['links'].get(t,-1) for t in re.findall(r'\[\[([^|\]]+)',m[1])):
   if j>=0 and docs[j].get('places') and not neighbors[k].intersection(docs[j]['places']):
    issues.append([k,j])
 for d in docs:d['back']=sorted(set(d['back']))
 labels=json.loads((out/'labels.json').read_text())
 anchors=[]
 for name,x,y in labels:
  ids=resolve(name)
  if len(ids)==1 and 'places' not in docs[ids[0]] and len(name)>2:
   anchors.append([ids[0],x,y,name])
 ids={k:v[0] for k,v in byName.items() if len(v)==1}
 # Only a single literal placement with a unique nation article earns an
 # automatic link. These are evidence links, never a sovereignty assertion.
 w=json.loads((out/'world.json').read_text())
 assert labels==w['labels']
 refs={}; excluded=[]
 variants={'spasian theocracy':'Spasian Teocracy','diamond kingdom':'Diamonds Kingdom','cammao':'Cammao Kingdom','koeoti tribe':'Koeoti','goblin island':'Goblin Island (Tuba)'}
 with (out/'world-register.csv').open('w',encoding='utf-8-sig',newline='') as f:
  writer=csv.writer(f);writer.writerow(['Key','Original polygon','Lettering inside','Status','Article path','Nearby lettering for review','Pin X','Pin Y','World cells','Inset cells'])
  for key,area in w['areas'].items():
   labelsInside=[labels[n][0] for n in area['labels'] if len(labels[n][0])>1]
   hits=[];state='Unlabelled'
   if labelsInside:state='Multi-label' if len(labelsInside)>1 else 'Lettering only'
   if len(labelsInside)==1:
    literal=labelsInside[0]
    hits=[i for i in resolve(literal) if docs[i]['cat']=='Nations']
    if len(hits)==1:state='Exact nation title' if norm(docs[hits[0]]['name'])==norm(literal) else 'Nation alias'
    elif norm(literal) in variants:
     hits=[i for i in resolve(variants[norm(literal)])if docs[i]['cat']=='Nations']
     if len(hits)==1:state='Spelling candidate'
   i=hits[0] if len(hits)==1 else -1
   if i>=0:docs[i].setdefault('world',[]).append(int(key))
   u,v=area['pin']
   near=sorted((round(((x-u)**2+(y-v)**2)**.5,2),j) for j,(name,x,y) in enumerate(labels) if 1<len(name)<60 and j not in area['labels'])[:4]
   refs[key]=dict(doc=i,state=state,near=near)
   writer.writerow([area['id'],area['source'],' | '.join(labelsInside),state,docs[i]['path'] if i>=0 else '', ' | '.join(labels[j][0] for dist,j in near),round(u,5),round(v,5),*area['cells']])
 print('World register',c.Counter(t['state'] for t in refs.values()))
 stats=dict(world=refs,errors=errors,unresolved=missing.most_common(),issues=issues,events=events,broad=broad,anchors=anchors,lines=lines)
 assert len(docs)>1000 and len(set(d['uid'] for d in docs))==len(docs)
 dump('book.json',dict(docs=docs,**stats))
 with (out/'register.csv').open(encoding='utf-8-sig') as f, (out/'living-register.csv').open('w',encoding='utf-8-sig',newline='')as g:
  r=csv.reader(f);w=csv.writer(g);w.writerow(next(r)+['Elevation','Rank','Article ID','Land neighbors'])
  for row in r:
   b=lines[int(row[11] or 249)]
   w.writerow(row+[b['layer'],b['rank'],docs[b['doc']]['uid'] if b['doc']>=0 else '',' | '.join(pset[k]['id'] for k in b['adj'])])
 print(len(docs),'articles',len(events),'dated events',len(anchors),'label candidates',len(errors),'metadata warnings',len(missing),'unresolved targets',len(issues),'neighbor checks',flush=True)
build()
if '--watch' in sys.argv:
 def stamp():return {p:p.stat().st_mtime_ns for p in (vault/'World').rglob('*.md')}
 last=stamp()
 while True:
  time.sleep(4);now=stamp()
  if last!=now:
   import subprocess
   build();subprocess.run([sys.executable,str(out.parent/'pack.py'),str(out.parents[1]/'Geor-Atlas-7.0.html')],check=True);last=now
