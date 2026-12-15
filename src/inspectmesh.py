from layout import *
m=np.load('build/mesh.npy',mmap_mode='r')
T,L=2240,3200
p=np.zeros((900,3),np.uint8)
p[501:822]=pal[1:]*.42+[85,91,57]
p[1:277]=[list(bytes.fromhex(q['fill'][1:])) for q in parts[1:]]
p[0]=[180,227,238]
z=m[160::7,30::7]
col=p[z]
ed=(z!=np.roll(z,1,0))|(z!=np.roll(z,1,1))
col[ed]=col[ed]*.48
Image.fromarray(col).save('build/demo.png')
for lab,r,q in [('N',m[T,L:L+7994],m[T-1,L:L+7994]),('W',m[T:T+3997,L],m[T:T+3997,L-1]),('E',m[T:T+3997,L+7993],m[T:T+3997,L+7994]),('S',m[T+3996,L:L+4182],m[T+3997,L:L+4182])]:
 print(lab,'total mismatch',np.sum(r!=q),'positions',np.where(r!=q)[0][:45])
for j in [T-230,T-120,T-1,T+3997,T+4030,T+4096]:
 row=m[j];print(j-T,' '.join(str(x-L)+'.'+str(row[x])for x in np.r_[0,np.where(row[1:]!=row[:-1])[0]+1] if 500<x<12000)[:600])
