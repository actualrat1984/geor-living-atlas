const assets=new Map();
function asset(id){
 const a=items.get(id);if(!a?.src)return;
 if(!assets.has(a)){
  const im=new Image();assets.set(a,im);
  im.onload=()=>{orbitalTexture=orbitalBuffer=null;requestPaint()};im.src=a.src
 }
 const im=assets.get(a);return im.naturalWidth?im:null
}
const pathCache=new WeakMap();
function path2d(poly){
 let p=pathCache.get(poly);if(p)return p;
 p=new Path2D();
 for(const group of poly)for(const r of group){
  p.moveTo(...r[0]);for(let i=1;i<r.length;i++)p.lineTo(...r[i]);p.closePath()
 }
 pathCache.set(poly,p);return p
}
let grainPat=null;
function ensureGrain11(c){
 if(grainPat!==null||typeof document==='undefined')return grainPat;
 try{
  const tile=document.createElement('canvas');tile.width=tile.height=128;
  const g=tile.getContext('2d'),im=g.createImageData(128,128),d=im.data;
  for(let j=0;j<128;j++)for(let i=0;i<128;i++){
   let a=(Math.imul(i,73856093)^Math.imul(j,19349663))>>>0;
   a=Math.imul(a^(a>>>16),0x7feb352d)>>>0;a=Math.imul(a^(a>>>15),0x846ca68b)>>>0;
   const v=116+(((a^(a>>>16))>>>0)&31),p=(j*128+i)*4;
   d[p]=v;d[p+1]=v;d[p+2]=v-3;d[p+3]=40
  }
  g.putImageData(im,0,0);grainPat=c.createPattern(tile,'repeat')||false
 }catch{grainPat=false}
 return grainPat
}
function trace(c,poly){
 c.beginPath();
 for(const group of poly)for(const r of group){
  c.moveTo(...r[0]);for(let i=1;i<r.length;i++)c.lineTo(...r[i]);c.closePath()
 }
}
function lettering(c,a){
 const lines=a.name.split('\n'),angle=a.curve*Math.PI/180;
 c.font='100px Aladin, serif';c.textBaseline='middle';c.textAlign='center';
 c.lineJoin='round';c.strokeStyle='#f5e9c4';c.lineWidth=6;
 lines.forEach((line,i)=>{
  const chars=Array.from(line),widths=chars.map(s=>c.measureText(s).width+a.spacing);
  const width=widths.reduce((x,y)=>x+y,0)||1,rad=angle?width/angle:0;
  let u=-width/2;
  chars.forEach((s,j)=>{
   const d=u+widths[j]/2,t=angle*d/width;
   c.save();c.translate(angle?rad*Math.sin(t):d,(i-(lines.length-1)/2)*100+(angle?rad*(1-Math.cos(t)):0));
   c.rotate(t);c.strokeText(s,0,0);c.fillText(s,0,0);c.restore();u+=widths[j]
  })
 })
}
const symbols={
 Mountain:'M-55 40L-12 -48 7 -14 22 -30 59 40Z M-26 -18L-12 -48 3 -20 -10 -26 -17 -14Z',
 Forest:'M-5 49V30H-44L-22 1H-36L-14 -24H-24L0 -58 24 -24H14L36 1H22L44 30H6V49Z',
 Fort:'M-42 42V-46H-24V-25H-9V-46H9V-25H24V-46H42V42H11V12Q0 -5 -11 12V42Z',
 Town:'M-37 40V-6H-50L0 -49 50 -6H37V40H9V9H-9V40Z',
 City:'M0 55Q-68 -17 -28 -45Q0 -66 28 -45Q68 -17 0 55Z M-13 -21A13 13 0 1 0 13 -21A13 13 0 1 0 -13 -21',
 Capital:'M0 -55L13 -16 54 -16 21 8 33 49 0 24 -33 49 -21 8 -54 -16 -13 -16Z'
};
function art(c,a,Z){
 c.save();c.translate(...a.pin);c.rotate(a.rotation*Math.PI/180);c.scale(a.size/100,a.size/100);
 c.fillStyle=a.fill;c.globalAlpha*=a.alpha;
 if(a.type==='label')lettering(c,a);
 else if(a.asset){
  const img=asset(a.asset);if(img){const h=100*img.height/img.width;c.drawImage(img,-50,-h/2,100,h)}
 }else{
  const p=new Path2D(symbols[a.name]||symbols.City);c.lineJoin='round';c.strokeStyle='#f5ebcc';c.lineWidth=9;c.stroke(p);c.fill(p,'evenodd')
 }
 c.restore()
}
function road(c,a){
 const points=unroll(a.points);
 c.beginPath();c.moveTo(...points[0]);
 for(let i=1;i<points.length;i++){
  const p=points[i-1],q=points[i],b=points[i-2]||p,d=points[i+1]||q;
  c.bezierCurveTo(p[0]+(q[0]-b[0])/6,p[1]+(q[1]-b[1])/6,q[0]-(d[0]-p[0])/6,q[1]-(d[1]-p[1])/6,...q)
 }
 c.lineCap='round';c.lineWidth=a.size*1.55;c.strokeStyle='#f2deb3';c.stroke();
 if(a.name==='Road')c.setLineDash([a.size*3,a.size*2]);
 c.strokeStyle=a.fill;c.lineWidth=a.size;c.stroke();c.setLineDash([])
}
function draw(c,t,plane,X=x,Y=y,Z=z,w=W,h=H,texture=false){
 if(!items.size&&opts.showOriginal)return;
 const rows=activeRows(t,plane),stack=layers();
 let masks;
 try{masks=painted(t,plane)}catch{status('Showing individual strokes. Review the last border edit.')}
 const list=opts.showOriginal?[...items.values()].filter(a=>a.type==='nation'):nations();
 for(let i=Math.floor(-X/(Z*PW));i<=Math.floor((w-X)/(Z*PW));i++){
  const L=X+i*Z*PW,box=[-L/Z,-Y/Z,(w-L)/Z,(h-Y)/Z];
  c.save();c.translate(L,Y);c.scale(Z,Z);
  if(!opts.showOriginal){c.fillStyle='#7fa3ac';c.fillRect(0,0,PW,PH)}
  function fill(poly,col,kind){
   if(!poly.length||!overlaps(bounds(poly),box))return;
   const p=path2d(poly);
   c.fillStyle=col;c.fill(p,'evenodd');c.lineJoin='round';
   if(kind==='claim'&&!texture){
    const pat=ensureGrain11(c);
    if(pat){c.save();c.globalAlpha*=.24;c.fillStyle=pat;c.fill(p,'evenodd');c.restore()}
   }
   if(kind==='coast'){c.lineWidth=4/Z;c.strokeStyle='#ecdfb794';c.stroke(p)}
   if(kind!=='biome'){c.lineWidth=(kind==='claim'?1.1:.95)/Z;c.strokeStyle='#392f24d9';c.stroke(p)}
  }
  for(const n of list)if(enabled(n,t,plane))fill(baseShape(n.id),n.fill);
  for(const l of stack){
   if(!l.visible)continue;
   if(l.id==='layer-3')for(const a of items.values())if(a.type==='nation'&&a.capitalPin&&enabled(a,t,plane)){
    c.globalAlpha=l.opacity;
    art(c,{name:'Capital',pin:a.capitalPin,rotation:0,fill:'#693c2e',size:18/Z,alpha:1},Z)
   }
   for(const a of rows){
    if(a.layer!==l.id)continue;
    c.globalAlpha=l.opacity;
    if(a.poly){
     if(a.type==='land')c.globalAlpha*=a.alpha??1;
     const shape=a.type==='claim'&&masks?masks.get(a.id):a.poly;
     if(shape)fill(shape,nation(a.owner)?.fill||a.fill,a.type==='claim'?'claim':a.coast?'coast':'biome')
    }else if(a.points)road(c,a);
    else if(!texture&&Z/fit>=a.min&&Z/fit<=a.max)art(c,a,Z)
   }
  }
  c.restore()
 }
}
const nodes=['Vertex','Insert','Delete','Smooth','Roughen'],brushes=['Paint','Erase','Annex','Raise','Lower','Biome','Elevation'];
function preview(){
 const c=over;c.save();c.lineJoin='round';
 if(current&&nodes.includes(toolName))guarded(()=>{
  const m=mesh(current);
  c.strokeStyle='#fff0a3';c.lineWidth=2;
  for(const g of m)for(const r of g){
   c.beginPath();for(const p of r)c.lineTo(...screen(p));c.stroke();
   c.fillStyle='#261e19';
   for(const p of r){
    const [u,v]=screen(p);if(u<0||u>W||v<0||v>H)continue;
    c.beginPath();c.arc(u,v,3.5,0,Math.PI*2);c.fill();c.stroke()
   }
  }
 });
 c.strokeStyle='#ffeca8';c.lineWidth=2;c.fillStyle=nation(current)?.fill||opts.color;
 if(sketch.length){
  c.beginPath();for(const p of sketch)c.lineTo(...screen(p));
  if(cursor&&!pointer)c.lineTo(...screen(cursor));
  if(brushes.includes(toolName)){c.lineCap='round';c.strokeStyle=c.fillStyle;c.lineWidth=opts.radius*2;c.globalAlpha=.62;c.stroke()}
  else{c.globalAlpha=.35;c.fill();c.globalAlpha=1;c.stroke();for(const p of sketch){c.beginPath();c.arc(...screen(p),3,0,7);c.fillStyle='#fff4be';c.fill()}}
 }
 if(cursor&&toolName!=='Pan'){
  c.globalAlpha=1;c.strokeStyle='#fff5dc';c.lineWidth=1.5;c.beginPath();c.arc(...screen(cursor),brushes.includes(toolName)?opts.radius:6,0,7);c.stroke();
  if(pointer?.node){c.beginPath();c.moveTo(...screen(pointer.node.q));c.lineTo(...screen(cursor));c.stroke()}
  if(pointer?.move)artPreview(c,pointer.move,cursor);
  else if(tab==='Artwork'&&$('sInk')&&['Label','Stamp'].includes(toolName)){
   const a=artValues();
   if(a.size>0&&a.size<3000&&a.name.length<=180)artPreview(c,toolName==='Label'?{...a,type:'label'}:{...a,name:opts.stamp,type:'stamp',asset:opts.asset},cursor)
  }
 }
 c.restore()
}
function artPreview(c,a,p){c.save();c.translate(...screen(p));c.scale(z,z);art(c,{...a,pin:[0,0]},z);c.restore()}
// Reproject names and symbols at screen resolution as the globe turns.
function globeArt(c,u,v,r){
 if(!items.size)return;
 const scale=tauSky*r/PW,rows=activeRows(year,'combined');
 c.save();c.beginPath();c.arc(u,v,r,0,tauSky);c.clip();
 for(const layer of layers()){
  if(!layer.visible)continue;
  for(const a of rows){
   if(a.layer!==layer.id||!['label','stamp'].includes(a.type)||a.type==='label'&&!globeNames)continue;
   if(scale/fit<a.min||scale/fit>a.max)continue;
   const [dx,dy,front]=projectGlobe(a.pin);if(front<.12)continue;
   c.globalAlpha=layer.opacity;art(c,{...a,pin:[u+r*dx,v-r*dy],size:a.size*scale},1)
  }
 }
 c.restore()
}
