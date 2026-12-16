// Orthographic atlas, in the same east/north/viewer basis as Daylight.
// Planet radii below are display units. The clock and phases belong to sky.js.
let globeZoom=1,globeNames=true;
const onGlobe=()=>mode==='stars'&&skyPage==='globe';
const turnableSky=()=>skyPage==='daylight'||skyPage==='globe';
const orbitalDisk=()=>[W/2,H/2+19,Math.max(26,Math.min(W*.211,(H-60)*.375))*globeZoom];
const globeSun=()=>projectGlobe(skyCoord(starLon(),starAngle()));
function setGlobePanel(open){
 panel.classList.toggle('globeHidden',!open);
 $('globePanel').textContent=open?'Hide panel':'Show panel';
 $('globePanel').setAttribute('aria-expanded',String(open))
}
actions.globePanel=()=>{setGlobePanel(panel.classList.contains('globeHidden'));resize()};
actions.toggleGlobe=()=>onGlobe()?actions.earthView():openView('globe');
actions.globeNames=()=>{globeNames=!globeNames;pressed('globeNames',globeNames);requestPaint()};
actions.skyYearTo=y=>{stopSky();setSkyDay(Number(y)*480+skyDay)};
views.globe=()=>['Globe of Ge’or',
 '<div id="globePoint" role="status"></div><div id="globeRecord"></div>'+
 bar(btn('landHere','Open on map'),btn('faceHere','Face observer'))+
 note('Drag to turn. Select a point to explore it on the map. Zoom out to identify planets in view.')+
 skyClock('globe')+
 '<button id="globeNames" data-act="globeNames" aria-pressed="'+globeNames+'">Lettering on zoom</button>'+
 '<div id="sunData"></div>'+bar(btn('noon','Local noon'),btn('faceDay','Face Golias'))+
 cap('Northern seasons')+bar(btn('season','Spring',0),btn('season','Summer',120))+bar(btn('season','Autumn',240),btn('season','Winter',360))+
 cap('The Silver Bride')+'<p id="ringLabel"></p>'+bar(btn('skyYearTo','1 BGD',-1),btn('skyYearTo','Year 0',0),btn('skyYearTo','597 AGD',597))+
 note('The ring appears in Year 0. Moon sizes, compressed distances, inclinations and starting phases are illustrative. Adjust periods in Moons. Lighting follows the 26-hour day. The star field is illustrative.')+
 readBtn('The Silver Bride')+readBtn('Maenar')+readBtn('Amelia (Moon)')+readBtn('Keg')+readBtn('Golias'),
 ()=>{startSky('globe');showGlobePoint()}];
