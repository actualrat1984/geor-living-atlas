"""Tie open ends of Erisdar to world polygons. All coordinates are on the
original world grid. Original regional samples are inserted unconditionally."""
from layout import *
exec(open("src/layers.py").read().split("def make(t)")[0])
from PIL import ImageFilter
L,T,W,H=3200,2240,13440,9600
def X(x):return (x-ox)/ux+L
def Y(y):return (y-oy)/uy+T
def WX(x):return x*ux+ox
def WY(y):return y*uy+oy
E=WX(7994);S=WY(3997)
cfg=dict(w=W,h=H,L=L,T=T,x=WX(-L),y=WY(-T),sx=ux,sy=uy)
if __name__!='__main__':raise RuntimeError('Run extend.py from the project directory')
# Remove narrow slits between adjacent context polygons. Only expand onto land.
print('Filling adjacent world polygons',flush=True)
near,dist=nearest(a)
world=np.where(land&(dist<=5**2),near,0).astype('uint16')
np.save('build/ambient',world);del near,dist
# Transform projected water alpha with sub-grid coastline interpolation.
# Neighbouring boundaries are constrained by the source polygons, not by a box.
raw=mask('w')[:,:,3]
def fetch(q):
 x=WX(-L);y=WY(-T)
 return Image.fromarray(q).resize((W,H),Image.Resampling.BILINEAR,box=(x,y,x+W*ux,y+H*uy))
sea=np.array(fetch(np.asarray(raw)))<=155
# Re-rasterize world polygon coordinates onto the atlas grid.
source=data('w')['territories']['territories']
stock=Image.new('I',(W,H));d=ImageDraw.Draw(stock)
def pts(p):return [(round(X(i)),round(Y(j)))for i,j in p]
ps=[smooth(points(v),v['smoothing']) for v in source]
for i,p in sorted(enumerate(ps),key=lambda z:-abs((z[1][:,0]*np.roll(z[1][:,1],1)-z[1][:,1]*np.roll(z[1][:,0],1)).sum())):
 if p[:,0].max()<3920 or p[:,0].min()>5100 or p[:,1].min()>1840 or p[:,1].max()<870:continue
 d.polygon(pts(p),fill=i+1)
coarse=np.asarray(stock,dtype='uint16');del stock,d
# Keep unrelated world areas distinct from the register IDs.
rel={39:71,40:71,3:72,2:73,1:227,7:239,8:74,31:76,27:70,90:67,89:67,91:66,18:14,32:77,33:232,5:70,28:71}
lookup=np.arange(322,dtype='uint16')+500;lookup[0]=0
for i,k in rel.items():lookup[i+1]=k
z=lookup[coarse]
del coarse
# Bounded distance propagation in overlapping strips.
for j in range(0,H,600):
 s=max(0,j-90);e=min(H,j+690);k=slice(j-s,j-s+600)
 filled,gap=nearest(z[s:e])
 p=z[j:j+600]
 p[gap[k]<64**2]=filled[k][gap[k]<64**2]
 del filled,gap
# Non-crossing splines explicitly meet the endpoints of the authored borders.
# Their subpixel-scale variation vanishes at both ends of each segment.
def curve(arr,seed):
 p=np.array(arr,dtype=float);ret=[];rng=np.random.default_rng(seed)
 for i in range(len(p)-1):
  b,c=p[i:i+2];a=p[max(i-1,0)];d=p[min(i+2,len(p)-1)]
  dist=np.linalg.norm(b-c);t=np.arange(0,1,.19/dist)[:,None]
  q=(1-3*t*t+2*t**3)*b+(3*t*t-2*t**3)*c+.38*((c-a)*t*(1-t)**2-(d-b)*(1-t)*t*t)
  perp=np.array([c[1]-b[1],b[0]-c[0]])/dist
  for l,amp in [(4,.36),(1.65,.16),(.72,.075)]:
   q+=perp*amp*np.sin(np.pi*t)*np.sin(t*dist/l*5+rng.uniform(-3,3))*min(dist/6,1)
  ret.extend(q.tolist())
 ret.append(arr[-1])
 return ret
# A stroke is supplied in world coordinates. The first and last points on
# map cuts are exact pixel edges. Shared polylines are reused for both owners.
D=Image.fromarray(z);dr=ImageDraw.Draw(D)
def arc(*p):return curve(p,round((p[0][0]+p[0][1])*19))
def area(k,*lines):
 pts0=pts([p for poly in lines for p in poly])
 dr.polygon(pts0,fill=k)
