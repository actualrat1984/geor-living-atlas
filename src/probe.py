from layout import *
m=np.load('build/mesh.npy',mmap_mode='r')
T,L=2240,3200
for j in [1040,1060,1080,1090,1100,1120,1150,1165,1185,1190,1212,1230,1260,1275,1292,1302,1310,1320,1330,1340,1360,1400,1430,1440,1480]:
 r=m[round((j-oy)/uy)+T];print(j,' '.join('%d.%d'%(ox+(i-L)*ux,r[i]) for i in np.r_[0,np.where(r[1:]!=r[:-1])[0]+1] if i<L+2 or i>=L+7994 or j<1105))
for n in [228,14,71,72,73,227,239,74,230,76,224,70,222,221,66,223,67,232,234,77]:
 r=m[::5,::5]==n;l,ss=cc(r)
 for i in np.argsort(-ss)[1:10]:
  yy,xx=np.where(l==i);print(n,len(xx), (xx.min()*5-L,yy.min()*5-T,xx.max()*5-L,yy.max()*5-T)) if len(xx)>15 or i==np.argmax(ss[1:])+1 else None
