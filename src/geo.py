from raw import *
from ctypes import *
dll=CDLL('./lib.so')
def cc(m):
 a=np.ascontiguousarray(m,dtype=np.int32)*-1
 n=dll.conn(c_void_p(a.ctypes.data),a.shape[1],a.shape[0])
 return a,np.bincount(a.ravel())
def nearest(a):
 a=np.array(a,dtype=np.int32,order='C',copy=True)
 dst=np.empty_like(a)
 dll.near(c_void_p(a.ctypes.data),a.shape[1],a.shape[0],c_void_p(dst.ctypes.data))
 return a,dst
def chunks(m):
 a=np.ascontiguousarray(m,dtype=np.uint16)
 o=np.zeros_like(a,dtype=np.int32)
 n=dll.chunks(c_void_p(a.ctypes.data),c_void_p(o.ctypes.data),a.shape[1],a.shape[0])
 counts=np.bincount(o.ravel())
 iy,ix=np.nonzero((o>0)&(o!=np.roll(o,1,axis=1)))
 keys,ii=np.unique(o[iy,ix],return_index=True)
 return o,counts,{int(k):(int(a[y,x]),int(x),int(y)) for k,x,y in zip(keys,ix[ii],iy[ii])}
