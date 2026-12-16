// AU and period pairs are from the ten A256 articles. Display radius uses
// a logarithm to keep the inner system legible on small screens.
const orbits=[
 ['Leonidas',.72,225],["Ge'or (A256)",1.26,520],['Mib',1.65,770],
 ['Tebrizi',3.10,5.2*365.25],['Mezecarro',5.4,12*365.25],
 ['Cerinerth',9.2,26.5*365.25],['Sinnichi',14.5,52*365.25],
 ['Vocoiturn',20.1,85*365.25],['Relounope',29,148*365.25],['Cinzars',38.5,227*365.25]
];
const worldTints=['#c97046','#6abbb5','#85afda','#dfb06e','#df8e68','#a4bfcf','#b0c5e9','#92cee3','#668bca','#d7ab9b'];
const orbitalAngle=(i,t=skyEpoch())=>wrap(.72+i*2.39996+(t-597*480)*26/24/orbits[i][2]*tauSky,tauSky);
function orbitDetails(){
 const [name,r,period]=orbits[chosenWorld],phase=orbitalAngle(chosenWorld),delta=phase-orbitalAngle(1);
 const distance=Math.sqrt(Math.max(0,r*r+1.26**2-2*1.26*r*Math.cos(delta)));
 return '<div class="orbitDetails"><strong>'+esc(name.split(' (')[0])+'</strong><span>'+r+' AU from Golias</span>'+
 '<span>Orbit · '+(period*24/26).toLocaleString('en-US',{maximumFractionDigits:1})+' Ge’or days</span>'+
 (chosenWorld===1?'':'<span>Modeled distance from Ge’or · '+distance.toFixed(2)+' AU</span>')+
 '<span>Relative sunlight · '+(1.55/r**2).toPrecision(3)+' × Earth</span></div>'
}
views.system=()=>['Worlds of Golias',skyClock('system')+
 combo('worldPick','Inspect a world',orbits.map(([name],i)=>[i,name]),chosenWorld)+
 '<div id="worldStats"></div><div id="worldRead">'+readBtn(orbits[chosenWorld][0])+'</div>'+readBtn('Golias')+
 note('Orbits use the source periods. The display compresses distance logarithmically. Sizes, circular paths and starting angles are illustrative. Distances use astronomical units and the modeled angles. The source numbering overlaps, so worlds are ordered by distance.')+
 cap('System register')+orbits.map(([name,au],i)=>btn('inspectPlanet',name,i,au+' AU')).join(''),()=>{
 startSky('system');$('worldPick').onchange=e=>actions.inspectPlanet(e.target.value)
}];
actions.inspectPlanet=i=>{
 chosenWorld=+i;
 if(page!=='system')openView('system');
 $('worldPick').value=i;$('worldRead').innerHTML=readBtn(orbits[i][0]);updateClock();panel.scrollTop=0;requestPaint()
};
views.cosmos=()=>['The night sky',skyClock('cosmos')+
 '<p class="hot" id="ringLabel"></p>'+note('Maenar and Keg orbit Ge’or. Amelia orbits Maenar. The calendar and the Silver Bride follow the timeline. The three periods below are editable examples.')+
 '<div class="periodGrid">'+['Maenar','Amelia','Keg'].map((n,i)=>inp('period'+i,n,periods[i],'number')).join('')+
 note('In Ge’or days · 1 to 5,000. Orbital radii and initial phases are illustrative. The source accounts disagree on the ring’s age. This view uses Year 0 from Complete Timeline.')+
 ["Ge'or",'The Silver Bride','Maenar','Amelia (Moon)','Keg',"Ge'orian Calendar"].map(t=>readBtn(t)).join(''),()=>{
 startSky('cosmos');for(let i=0;i<3;i++)$('period'+i).onchange=e=>{
  stopSky();const n=e.target.valueAsNumber;
  if(n>=1&&n<=5000)periods[i]=n;
  e.target.value=periods[i];requestPaint()
 }
}];
function skyBody(c,u,v,r,color){
 const fill=c.createRadialGradient(u-r*.42,v-r*.4,0,u,v,r);
 fill.addColorStop(0,'#fff3dc');fill.addColorStop(.55,color);fill.addColorStop(1,'#102433');
 c.beginPath();c.arc(u,v,r,0,tauSky);c.fillStyle=fill;c.fill()
}
function skyLabel(c,x0,y0,r,name,action,arg,highlight=false,obstacles=[]){
 const title=name.split(' (')[0],size=W<550?11:14;
 c.font=size+'px Georgia,serif';c.textAlign='center';
 const half=c.measureText(title).width/2+4,a=lim(x0,half+3,W-half-3);
 let yText=0;
 for(const shift of [r+17,-r-8,r+34,-r-25,r+51,-r-42]){
  const t=y0+shift;
  if(t<25||t>H-5||pins.some(p=>p.l<a+half&&p.r>a-half&&p.t<t+6&&p.b>t-size-4))continue;
  if(obstacles.some(p=>Math.abs(p.px-a)<half+p.size&&p.py-p.size<t+6&&p.py+p.size>t-size-4))continue;
  yText=t;break
 }
 if(yText){
  if(Math.abs(yText-y0)>r+20){c.beginPath();c.moveTo(x0,y0);c.lineTo(a,yText-5);c.strokeStyle='#84949c';c.lineWidth=.75;c.stroke()}
  c.lineWidth=3;c.strokeStyle='#091827';c.strokeText(title,a,yText);
  c.fillStyle=highlight?'#ffda85':'#f5ead0';c.fillText(title,a,yText)
 }
 pins.push({l:yText?a-half:x0-r,r:yText?a+half:x0+r,t:yText?yText-size-3:y0-r,b:yText?yText+4:y0+r,a0:x0,b0:y0,radius:Math.max(7,r+2),action,arg})
}
function skyTrack(c,u,v,r,lit=false){
 c.beginPath();c.arc(u,v,r,0,tauSky);c.strokeStyle=lit?'#efd593ba':'#adc6da44';c.lineWidth=lit?1.45:1;c.stroke()
}
function drawSystem(c,u,v,r){
 const points=orbits.map(([name,au],i)=>{
  const R=r*(.16+.84*Math.log(au/.72)/Math.log(38.5/.72)),a=orbitalAngle(i);
  skyTrack(c,u,v,R,i===chosenWorld);
  return [u+R*Math.cos(a),v-R*Math.sin(a)]
 });
 c.save();c.shadowBlur=24;c.shadowColor='#ffdf8d';skyBody(c,u,v,r*.061,'#ffca52');c.restore();
 skyLabel(c,u,v,r*.061,'Golias','article',docId('Golias'));
 for(const i of [chosenWorld,...orbits.map((_,n)=>n).filter(n=>n!==chosenWorld)]){
  const [a,b]=points[i],size=Math.max(3.5,r*.016)*(i===chosenWorld?1.5:1);
  skyBody(c,a,b,size,worldTints[i]);if(i===chosenWorld)skyTrack(c,a,b,size+4,true);
  skyLabel(c,a,b,size,orbits[i][0],'inspectPlanet',i,i===chosenWorld)
 }
}
const moonAngles=()=>periods.map((p,i)=>[.49,2.6,3.8][i]+wrap(skyEpoch()-597*480,p)/p*tauSky);
function moonCoords(u,v,r){
 const angles=moonAngles();
 const point=(x,y,j,rad)=>[x+r*rad*Math.cos(angles[j]),y-r*rad*Math.sin(angles[j])];
 const m=point(u,v,0,.59);
 return [m,point(...m,1,.19),point(u,v,2,1)]
}
function drawMoons(c,u,v,r){
 const p=moonCoords(u,v,r);skyTrack(c,u,v,.59*r);skyTrack(c,u,v,r);skyTrack(c,...p[0],.19*r);
 function ring(a,b){
  if(!ringPresent())return;
  for(const [w,color] of [[.021,'#d6e5f2df'],[.006,'#fffffee3']]){
   c.beginPath();c.ellipse(u,v,r*(w>.01?.377:.407),r*.083,-.3,a,b);c.lineWidth=Math.max(1,r*w);c.strokeStyle=color;c.stroke()
  }
 }
 ring(Math.PI,tauSky);renderPlanet(c,u,v,r*.226,true);ring(0,Math.PI);
 skyLabel(c,u,v,r*.226,"Ge'or",'article',docId("Ge'or"));
 for(const [i,name]of ['Maenar','Amelia (Moon)','Keg'].entries()){
  const [a,b]=p[i],s=[.074,.037,.053][i]*r;
  skyBody(c,a,b,s,['#96a2ad','#83b695','#c35c44'][i]);
  skyLabel(c,a,b,s,name,'article',docId(name))
 }
}
function drawOrrery(){
 if(mode!=='stars')return;
 skyFrame();pins=[];
 if(onGlobe()){drawOrbitalView(base);return}
 if(skyPage==='horizon'){drawHorizon(base);return}
 const c=base,u=W/2,v=H/2+18,r=Math.max(38,Math.min(W*.41,(H-83)*.435));
 c.save();const bg=c.createRadialGradient(u,v,0,u,v,Math.hypot(W,H)*.56);
 bg.addColorStop(0,'#193949');bg.addColorStop(.7,'#0a1829');bg.addColorStop(1,'#050e19');c.fillStyle=bg;c.fillRect(0,0,W,H);
 for(let i=1;i<680;i++){
  c.fillStyle=i%7?'#d9e3ed70':'#f9d99caa';c.fillRect(wrap(Math.sin(i*33)*1e5,W),wrap(Math.sin(i*51)*1e5,H),i%3*.61+.52,1.1)
 }
 if(skyPage==='daylight')drawGlobe(c);
 else if(skyPage==='system')drawSystem(c,u,v,r);
 else drawMoons(c,u,v,r);
 c.restore()
}
