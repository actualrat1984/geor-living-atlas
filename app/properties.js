// Local drawing units are kilometres for the valley and metres inside villages.
function drawValley(s,line,ellipse,polygon,inView){
 const river=Array.from({length:201},(_,i)=>{
  const w=(i-100)*.09;
  return [.76*Math.sin(w*1.14)+.15*Math.sin(w*3.1),w-.46]
 });
 line(river,'#566c54',.129);line(river,'#b5bb80',.108);line(river,'#547f80',.081);line(river,'#8cc6c0',.057);line(river,'#d1e8d5',.006);
 for(let k=0;k<85;k++){
  const t=k*2.4,r=Math.sqrt(k/85)*.49,x0=-3.8+Math.cos(t)*r,y0=-2.18+Math.sin(t)*r*.64;
  ellipse(x0,y0,.086,.086,'#425d3d');ellipse(x0-.02,y0-.015,.073,.068,k%2?'#75914f':'#597740')
 }
 const gully=[[2.75,2.5],[3,2.12],[3.18,2.08],[3.46,1.75],[3.91,1.62],[4.15,1.21],[4.52,1.05]];
 line(gully,'#8a764e',.174);line(gully,'#b89b69',.14);line(gully,'#574e34',.066);line(gully,'#5d7761',.018);
 for(const {points,trail} of valleyTracks){
  const width=trail ? .0035 : .009;
  line(points,'#785839',width+1.6/s);line(points,trail?'#e3c187':'#f4d9a3',Math.max(width,trail?1.3/s:2.5/s));
  if(s>710&&!trail)line(points,'#bd9158',.0016)
 }
 if(inView(0,-.46,.3)){
  base.save();base.translate(0,-.46);base.rotate(.139);
  const width=Math.max(.013,5/s);
  base.fillStyle='#503724';base.fillRect(-.075,-width*.62,.15,width*1.24);
  base.fillStyle='#bc905b';base.fillRect(-.075,-width*.42,.15,width*.84);
  if(s>1500)for(let j=-.073;j<.074;j+=.003)line([[j,-width*.42],[j,width*.42]],'#694630',.00036);
  for(const dx of [-.072,-.043,.043,.072])for(const sign of [-1,1])ellipse(dx,sign*width*.5,.0018,.0018,'#573522');
  base.restore()
 }
 if(inView(-2,-1.17,.1)){
  ellipse(-2,-1.19,.038,.031,'#c7b887');
  for(let j=0;j<2;j++)paintRoof(-2-.017+.03*j,-1.194,.022,.013,j, s*0.001,.001)
 }
}
const roofPaint=[['#c17e4e','#874a32'],['#c38758','#955938'],['#b76142','#793d31'],['#a97560','#704b40'],['#bda36b','#88713f'],['#7e9291','#475c61']];
function paintRoof(x0,y0,w,h,seed,scale,unit=1){
 const c=base,[sun,shade]=roofPaint[seed%roofPaint.length];
 c.save();c.translate(x0,y0);
 c.fillStyle='#3d362d50';c.fillRect(-w*.44,-h*.39,w*1.06,h*1.1);
 c.fillStyle='#513c2d';c.fillRect(-w/2,-h/2,w,h);
 for(const j of [-1,1]){
  c.fillStyle=j<0?sun:shade;c.fillRect(-w*.475,j<0?-h*.466:0,w*.95,h*.466);
  if(scale>2){
   c.fillStyle='#351c163b';
   for(let t=.45*unit;t<h*.46;t+=.52*unit)c.fillRect(-w*.475,t*j,w*.95,.085*unit)
  }
 }
 c.fillStyle='#ffe1ac';c.fillRect(-w*.48,-.105*unit,w*.96,.21*unit);
 if(scale>1.2){
  c.fillStyle='#5a4033';c.fillRect(w*.21,-h*.28,1.3*unit,1.42*unit);
  c.fillStyle='#d6c6a8';c.fillRect(w*.21,-h*.31,unit,unit);c.fillStyle='#483c34';c.fillRect(w*.21+.2*unit,-h*.31+.2*unit,.58*unit,.58*unit)
 }
 c.restore()
}
function villageLine(pts,color,w){
 base.strokeStyle=color;base.lineWidth=w;base.beginPath();
 for(const [i,p]of pts.entries())base[i?'lineTo':'moveTo'](...p);base.stroke()
}
function disc(x0,y0,r,color){base.beginPath();base.arc(x0,y0,r,0,2*Math.PI);base.fillStyle=color;base.fill()}
function sapling(a,b,r,i,scale){
 disc(a+r*.22,b+r*.29,r,'#2b392953');disc(a,b,r,'#405532');disc(a-r*.11,b-r*.15,r*.86,['#758744','#8b984c','#748e49','#668245'][i%4]);
 if(scale*r>6){
  for(let j=0;j<7;j++){
   const t=(j+i)*2.4;disc(a+r*(.48*Math.cos(t)-.12),b+r*(.48*Math.sin(t)-.2),r*.33,j%3?'#dfe09c36':'#34583147')
  }
 }
}
function farmGarden(s,m){
 const c=base;
 c.fillStyle=s.n?'#c2b77d':'#bec179';c.fillRect(-49,-41,98,82);
 c.lineJoin='round';
 const edge=[[-3,41],[-49,41],[-49,-41],[49,-41],[49,41],[3,41]];
 villageLine(edge,'#54452f',.8);villageLine(edge,'#e5cb88',.28);
 if(m>2)for(let i=-48;i<=48;i+=4)for(const j of [-1,1]){
  if(j<0||Math.abs(i)>3)disc(i,41*j,.56,'#654f35');
  if(Math.abs(i)<41)disc(49*j,i,.56,'#654f35')
 }
 for(const side of [-1,1]){
  const orchard=(side===1)!==!!s.n;
  if(orchard)for(let i=0;i<5;i++)for(let j=0;j<4;j++)sapling(side*(13+i*6.8),-34+j*6.1,2.68,i*j,m);
  else{
   c.fillStyle='#927747';c.fillRect(side<0?-43:12,-36,31,23);
   for(let i=0;i<11;i++){
    c.fillStyle=i%3===0?'#70934a':'#a4ab53';c.fillRect(side*(14+i*2.66)-.95,-35,1.9,21);
    if(m>4)for(let j=0;j<13;j++)disc(side*(14+i*2.66),-34+j*1.55,.68,j%2?'#556e3d':'#c5c968')
   }
  }
 }
 for(let i=0;i<16;i++)sapling((i%2?1:-1)*(38+Math.sin(i*12)*5),-6+Math.floor(i/2)*5.6,2.6+Math.sin(i*1.1),i,m);
 for(const track of [[[0,48],[0,7]],[[-27,9],[-22,16],[0,14],[18,18],[26,14]],[[-14,22],[-14,16]]]){
  villageLine(track,'#a99260',3.8);villageLine(track,'#e1c591',3.2)
 }
 for(let i=0;i<3;i++)disc(-14,22,[2.9,2.3,1.8][i],['#695c43','#ddd0a7','#4c8184'][i]);
 paintRoof(-27,8,14,9,1,m);paintRoof(27,12,11,8,4,m);
 for(let i=0;i<8;i++)sapling(-7+i*2,-28+Math.cos(i*.62)*4,2.6,i,m)
}
function squarePlan(s,m){
 const c=base;
 c.fillStyle=s.n?'#a5b67a':'#d8c398';c.fillRect(s.l,s.t,s.r-s.l,s.b-s.t);
 const center=s.x;
 for(const off of [-1,1]){
  villageLine([[center,s.t-6],[center,s.b+6]],'#dfc897',5);
  villageLine([[s.l-6,0],[s.r+6,0]],'#dfc897',5);
  for(let i=0;i<5;i++){
   const u=center+off*28,w=i*12-24;
   if(!s.n){
    c.fillStyle='#766045';c.fillRect(u-5,w-4,11,8);
    for(let j=0;j<5;j++){c.fillStyle=j%2?'#f9ebcd':i%2?'#a8583b':'#50817c';c.fillRect(u-5+2*j,w-4,2,7)}
   }else sapling(u,w,4.8,i,m)
  }
 }
 disc(center,0,10.5,'#bcac84');disc(center,0,8.7,'#705e44');disc(center,0,7.6,'#e1d4ae');
 disc(center,0,6.3,'#58969c');disc(center,0,2.4,'#ded2a6');
}
const isCutaway=s=>s.w&&localScale()*s.w>=Math.min(W*.43,H*.57,243)&&!roofOnly;
function drawVillage(v,m){
 const [u,w]=screen(homeAt(v.n));
 if(Math.abs(u-W/2)>W/2+420*m||Math.abs(w-H/2)>H/2+360*m)return;
 const [a,b]=villageLocal(v,centre()),cx=(W*.5+.5*H*Math.abs(v.s))/m,cy=(H*.5+.5*W*Math.abs(v.s))/m;
 const visible=(l,t,r,h)=>l<a+cx&&r>a-cx&&t<b+cy&&h>b-cy;
 const c=base;c.save();c.translate(u,w);c.rotate(v.angle);c.scale(m,m);
 for(const {l,r,t,b:bottom,i,j,park} of v.blocks){
  if(!visible(l,t,r,bottom))continue;
  c.fillStyle=park?'#8fa153':['#bbbc75','#aeb36a','#a5af68','#c2bf7e'][(i*13+j)%4];c.fillRect(l,t,r-l,bottom-t);
  if(park&&m>.15){
   for(let k=0;k<7;k++)for(let q=0;q<5;q++)sapling(l+(k+1)*(r-l)/8,t+(q+1)*(bottom-t)/6,4+Math.sin(q+k),k*q,m)
  }
 }
 for(const r of v.roads){
  const path=[r.pts[0],r.pts.at(-1)];
  villageLine(path,'#886944',(r.major?8:5)+Math.min(4,.95/m));villageLine(path,r.major?'#f4da9e':'#ddc68f',r.major?8:5);
  if(m>3)villageLine(path,'#b294616b',.8)
 }
 for(const s of v.lots){
  if(!visible(s.l,s.t,s.r,s.b))continue;
  if(s.kind==='Square'){squarePlan(s,m);continue}
  if(s.kind==='Household'){if(m>.47)farmGarden(s,m)}
  else if(m>.65){
   c.fillStyle=['#bdba73','#c5b67a','#b5b46c','#c2b678'][s.seed%4];c.fillRect(s.l,s.t,s.r-s.l,s.b-s.t);
   const behind=s.front<0?s.b:s.t,street=v.ys[s.row];
   villageLine([[s.l,street-s.front*6],[s.l,behind],[s.r,behind],[s.r,street-s.front*6]],'#80784b',.55);
   villageLine([[s.x,street],[s.x,s.y]],'#e6cf9e',2.2);
   if(m>1.35){
    const sign=s.front;
    for(let i=0;i<3;i++)sapling(s.l+4+6*i,behind+sign*3.5,1.75+i*.28,s.seed+i,m)
   }
  }
  if(isCutaway(s))paintInterior(s,m);
  else paintRoof(s.x,s.y,s.w,s.h,s.seed,m);
 }
 const active=activeSite();
 if(active?.n===v.n&&m>.4&&!isCutaway(active)){
  const s=active;c.lineWidth=2.7/m;c.strokeStyle='#fff6bb';c.strokeRect(s.l,s.t,s.r-s.l,s.b-s.t)
 }
 if(page==='siteList'&&m>.31&&(localTerm||localFilter||localZone)){
  c.strokeStyle='#15473d';c.lineWidth=2.3/m;
  for(const s of siteMatches())if(s.n===v.n){
   c.strokeRect(s.l,s.t,s.r-s.l,s.b-s.t);
   c.fillStyle='#ffe4834d';c.fillRect(s.l,s.t,s.r-s.l,s.b-s.t)
  }
 }
 if(m>=1&&m<10){
  c.textAlign='center';c.textBaseline='middle';c.font='bold '+(12/m)+'px Georgia';
  for(const [j,w] of v.ys.entries()){
   if(!visible(-300,w,300,w))continue;
   const t=v.streets[j];c.fillStyle='#634529';c.strokeStyle='#ffe9ad';c.lineWidth=2.5/m;
   const left=lim(a,-202,202);c.strokeText(t,left,w);c.fillText(t,left,w)
  }
  if(m>=1.6)for(const [i,u]of v.xs.entries()){
   const y0=v.ys.slice(1).map((h,j)=>(h+v.ys[j])/2).sort((j,k)=>Math.abs(j-b)-Math.abs(k-b))[0];
   if(!visible(u,y0-30,u,y0+30))continue;
   c.save();c.translate(u,y0);c.rotate(-Math.PI/2);
   c.fillStyle='#6b4a2d';c.strokeStyle='#ffe9ad';c.lineWidth=2.5/m;
   c.strokeText(v.lanes[i],0,0);c.fillText(v.lanes[i],0,0);c.restore()
  }
 }
 c.restore()
}
function roomPlan(s){
 const half=s.w/2,h=s.h/2,east=s.id==='h1',home=s.kind==='Household';
 const edge=half*(home ? .36 : .20);
 const role=s.kind==='House'?'Living room':s.kind==='Household'?'Great room':'Workroom';
 const plan=[[-edge,-h,edge,h,role,'table']];
 for(const sign of [-1,1]){
  const l=sign===-1?-half:edge,r=sign===-1?-edge:half;
  if(home||sign===-1){
   const split=east ? .65 : -.45;
   plan.push([l,-h,r,split,sign===-1?(home?'Kitchen':'Pantry'):'Bedchamber',sign===-1?'stove':'bed']);
   plan.push([l,split,r,h,sign===-1?(east?'Sitting room':'Study'):(east?'Small chamber':'Twin room'),sign===-1?'desk':'bed'])
  }else plan.push([l,-h,r,h,s.kind==='House'?'Bedroom':'Store room',s.kind==='House'?'bed':'shelves'])
 }
 return plan
}
function roomAt(s,x,y){
 return roomPlan(s).find(([l,t,r,b])=>x>=l&&x<=r&&y>=t&&y<=b)
}
function paintInterior(s,m){
 const c=base,w=s.w,h=s.h,hx=w/2,hy=h/2,rooms=roomPlan(s);
 c.save();c.translate(s.x,s.y);
 const rect=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
 const wall=(a,b)=>villageLine([a,b],'#4a392f',.28);
 rect(-hx+.34,-hy+.36,w,h,'#3e342d60');rect(-hx,-hy,w,h,'#d9bf8d');
 for(const [idx,[l,t,r,b,title,kind]] of rooms.entries()){
  const width=r-l,height=b-t,x=(l+r)/2,y=(t+b)/2;
  rect(l,t,width,height,idx%2?'#d8bb87':'#e3c99a');
  for(let j=t+.41;j<b;j+=.41)rect(l,j,width,.021,'#87532765');
  if(kind==='bed'){
   for(const dir of [-1,1]){
    const a=x+dir*width*.215;
    rect(a-.83,y-1.32,1.66,2.7,'#754d36');rect(a-.72,y-1.2,1.44,2.46,'#f2e5c8');
    rect(a-.7,y-.62,1.4,1.8,s.n?'#577a81':'#aa5b40');rect(a-.5,y-1.12,1,.37,'#fffae8')
   }
  }else if(kind==='table'){
   rect(x-width*.33,y-height*.2,width*.66,height*.4,s.n?'#527472':'#a85c40');
   c.strokeStyle='#eed198';c.lineWidth=.06;c.strokeRect(x-width*.33+.12,y-height*.2+.12,width*.66-.24,height*.4-.24);
   for(const i of [-1,1])for(const j of [-1,0,1])rect(x+i*width*.22-.24,y+j*.88-.23,.48,.46,'#774427');
   rect(x-width*.15,y-1.36,width*.3,2.72,'#633d26');rect(x-width*.15+.09,y-1.27,width*.3-.18,2.54,'#a26b40');
   disc(x,y,.24,'#eee1b9')
  }else if(kind==='stove'){
   rect(l+.35,t+.35,width-.7,.95,'#8b6243');rect(l+.35,t+.35,1.35,1.35,'#71675b');
   disc(l+1,t+1,.47,'#3a3532');disc(l+1,t+1,.24,'#e0924e');
   rect(l+.4,b-1.04,width*.48,.68,'#88583b')
  }else{
   for(let j=0;j<(kind==='desk'?1:3);j++){
    rect(l+.35,t+.45+j*1.55,width*.52,.82,'#73482c');
    for(let i=0;i<5;i++)rect(l+.46+i*width*.092,t+.55+j*1.55,width*.076,.6,['#a56e45','#cca75c','#795746'][i%3])
   }
   if(kind==='desk')rect(x-.6,y-.33,.68,.68,'#795239')
  }
  if(idx){
   const x0=r<0?r:l;
   wall([x0,t],[x0,y-.62]);wall([x0,y+.62],[x0,b]);
   if(t>-hy)wall([l,t],[r,t]);
   c.beginPath();c.arc(x0,y-.62,1.24,x0<0?Math.PI/2:0,x0<0?Math.PI:Math.PI/2);c.strokeStyle='#7357388a';c.lineWidth=.045;c.stroke()
  }
  if(page==='property'&&pageArgs[1]===s.id&&pickedRoom===title){
   c.strokeStyle='#fff0a0';c.lineWidth=.16;c.strokeRect(l+.2,t+.2,width-.4,height-.4)
  }
  if(width*m>67&&height*m>44){
   const f=Math.min(13,width*m/(title.length*.61));
   c.font='bold '+f/m+'px Georgia';c.textAlign='center';c.textBaseline='middle';
   c.lineWidth=3/m;c.strokeStyle='#3f3026';c.strokeText(title,x,y+height*.27);c.fillStyle='#fff5cf';c.fillText(title,x,y+height*.27)
  }
 }
 c.lineWidth=.42;c.strokeStyle='#3d3027';c.strokeRect(-hx,-hy,w,h);
 for(const side of [-1,1]){
  for(const pos of [-1,1])rect(hx*side-.25,hy*pos*.58-.77,.5,1.54,'#b8d7ce');
  rect(hx*.69*side-1,-hy-.245,2,.49,'#c2ded1')
 }
 rect(-.85,s.front*hy-.27,1.7,.54,'#e4c997');rect(-.97,s.front*hy-.08,1.94,.16,'#93673c');
 c.restore()
}
