// Curvature regularisation and low-amplitude watershed variation.
// Topological tests reject changes that join islands, cut an isthmus,
// create a hole or lose a component. Water and the Grimmel master stay fixed.
#include <vector>
#include <cmath>
#include <algorithm>
#include <cstdio>
#include <cstdint>
using namespace std;
constexpr int W=13440,H=9600,N=W*H;
using ID=uint16_t;
double hash2(int i,int j){
 uint32_t v=uint32_t(i)*0x9e3779b1u ^ uint32_t(j)*0xba2f8c75u;
 v=(v^(v>>16))*0x7feb352du;v=(v^(v>>15))*0x846ca68bu;
 return double(v^(v>>16))/2147483648.-1.;
}
double noise(double x,double y,int a,int b){
 int i=floor(x),j=floor(y);x-=i;y-=j;x=x*x*(3-2*x);y=y*y*(3-2*y);
 i+=a;j+=b;
 return (1-y)*((1-x)*hash2(i,j)+x*hash2(i+1,j))+y*((1-x)*hash2(i,j+1)+x*hash2(i+1,j+1));
}
const int ring[]={1,W+1,W,W-1,-1,-1-W,-W,1-W};
bool simple(ID*a,int p,int v){
 int changes=0,prev=a[p+ring[7]]==v,attached=0;
 for(int k=0;k<8;k++){
  int on=a[p+ring[k]]==v;
  if(on&&!prev)changes++;
  if(on&&!(k&1))attached++;
  prev=on;
 }
 return changes==1&&attached;
}
int main(){
 vector<ID> data(N),to(N);ID*a=data.data();
 auto f=fopen("build/proposed.bin","rb");if(!f||fread(a,sizeof(ID),N,f)!=N)return 1;fclose(f);
 vector<int> zone;
 for(int y=2100;y<6330;y++)for(int x=3100;x<11300;x++){
  if((y>=4652&&x>=7382&&x<11056)||abs(y-2240)<4||abs(y-6237)<4||abs(x-3200)<4||abs(x-11194)<4)continue;
  int p=y*W+x;ID k=a[p];if(!k||k>=500)continue;
  bool coast=false,edge=false;
  for(int d:{1,4,10,18})for(int b:ring){int t=a[p+d*b];coast|=t==0||t>=500;edge|=t!=k;}
  if(edge&&!coast)zone.push_back(p);
 }
 // Move vertices coherently between ridges. Keep narrow and crowded states
 // legible. Each sampled destination gets a single prior owner.
 for(int p:zone){
  int x=p%W,y=p/W;double amp=(x>5750&&x<6300&&y>4150&&y<4560)?.64:1;
  auto offset=[&](int s){
   double v=0;
   for(auto [r,l]:{pair<int,double>{93,7.4},{43,5.4},{21,2.6},{11,1.15},{5,.52}})
    v+=l*noise((double)x/r,(double)y/r,8*r+s,s+103*r);
   return int(round(amp*v));
  };
  int q=p+offset(4)+W*offset(13);
  int tally[20]={},keys[20]={},n=0;
  int r=amp<1.?5:8;
  for(int j=-r;j<=r;j+=2)for(int i=-r;i<=r;i+=2){
    int w=r*r+6-j*j-i*i;if(w<=0)continue;
    int id=a[q+i+j*W];int t=0;while(t<n&&keys[t]!=id)t++;
    if(t==n&&n<19)keys[n++]=id;
    tally[t]+=w;
  }
  int k=keys[max_element(tally,tally+n)-tally];
  if(k&&k<500)to[p]=k;
 }
 for(int pass=0;pass<18;pass++){
  int count=0;
  for(size_t i=0;i<zone.size();i++){
   int p=zone[(pass&1)?zone.size()-1-i:i];ID v=to[p];
   if(!v||v==a[p])continue;
   if(simple(a,p,v)&&simple(a,p,a[p])){a[p]=v;count++;}
  }
  if(count==0)break;
 }
 vector<ID> tmp=data;
 for(int p:zone){
  // Tiny stair spurs can be rounded while retaining all islands.
  int id=a[p];for(int k=0;k<8;k+=2){
   int v=a[p+ring[k]];if(v==id||!v||v>=500)continue;
   int votes=0;for(int d:ring)votes+=tmp[p+d]==v;
   if(votes>=6&&simple(a,p,v)&&simple(a,p,id)){a[p]=v;break;}
  }
 }
 f=fopen("build/refined.bin","wb");fwrite(a,sizeof(ID),N,f);fclose(f);
}
