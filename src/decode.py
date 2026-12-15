import json,sys,pickle,hashlib,os
from pathlib import Path
from wonderdraft_reader import read_gcpf
from godot_var import *
root=Path(os.environ.get('MAPS','/mnt/newvolume/Map/Downloads-Map'))
for name,file in [('g','Grimel peninsula/Grimmel peninsula beta 3'),('c','Central erisdar map/Beta 4'),('w','World map/Beta 0.3')]:
 if len(sys.argv)>1 and name not in sys.argv[1:]:continue
 p=root/(file+'.wonderdraft_map')
 print(p,hashlib.sha256(p.read_bytes()).hexdigest(),flush=True)
 out=Path(name+'.bin')
 raw=read_gcpf(p)[1]
 out.write_bytes(raw)
 r=Reader(raw,4)
 d=decode_variant(r)
 print(summarize(d,max_depth=1),r.pos,len(raw),flush=True)
 assert r.pos==len(raw)
 pickle.dump(d,open(name+'.pkl','wb'))
