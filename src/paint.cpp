/* Cartographic plate renderer. Re-use the Central print through the imperial
   frontier and the original Grimmel print south of it. All coastlines and
   interpolated territories use the same ownership model as hit testing. */
#include <cstdint>
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <vector>
#include <stdexcept>
#include <string>
using namespace std;
using byte_t=uint8_t;
using ID=uint16_t;
struct Ink{byte_t v[3];};
template<class T>vector<T> read(const char* name,size_t n){
 FILE*f=fopen(name,"rb"); vector<T> p(n);
 if(!f||fread(p.data(),sizeof(T),n,f)!=n)throw runtime_error(name);fclose(f);return p;
}
template<class T>void save(const char* name,const vector<T>& p){
 FILE*f=fopen(name,"wb");if(!f||fwrite(p.data(),sizeof(T),p.size(),f)!=p.size())throw runtime_error(name);fclose(f);
}
inline double clamp1(double t){return clamp(t,0.,1.);}
inline double fade(double v){v=clamp1(v);return v*v*(3-2*v);}
inline double mix(double a,double b,double u){return a+(b-a)*u;}
inline byte_t col(double v){return (byte_t)clamp(v+.5,0.,255.);}
double grain(int i,int j){
 uint32_t a=uint32_t(i)*73856093u^uint32_t(j)*19349663u;
 a=(a^(a>>16))*0x7feb352du;a=(a^(a>>15))*0x846ca68bu;
 return double(a^(a>>16))*(1./4294967296.)-.5;
}
inline double fb(double x,double y){
 int i=floor(x),j=floor(y);double u=fade(x-i),v=fade(y-j);
 return mix(mix(grain(i,j),grain(i+1,j),u),mix(grain(i,j+1),grain(i+1,j+1),u),v);
}
// Fixed-point chamfer fields. All distance passes use the same 8-neighbour stencil.
vector<uint16_t> dist(const vector<ID>& z,int W,int H,bool coast){
 int n=W*H;
 vector<uint16_t> d(n,4096);
 for(int i=0;i<n;++i){
  if(i%W&&((coast?!!z[i-1]:z[i-1])!=(coast?!!z[i]:z[i])))d[i-1]=d[i]=0;
  if(i>=W&&((coast?!!z[i-W]:z[i-W])!=(coast?!!z[i]:z[i])))d[i-W]=d[i]=0;
 }
 for(int y=1;y<H;++y)for(int i=y*W+1;i<(y+1)*W-1;++i)
  d[i]=min((int)d[i],min(min(d[i-1],d[i-W])+10,min(d[i-W-1],d[i-W+1])+14));
 for(int y=H-2;y>=0;--y)for(int i=(y+1)*W-2;i>y*W;--i)
  d[i]=min((int)d[i],min(min(d[i+1],d[i+W])+10,min(d[i+W-1],d[i+W+1])+14));
 return d;
}
int main(){
 const int W=13440,H=9600,N=W*H;
 const auto c=read<Ink>("build/c.rgb",7994*3997),g=read<Ink>("build/g.rgb",3674*4770),wv=read<Ink>("build/w.rgb",8000*4000);
 const auto palette=read<Ink>("build/pigment.rgb",900),line=read<Ink>("build/line.rgb",900);
 auto base=wv;
 // Suppress phantom shorelines in open water where the hand-drawn
 // original coast occupied a different position. Use broad bathymetry only.
 vector<Ink> shelfColor=wv;
 for(int iy=860;iy<1850;iy++)for(int ix=3900;ix<5120;ix++){
   int sum[3]={},n=0;
   for(int i=-12;i<=12;i+=3)for(int j=-12;j<=12;j+=3){
    Ink c=wv[(iy+i)*8000+ix+j];
    if(c.v[2]<=c.v[0]+3||c.v[2]<116)continue;
    for(int t=0;t<3;t++)sum[t]+=c.v[t];n++;
   }
   if(n>0)for(int t=0;t<3;t++)shelfColor[iy*8000+ix].v[t]=sum[t]/n;
 }
 {
 auto zones=read<ID>("build/wk.bin",8000*4000);
 for(int y=0;y<4000;y++)for(int x=0;x<8000;x++){
  int j=y*8000+x;int k=zones[j];
  int light=(int(wv[j].v[0])+wv[j].v[1]+wv[j].v[2])/3;
  if(k){
   double edge=((x&&k!=zones[j-1])||(y&&k!=zones[j-8000]))?.54:0.;
   for(int t=0;t<3;t++)base[j].v[t]=col(mix(.82*palette[k].v[t]+.18*wv[j].v[t]+.15*(light-135),32.,edge));
  }
 }
 // Blend the prime cut along the open ocean and the polar shelf.
 for(int y=0;y<4000;y++)for(int x=0;x<64;x++){
  auto&a=base[y*8000+x];auto&b=base[(y+1)*8000-x-1];
  double r=fade(x/63.);for(int t=0;t<3;t++){
   double v=(a.v[t]+b.v[t])*.5;
   a.v[t]=col(mix(v,a.v[t],r));b.v[t]=col(mix(v,b.v[t],r));
  }
 }
 save("build/base.rgb",base);
 }
 auto id=read<ID>("build/refined.bin",N);
 auto old=read<ID>("build/original.bin",N);
 auto sourceEdge=dist(old,W,H,false);
 // Keep compact ink components while rejecting old dark boundary strokes.
 vector<byte_t> graphite(N);
 for(int j=2240;j<6237;j++)for(int i=3200;i<11194;i++){
  Ink a=c[(j-2240)*7994+i-3200];
  if(max({a.v[0],a.v[1],a.v[2]})<78)graphite[j*W+i]=1;
 }
 vector<int> q;
 for(int j=2240;j<6237;j++)for(int i=3200;i<11194;i++)if(graphite[j*W+i]==1){
  q.clear();q.push_back(j*W+i);graphite[j*W+i]=2;
  int lo=i,hi=i,bt=j,tp=j,near=0,thin=0;
  for(size_t f=0;f<q.size();f++){
   int a=q[f];lo=min(lo,a%W);hi=max(hi,a%W);tp=min(tp,a/W);bt=max(bt,a/W);
   near+=sourceEdge[a]<65;thin+=sourceEdge[a]<220;
   for(int e:{1,-1,-W,W,W+1,W-1,-W+1,-W-1})if(graphite[a+e]==1){
    graphite[a+e]=2;q.push_back(a+e);
   }
  }
  int n=q.size(),size=max(hi-lo,bt-tp);
  if((near>.68*n&&size>14)||(thin>.8*n&&size>58&&n<5*size)||
   (size>178&&thin>.44*n)||(size>75&&n<3*size))
   for(int a:q)graphite[a]=3;
 }

 auto median=read<Ink>("build/median.rgb",900);
 auto edge=dist(id,W,H,false),sea=dist(id,W,H,true);
 vector<Ink> out(N),plain(N);
 const int shore[]={229,255,255},water[]={179,243,249},dark[]={63,49,39};
 #pragma omp parallel for schedule(static)
 for(int j=0;j<H;j++){
  for(int i=0;i<W;i++){
   int p=j*W+i;int k=id[p];
   int x=i-3200,y=j-2240;
   double wx=4210.15+(x+.5)*.08569352,wy=1105.5+(y+.5)*.09709582;
   int bx=floor(wx-.5),by=floor(wy-.5),at=by*8000+bx;
   double fx=wx-.5-bx,fy=wy-.5-by;
   Ink background;
   for(int t=0;t<3;t++)background.v[t]=col(mix(
    mix(base[at].v[t],base[at+1].v[t],fx),
    mix(base[at+8000].v[t],base[at+8001].v[t],fx),fy));
   double e=edge[p]*.1,s=sea[p]*.1;
   int margin=min(min(i,W-1-i),min(j,H-1-j));
   double blend=fade((margin-24.)/370.);
   bool central=x>=0&&x<7994&&y>=0&&y<3997;
   bool grim=x>=4182&&x<7856&&y>=2412&&y<7182;
   bool south=grim&&((old[p]>=1&&old[p]<=10)||old[p]>=250||y>=3997);
   Ink original={};double weight=0;
   // Baoth shore is unclaimed and remains visible.
   bool lake=false;
   bool venSea=central&&k==0&&x>4200&&x<4980&&y>3350&&y<3870;
   bool label=grim&&k==0&&((x>6980&&x<7820&&y>3450&&y<4330)
      ||(x>4260&&x<4545&&y>6230&&y<6570)||(x>4800&&x<5200&&y>4360&&y<4570));
   if(south&&k){original=g[(y-2412)*3674+(x-4182)];weight=1;}
   else if(central&&(k||lake||venSea)){
    original=c[y*7994+x];double loss=min({x,y,7993-x,3996-y});
    double falloff=172.+65.*fb(i/143.,j/114.)+55.*fb(i/83.,j/78.);
    double preserve=1-fade((e-5)/9.);
    int hi=max({original.v[0],original.v[1],original.v[2]});
    weight=lake?1.:venSea?1-fade((hi-50.)/92.):max({fade(loss/falloff),1-fade((hi-46.)/65.),preserve*fade(loss/47.)});
   }else if(label){
    original=g[(y-2412)*3674+x-4182];
    weight=1-fade((max({original.v[0],original.v[1],original.v[2]})-50.)/108.);
   }
   double grainy=grain(i,j)*7.+fb(i/11.,j/4.)*7.+fb(i/63.,j/22.)*7.+fb(i/257.,j/162.)*14.;
   double beach=1-fade(s/60.);
   double shelf=fade((s-63.)/315.);
   double border=.115*(1-fade(e/6.5));
   if(e<4&&i>4&&i<W-5&&j>4&&j<H-5){
    // Area coverage of a common edge. This softens the raster staircase on
    // the print. The interactive close view uses shared vector segments.
    constexpr int w[7]={1,6,15,20,15,6,1};
    int count=0;
    for(int u=-3;u<=3;u++)for(int v=-3;v<=3;v++)
     if(id[p+W*u+v]!=k)count+=w[u+3]*w[v+3];
    border+=.71*fade((count/4096.-.035)/.36);
   }
   double coast=1-fade((s+.4)/2.45);
   // Political overview uses the same division geometry with heavier ink.
   double coarse=(1.-fade((e+.2)/3.7))*.73;
   // Isolate the original lettering and topographical ink from the political
   // colour plates. Where the old and new boundary disagree only ink survives.
   double print=0,relief=0,river=0;
   if(k&&weight>0){
    auto med=median[old[p]?old[p]:898];
    double R=original.v[0],G=original.v[1],B=original.v[2];
    double lum=R*.29+G*.58+B*.13, ref=med.v[0]*.29+med.v[1]*.58+med.v[2]*.13;
    double hi=max({R,G,B}),lo=min({R,G,B}),ratio=lum/max(70.,ref);
    double clean=fade((sourceEdge[p]*.1-13.)/17.);
    double neutral=1-fade((hi-lo-10.)/30.);
    double solid=1-fade((hi-16.)/58.);
    print=max((1-fade((ratio-.12)/.52))*neutral,solid);
    if(hi>lo+30&&B>R+13&&B>G+7)print=0;
    if(hi<28)print=1;
    if(old[p]==0)print=0;
    if(central&&!south){
     if(graphite[p]==3)print=0.;
     else if(graphite[p]!=2)print*=clean;
     if(j>3420&&j<3830&&i>4570&&i<6220&&sourceEdge[p]<370)print=0;
    }
    if(i>5750&&i<6340&&j>4180&&j<4550){
     // Reposition intact interior lettering without shifting the river.
     int ox=0,oy=0;
     switch(k){case 93:ox=-10;break;case 88:ox=-8;oy=8;break;
      case 89:ox=1;oy=4;break;case 90:ox=12;oy=-9;break;case 92:ox=10;oy=-3;break;}
     if(ox||oy){
      int a=p-ox-W*oy;auto b=c[(y-oy)*7994+x-ox];
      double high=max({b.v[0],b.v[1],b.v[2]});
      print=(old[a]==k)?1.-fade((high-13)/77.):0.;
     }
    }
    // Source-coloured mountain hachures and natural wash. Ignore coloured
    // keylines, even those printed slightly away from their ownership edge.
    double colored=clamp1((R-B+8)/22.)*clamp1((G-B+16)/32.);
    double land=weight*clean*colored;
    relief=clamp(lum-ref,-135.,12.)*land;
    if(j>4180&&j<4550&&i>5750&&i<6340&&old[p]>=88&&old[p]<=93&&old[p]!=91)relief=0;
    if(central&&!south&&graphite[p]==3)relief=0;
    if(i>4510&&i<6250&&j>3320&&j<3870&&sourceEdge[p]<430){relief=0;river=0;}
    if(i>5760&&i<6330&&j>4190&&j<4540&&old[p]==91)relief=0;
    if(south&&R>G&&G>B&&ratio<.86&&sourceEdge[p]>40&&print<.25)
     relief=min(relief,.96*clamp(lum-ref,-120.,0.));
    if(B>R+1&&G>R&&B>G-16&&hi-lo<64&&ref>lum-20&&G>77)
      river=weight*fade((sourceEdge[p]*.1-11)/13.)*.64;
    if(j>4210&&j<4580&&i>5840&&i<5975&&B>R+1&&G>R&&B>G-14&&hi-lo<64&&G>77)river=.66;
    if(k==898&&old[p]!=249){river=0;relief=0;print=0;}
   }
   const double rock[]={37,31,24},stream[]={104,146,154};
   // Shade sea independently of the imported map's rectangular background.
   for(int t=0;t<3;t++){
    double a,r;
    if(k==899){
     // Natural land unclaimed in the world source. Never paint it as sea.
     a=mix(background.v[t]+grainy*.6,dark[t],coast*.56);
     r=mix(background.v[t],dark[t],coarse*.76);
    }else if(k){
     double tint=palette[k].v[t];
     a=tint+grainy*.96+relief*.88;
     a=mix(a,stream[t],river);
     a=mix(a,rock[t],border);
     a=mix(a,dark[t],coast*.49);
     a=mix(a,12.+(2-t)*1.5,print);
     r=mix(tint+grainy*.26,dark[t],coarse);
    }else{
     a=mix(water[t],shore[t],beach)+grainy*.22;
     double pelagic=mix(shelfColor[at].v[t],background.v[t],fade((s-310.)/108.));
     a=mix(a,pelagic,shelf);
     a=mix(a,dark[t],coast*.58);
     a=mix(a,original.v[t],weight);
     r=mix(mix(water[t],pelagic,.46+shelf*.54),dark[t],coarse);
     if(lake)r=a;
    }
    out[p].v[t]=col(mix(background.v[t],a,blend));
    plain[p].v[t]=col(mix(background.v[t],r,blend));
   }
  }
 }
 save("build/art.rgb",out);save("build/plain.rgb",plain);
}
