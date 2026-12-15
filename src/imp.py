from geo import *
from PIL import ImageFont
def spline(p,k=.5):
 q=np.vstack((p[:1],p,p[-1:]))
 a,b,c,d=q[:-3],q[1:-2],q[2:-1],q[3:]
 return np.array([(1-3*t*t+2*t**3)*b+(3*t*t-2*t**3)*c+(c-a)*k*t*(1-t)**2-(d-b)*k*(1-t)*t*t for t in np.linspace(0,1,16)]).transpose(1,0,2).reshape(-1,2)
def imp(k=.45,wd=15,preview=False):
 d=data('g')
 a=np.load('gcore.npy',mmap_mode='r')[:1300,:3600]==11
 im=Image.fromarray(a.astype(np.uint8)*255)
 draw=ImageDraw.Draw(im)
 for v in d['paths']:
  p=points(v);ps=spline(p,k)
  draw.line([tuple(q) for q in ps],fill=0,width=wd,joint='curve')
 lab,count=cc(np.asarray(im)>0)
 ids={}
 for i in range(42,71):
  l=d['labels'][i]
  x,y=np.rint(l['position']).astype(int);n=lab[y,x]
  ids.setdefault(int(n),[]).append(i)
 missing=[(i,int(x)) for i,x in enumerate(count) if x>1000 and i not in ids and i]
 print(k,wd,[(n,v)for n,v in ids.items() if len(v)>1 or n==0],missing)
 if preview:
  vec=np.array(Image.open('gbase.png').crop((0,0,3600,1300)))
  vec[(np.asarray(im)==0)&a]=[194,70,0]
  out=Image.fromarray(vec)
  dr=ImageDraw.Draw(out)
  for i,n in missing:
   ys,xs=np.where(lab==i)
   print(i,xs.min(),ys.min(),xs.max(),ys.max())
   dr.text((xs.mean(),ys.mean()),str(i),font=ImageFont.load_default(size=32),fill='#ffee30')
  out.resize((1800,650)).save('cp.png')
 return lab,count,ids
if __name__=='__main__':
 for k in [.2,.4,.5]:
  for w in [10,16,22]:imp(k,w,k==.5 and w==22)
