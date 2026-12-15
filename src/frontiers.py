"""Redistrict the six Orion holdings along shared arcs. Coordinates stay in
the existing national frame. All edits are applied to a copy of the mesh."""
from layout import *
from ctypes import CDLL,c_void_p,c_int
m=np.load('build/mesh.npy')
orig=m.copy()
v=m[4120:4600,5720:6386]
v[(v>=88)&(v<=93)]=94
def area(n,*arcs):
 # Scan-convert the shared vertices into one index per cell.
 field=Image.fromarray(v.astype(np.int32))
 ImageDraw.Draw(field).polygon([p for a in arcs for p in a],fill=n)
 v[:]=np.asarray(field)
# Ryarion occupies the northern saddle. Arching side valleys replace the
# original gaps. All neighbours share their chain, in opposite directions.
nw=[(199,108),(219,116),(231,148),(247,154),(251,175),(270,196),(273,212),(258,224)]
rs=[(388,87),(373,123),(386,142),(362,177),(371,191),(365,206),(352,211)]
rm=[(258,224),(267,239),(287,246),(315,226)]
ri=[(315,226),(327,214),(352,211)]
area(91,nw,rm,ri,rs[::-1],[(365,80),(324,87),(300,70),(268,82),(242,76),(218,96)])
hm=[(258,224),(260,257),(276,273),(264,299),(274,318),(269,346),(243,374),(254,399)]
area(93,nw,hm,[(228,407),(203,385),(182,388),(166,366),(114,356),(91,329),(114,292),(142,277),(150,240),(173,209),(163,181),(187,155)])
mi=[(315,226),(308,247),(323,262),(319,279),(337,313),(342,350),(357,374),(352,396)]
area(88,hm,[(279,407),(306,398),(324,417),(352,396)],mi[::-1],rm[::-1])
ie=[(352,211),(342,236),(365,258),(374,281),(393,296),(407,327),(400,348),(419,365)]
area(89,mi,[(367,412),(395,400),(422,406),(435,388),(419,365)],ie[::-1],ri[::-1])
es=[(352,211),(386,226),(422,261),(446,271),(456,300),(489,318)]
area(90,ie,[(446,369),(470,347),(491,346),(489,318)],es[::-1])
area(92,rs,es,[(524,301),(520,274),(550,248),(518,218),(509,185),(474,178),(448,137),(422,122),(420,97)])
assert not np.any((v!=orig[4120:4600,5720:6386])&(~np.isin(orig[4120:4600,5720:6386],range(88,95))))
# Round the Doetinch / Hajlas valley. The southern border is one continuous
# line shared with Kalel. Only adjust the three specified territories here.
v=m[4075:4555,6450:6975];z=v.copy()
dh=[(324,180),(333,209),(318,230),(328,258),(306,278),(301,295),(276,311),(263,334)]
dk=[(73,217),(107,237),(123,263),(160,281),(183,314),(218,322),(234,337),(263,334)]
hk=[(263,334),(294,352),(327,339),(367,352),(420,346),(461,370),(516,363)]
area(97,dk,dh[::-1],[(299,129),(195,127),(98,174)])
area(99,dh,hk,[(524,282),(427,160),(332,164)])
area(51,dk,hk,[(498,390),(289,375),(111,336),(42,247)])
valid=np.isin(z,[51,97,99]);v[~valid]=z[~valid]
# Tiny corner contacts introduced by scan conversion are neither holdings
# nor gaps. Resolve them to the state that owns their surrounding cells.
for n,x,y,w,h in [(88,5720,4120,666,480),(99,6450,4075,530,480),(51,6450,4075,530,480)]:
 v=m[y:y+h,x:x+w]
 a,counts=cc(v==n)
 for j in np.flatnonzero(counts<10):
  if not j:continue
  for row,col in np.argwhere(a==j):
   t=v[row-1:row+2,col-1:col+2].ravel()
   v[row,col]=np.bincount(t[t!=n]).argmax()
# The island is still part of the land layer. It has no political ID.
m[m==249]=898
m.tofile('build/proposed.bin')
orig.tofile('build/original.bin')
