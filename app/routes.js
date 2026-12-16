// Reference survey. Freeze shape strings before editor revisions or changes of elevation.
// Find intersections in native coordinates so paired arcs yield the same breakpoint.
const surveyShapes=[
 ...regions.map(k=>({id:sky.has(k)?eth.has(k)?'p'+orion:'unknown':'p'+k,
  s:{box:earth.shapes[k].box,d:earth.shapes[k].d},regional:true})),
 ...areaKeys.map(k=>({id:'w'+k,s:areas[k]}))
];
const routeName=id=>id==='gap'?'Water or unmapped':id==='unknown'?'Unverified ground':id==='edge'?'On boundary':id.startsWith('w')?areaName(+id.slice(1)):parts[+id.slice(1)].name;
const routeEps=1e-10,legCache=new Map();
const stepX=(a,b)=>Math.abs(b-a)===PW/2?b-a:near(b,a)-a;
function along(a,b,t){
 return [wrap(a[0]+t*stepX(a[0],b[0])),a[1]+t*(b[1]-a[1])]
}
function traceLeg(a,b){
 const key=[...a,...b].join(',');
 if(legCache.has(key))return legCache.get(key);
 const dx=stepX(a[0],b[0]),dy=b[1]-a[1],length=Math.hypot(dx,dy)*kmUnit;
 if(length<1e-8)return {length:0,runs:[]};
 const hits=[0,1],shapes=[],edges=[];
 const end=a[0]+dx;
 for(const off of end<0?[0,PW]:end>PW?[0,-PW]:[0]){
  for(const {id,s,regional} of surveyShapes){
   const u=regional?(a[0]+off-ox)/ux:a[0]+off,v=regional?(a[1]-oy)/uy:a[1];
   const du=regional?dx/ux:dx,dv=regional?dy/uy:dy;
   const [l,t,r,h]=s.box;
   if(Math.max(u,u+du)<l||Math.min(u,u+du)>r||Math.max(v,v+dv)<t||Math.min(v,v+dv)>h)continue;
   shapes.push({id,s,u,v,du,dv});
   const tolerance=1e-8*Math.hypot(du,dv);
   for(const loop of rings(s)){
    let [x0,y0]=loop.at(-1);
    for(const [x1,y1]of loop){
     const ex=x1-x0,ey=y1-y0,det=du*ey-dv*ex,px=x0-u,py=y0-v;
     // Compare perpendicular distances. Absolute determinant tests depend
     // on segment length and fail after scaling a coincident border.
     const parallel=Math.abs(det)<=tolerance&&Math.abs(px*dv-py*du)<=tolerance;
     if(!parallel&&det!==0){
      const f=(px*ey-py*ex)/det,g=(px*dv-py*du)/det;
      if(f>0&&f<1&&g>=-routeEps&&g<=1+routeEps)hits.push(f)
     }else if(parallel){
      const horizontal=Math.abs(du)>Math.abs(dv);
      const f=horizontal?px/du:py/dv,g=horizontal?(x1-u)/du:(y1-v)/dv;
      const left=Math.max(Math.min(f,g),0),right=Math.min(Math.max(f,g),1);
      if(right-left>routeEps){edges.push([left,right]);hits.push(left,right)}
     }
     x0=x1;y0=y1
    }
   }
  }
 }
 hits.sort((a,b)=>a-b);
 const runs=[];let start=0;
 for(const stop of hits){
  if(stop-start<routeEps&&stop!==1||stop===start||stop<1&&1-stop<routeEps)continue;
  const mid=(start+stop)*.5;
  const id=edges.some(([l,h])=>mid>=l&&mid<=h)?'edge':
   shapes.find(({s,u,v,du,dv})=>contains(s,u+du*mid,v+dv*mid))?.id||'gap';
  const last=runs.at(-1);
  if(last?.id===id)last.end=stop*length;
  else runs.push({id,start:start*length,end:stop*length});
  start=stop
 }
 if(legCache.size>=256)legCache.delete(legCache.keys().next().value);
 const result={length,runs};legCache.set(key,result);return result
}
function surveyLine(points){
 const runs=[],legs=[];let km=0;
 for(let j=1;j<points.length;j++){
  const a=points[j-1],b=points[j],leg=traceLeg(a,b);
  if(!leg.length)continue;
  legs.push({a,b,start:km,end:km+leg.length});
  for(const r of leg.runs){
   if(runs.at(-1)?.id===r.id)runs.at(-1).end=km+r.end;
   else runs.push({id:r.id,start:km+r.start,end:km+r.end})
  }
  km+=leg.length
 }
 return {km,runs,legs}
}
function atDistance(report,d){
 const l=report.legs.find(r=>r.end>=d)||report.legs.at(-1);
 return l&&along(l.a,l.b,lim((d-l.start)/(l.end-l.start),0,1))
}
const traceStore='geor.atlas.routes.1';
let routes=[],routesStored=true,activeRouteId=null,course=[],courseTitle='',coursePace=24,progressKm=0,
 report=surveyLine([]),routeMsg='',movePoint=-1,routeRedo=[],routeUndo=[],drawing=true;
