#include <vector>
#include <cmath>
#include <algorithm>
#include <cstdint>
#include <cstdio>
#include <queue>
using namespace std;
extern "C" int conn(int *o,int w,int h){
 int next=0;
 vector<int> q;
 for(int i=0;i<w*h;i++) if(o[i]==-1){
  o[i]=++next;q.clear();q.push_back(i);
  auto f=[&](int j){if(o[j]==-1){o[j]=next;q.push_back(j);}};
  for(size_t k=0;k<q.size();k++){
   int j=q[k];if(j>=w)f(j-w);if(j<w*h-w)f(j+w);if(j%w)f(j-1);if((j+1)%w)f(j+1);
  }
 }
 return next;
}
extern "C" void near(int *o,int w,int h,int *dst){
 int n=w*h;
 // Euclidean nearest-site transform in two dimensions.
 vector<int> v(max(w,h)),src(max(w,h)),data(max(w,h)); vector<double> z(max(w,h)+1);
 for(int j=0;j<n;j++)dst[j]=o[j]>0?0:500000000;
 for(int ax=0;ax<2;ax++){
 int L=ax?h:w,inc=ax?w:1;
 for(int a=0;a<(ax?w:h);a++){
  int k=0, off=ax?a:a*w;
  v[0]=0;z[0]=-1e20;z[1]=1e20;
  for(int b=0;b<L;b++){
   src[b]=dst[off+b*inc];data[b]=o[off+b*inc];if(!b)continue;
   double s;
   while(true){
    int r=v[k];s=((src[b]+b*b)-(src[r]+r*r))/(2.*(b-r));
    if(s>z[k])break;k--;
   }
   v[++k]=b;z[k]=s;z[k+1]=1e20;
  }
  k=0;
  for(int b=0;b<L;b++){
   while(z[k+1]<b)k++;
   int r=v[k];dst[off+b*inc]=(b-r)*(b-r)+src[r];o[off+b*inc]=data[r];
  }
 }
 }
}
extern "C" int chunks(const uint16_t *a,int *o,int w,int h){
 int next=0;vector<int>q;
 for(int i=0;i<w*h;i++)if(a[i]&&!o[i]){
  o[i]=++next;q.clear();q.push_back(i);
  auto f=[&](int j){if(o[j]==0&&a[j]==a[i]){o[j]=next;q.push_back(j);}};
  for(size_t k=0;k<q.size();k++){
   int j=q[k];if(j>=w)f(j-w);if(j<w*h-w)f(j+w);if(j%w)f(j-1);if((j+1)%w)f(j+1);
  }
 }
 return next;
}
