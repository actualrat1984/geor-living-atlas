// A stereographic sky chart viewed from the surface, looking up.
// East is on the left. Vectors use the observer's east, north, up basis.
const horizonBodies=[
 {title:'Golias',action:'article',arg:docId('Golias')},
 ...satelliteNames.map((title,moon)=>({title,moon,action:'article',arg:docId(title)})),
 ...orbits.flatMap(([title],i)=>i===1?[]:[{title,action:'inspectPlanet',arg:i}])
];
function horizonRow({title,action,arg},i){
 return '<button class="skyObject" data-act="'+action+'" data-arg="'+arg+'"><span>'+esc(title.split(' (')[0])+
  '</span><b id="altitude'+i+'"></b><small id="phase'+i+'"></small><small id="bearing'+i+'"></small></button>'
}
views.horizon=site=>['Local sky',skyClock('horizon')+
 '<div id="skySite"><strong id="localClock"></strong><small id="localCoords"></small></div>'+
 bar(btn('shiftSky','−1 hour',-1/26),btn('shiftSky','+1 hour',1/26))+
 bar(btn('noon','Local noon'),btn('midnight','Local midnight'))+
 note('Choose a location on Globe or Daylight. Look up with north at the top and east on the left. The centre is directly overhead. The outer circle is the horizon.')+
 cap('Altitude and bearing')+horizonBodies.map(horizonRow).join('')+
 note('Bearings run clockwise from north. Positions use the illustrative orbits and compressed lunar distances. Terrain, refraction, ring obstruction and glare are omitted. Symbols are enlarged.')+
 btn('landHere','Open observer on map'),()=>{
  startSky('horizon');
  if(site){
   const pin=placeXY(site);
   if(pin){observer=pin.slice();lookAt=observer.slice();updateClock();requestPaint()}
  }
 }];