function validRoute(v){
 return v&&typeof v.id==='string'&&v.id.length>0&&v.id.length<=96&&typeof v.title==='string'&&v.title.trim().length>0&&v.title.length<=96&&Number.isFinite(v.pace)&&v.pace>=1&&v.pace<=20000&&
 Array.isArray(v.pts)&&v.pts.length>=2&&v.pts.length<=128&&v.pts.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<PW&&p[1]>=0&&p[1]<=PH)&&measurePath(v.pts)>1e-8
}
function initRoutes(){
 try{const rows=JSON.parse(localStorage.getItem(traceStore)||'[]');if(rows.every(validRoute))routes=rows;else routesStored=false}catch{routesStored=false}
}
function saveRoutes(){
 try{localStorage.setItem(traceStore,JSON.stringify(routes));routesStored=true}catch{routesStored=false}
}
function readCourse(pts){
 course=pts;report=surveyLine(pts);progressKm=0;movePoint=-1;routeMsg='';
}
function reviseCourse(pts){
 if(pts.length>128){routeMsg='128 waypoint limit reached.';refresh();return}
 routeUndo.push(course);if(routeUndo.length>64)routeUndo.shift();routeRedo=[];
 readCourse(pts);refresh()
}
function addWaypoint(p){
 if(p[1]<0||p[1]>PH)return;
 const pts=course.slice();
 if(movePoint>=0)pts[movePoint]=p;
 else if(!pts.length||measurePath([pts.at(-1),p])>1e-8)pts.push(p);
 else return;
 reviseCourse(pts)
}
function focusCourse(){
 if(!course.length)return;
 let u=course[0][0],lo=u,hi=u;
 const vs=course.map(p=>p[1]);
 for(let j=1;j<course.length;j++){
  u+=stepX(course[j-1][0],course[j][0]);lo=Math.min(lo,u);hi=Math.max(hi,u)
 }
 const t=Math.min(...vs),b=Math.max(...vs);
 glide((lo+hi)*.5,(t+b)*.5,Math.min(.75*W/Math.max(hi-lo,.0001),.63*H/Math.max(b-t,.0001),fit*(course.length===1?100:90000)))
}
const sameCourse=(a,b)=>a.length===b.length&&a.every((p,i)=>p[0]===b[i][0]&&p[1]===b[i][1]);
function startCourse(pts,title='',pace=24,routeId=null){
 if(course.length&&!routes.some(v=>sameCourse(v.pts,course)&&v.title===courseTitle&&v.pace===coursePace)&&!confirm('Replace the current working path? Saved routes will stay available.'))return;
 activeRouteId=routeId;courseTitle=title;coursePace=pace;drawing=true;routeUndo=[];routeRedo=[];
 readCourse(pts.map(p=>p.slice()));openView('route');focusCourse()
}
function routeStatus(){
 if(!report.km)return;
 const segment=report.runs.find(r=>r.end>progressKm)||report.runs.at(-1);
 $('mileRead').textContent=distance(progressKm)+' · '+routeName(segment.id);
 $('mileDay').textContent='Day '+(Math.min(1+Math.floor(progressKm/coursePace),Math.ceil(report.km/coursePace)))+'   /   '+distance(report.km-progressKm)+' left';
 $('mile').value=progressKm/report.km*10000;
 for(const el of panel.querySelectorAll('.routeList [data-act="segment"]'))el.classList.toggle('current',report.runs[el.dataset.arg]===segment);
 requestPaint()
}
function visitMile(km,focus=false){
 progressKm=lim(km,0,report.km);routeStatus();
 if(focus&&report.km)glide(...atDistance(report,progressKm),Math.max(z,fit*35))
}
function durationText(){
 const days=Math.ceil(report.km/coursePace);return days.toLocaleString('en-US')+(days===1?' day':' days')
}
function stretchColor(id){
 return id.startsWith('w')?areas[id.slice(1)].fill:id.startsWith('p')?parts[id.slice(1)].fill:'#728594'
}
function strip(){
 return '<div class="profile">'+report.runs.map((s,i)=>{
  const label=esc(routeName(s.id)+' · '+distance(s.end-s.start));
  return '<button data-act="segment" data-arg="'+i+'" title="'+label+'" aria-label="'+label+'" style="background:'+stretchColor(s.id)+';width:'+((s.end-s.start)*100/report.km)+'%"></button>'
 }).join('')+'</div>'
}
function stretchRow(s,i){
 const id=s.id,j=id.startsWith('p')?meta(+id.slice(1))?.doc:id.startsWith('w')?areaDoc(+id.slice(1)):-1;
 return '<div class="stretch" style="--swatch:'+stretchColor(id)+'">'+btn('segment',routeName(id),i,distance(s.end-s.start))+
 (j>=0?'<button class="routeBook" title="Read '+esc(docs[j].name)+'" aria-label="Read '+esc(docs[j].name)+'" data-act="article" data-arg="'+j+'">'+icon('book')+'</button>':'')+'</div>'
}
function showSavedRoutes(){
 const list=$('savedRoutesList');if(!list)return;
 const q=normal($('routeFilter')?.value||'');
 list.innerHTML=routes.map((v,i)=>{
  const dist=distance(measurePath(v.pts));
  if(!normal(v.title+' '+dist).includes(q))return '';
  return '<div class="bm">'+btn('openRoute',v.title,i,dist)+
   '<button data-act="renameRoute" data-arg="'+i+'" aria-label="Rename '+esc(v.title)+'">Rename</button>'+
   '<button data-act="forgetRoute" data-arg="'+i+'" aria-label="Delete '+esc(v.title)+'" title="Delete saved route">×</button></div>'
 }).join('')||note(routes.length?'No matching routes.':'No routes saved yet.')
}
function courseUI(){
 const r=report;
 return ['Trace a route',
 note('Click to add stops. Drag to pan. This sketch measures map distance. It cannot verify safe passage.')+
 bar(btn('pauseRoute',drawing?'Pause drawing':'Resume drawing'),btn('fitRoute','Fit path'))+
 bar(btn('undoRoute','Undo'),btn('redoRoute','Redo'),btn('reverseRoute','Reverse'))+
 (movePoint>=0?note('Click a new position for waypoint '+(movePoint+1)+'.'):'')+
 '<div class="routeStats"><strong>'+distance(r.km)+'</strong><span id="routeDays">'+durationText()+'</span><span>'+course.length+' stops</span></div>'+
 (r.km?'<div class="travelRead"><output id="mileRead"></output>'+strip()+'<input id="mile" aria-label="Distance along route" type="range" min="0" max="10000"><small id="mileDay"></small></div>'+
 bar(btn('dayBack','− Day'),btn('routeHere','Locate'),btn('dayNext','+ Day')):'')+
 (routeMsg?'<p class="hot" role="status">'+esc(routeMsg)+'</p>':'')+
 '<div class="routeFields">'+inp('traceName','Route name',courseTitle)+inp('tracePace','km / day',coursePace,'number')+'</div>'+
 bar(btn('keepRoute','Save a copy'),btn('resetRoute','New path'))+
 (r.km?cap('Crossings in order')+note('597 AGD surface · select a stretch to locate it. Reference borders exclude draft edits. Grey gaps can include sea or land without a mapped owner.')+
 '<div class="routeList">'+r.runs.map(stretchRow).join('')+'</div>':'')+
 (r.km?cap('Copy to map editor')+bar(btn('courseDraft','Road','Road'),btn('courseDraft','Shipping lane','Shipping lane'))+note('Opens a draft for review. Save revision in the editor to keep it.'):'')+
 (course.length?cap('Waypoints'):'')+course.map((p,i)=>'<div class="pointRow">'+btn('routePoint',String(i+1)+' · '+p.map(n=>n.toFixed(3)).join(', '),i)+btn('moveRoute','Move',i)+btn('removeRoute','Remove',i)+'</div>').join('')+
 cap('Examples')+btn('pincRoute','Through the Pinc enclave','','Grimmel')+btn('roadRoute','Household road study','','Draft')+
 cap('Saved routes · '+routes.length)+(routes.length?btn('deadlines','Check travel times')+inp('routeFilter','Filter saved routes','','search'):'')+'<div id="savedRoutesList"></div>'+
 '<p class="muted" id="routeStatusMsg" role="status">'+(routesStored?'Saved copies are included in full backups.':'Session only. Export a full backup before leaving.')+'</p>'+btn('backup','Backup & restore')+btn('journey','Named routes & ruler'),()=>{
  if(strata!=='surface')setStrata('surface',false);
  if(mode!=='political')setMode('political');
  trip=null;clearHover();
  $('traceName').maxLength=96;
  $('traceName').oninput=e=>courseTitle=e.target.value;
  $('tracePace').min=1;$('tracePace').max=20000;
  $('tracePace').onchange=e=>{
   const n=e.target.valueAsNumber;
   if(Number.isFinite(n))coursePace=lim(n,1,20000);
   e.target.value=coursePace;$('routeDays').textContent=durationText();routeStatus()
  };
  $('routeFilter')?.addEventListener('input',showSavedRoutes);
  showSavedRoutes();
  if(r.km){$('mile').oninput=e=>visitMile(r.km*e.target.value/10000);routeStatus()}
 }]
}
views.route=courseUI;
Object.assign(actions,{
 courseDraft:type=>{
  if(!report.km||!['Road','Shipping lane'].includes(type))return;
  if(sketch.length&&!confirm('Replace the unfinished sketch in the map editor?'))return;
  resetHandles();form={type,name:courseTitle.trim()||'Route sketch',layer:'surface',start:year,end:9999,
   target:0,source:0,uid:'',note:'Personal route sketch · '+distance(report.km),
   fill:type==='Road'?'#dbac63':'#85ccda'};
  sketch=course.map(p=>p.slice());editMsg='Review '+sketch.length+' points. Save revision to keep this draft.';
  openView('editor');tool=type;draftVisible=true;applyVertices();editPoint()
 },
 traceDraft:n=>{
  const d=drafts[n];if(d&&lineTypes.includes(d.type)&&d.xy.length<=128)
   startCourse(d.xy.map(p=>p.slice()),d.name.slice(0,96),d.type==='Shipping lane'?150:24)
 },
 addStop:id=>{
  const point=placeXY(id);if(!point)return;
  openView('route');drawing=true;movePoint=-1;addWaypoint(point);focusCourse()
 },
 pauseRoute:()=>{drawing=!drawing;movePoint=-1;refresh()},
 fitRoute:focusCourse,resetRoute:()=>startCourse([]),
 undoRoute:()=>{if(routeUndo.length){routeRedo.push(course);readCourse(routeUndo.pop());refresh()}},
 redoRoute:()=>{if(routeRedo.length){routeUndo.push(course);readCourse(routeRedo.pop());refresh()}},
 reverseRoute:()=>reviseCourse(course.slice().reverse()),
 moveRoute:i=>{movePoint=+i;drawing=true;refresh()},
 removeRoute:i=>reviseCourse(course.filter((_,j)=>j!==+i)),
 routePoint:i=>glide(...course[i],Math.max(z,fit*48)),
 dayBack:()=>visitMile(progressKm-coursePace,true),dayNext:()=>visitMile(progressKm+coursePace,true),
 routeHere:()=>visitMile(progressKm,true),
 segment:i=>{
  const s=report.runs[i];visitMile((s.start+s.end)/2);
  glide(...atDistance(report,progressKm),lim(Math.min(W,H)*.55*kmUnit/(s.end-s.start),fit*4,fit*90000))
 },
 pincRoute:()=>{
  const k=keys['pinc-republic'],[,v]=mark(k),[l,,r]=earth.shapes[k].box;
  startCourse([[ox+(l-(r-l)*.32)*ux,v],[ox+(r+(r-l)*.32)*ux,v]],'Across Pinc',24)
 },
 roadRoute:()=>{pilot=true;startCourse(walkBetween('h0','h1').pts,'Grimmel road study',24)},
 keepRoute:()=>{
  const title=(courseTitle.trim()||'Route '+(routes.length+1)).slice(0,96);
  const v={id:crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36),title,pace:coursePace,pts:course.map(p=>p.slice())};
  if(!validRoute(v))routeMsg='Choose at least two different points.';
  else {activeRouteId=v.id;courseTitle=v.title;routes.unshift(v);saveRoutes();routeMsg=routesStored?'Saved '+v.title+'.':'Saved for this session. Export a backup.'}
  refresh()
 },
 openRoute:i=>{const v=routes[i];if(!v)return;startCourse(v.pts,v.title,v.pace,v.id)},
 renameRoute:i=>{
  showSavedRoutes();
  const route=routes[i],btnEl=$('savedRoutesList')?.querySelector('[data-act=renameRoute][data-arg="'+i+'"]');
  if(!route||!btnEl)return;
  const row=btnEl.parentElement;
  row.className='renameForm';
  row.innerHTML=inp('renameRouteInput','Rename saved route',route.title)+bar(btn('applyRouteName','Save name',i),btn('cancelRouteName','Cancel'));
  const input=$('renameRouteInput');input.maxLength=96;input.focus();input.select();
  input.onkeydown=e=>{
   if(e.isComposing||!['Enter','Escape'].includes(e.key))return;
   e.preventDefault();e.stopPropagation();
   if(e.key==='Escape')showSavedRoutes();else actions.applyRouteName(i)
  };
 },
 applyRouteName:i=>{
  const input=$('renameRouteInput'),name=input.value.trim().slice(0,96);
  if(!name){$('routeStatusMsg').textContent='Enter a name.';input.focus();return}
  const route=routes[i];
  if(route.id===activeRouteId&&courseTitle===route.title){
   courseTitle=name;$('traceName').value=name
  }
  route.title=name;saveRoutes();showSavedRoutes();
  $('routeStatusMsg').textContent=routesStored?'Renamed to '+name+'.':'Session only. Export a full backup before leaving.'
 },
 cancelRouteName:showSavedRoutes,
 forgetRoute:i=>{if(confirm('Delete this saved route?')){const [removed]=routes.splice(i,1);review.limits=review.limits.filter(r=>r.id!==removed.id);saveReview();saveRoutes();refresh()}},
 traceTrip:()=>{if(trip?.pts)startCourse(trip.pts,'Map trace · '+(stops[departure]?departure:'Journey'),speed)}
});
// Stroke only visible copies. Clip long lines before canvas applies dashes at Locationwide.
function drawCourse(){
 if(page!=='route')return;
 const ctx=base;
 ctx.save();ctx.lineCap='round';
 function segment(a,b,color){
  const dx=stepX(a[0],b[0])*z,dy=(b[1]-a[1])*z;
  const [cx,cy]=screen(a);
  const from=Math.ceil((-10-cx-Math.max(0,dx))/(PW*z));
  const to=Math.floor((W+10-cx-Math.min(0,dx))/(PW*z));
  for(let k=from;k<=to;k++){
   const ax=cx+k*PW*z;
   let lo=0,hi=1;
   for(const [p,d,size] of [[ax,dx,W],[cy,dy,H]]){
    if(!d){if(p< -10||p>size+10)hi=-1;continue}
    const r=(-10-p)/d,s=(size+10-p)/d;
    lo=Math.max(lo,Math.min(r,s));hi=Math.min(hi,Math.max(r,s))
   }
   if(hi<=lo)continue;
   ctx.beginPath();ctx.moveTo(ax+lo*dx,cy+lo*dy);ctx.lineTo(ax+hi*dx,cy+hi*dy);
   ctx.lineWidth=6;ctx.strokeStyle='#13272fe6';ctx.stroke();
   ctx.lineWidth=3;ctx.strokeStyle=color;ctx.stroke()
  }
 }
 for(const l of report.legs){
  const split=lim((progressKm-l.start)/(l.end-l.start),0,1);
  const p=along(l.a,l.b,split);
  if(split>0)segment(l.a,p,'#7ff5e4');
  if(split<1)segment(p,l.b,'#ffdc8e')
 }
 const dot=(p,r,c,t)=>{
  const [a,b]=screen(p);if(a<-20||a>W+20||b<-20||b>H+20)return;
  ctx.beginPath();ctx.arc(a,b,r,0,Math.PI*2);
  ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#12272b';ctx.lineWidth=2;ctx.stroke();
  if(t){ctx.font='bold 11px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#14252a';ctx.fillText(t,a,b)}
 };
 // Label long stretches without covering waypoints or the line itself.
 const used=[];
 if(report.runs.length<=80)for(const s of report.runs){
  if(!/^[pw]/.test(s.id))continue;
  const m=(s.start+s.end)*.5,[a,b]=screen(atDistance(report,m)),label=routeName(s.id);
  ctx.font='600 13px Georgia,serif';ctx.textAlign='center';ctx.textBaseline='middle';
  const width=ctx.measureText(label).width+18;
  if((s.end-s.start)*z/kmUnit<width+14||a-width/2<4||a+width/2>W-4||b<88||b>H-12)continue;
  if(used.some(([u,v,w])=>Math.abs(u-a)<(width+w)/2+6&&Math.abs(v-b)<29))continue;
  used.push([a,b,width]);ctx.fillStyle='#152328ed';ctx.beginPath();ctx.roundRect(a-width/2,b-44,width,23,4);ctx.fill();
  ctx.fillStyle='#ffedc9';ctx.fillText(label,a,b-32)
 }
 for(const s of report.runs.slice(1))dot(atDistance(report,s.start),4,'#fffce3');
 course.forEach((p,i)=>dot(p,i>=99?13:10,i===movePoint?'#f99068':'#ffda90',String(i+1)));
 if(progressKm>0&&progressKm<report.km)dot(atDistance(report,progressKm),7,'#72ffef');
 ctx.restore()
}
