from geo import *
from pathlib import Path
import json
here=Path('app/data')
def load(s):return json.loads((here/(s+'.json')).read_text())
parts=load('places')
ox,oy,ux,uy=load('w')['transform']
a=np.load('build/claims.npy',mmap_mode='r')
land=np.load('build/planetland.npy',mmap_mode='r')
pal=np.load('build/colour.npy')
core=np.asarray(Image.open(here/'unified-ids.png'))
bounds=[3830,880,5140,1840]
def show(fn,bounds,step=1.2,clip=None):
 x,y,r,b=bounds
 w,h=int((r-x)*step),int((b-y)*step)
 xarr=x+(np.arange(w)+.5)/step;yarr=y+(np.arange(h)+.5)/step
 def resample(d,x,y):return d[y.astype(int)[:,None],x.astype(int)]
 c=resample(a,xarr,yarr);m=resample(land,xarr,yarr)
 tp=np.array([list(bytes.fromhex(q['fill'][1:])) if q else [0,0,0] for q in parts])
 col=pal[c].astype(float)*.48+[83,87,56];col[c==0]=[232,203,173]
 col[~m]=[193,231,242]
 X,Y=(xarr-ox)/ux,(yarr-oy)/uy
 inside=((X>=0)&(X<7994))[None,:]&((Y>=0)&(Y<3997))[:,None]
 k=resample(core,X.clip(0,7993),Y.clip(0,7181))
 k[((X<0)|(X>=7994))[None,:]|((Y<0)|(Y>=7182))[:,None]]=0
 if clip is not None:
  s,L,T=clip
  k=resample(s,(X+L).clip(0,s.shape[1]-1),(Y+T).clip(0,s.shape[0]-1))
 col[k>0]=tp[k[k>0]]
 e=np.zeros_like(k,bool)
 for axis in [0,1]:
  e|=((k>0)&(np.roll(k,1,axis)!=k))|((k==0)&(c!=np.roll(c,1,axis)))|(m!=np.roll(m,1,axis))&(k==0)
 col[e]*=.4
 im=Image.fromarray(col.astype('uint8'));d=ImageDraw.Draw(im)
 if clip is None:
  for i in np.unique(c):
   v=(c==i)&(k==0)&m
   if i==0 or v.sum()<80:continue
   j,l=np.nonzero(v)
   n=np.argmin((j-j.mean())**2+(l-l.mean())**2)
   d.text((l[n],j[n]),str(i-1),font=ImageFont.load_default(size=19),anchor='mm',fill='black',stroke_width=2,stroke_fill='white')
  for u in range(x,r,50):
   d.text(((u-x)*step,10),str(u),fill='black',font=ImageFont.load_default(size=13))
  for v in range(y,b,25):
   d.text((0,(v-y)*step),str(v),fill='black',font=ImageFont.load_default(size=13))
 im.save('build/'+fn+'.png')
if __name__=='__main__':show('land',[3910,930,5040,1580],1.28)
