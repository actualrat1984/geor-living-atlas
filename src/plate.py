"""Create quantitative GIS layers for the Central cartographic plate.
The compositing renderer uses original ink coverage and territory colors."""
from combine import *
from PIL import ImageFilter
import math
u,v=3800,2050
B=b[v:,u:];C=c[v:,u:]
imgs=np.asarray(Image.open('cbase.png'))[v:,u:]
shared=[i for i,p in enumerate(parts) if i and 'g' in p['source']]
ven=ix['Vennerian Trade Republic']
# preserve the main Venner landmass and its text. Render in the seam only.
y,x=np.indices(B.shape,dtype=np.int32);x+=u;y+=v
inside=(np.isin(B,shared)|np.isin(C,shared))&((C!=ven)|(B!=ven)|(x>4340)|(y<3330))
inside|=(B!=C)|(B==ix["Pinnaport"])
inside&=(x>3825)&(y>2080)
border=np.zeros_like(B,bool)
emp=np.zeros_like(B,bool)
shore=np.zeros_like(B,bool)
isemp=np.isin(B,[ix[title(l['text']).title()] for l in data('g')['labels'][42:71]]) 
for ax in [0,1]:
 for o in [-1,1]:
  n=np.roll(B,o,axis=ax)
  edge=(B!=n)&(inside|np.roll(inside,o,axis=ax))
  edge[[0,-1] if ax==0 else [],:]=False
  if ax==1:edge[:,[0,-1]]=False
  border|=edge
  shore|=edge&((B==0)|(n==0))
  emp|=edge&(np.roll(isemp,o,axis=ax)!=isemp)&(B!=0)&(n!=0)&(y>3010)&(np.roll(np.isin(B,shared),o,axis=ax)|np.roll(B==ven,o,axis=ax))
def proximity(mask):
 return np.sqrt(nearest(mask.astype(np.int32))[1],dtype=np.float32)
d=proximity(border)
coast=proximity(shore)
imperial=proximity(emp)
old=np.zeros_like(B,bool)
for ax in [0,1]:old|=C!=np.roll(C,1,axis=ax)
before=proximity(old)
# Samples of the original fills calibrate each polygon and the paper relief.
fills=np.zeros((len(parts),3),np.uint8);line=np.zeros_like(fills)
for i,p in enumerate(parts):
 if not p:continue
 s=p['colors'].get('c',p['colors'].get('g','#a7a97c'))
 line[i]=list(bytes.fromhex(s[1:]))
 vals=imgs[(C==i)&(before>13)]
 if len(vals):fills[i]=np.median(vals,axis=0)
 else:fills[i]=np.array([165,187,104])*.73+line[i]*.27
