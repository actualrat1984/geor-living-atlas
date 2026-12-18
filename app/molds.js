// Molds: hand a region of Ge'or to the Ge'or Mold Editor (Geor-Mold-Editor.html, a private fork of Azgaar's
// Fantasy Map Generator kept in the same folder as this atlas), and take its finished borders back.
// A mold carries its frame on the planet sheet (8000 × 4000 units), land and water, and the owner of every pixel
// (the original rasters, overlaid by changes applied earlier). The editor adds relief and returns only the cells
// whose owner changed, as Studio claims in planet units. Those apply through the Studio journal, so they render,
// save, back up and undo like any local change and can be baked with src/apply_studio.py.
const MOLD_EDITOR='Geor-Mold-Editor.html',MOLD_SIDE=1200,MOLD_KM=6.172; // km per planet unit, as in survey.js
let moldWindow=null,moldPending=null,moldReady=false,moldTimer=0;
// A status line at the foot of the map, with an optional button
function moldNote(text,button,act){
 let el=document.getElementById('moldStatus');
 if(!el){el=document.createElement('div');el.id='moldStatus';el.setAttribute('role','status');
  el.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:50;max-width:min(560px,90vw);padding:10px 16px;border-radius:8px;background:rgba(20,26,30,.92);color:#f4ead2;font:14px/1.4 system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.35)';
  document.body.append(el)}
 el.textContent=text;el.hidden=false;clearTimeout(moldTimer);
 if(button){const b=document.createElement('button');b.textContent=button;b.style.cssText='margin-left:12px;padding:4px 10px;border-radius:5px;border:1px solid #f4d58d88;background:#f4d58d22;color:#f4ead2;cursor:pointer';b.onclick=()=>{el.hidden=true;act()};el.append(b)}
 moldTimer=setTimeout(()=>{el.hidden=true},button?15000:6000)
}
function moldPrepare(){prepare(earth);prepare(outer);prepare(margin)}
const moldPlane=()=>strata==='combined'?'surface':strata;
// The Studio id of the original owner at a planet position: the regional sheet inside its frame (with the world
// areas of its margin), the planet elsewhere. '' is water or unowned land, null is outside the sheets.
function moldBase(u,v){
 const i=(u-ox)/ux,j=(v-oy)/uy;
 if(i>=0&&j>=0&&i<earth.w&&j<earth.h){
  const k=owner(earth,i,j);if(k)return parts[k]?'r-'+parts[k].id:'';
  const m=owner(margin,i,j);return m&&areas[m]?'w-'+areas[m].id:''
 }
 const n=owner(outer,u,v);return n&&areas[n]?'w-'+areas[n].id:''
}
// The owner at a planet position: the original sheets, overlaid by changes applied earlier ('unowned' where a claim
// released the land). Changes applied earlier can move owners, not coasts.
function moldOwner(u,v,edited){
 const base=moldBase(u,v);
 if(!base||!edited)return base;
 const id=Studio.pick([u,v],year,moldPlane(),true);
 return id===null?base:id||'unowned'
}
// Land the rasters leave unowned is still land in the artwork: olive, ochre, brown and pale parchment, where sea, its
// coastal glow and the polar haze are blue, grey or white. Parchment is only a little warmer than the polar sea (red
// above blue by 5 to 15, against -3 and below), so the warmth is averaged over 3x3 pixels against the paper's grain
// before LAND_WARMTH. The planet plate covers the frame and the finer regional plate its own part of it.
const LAND_WARMTH=3;
function moldArt(frame,width,height){
 const [l,t,r,b]=frame,c=document.createElement('canvas');c.width=width;c.height=height;
 const g=c.getContext('2d',{willReadFrequently:true});
 g.drawImage(imgs.planet,l,t,r-l,b-t,0,0,width,height);
 const A=imgs.atlas,k=A.width/earth.w,il=Math.max(l,ox),it=Math.max(t,oy),ir=Math.min(r,ox+earth.w*ux),ib=Math.min(b,oy+earth.h*uy);
 if(ir>il&&ib>it)g.drawImage(A,(il-ox)/ux*k,(it-oy)/uy*k,(ir-il)/ux*k,(ib-it)/uy*k,(il-l)/(r-l)*width,(it-t)/(b-t)*height,(ir-il)/(r-l)*width,(ib-it)/(b-t)*height);
 return warmLand(g.getImageData(0,0,width,height).data,width,height)
}
// RGBA pixels -> land where red stays above blue by LAND_WARMTH on average over 3x3 pixels
function warmLand(d,width,height){
 const n=width*height,warm=new Float32Array(n),row=new Float32Array(n),land=new Uint8Array(n);
 for(let i=0;i<n;i++)warm[i]=d[i*4]-d[i*4+2];
 for(let y=0;y<height;y++)for(let x=0,i=y*width;x<width;x++,i++)row[i]=warm[x?i-1:i]+warm[i]+warm[x<width-1?i+1:i];
 for(let y=0;y<height;y++)for(let x=0,i=y*width;x<width;x++,i++)land[i]=row[y?i-width:i]+row[i]+row[y<height-1?i+width:i]>9*LAND_WARMTH?1:0;
 return land
}
// Rivers are painted in water colours: water narrower than 2r pixels becomes land (O(W*H) sliding-window opening).
function closeRivers(land,width,height,r){
 const n=land.length,water=new Uint8Array(n);
 for(let i=0;i<n;i++)water[i]=land[i]?0:1;
 const pass=(src,keep)=>{
  const tmp=new Uint8Array(n),out=new Uint8Array(n),win=2*r+1;
  for(let y=0;y<height;y++){
   const row=y*width;let sum=0;
   for(let d=-r;d<=r;d++)sum+=d<0||d>=width?1-keep:src[row+d];
   for(let x=0;x<width;x++){
    tmp[row+x]=keep?(sum>0?1:0):(sum===win?1:0);
    const outX=x-r,inX=x+r+1;
    sum-=(outX<0||outX>=width)?1-keep:src[row+outX];
    sum+=(inX<0||inX>=width)?1-keep:src[row+inX];
   }
  }
  for(let x=0;x<width;x++){
   let sum=0;
   for(let d=-r;d<=r;d++)sum+=d<0||d>=height?1-keep:tmp[d*width+x];
   for(let y=0;y<height;y++){
    out[y*width+x]=keep?(sum>0?1:0):(sum===win?1:0);
    const outY=y-r,inY=y+r+1;
    sum-=(outY<0||outY>=height)?1-keep:tmp[outY*width+x];
    sum+=(inY<0||inY>=height)?1-keep:tmp[inY*width+x];
   }
  }
  return out
 };
 const opened=pass(pass(water,0),1);
 for(let i=0;i<n;i++)if(!land[i]&&!opened[i])land[i]=1;
 return land
}
// Fast monotonic row scanner for RLE ownership tables (avoids binary search per pixel).
function rowScanner(m){
 let curRow=-1,lastA=-1,ptr=0,hi=0;
 return (a,b)=>{
  if(a<0||b<0)return 0;
  a=a|0;b=b|0;
  if(a>=m.w||b>=m.h)return 0;
  if(b!==curRow||a<lastA){curRow=b;ptr=m.rows[b]>>>1;hi=m.rows[b+1]>>>1}
  lastA=a;
  while(ptr<hi&&m.spans[ptr<<1]<=a)ptr++;
  return m.spans[(ptr<<1)+1]
 }
}
// Rasterize applied Studio claims once onto the mold grid using exact scanline even-odd fill.
function rasterizeClaims(frame,width,height,scale){
 if(!Studio.claimsFor)return null;
 const [l,t]=frame,list=Studio.claimsFor(year,moldPlane()).filter(cl=>cl.poly?.length);
 if(!list.length)return null;
 const grid=new Uint16Array(width*height),xs=[];
 for(let i=0;i<list.length;i++){
  const code=i+1;let minY=Infinity,maxY=-Infinity;
  for(const poly of list[i].poly)for(const ring of poly)for(let j=0;j<ring.length;j++){
   const ry=ring[j][1];if(ry<minY)minY=ry;if(ry>maxY)maxY=ry
  }
  const py0=Math.max(0,Math.floor((minY-t)*scale)),py1=Math.min(height-1,Math.ceil((maxY-t)*scale));
  for(let py=py0;py<=py1;py++){
   const y=t+(py+.5)/scale;xs.length=0;
   for(const poly of list[i].poly)for(const ring of poly){
    const len=ring.length;
    for(let a=0,c=len-1;a<len;c=a++){
     const y0=ring[a][1],y1=ring[c][1];
     if((y0>y)!==(y1>y))xs.push(ring[a][0]+(y-y0)*(ring[c][0]-ring[a][0])/(y1-y0))
    }
   }
   if(xs.length<2)continue;
   xs.sort((a,b)=>a-b);
   const rowOff=py*width;
   for(let k=0;k+1<xs.length;k+=2){
    const px0=Math.max(0,Math.ceil((xs[k]-l)*scale-.5));
    const px1=Math.min(width-1,Math.floor((xs[k+1]-l)*scale-.5));
    for(let px=px0;px<=px1;px++)grid[rowOff+px]=code
   }
  }
 }
 return {list,grid}
}
// A planet mold is finer than its artwork. Rather than blow the artwork's pixels up into blocks, round its steps
// with a 1-2-1 blur and read that bilinearly. Features one artwork pixel wide (islets, straits, small lakes),
// which the blur would erase, keep their pixels.
function upscaleLand(art,aw,ah,width,height){
 const n=aw*ah,tmp=new Float32Array(n),soft=new Float32Array(n),keep=new Int8Array(n),out=new Uint8Array(width*height);
 for(let y=0;y<ah;y++)for(let x=0,i=y*aw;x<aw;x++,i++)tmp[i]=(2*art[i]+art[x?i-1:i]+art[x<aw-1?i+1:i])/4;
 for(let y=0;y<ah;y++)for(let x=0,i=y*aw;x<aw;x++,i++)soft[i]=(2*tmp[i]+tmp[y?i-aw:i]+tmp[y<ah-1?i+aw:i])/4;
 for(let i=0;i<n;i++)keep[i]=art[i]?(soft[i]<=.5?1:0):(soft[i]>=.5?-1:0);
 const x0=new Uint32Array(width),x1=new Uint32Array(width),fx=new Float32Array(width),near=new Uint32Array(width);
 for(let x=0;x<width;x++){const s=Math.min(aw-1,Math.max(0,(x+.5)*aw/width-.5)),i=Math.floor(s);x0[x]=i;x1[x]=Math.min(aw-1,i+1);fx[x]=s-i;near[x]=Math.floor((x+.5)*aw/width)}
 for(let y=0;y<height;y++){
  const sy=Math.min(ah-1,Math.max(0,(y+.5)*ah/height-.5)),j=Math.floor(sy),r0=j*aw,r1=Math.min(ah-1,j+1)*aw,fy=sy-j;
  const nr=Math.floor((y+.5)*ah/height)*aw,row=y*width;
  for(let x=0;x<width;x++){
   const k=keep[nr+near[x]],a=x0[x],b=x1[x],f=fx[x];
   out[row+x]=k?(k>0?1:0):(soft[r0+a]*(1-f)+soft[r0+b]*f)*(1-fy)+(soft[r1+a]*(1-f)+soft[r1+b]*f)*fy>=.5?1:0
  }
 }
 return out
}
// Ge'or: atlas borders are mostly smooth, round arcs. On the owner's request each shared
// land border bends the way terrain would: a pixel near a border takes the owner found at
// a point displaced by a swirling, area-keeping field of three octaves (long curves,
// shorter bends, small wiggles). Each octave stays gentle for its wavelength, so the warp
// rarely folds over itself and nations keep their size. The field is in planet units: a region mold
// bends the same as the world mold. This shapes the working mold only; the atlas keeps
// its borders and Apply sends only later edits. Coasts, unowned land and explicit claims
// never move. A detached piece a nation gains is given back, a nation cut apart gets back
// the land around the cut, and one still split or past AREA_SLACK of its area bends less,
// down to its original border.
function warpFrontiers(owners,land,w,h,frame,scale,count,claims){
 // wavelength and largest displacement per octave, in planet units
 const OCTAVES=[[100,14],[33,4],[11,1.3]],AMP=19.3,AREA_SLACK=.05;
 const n=owners.length,src=owners.slice(),areas=new Uint32Array(count+1);
 for(let i=0;i<n;i++)areas[src[i]]++;
 const hash=(x,y,seed)=>{let k=Math.imul(x,374761393)^Math.imul(y,668265263)^seed;k=Math.imul(k^(k>>>13),1274126177);return ((k^(k>>>16))>>>0)/4294967296};
 const noise=(x,y,seed)=>{
  const a=Math.floor(x),b=Math.floor(y),u=x-a,v=y-b,s=u*u*(3-2*u),t=v*v*(3-2*v);
  return (1-t)*((1-s)*hash(a,b,seed)+s*hash(a+1,b,seed))+t*((1-s)*hash(a,b+1,seed)+s*hash(a+1,b+1,seed))
 };
 // the curl of a noise potential: it swirls land around without adding or removing area
 const potential=(u,v)=>{let p=0;for(let k=0;k<3;k++){const [len,amp]=OCTAVES[k];p+=amp*len/.75*noise(u/len,v/len,9173+k*7)}return p};
 const curl=(u,v)=>{const e=.5;return [(potential(u,v+e)-potential(u,v-e))/(2*e),-(potential(u+e,v)-potential(u-e,v))/(2*e)]};
 const near=(i,f)=>{const x=i%w;if(x)f(i-1);if(x<w-1)f(i+1);if(i>=w)f(i-w);if(i+w<n)f(i+w)};
 // only pixels within reach of a shared land border can change
 const reach=Math.ceil(AMP*scale)+1,dist=new Uint16Array(n);let front=[];
 for(let i=0;i<n;i++){const a=src[i];if(!a)continue;let edge=false;near(i,j=>{if(src[j]&&src[j]!==a)edge=true});if(edge){dist[i]=1;front.push(i)}}
 const band=front.slice();
 for(let d=2;d<=reach&&front.length;d++){const next=[];for(const i of front)near(i,j=>{if(src[j]&&!dist[j]){dist[j]=d;next.push(j);band.push(j)}});front=next}
 // the displacement of every band pixel, computed once (in mold pixels)
 const [l,t]=frame,m=band.length,shiftX=new Float32Array(m),shiftY=new Float32Array(m);
 for(let k=0;k<m;k++){const i=band[k],x=i%w,y=(i-x)/w,[dx,dy]=curl(l+(x+.5)/scale,t+(y+.5)/scale);shiftX[k]=dx*scale;shiftY[k]=dy*scale}
 const soft=new Float32Array(count+1).fill(1);
 const bend=()=>{
  for(let k=0;k<m;k++){
   const i=band[k];owners[i]=src[i];
   if(claims?.grid[i])continue;
   const a=src[i],x=i%w,y=(i-x)/w;
   const pick=f=>{const sx=Math.round(x+shiftX[k]*f),sy=Math.round(y+shiftY[k]*f);return sx<0||sy<0||sx>=w||sy>=h?-1:sy*w+sx};
   let j=pick(1);if(j<0)continue;const b=src[j];
   if(!b||b===a||!land[j]||claims?.grid[j])continue;
   // a small nation bends less, and so does one that bent too much in an earlier round
   const f=Math.min(1,.12*Math.sqrt(Math.min(areas[a],areas[b]))/(AMP*scale),soft[a],soft[b]);
   if(f<1){j=pick(f);if(j<0||src[j]!==b)continue}
   owners[i]=b
  }
 };
 // flood one piece of nation `id` in `o` from `s`, marking `mark` with `tag`; returns its pixels
 const part=[];
 const flood=(o,mark,tag,s,id)=>{
  part.length=0;part.push(s);mark[s]=tag;
  for(let k=0;k<part.length;k++){
   const i=part[k],x=i%w;let j;
   if(x>0&&mark[j=i-1]!==tag&&o[j]===id){mark[j]=tag;part.push(j)}
   if(x<w-1&&mark[j=i+1]!==tag&&o[j]===id){mark[j]=tag;part.push(j)}
   if(i>=w&&mark[j=i-w]!==tag&&o[j]===id){mark[j]=tag;part.push(j)}
   if(i+w<n&&mark[j=i+w]!==tag&&o[j]===id){mark[j]=tag;part.push(j)}
  }
  return part
 };
 // pieces of each nation; with `back` set, give back pieces holding none of the nation's original land
 const pieces=(o,back)=>{
  const seen=new Uint8Array(n),cnt=new Uint32Array(count+1);
  for(let s=0;s<n;s++){
   if(!o[s]||seen[s])continue;
   const id=o[s],p=flood(o,seen,1,s,id);
   if(back){let home=false;for(let k=0;k<p.length&&!home;k++)home=src[p[k]]===id;if(!home){for(const i of p)o[i]=src[i];continue}}
   cnt[id]++
  }
  return cnt
 };
 // a nation cut apart: keep its largest pieces, and for each smaller one give back the land
 // the nation lost around it, which joins the piece to the rest again
 const rejoin=(after,before)=>{
  const seen=new Uint8Array(n),found={};
  for(let s=0;s<n;s++){
   const id=owners[s];if(!id||seen[s]||after[id]<=before[id])continue;
   const p=flood(owners,seen,1,s,id);(found[id]=found[id]||[]).push({size:p.length,start:s})
  }
  const queue=[],mark=new Uint8Array(n);
  for(const id in found){
   for(const piece of found[id].sort((a,b)=>b.size-a.size).slice(before[id])){
    for(const i of flood(owners,mark,1,piece.start,+id))near(i,j=>{if(src[j]===+id&&owners[j]!==+id){owners[j]=+id;queue.push(j)}})
   }
  }
  for(let q=0;q<queue.length;q++){const i=queue[q],id=owners[i];near(i,j=>{if(src[j]===id&&owners[j]!==id){owners[j]=id;queue.push(j)}})}
 };
 const before=pieces(src,false);
 for(let round=0;round<4;round++){
  bend();
  let after=pieces(owners,true);
  if(after.some((c,k)=>c>before[k])){rejoin(after,before);after=pieces(owners,true)}
  const now=new Int32Array(count+1);let any=false;
  for(let i=0;i<n;i++)now[owners[i]]++;
  for(let k=1;k<=count;k++){
   const dev=Math.abs(now[k]-areas[k]),split=after[k]>before[k];
   if(!split&&dev<=areas[k]*AREA_SLACK)continue;
   any=true;
   // the area moved about in proportion to the bend: soften as far as needed, at least by half
   soft[k]=round<3?soft[k]*Math.min(.5,split?.5:.8*AREA_SLACK*areas[k]/dev):0
  }
  if(!any)return
 }
 bend();pieces(owners,true)
}
// The artwork is coarser than ownership, so its coast often runs a few pixels outside
// a nation and leaves a thin strip of unowned land along the shore (drawn as white).
// A pixel of such a strip, at most `radius` from a nation and from water together,
// goes to the nearest nation. Wider unowned land and explicit claims stay as they are,
// and no land becomes water, so rivers keep their mouths.
function fillCoastalStrips(land,owners,w,h,radius,claims){
 const n=land.length,toOwner=new Uint8Array(n),toSea=new Uint8Array(n),label=new Uint16Array(n);
 const free=j=>land[j]&&!owners[j]&&!claims?.grid[j];
 const near=(i,f)=>{const x=i%w;if(x)f(i-1);if(x<w-1)f(i+1);if(i>=w)f(i-w);if(i+w<n)f(i+w)};
 const spread=(dist,seed)=>{
  let front=[];
  for(let i=0;i<n;i++)if(seed(i))near(i,j=>{if(free(j)&&!dist[j]){dist[j]=1;if(dist===toOwner)label[j]=owners[i];front.push(j)}});
  for(let d=2;d<radius&&front.length;d++){
   const next=[];
   for(const i of front)near(i,j=>{if(free(j)&&!dist[j]){dist[j]=d;if(dist===toOwner)label[j]=label[i];next.push(j)}});
   front=next
  }
 };
 spread(toOwner,i=>owners[i]>0);
 spread(toSea,i=>!land[i]);
 for(let i=0;i<n;i++)if(toOwner[i]&&toSea[i]&&toOwner[i]+toSea[i]<=radius+1)owners[i]=label[i]
}
// A nation's box in planet units, widened so the mold shows its coasts and neighbours. Frames stay on the sheet.
function moldFrame([l,t,r,b],pad=Math.max((r-l)*.45,(b-t)*.45,18)){
 return [Math.max(0,l-pad),Math.max(0,t-pad),Math.min(PW,r+pad),Math.min(PH,b+pad)]
}
function moldOf(name,frame,side=MOLD_SIDE,points){
 moldPrepare();
 const [l,t,r,b]=frame,scale=side/Math.max(r-l,b-t);
 const width=Math.max(2,Math.round((r-l)*scale)),height=Math.max(2,Math.round((b-t)*scale));
 const land=new Uint8Array(width*height),owners=new Uint16Array(width*height),index=new Map(),nations=[];
 // Keep the native ownership grid. Only the unclaimed terrain needs image filtering.
 const aw=Math.min(width,2400),ah=Math.max(1,Math.round(height*aw/width));
 const art=closeRivers(moldArt(frame,aw,ah),aw,ah,Math.max(1,Math.min(6,Math.round(1.5*aw/(r-l)))));
 // Merge multi-piece atlas nations by canonical Studio key (by key, not name) so one nation becomes one state.
 const docKey=k=>{const o=ownerOf(k);return o?.article||o?.proposal||o?.holding||''};
 const groupMap=new Map();
 for(const n of areaKeys){const gk=docKey(n);if(gk){if(!groupMap.has(gk))groupMap.set(gk,[]);groupMap.get(gk).push(n)}}
 const primaryArea=gk=>{
  const list=groupMap.get(gk);
  if(!list||!list.length)return 0;
  let best=list[0];
  for(const m of list)if(areas[m].cells[0]>areas[best].cells[0]||areas[m].cells[0]===areas[best].cells[0]&&areas[m].id<areas[best].id)best=m;
  return best;
 };
 const moldAreaKey=k=>{
  if(card(k)?.name)return 'w-'+areas[k].id;
  const nk=ownerNation(k);
  if(nk)return 'r-'+nk;
  const gk=docKey(k);
  if(gk){const p=primaryArea(gk);if(p)return 'w-'+areas[p].id}
  return 'w-'+areas[k].id
 };
 const outerIds=Object.fromEntries(Object.entries(areas).map(([k,n])=>[k,n?moldAreaKey(Number(k)):'']));
 const regionIds=Object.fromEntries(Object.entries(parts).map(([k,n])=>[k,n?'r-'+n.id:'']));
 const claims=rasterizeClaims(frame,width,height,scale);
 const scanEarth=rowScanner(earth),scanMargin=rowScanner(margin),scanOuter=rowScanner(outer);
 // On the planet most samples are sea. Expand each native RLE row once and
 // reserve coordinate conversion for the regional overlap and custom crops.
 const native=scale===1&&l===0&&t===0&&width===outer.w&&height===outer.h;
 const row=native?new Uint16Array(width):null;
 const artX=Uint32Array.from({length:width},(_,x)=>Math.floor((x+.5)*aw/width));
 const fine=aw<width?upscaleLand(art,aw,ah,width,height):null;
 const regionX=Float64Array.from({length:width},(_,x)=>(l+(x+.5)/scale-ox)/ux);
 const ew=earth.w,eh=earth.h;
 for(let py=0;py<height;py++){
  const v=t+(py+.5)/scale,ey=(v-oy)/uy,inEy=ey>=0&&ey<eh,rowOff=py*width;
  const artRow=Math.floor((py+.5)*ah/height)*aw;
  if(row){
   let x=0;
   for(let j=outer.rows[py];j<outer.rows[py+1];j+=2){
    const end=outer.spans[j];row.fill(outer.spans[j+1],x,end);x=end
   }
  }
  for(let px=0;px<width;px++){
   const cell=rowOff+px,ex=regionX[px];
   land[cell]=fine?fine[cell]:art[artRow+artX[px]];
   let id='';
   if(inEy&&ex>=0&&ex<ew){
    const k=scanEarth(ex,ey);
    if(k)id=regionIds[k];
    else{const m=scanMargin(ex,ey);id=m&&outerIds[m]}
   }else{
    const n=row?row[px]:scanOuter(l+(px+.5)/scale,v);
    if(!n)continue;
    id=outerIds[n]
   }
   if(id&&claims){
    const code=claims.grid[cell];
    if(code>0)id=claims.list[code-1].owner||'unowned'
   }
   if(!id)continue;
   land[cell]=1;
   if(id==='unowned')continue;
   let idx=index.get(id);
   if(!idx){
    const n=Studio.nation(id);
    let display=n?.name||id;
    if(id.startsWith('w-')){
     const a=areaById.get(id.slice(2)),o=a!=null?ownerOf(a):null,gk=a!=null?docKey(a):'';
     if(o?.owner&&!card(a)?.name&&(groupMap.get(gk)?.length||0)>1)display=o.owner;
    }
    idx=nations.length+1;
    index.set(id,idx);
    nations.push({key:id,name:display,fill:/^#[0-9a-f]{6}$/i.test(n?.fill)?n.fill:'#9a9a7a'})
   }
   owners[cell]=idx
  }
 }
 if(nations.length>1)warpFrontiers(owners,land,width,height,frame,scale,nations.length,claims);
 if(nations.length)fillCoastalStrips(land,owners,width,height,Math.ceil(2*width/aw),claims);
 const id=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)+'-'+Date.now().toString(36);
 // the planet sheet is equirectangular, pole to pole over PH units: the editor's climate follows the real latitude
 return {id:Date.now()+Math.random(),name,source:'atlas',width,height,land,owners,nations,kmPerPixel:MOLD_KM/scale,
  latitude:{north:90-t/PH*180,span:(b-t)/PH*180},world:{id,frame:[l,t,r,b],year,plane:moldPlane()},...(points?{points}:{})}
}
function regionalBox(k){const s=earth.shapes[k].box;return [ox+s[0]*ux,oy+s[1]*uy,ox+s[2]*ux,oy+s[3]*uy]}
const areaMold=n=>moldOf(areaName(n),moldFrame(areas[n].box));
const regionMold=k=>moldOf(parts[k].name,moldFrame(regionalBox(k)));
// The whole planet: native planet ownership resolution, with Central Erisdar & Grimmel pre-refined for town-scale detail
const worldMold=()=>{
 const m=moldOf('Ge’or',[0,0,PW,PH],PW,300000);
 const box=(l,t,r,b,s)=>[Math.max(0,l)/PW,Math.max(0,t)/PH,Math.min(PW,r)/PW,Math.min(PH,b)/PH,s];
 const er=[ox+3200*ux,oy+2240*uy,ox+11194*ux,oy+6237*uy];
 const gr=[ox+7382*ux,oy+4652*uy,ox+11056*ux,oy+9422*uy];
 m.refine=[
  box(er[0]-25,er[1]-25,er[2]+25,er[3]+25,6),
  box(gr[0]-25,gr[1]-25,gr[2]+25,gr[3]+25,6),
  box(er[0],er[1],er[2],er[3],12),
  box(gr[0],gr[1],gr[2],gr[3],12)
 ];
 return m;
};
function selectedMold(){
 if(page==='area'&&areaOpen)return areaMold(areaOpen);
 if(selected&&earth.shapes[selected])return regionMold(selected);
 return null
}
// Open the editor tab first, while the click still counts as one (browsers block tabs opened later), then build
// the mold and send it: at once to an editor that is ready, or when a new one says it is.
function postMold(target,mold){
 const xfer=[mold.land.buffer];
 if(mold.owners)xfer.push(mold.owners.buffer);
 target.postMessage({type:'geor-mold',mold},'*',xfer)
}
function generateMold(make){
 const reuse=moldWindow&&!moldWindow.closed;
 const w=reuse?moldWindow:window.open(MOLD_EDITOR+'#atlas','geor-mold-editor');
 if(!w){
  moldNote('The browser blocked the Mold Editor tab. Allow pop-ups for this file (the icon at the end of the address bar), then try again.','Save as image instead',()=>downloadMold(make()));
  return
 }
 if(!reuse){moldWindow=w;moldReady=false}else w.focus?.();
 moldPending=null;moldNote('Preparing the mold…');
 setTimeout(()=>{ // let the note paint before the work
  let mold;
  try{mold=make()}catch(err){moldNote('The mold could not be made: '+err.message);return}
  if(!mold?.land.includes(1)){moldNote('This region has no land to mold');if(!reuse)w.close();return}
  if(reuse||moldReady)postMold(w,mold);else moldPending=mold;
  moldNote('Opening '+mold.name+' in the Mold Editor…')
 },30)
}
// With the editor tab blocked, the mold can be saved as an image for Import mold (without world coordinates).
function downloadMold(mold){
 const c=document.createElement('canvas');c.width=mold.width;c.height=mold.height;
 const g=c.getContext('2d'),img=g.createImageData(mold.width,mold.height);
 for(let i=0;i<mold.land.length;i++)img.data.set(mold.land[i]?[233,214,172,255]:[38,72,84,255],i*4);
 g.putImageData(img,0,0);
 const a=document.createElement('a');a.download=mold.name.replace(/[\\/:*?"<>|]+/g,' ').trim()+' mold.png';
 a.href=c.toDataURL('image/png');a.click();
 moldNote('Saved '+a.download+'. Open it with Import mold in the Mold Editor. An image mold has no world coordinates.')
}
// Apply a mold's patch through the Studio journal: one undoable operation, replacing that mold's earlier claims.
function applyMoldPatch(p){
 if(p?.type!=='geor-apply'||!Array.isArray(p.put)||typeof p.title!=='string')throw Error('This is not a mold patch');
 const claims=Studio.applyPatch(p.title.slice(0,180),p.put);
 requestPaint();
 moldNote('Applied '+claims+' region'+(claims===1?'':'s')+' from '+p.name+' to the world map. Undo or export it in Backup & restore.');
 return claims
}
window.addEventListener('message',e=>{
 const type=e.data?.type;
 if(!moldWindow||e.source!==moldWindow)return;
 if(type==='geor-mold-ready'){moldReady=true;if(moldPending){postMold(moldWindow,moldPending);moldPending=null}}
 else if(type==='geor-mold-request'){const m=selectedMold();if(m)postMold(moldWindow,m);else moldNote('Select a nation in the atlas first')}
 else if(type==='geor-apply'){
  try{moldWindow.postMessage({type:'geor-applied',claims:applyMoldPatch(e.data)},'*')}
  catch(err){moldNote('The mold could not be applied: '+err.message);moldWindow.postMessage({type:'geor-apply-failed',error:err.message},'*')}
 }
});
// The patch file the editor saves when this atlas was closed.
function applyMoldFile(file){
 file.text().then(text=>applyMoldPatch(JSON.parse(text))).catch(err=>moldNote('The mold file could not be applied: '+err.message))
}

// Region tool: the square button beside the zoom controls. Drag a rectangle on the map to mold that region.
let moldSelecting=false,moldStart=null;
function moldBox(){
 let el=document.getElementById('moldBox');
 if(!el){el=document.createElement('div');el.id='moldBox';
  el.style.cssText='position:absolute;z-index:7;border:2px dashed #f4d58d;background:rgba(244,213,141,.12);pointer-events:none;display:none';
  stage.append(el)}
 return el
}
function setMoldSelecting(on){
 moldSelecting=on;moldStart=null;moldBox().style.display='none';
 $('moldRegion')?.setAttribute('aria-pressed',String(on));
 ink.style.cursor=on?'crosshair':'';
 if(on)moldNote('Drag a rectangle over the region to mold. Esc cancels.')
}
function moldPoint(e){const r=stage.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
stage.addEventListener('pointerdown',e=>{
 if(!moldSelecting||e.button!==0)return;
 e.preventDefault();e.stopImmediatePropagation();moldStart=moldPoint(e);stage.setPointerCapture?.(e.pointerId)
},true);
stage.addEventListener('pointermove',e=>{
 if(!moldSelecting||!moldStart)return;
 e.preventDefault();e.stopImmediatePropagation();
 const [a,b]=moldPoint(e),el=moldBox();
 Object.assign(el.style,{display:'block',left:Math.min(a,moldStart[0])+'px',top:Math.min(b,moldStart[1])+'px',width:Math.abs(a-moldStart[0])+'px',height:Math.abs(b-moldStart[1])+'px'})
},true);
stage.addEventListener('pointerup',e=>{
 if(!moldSelecting||!moldStart)return;
 e.preventDefault();e.stopImmediatePropagation();
 const [a,b]=moldPoint(e),start=moldStart;setMoldSelecting(false);
 if(Math.abs(a-start[0])<8||Math.abs(b-start[1])<8){moldNote('Drag a larger rectangle to mold a region');return}
 const p=coordinates(Math.min(a,start[0]),Math.min(b,start[1])),q=coordinates(Math.max(a,start[0]),Math.max(b,start[1]));
 if(q[0]<p[0])q[0]+=PW; // the rectangle crossed the date line
 if(q[0]>PW){p[0]-=Math.max(0,q[0]-PW);q[0]=PW} // frames stay on the sheet
 const frame=moldFrame([Math.max(0,p[0]),p[1],q[0],q[1]],0);
 const lat=v=>Math.abs(90-v/PH*180).toFixed(0)+'°'+(v<PH/2?'N':'S'),lon=u=>Math.abs(u/PW*360-180).toFixed(0)+'°'+(u<PW/2?'W':'E');
 generateMold(()=>moldOf('Region '+lat((frame[1]+frame[3])/2)+' '+lon((frame[0]+frame[2])/2),frame))
},true);
['click','dblclick'].forEach(t=>stage.addEventListener(t,e=>{if(moldSelecting){e.stopImmediatePropagation();e.preventDefault()}},true));
window.addEventListener('keydown',e=>{if(moldSelecting&&e.key==='Escape')setMoldSelecting(false)});
$('moldRegion')?.addEventListener('click',()=>setMoldSelecting(!moldSelecting));
$('moldWorld')?.addEventListener('click',()=>{setMoldSelecting(false);generateMold(worldMold)});
actions.mold=v=>generateMold(()=>v[0]==='w'?areaMold(+v.slice(1)):regionMold(+v));
actions.moldFile=()=>$('moldFile').click();
actions.moldUndo=()=>{const title=Studio.undoMold();moldNote(title?'Undid '+title.replace('Mold · ','')+'.':'The latest change is not an applied mold.');requestPaint()};
$('moldFile').onchange=e=>{const f=e.target.files[0];if(f)applyMoldFile(f);e.target.value=''};
