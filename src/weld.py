"""Join world and margin rings along the same four cuts in world coordinates.
Split shared intervals at all breakpoints. Reverse edges of the same owner
cancel. Keep true borders, coasts, islands and all hole cycles.
"""
from collections import defaultdict
from bisect import bisect_left,bisect_right
from math import atan2,pi
def weld(sheets,areas,g):
 x,y,dx,dy=[g[k] for k in ['x','y','sx','sy']]
 x1,y1=x+dx*g['w'],y+dy*g['h']
 def rounded(u,v):return round(u,7),round(v,7)
 x,y=rounded(x,y);x1,y1=rounded(x1,y1)
 def point(u,v,margin):
  if margin:return rounded(x+dx*u,y+dy*v)
  l,r,t,b=map(round,(x,x1,y,y1))
  return ((x if u==l else x1 if u==r else u) if t<=v<=b else u,
          (y if v==t else y1 if v==b else v) if l<=u<=r else v)
 def is_cut(p,q):
  if p[0]==q[0] and p[0] in (x,x1) and min(p[1],q[1])>=y and max(p[1],q[1])<=y1:return 1
  if p[1]==q[1] and p[1] in (y,y1) and min(p[0],q[0])>=x and max(p[0],q[0])<=x1:return 0
  return -1
 data=defaultdict(list);cuts=defaultdict(set)
 for n,s in enumerate(sheets):
  for k,shape in s.pop('shapes').items():
   for loop in shape['d'][1:-1].split('ZM'):
    pts=[point(*map(float,p.split(',')),n) for p in loop.split()]
    for p,q in zip(pts,pts[1:]+pts[:1]):
     if p==q:continue
     axis=is_cut(p,q)
     data[k].append((p,q,axis))
     if axis>=0:cuts[axis,p[1-axis]].update((p[axis],q[axis]))
 cuts={k:sorted(v) for k,v in cuts.items()}
 def subdivide(a,b,i):
  if i<0:return [a,b]
  v=cuts[i,a[1-i]]
  lo,hi=sorted([a[i],b[i]])
  stops=v[bisect_right(v,lo):bisect_left(v,hi)]
  if a[i]>b[i]:stops.reverse()
  return [a]+[(a[0],q) if i else (q,a[1]) for q in stops]+[b]
 fmt=lambda x:('%0.7f'%x).rstrip('0').rstrip('.')
 seams=0
 for k,segments in data.items():
  edges=set()
  for a,b,i in segments:
   points=subdivide(a,b,i)
   for p,q in zip(points,points[1:]):
    if (q,p) in edges:
     edges.remove((q,p));seams+=1
    else:edges.add((p,q))
  ends=defaultdict(set)
  for p,q in sorted(edges):ends[p].add(q)
  loops=[];box=[8000,4000,0,0]
  while ends:
   start=p=next(iter(ends));r=[]
   while True:
    dest=ends[p]
    if len(dest)==1:q=next(iter(dest))
    elif not r:q=min(dest)
    else:
     prev=r[-1];heading=atan2(p[1]-prev[1],p[0]-prev[0])
     q=min(dest,key=lambda v:((atan2(v[1]-p[1],v[0]-p[0])-heading)% (2*pi),v))
    r.append(p);dest.remove(q)
    if not dest:del ends[p]
    p=q
    if p==start:break
   assert len(r)>=3,(k,r)
   u,v=zip(*r);box=[min(box[0],min(u)),min(box[1],min(v)),max(box[2],max(u)),max(box[3],max(v))]
   loops.append('M'+' '.join(fmt(u)+','+fmt(v) for u,v in r)+'Z')
  areas[k].update(box=box,d=''.join(loops))
 print('Removed',seams,'internal seam segments')

def blend_cuts(areas,g):
 """Soften contact stair steps at grid cuts, never a whole border.
 A shared vertex has one displacement for both sides. Junctions, small
 islands and narrow 4-way contacts stay fixed. Topology stays explicit.
 """
 import math
 edges=defaultdict(set);parsed={};retain=set()
 for k,s in areas.items():
  loops=parsed[k]=[]
  for r in s['d'][1:-1].split('ZM'):
   pts=[tuple(map(float,v.split(',')))for v in r.split()]
   loops.append(pts)
   if len(pts)<12:retain.update(pts)
   for a,b in zip(pts,pts[1:]+pts[:1]):edges[a].add(b);edges[b].add(a)
 def near(p):
  x,y=p;u,v=g['x'],g['y'];r,b=u+g['w']*g['sx'],v+g['h']*g['sy']
  if v-2<y<b+2 and min(abs(x-u),abs(x-r))<2:return True
  if u-2<x<r+2 and min(abs(y-v),abs(y-b))<2:return True
  return False
 nodes={p:p for p,adj in edges.items() if len(adj)==2 and near(p) and p not in retain}
 for _ in range(14):
  after={}
  for p,v in nodes.items():
   a,b=(nodes.get(t,t)for t in sorted(edges[p]))
   la=math.dist(v,a);lb=math.dist(v,b)
   if min(la,lb)<1e-6:after[p]=v;continue
   target=tuple(.45*v[j]+.55*(lb*a[j]+la*b[j])/(la+lb) for j in (0,1))
   after[p]=target if math.dist(target,p)<.85 else v
  nodes=after
 fmt=lambda x:('%0.7f'%x).rstrip('0').rstrip('.')
 for k,loops in parsed.items():
  s=areas[k]
  moved=[[nodes.get(p,p)for p in r]for r in loops]
  s['d']=''.join('M'+' '.join(fmt(u)+','+fmt(v)for u,v in r)+'Z'for r in moved)
  a,b=zip(*(p for r in moved for p in r))
  s['box']=[min(a),min(b),max(a),max(b)]
 print(len(nodes),'movable seam vertices')
