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
// Land the rasters leave unowned is still land in the artwork: olive, ochre and brown, where sea and its coastal glow
// are blue, grey or white. The planet plate covers the frame and the finer regional plate its own part of it.
function moldArt(frame,width,height){
 const [l,t,r,b]=frame,c=document.createElement('canvas');c.width=width;c.height=height;
 const g=c.getContext('2d',{willReadFrequently:true});
 g.drawImage(imgs.planet,l,t,r-l,b-t,0,0,width,height);
 const A=imgs.atlas,k=A.width/earth.w,il=Math.max(l,ox),it=Math.max(t,oy),ir=Math.min(r,ox+earth.w*ux),ib=Math.min(b,oy+earth.h*uy);
 if(ir>il&&ib>it)g.drawImage(A,(il-ox)/ux*k,(it-oy)/uy*k,(ir-il)/ux*k,(ib-it)/uy*k,(il-l)/(r-l)*width,(it-t)/(b-t)*height,(ir-il)/(r-l)*width,(ib-it)/(b-t)*height);
 const d=g.getImageData(0,0,width,height).data,land=new Uint8Array(width*height);
 for(let i=0;i<land.length;i++)land[i]=d[i*4]-d[i*4+2]>12?1:0;
 return land
}
// Rivers are painted in water colours: water narrower than 2r pixels becomes land (a morphological opening of water).
function closeRivers(land,width,height,r){
 const water=land.map(v=>v?0:1),pass=(src,keep)=>{ // keep=0: erode water, keep=1: dilate it
  const tmp=new Uint8Array(src.length),out=new Uint8Array(src.length);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   let v=keep?0:1;for(let d=-r;d<=r&&(keep?!v:v);d++){const q=x+d;const w=q<0||q>=width?1-keep:src[y*width+q];v=keep?v|w:v&w}
   tmp[y*width+x]=v}
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   let v=keep?0:1;for(let d=-r;d<=r&&(keep?!v:v);d++){const q=y+d;const w=q<0||q>=height?1-keep:tmp[q*width+x];v=keep?v|w:v&w}
   out[y*width+x]=v}
  return out
 };
 const opened=pass(pass(water,0),1);
 for(let i=0;i<land.length;i++)if(!land[i]&&!opened[i])land[i]=1;
 return land
}
// A nation's box in planet units, widened so the mold shows its coasts and neighbours. Frames stay on the sheet.
function moldFrame([l,t,r,b],pad=Math.max((r-l)*.45,(b-t)*.45,18)){
 return [Math.max(0,l-pad),Math.max(0,t-pad),Math.min(PW,r+pad),Math.min(PH,b+pad)]
}
function moldOf(name,frame,side=MOLD_SIDE,density){
 moldPrepare();
 const [l,t,r,b]=frame,scale=side/Math.max(r-l,b-t);
 const width=Math.max(2,Math.round((r-l)*scale)),height=Math.max(2,Math.round((b-t)*scale));
 const land=new Uint8Array(width*height),owners=new Uint16Array(width*height),index=new Map(),nations=[];
 const box=Studio.editedBounds(),art=closeRivers(moldArt(frame,width,height),width,height,Math.max(1,Math.min(6,Math.round(1.5*scale))));
 for(let py=0;py<height;py++)for(let px=0;px<width;px++){
  const u=l+(px+.5)/scale,v=t+(py+.5)/scale,cell=py*width+px;
  const id=moldOwner(u,v,!!box&&u>=box[0]&&u<=box[2]&&v>=box[1]&&v<=box[3]);
  if(art[cell])land[cell]=1;
  if(!id)continue;
  land[cell]=1;
  if(id==='unowned')continue;
  if(!index.has(id)){
   const n=Studio.nation(id);
   index.set(id,nations.length+1);
   nations.push({key:id,name:n?.name||id,fill:/^#[0-9a-f]{6}$/i.test(n?.fill)?n.fill:'#9a9a7a'})
  }
  owners[cell]=index.get(id)
 }
 const id=name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)+'-'+Date.now().toString(36);
 // the planet sheet is equirectangular, pole to pole over PH units: the editor's climate follows the real latitude
 return {id:Date.now()+Math.random(),name,source:'atlas',width,height,land,owners,nations,kmPerPixel:MOLD_KM/scale,
  latitude:{north:90-t/PH*180,span:(b-t)/PH*180},world:{id,frame:[l,t,r,b],year,plane:moldPlane()},...(density?{density}:{})}
}
function regionalBox(k){const s=earth.shapes[k].box;return [ox+s[0]*ux,oy+s[1]*uy,ox+s[2]*ux,oy+s[3]*uy]}
const areaMold=n=>moldOf(areaName(n),moldFrame(areas[n].box));
const regionMold=k=>moldOf(parts[k].name,moldFrame(regionalBox(k)));
// The whole planet: sampled at twice the usual size, and a denser editor grid (60,000 cells) to keep small nations
const worldMold=()=>moldOf('Ge’or',[0,0,PW,PH],2*MOLD_SIDE,9);
function selectedMold(){
 if(page==='area'&&areaOpen)return areaMold(areaOpen);
 if(selected&&earth.shapes[selected])return regionMold(selected);
 return null
}
// Open the editor tab first, while the click still counts as one (browsers block tabs opened later), then build
// the mold and send it: at once to an editor that is ready, or when a new one says it is.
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
  if(reuse||moldReady)w.postMessage({type:'geor-mold',mold},'*');else moldPending=mold;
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
 if(type==='geor-mold-ready'){moldReady=true;if(moldPending){moldWindow.postMessage({type:'geor-mold',mold:moldPending},'*');moldPending=null}}
 else if(type==='geor-mold-request'){const m=selectedMold();if(m)moldWindow.postMessage({type:'geor-mold',mold:m},'*');else moldNote('Select a nation in the atlas first')}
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