function syncGlobeControls(){
 const active=onGlobe();
 if(document.body.classList.contains?.('orbital')!==active){
  document.body.classList.toggle?.('orbital',active);
  if(!active&&panel.classList.contains?.('globeHidden'))setGlobePanel(true);
  $('globeText').textContent=active?'Flat map':'Globe';pressed('globeButton',active);
  for(const b of buttons){
   if(active)b.setAttribute('aria-pressed','false');
   b.title=(active?'Open flat map · ':'')+(1+Number(b.dataset.level))+' · '+levels[b.dataset.level]
  }
  $('reset').title=active?'Fit globe (0)':'Fit map (0)';
  $('reset').setAttribute('aria-label',active?'Fit globe':'Fit map')
 }
 if(active)$('sheet').textContent='Ge’or · '+globeZoom.toFixed(1)+'×';
 else if(mode==='stars'){
  $('sheet').textContent=skyTabs[skyPage];
  for(const b of buttons)if(b.getAttribute?.('aria-pressed')==='true')b.setAttribute('aria-pressed','false')
 }
}
// The globe uses the reference plate even when a sky or surface layer
// was active on the flat map. Give the detailed regional mesh priority.
function globeLocation(point=observer){
 const id=Studio.pick(point,year,'combined',true);if(id!==null)return {place:0,area:0,studio:id};
 const [u,v]=point,i=(u-ox)/ux,j=(v-oy)/uy;
 const inside=u>=ox&&u<bx&&v>=oy&&v<by;
 const place=inside?owner(earth,i,j):0;
 const area=place?0:inside?owner(margin,i,j):owner(outer,u,v);
 return {place,area}
}
const globeDeg=(a,pos,neg)=>Math.abs(a*180/Math.PI).toFixed(1)+'°'+(a<0?neg:pos);
function globeHover(a,b){
 const el=$('tooltip');
 if(tap(a,b)){el.hidden=true;ink.style.cursor='pointer';return}
 const [u,v,r]=orbitalDisk(),hit=globeAt((a-u)/r,(v-b)/r);
 if(!hit){el.hidden=true;ink.style.cursor='default';return}
 ink.style.cursor='grab';
 const {place,area,studio}=globeLocation(hit);
 if(studio!==undefined)el.textContent=Studio.nation(studio)?.name||'Unclaimed';
 else if(place){
  const p=parts[place];
  el.innerHTML=esc(p.name)+(p.empire?'<small class="liege">'+icon('crown')+'Erisian Empire'+(p.empire==='inferred'?' · inferred':p.empire==='draft'?' · draft':'')+'</small>':'<small>Regional map</small>')
 }else if(area){
  el.innerHTML=esc(areaName(area))+'<small>'+esc(areas[area].id.toUpperCase()+' · World map')+'</small>'
 }else{
  el.innerHTML='Open sea<small>'+globeDeg(toLat(hit[1]),'N','S')+' · '+globeDeg(toLon(hit[0]),'E','W')+'</small>'
 }
 el.hidden=false;el.style.left=lim(a+15,6,W-el.offsetWidth-6)+'px';
 el.style.top=lim(b-el.offsetHeight-14,5,H-el.offsetHeight-4)+'px'
}
function showGlobePoint(){
 const el=$('globePoint');if(!el)return;
 if(panel.classList.contains('globeHidden'))actions.globePanel();
 const [u,v]=observer,{place,area,studio}=globeLocation();
 $('globeRecord').innerHTML=studio?btn('sRecord','Inspect nation',studio):place?btn('place','Inspect territory',place,'Regional map'):
  area?btn('area','Inspect area',area,areas[area].id.toUpperCase()):'';
 const title=studio?Studio.nation(studio).name:place?parts[place].name:area?areaName(area):'Observer';
 el.textContent=title+' · '+globeDeg(toLat(v),'N','S')+' '+globeDeg(toLon(u),'E','W')
}
function fitGlobe(){globeZoom=1;requestPaint()}
function zoomGlobe(factor,a,b){
 const [u,v,r]=orbitalDisk(),next=lim(globeZoom*factor,.4,8);
 // Hold the geographic point under the cursor where a north-up view permits.
 const hit=a===W/2&&b===H/2?null:globeAt((a-u)/r,(v-b)/r);
 if(hit){
  const R=r*next/globeZoom,e=(a-u)/R,n=(v-b)/R;
  if(e*e+n*n<1){
   const f=Math.sqrt(1-e*e-n*n);
   const lat=lim(Math.asin(lim(Math.sin(toLat(hit[1]))/Math.hypot(f,n),-1,1))-Math.atan2(n,f),-Math.PI/2,Math.PI/2);
   lookAt=skyCoord(toLon(hit[0])-Math.atan2(e,f*Math.cos(lat)-n*Math.sin(lat)),lat)
  }
 }
 globeZoom=next;requestPaint()
}

