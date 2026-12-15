from raw import *
def optimize(a,b,params):
 a=np.array(Image.open(a+'land.png'),dtype=bool)
 b=np.array(Image.open(b+'land.png'),dtype=bool)
 # use blocked averages
 def mse(p,step=1):
  x,y,sx,sy=p
  xi=np.arange(max(0,int(x+.5)),min(a.shape[1],int(x+b.shape[1]*sx+.5)),step)
  yi=np.arange(max(0,int(y+.5)),min(a.shape[0],int(y+b.shape[0]*sy+.5)),step)
  u=((xi+.5-x)/sx).astype(int);v=((yi+.5-y)/sy).astype(int)
  return np.mean(a[yi[:,None],xi]!=b[v[:,None],u])
 p=np.array(params,dtype=float)
 print('initial',p,mse(p,2))
 for step in (12,7,4,2,1,.5,.2,.1,.05):
  for k in range(4):
   start=p.copy()
   for i in [0,1,2,3,4,5]:
    d=np.eye(4)[i%4]*step
    if i==4 or i==5:d[i-2]=-step/(b.shape[1-i%2])
    if i==2 or i==3:d*=1/(b.shape[3-i])
    n=3 if step>=1 else 1
    p=min([p+d*j for j in (0,-1,1,-2,2)],key=lambda x:mse(x,n))
   if np.array_equal(p,start):break
  print(step,p,mse(p))
 return p
c=optimize('w','c',[4210,1110,.086,.086])
g=optimize('w','g',[4550,1320,.083,.083])
gc=np.r_[(g[:2]-c[:2])/c[2:],g[2:]/c[2:]]
print(gc)
