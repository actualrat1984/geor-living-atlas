from layout import *
rd=Path('build')
m=np.load(rd/'mesh.npy',mmap_mode='r')
world=np.load(rd/'ambient.npy',mmap_mode='r')
pal=np.load(rd/'colour.npy')
p=np.zeros((900,3),np.uint8);strk=p.copy()
p[501:822]=pal[1:]*.38+[90,92,56]
strk[501:822]=pal[1:]
p[1:277]=[list(bytes.fromhex(q['fill'][1:])) for q in parts[1:]]
strk[1:277]=[list(bytes.fromhex(q['color'][1:])) for q in parts[1:]]
orig=np.asarray(Image.open(here/'central.webp').convert('RGB'))
for i,q in enumerate(parts):
 if not q or not q.get('source',{}).get('c'):continue
 if i not in [14,66,67,70,71,72,73,74,76,77,221,222,223,224,227,228,230,232,234,239]:continue
 colors=orig[::3,::3][core[:3997:3,::3]==i]
 p[i]=np.percentile(colors,52,axis=0)
# Source positions for replacement polygons. Only these IDs bleed into
# adjoining countries in the former world version.
for i,j in {39:71,40:71,3:72,2:73,1:227,7:239,8:74,31:76,27:70,90:67,89:67,91:66,18:14,32:77,33:232}.items():p[501+i]=p[j]
p.tofile(rd/'paint.rgb');strk.tofile(rd/'line.rgb')
np.where(world,world+500,0).astype('<u2').tofile(rd/'wk.bin')
m.tofile(rd/'hr.bin')