// Camera orientation relative to distant stars. One more sidereal turn per year.
const siderealTurn=()=>tauSky*(skyDay-.5+skyDay/480);
function satellites(center=lookAt){
 const phases=moonAngles(),spin=siderealTurn();
 const point=(i,r)=>{
  const angle=phases[i]+[1.42,-.6,.02][i],tilt=[.5,.25,-.18][i];
  const lat=Math.asin(Math.sin(angle)*Math.sin(tilt));
  const lon=Math.atan2(Math.sin(angle)*Math.cos(tilt),Math.cos(angle))-spin;
  return projectGlobe(skyCoord(lon,lat),center).map(q=>q*r)
 };
 const parent=point(0,2.02);
 return [parent,point(1,.43).map((q,k)=>q+parent[k]),point(2,2.75)]
}
const orbitalStars=Array.from({length:6500},(_,i)=>{
 const rnd=k=>wrap(Math.sin(137.47*i+k)*43758.5453,1);
 const y=2*rnd(5)-1,r=Math.sqrt(1-y*y),a=tauSky*rnd(17);
 return [r*Math.sin(a),y,r*Math.cos(a),rnd(98)**6]
});
// Geocentric direction shared by the exterior and local sky views.
function planetSightline(i){
 const season=skyDay/480*tauSky;
 const ascension=t=>Math.atan2(Math.sin(t)*Math.cos(tiltSky),Math.cos(t));
 const au=orbits[i][1],delta=orbitalAngle(i)-orbitalAngle(1);
 const angle=season+Math.atan2(-au*Math.sin(delta),orbits[1][1]-au*Math.cos(delta));
 return skyCoord(starLon()+ascension(angle)-ascension(season),Math.asin(Math.sin(tiltSky)*Math.sin(angle)))
}
function inPlanetShadow([a,b,d],sun){
 const dot=a*sun[0]+b*sun[1]+d*sun[2];
 return dot<0&&a*a+b*b+d*d-dot*dot<1
}
function distantSky(c,u,v,r){
 const bg=c.createRadialGradient(u,v,0,u,v,Math.hypot(W,H)*.56);
 bg.addColorStop(0,'#122838');bg.addColorStop(.58,'#081220');bg.addColorStop(1,'#030710');
 c.fillStyle=bg;c.fillRect(0,0,W,H);
 if(r>Math.hypot(W,H)*.55)return;
 const lon=toLon(lookAt[0])+siderealTurn(),lat=toLat(lookAt[1]);
 const s=Math.sin(lon),k=Math.cos(lon),sn=Math.sin(lat),cs=Math.cos(lat),f=H*.83;
 for(const [a,b,d,t] of orbitalStars){
  const flat=d*k+a*s,depth=-flat*cs-b*sn;if(depth<.12)continue;
  const px=u+f*(a*k-d*s)/depth,py=v-f*(b*cs-flat*sn)/depth;
  if(px<0||px>W||py<0||py>H)continue;
  c.globalAlpha=.24+.74*t;c.fillStyle=t>.88?'#fff4d4':'#c9ddff';
  const size=.65+t*.98;c.fillRect(px,py,size,size);
  if(t>.965){c.globalAlpha=.14;c.fillRect(px-1,py-1,4,4)}
 }
 c.globalAlpha=1;
 // Project distant planets along sight lines relative to Ge’or. They
 // remain points of light. The system tab carries their orbital detail.
 for(let i=0;i<orbits.length;i++){
  if(i===1)continue;
  const name=orbits[i][0],at=planetSightline(i);
  const [east,north,depth]=projectGlobe(at);
  if(depth>=-.1)continue;
  const px=u-f*east/depth,py=v+f*north/depth;
  if(px<5||py<6||px>W-5||py>H-6||Math.hypot(px-u,py-v)<r+3)continue;
  c.fillStyle=worldTints[i];c.beginPath();c.arc(px,py,i<5?1.65:1,0,tauSky);c.fill();
  if(globeZoom<.8)skyLabel(c,px,py,2,name,'inspectPlanet',i)
 }
 const [a,b,d]=globeSun();
 if(d<-.14){
  const px=u-f*a/d,py=v+f*b/d,size=Math.max(2,f*.0041);
  const glow=c.createRadialGradient(px,py,0,px,py,size*23);
  glow.addColorStop(0,'#fff');glow.addColorStop(.046,'#fff4ce');glow.addColorStop(.12,'#ffdc8773');glow.addColorStop(1,'#ffb85100');
  c.fillStyle=glow;c.fillRect(px-size*23,py-size*23,size*46,size*46);
  if(px>0&&px<W&&py>0&&py<H&&Math.hypot(px-u,py-v)>r+size)skyLabel(c,px,py,size,'Golias','article',docId('Golias'))
 }
}

