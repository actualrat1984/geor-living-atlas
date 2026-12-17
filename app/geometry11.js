// World coordinates remain canonical. Slice a seam-crossing stroke into periodic copies.
const pc=globalThis.polygonClipping;
let spatial=null;
let cache=new Map();
const bboxes=new WeakMap();
function bounds(poly){
 if(bboxes.has(poly))return bboxes.get(poly);
 let a=Infinity,b=a,c=-a,d=c;
 for(const group of poly)for(const ring of group)for(const [u,v]of ring){a=Math.min(u,a);b=Math.min(v,b);c=Math.max(u,c);d=Math.max(v,d)}
 const box=[a,b,c,d];bboxes.set(poly,box);return box
}
const overlaps=(a,b)=>a[0]<=b[2]&&b[0]<=a[2]&&a[1]<=b[3]&&b[1]<=a[3];
function has(poly,p){
 if(!poly.length||!onChart(bounds(poly),...p))return false;
 return poly.some(group=>contains({box:bounds(poly),loops:group},...p))
}
function ringArea(r){let s=0;for(let i=1;i<r.length;i++)s+=r[i-1][0]*r[i][1]-r[i][0]*r[i-1][1];return Math.abs(s)/2}
const area11=poly=>poly.reduce((n,g)=>n+ringArea(g[0])-g.slice(1).reduce((a,r)=>a+ringArea(r),0),0);
function baseShape(id){
 const k=region(id),w=outerId(id),key='base'+id;
 if(cache.has(key))return cache.get(key);
 const s=k?earth.shapes[k]:areas[w];if(!s)return [];
 const list=rings(s).map(r=>{
  const a=r.map(p=>k?chart(...p):p.slice());a.push(a[0].slice());return a
 }).sort((a,b)=>ringArea(b)-ringArea(a));
 const poly=[];
 for(const ring of list){
  const parent=poly.find(g=>has([g],ring[0]));
  if(parent)parent.push(ring);else poly.push([ring])
 }
 cache.set(key,poly);return poly
}
const shapeRows=(t,plane)=>activeRows(t,plane).filter(a=>a.type==='claim'||a.type==='land'&&a.water);
function mesh(id,t=year,plane=opts.plane){
 const key=id+'@'+t+plane;if(cache.has(key))return cache.get(key);
 const n=nation(id);if(n&&!enabled(n,t,plane)){cache.set(key,[]);return []}
 let m=baseShape(id);
 for(const op of shapeRows(t,plane)){
  if(op.owner===id)m=m.length?pc.union(m,op.poly):op.poly;
  else if(m.length&&overlaps(bounds(m),bounds(op.poly)))m=pc.difference(m,op.poly)
 }
 cache.set(key,m);return m
}
// 12.6 Administrative subdivisions clipped dynamically inside their parent nation (and parent division).
function divisions(ownerId='',t=year,plane=opts.plane){
 return [...items.values()].filter(a=>a.type==='division'&&(!ownerId||a.owner===ownerId)&&enabled(a,t,plane)&&nation(a.owner)&&enabled(nation(a.owner),t,plane)).sort((a,b)=>divTiers.indexOf(a.tier)-divTiers.indexOf(b.tier)||a.name.localeCompare(b.name))
}
function divisionMesh(id,t=year,plane=opts.plane){
 const key='div:'+id+'@'+t+plane;if(cache.has(key))return cache.get(key);
 const d=get(id);if(!d||d.type!=='division'||!enabled(d,t,plane)){cache.set(key,[]);return []}
 const ownerPoly=mesh(d.owner,t,plane==='combined'?d.plane:plane);
 if(!ownerPoly.length){cache.set(key,[]);return []}
 let m=pc.intersection(d.poly,ownerPoly);
 if(d.parentDiv&&m.length){
  const pPoly=divisionMesh(d.parentDiv,t,plane);
  m=pPoly.length?pc.intersection(m,pPoly):[]
 }
 cache.set(key,m);return m
}
function pickDivision(p,t=year,plane=opts.plane){
 const list=divisions('',t,plane).slice().reverse();
 for(const d of list){
  const m=divisionMesh(d.id,t,plane);
  if(m.length&&has(m,p))return d.id
 }
 return ''
}
// 12.9 Named, dated settlements & snapping helpers.
function settlements(ownerId='',t=year,plane=opts.plane){
 return [...items.values()].filter(a=>a.type==='settlement'&&(!ownerId||a.owner===ownerId)&&enabled(a,t,plane)).sort((a,b)=>a.name.localeCompare(b.name))
}
function pickSettlement(p,t=year,plane=opts.plane,maxPx=14){
 const layer=get('layer-3');if(layer&&!layer.visible)return null;
 let best=null,dist=maxPx/z;
 for(const s of settlements('',t,plane)){
  if(ZCheck12(s,z))continue;
  const d=Math.hypot(near(s.pin[0],p[0])-p[0],s.pin[1]-p[1]);
  if(d<dist){dist=d;best=s}
 }
 return best
}
function ZCheck12(s,Z){return Z/fit<s.min||Z/fit>s.max}
function snapSettlement(p,maxPx=16){
 let best=p,dist=maxPx/z;
 for(const s of settlements('',year,opts.plane)){
  const q=[near(s.pin[0],p[0]),s.pin[1]],d=Math.hypot(q[0]-p[0],q[1]-p[1]);
  if(d<dist){dist=d;best=s.pin.slice()}
 }
 for(const n of items.values())if(n.type==='nation'&&n.capitalPin&&enabled(n,year,opts.plane)){
  const q=[near(n.capitalPin[0],p[0]),n.capitalPin[1]],d=Math.hypot(q[0]-p[0],q[1]-p[1]);
  if(d<dist){dist=d;best=n.capitalPin.slice()}
 }
 return best
}
function nativeId(p,plane,t){
 const [u,v]=p,i=(u-ox)/ux,j=(v-oy)/uy;
 if(plane==='below')return '';
 let k=owner(earth,i,j);
 if(k&&!contains(earth.shapes[k],i,j))k=0;
 if(!k&&i>=0&&j>=0&&i<earth.w&&j<earth.h)k=regions.find(n=>contains(earth.shapes[n],i,j));
 if(k&&eth.has(k)&&(plane==='surface'||t< -421))k=orion;
 if(plane==='sky'&&!sky.has(k)||plane==='surface'&&sky.has(k))return '';
 if(k)return 'r-'+parts[k].id;
 const w=areaKeys.find(n=>contains(areas[n],u,v));return w===undefined?'':'w-'+areas[w].id
}
function indexRows(t,plane){
 if(spatial?.t===t&&spatial.plane===plane)return spatial;
 const bins=new Map(),rows=shapeRows(t,plane);
 for(const a of rows){
  const [l,b,r,d]=bounds(a.poly);
  for(let u=Math.floor(l/100);u<=r/100;u++)for(let v=Math.floor(b/100);v<=d/100;v++){
   const k=u*50+v;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(a)
  }
 }
 return spatial={bins,rows,t,plane}
}
function pick(p,t=year,plane=strata,editedOnly=false){
 if(!items.size&&editedOnly)return null;
 const rows=indexRows(t,plane).bins.get(Math.floor(p[0]/100)*50+Math.floor(p[1]/100))||[];
 if(plane==='combined'){
  const high=rows.findLast(a=>a.plane==='sky'&&has(a.poly,p));
  if(high?.owner)return high.owner;
  if(!high){
   const original=nativeId(p,'sky',t);
   if(original){
    if(items.has(original)&&!enabled(get(original),t,plane))return '';
    return !editedOnly||items.has(original)?original:null
   }
  }
 }
 const hit=rows.findLast(a=>(plane!=='combined'||a.plane!=='sky')&&has(a.poly,p));
 if(hit)return hit.owner||'';
 const id=nativeId(p,plane==='combined'?'surface':plane,t);
 if(id&&items.has(id)&&!enabled(get(id),t,plane))return '';
 return editedOnly&&(!items.has(id)||!enabled(get(id),t,plane))?null:id
}
const unroll=pts=>{const a=[];for(const [u,v] of pts)a.push([a.length?near(u,a.at(-1)[0]):u,v]);return a};
function clipWorld(poly){
 if(!poly.length)return [];
 const [lo,b,hi,d]=bounds(poly);if(lo>=0&&hi<=PW&&b>=0&&d<=PH)return poly;
 const out=[],box=[[[0,0],[PW,0],[PW,PH],[0,PH],[0,0]]];
 for(let k=Math.floor(lo/PW);k<=Math.floor(hi/PW);k++){
  const moved=poly.map(g=>g.map(r=>r.map(([u,v])=>[u-k*PW,v])));
  out.push(...pc.intersection(moved,box))
 }
 return out
}
function brushPolys(pts,r,rough){
 // Work in a local grid to avoid near-collinear joins at extreme zoom.
 const [dx,dy]=pts[0],unit=r/65536;
 pts=pts.map(([x,y])=>[Math.round((x-dx)/unit),Math.round((y-dy)/unit)]);
 r=65536;
 const disks=[],steps=rough?48:16;
 // Four repeatable octaves keep a coast stable when the project is reopened.
 function noise(a,i){
  let sum=0;
  for(let k=0;k<4;k++)sum+=Math.sin((3*2**k+1)*a+i*.73+k*1.8)*.52/2**k;
  return sum
 }
 for(let i=0;i<pts.length;i++){
  const [u,v]=pts[i],ring=[];
  for(let j=0;j<steps;j++){
   const a=2*Math.PI*j/steps,R=r*(1+rough*noise(a,i));
   ring.push([Math.round(u+Math.cos(a)*R),Math.round(v+Math.sin(a)*R)])
  }
  ring.push(ring[0]);disks.push([ring]);
  if(i){const [x0,y0]=pts[i-1],a=Math.atan2(v-y0,u-x0),h=Math.round(Math.sin(a)*r*.89),k=Math.round(Math.cos(a)*r*.89);
   disks.push([[[x0+h,y0-k],[u+h,v-k],[u-h,v+k],[x0-h,y0+k],[x0+h,y0-k]]])
  }
 }
 while(disks.length>1)disks.push(pc.union(...disks.splice(0,Math.min(32,disks.length))));
 const poly=disks[0]?typeof disks[0][0][0][0]==='number'?[disks[0]]:disks[0]:[];
 return poly.map(g=>g.map(loop=>loop.map(([x,y])=>[dx+x*unit,dy+y*unit])))
}
function brush(pts,r,rough){
 if(pts.length<8||!globalThis.Worker||!globalThis.studioPolySource)return Promise.resolve(brushPolys(pts,r,rough));
 const code=window.studioPolySource+';const pc=self.polygonClipping;onmessage=e=>{try{postMessage(('+brushPolys.toString()+')(...e.data))}catch(err){postMessage(null)}}';
 return new Promise((resolve,reject)=>{
  const url=URL.createObjectURL(new Blob([code],{type:'application/javascript'})),worker=new Worker(url);
  const done=value=>{worker.terminate();URL.revokeObjectURL(url);if(value)resolve(value);else reject(Error('Could not join this brush stroke. Try a shorter stroke.'))};
  worker.onmessage=e=>done(e.data);worker.onerror=()=>done(null);worker.postMessage([pts,r,rough])
 })
}
function candidates(box){
 return nations().filter(a=>{
  if(a.plane!==opts.plane||!enabled(a,year,opts.plane)&&!library.has(a.id))return false;
  const k=region(a.id),s=k?earth.shapes[k]:areas[outerId(a.id)];
  if(s&&overlaps(box,k?[...chart(...s.box.slice(0,2)),...chart(...s.box.slice(2))]:s.box))return true;
  return shapeRows(year,opts.plane).some(v=>v.owner===a.id&&overlaps(bounds(v.poly),box))
 })
}
function restrict(poly){
 if(!poly.length)return [];
 const box=bounds(poly),nearby=candidates(box);
 if(opts.source&&!enabled(nation(opts.source),year,opts.plane))throw Error('Source is outside this year or depth.');
 if(opts.source)poly=pc.intersection(poly,mesh(opts.source));
 else if(opts.landOnly&&opts.plane==='surface'){
  const cuts=[];
  for(const n of nearby){
   const m=mesh(n.id);if(m.length)cuts.push(...pc.intersection(poly,m))
  }
  for(const a of activeRows(year,opts.plane))if(a.type==='land'&&overlaps(bounds(a.poly),box)){
   if(a.water){const remaining=pc.difference(cuts,a.poly);cuts.splice(0,cuts.length,...remaining)}
   else cuts.push(...pc.intersection(poly,a.poly))
  }
  poly=cuts.length?pc.union(cuts):[]
 }
 for(const n of nearby)if(n.locked&&poly.length)poly=pc.difference(poly,mesh(n.id));
 return poly
}
function claim(poly,owner=current,title=toolName){
 if(!poly.length||area11(poly)<1e-12)throw Error('No eligible area. Check the elevation, source and land filter.');
 const n=nation(owner);
 if(owner&&(!n||n.locked||n.plane!==opts.plane||!enabled(n,year,opts.plane)))throw Error('Select an unlocked nation active here this year.');
 return {id:uid(),type:'claim',layer:layerFor('claim'),...time(),name:title,owner,fill:n?.fill||'#bcb793',poly}
}
function assign(poly,erase=false){
 const clipped=restrict(poly),op=claim(clipped,erase?'':current);
 const n=nation(op.owner),put=[];
 if(n&&!n.pin)put.push({...n,pin:insidePoint(clipped)});
 commit(toolName,put.concat(op))
}
function insidePoint(m){
 const g=m.slice().sort((a,b)=>ringArea(b[0])-ringArea(a[0]))[0],box=bounds([g]),[l,t,r,b]=box;
 let best=g[0][0],score=-1;
 for(let j=1;j<32;j++){
  const v=t+(b-t)*j/32,xs=[];
  for(const ring of g)for(let i=1;i<ring.length;i++){
   const [a,c]=ring[i-1],[d,e]=ring[i];if((c>v)!==(e>v))xs.push(a+(v-c)*(d-a)/(e-c))
  }
  xs.sort((a,b)=>a-b);
  for(let i=1;i<xs.length;i+=2){
   const s=Math.min(xs[i]-xs[i-1],(v-t)*3,(b-v)*3);
   if(s>score){score=s;best=[(xs[i]+xs[i-1])/2,v]}
  }
 }
 return best.slice()
}
// An edge has a single editable trace. Transfer its swept area in one journal entry.
function closest(p,m,edge=false,limit=13/z){
 let best;
 m.forEach((g,j)=>g.forEach((r,k)=>{
  for(let i=0;i<r.length-1;i++){
   const a=r[i],b=r[i+1],dx=b[0]-a[0],dy=b[1]-a[1];
   const t=edge?lim(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1),0,1):0;
   const q=[a[0]+dx*t,a[1]+dy*t],d=Math.hypot(q[0]-p[0],q[1]-p[1]);
   if(d<limit){limit=d;best={i,j,k,q,d}}
  }
 }));
 return best
}
function snap(p){
 if(!opts.snap)return p;
 let best=p,d=9/z;
 for(const a of candidates([p[0]-d,p[1]-d,p[0]+d,p[1]+d])){
  const n=closest(p,mesh(a.id),false,d);if(n){best=n.q;d=n.d}
 }
 return best
}
function adjacent(p){
 const [u,v]=p,e=1e-6;
 return candidates([u-e,v-e,u+e,v+e]).filter(a=>a.id!==current&&closest(p,mesh(a.id),true,e))
}
function changeNode(node,p){
 if(!node)throw Error('Start on a highlighted handle or edge.');
 const before=mesh(current),after=structuredClone(before);
 const {i,j,k,q}=node,r=after[j][k];r.pop();
 const neighbors=adjacent(q);
 if(neighbors.length>1&&opts.pin)throw Error('Junction pinned. Disable pinning to move it.');
 if(neighbors.some(n=>n.locked)||nation(current)?.locked)throw Error('A neighboring border is locked.');
 if(toolName==='Insert')r.splice(i+1,0,p);
 else if(toolName==='Delete'){
  if(r.length<=3)throw Error('A ring needs at least three corners.');
  r.splice(i,1)
 }else if(['Smooth','Roughen'].includes(toolName)){
  const a=r[(i+r.length-1)%r.length],b=r[(i+1)%r.length];
  if(toolName==='Smooth'){
   const c=r[(i+r.length-2)%r.length],d=r[(i+2)%r.length];
   const mid=(w,x,y,z)=>x.map((v,h)=>(-w[h]+9*v+9*y[h]-z[h])/16);
   r.splice(i,1,mid(c,a,q,b),q,mid(a,q,b,d))
  }else r[i]=q.map((v,h)=>v+((h?-1:1)*(b[1-h]-a[1-h])*opts.rough/200))
 }else r[i]=p;
 r.push(r[0]);
 if(r.some(([u,v])=>u<0||u>PW||v<0||v>PH))throw Error('Keep this vertex inside the chart.');
 const next=clipWorld(pc.union(after)),gain=pc.difference(next,before),lost=pc.difference(before,next),put=[];
 if(gain.length)put.push(claim(restrict(gain)));
 if(lost.length)put.push(claim(lost,neighbors[0]?.id||'','Release shared edge'));
 if(!put.length)throw Error('Drag to a new position.');
 commit(toolName+' border',put)
}
// Resolve ownership in journal order even when decorative layers are reordered.
// Unite repeated strokes once per revision so the brush leaves no internal outlines.
function painted(t,plane){
 const key='paint/'+t+'/'+plane;
 if(cache.has(key))return cache.get(key);
 const rows=shapeRows(t,plane),groups=new Map(),out=new Map();
 for(const a of rows){
  const id=a.layer+'/'+a.plane+'/'+a.owner;
  for(const [other,g] of groups){
   if(g.row.plane!==a.plane||other===id||!g.poly.length||!overlaps(bounds(a.poly),bounds(g.poly)))continue;
   g.poly=pc.difference(g.poly,a.poly)
  }
  if(a.type==='claim'){
   const old=groups.get(id)?.poly;
   groups.set(id,{row:a,poly:old?.length?pc.union(old,a.poly):a.poly})
  }
 }
 for(const g of groups.values())out.set(g.row.id,g.poly);
 cache.set(key,out);return out
}