N=oy;A=ox
# North. The mouth of each river remains open.
ab=arc((WX(1010),N),(4292,1099),(4294,1094),(4285,1085),(4274,1088),(4266,1083),(4247,1083),(4231,1076),(4225,1065))
bc=arc((WX(1987),N),(4376,1101),(4362,1097),(4360,1093),(4357,1086),(4344,1076),(4346,1068),(4351,1063))
cd=arc((WX(2712),N),(4446,1100),(4456,1094),(4462,1081))
# Darkne at the base of the pass between Magna and the Venkradian Republic
dl=arc((WX(3985),N),(4554,1099),(4552,1093),(4559,1087),(4558,1084),(4567,1077),(4572,1071),(4580,1069))
drt=arc((WX(4385),N),(4588,1099),(4586,1094),(4590,1087),(4584,1080),(4586,1075),(4580,1069))
mk=arc((WX(5257),N),(4659,1099),(4668,1097),(4670,1092),(4668,1087),(4679,1081),(4678,1067))
ks=arc((WX(6564),N),(4776,1100),(4783,1091),(4782,1086),(4791,1084),(4798,1088),(4806,1086),(4818,1095))
sc=arc((WX(7042),N),(4812,1102),(4817,1099),(4818,1095))
area(71,[(4178,1090),(4206,1063)],ab[::-1],[(4162,N)])
area(72,ab,[(4280,1043),(4335,1056)],bc[::-1])
area(73,bc,[(4380,1055),(4452,1076)],cd[::-1])
area(227,cd,[(4481,1057),(4542,1053),(4571,1066)],dl[::-1])
area(239,drt,[(4599,1051),(4658,1052)],mk[::-1])
area(228,dl,drt[::-1])
area(74,mk,[(4716,1077),(4767,1068),(4829,1075)],ks[::-1])
area(230,ks,sc[::-1])
area(76,sc,[(4831,1088),(4860,1074),(4897,1091),(4904,N)])
# Western transition between Erisian imperial states and the coast of Mercur.
wp=arc((A,WY(197)),(4204,1122),(4199,1123),(4190,1117),(4185,1117),(4174,1129),(4172,1137),(4154,1154))
we=arc((A,WY(885)),(4202,1188),(4195,1179),(4195,1172),(4189,1164),(4174,1162),(4163,1155),(4154,1154))
area(71,wp,[(4140,1158),(4143,1100),(4202,1087)],[(A,1088)])
area(224,wp,we[::-1])
area(70,we,[(4139,1157),(4120,1240),(4164,1285),(A,1306)])
ll=arc((A,WY(1903)),(4205,1289),(4198,1282),(4194,1283),(4185,1279),(4178,1288),(4171,1293),(4168,1303))
ly=arc((A,WY(2038)),(4202,1305),(4198,1302),(4190,1305),(4184,1301),(4174,1305),(4168,1303))
yf=arc((A,WY(2485)),(4203,1347),(4197,1342),(4199,1333),(4193,1320),(4186,1315))
area(70,ll,[(4165,1263),(A,1254)])
area(221,ly,[(4185,1306)],yf[::-1])
area(222,ll,ly[::-1])
area(66,yf,[(4180,1330),(4180,1368),(4196,1424),(A,1442)])
area(584,[(4167,1304),(4184,1304),(4186,1315),(4177,1336),(4166,1349)])
fc=arc((A,WY(3329)),(4203,1434),(4195,1428),(4186,1430),(4182,1425),(4170,1425),(4163,1435))
cm=arc((A,WY(3593)),(4204,1453),(4197,1448),(4186,1450),(4182,1444),(4168,1441),(4163,1435))
area(66,fc,[(4165,1412),(4199,1408),(A,1410)])
area(67,cm,[(4165,1471),(A,1476)])
area(223,fc,cm[::-1])
# Eastern kingdoms and the channel beyond Talis.
ck=arc((E,WY(519)),(4902,1160),(4906,1157),(4915,1163),(4925,1163),(4938,1181),(4954,1195))
kt=arc((E,WY(988)),(4902,1197),(4905,1189),(4912,1186),(4920,1189),(4926,1185))
ts=arc((E,WY(1054)),(4901,1207),(4908,1200),(4913,1202),(4916,1196),(4923,1193),(4926,1185))
area(76,ck,[(4960,1177),(4956,1143),(E,1133)])
area(232,ck,[(4950,1197),(4940,1196)],kt[::-1])
area(77,ts,[(4934,1188),(4947,1196),(4933,1228),(E,1234)])
area(234,kt,ts[::-1])
# Rebuild three edges that double back on themselves near the eastern junction.
# These world polygons were hand-drawn separately, leaving narrow enclosed
# fragments. Share each boundary and stop at the measured northern connection.
toNorth=arc((4954,1195),(4960,1191),(4971,1182),(4977,1179),(4987,1176),(5002,1173),(5023,1168))
toSouth=arc((4954,1195),(4955,1204),(4954,1217),(4952,1226),(4953,1239),(4958,1246),(4973,1247),(4986,1246),(4994,1248))
toEast=arc((4994,1248),(4998,1237),(5002,1227),(5013,1216),(5023,1213),(5036,1216),(5050,1221),(5061,1232),(5057,1237),(5047,1243),(5043,1251))
area(76,[(4954,1185),(4967,1171),(5023,1168)],toNorth[::-1])
area(77,[(4944,1198),(4954,1195)],toSouth,[(4994,1250),(4981,1253),(4950,1251),(4943,1236)])
area(535,toNorth[::-1],toSouth,toEast,[(5069,1242),(5063,1211),(5033,1190),(5023,1168)])
area(536,toEast,[(5023,1257),(5002,1253)])
# Meet Kosled and Sperdia at the same tip, with no overshoot from Cossiland.
borderKS=arc((4926,1185),(4934,1191),(4944,1195),(4949,1197),(4954,1195))
area(232,[(4938,1181),(4926,1185)],borderKS,[(4938,1181)])
area(77,borderKS,[(4949,1202),(4930,1206),(4924,1194)])
del z
z=np.array(D);del D,dr
z[sea]=0
# Unpainted world land is still dry land. Preserve it as reference terrain.
z[(z==0)&~sea]=899
# Small islands visible in the world height mask off the southern coast. They
# have no native political polygon. Link only this group to Venner provisionally.
group=z[int(Y(1545)):int(Y(1568)),int(X(4422)):int(X(4495))]
group[group==899]=14
# Restore fan-shaped coastline at the southern cut of Venner. Keep remote isles separate.
edges=core[3996,:4182];south=z[T+3997:T+4650,L:L+4182]
grid=np.arange(4182)
for j in range(653):
 v=south[j]
 v[(grid>1920)&(v>0)&(v<500)]=14
 v[(grid<300)&(v>0)&(v!=899)]=67
 if j<78:
  for xb,xt,k in [(2474,2424,14),(4147,4092,14),(156,72,67)]:
   l=int(xb+(xt-xb)*j/78)
   if xb==2474:v[l:l+16]=k
   else:v[l-14:l]=k
