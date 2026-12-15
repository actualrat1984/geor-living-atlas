// A detachable design study, in printed kilometres. Never treated as a
// survey of record. The only distance constraint is between households.
const origin=mark(keys['grimmel-republic']),kmUnit=6.172;
const kmAt=(a,b)=>[origin[0]+a/kmUnit,origin[1]+b/kmUnit];
const families=['Eisenheart','Mortvagn'];
const homeAt=i=>kmAt(i?6:-6,0);
let pilot=false;
const regionRoad=[[-17,-2.2],[-12.5,.1],[-10,-.75],[-7,-.42],[-6.52,.1],[-5.52,-.08],[-4.5,-.19],[-2,-1.17],[0,-.46],[2.8,-.65],[4.25,.4],[5.47,.075],[6.82,.12],[9,-.12],[12,1.16],[17,.4]];
function surveyNote(){return note('Design study · The 12 km separation is documented. Placement, orientation, landscape and plans are illustrative. The source borders stay intact.')}
function drawSurvey(){
 if(!pilot||!['surface','combined'].includes(strata))return;
 const [a,b]=screen(origin),s=z/kmUnit;
 if(a+20*s<0||b+12*s<0||a-20*s>W||b-12*s>H)return;
 if(s>340)$('locator').hidden=true;
 if(s>18&&W<650&&!gridMode)$('survey').hidden=true;
 $('accuracy').textContent='Grimmel · draft survey · printed km';
 $('tip').textContent='Grimmel study  ·  Provisional positions';
 if(s<7){ticket(origin,'Grimmel study','study','area');return}
 base.save();base.translate(a,b);base.scale(s,s);
 let seed=24571;function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 function line(points,color,w){
  base.beginPath();points.forEach(([u,v],i)=>i?base.lineTo(u,v):base.moveTo(u,v));
  base.strokeStyle=color;base.lineWidth=w;base.stroke()
 }
 function ellipse(x,y,w,h,fill){
  base.beginPath();base.ellipse(x,y,w,h,0,0,Math.PI*2);base.fillStyle=fill;base.fill()
 }
 function polygon(pts,fill,stroke,width){
  base.beginPath();for(const p of pts)base.lineTo(...p);base.closePath();base.fillStyle=fill;base.fill();if(stroke){base.strokeStyle=stroke;base.lineWidth=width;base.stroke()}
 }
 const inView=(i,j,r)=>Math.abs(a+s*i-W/2)<W/2+r*s&&Math.abs(b+s*j-H/2)<H/2+r*s;
 base.globalAlpha=lim((s-7)/16,0,1);
 const shade=base.createRadialGradient(0,0,5,0,0,19);shade.addColorStop(0,'#b8bf82');shade.addColorStop(.68,'#b1ba74');shade.addColorStop(1,'#b1ba7400');
 base.fillStyle=shade;base.fillRect(-19,-19,38,38);
 for(let i=-28;i<28;i++)for(let j=-13;j<13;j++){
  const u=i*.52+.18*Math.sin(j*.87+i*.7),v=j*.52+.08*Math.cos(i*.48);
  const tone=['#d8be76','#8da36c','#d3b265','#a2b76b','#ddcb94','#a4ab61'][Math.floor(rand()*6)];
  if(!inView(u,v,1))continue;
  const points=[[u,v],[u+.47,v-.05],[u+.53,v+.42],[u+.04,v+.48]];
  base.globalAlpha=lim((s-7)/12,0,1)*lim((14-Math.abs(u))/3,0,1)*lim((6-Math.abs(v))/2,0,1);
  polygon(points,tone,'#607843',.008);
  if(s>70)for(let m=.035;m<.43;m+=.027)line([[u+m,v+.01-m*.1],[u+m+.05,v+.461-m*.11]],'#705a302d',.004)
 }
 base.globalAlpha=1;
 for(let i=0;i<55;i++){
  const u=rand()*27-13.5,v=(rand()<.5?1:-1)*(1.4+rand()*4);
  if(!inView(u,v,1.8)){for(let q=0;q<210;q++)rand();continue}
  for(let j=0;j<70;j++){
   const t=u+(rand()-.5)*2,h=v+(rand()-.5)*1.1,r=.035+rand()*.122;
   ellipse(t,h,r,r,'#667f4d');ellipse(t-r*.22,h-r*.26,r*.85,r*.81,'#799450')
  }
 }
 drawValley(s,line,ellipse,polygon,inView);
 base.restore();
 for(const v of villages)drawVillage(v,s/1000);
 drawStudyLabels(s);
 drawPromenade()
}
