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
 const obstructions=[n.capitalPin,...[...items.values()].filter(a=>a.type==='stamp'&&['Capital','City'].includes(a.name)).map(a=>a.pin)].filter(Boolean);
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
function tint12(c,poly,col,Z){
 c.save();trace(c,poly);c.lineJoin='round';c.fillStyle=col;c.fill('evenodd');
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
 c.save();c.clip('evenodd');c.scale(1/Z,1/Z);
 c.fillStyle=c.createPattern(paper12,'repeat');c.fill('evenodd');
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
// 12.6 Zoom-progressive administrative subdivisions (Countrywide / Duchywide / Countywide).
const scalePreset12=i=>globalThis.presets?.[i]||[1,4,14,45,140,420,1400,4500][i];
function visibleSubTiers12(Z){
 if(opts.showSubs||live12()&&N.subScope)return subTiers;
 const rel=Z/(fit||1),out=[];
 if(rel>=scalePreset12(2)*.55)out.push('Province');
 if(rel>=scalePreset12(3)*.55)out.push('Duchy');
 if(rel>=scalePreset12(4)*.55)out.push('County','District');
 return out
}
function subDash12(tier,Z){
 if(tier==='Province')return [9/Z,4.5/Z];
 if(tier==='Duchy')return [5/Z,4/Z];
 return [2/Z,3.5/Z]
}
function drawSubdivisions12(c,t,plane,L,Y,Z,w,h,box,texture=false){
 const tiers=visibleSubTiers12(Z);if(!tiers.length)return;
 const subs=subdivisionsOf('',t,plane).filter(s=>tiers.includes(s.tier));
 if(!subs.length)return;
 const order={Province:1,Duchy:2,County:3,District:4};
 subs.sort((a,b)=>(order[a.tier]||0)-(order[b.tier]||0));
 const layer=get('layer-1');if(!layer?.visible)return;
 const paintedSubs=[];
 c.save();c.translate(L,Y);c.scale(Z,Z);
 for(const s of subs){
  const poly=subMesh(s.id,t,plane);
  if(!poly.length||!overlaps(bounds(poly),box))continue;
  paintedSubs.push({s,poly});
  c.save();trace(c,poly);c.lineJoin='round';
  c.fillStyle=s.fill;c.globalAlpha=.22*layer.opacity;c.fill('evenodd');
  c.clip('evenodd');
  c.setLineDash(subDash12(s.tier,Z));
  c.strokeStyle='#231c15b8';c.globalAlpha=.8*layer.opacity;c.lineWidth=(s.tier==='Province'?2.2:s.tier==='Duchy'?1.7:1.3)/Z;c.stroke();
  c.strokeStyle='#f7ebc988';c.globalAlpha=.65*layer.opacity;c.lineWidth=.8/Z;c.stroke();
  c.setLineDash([]);c.restore()
 }
 c.restore();
 if(texture||!get('layer-4')?.visible)return;
 const used=[],alpha=get('layer-4').opacity*.86;
 for(const {s,poly} of paintedSubs){
  const a=autoTitle12(c,{...s,name:s.name,titleScale:.62},poly);if(!a)continue;
  const u=L+Z*a.pin[0],v=Y+Z*a.pin[1],size=Math.min(a.size*Z,Math.min(w,h)*.06);
  if(size<6.5||size>32)continue;
  const bw=size*a.width*.55,bh=size*a.lines*.65,lbox=[u-bw,v-bh,u+bw,v+bh];
  if(!overlaps(lbox,[0,0,w,h])||used.some(b=>overlaps(b,lbox)))continue;
  used.push(lbox);
  art(c,{...a,pin:[u,v],size,fill:'#33271de0',alpha,atlas12:true},1)
 }
}
// Sovereignty & hierarchy helpers (12.5): subject borders and diplomatic arcs.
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