fills[0]=[188,250,255]
# Determine where original ink can be read by shape and position.
positions={43:(7480,2360,.70),2:(4654,3605,1),
 1:(5275,3720,.64),3:(5675,3790,.76),4:(6680,3330,.90),5:(6140,3696,.74),6:(6168,3408,.79),7:(5858,3344,.83),8:(5370,3927,.93),9:(5294,3463,.95),10:(6358,3648,.75),11:(6344,3832,.85),
 15:(7000,2634,.95),16:(6584,3004,.89),17:(5931,2742,.82),18:(5945,3205,.9),19:(6250,3112,.91),20:(5320,3287,.92),21:(5646,3289,.84),22:(5485,3157,.89),23:(5740,3091,.9),24:(6197,2871,.92),25:(5887,2946,.78),26:(5624,2958,.86),27:(5340,2884,.83),28:(5044,2821,.73),29:(4784,2702,.9),30:(4703,2350,1),31:(4368,2730,.94),32:(4424,3052,.94),33:(4018,2964,1),34:(4238,3088,.80),35:(5400,2415,.78),36:(5605,2300,.74),37:(5796,2624,.73),38:(5550,2774,.7),39:(6180,2318,.95),40:(6380,2432,.9),41:(6545,2427,.95),42:(6407,2772,.70),56:(4053,2551,1),
}
# high contrast ink masks. Connected components preserve text & diacritics.
txt=data('c')['labels']
patches=[]
for i,(tx,ty,scale) in positions.items():
 l=txt[i];cx,cy=np.rint(l['position']).astype(int)
 oid=c[cy,cx];letter=parts[oid]['name'] if oid else 'Venner Sea'

 rad=490 if i!=1 else 550
 x0=max(0,cx-u-rad);y0=max(0,cy-v-rad)
 sl=np.s_[y0:cy-v+rad,x0:cx-u+rad]
 a=imgs[sl].max(2);ang=l['rotation']*np.pi/180
 dx=x[sl]-cx;dy=y[sl]-cy
 dx,dy=dx*np.cos(ang)+dy*np.sin(ang),-dx*np.sin(ang)+dy*np.cos(ang)
 halfw,halfh={2:(268,155),43:(135,38),1:(239,126),3:(244,86),4:(246,140),5:(178,65),6:(140,46),7:(150,52),8:(138,66),9:(147,38),10:(126,35),11:(106,30),15:(362,89),16:(167,44),17:(167,43),18:(143,55),19:(130,39),20:(207,53),21:(92,40),22:(114,72),23:(125,40),24:(114,43),25:(130,38),26:(88,65),27:(204,60),28:(118,62),29:(161,56),30:(308,85),31:(143,55),32:(137,54),33:(146,49),34:(50,26),35:(180,42),36:(235,62),37:(231,55),38:(146,48),39:(129,37),40:(114,39),41:(100,32),42:(119,50),56:(124,60)}[i]
 roi=(abs(dx)<=halfw)&(abs(dy)<=halfh)
 if i==1:roi=(x[sl]>5051)&(x[sl]<5473)&(y[sl]>3600)&(y[sl]<3940)&((y[sl]<3890)|(x[sl]<5230))
 if i==25:roi=roi&(dy>-25)
 if i==27:roi=roi&(dx>-184)
 if i==33:roi=roi&(dx>-115)
 ci,s=cc((a<75)&roi)
 good=np.bincount(ci.ravel(),weights=((a<25)&roi).ravel(),minlength=len(s))
 ink=(good[ci]>max(1,l['size']*.1))&(ci>0)
 py,px=np.where(ink)
 if len(px)==0:print('no ink',letter);continue
 rect=(int(px.min())+x0+u,int(py.min())+y0+v,int(px.max())+x0+u+1,int(py.max())+y0+v+1)
 alpha=np.clip((110.-a)/102,0,1)*(np.asarray(Image.fromarray(ink).convert('L').filter(ImageFilter.MaxFilter(3)))/255)
 fn='tiles/label%d.png'%i
 Image.fromarray(np.uint8(alpha*255)).crop((px.min(),py.min(),px.max()+1,py.max()+1)).save(fn)
 # Optimize the ink footprint against the corrected territory.
 px,py=px-px.min()-(px.max()-px.min())/2,py-py.min()-(py.max()-py.min())/2
 skip=max(1,len(px)//110);px=px[::skip];py=py[::skip]
 xstart,ystart=tx,ty
 if i!=2:
  best=-1e8
  for fac in [1,.94,.88,.82,.75,.68,.58,.48]:
   sc=fac*scale
   for step,N in [(13,12),(3,4)]:
    sy,sx=np.mgrid[-N:N+1,-N:N+1].reshape(2,-1,1)*step
    sy+=(ty if step==3 else ystart)-v;sx+=(tx if step==3 else xstart)-u
    yy=np.clip(sy+np.rint(py*sc).astype(int),0,B.shape[0]-1)
    xx=np.clip(sx+np.rint(px*sc).astype(int),0,B.shape[1]-1)
    good=(B[yy,xx]==oid)&((sy+np.rint(py*sc).astype(int))<len(B)-4)
    merit=-(~good).mean(1)*100+np.minimum(d[yy,xx],26).mean(1)*.055+np.minimum(d[yy,xx],13).min(1)*.04-((sy[:,0]-ystart+v)**2+(sx[:,0]-xstart+u)**2)*.000048+fac*3.9
    j=merit.argmax()
    if merit[j]>best:
     best=merit[j];tx,ty,z=int(sx[j,0]+u),int(sy[j,0]+v),sc
  scale=z
  if b[ty,tx]!=oid:print('bad',i,letter,tx,ty)
 print(i,letter,tx,ty,round(scale,2))
 patches.append([i,int(oid),tx,ty,scale])
# Salient mountains. Avoid dark labels in their source neighbourhoods.
ridge=np.zeros_like(B,np.uint8)
for cx,cy,rx,ry,tx,ty in [(4703,2355,490,195,4703,2355),(6000,2489,226,78,5810,2537),(6418,3210,150,112,6495,3164),(5140,3765,136,154,5430,3740),(5912,3668,180,122,6052,3555),(4267,2949,124,140,4320,2949),(6575,2570,102,90,6484,2571),(5707,2910,139,90,5658,2975),(5455,3948,160,85,5400,3945)]:
 sl=np.s_[cy-v-ry:cy-v+ry,cx-u-rx:cx-u+rx]
 px=imgs[sl].max(2).astype(float);avg=np.array(Image.fromarray(px.astype('uint8')).filter(ImageFilter.GaussianBlur(4)))
 aa=np.clip((avg-px)*2,0,200)
 aa[(np.asarray(Image.fromarray((px<26).astype('uint8')).filter(ImageFilter.MaxFilter(5)))>0)|(before[sl]<10)]=0
 aa*=np.clip(5*(1-((x[sl]-cx)/rx)**2-((y[sl]-cy)/ry)**2),0,1)
 target=ridge[ty-v-ry:ty-v+ry,tx-u-rx:tx-u+rx]
 target[:min(len(aa),len(target))]=aa[:min(len(aa),len(target))]
# Boundary shader fields, signed coastline and emboss.
def layer(a,n):Image.fromarray(np.uint8(a)).save('tiles/'+n+'.png',compress_level=2)
layer(fills[B],'fills');layer(line[B],'borders')
layer(np.stack([np.minimum(d*8,255),np.minimum(coast*2,255),np.minimum(imperial*5,255)],2),'dist')
alpha=np.where(inside,255,np.clip((10-d)*48,0,255))
water=(B==0)&(x<7580)&(x>4070)&(y>2335)
alpha[water]=np.maximum(alpha[water],np.maximum(np.clip((120-coast[water])*4,0,255),np.clip((70-before[water])*7,0,255)))
alpha[(B==0)&(x>4310)&(x<4990)&(y>3340)]=255
layer(np.stack([alpha,ridge,255*(B>0)],2),'alpha')
layer(imgs[40:220,520:800],'sample')
json.dump([u,v,patches],open('tiles/layout.json','w'))
