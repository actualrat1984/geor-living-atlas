// Atlas-scale areas use the same printed kilometres as the route ruler.
const areaText=m=>(area11(m)*kmUnit**2).toLocaleString('en-US',{maximumFractionDigits:2})+' km²';
const dist12=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]);
const mix12=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const measure12=(c,s)=>c.measureText(s).width/100+Array.from(s).length*.08;
const planeOf=(n,plane)=>plane==='combined'?n.plane:plane;
function affected12(t,plane){
 const key='changed:'+t+plane;
 if(cache.has(key))return cache.get(key);
 const ids=new Set();
 for(const a of items.values()){
  if(a.type==='nation'&&a.native12&&enabled(a,t,plane))ids.add(a.id);
 }
 for(const a of shapeRows(t,plane))if(a.native12){
  if(a.owner)ids.add(a.owner);
  if(a.from12)ids.add(a.from12)
 }
 const list=[];
 for(const id of ids){
  const n=nation(id);if(!n||!enabled(n,t,plane))continue;
  const poly=mesh(id,t,planeOf(n,plane));
  if(poly.length)list.push({n,poly})
 }
 cache.set(key,list);return list
}
// Find interior spans across a rotated polygon. Interleaving crossings preserves holes.
function spans12(g,v){
 const xs=[];
 for(const ring of g)for(let i=1;i<ring.length;i++){
  const [x0,y0]=ring[i-1],[x1,y1]=ring[i];
  if((y0>v)!==(y1>v))xs.push(x0+(x1-x0)*(v-y0)/(y1-y0))
 }
 return xs.sort((a,b)=>a-b)
}
function autoTitle12(c,n,poly){
 const key='name:'+n.id;
 const old=cache.get(key);if(old?.poly===poly)return old.label;
 const group=poly.reduce((a,b)=>area11([a])>area11([b])?a:b);
 const [l,top,r,bottom]=bounds([group]),cx=(l+r)/2,cy=(top+bottom)/2;
 let xx=0,yy=0,xy=0;
 for(const [u,v] of group[0]){xx+=(u-cx)**2;yy+=(v-cy)**2;xy+=(u-cx)*(v-cy)}
 const principal=Math.atan2(2*xy,xx-yy)/2;
 c.save();c.font='100px Aladin, serif';
 const text=n.name.toLocaleUpperCase(),words=text.split(/\s+/),choices=[[text]];
 if(words.length>1){
  const cuts=words.slice(1).map((_,i)=>[words.slice(0,i+1).join(' '),words.slice(i+1).join(' ')]);
  choices.push(cuts.sort((a,b)=>Math.abs(a[0].length-a[1].length)-Math.abs(b[0].length-b[1].length))[0])
 }
 const shapes=choices.map(lines=>({lines,width:Math.max(1,...lines.map(s=>measure12(c,s)))}));
 c.restore();
 let score=0,label;
 const obstructions=[n.capitalPin,...[...items.values()].filter(a=>(a.type==='stamp'&&['Capital','City'].includes(a.name)||a.type==='settlement'&&['Capital','City'].includes(a.kind))).map(a=>a.pin)].filter(Boolean);
 for(const angle of new Set([0,lim(principal,-1.25,1.25),-.48,.48,-.94,.94])){
  const C=Math.cos(angle),S=Math.sin(angle);
  const g=group.map(r=>r.map(([u,v])=>[(u-cx)*C+(v-cy)*S,(v-cy)*C-(u-cx)*S]));
  const [,y0,,y1]=bounds([g]),step=(y1-y0)/32;
  const rows=Array.from({length:32},(_,j)=>spans12(g,y0+(j+.5)*step));
  for(let j=1;j<31;j++){
   const row=rows[j];
   for(let i=1;i<row.length;i+=2){
    let lo=row[i-1],hi=row[i];const mid=(lo+hi)/2;
    for(let k=1;k<=Math.min(10,j,31-j);k++){
     for(const h of [j-k,j+k]){
      const a=rows[h],idx=a.findIndex(x=>x>=mid);
      if(idx<1||idx%2===0){lo=hi;break}
      lo=Math.max(lo,a[idx-1]);hi=Math.min(hi,a[idx])
     }
     if(hi<=lo)break;
     const u=(lo+hi)/2,v=y0+(j+.5)*step,pin=[cx+u*C-v*S,cy+u*S+v*C];
     for(const {lines,width} of shapes){
      const size=Math.min((hi-lo)*.83/width,1.62*k*step/lines.length);
      const value=size*(1-.18*Math.abs(angle))*(1-.2*Math.abs(j-16)/16);
      if(value<=score)continue;
      if(obstructions.some(([a,b])=>Math.abs((a-pin[0])*C+(b-pin[1])*S)<size*(width+1)/2&&Math.abs((b-pin[1])*C-(a-pin[0])*S)<size*(lines.length+1)/2))continue;
      const curve=lines.length===1?lim((mid-u)/(hi-lo)*90,-13,13):0;
      score=value;label={type:'label',name:lines.join('\n'),size,pin,rotation:angle*180/Math.PI,curve,alpha:1,spacing:8,fill:'#18130e',width,lines:lines.length}
     }
    }
   }
  }
 }
 if(label){
  if(n.titlePin&&has(poly,n.titlePin))label.pin=n.titlePin;
  label.size*=n.titleScale||1;
  if(n.titleAngle!==undefined)label.rotation=n.titleAngle;
  if(n.titleCurve!==undefined)label.curve=n.titleCurve
 }
 cache.set(key,{poly,label});return label
}
let paper12;
function paperPattern12(c){
 if(!paper12){
  paper12=document.createElement('canvas');paper12.width=paper12.height=128;
  const ctx=paper12.getContext('2d'),im=ctx.createImageData(128,128);
  let seed=3907;
  for(let i=0;i<im.data.length;i+=4){
   seed=Math.imul(seed,1664525)+1013904223|0;
   const x=(i/4)%128,y=Math.floor(i/512),k=Math.PI/64;
   const value=4*Math.sin(k*y*4+Math.cos(k*x))+2*Math.cos(k*(2*x+y))+3*Math.sin(k*(7*y-x))+(seed/2147483648)*8;
   im.data[i]=im.data[i+1]=im.data[i+2]=value>0?255:13;im.data[i+3]=Math.abs(value)
  }
  ctx.putImageData(im,0,0)
 }
 return c.createPattern(paper12,'repeat')
}
function tint12(c,poly,col,Z){
 c.save();trace(c,poly);c.lineJoin='round';c.fillStyle=col;c.fill('evenodd');
 c.save();c.clip('evenodd');c.scale(1/Z,1/Z);
 c.fillStyle=paperPattern12(c);c.fill('evenodd');
 for(const [size,color]of [[13,'#33230c0d'],[7,'#402e1514'],[3,'#fff2bf5c']]){
  c.lineWidth=size;c.strokeStyle=color;c.stroke()
 }
 c.restore();c.lineWidth=1.1/Z;c.strokeStyle='#392f24cf';c.stroke();c.restore()
}
let hitTitles12=[];
function titles12(c,t,plane,L,Y,Z,w,h,globeView=null){
 const layer=get('layer-4');if(!layer.visible)return;
 const used=[];
 for(const {n,poly} of affected12(t,plane)){
  if(n.hideTitle)continue;
  const a=autoTitle12(c,n,poly);if(!a)continue;
  let u=L+Z*a.pin[0],v=Y+Z*a.pin[1];
  if(globeView){const [dx,dy,d]=projectGlobe(a.pin);if(d<.2)continue;u=L+globeView*dx;v=Y-globeView*dy}
  const size=Math.min(a.size*Z,Math.min(w,h)*.13);if(size<5.5||a.size*Z>Math.min(w,h)*.48)continue;
  const angle=a.rotation*Math.PI/180,C=Math.abs(Math.cos(angle)),S=Math.abs(Math.sin(angle));
  const bw=size*(a.width*C+a.lines*S)/2,bh=size*(a.width*S+a.lines*C)/2;
  const box=[u-bw,v-bh,u+bw,v+bh];
  if(!overlaps(box,[0,0,w,h])||used.some(b=>overlaps(b,box)))continue;
  used.push(box);if(c===base&&!globeView&&page==='native12')hitTitles12.push({id:n.id,box,pin:a.pin});
  art(c,{...a,pin:[u,v],size,alpha:layer.opacity,atlas12:true},1)
 }
}
// 12.5 Sovereignty & hierarchy helpers: subject borders and diplomatic arcs.
function subjects12(id,t=year,plane=opts.plane){
 return nations().filter(n=>n.parent===id&&enabled(n,t,plane))
}
function anchor12(id,t,plane){
 const key='anc:'+id+t+plane;if(cache.has(key))return cache.get(key);
 const n=nation(id);if(!n)return null;
 let p=n.capitalPin||null;
 if(!p){const m=mesh(id,t,planeOf(n,plane));p=m.length?insidePoint(m):n.pin||null}
 cache.set(key,p);return p
}
function sovereigntyDash12(kind,scale=1){
 if(kind==='Constituent')return [];
 if(kind==='Tributary')return [3*scale,5*scale];
 if(kind==='Protectorate')return [10*scale,4*scale,2*scale,4*scale];
 if(kind==='Colony')return [6*scale,6*scale];
 return [8*scale,5*scale]
}
function sovereigntyLine12(c,poly,n,Z){
 const liege=nation(n.parent);if(!liege||!poly.length)return;
 c.save();trace(c,poly);c.clip('evenodd');c.lineJoin='round';
 c.setLineDash(sovereigntyDash12(n.sovereignty,1/Z));
 c.strokeStyle=liege.fill;c.globalAlpha=.76;c.lineWidth=6/Z;c.stroke();
 c.strokeStyle='#f7e6b8cc';c.globalAlpha=.85;c.lineWidth=1.4/Z;c.stroke();
 c.setLineDash([]);c.restore()
}
function diplomaticArc12(c,p0,p1,col,kind,dashed=false){
 const dx=p1[0]-p0[0],dy=p1[1]-p0[1],len=Math.hypot(dx,dy);if(len<8)return;
 const bend=Math.min(54,len*.22),cx=(p0[0]+p1[0])/2-(dy/len)*bend,cy=(p0[1]+p1[1])/2+(dx/len)*bend;
 c.save();c.lineCap='round';
 c.beginPath();c.moveTo(...p0);c.quadraticCurveTo(cx,cy,...p1);
 c.strokeStyle='#13222799';c.lineWidth=3.6;c.stroke();
 if(dashed||kind&&kind!=='Vassal'&&kind!=='Constituent')c.setLineDash(sovereigntyDash12(kind||'Vassal',1));
 c.strokeStyle=col;c.lineWidth=1.7;c.stroke();c.setLineDash([]);
 c.fillStyle='#132227';c.beginPath();c.arc(...p0,4.2,0,Math.PI*2);c.fill();
 c.fillStyle=col;c.beginPath();c.arc(...p0,2.6,0,Math.PI*2);c.fill();
 const ang=Math.atan2(p1[1]-cy,p1[0]-cx),sz=6.5;
 c.beginPath();c.moveTo(...p1);c.lineTo(p1[0]-sz*Math.cos(ang-.48),p1[1]-sz*Math.sin(ang-.48));
 c.lineTo(p1[0]-sz*Math.cos(ang+.48),p1[1]-sz*Math.sin(ang+.48));c.closePath();
 c.fillStyle=col;c.fill();c.restore()
}
function hierarchy12(c,t,plane,L,Y,Z,w,h,box){
 const links=[];
 for(const n of items.values()){
  if(n.type!=='nation'||!n.parent||!enabled(n,t,plane))continue;
  const liege=nation(n.parent);if(!liege||!enabled(liege,t,plane))continue;
  links.push({n,liege})
 }
 if(!links.length)return;
 c.save();c.translate(L,Y);c.scale(Z,Z);
 for(const {n} of links){
  const poly=mesh(n.id,t,planeOf(n,plane));
  if(poly.length&&overlaps(bounds(poly),box))sovereigntyLine12(c,poly,n,Z)
 }
 c.restore();
 const pad=[-80,-80,w+80,h+80];
 for(const {n,liege} of links){
  const a=anchor12(liege.id,t,plane),b=anchor12(n.id,t,plane);if(!a||!b)continue;
  const p0=[L+Z*a[0],Y+Z*a[1]],p1=[L+Z*near(b[0],a[0]),Y+Z*b[1]];
  if(!overlaps([Math.min(p0[0],p1[0]),Math.min(p0[1],p1[1]),Math.max(p0[0],p1[0]),Math.max(p0[1],p1[1])],pad))continue;
  diplomaticArc12(c,p0,p1,'#f2cf84',n.sovereignty)
 }
}
// 12.6 Administrative subdivisions: scale-aware borders and soft interior lettering.
const divMinZoom={Province:6,Duchy:18,County:48,District:110};
const divDash12={Province:[7,4],Duchy:[4,3.5],County:[2,3],District:[1.4,2.6]};
function divisions12(c,t,plane,L,Y,Z,w,h,box,texture=false){
 if(opts.subdivisions==='hide')return;
 const layer=get('layer-1');if(layer&&!layer.visible)return;
 const rows=divisions('',t,plane);if(!rows.length)return;
 const scale=Z/fit,forceShow=opts.subdivisions==='show';
 const drawn=[];
 c.save();c.translate(L,Y);c.scale(Z,Z);c.lineJoin='round';
 for(const d of rows){
  if(!forceShow&&scale<(divMinZoom[d.tier]||6))continue;
  const poly=divisionMesh(d.id,t,plane);
  if(!poly.length||!overlaps(bounds(poly),box))continue;
  trace(c,poly);
  c.globalAlpha=(layer?.opacity??1)*.22;c.fillStyle=d.fill;c.fill('evenodd');
  const dash=(divDash12[d.tier]||[5,4]).map(v=>v/Z);
  c.globalAlpha=(layer?.opacity??1)*.82;c.setLineDash(dash);
  c.lineWidth=1.15/Z;c.strokeStyle='#2f2318c8';c.stroke();
  c.lineWidth=.55/Z;c.strokeStyle='#f7e9c499';c.stroke();
  c.setLineDash([]);
  drawn.push({d,poly})
 }
 c.restore();
 if(texture||!drawn.length)return;
 const nameLayer=get('layer-4');if(nameLayer&&!nameLayer.visible)return;
 c.save();c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 for(const {d,poly} of drawn){
  const a=autoTitle12(c,d,poly);if(!a)continue;
  const u=L+Z*a.pin[0],v=Y+Z*a.pin[1];
  if(u<-60||u>w+60||v<-40||v>h+40)continue;
  const sz=lim(a.size*Z*.56,7,20);if(a.size*Z*.56<6.5)continue;
  c.save();c.translate(u,v);c.rotate(a.rotation*Math.PI/180);
  c.font='italic '+sz.toFixed(1)+'px Aladin, serif';
  c.globalAlpha=(nameLayer?.opacity??1)*.82;
  c.strokeStyle='#f5e8c8c0';c.lineWidth=3;c.strokeText(d.name,0,0);
  c.fillStyle='#2f2419';c.fillText(d.name,0,0);c.restore()
 }
 c.restore()
}
// 12.8 Ge'or-style cartographic terrain renderers (coastlines, woodland canopies, mountain chains, tapered rivers).
function coastline12(c,poly,col,isWater,Z){
 if(!poly.length)return;
 c.save();trace(c,poly);c.lineJoin='round';
 if(isWater){
  c.fillStyle=col||'#4b7b8c';c.fill('evenodd');
  c.save();c.clip('evenodd');
  for(const [lw,sc] of [[8,'#1b3d4a33'],[3.5,'#d9e5dc52']]){c.lineWidth=lw/Z;c.strokeStyle=sc;c.stroke()}
  c.restore();c.lineWidth=1.1/Z;c.strokeStyle='#392f24b5';c.stroke();c.restore();return
 }
 for(const [lw,sc] of [[15,'#89b1bc26'],[8.5,'#c7d8d040'],[3.8,'#ecdfb77a']]){
  c.lineWidth=lw/Z;c.strokeStyle=sc;c.stroke()
 }
 c.fillStyle=col||'#c8b994';c.fill('evenodd');
 c.save();c.clip('evenodd');c.scale(1/Z,1/Z);
 c.fillStyle=paperPattern12(c);c.fill('evenodd');
 c.restore();
 c.lineWidth=1.15/Z;c.strokeStyle='#3f3326c8';c.stroke();c.restore()
}
function forest12(c,poly,col,density,Z){
 if(!poly.length)return;
 const [l,t,r,b]=bounds(poly),d=lim(density||1,.2,3);
 c.save();trace(c,poly);c.lineJoin='round';
 c.fillStyle=col||'#577556';c.globalAlpha*=.42;c.fill('evenodd');
 c.clip('evenodd');
 const step=Math.max(14/(Z*Math.sqrt(d)),Math.max(r-l,b-t)/26);
 const rad=step*.48;
 c.globalAlpha=.72;c.fillStyle='#456347';c.strokeStyle='#233524b5';c.lineWidth=.85/Z;
 let count=0;
 for(let y0=t+step*.4;y0<b&&count<240;y0+=step){
  for(let x0=l+step*.4;x0<r&&count<240;x0+=step){
   const h1=Math.sin(x0*12.9898+y0*78.233)*43758.5453;const jx=(h1-Math.floor(h1)-.5)*step*.55;
   const h2=Math.sin(x0*39.346+y0*11.135)*24634.6345;const jy=(h2-Math.floor(h2)-.5)*step*.55;
   const px=x0+jx,py=y0+jy;if(!has(poly,[px,py]))continue;
   const rr=rad*(.72+(h1-Math.floor(h1))*.5);
   c.beginPath();c.arc(px,py,rr,Math.PI*.9,Math.PI*2.1);c.arc(px+rr*.42,py+rr*.12,rr*.62,Math.PI*1.1,Math.PI*2.2);
   c.closePath();c.fill();c.stroke();count++
  }
 }
 c.restore()
}
function sampleSpline12(rawPts,segs=14){
 const pts=unroll(rawPts),out=[pts[0]];
 for(let i=1;i<pts.length;i++){
  const b=pts[i-1],c=pts[i],a0=pts[i-2]||b,d=pts[i+1]||c;
  for(let k=1;k<=segs;k++){
   const t=k/segs;
   out.push(b.map((x,h)=>x+.5*t*(c[h]-a0[h]+t*(2*a0[h]-5*x+4*c[h]-d[h]+t*(3*x-a0[h]-3*c[h]+d[h])))))
  }
 }
 return out
}
function mountainChain12(c,a,Z){
 const pts=sampleSpline12(a.points,12),dens=lim(a.density||1,.2,3);
 const spacing=Math.max(a.size*2.4/dens,1e-4);
 let acc=0;const peaks=[];
 for(let i=1;i<pts.length;i++){
  const seg=dist12(pts[i-1],pts[i]);acc+=seg;
  if(acc>=spacing||i===1){
   acc=0;const p=pts[i],seed=Math.sin(p[0]*17.3+p[1]*41.7)*43758.5;
   const frac=seed-Math.floor(seed),h=a.size*(2.4+frac*2.2),w=h*1.18;
   peaks.push({x:p[0],y:p[1],w,h,skew:(frac-.5)*w*.28})
  }
 }
 peaks.sort((p,q)=>p.y-q.y);
 c.save();c.lineJoin='round';c.lineCap='round';
 for(const m of peaks){
  const tx=m.x+m.skew,ty=m.y-m.h,lx=m.x-m.w,rx=m.x+m.w,by=m.y+m.h*.25;
  c.beginPath();c.moveTo(lx,by);c.lineTo(tx,ty);c.lineTo(m.x+m.skew*.3,by);c.closePath();
  c.fillStyle='#dfd3b5';c.fill();
  c.beginPath();c.moveTo(tx,ty);c.lineTo(rx,by);c.lineTo(m.x+m.skew*.3,by);c.closePath();
  c.fillStyle=a.fill||'#7e6d57';c.fill();
  c.beginPath();c.moveTo(lx,by);c.lineTo(tx,ty);c.lineTo(rx,by);
  c.lineWidth=Math.max(.8/Z,m.h*.08);c.strokeStyle='#2e241ad6';c.stroke();
  c.beginPath();c.moveTo(tx,ty);c.lineTo(m.x+m.skew*.3,by*.98+ty*.02);
  c.lineWidth=Math.max(.6/Z,m.h*.05);c.strokeStyle='#392d2099';c.stroke()
 }
 c.restore()
}
function river12(c,a,Z){
 const pts=sampleSpline12(a.points,10);if(pts.length<2)return;
 c.save();c.lineCap='round';c.lineJoin='round';
 const n=pts.length-1;
 for(let i=0;i<n;i++){
  const t=(i+.5)/n,w=a.size*(a.taper?.35+1.25*t:1);
  c.beginPath();c.moveTo(...pts[i]);c.lineTo(...pts[i+1]);
  c.strokeStyle='#efe0bc99';c.lineWidth=w*1.65;c.stroke();
  c.strokeStyle=a.fill||'#417f9c';c.lineWidth=w;c.stroke()
 }
 c.restore()
}
// 12.9 Cartographic infrastructure path styling & settlements.
function infraPath12(c,a,Z){
 const kind=a.style||a.name;
 if(kind==='Mountain'||kind==='Ridge'&&a.density){mountainChain12(c,a,Z);return}
 if(kind==='River'&&a.taper){river12(c,a,Z);return}
 const points=unroll(a.points);
 c.save();c.beginPath();c.moveTo(...points[0]);
 for(let i=1;i<points.length;i++){
  const p=points[i-1],q=points[i],b=points[i-2]||p,d=points[i+1]||q;
  c.bezierCurveTo(p[0]+(q[0]-b[0])/6,p[1]+(q[1]-b[1])/6,q[0]-(d[0]-p[0])/6,q[1]-(d[1]-p[1])/6,...q)
 }
 c.lineCap='round';c.lineJoin='round';
 if(kind==='Highway'){
  c.lineWidth=a.size*1.85;c.strokeStyle='#3e2d1fc8';c.stroke();
  c.lineWidth=a.size*1.15;c.strokeStyle='#f2ddb1';c.stroke();
  c.lineWidth=a.size*.42;c.strokeStyle=a.fill||'#8f5236';c.stroke()
 }else if(kind==='Trail'){
  c.setLineDash([a.size*1.2,a.size*2.2]);c.lineWidth=a.size*.85;c.strokeStyle=a.fill||'#6d5540';c.stroke()
 }else if(kind==='Sea Route'){
  c.setLineDash([a.size*3.2,a.size*2.8]);c.lineWidth=a.size*1.3;c.strokeStyle='#0e273166';c.stroke();
  c.lineWidth=a.size*.85;c.strokeStyle=a.fill||'#9cd1d6';c.stroke()
 }else if(kind==='Bridge'){
  c.lineWidth=a.size*2.1;c.strokeStyle='#3b2d22';c.stroke();
  c.lineWidth=a.size*1.2;c.strokeStyle='#e8d5ad';c.stroke();
  c.setLineDash([a.size*.5,a.size*1.2]);c.lineWidth=a.size*2.6;c.strokeStyle='#3b2d22cc';c.stroke()
 }else{
  c.lineWidth=a.size*1.55;c.strokeStyle='#f2deb3';c.stroke();
  if(kind==='Road')c.setLineDash([a.size*3,a.size*2]);
  c.strokeStyle=a.fill;c.lineWidth=a.size;c.stroke()
 }
 c.setLineDash([]);c.restore()
}
const settleGlyphs12={
 Capital:'M0 -52L13 -16 52 -16 20 8 32 46 0 22 -32 46 -20 8 -52 -16 -13 -16Z',
 City:'M0 -42A42 42 0 1 0 0 42A42 42 0 1 0 0 -42Z M0 -20A20 20 0 1 0 0 20A20 20 0 1 0 0 -20Z',
 Town:'M0 -34A34 34 0 1 0 0 34A34 34 0 1 0 0 -34Z',
 Village:'M0 -24A24 24 0 1 0 0 24A24 24 0 1 0 0 -24Z M0 -10A10 10 0 1 0 0 10A10 10 0 1 0 0 -10Z',
 Fortress:'M-40 38V-42H-22V-22H-8V-42H8V-22H22V-42H40V38H11V10Q0 -6 -11 10V38Z',
 Port:'M0 -44A10 10 0 1 0 0 -24A10 10 0 1 0 0 -44ZM-6 -24H6V24Q26 20 34 4L44 10Q32 42 0 46Q-32 42 -44 10L-34 4Q-26 20 -6 24Z M-24 -8H24V2H-24Z',
 Ruin:'M-42 36H42V26H-42ZM-30 26V-20H-16V26ZM-6 26V-8H8V26ZM18 26V-28H32V26ZM-38 -20L-6 -38 36 -28 32 -18 -6 -28 -34 -12Z',
 Temple:'M0 -50L44 -14H32V36H-32V-14H-44ZM-14 36V4Q0 -12 14 4V36Z',
 Landmark:'M0 -50L26 0 0 50 -26 0Z',
 'Magical Site':'M0 -54L11 -14 50 -20 20 4 44 38 6 18 0 54 -6 18 -44 38 -20 4 -50 -20 -11 -14Z'
};
let hitSettlements12=[];
function settlements12(c,t,plane,L,Y,Z,w,h,globeView=null){
 const layer=get('layer-3');if(layer&&!layer.visible)return;
 const rows=settlements('',t,plane);if(!rows.length)return;
 const scale=Z/fit;
 for(const s of rows){
  if(scale<s.min||scale>s.max)continue;
  let u=L+Z*s.pin[0],v=Y+Z*s.pin[1];
  if(globeView){const [dx,dy,d]=projectGlobe(s.pin);if(d<.18)continue;u=L+globeView*dx;v=Y-globeView*dy}
  if(u<-40||u>w+40||v<-40||v>h+40)continue;
  const px=globeView?lim(s.size*globeView/200,5,14):lim(s.size,7,26);
  c.save();c.translate(u,v);c.globalAlpha=(layer?.opacity??1)*(s.alpha??1);
  if(s.asset){
   const img=asset(s.asset);if(img){const ih=px*1.8*img.height/img.width;c.drawImage(img,-px*.9,-ih/2,px*1.8,ih)}
  }else{
   c.scale(px/85,px/85);
   const p=new Path2D(settleGlyphs12[s.kind]||settleGlyphs12.Town);
   c.lineJoin='round';c.strokeStyle='#f5ebcc';c.lineWidth=14;c.stroke(p);
   c.fillStyle=s.fill||'#5a3225';c.fill(p,'evenodd')
  }
  c.restore();
  const labelLayer=get('layer-4');
  if(!labelLayer||labelLayer.visible){
   c.save();c.font=(s.kind==='Capital'?'600 ':'')+Math.round(lim(px*.92,10,16))+'px Aladin, serif';
   c.textBaseline='middle';c.textAlign='left';c.lineJoin='round';
   c.globalAlpha=(labelLayer?.opacity??1)*(s.alpha??1);
   c.strokeStyle='#f7ebced8';c.lineWidth=3.4;c.strokeText(s.name,u+px*.78,v+1);
   c.fillStyle='#1f1812';c.fillText(s.name,u+px*.78,v+1);c.restore()
  }
  if(c===base&&!globeView)hitSettlements12.push({id:s.id,u,v,r:Math.max(10,px*.85),pin:s.pin})
 }
}
// 13.0 Before/after comparison divider line & handle.
function compareCurtain13(c,w,h){
 if(opts.compareAt===null)return;
 const sx=Math.round(w*lim(opts.compareSplit,.05,.95));
 c.save();
 c.strokeStyle='#132227cc';c.lineWidth=4;c.beginPath();c.moveTo(sx,0);c.lineTo(sx,h);c.stroke();
 c.strokeStyle='#f0cf88';c.lineWidth=1.8;c.beginPath();c.moveTo(sx,0);c.lineTo(sx,h);c.stroke();
 c.fillStyle='#16272ce8';c.strokeStyle='#e5c48b';c.lineWidth=1.5;
 c.beginPath();c.arc(sx,h/2,15,0,Math.PI*2);c.fill();c.stroke();
 c.fillStyle='#f6d698';c.font='13px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText('⇄',sx,h/2);
 const leftLabel=opts.compareAt===0?'Original atlas':(project.marks.find(m=>m.at===opts.compareAt)?.name||'Step #'+opts.compareAt);
 const pill=(txt,x0,align)=>{
  c.font='600 12px system-ui';const tw=c.measureText(txt).width+18,bx=align==='right'?x0-tw-10:x0+10,by=62;
  c.fillStyle='#142429e8';c.strokeStyle='#c8a96c99';c.lineWidth=1;
  c.beginPath();c.roundRect?c.roundRect(bx,by,tw,24,6):c.rect(bx,by,tw,24);c.fill();c.stroke();
  c.fillStyle='#f5e6c4';c.textAlign='left';c.fillText(txt,bx+9,by+12)
 };
 pill('Before · '+leftLabel,sx,'right');
 pill('Current · Step '+project.cursor,sx,'left');
 c.restore()
}
// Cut one connected piece with a line. Finish the cut beyond its bounds,
// leaving all unrelated islands where they were.
function cleave12(m,pts,seed){
 const part=m.find(g=>has([g],seed))||m[0];if(!part||pts.length<2)throw Error('Draw a line across the selected land.');
 const [l,t,r,b]=bounds([part]),a=pts[0],q=pts.at(-1),len=dist12(a,q);
 if(len<1e-6)throw Error('Move the endpoints farther apart.');
 const dx=(q[0]-a[0])/len,dy=(q[1]-a[1])/len,D=4*(len+r-l+b-t+1);
 const start=[a[0]-D*dx,a[1]-D*dy],end=[q[0]+D*dx,q[1]+D*dy];
 const side=p=>[p[0]-D*dy,p[1]+D*dx];
 const mask=[[start,...pts,end,side(end),side(start),start]];
 const left=pc.intersection([part],mask),right=pc.difference([part],mask);
 if(!left.length||!right.length)throw Error('The line must divide the selected land.');
 return has(left,seed)?[left,right]:[right,left]
}
// Repeatable midpoint displacement. Endpoint coordinates never drift.
function frontier12(pts,amount,scale){
 const out=[];
 function add(a,b,k){
  out.push(a);const len=dist12(a,b);
  if(!amount||len*scale<7||k===6)return;
  const noise=Math.sin(a[0]*19.37+a[1]*73.71+b[1]*47.12+k*137);
  const offset=amount*noise*Math.min(.14,8/(len*scale));
  const p=[(a[0]+b[0])/2+(a[1]-b[1])*offset,(a[1]+b[1])/2+(b[0]-a[0])*offset];
  out.pop();add(a,p,k+1);add(p,b,k+1)
 }
 for(let i=1;i<pts.length;i++)add(pts[i-1],pts[i],0);
 out.push(pts.at(-1));return out
}