# Prevent detached specks where a coast meets the original cut. Reconcile
# land/water signed distances along each ocean cut, retaining native shore to either side.
def elast(row,base):
 first=(row>0)
 xx=np.arange(len(row))
 def sdf(b):
  ed=xx[1:][b[:-1]!=b[1:]]
  if len(ed)==0:return np.full(len(row),180 if b[0] else -180)
  i=np.searchsorted(ed,xx);d0=np.minimum(abs(xx-ed[(i-1).clip(0,len(ed)-1)]),abs(xx-ed[i.clip(0,len(ed)-1)]))
  return (d0+.5)*np.where(b,1,-1)
 a=sdf(first)
 for j,r in enumerate(base):
  y=j/len(base);t=1-(3*y*y-2*y*y*y)
  cut=a*t+sdf(r>0)*(1-t)+np.sin(j*.24)*1.2*np.sin(y*np.pi)
  add=(cut>0)&(r==0)
  r[add]=row[add];r[cut<=0]=0
elast(core[3996,:4182],south[:78])
elast(core[0,:],z[T-78:T,L:L+7994][::-1])
elast(core[:3997,-1],z[T:T+3997,L+7994:L+7994+67].T)
elast(core[:3997,0],z[T:T+3997,L-67:L].T[::-1])
# The Sperdia finger connects to the eastern bank, then meets the
# outer kingdom on an oblique line. Preserve the exact eastern cut.
u=z[T+1680:T+1900,L+7994:L+8294]
yy,xx=np.indices(u.shape)
front=np.interp(xx,[0,34,53,85,190,300],[176,161,137,117,46,8])+2*np.sin(xx*.14)
u[u>0]=np.where(yy<front,77,527)[u>0]
# Erase old hand-drawn surrogates in the peninsula and off its coastline.
m=z[T:T+7182,L:L+7994]
m[:3997]=core[:3997]
m[3997:,4182:7856]=core[3997:,4182:7856]
m[3997:,7856:]=0
# Old southern islet margins outside the Grimmel frame.
z[T+7182:,L+4182:L+7994]=0
# Clean up isolated slivers and tiny crossed boundary fragments in the outer
# interpolated strips. No native pixel or original island can be removed.
for j0,j1,i0,i1 in [(0,T,0,W),(T,T+3997,0,L),(T,T+3997,L+7994,W),(T+3997,T+4650,0,L+4182)]:
 patch=z[j0:j1,i0:i1]
 from PIL import ImageFilter
 # A compact majority pass closes single-cell spurs, excluding coastlines.
 for rep in range(2):
  rr,cc0=np.where((patch[1:-1,1:-1]!=patch[1:-1,2:])|(patch[1:-1,1:-1]!=patch[1:-1,:-2])|(patch[1:-1,1:-1]!=patch[2:,1:-1])|(patch[1:-1,1:-1]!=patch[:-2,1:-1]))
  rr+=1;cc0+=1
  v=np.stack([patch[rr+y,cc0+x] for y in [-1,0,1] for x in [-1,0,1]])
  k=np.median(v,axis=0).astype(np.uint16)
  sel=((v==k).sum(0)>=6)&(k!=0)&(v[4]!=0)
  patch[rr[sel],cc0[sel]]=k[sel]
# Snap the last subcell at each transition to the nearest native country.
for r,q in [(m[0],z[T-1,L:L+7994]),(m[:3997,0],z[T:T+3997,L-1]),(m[:3997,-1],z[T:T+3997,L+7994]),(m[3996,:4182],z[T+3997,L:L+4182])]:
 assert np.count_nonzero(q!=r)<24
 q[:]=r

np.save('build/mesh',z)
json.dump(cfg,open('build/grid.json','w'))
print('assembled',z.shape,flush=True)
