'use strict';
const $=id=>document.getElementById(id);
const parts=atlas.parts;
const titles={w:'World of Ge’or',c:'Central Erisdar',g:'Grimmel Peninsula'};
const keys=Object.fromEntries(parts.map((p,i)=>p&&[p.id,i]).filter(Boolean));
const stage=$('stage'),canvas=$('terrain'),ink=$('ink'),base=canvas.getContext('2d'),over=ink.getContext('2d'),panel=$('panel');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=n=>'<svg aria-hidden="true"><use href="#'+n+'"/></svg>';
const path=(m,k)=>m.shapes[k].path??=new Path2D(m.shapes[k].d);
const earth=atlas.earth, {x:ox,y:oy,sx:ux,sy:uy}=earth;
const map=()=>earth;
const family=k=>parts.map((p,i)=>p&&p.nation===parts[k].nation?i:0).filter(Boolean);
const imgs={},pending={},cache=new Map(),waiting=new Set();
let inflight=0,visible=new Set(),view='w',selected=0,hover=0,art=true,markers=true,grid=false,ready=false;
let x=0,y=0,z=1,fit=1,W=0,H=0,D=1,anim=0,flash=0,dirty=true,queued=0;
const PW=8000,PH=4000,limit=2000000;
const presets=[1,7,15,34,75,650,7200,200000],levels=['Worldwide','Nationwide','Countrywide','Duchywide','Countywide','Regionwide','Citywide','Locationwide'];
const buttons=Array.from(document.querySelectorAll('[data-level]'));
const wrap=(u,w=PW)=>((u%w)+w)%w;
const near=(a,b)=>b+wrap(a-b+PW/2)-PW/2;
const centre=()=>[(W/2-x)/z,(H/2-y)/z];
const level=()=>[2.65,10.5,22.5,50,220,2200,38000].filter(n=>z/fit>=n).length;
const local=(a,b)=>[(wrap((a-x)/z)-ox)/ux,((b-y)/z-oy)/uy];
const inDrawing=(i,j)=>(i>=3200&&i<11194&&j>=2240&&j<6237)||(i>=7382&&i<11056&&j>=4652&&j<9422);
function load(t){
 if(imgs[t])return Promise.resolve(imgs[t]);
 if(pending[t])return pending[t];
 const im=new Image();
 pending[t]=new Promise((ok,fail)=>{
  im.onload=()=>{imgs[t]=im;delete pending[t];ok(im);requestPaint()};
  im.onerror=()=>{delete pending[t];fail(Error('Could not open '+t))};
  im.src=plates[t]
 });return pending[t]
}
// Tiles have a four-pixel bleed so filtering cannot reveal the neighbouring sheet.
function pump(){
 while(inflight<4&&waiting.size){
  const key=waiting.values().next().value;waiting.delete(key);
  if(!visible.has(key)||imgs[key]||pending[key])continue;
  inflight++;
  load(key).then(()=>{cache.set(key,1);evict()}).catch(()=>{cache.set(key,-1)})
   .finally(()=>{inflight--;pump()})
 }
}
function evict(){
 for(const [key,v] of cache){
  if(cache.size<=36)break;
  if(v===1&&!visible.has(key)){delete imgs[key];cache.delete(key)}
 }
}
function prepare(m){
 if(m.rows)return;
 const binary=atob(m.runs),buf=new Uint8Array(binary.length);
 for(let j=0;j<buf.length;j++)buf[j]=binary.charCodeAt(j);
 const runs=m.spans=new Uint16Array(buf.buffer);
 const rows=m.rows=new Uint32Array(m.h+1);
 let row=0;
 for(let i=0;i<runs.length;i+=2)if(runs[i]===m.w)rows[++row]=i+2;
 if(row!==m.h)throw Error('The atlas row table is incomplete.');
}
function owner(m,a,b){
 a=Math.floor(a);b=Math.floor(b);
 if(a<0||a>=m.w||b<0||b>=m.h)return 0;
 let lo=m.rows[b]/2,hi=m.rows[b+1]/2;
 while(lo<hi){let mid=(lo+hi)>>>1;if(m.spans[mid*2]<=a)lo=mid+1;else hi=mid}
 return m.spans[lo*2+1]
}
function hit(X,Y){
 if(view!=='w'&&drafts.length&&draftAt(coordinates(X,Y)))return 0;
 const [i,j]=local(X,Y),k=resolve(i,j);
 if(!k||view!=='w')return k;
 return parts[k].home==='g'||(i>=7382&&j>=6237)?2:1
}
function constrain(){
 x=W/2-wrap((W/2-x)/z)*z;
 y=PH*z<=H?(H-PH*z)/2:lim(y,H-PH*z,0);
 const next=level()?'n':'w';
 if(view!==next){view=next;clearHover()}
}
function resize(fresh=false){
 const nw=stage.clientWidth,nh=stage.clientHeight;
 if(!nw||!nh)return;
 const [u,v]=fresh?[PW/2,PH/2]:centre(),ratio=fresh?1:z/fit;
 W=nw;H=nh;D=Math.min(devicePixelRatio||1,2);
 for(const c of [canvas,ink]){
  if(c.width!==Math.round(W*D)||c.height!==Math.round(H*D)){c.width=Math.round(W*D);c.height=Math.round(H*D)}
 }
 fit=Math.min(W/PW,H/PH);z=fit*ratio;x=W/2-u*z;y=H/2-v*z;
 constrain();requestPaint()
}
function requestPaint(back=true){
 dirty||=back;if(!queued)queued=requestAnimationFrame(()=>{queued=0;paint()})
}
function resetContext(c){
 c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);
 c.lineJoin='round';c.lineCap='round';c.imageSmoothingQuality='high'
}
// Use bounded source and destination rectangles even at street-scale zoom.
function plot(im,a,b,s,t,opacity=1){
 if(!im||opacity<=0||a>=W||b>=H||a+s<=0||b+t<=0)return;
 const x0=Math.max(0,a),y0=Math.max(0,b),x1=Math.min(W,a+s),y1=Math.min(H,b+t);
 const fu=im.width/s,fv=im.height/t;
 base.globalAlpha=opacity;
 base.drawImage(im,(x0-a)*fu,(y0-b)*fv,(x1-x0)*fu,(y1-y0)*fv,x0,y0,x1-x0,y1-y0);
 base.globalAlpha=1
}
function copies(f){
 const period=PW*z;
 for(let n=Math.floor(-x/period);n<Math.ceil((W-x)/period);n++){
  const left=x+n*period;
  f(left,left+z*ox,y+z*oy,z*ux,z*uy)
 }
}
function tiles(X,Y,A,B){
 const list=[];
 for(let j=Math.max(0,Math.floor(-Y/B/1200));j<Math.min(8,Math.ceil((H-Y)/B/1200));j++)
 for(let i=Math.max(0,Math.floor(-X/A/1344));i<Math.min(10,Math.ceil((W-X)/A/1344));i++){
  const key=i+'-'+j;visible.add(key);
  const l=Math.max(0,i*1344-4),t=Math.max(0,j*1200-4);
  const im=imgs[key];
  if(im){
   cache.delete(key);cache.set(key,1);
   plot(im,X+l*A,Y+t*B,im.width*A,im.height*B)
  }else if(!pending[key]&&!cache.has(key))list.push([Math.hypot(X+(l+672)*A-W/2,Y+(t+600)*B-H/2),key])
 }
 list.sort((a,b)=>a[0]-b[0]).forEach(p=>waiting.add(p[1]))
}
// The same polylines drive deep fills, border highlights and point-in-polygon.
// Clip in double precision before drawing so a trip around the planet at
// Locationwide never hands the canvas multi-million-pixel path coordinates.
const regions=Object.keys(earth.shapes).map(Number);
const onChart=(b,i,j)=>i>=b[0]&&j>=b[1]&&i<=b[2]&&j<=b[3];
function rings(s){
 return s.loops??=s.d.slice(1,-1).split('ZM').map(r=>r.split(' ').map(p=>p.split(',').map(Number)))
}
function contains(s,i,j){
 if(!onChart(s.box,i,j))return false;
 let inside=false;
 for(const r of rings(s)){
  let [x0,y0]=r[r.length-1];
  for(const [x1,y1] of r){
   if((y0>j)!==(y1>j)&&i<(x1-x0)*(j-y0)/(y1-y0)+x0)inside=!inside;
   x0=x1;y0=y1
  }
 }
 return inside
}
function resolve(i,j){
 const k=projected(rawOwner(i,j));
 if(!draftVisible||!drafts.length)return k;
 const d=activeDrafts().findLast(d=>d.type==='Merge'&&d.source===k);
 return d?d.target:k
}
function rawOwner(i,j){
 const k=owner(earth,i,j);
 if(z<=12&&!patches.size)return k;
 if(k&&contains(earth.shapes[k],i,j))return k;
 for(const a of regions)if(a!==k&&contains(earth.shapes[a],i,j))return a;
 return 0
}
function cut(r,axis,edge,sign){
 if(!r.length)return r;
 const out=[],last=r.length-1;
 let a=r[last],in0=(a[axis]-edge)*sign>=0;
 for(const b of r){
  const in1=(b[axis]-edge)*sign>=0;
  if(in0!==in1){
   const t=(edge-a[axis])/(b[axis]-a[axis]);
   out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])
  }
  if(in1)out.push(b);a=b;in0=in1
 }
 return out
}
function geometry(X,Y,A,B){
 let visible=[];
 if(imperial&&z>=18){
  visible.domain=new Path2D();visible.inferred=new Path2D();visible.veil=new Path2D();
  visible.veil.rect(-40,-40,W+80,H+80)
 }
 const left=(-32-X)/A,right=(W+32-X)/A,top=(-32-Y)/B,bottom=(H+32-Y)/B;
 for(const k of regions){
  const s=earth.shapes[k],[a,b,c,d]=s.box;
  if(c<left||a>right||d<top||b>bottom)continue;
  const p=new Path2D();
  if(z<18){
   p.addPath(path(earth,k),{a:A,d:B,b:0,c:0,e:X,f:Y})
  }else{
   for(let r of rings(s)){
    if(a<left)r=cut(r,0,left,1);
    if(c>right)r=cut(r,0,right,-1);
    if(b<top)r=cut(r,1,top,1);
    if(d>bottom)r=cut(r,1,bottom,-1);
    if(r.length<3)continue;
    const targets=[p];
    if(imperial&&parts[k].empire){
     targets.push(visible.domain,visible.veil);
     if(parts[k].empire==='inferred')targets.push(visible.inferred)
    }
    for(const target of targets){
     target.moveTo(X+r[0][0]*A,Y+r[0][1]*B);
     for(let i=1;i<r.length;i++)target.lineTo(X+r[i][0]*A,Y+r[i][1]*B);
     target.closePath()
    }
   }
  }
  visible.push([k,p])
 }
 return visible
}
function linework(list,alpha){
 base.save();base.globalAlpha=alpha;
 // Fill first, then ink both sides of every shared segment.
 for(const [k,p]of list){base.fillStyle=parts[k].fill;base.fill(p,'evenodd')}
 base.lineWidth=1.24;base.strokeStyle='#392f24d9';
 for(const [,p]of list)base.stroke(p);
 base.restore()
}
let imperial=false;
const badges=[[46,8947,3497],[56,6764,2625],[59,4492,5822]];
let arms;
function masks(){
 if(arms)return arms;
 const pathFor=matches=>regions.filter(k=>matches(parts[k].empire)).map(k=>earth.shapes[k].d).join('');
 const all=pathFor(Boolean);
 return arms={domain:new Path2D(all),inferred:new Path2D(pathFor(v=>v==='inferred')),
  veil:new Path2D('M-60000 -60000H60000V60000H-60000Z'+all)}
}
const shield=new Path2D('M0 -12 Q5 -9 11 -10 L10 1 Q10 9 0 14 Q-10 9 -10 1 L-11 -10 Q-5 -9 0 -12Z');
const tiara=new Path2D('M-7 -4 L-3 -1 L0 -6 L3 -1 L7 -4 L5 3 H-5Z M-5 4 H5 V5.5 H-5Z');
function seal(x,y,size){
 base.save();base.translate(x,y);base.scale(size,size);
 base.shadowColor='#1a1c1db0';base.shadowBlur=5;base.shadowOffsetY=2;
 base.fillStyle='#142f3a';base.fill(shield);
 base.shadowBlur=0;base.shadowOffsetY=0;
 base.strokeStyle='#fff0b4';base.lineWidth=1.4;base.stroke(shield);
 base.fillStyle='#f8cd77';base.fill(tiara);
 base.restore()
}
function allegiance(visible,X,Y,A,B){
 // Gold wash for attested members. Open diagonal hatching for unresolved
 // lettering. Use the union of the individual states without any outer stroke.
 const {domain,veil,inferred}=z<18?masks():visible;
 base.save();
 if(z<18){base.translate(X,Y);base.scale(A,B)}
 base.fillStyle='#071f30a1';base.fill(veil,'evenodd');
 base.fillStyle='#ffda6a3b';base.fill(domain,'evenodd');
 base.save();base.clip(inferred,'evenodd');base.setTransform(D,0,0,D,0,0);
 base.beginPath();
 const period=9,origin=wrap(X+Y,period);
 for(let i=origin;i<W+H;i+=period){base.moveTo(i,0);base.lineTo(i-H,H)}
 base.strokeStyle='#fff1b398';base.lineWidth=2.1;base.stroke();base.restore();
 base.restore();
 if(view==='n'&&A>.053)for(const [k,u,v]of badges){
  const a=X+u*A,b=Y+v*B;
  if(a>0&&b>0&&a<W&&b<H)seal(a,b,lim(A*6.95,.48,1.08))
 }
}
function changeEmpire(enable){
 if(mode==='imperial'&&!enable){mode='political';$('lens').textContent=modes.political}
 imperial=enable;pressed('imperial',enable);$('empireKey').hidden=!enable;requestPaint()
}
$('imperial').onclick=()=>changeEmpire(!imperial);
$('dismissEmpire').onclick=()=>changeEmpire(false);
function terrain(left,X,Y,A,B){
 const end=left+PW*z;
 // A small overlap hides antialiasing between adjacent copies of the same ocean.
 plot(imgs.planet,left,y,PW*z,PH*z);
 if(end>=0&&end<W)plot(imgs.seam,end-.65,y,1.3,PH*z);
 if(X>=W||Y>=H||X+A*earth.w<=0||Y+B*earth.h<=0){
  if(imperial){base.fillStyle='#071f30a1';base.fillRect(left,y,PW*z,PH*z)}
  return
 }
 const detail=lim(Math.max((z-.21)/.43,(z/fit-1.85)/1.4),0,1);
 const shade=lim((z-14)/9,0,1);
 if(detail){
  if(!art||shade>0)plot(imgs.political||imgs.atlas,X,Y,A*earth.w,B*earth.h,detail);
  if(art&&shade<1){
   plot(imgs.atlas,X,Y,A*earth.w,B*earth.h,detail);
   if(z>2.45)tiles(X,Y,A,B);
   drawRelabels(X,Y,A,B,detail*(1-shade));
   if(shade)plot(imgs.political,X,Y,A*earth.w,B*earth.h,shade)
  }
 }
 const pressure=art?shade:lim((z-1.4)/2.8,0,1);
 const list=needsGeometry()||pressure||(imperial&&z>=18)?geometry(X,Y,A,B):[];
 if(pressure)linework(list,pressure);
 drawStrata(list,left,X,Y,A,B);
 if(imperial){
  base.save();base.beginPath();base.rect(left,y,PW*z,PH*z);base.clip();
  allegiance(list,X,Y,A,B);base.restore()
 }
 if(z<.9&&!imperial&&strata==="combined"){
  base.save();base.globalAlpha=1-lim((z-.5)/.4,0,1);
  for(const [i,s]of Object.entries(earth.shapes)){
   const [a,b,c,d]=s.box;
   if(Math.min((c-a)*A,(d-b)*B)<1.9){
    base.beginPath();base.arc(X+s.pin[0]*A,Y+s.pin[1]*B,.84,0,2*Math.PI);
    base.fillStyle=parts[i].fill;base.fill()
   }
  }base.restore()
 }
}
function drawFocus(ctx,k,hot,boost){
 if(!k)return;
 const world=hot&&view==='w';
 copies((left,X,Y,A,B)=>{
  if(X>W||Y>H||X+A*earth.w<0||Y+B*earth.h<0)return;
  if(z>=18&&!world){
   const show=new Set(family(k));
   for(const [i,p] of geometry(X,Y,A,B))if(show.has(i)){
    ctx.fillStyle=hot?'rgba(255,246,193,'+(.15+.13*boost)+')':'#ffd8682c';ctx.fill(p,'evenodd');
    ctx.strokeStyle='#271f17c4';ctx.lineWidth=hot?3.8:4.6;ctx.stroke(p);
    ctx.strokeStyle=hot?'#fffed0':'#ffca5f';ctx.lineWidth=(hot?2:2.5)+boost*.8;ctx.stroke(p)
   }
   return
  }
  ctx.save();ctx.translate(X,Y);ctx.scale(A,B);
  const shapes=world?[earth.outlines[k]]:family(k).map(i=>path(earth,i));
  for(const item of shapes){
   ctx.fillStyle=hot?'rgba(255,245,182,'+(.16+.14*boost)+')':'rgba(254,208,100,.21)';
   ctx.fill(item,'evenodd');
   ctx.strokeStyle='#291f13bf';ctx.lineWidth=(hot?3.4:4.4)/A;ctx.stroke(item);
   ctx.strokeStyle=hot?'#fffed0':'#ffca5f';ctx.lineWidth=((hot?1.8:2.5)+boost*.72)/A;
   ctx.shadowColor='#ffe491';ctx.shadowBlur=(3+boost*6)*D;ctx.stroke(item);ctx.shadowBlur=0
  }
  ctx.restore()
 })
}
const distance=km=>km>=1?Number(km.toPrecision(3)).toLocaleString('en-US')+' km':Number((km*1000).toPrecision(3))+' m';
// Overview stays legible when the viewport is smaller than one source pixel.
let gridMode=null;
function locator(cx,cy,n){
 const el=$('locator');el.hidden=n<4||H<300||W<510;
 if(el.hidden)return;
 const [a,b]=[(cx-ox)/(earth.w*ux),(cy-oy)/(earth.h*uy)];
 const localChart=a>=0&&b>=0&&a<=1&&b<=1;
 const chart=localChart?'atlas':'planet';
 if(el.dataset.chart!==chart){
  el.dataset.chart=chart;
  $('locatorImage').src=plates[chart];
  $('locatorTitle').textContent=localChart?'Erisdar':'Ge’or';
 }
 const pin=$('locatorPin');
 pin.style.left=(100*(localChart?a:wrap(cx)/PW))+'%';
 pin.style.top=(100*(localChart?b:cy/PH))+'%';
}
function measure(){
 const n=level(),ratio=z/fit,km=6.172/z;
 const unit=10**Math.floor(Math.log10(km*118));
 const dist=[8,6,5,4,3,2.5,2,1.5,1.25,1].map(f=>f*unit).find(v=>v<=km*118)||unit;
 $('scale').textContent='≈ '+distance(dist);$('scale').style.width=dist/km+'px';
 $('zoom').textContent=ratio.toLocaleString('en-US',{maximumFractionDigits:ratio<100?1:0})+'×';
 $('sheet').textContent=levels[n];
 for(const el of buttons)el.setAttribute('aria-pressed',String(+el.dataset.level===n));
 $('names').hidden=n>0;$('borders').hidden=n===0||z>=23;
 $('tip').textContent=n===0?'Choose a region or scroll to zoom':n<=3?'Select a territory  ·  Drag to pan  ·  Scroll to zoom':'Local surveys pending  ·  Drag to pan';
 grid=gridMode??(z>=16);
 pressed('grid',grid);
 locator(...centre(),n);
 $('survey').hidden=!grid&&n<4;
 if($('survey').hidden)return;
 const [cx,cy]=centre(),k=resolve(...local(W/2,H/2)),step=PW*z/2**Math.round(Math.log2(PW*z/108));
 const digits=lim(Math.ceil(Math.log10(z*PW/360)),2,7);
 const coord=(v,pos,neg)=>Math.abs(v).toFixed(digits)+'° '+(v<0?neg:pos);
 $('location').textContent=coord(90-cy*.045,'N','S')+'   ·   '+coord(wrap(cx)*.045-180,'E','W');
 $('accuracy').textContent=(k?parts[k].name:worldAt(cx,cy)?areaName(worldAt(cx,cy)):'World reference')+'  ·  '+(n>=4?'Local survey pending':'Grid ≈ '+distance(step*km));
 if(!grid||page==='native12')return;
 const dx=wrap(x+PW*z/2,step),dy=wrap(y+PH*z/2,step);
 base.save();base.strokeStyle='rgba(26,42,46,.23)';base.lineWidth=.8;
 base.beginPath();
 for(let i=dx;i<W;i+=step){base.moveTo(i,Math.max(0,y));base.lineTo(i,Math.min(H,y+PH*z))}
 for(let i=dy;i<H;i+=step)if(i>=y&&i<=y+PH*z){base.moveTo(0,i);base.lineTo(W,i)}
 base.stroke();
 base.translate(W/2,H/2);base.beginPath();
 for(const s of [-1,1]){base.moveTo(s*4,0);base.lineTo(s*13,0);base.moveTo(0,s*4);base.lineTo(0,s*13)}
 base.lineWidth=3.4;base.strokeStyle='#ffffffac';base.stroke();base.lineWidth=1.6;base.strokeStyle='#233335';base.stroke();base.restore()
}
function paint(){
 if(!ready||!imgs.planet)return;
 if(dirty){
  dirty=false;resetContext(base);visible.clear();waiting.clear();
  if(page==='past'){measure();drawPast()}else{
   if(mode!=='stars'){copies(terrain);pump();evict();measure();layoutPins()}
   drawDesk();
   if(mode!=='stars'&&mode!=='political')Studio.draw(base,year,strata)
  }
 }
 resetContext(over);
 if(page==='native12'){Studio.preview12();return}
 if(page==='studio'){Studio.preview();return}
 const age=performance.now()-flash,boost=reduced||age>560?0:Math.sin(age*Math.PI/560)**2;
 if(mode==='stars')return;
 if(active10()){drawTraveler10();return}
 if(areaOpen&&view!=='w')worldOutline(areaOpen,false,boost);
 if(areaHot)worldOutline(areaHot,true,boost);
 if(selected&&view!=='w')drawFocus(over,selected,false,boost),colonyOutline(selected,false,boost);
 if(hover&&(hover!==selected||view==='w'))drawFocus(over,hover,true,boost),view!=='w'&&colonyOutline(hover,true,boost);
 if(!reduced&&age<560&&(hover||selected||areaHot))requestPaint(false)
}
function layoutPins(){
 const el=$('markers');
 el.hidden=!markers||view!=='w'||z/fit>5.5;
 if(el.hidden)return;
 for(const t of ['c','g']){
  const c=t==='c',p=$('m'+t),pt=$('p'+t),line=$('l'+t);
  let px=x+z*near(c?4510:4712,centre()[0]),py=y+z*(c?1291:1638);
  const pw=p.offsetWidth,ph=p.offsetHeight;
  const visible=px>2&&px<W-2&&py>4&&py<H-4;
  p.style.visibility=visible?'visible':'hidden';line.style.display=pt.style.display=visible?'':'none';
  if(!visible)continue;
  let ax=lim(px+(c?-pw-78:74),9,W-pw-9);
  let ay=lim(py+(c?-ph-63:62),10,H-ph-12);
  if(W<=760){ax=c?Math.max(10,px-pw-15):Math.min(W-pw-12,px+15);ay=lim(py+(c?-ph-49:53),7,H-ph-55)}
  if(W<=480){ax=c?12:W-pw-12;ay=lim(py+(c?-ph-45:47),6,H-ph-56)}
  p.style.left=ax+'px';p.style.top=ay+'px';
  pt.setAttribute('cx',px);pt.setAttribute('cy',py);
  const ex=lim(px,ax+12,ax+pw-12),ey=c?ay+ph:ay;
  line.setAttribute('d','M'+px+' '+py+' L'+ex+' '+(ey+(c?12:-12))+' V'+ey)
 }
}
function halt(){anim++}
function glide(cx,cy,s,duration=490){
 const id=++anim,[a,b]=centre(),tz=z,start=performance.now(),target=lim(s,fit,fit*limit);
 const tx=near(cx,a);
 clearHover();
 function run(now){
  if(id!==anim)return;
  const u=duration&&!reduced?lim((now-start)/duration,0,1):1;
  const k=u*u*(3-2*u);
  z=tz*(target/tz)**k;
  // Move most of a long flight while the viewport spans the most land.
  const w=Math.abs(target-tz)<1e-9?k:(1/tz-1/z)/(1/tz-1/target);
  x=W/2-z*(a+(tx-a)*w);y=H/2-z*(b+(cy-b)*w);
  constrain();requestPaint();
  if(u<1)requestAnimationFrame(run)
 }
 run(start)
}
function zoomAt(s,a=W/2,b=H/2){
 if(page==='past'&&pastCompare!==null&&a!==W/2)a+=a<W/2?W/4:-W/4;
 if(mode==='stars'){if(onGlobe())zoomGlobe(s/z,a,b);return}
 halt();clearHover();
 const next=lim(s,fit,fit*limit);
 x=a-(a-x)*next/z;y=b-(b-y)*next/z;z=next;constrain();requestPaint()
}
function focusPlace(i,box){
 const [l,t,r,b]=box||earth.shapes[i].box;
 glide(ox+(l+r)*ux/2,oy+(t+b)*uy/2,Math.max(3.2*fit,Math.min(.74*W/((r-l)*ux),.73*H/((b-t)*uy),13.5)))
}
function clearHover(){
 areaHot=0;
 hover=0;$('tooltip').hidden=true;ink.style.cursor='grab';
 for(const t of ['c','g'])$('m'+t).classList.remove('active');
 requestPaint(false)
}
function setHover(id,a,b){
 if(hover!==id){clearHover();hover=id;flash=performance.now();requestPaint(false)}
 if(!id)return;
 ink.style.cursor='pointer';
 if(view==='w'){
  const t=id===1?'c':'g';$('m'+t).classList.add('active');
  if(!$('markers').hidden&&$('m'+t).style.visibility!=='hidden')return
 }
 const el=$('tooltip'),p=parts[id];
 el.innerHTML=view==='w'?titles[id===1?'c':'g']:esc(p.name)+(p.id!==p.nation?'<small>'+esc(parts[keys[p.nation]].name)+'</small>':'');
 if(view!=='w'&&p.empire)el.innerHTML+='<small class="liege">'+icon('crown')+'Erisian Empire'+(p.empire==='inferred'?' · inferred':p.empire==='draft'?' · draft':'')+'</small>';
 if(view!=='w'&&p.extension&&!inDrawing(...local(a,b)))el.innerHTML+='<small>Provisional extension</small>';
 el.hidden=false;el.style.left=lim(a+17,6,W-el.offsetWidth-6)+'px';
 el.style.top=(b>el.offsetHeight+25?b-el.offsetHeight-13:b+17)+'px'
}
function closePanel(){
 deskExit();
 halt();selected=0;panel.hidden=true;document.body.classList.remove('selected');clearHover();resize()
}
function fly(t,animate=true){
 if(mode==='stars')setMode('political');
 if(!ready)return;
 closePanel();halt();
 const coords={
  w:[4000,2000,fit],
  c:[4550,1270,Math.min(W/820,H/570)],
  g:[4725,1571,Math.min(W/385,H/512)],
  both:[4511,1348,Math.min(W/1118,H/930)]
 };
 const [a,b,s]=coords[t];glide(a,b,t==='w'?fit:Math.max(s,fit*3.05),animate?620:0)
}
function goLevel(n){
 if(!ready)return;
 if(mode==='stars'){
  const point=(onGlobe()?lookAt:observer).slice();actions.earthView();
  return glide(...point,fit*presets[n])
 }
 if(page==='native12')return n===0?glide(PW/2,PH/2,fit):glide(...centre(),fit*presets[n]);
 if(page==='past')return n===0?glide(PW/2,PH/2,fit):glide(...centre(),fit*presets[n]);
 if(n===0)return fly('w');
 if(view==='w'&&Math.abs(centre()[0]-4000)<1&&z/fit<1.02){
  if(n===1)return fly('both');
  if(n===2||n===3)return glide(4511,1348,fit*presets[n],560)
 }
 glide(...centre(),fit*presets[n],510)
}
function pressed(id,val){$(id).setAttribute('aria-pressed',String(val))}
$('borders').onclick=()=>{art=!art;pressed('borders',art);requestPaint()};
$('names').onclick=()=>{markers=!markers;pressed('names',markers);requestPaint()};
$('grid').onclick=()=>{gridMode=grid=!grid;pressed('grid',grid);requestPaint()};
$('logo').onclick=()=>fly('w');
for(const el of buttons)el.onclick=()=>goLevel(+el.dataset.level);
for(const t of ['c','g']){
 $('m'+t).onclick=()=>fly(t);
 $('m'+t).onpointerenter=()=>setHover(t==='c'?1:2,0,0);
 $('m'+t).onpointerleave=clearHover
}
$('plus').onclick=()=>zoomAt(z*1.55);$('minus').onclick=()=>zoomAt(z/1.55);
$('reset').onclick=()=>onGlobe()?fitGlobe():fly('w');
if(!document.fullscreenEnabled)$('expandBtn').hidden=true;
$('expandBtn').onclick=async()=>{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()};
const pointers=new Map();
let drag=null;
function point(ev){const r=ink.getBoundingClientRect();return [ev.clientX-r.left,ev.clientY-r.top]}
function pinch(){
 const [[a,b],[c,d]]=Array.from(pointers.values());
 return [(a+c)/2,(b+d)/2,Math.max(1,Math.hypot(a-c,b-d))]
}
ink.addEventListener('wheel',e=>{
 e.preventDefault();if(!ready)return;
 zoomAt(z*Math.exp(lim(-e.deltaY*(e.deltaMode?.035:.0018),-.55,.55)),...point(e))
},{passive:false});
ink.onpointerdown=e=>{
 if(e.button!==0||!ready)return;
 halt();ink.setPointerCapture(e.pointerId);const p=point(e);pointers.set(e.pointerId,p);
 if(pointers.size===1){drag={p,x,y,moved:false};ink.style.cursor='grabbing';if(mode==='stars')$('tooltip').hidden=true}
 else if(pointers.size===2){drag.moved=true;drag.multi=pinch();clearHover()}
};
ink.onpointermove=e=>{
 if(!ready)return;const p=point(e);if(mode==='stars'&&!pointers.has(e.pointerId)){deskHover(...p);return}
 if(!pointers.has(e.pointerId)){
  if(deskHover(...p))return;
  if(e.pointerType!=='touch'&&!drag)setHover(hit(...p),...p);return
 }
 pointers.set(e.pointerId,p);
 if(mode==='stars'){
  const dx=p[0]-drag.p[0],dy=p[1]-drag.p[1];
  if(Math.hypot(dx,dy)>4)drag.moved=true;
  if(onGlobe()&&pointers.size>=2){
   const [a,b,l]=pinch();zoomGlobe(l/drag.multi[2],a,b);drag.multi=[a,b,l];return
  }
  if(drag.moved&&pointers.size===1&&turnableSky()){rotateGlobe(dx,dy);drag.p=p}
  return
 }
 if(pointers.size>=2){
  const [a,b,l]=pinch(),[o,r,s]=drag.multi;
  zoomAt(z*l/s,o,r);x+=a-o;y+=b-r;constrain();drag.multi=[a,b,l];requestPaint();return
 }
 let dx=p[0]-drag.p[0],dy=p[1]-drag.p[1];
 if(Math.hypot(dx,dy)>4)drag.moved=true;
 if(drag.moved){clearHover();ink.style.cursor='grabbing';x=drag.x+dx;y=drag.y+dy;constrain();requestPaint()}
};
function release(e){
 if(!pointers.has(e.pointerId))return;
 pointers.delete(e.pointerId);
 if(pointers.size){drag={p:pointers.values().next().value,x,y,moved:true,multi:pointers.size>1?pinch():null};return}
 const click=drag&&!drag.moved&&e.type==='pointerup';
 drag=null;clearHover();
 if(mode==='stars'&&!click)requestPaint();
 if(!click||deskClick(...point(e)))return;const k=hit(...point(e));
 if(!k){if(selected)closePanel();return}
 if(view==='w')fly(k===1?'c':'g');else {
  const [a,b]=point(e),where=[wrap((a-x)/z),(b-y)/z]; select(k,false,where)
 }
}
ink.onpointerup=ink.onpointercancel=ink.onlostpointercapture=release;
ink.onpointerleave=()=>{if(!drag)clearHover()};
ink.ondblclick=e=>{if(page==='studio')return;if((onGlobe()||view!=='w')&&!selected)zoomAt(z*1.6,...point(e))};
const storeKey='geor.atlas.records.v1';
let records=Object.create(null),stored=true;
const fields={capital:'Capital',government:'Government',link:'Reference URL',notes:'Notes'};
function clean(input){
 const result=Object.create(null);
 for(const [id,data] of Object.entries(input||{})){
  if(!Object.hasOwn(keys,id)||(parts[keys[id]].nation!==id&&id!=='ruins-of-baoth')||!data||typeof data!=='object')continue;
  const rec={};
  for(const field of Object.keys(fields))if(typeof data[field]==='string')rec[field]=data[field].slice(0,field==='notes'?32000:2000);
  result[id]=rec
 }
 return result
}
function checkedRecords(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid nation records');
 const next=clean(input);
 for(const [id,row] of Object.entries(input)){
  if(!row||typeof row!=='object'||Array.isArray(row)||!Object.hasOwn(next,id))throw Error('Invalid nation record');
  for(const [field,value] of Object.entries(row)){
   if(typeof value!=='string'||!Object.hasOwn(next[id],field)||next[id][field]!==value)
    throw Error('Invalid or oversized nation field')
  }
 }
 return next
}
try{records=clean(JSON.parse(localStorage.getItem(storeKey)||'{}'))}catch(e){stored=false}
function save(){
 try{localStorage.setItem(storeKey,JSON.stringify(records));stored=true}catch(e){stored=false}
 if($('saved'))$('saved').textContent=stored?'Saved in this browser':'Session only. Export your records in the guide.'
}
const href=s=>{try{let u=new URL(s);if(['https:','http:'].includes(u.protocol))return u.href}catch{}return ''};
function select(k,auto=false,where=null){
 deskExit();if(parts[k]&&parts[k].kind!=="Landmark"&&projected(k)!==k)setStrata(sky.has(k)?"sky":"surface",false);
 if(parts[k]?.kind==='Landmark'){
  // A gazetteer destination only. Never create a national record or highlight.
  closePanel();const [i,j]=parts[k].point;
  glide(ox+i*ux,oy+j*uy,Math.min(W/118,H/78));return
 }
 if(!map().shapes[k])return;
 halt();clearHover();selected=k;flash=performance.now();
 const p=parts[k],parent=parts[keys[p.nation]],m=earth;
 const data=records[p.nation]||{};
 const shape=m.shapes[k],pieces=shape.pieces||[],s=shape.box;
 let members=parts.map((v,i)=>v?.nation===p.nation?i:0).filter(Boolean);
 let svg='<svg class="crest" viewBox="'+[s[0]-2,s[1]-2,s[2]-s[0]+4,s[3]-s[1]+4].join(' ')+'"><path d="'+shape.d+'"/></svg>';
 let heading=p.id!==p.nation?'Territorial holding':p.seat|| (p.empire?'Imperial subdivision':'Political territory');
 const row=(a,b,cl='')=>b?'<dt>'+a+'</dt><dd class="'+cl+'">'+esc(b)+'</dd>':'';
 const button=(id,text)=>'<button class="wide" id="'+id+'"><span>'+esc(text)+'</span>'+icon('arrow')+'</button>';
 let source=Object.values(p.source).flat().map(v=>v.label.split(/\s+/).join(' ').trim());

 panel.innerHTML='<div class="paneltop"><span>'+heading+'</span><button id="close" aria-label="Close record">'+icon('close-icon')+'</button></div><div class="entry">'+
 '<h2>'+esc(p.name)+'</h2>'+(p.id!==p.nation?'<div class="under">'+esc(parent.name)+'</div>':p.parent&&!p.empire?'<div class="under">'+esc(p.parent)+'</div>':'')+
 (p.empire?'<button class="allegiance" id="realm" title="Toggle the imperial layer">'+icon('crown')+'Erisian Empire'+(p.empire==='inferred'?' · inferred':p.empire==='draft'?' · draft':'')+'</button>':'')+
 svg+button('focus','Locate on map')+placeCard(k)+
 (pieces.length?'<div class="block"><h3>Separate areas</h3><div class="row">'+pieces.map((r,i)=>'<button data-piece="'+i+'">'+(i===0?'Largest':'Area '+(i+1))+'</button>').join('')+'</div></div>':'')+
 (members.length>1?'<div class="block"><h3>Linked holdings</h3>'+members.filter(i=>i!==k).map(i=>button('part'+i,parts[i].name)).join('')+'</div>':'')+
 overseasBlock(p.nation)+
 '<div class="block"><h3>Map record</h3><dl>'+row('Source lettering',[...new Set(source)].join(' · '))+row('Record ID',p.nation,'mono')+(p.id!==p.nation?row('Holding ID',p.id,'mono'):'')+row('Vault note',p.vault||'No exact title match')+'</dl>'+
 (p.extension?'<p class="notice">Provisional border beyond the original drawing. The continuation follows the world coastline and neighbouring territories.</p>':'')+
 (p.review?'<p class="notice">'+esc(p.review)+'</p>':'')+
 (p.info?'<p>'+esc(p.info)+'</p>':'')+((p.review||!p.vault)?button('reviewBack','Review flagged places'):'')+'</div>'+
 '<div class="block"><h3>'+esc(parent.name)+'</h3><p>Edits apply to every linked holding.</p>'+
 Object.entries(fields).filter(([field])=>p.kind!=='Landmark'||['link','notes'].includes(field)).map(([field,label])=>{
  const val=data[field]??parent[field]??'';
  return '<label class="field">'+label+(field==='notes'?'<textarea rows="4" maxlength="32000" data-field="notes">'+esc(val)+'</textarea>':'<input autocomplete="off" data-field="'+field+'" maxlength="2000" value="'+esc(val)+'">')+'</label>'
 }).join('')+
 '<p><a id="reference" rel="noreferrer noopener" target="_blank" hidden>Open reference ↗</a></p><div id="saved" role="status">'+(stored?'Saved locally as you type':'Session only. Export from the guide.')+'</div></div></div>';
 panel.hidden=false;panel.scrollTop=0;document.body.classList.add('selected');
 resize();requestPaint(false);
 $('close').onclick=closePanel;
 if(p.empire)$('realm').onclick=()=>changeEmpire(!imperial);
 if(p.review||!p.vault)$('reviewBack').onclick=()=>openFinder(true);
 $('focus').onclick=()=>focusPlace(k);

 for(const j of members)if(j!==k)$('part'+j).onclick=()=>jump(j);
 panel.querySelectorAll('[data-piece]').forEach(el=>el.onclick=()=>focusPlace(k,pieces[Number(el.dataset.piece)].box));
 function updateLink(s){const u=href(s);$('reference').hidden=!u;if(u)$('reference').href=u;else $('reference').removeAttribute('href')}
 updateLink(data.link);
 panel.querySelectorAll('[data-field]').forEach(el=>el.oninput=()=>{
  const r=records[p.nation]??={};r[el.dataset.field]=el.value;
  if(el.dataset.field==='link')updateLink(el.value);save()
 });
 if(auto)focusPlace(k);
 else if(where){
  const [u,v]=where,a=x+near(u,centre()[0])*z,b=y+v*z;
  if(a<20||a>W-20||b<20||b>H-20)glide(u,v,z,190)
 }
}
function jump(k){select(k,true)}
const finder=$('finder'),term=$('term'),choices=$('choices'),guide=$('info');
const normal=s=>s.toLowerCase().normalize('NFKD').replace(/(\p{Script=Latin})\p{M}+/gu,'$1').normalize('NFC').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const index=parts.map((p,i)=>p&&({i,s:normal(p.name),alt:normal([p.id,p.nation,...Object.values(p.source).flat().map(l=>l.label)].join(' '))})).filter(Boolean);
let cursor=0,reviewing=false,extended=false;
const findScope=$('findScope');
function savedResults(q){
 const rows=[];
 const add=(label,action,arg,kind)=>{
  if(normal(label+' '+kind).includes(q))rows.push(btn(action,label,arg,kind))
 };
 bookmarks.forEach((v,i)=>add(v.name,'visit',i,viewSummary(v)));
 routes.forEach((r,i)=>add(r.title,'openRoute',i,'Saved route'));
 manifests.forEach(m=>add(m.name,'recall8',m.id,'Travel plan'));
 for(const uid of shelf.stars){
  const i=byUid[uid];if(i!==undefined)add(docs[i].name,'article',i,'Saved article')
 }
 $('hits').textContent=rows.length+' saved items';
 choices.innerHTML=rows.join('')||note(q?'No matching saved items.':'Save a view, route, travel plan or article to find it here.')
}
function focusFirstResult(){
 cursor=0;choices.scrollTop=0;choices.querySelector('button')?.classList.add('focus')
}
function results(){
 const q=normal(term.value),scope=findScope.value||'all';
 $('filter').hidden=!['all','places'].includes(scope);
 if(term.value.trim()&&!q){
  $('hits').textContent='No matches';choices.innerHTML=note('Try a name or a map ID.');cursor=0;return
 }
 if(scope==='saved'){savedResults(q);return focusFirstResult()}
 if(scope==='world'||scope==='book'){
  choices.innerHTML=note('No matches. Try another name or ID.');$('hits').textContent='0 matches';
  if(scope==='world')worldSearch(q,true);else{bookResults(q,true);Studio.search(q)}
  return focusFirstResult()
 }
 const match=index.filter(r=>(!extended||parts[r.i].extension)&&(!reviewing||parts[r.i].review||!parts[r.i].vault)&&(!q||r.alt.includes(q)||r.s.includes(q)));
 const region=reviewing||extended?[]:Object.keys(titles).filter(t=>!q||normal(titles[t]).includes(q));
 const rank=r=>r.s===q?0:r.s.startsWith(q)?1:r.s.includes(q)?2:3;
 match.sort((a,b)=>rank(a)-rank(b)||a.s.localeCompare(b.s));
 $('hits').textContent=match.length+' mapped places'+(region.length?'  ·  '+region.length+' destinations':'');
 choices.innerHTML=region.map(t=>'<button data-go="'+t+'">'+icon('world')+titles[t]+'<small>Fly here</small></button>').join('')+
 match.map(({i})=>{
  const p=parts[i];if(p.kind==='Landmark')return '<button data-go="'+i+'">'+icon('ruin')+esc(p.name)+'<small>Landmark · Fly here</small></button>';
  return '<button data-go="'+i+'"><i class="dot" style="--swatch:'+p.fill+'"></i><span>'+esc(p.name)+'</span><small>'+(extended?'Provisional':reviewing?(p.review?'Ownership':'Vault name'):p.empire?icon('crown')+' Erisian Empire'+(p.empire==='inferred'?' ?':''):p.maps.length>1?'Both regions':p.maps[0]==='c'?'Central Erisdar':'Grimmel')+'</small></button>'
 }).join('')+(!match.length&&!region.length?'<p>Try part of the name as it appears on the map.</p>':'');
 if(q&&!reviewing&&!extended){
  if(scope==='all')worldSearch(q);
  localResults(q);
  if(scope==='all')bookResults(q);
  Studio.search(q)
 }
 focusFirstResult()
}
function openFinder(onlyReview=false,drafts=false){if(guide.open||finder.open||!ready)return;clearHover();findScope.value='all';term.value='';reviewing=onlyReview===true;extended=drafts;$('filter').textContent=extended?'Show all':'For review';pressed('filter',reviewing||extended);results();finder.showModal();term.focus()}
findScope.onchange=()=>{
 reviewing=extended=false;pressed('filter',false);$('filter').textContent='For review';results();term.focus()
};
$('lookup').onclick=()=>openFinder();term.oninput=results;
$('filter').onclick=()=>{reviewing=!extended&&!reviewing;extended=false;$('filter').textContent='For review';pressed('filter',reviewing);results();term.focus()};
$('extensions').onclick=()=>{guide.close();openFinder(false,true)};
$('review').onclick=()=>{guide.close();openFinder(true)};
choices.onclick=e=>{
 const go=e.target.closest('button')?.dataset.go;if(!go)return;finder.close();
 if(Object.hasOwn(titles,go))fly(go);else jump(+go)
};
term.onkeydown=e=>{
 if(e.isComposing)return;
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();finder.close();return}
 const rows=choices.querySelectorAll('button');if(!rows.length)return;
 if(e.key==='Enter'){e.preventDefault();rows[cursor].click();return}
 if(!['ArrowDown','ArrowUp'].includes(e.key))return;e.preventDefault();
 rows[cursor].classList.remove('focus');cursor=(cursor+(e.key==='ArrowUp'?-1:1)+rows.length)%rows.length;
 rows[cursor].classList.add('focus');rows[cursor].scrollIntoView({block:'nearest'})
};
for(const el of [finder,guide]){
 el.querySelector('[data-dismiss]').onclick=()=>el.close();
 el.onclick=e=>{if(e.target===el&&e.clientX!==0){const r=el.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)el.close()}}
}
$('guide').onclick=()=>{clearHover();$('message').textContent='';guide.showModal()};
$('export').onclick=()=>{
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify({version:1,records},null,2)],{type:'application/json'}));
 a.href=url;a.download='geor-records.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
};
$('import').onclick=()=>$('pick').click();
$('pick').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 try{
  if(f.size>15000000)throw Error();
  const data=JSON.parse(await f.text());
  if(data.version!==1)throw Error();
  const next=checkedRecords(data.records),n=Object.keys(next).length;
  if(Object.keys(next).some(k=>Object.hasOwn(records,k))&&!confirm('Replace your existing entries for the same records?'))return;
  Object.assign(records,next);save();if(selected)select(selected);
  $('message').textContent=n+' records imported.'+(stored?'':' Export before closing this session.')
 }catch{$('message').textContent='Choose a valid nation records export. For a full backup, use Backup & restore.'}
 finally{e.target.value=''}
};
window.addEventListener('keydown',e=>{
 if(!ready||finder.open||guide.open)return;
 if(e.isComposing||e.target.matches('select'))return;
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openFinder();return}
 if(e.target.matches('input,textarea,[contenteditable]')){if(e.key==='Escape')e.target.blur();return}
 if(page==='studio'&&Studio.key(e))return;
 if(page==='editor'&&!e.altKey&&(e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
  e.preventDefault();
  if(e.shiftKey||e.key.toLowerCase()==='y')actions.sketchNext();else actions.sketchBack();
  return
 }
 if(page==='route'&&!e.altKey&&(e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
  e.preventDefault();
  if(e.shiftKey||e.key.toLowerCase()==='y')actions.redoRoute();else actions.undoRoute();
  return
 }
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key===' '&&!e.target.matches('button,a,summary,[contenteditable]')&&
    (page==='past'||mode==='stars'&&skyPages.includes(page))){
  e.preventDefault();
  if(!e.repeat){if(page==='past')actions.play9();else actions.spin()}
  return
 }
 if(mode==='stars'&&(onGlobe()?/^e$/:/^[0e+=-]$/).test(e.key))return;
 if(/^[1-8]$/.test(e.key)){e.preventDefault();goLevel(+e.key-1);return}
 const act={'e':()=>changeEmpire(!imperial),'/':openFinder,Escape:()=>!panel.hidden?closePanel():view!=='w'&&fly('w'),'+':()=>zoomAt(z*1.45),'=':()=>zoomAt(z*1.45),'-':()=>zoomAt(z/1.45),'0':()=>$('reset').click()}[e.key];
 if(act){e.preventDefault();act();return}
 if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].includes(e.key)){
  halt();clearHover();e.preventDefault();
  if(mode==='stars'){if(turnableSky())rotateGlobe(e.key==='ArrowLeft'?35:e.key==='ArrowRight'?-35:0,e.key==='ArrowUp'?35:e.key==='ArrowDown'?-35:0);return}
  x+=e.key==='ArrowLeft'?64:e.key==='ArrowRight'?-64:0;y+=e.key==='ArrowUp'?64:e.key==='ArrowDown'?-64:0;
  constrain();requestPaint()
 }
});
new ResizeObserver(()=>{if(ready)resize()}).observe(stage);
async function init(){
 prepare(earth);earth.outlines={1:new Path2D(earth.areas[1]),2:new Path2D(earth.areas[2])};
 const args=new URLSearchParams(location.hash.slice(1)),k=Object.hasOwn(keys,args.get('place'))?keys[args.get('place')]:0;
 const t=['w','c','g','both'].includes(args.get('map'))?args.get('map'):'w';
 await Promise.all(['planet','atlas','political'].map(load));
 const seam=imgs.seam=document.createElement('canvas');
 seam.width=1;seam.height=PH;
 seam.getContext('2d').drawImage(imgs.planet,0,0,1,PH,0,0,1,PH);
 await Studio.init();window.addEventListener('pagehide',Studio.flush);
 resize(true);ready=true;$('loading').hidden=true;
 if(k)select(k,true);else fly(t,false);
 if(args.get('empire')==='1')changeEmpire(true);
 if(args.get('map')==='globe'&&!k)openView('globe');
 if(args.get('map')==='horizon'){
  if(k&&earth.shapes[k])openView('horizon','p'+k);
  else if(k){openView('horizon');observer=chart(...parts[k].point);lookAt=observer.slice()}
  else openView('horizon')
 }
 if(!stored)$('storage').textContent='Browser storage is unavailable. Download a full backup before closing.';
 paint()
}
function boot(){setupDesk();init().catch(e=>{$('loading').hidden=false;$('loading').textContent='The atlas could not open. '+e.message});
}
