// Generate mold: hand a nation's region to the Ge'or Mold Editor (Geor-Mold-Editor.html, a private fork of
// Azgaar's Fantasy Map Generator kept in the same folder as this atlas). Only land and water leave the atlas:
// the editor adds relief, rivers and biomes and leaves the politics blank. Nothing here edits the atlas.
const MOLD_EDITOR='Geor-Mold-Editor.html',MOLD_SIDE=1200,MOLD_KM=6.172; // km per planet unit, as in survey.js
let moldWindow=null,moldPending=null,moldTimer=0;
function moldNote(text){
 let el=document.getElementById('moldStatus');
 if(!el){el=document.createElement('div');el.id='moldStatus';el.setAttribute('role','status');
  el.style.cssText='position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:50;max-width:min(560px,90vw);padding:10px 16px;border-radius:8px;background:rgba(20,26,30,.92);color:#f4ead2;font:14px/1.4 system-ui,sans-serif;box-shadow:0 4px 18px rgba(0,0,0,.35)';
  document.body.append(el)}
 el.textContent=text;el.hidden=false;clearTimeout(moldTimer);moldTimer=setTimeout(()=>{el.hidden=true},6000)
}
function moldPrepare(){prepare(earth);prepare(outer);prepare(margin)}
// Land at a planet position: the regional sheet inside its frame (with the world areas of its margin), the planet elsewhere.
function moldLand(u,v){
 u=((u%PW)+PW)%PW;
 if(v<0||v>=PH)return false;
 const i=(u-ox)/ux,j=(v-oy)/uy;
 if(i>=0&&j>=0&&i<earth.w&&j<earth.h)return owner(earth,i,j)>0||owner(margin,i,j)>0;
 return owner(outer,u,v)>0
}
// A nation's box in planet units, widened so the mold shows its coasts and neighbours.
function moldFrame([l,t,r,b]){
 const pad=Math.max((r-l)*.45,(b-t)*.45,18);
 l-=pad;r+=pad;t=Math.max(0,t-pad);b=Math.min(PH,b+pad);
 return [l,t,r,b]
}
function moldOf(name,box){
 moldPrepare();
 const [l,t,r,b]=moldFrame(box),scale=MOLD_SIDE/Math.max(r-l,b-t);
 const width=Math.max(2,Math.round((r-l)*scale)),height=Math.max(2,Math.round((b-t)*scale));
 const land=new Uint8Array(width*height);
 for(let py=0;py<height;py++)for(let px=0;px<width;px++)
  land[py*width+px]=moldLand(l+(px+.5)/scale,t+(py+.5)/scale)?1:0;
 // the planet sheet is equirectangular, pole to pole over PH units: the editor's climate follows the real latitude
 return {id:Date.now()+Math.random(),name,source:'atlas',width,height,land,kmPerPixel:MOLD_KM/scale,latitude:{north:90-t/PH*180,span:(b-t)/PH*180}}
}
function regionalBox(k){const s=earth.shapes[k].box;return [ox+s[0]*ux,oy+s[1]*uy,ox+s[2]*ux,oy+s[3]*uy]}
function selectedMold(){
 if(page==='area'&&areaOpen)return moldOf(areaName(areaOpen),areas[areaOpen].box);
 if(selected&&earth.shapes[selected])return moldOf(parts[selected].name,regionalBox(selected));
 return null
}
// Open the editor (or reuse it) and send the mold once it says it is ready.
function generateMold(mold){
 if(!mold)return;
 if(!mold.land.includes(1)){moldNote('This region has no land to mold');return}
 moldPending=mold;
 const reuse=moldWindow&&!moldWindow.closed;
 const w=window.open(MOLD_EDITOR+'#atlas','geor-mold-editor');
 if(!w){moldPending=null;downloadMold(mold);return}
 moldWindow=w;
 if(reuse){w.postMessage({type:'geor-mold',mold},'*');moldPending=null} // an open editor takes it now; a new one asks first
 moldNote('Opening '+mold.name+' in the Mold Editor…')
}
// Without the editor beside the atlas (or with pop-ups blocked), save the mold as an image for Import mold.
function downloadMold(mold){
 const c=document.createElement('canvas');c.width=mold.width;c.height=mold.height;
 const g=c.getContext('2d'),img=g.createImageData(mold.width,mold.height);
 for(let i=0;i<mold.land.length;i++)img.data.set(mold.land[i]?[233,214,172,255]:[38,72,84,255],i*4);
 g.putImageData(img,0,0);
 const a=document.createElement('a');a.download=mold.name.replace(/[\\/:*?"<>|]+/g,' ').trim()+' mold.png';
 a.href=c.toDataURL('image/png');a.click();
 moldNote('Saved '+a.download+'. Open it with Import mold in the Mold Editor.')
}
window.addEventListener('message',e=>{
 const type=e.data?.type;
 if(!moldWindow||e.source!==moldWindow)return;
 if(type==='geor-mold-ready'&&moldPending){moldWindow.postMessage({type:'geor-mold',mold:moldPending},'*');moldPending=null}
 else if(type==='geor-mold-request'){const m=selectedMold();if(m)moldWindow.postMessage({type:'geor-mold',mold:m},'*');else moldNote('Select a nation in the atlas first')}
});
actions.mold=v=>generateMold(v[0]==='w'?moldOf(areaName(+v.slice(1)),areas[+v.slice(1)].box):moldOf(parts[+v].name,regionalBox(+v)));