// Rasterize only the visible portion. Bound work during interaction and
// restore full detail on release, also for high-DPI and deeply zoomed views.
let orbitalTexture,orbitalBuffer;
function shadeWorld(c,u,v,r,sun){
 if(!orbitalTexture){
  const plate=document.createElement('canvas');plate.width=4096;plate.height=2048;
  const ctx=plate.getContext('2d');ctx.drawImage(imgs.planet,0,0,4096,2048);
  Studio.draw(ctx,year,'combined',0,0,4096/PW,4096,2048,true);
  orbitalTexture=ctx.getImageData(0,0,4096,2048).data
 }
 const w=Math.min(W,2*r),h=Math.min(H+38,2*r);
 const scale=Math.min(Math.max(1.5,D),Math.sqrt((drag||animateSky?115000:1250000)/(w*h)));
 const cols=Math.ceil(w*scale),rows=Math.ceil(h*scale);
 if(!orbitalBuffer||orbitalBuffer.width!==cols||orbitalBuffer.height!==rows){
  const canvas=document.createElement('canvas');canvas.width=cols;canvas.height=rows;
  const ctx=canvas.getContext('2d');
  orbitalBuffer={ctx,image:ctx.createImageData(cols,rows),width:cols,height:rows}
 }
 const tex=orbitalTexture,out=orbitalBuffer.image.data,lat=toLat(lookAt[1]);
 const sn=Math.sin(lat),cs=Math.cos(lat),origin=lookAt[0]/PW;
 const [a,b,d]=sun,dec=b*cs+d*sn,shadow=ringPresent()&&Math.abs(dec)>.002;
 const key=lookAt.join()+','+[w,h,r,...sun,shadow];
 if(orbitalBuffer.key!==key){
  orbitalBuffer.key=key;
  for(let j=0;j<rows;j++){
   const n=(.5-(j+.5)/rows)*h/r;
   for(let i=0;i<cols;i++){
    const e=((i+.5)/cols-.5)*w/r,p=4*(j*cols+i),rr=e*e+n*n;
    if(rr>=1){out[p+3]=0;continue}
    const z0=Math.sqrt(1-rr),north=n*cs+z0*sn;
    const tx=Math.floor(4096*(origin+Math.atan2(e,z0*cs-n*sn)/tauSky))&4095;
    const ty=lim(Math.floor(2048*(.5-Math.asin(lim(north,-1,1))/Math.PI)),0,2047);
    const k=4*(ty*4096+tx),light=e*a+n*b+z0*d;
    let lit=Math.sqrt(lim((light+.055)/1.055,0,1));
    if(shadow&&north*dec<0&&light>0){
     // Intersect the sun ray with the equatorial plane.
     const t=-north/dec,q=1+2*t*light+t*t;
     if(q>1.26**2&&q<1.61**2)lit*=q>1.51**2&&q<1.54**2?.93:.68
    }
    const haze=(1-z0)**3*(.33+.67*lit),shade=(.19+.87*lit)*(.81+.19*z0);
    const ocean=tex[k+2]>tex[k]+14&&tex[k+1]>tex[k]+8;
    const glint=2*light*z0-d;
    const shine=ocean&&glint>.76?34*glint**24:0;
    out[p]=tex[k]*shade*(ocean?.42:1)+shine+47*haze;
    out[p+1]=tex[k+1]*shade*(ocean?.72:1)+shine+119*haze+3;
    out[p+2]=tex[k+2]*shade*(ocean?1.02:1)+shine+189*haze+10;
    out[p+3]=lim((1-rr)*r*scale*.5,0,1)*255
   }
  }
  orbitalBuffer.ctx.putImageData(orbitalBuffer.image,0,0)
 }
 const halo=c.createRadialGradient(u,v,r*.98,u,v,r*1.115);
 halo.addColorStop(0,'#9adfffad');halo.addColorStop(.2,'#469de663');halo.addColorStop(1,'#19438400');
 c.fillStyle=halo;c.fillRect(u-1.12*r,v-1.12*r,2.24*r,2.24*r);
 c.drawImage(orbitalBuffer.ctx.canvas,u-w/2,v-h/2,w,h)
}

