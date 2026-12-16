// Mean solar clock. The epoch, projection and longitude origin are modeling choices.
const tauSky=2*Math.PI,tiltSky=19.8*Math.PI/180;
let skyPage='cosmos',animateSky=false,skyTime=0,skyRate=1,skyDay=.5,observer=[4000,2000],lookAt=[4000,2000],periods=[36,8,112],chosenWorld=1;
const skyRates=[-40,-1,.05,.25,1,10,40,480];
const skyTabs={cosmos:'Moons',system:'System',daylight:'Daylight',globe:'Globe',horizon:'Horizon'};
const skyPages=Object.keys(skyTabs);
const toLat=v=>Math.PI*(.5-v/PH),toLon=u=>tauSky*(u/PW-.5);
const skyCoord=(lon,lat)=>[wrap(PW*(.5+lon/tauSky)),lim(PH*(.5-lat/Math.PI),0,PH)];
const skyEpoch=()=>year*480+skyDay;
const starAngle=(days=skyDay)=>Math.asin(Math.sin(tiltSky)*Math.sin(days/480*tauSky));
const starLon=(days=skyDay)=>Math.PI-(days%1)*tauSky;
const ringPresent=()=>year>=0;
// Display the minute in progress. The tolerance absorbs epoch subtraction
// error at the earliest dates without rounding up to the next day.
const skyMinute=h=>Math.min(1559,Math.floor(wrap(h,26)*60+1e-6));
const clockText=h=>{const m=skyMinute(h);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
function sunlight(point,days=skyDay){
 const lat=toLat(point[1]),lon=toLon(point[0]),dec=starAngle(days);
 const fraction=wrap(days%1+lon/tauSky,1);
 // Epoch arithmetic can put local midnight a fraction of a millisecond before zero.
 const local=fraction>1-5e-10?0:fraction*26;
 const c=-Math.tan(lat)*Math.tan(dec),lit=Math.acos(lim(c,-1,1))/Math.PI*26;
 const height=Math.asin(lim(Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos(lon-starLon(days)),-1,1))*180/Math.PI;
 return {local,lit,height,rise:13-lit/2,set:13+lit/2}
}
function dayLabel(){
 return dateName(year)+' · Month '+(1+Math.floor(skyDay/40))+' · Day '+(1+Math.floor(skyDay%40))
}
function stopSky(){
 animateSky=false;
 const button=$('skyPlay');if(button)button.textContent='Play'
}
function setSkyDay(t){
 const bounded=lim(t,-15000*480,611*480-1/1560),next=Math.floor(bounded/480);
 if(bounded!==t)stopSky();
 if(next!==year)setYear(next,true);
 skyDay=bounded-next*480;updateClock();requestPaint()
}
function solarPanel(){
 const {local,lit,height,rise,set}=sunlight(observer);
 const coord=(v,a,b)=>Math.abs(v*180/Math.PI).toFixed(1)+'° '+(v<0?a:b);
 return '<div class="sunReading"><small>'+coord(toLat(observer[1]),'S','N')+' · '+coord(toLon(observer[0]),'W','E')+'</small>'+
 '<strong>'+clockText(local)+' · '+(height>=0?'Day':'Night')+'</strong>'+
 '<div class="sunTrack"><i style="left:'+rise/26*100+'%;width:'+lit/26*100+'%"></i><b style="left:'+local/26*100+'%"></b></div>'+
 '<span>'+ (lit<=0?'Polar night':lit>=26?'Polar day':'Rise '+clockText(rise)+' · Set '+clockText(set))+'</span>'+
 '<span>'+lit.toFixed(2)+' h of light · Golias '+height.toFixed(1)+'°</span></div>'
}
function updateClock(){
 if(!$('skyDate'))return;
 $('skyDate').textContent=dayLabel();$('skyHour').textContent=clockText(skyDay%1*26);
 $('skyDateSlider').value=Math.floor(skyDay);
 $('skyHours').value=skyMinute(skyDay%1*26);
 $('skyDateSlider').setAttribute('aria-valuetext','Day '+(Math.floor(skyDay)+1)+' of 480');
 $('skyHours').setAttribute('aria-valuetext',$('skyHour').textContent);
 if($('skyYear')!==document.activeElement)$('skyYear').value=year;
 if($('sunData'))$('sunData').innerHTML=solarPanel();
 if($('worldStats'))$('worldStats').innerHTML=orbitDetails();
 if($('ringLabel'))$('ringLabel').textContent=ringPresent()?'Silver Bride · present':'Before Year 0 · ring hidden'
}
function skyClock(tab){
 return '<div class="profileTabs skyTabs">'+skyPages.map(id=>'<button data-act="'+id+'" '+(id===tab?'aria-current="page"':'')+'>'+skyTabs[id]+'</button>').join('')+'</div>'+
 '<div class="timeBox celestial"><div class="dateRow"><b id="skyDate"></b><strong id="skyHour"></strong></div>'+
 '<input id="skyDateSlider" type="range" min="0" max="479" step="1" aria-label="Day of the year">'+
 '<div class="timeEnds"><span>Day 1</span><span>480-day year</span><span>Day 480</span></div>'+
 '<input id="skyHours" type="range" min="0" max="1559" step="1" aria-label="Minute of the 26-hour day">'+
 '<div class="timeEnds"><span>00:00</span><span>Reference time</span><span>25:59</span></div>'+
 '<div class="skyNav"><button data-act="shiftSky" data-arg="-1">−1 day</button><button data-act="spin" id="skyPlay">'+(animateSky?'Pause':'Play')+'</button><button data-act="shiftSky" data-arg="1">+1 day</button></div>'+
 '<div class="yearPair">'+inp('skyYear','Year · −BGD',year,'number')+combo('skyRate','Days / sec',skyRates.map(rate=>[rate,String(rate).replace('-','−')]),skyRate)+'</div></div>'+
 bar(btn('earthView','Back to map'),btn('keepSky','Save view'))
}
function startSky(tab){
 if(mode!=='stars'){observer=[wrap(centre()[0]),lim(centre()[1],0,PH)];lookAt=observer.slice();
  if(tab==='globe'){
   globeZoom=1;
   if(z/fit<1.01&&Math.abs(lookAt[0]-PW/2)<1)lookAt=[4750,1550]
  }
 }
 halt();setMode('stars');skyPage=tab;skyTime=performance.now();
 $('skyDateSlider').oninput=e=>{stopSky();setSkyDay(year*480+Number(e.target.value)+skyDay%1)};
 $('skyHours').oninput=e=>{stopSky();setSkyDay(year*480+Math.floor(skyDay)+Number(e.target.value)/1560)};
 const yearField=$('skyYear');
 yearField.min=-15000;yearField.max=610;
 yearField.onchange=()=>{
  stopSky();const n=yearField.valueAsNumber;
  if(Number.isFinite(n))setSkyDay(lim(Math.round(n),-15000,610)*480+skyDay);
  yearField.value=year
 };
 $('skyRate').onchange=e=>{skyRate=Number(e.target.value)};
 updateClock()
}
function localSkyTime(fraction){
 stopSky();
 setSkyDay(year*480+Math.floor(skyDay)+wrap(fraction-toLon(observer[0])/tauSky,1))
}
function skyFrame(){
 if(!animateSky)return;
 const now=performance.now(),dt=lim((now-skyTime)/1000,0,.1);skyTime=now;
 setSkyDay(skyEpoch()+dt*skyRate)
}
// Earlier builds reject unknown sky tabs. Store the chart as an optional
// Daylight projection so those builds retain the observer and clock.
const savedSkyTab=s=>s.horizon===true?'horizon':s.tab;
function skySnapshot(){
 const tab=skyPage==='horizon'?{tab:'daylight',horizon:true}:{tab:skyPage};
 return {...tab,rate:skyRate,globeZoom,globeNames,day:skyDay,point:observer.slice(),look:lookAt.slice(),periods:periods.slice(),planet:chosenWorld}
}
function validSky(s){
 const coord=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<PW&&p[1]>=0&&p[1]<=PH;
 return s&&(s.horizon===undefined||s.tab==='daylight'&&typeof s.horizon==='boolean')&&
  (s.rate===undefined||skyRates.includes(s.rate))&&
  (s.globeNames===undefined||typeof s.globeNames==='boolean')&&
  (s.globeZoom===undefined||Number.isFinite(s.globeZoom)&&s.globeZoom>=.4&&s.globeZoom<=8)&&skyPages.includes(s.tab)&&Number.isFinite(s.day)&&s.day>=0&&s.day<480&&coord(s.point)&&coord(s.look)&&Array.isArray(s.periods)&&s.periods.length===3&&s.periods.every(p=>Number.isFinite(p)&&p>=1&&p<=5000)&&Number.isInteger(s.planet)&&s.planet>=0&&s.planet<10
}
function restoreSky(s){
 stopSky();
 if(validSky(s)){
  globeZoom=s.globeZoom??1;globeNames=s.globeNames??true;skyRate=s.rate??1;
  skyDay=s.day;observer=s.point.slice();lookAt=s.look.slice();periods=s.periods.slice();chosenWorld=s.planet;openView(savedSkyTab(s))
 }
 else{observer=[wrap(centre()[0]),lim(centre()[1],0,PH)];lookAt=observer.slice();openView('cosmos')}
}
Object.assign(actions,{
 spin:()=>{animateSky=!animateSky;skyTime=performance.now();$('skyPlay').textContent=animateSky?'Pause':'Play';requestPaint()},
 shiftSky:n=>{stopSky();setSkyDay(skyEpoch()+Number(n))},
 earthView:()=>{stopSky();setMode('political');closePanel()},
 landHere:()=>{const p=observer.slice();actions.earthView();glide(...p,fit*35)},
 faceHere:()=>{lookAt=observer.slice();requestPaint()},
 faceDay:()=>{lookAt=skyCoord(starLon(),starAngle());requestPaint()},
 noon:()=>localSkyTime(.5),midnight:()=>localSkyTime(0),
 season:n=>{stopSky();setSkyDay(year*480+Number(n)+skyDay%1)},
 keepSky:()=>{
  stopSky();const v=snapshot(skyTabs[skyPage]+' · '+dayLabel()+' · '+clockText(skyDay%1*26));
  if(!validBookmark(v))return;
  bookmarks.unshift(v);saveBookmarks();
  const b=panel.querySelector('[data-act="keepSky"] span');if(b)b.textContent=bookmarkStored?'Saved ✓':'Session only'
 }
});
views.daylight=()=>['Daylight on Ge’or',skyClock('daylight')+
 '<div id="sunData"></div>'+note('Drag the globe to rotate it. Click a point to set the observer. Times use a 26-hour solar day.')+
 bar(btn('noon','Local noon'),btn('faceHere','Face observer'))+bar(btn('faceDay','Face Golias'),btn('landHere','Open on map'))+
 cap('Northern seasons')+bar(btn('season','Spring',0),btn('season','Summer',120))+bar(btn('season','Autumn',240),btn('season','Winter',360))+
 note('Model assumptions include a circular orbit, northward equinox on day 1, an equidistant longitude grid and zero longitude at the map midpoint. The tilt is 19.8°. Rise and set ignore refraction, terrain and ring shadows.')+
 readBtn("Ge'or (A256)")+readBtn("Ge'orian Calendar"),()=>startSky('daylight')];

// Orthographic projection in the basis east, north, towards the viewer.
function projectGlobe(p,center=lookAt){
 const a=toLat(p[1]),b=toLat(center[1]),d=toLon(p[0])-toLon(center[0]);
 return [Math.cos(a)*Math.sin(d),Math.sin(a)*Math.cos(b)-Math.cos(a)*Math.cos(d)*Math.sin(b),Math.sin(a)*Math.sin(b)+Math.cos(a)*Math.cos(d)*Math.cos(b)]
}
function globeAt(e,n,center=lookAt){
 const r=e*e+n*n;if(r>1)return null;
 const z0=Math.sqrt(1-r),b=toLat(center[1]);
 return skyCoord(toLon(center[0])+Math.atan2(e,z0*Math.cos(b)-n*Math.sin(b)),Math.asin(lim(n*Math.cos(b)+z0*Math.sin(b),-1,1)))
}
const diskShape=()=>onGlobe()?orbitalDisk():[W/2,H/2+18,Math.max(36,Math.min(W*.44,(H-75)*.46))];
function pickGlobe(a,b){
 const [u,v,r]=diskShape(),hit=globeAt((a-u)/r,(v-b)/r);
 if(hit){
  observer=hit;
  if(onGlobe()){
   if(page!=='globe')openView('globe');else showGlobePoint()
  }
  updateClock();requestPaint()
 }
}
function rotateGlobe(dx,dy){
 const r=diskShape()[2];
 lookAt=[wrap(lookAt[0]-dx*PW/(tauSky*r)),lim(lookAt[1]+dy*PH/(Math.PI*r),0,PH)];requestPaint()
}
let atlasTexture=null,globeCache=null;
function makeDisk(size){
 if(!atlasTexture){
  const tmp=document.createElement('canvas');tmp.width=2048;tmp.height=1024;
  const g=tmp.getContext('2d');g.drawImage(imgs.planet,0,0,2048,1024);
  atlasTexture=g.getImageData(0,0,2048,1024).data
 }
 const tmp=document.createElement('canvas');tmp.width=tmp.height=size;
 const g=tmp.getContext('2d'),image=g.createImageData(size,size),xyz=new Float32Array(size*size*3),pixels=new Int32Array(size*size).fill(-1);
 const lat=toLat(lookAt[1]),s=Math.sin(lat),c=Math.cos(lat),u=lookAt[0]/PW;
 for(let j=0;j<size;j++)for(let i=0;i<size;i++){
  const e=(2*i+1)/size-1,n=1-(2*j+1)/size,r2=e*e+n*n;if(r2>1)continue;
  const f=Math.sqrt(1-r2),k=j*size+i;
  xyz[3*k]=e;xyz[3*k+1]=n;xyz[3*k+2]=f;
  const x0=Math.floor(wrap(u+Math.atan2(e,f*c-n*s)/tauSky,1)*2048)%2048;
  const y0=lim(Math.floor((.5-Math.asin(lim(n*c+f*s,-1,1))/Math.PI)*1024),0,1023);
  pixels[k]=4*(y0*2048+x0)
 }
 return {size,g,image,xyz,pixels,center:lookAt.join()}
}
function renderPlanet(c,u,v,r,mini=false){
 const size=mini?154:Math.floor(lim(r*2,120,animateSky||drag?374:770));
 if(!globeCache||globeCache.size!==size||globeCache.center!==lookAt.join())globeCache=makeDisk(size);
 const {g,image,xyz,pixels}=globeCache,bytes=image.data;
 const [a,b,d]=projectGlobe(skyCoord(starLon(),starAngle()));
 for(let k=0;k<pixels.length;k++){
  const src=pixels[k];if(src<0)continue;
  const f=xyz[k*3+2],light=a*xyz[k*3]+b*xyz[k*3+1]+d*f;
  const haze=(1-f)**3,shade=(.11+.9*Math.sqrt(Math.max(0,light)))*(.69+.31*f),p=k*4;
  bytes[p]=atlasTexture[src]*shade+haze*42;bytes[p+1]=atlasTexture[src+1]*shade+haze*112+5;
  bytes[p+2]=atlasTexture[src+2]*shade+haze*155+15;bytes[p+3]=255
 }
 g.putImageData(image,0,0);
 c.save();c.shadowBlur=mini?12:30;c.shadowColor='#659bc4';c.drawImage(g.canvas,0,0,size,size,u-r,v-r,2*r,2*r);c.restore();
 c.beginPath();c.arc(u,v,r,0,tauSky);c.strokeStyle='#aedfee9c';c.lineWidth=1;c.stroke()
}
function drawGlobe(c){
 const [u,v,r]=diskShape();renderPlanet(c,u,v,r);
 for(const [p,t,color]of [[skyCoord(starLon(),starAngle()),'Solar noon','#ffdb85'],[observer,'Observer','#a6fff3']]){
  const [a,b,z0]=projectGlobe(p);if(z0<0)continue;
  const x0=u+r*a,y0=v-r*b;c.beginPath();c.arc(x0,y0,5,0,tauSky);
  c.lineWidth=2;c.strokeStyle='#0c1d27';c.fillStyle=color;c.fill();c.stroke();
  const right=t==='Observer'?a>-.6:a>.6;c.textAlign=right?'right':'left';c.font='bold 12px Georgia';c.lineWidth=3;
  c.strokeText(t,x0+(right?-9:9),y0+4);c.fillText(t,x0+(right?-9:9),y0+4)
 }
}
