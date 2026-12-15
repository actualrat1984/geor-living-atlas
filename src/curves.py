"""Generate common printable polylines. No state gets its own independently
simplified copy of an edge. A segment ends only at a junction or at a loop."""
from collections import defaultdict
import numpy as np
def coast_paths(a,trace,freeze=None):
 # Include all one-cell steps so that opposite rings share the same junctions.
 loops=trace(a,'shared')
 h,w=a.shape
 val=defaultdict(set)
 for group in loops.values():
  for r in group:
   for i,u in enumerate(r):
    t=r[i-1]
    val[u].add(t);val[t].add(u)
 junctions={k for k,v in val.items() if len(v)>2}
 if freeze:junctions.update(k for k in val if freeze(*k))
 del val
 def thin(arr,eps=.39):
  if len(arr)<3:return arr
  x,y=arr[0];u,v=arr[-1];dx=u-x;dy=v-y
  ds,j=max((abs((a-x)*dy-(b-y)*dx),j) for j,(a,b) in enumerate(arr[1:-1],1))
  if ds*ds<eps*eps*(dx*dx+dy*dy):return [arr[0],arr[-1]]
  return thin(arr[:j+1])[:-1]+thin(arr[j:])
 memo={}
 def build(chain):
  q=tuple(chain);rev=q[::-1];forward=q<=rev
  key=q if forward else rev
  if key not in memo:
   if len(key)<5:
    pts=list(key)
   else:
    arr=np.array(key,float)
    # Shared junctions are fixed. Keep the island coast and narrow channels.
    for it in range(3):
     arr[1:-1]=arr[1:-1]*.5+.25*(arr[:-2]+arr[2:])
    arr=np.rint(arr*8)/8
    pts=thin(arr.tolist())
   memo[key]=pts
  return memo[key] if forward else memo[key][::-1]
 def render(r):
  idx=[j for j,v in enumerate(r) if v in junctions]
  if not idx:
   if len(r)<16:return r
   idx.append(min(range(len(r)),key=r.__getitem__))
   a,b=r[idx[0]]
   idx.append(max(range(len(r)),key=lambda j:((r[j][0]-a)**2+(r[j][1]-b)**2,r[j])))
   idx.sort()
  out=[]
  for j,u in enumerate(idx):
   v=idx[(j+1)%len(idx)]
   arc=r[u:v+1] if v>u else r[u:]+r[:v+1]
   out.extend(build(arc)[:-1])
  return out
 def fmt(x):return ('%.3f'%x).rstrip('0').rstrip('.')
 def path(r):return 'M'+' '.join(fmt(x)+','+fmt(y) for x,y in r)+'Z'
 return {k:''.join(path(render(r)) for r in group) for k,group in loops.items()}