// Split the ring at its nodes. The rear half is occluded by the globe.
// The shadow on the ring is the intersection with Ge’or’s night cylinder.
function silverBride(c,u,v,r,sun,front){
 if(!ringPresent())return;
 const lat=toLat(lookAt[1]),sn=Math.sin(lat),cs=Math.cos(lat);
 const [a,b,d]=sun,depth=d*cs-b*sn;
 const start=front?-Math.PI/2:Math.PI/2;
 const point=(t,rho)=>[u+r*rho*Math.sin(t),v+r*rho*sn*Math.cos(t)];
 c.save();c.lineCap='butt';
 for(const [inner,outerRadius,alpha] of [[1.26,1.32,.19],[1.32,1.42,.41],[1.42,1.49,.6],[1.49,1.51,.84],[1.54,1.59,.49],[1.6,1.61,.81]]){
  const mid=(inner+outerRadius)/2;
  let first=start,last;
  for(let i=0;i<=160;i++){
   const t=start+i*Math.PI/160,dot=mid*(a*Math.sin(t)+depth*Math.cos(t));
   const dark=dot<0&&mid*mid-dot*dot<1;
   if(i===0)last=dark;
   if(last===dark&&i<160)continue;
   c.beginPath();
   const arc=(lo,hi,rho)=>{
    const count=Math.ceil(Math.abs(hi-lo)*90);
    for(let j=0;j<=count;j++)c.lineTo(...point(lo+(hi-lo)*j/count,rho))
   };
   arc(first,t,inner);arc(t,first,outerRadius);c.closePath();
   c.fillStyle=last?'#485568':'#d9e6ef';c.globalAlpha=alpha;c.fill();
   first=t;last=dark
  }
 }
 // Narrow dust lanes at fixed radii keep the ring stable while dragging.
 for(let j=0;j<48;j++){
  const rho=1.26+j*.0072;
  if(rho>1.51&&rho<1.54)continue;
  c.lineWidth=.35+wrap(j*3.17,1);c.globalAlpha=.07+wrap(j*5.73,1)*.15;
  c.strokeStyle=j%3?'#081425':'#fff4d4';c.beginPath();
  for(let i=0;i<=160;i++)c.lineTo(...point(start+i*Math.PI/160,rho));c.stroke()
 }
 c.globalAlpha=.48;c.lineWidth=.85;c.strokeStyle='#ecf6ff';
 c.beginPath();for(let i=0;i<=240;i++)c.lineTo(...point(start+i*Math.PI/240,1.49));c.stroke();
 c.restore()
}
const satelliteNames=['Maenar','Amelia (Moon)','Keg'];
function drawSatellite(c,i,x0,y0,r,sun,eclipsed){
 const color=[[192,193,190],[143,188,159],[199,99,66]][i];
 const size=Math.max(6,Math.ceil(2*r*D)),tile=document.createElement('canvas');
 tile.width=tile.height=size;
 const ctx=tile.getContext('2d'),im=ctx.createImageData(size,size);
 for(let j=0;j<size;j++)for(let k=0;k<size;k++){
  const e=(k+.5)*2/size-1,n=1-(j+.5)*2/size,f=1-e*e-n*n;if(f<0)continue;
  const light=e*sun[0]+n*sun[1]+Math.sqrt(f)*sun[2];
  const grain=wrap(Math.sin(13*k+41.7*j)*43842,1);
  const rock=.81+.12*Math.sin(e*11+Math.sin(n*19))*Math.cos(n*8)+.22*grain;
  const shade=rock*(.15+(eclipsed?0:1.08)*Math.sqrt(Math.max(0,light)));
  const p=4*(j*size+k);
  for(let channel=0;channel<3;channel++)im.data[p+channel]=shade*color[channel]+channel*5;
  im.data[p+3]=255
 }
 ctx.putImageData(im,0,0);c.drawImage(tile,x0-r,y0-r,2*r,2*r)
}
// Reuse the flat map's vetted placements and personal names. Source
// lettering remains available in the World register for comparison.
function globeLettering(c,u,v,r){
 if(!globeNames||!Studio.original()||globeZoom<1.18)return;
 const occupied=[];
 c.save();c.textAlign='center';c.lineJoin='round';c.lineWidth=3;
 c.fillStyle='#fff4d4';c.strokeStyle='#081525c9';
 function draw(title,point,size){
  const [a,b,f]=projectGlobe(point);if(f<.42)return;
  const px=u+r*a,py=v-r*b;
  if(py<52||py>H-12||px<0||px>W)return;
  const height=size*r*tauSky/PW;
  if(height<3)return;
  c.font=lim(height,14,22)+'px Aladin,Georgia,serif';
  const rad=c.measureText(title).width/2+8;
  if(px<rad||px>W-rad||Math.hypot(Math.abs(a)+rad/r,b)>.98)return;
  if(occupied.some(([cx,cy,h])=>Math.abs(cx-px)<rad+h&&Math.abs(cy-py)<26))return;
  occupied.push([px,py,rad]);c.strokeText(title,px,py);c.fillText(title,px,py)
 }
 for(const t of worldTitles){
  const n=areaById.get(t.id);
  if(n!==undefined)draw(card(n)?.name||t.name,[t.x,t.y],t.size)
 }
 for(const t of atlas.relabels||[])draw(t.lines.join(' '),chart(t.x,t.y),t.size*ux)
 c.restore()
}
function drawOrbitalView(c){
 const [u,v,r]=orbitalDisk(),sun=globeSun();
 c.save();distantSky(c,u,v,r);
 const moons=satellites().map(([a,b,d],i)=>({a,b,d,i})).sort((p,q)=>p.d-q.d);
 function layer(front){
  for(const {a,b,d,i} of moons){
   if((d>=0)!==front)continue;
   const x0=u+a*r,y0=v-b*r,size=r*[.122,.053,.078][i];
   if(x0< -size||x0>W+size||y0< -size||y0>H+size)continue;
   drawSatellite(c,i,x0,y0,size,sun,inPlanetShadow([a,b,d],sun));
   if(x0<0||x0>W||y0<0||y0>H||!front&&Math.hypot(a,b)<1+size/r)continue;
   skyLabel(c,x0,y0,size,satelliteNames[i],'article',docId(satelliteNames[i]))
  }
 }
 layer(false);silverBride(c,u,v,r,sun,false);
 shadeWorld(c,u,v,r,sun);silverBride(c,u,v,r,sun,true);
 globeLettering(c,u,v,r);Studio.globeArt(c,u,v,r);
 const [a,b,d]=projectGlobe(observer);
 if(d>0){
  c.beginPath();c.arc(u+r*a,v-r*b,4.5,0,tauSky);
  c.lineWidth=2;c.fillStyle='#a1fff1';c.strokeStyle='#092837';c.fill();c.stroke()
 }
 layer(true);c.restore()
}