function horizonObjects(){
 const sun=projectGlobe(skyCoord(starLon(),starAngle()),observer);
 const moons=satellites(observer);
 return horizonBodies.map((body,i)=>{
  let ray,light=null,eclipsed=false;
  if(i===0)ray=sun;
  else if(body.moon===undefined)ray=projectGlobe(planetSightline(body.arg),observer);
  else{
   const position=moons[body.moon];
   eclipsed=inPlanetShadow(position,sun);
   // Subtract the observer's radius before normalising the line of sight.
   const [east,north,up]=position,len=Math.hypot(east,north,up-1);
   ray=[east/len,north/len,(up-1)/len];
   const [a,b,d]=ray,dot=a*sun[0]+b*sun[1]+d*sun[2];
   // Rotate the light into the chart's local tangent frame for the phase.
   const t=d> -1+1e-10?(sun[2]+dot)/(1+d):0;
   light=[a*t-sun[0],sun[1]-b*t,-dot]
  }
  const [a,b,d]=ray;
  const alt=Math.atan2(Math.abs(d)<1e-12?0:d,Math.hypot(a,b))*360/tauSky;
  const az=Math.hypot(a,b)<1e-9?null:wrap(Math.atan2(a,b)*360/tauSky,360);
  return {...body,ray,light,eclipsed,alt,az}
 })
}
function horizonReadings(bodies){
 if(!$('localClock'))return;
 const {local,height}=sunlight(observer);
 const setText=(el,value)=>{if(el.textContent!==value)el.textContent=value};
 setText($('localClock'),clockText(local)+' local · '+(height>=0?'Day':'Night'));
 const {place,area}=globeLocation();
 const name=place?parts[place].name:area?areaName(area):'Open sea';
 setText($('localCoords'),name+' · '+globeDeg(toLat(observer[1]),'N','S')+'  '+globeDeg(toLon(observer[0]),'E','W'));
 const compass=['N','NE','E','SE','S','SW','W','NW'];
 for(const [i,{alt,az,light,eclipsed}] of bodies.entries()){
  const el=$('altitude'+i);
  el.classList.toggle('low',alt<0);
  setText(el,(alt<0?'−':'+')+Math.abs(alt).toFixed(1)+'°');
  setText($('bearing'+i),az===null?(alt>0?'Zenith':'Nadir'):compass[Math.round(az/45)%8]+' '+Math.round(az)%360+'°');
  const phase=light?(eclipsed?' · In shadow':' · '+Math.round(50*(1+light[2]))+'% lit'):'';
  setText($('phase'+i),(alt<0?'Below horizon':'Above horizon')+phase)
 }
}
function chartStars(c,x0,y0,r,alpha){
 if(alpha<=0)return;
 const lon=toLon(observer[0])+siderealTurn(),lat=toLat(observer[1]);
 const s=Math.sin(lon),k=Math.cos(lon),sn=Math.sin(lat),cs=Math.cos(lat);
 for(const [a,b,d,t] of orbitalStars){
  const flat=d*k+a*s,up=flat*cs+b*sn;if(up<0)continue;
  const x=x0-r*(a*k-d*s)/(1+up),y=y0-r*(b*cs-flat*sn)/(1+up);
  c.globalAlpha=alpha*(.19+.81*t);c.fillStyle=t>.88?'#ffedc5':'#c8def6';
  const size=.6+t*1.05;c.fillRect(x,y,size,size)
 }
 c.globalAlpha=1
}
function drawHorizon(c){
 const bodies=horizonObjects();horizonReadings(bodies);
 const day=lim((bodies[0].alt+15)/22,0,1);
 const x=W/2,y=H/2+24,r=Math.max(8,Math.min(W/2-32,H/2-55));
 c.save();c.fillStyle='#07121c';c.fillRect(0,0,W,H);
 const sky=c.createRadialGradient(x,y,0,x,y,r);
 const rgb=(a,b,d)=>'rgb('+[a,b,d].map(Math.round).join(',')+')';
 sky.addColorStop(0,rgb(6+14*day,12+62*day,30+91*day));
 sky.addColorStop(.78,rgb(14+43*day,32+88*day,53+112*day));
 sky.addColorStop(1,rgb(33+130*day,64+111*day,81+98*day));
 c.beginPath();c.arc(x,y,r,0,tauSky);c.fillStyle=sky;c.fill();
 chartStars(c,x,y,r,1-day);
 c.lineWidth=1;c.textAlign='center';c.font='12px Georgia,serif';
 for(let i=0;i<72;i++){
  const a=i*tauSky/72,dx=Math.sin(a),dy=-Math.cos(a);
  const inner=i%9===0?0:r-(i%3===0?9:4);
  c.strokeStyle=i%9===0?'#d8ebf02b':'#ffdaa09c';
  c.beginPath();c.moveTo(x+inner*dx,y+inner*dy);c.lineTo(x+r*dx,y+r*dy);c.stroke();
  if(i%9===0){
   c.fillStyle=i%18===0?'#fbd99a':'#99b9c8';
   c.fillText(['N','NW','W','SW','S','SE','E','NE'][i/9],x+(r+16)*dx,y+(r+16)*dy+4)
  }
 }
 for(const alt of [0,30,60]){
  const radius=r*Math.tan((90-alt)*tauSky/720);
  c.beginPath();c.arc(x,y,radius,0,tauSky);c.strokeStyle=alt?'#b2e6f04d':'#e4c28a';c.stroke();
  if(alt){c.fillStyle='#deecec';c.fillText(alt+'°',x+14,y-radius-4)}
 }
 // Reserve every disc before placing labels so text cannot cover a neighbour.
 const visible=bodies.filter(obj=>obj.alt>=0).map(obj=>{
  const {ray:[a,b,d],moon}=obj;
  const size=obj===bodies[0]?lim(r*.04,7,16):obj.light?lim(r*[.045,.026,.035][moon],6,17):3;
  return {obj,size,px:x-r*a/(1+d),py:y-r*b/(1+d)}
 });
 for(const {obj,px,py,size} of visible){
  const {light,moon,action,arg,title}=obj;
  if(obj===bodies[0]){
   c.save();c.shadowColor='#ffe4a0';c.shadowBlur=23;
   c.fillStyle='#fff3c5';c.beginPath();c.arc(px,py,size,0,tauSky);c.fill();c.restore()
  }else if(light){
   drawSatellite(c,moon,px,py,size,light,obj.eclipsed)
  }else skyBody(c,px,py,size,worldTints[arg]);
  skyLabel(c,px,py,size,title,action,arg,obj===bodies[0],visible)
 }
 c.restore()
}
