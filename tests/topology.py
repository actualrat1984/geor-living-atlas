"""Geographic build audit using the working mesh and shared-library helpers."""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'src'))
from layout import *
from collections import Counter
a=np.load('build/mesh.npy',mmap_mode='r')
b=np.memmap('build/refined.bin',np.uint16,mode='r',shape=a.shape)
# Compare the whole area in which relaxation can change political ownership.
inside=(slice(930,7160),slice(2210,12220))
def connected_components(m):
 field,num,lookup=chunks(m[inside])
 return Counter(int(v[0]) for v in lookup.values() if 0<v[0]<500 and v[0]!=249)
orig=connected_components(a);after=connected_components(b)
assert orig==after,(orig-after,after-orig)
print('Connected component counts retained for every political territory in the redrawn area.')
for n in range(0,len(a),300):
 x=a[n:n+300];y=b[n:n+300]
 assert np.array_equal((x>0)&(x!=249)&(x<500),(y>0)&(y<500))
print('The political footprint is unchanged except for removal of the Ruins of Baoth.')
