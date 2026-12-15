// Private annotations refer to immutable addresses, never to the nation registry.
const localKey='geor.grimmel.sites.1';
let fieldNotes=[],fieldStored=true,localTerm='',localGroup='',localFilter='',localZone='',localLimit=24,roofOnly=false,pickedRoom='';
let walkFrom='h0',walkTo='h1',walkPace=4,walkRate=180,walking=null,travelled=0,walkFrame=0,walkFollow=false;
const siteNote=s=>fieldNotes.find(row=>row.id===s.id);
const siteName=s=>siteNote(s)?.name||s.name;
const activeSite=()=>page==='property'?siteById(pageArgs[1]):null;
function readFields(rows){
 if(rows===undefined)return [];
 if(!Array.isArray(rows)||new Set(rows.map(v=>v?.id)).size!==rows.length||!rows.every(v=>v&&studySites.has(v.id)&&typeof v.name==='string'&&v.name.length<=72&&typeof v.note==='string'&&v.note.length<=5000&&typeof v.star==='boolean'))throw Error('Invalid local survey');
 return rows.map(({id,name,note,star})=>({id,name,note,star}))
}
function initFields(){
 try{fieldNotes=readFields(JSON.parse(localStorage.getItem(localKey)||'[]'))}catch{fieldStored=false}
}
function mergeFields(rows,replace){
 const updated=new Map(fieldNotes.map(v=>[v.id,v]));
 for(const v of rows)if(replace||!updated.has(v.id))updated.set(v.id,v);
 fieldNotes=[...updated.values()];
 try{localStorage.setItem(localKey,JSON.stringify(fieldNotes));fieldStored=true}catch{fieldStored=false}
}
const studyKicker=()=>'<div class="studyTag">Grimmel Republic · design study</div>';
function enableStudy(){
 pilot=true;if(mode!=='political'||trip)setMode('political');
 if(strata!=='surface')setStrata('surface',false);gridMode=false;requestPaint()
}
function cameraMetres(p,width,height,duration=620){
 glide(...p,kmUnit*1000*Math.min(W/width,H/height),duration)
}
function focusSite(s,inside=false){
 if(!isEstate(s))return cameraMetres(s.p,540,325);
 if(inside&&s.w){roofOnly=false;cameraMetres(s.p,s.w*1.42,s.h*1.73)}
 else cameraMetres(s.p,(s.r-s.l)*1.52,(s.b-s.t)*1.48)
}
const showSite=(s,inside=false)=>{
 enableStudy();pickedRoom='';roofOnly=false;openView('property',s.id);focusSite(s,inside)
};
views.pilot=()=>['Grimmel survey',studyKicker()+
 '<div class="revStats">'+[[2,'Villages'],[villages.flatMap(v=>v.lots).filter(s=>s.w).length,'Buildings'],[12,'km apart']].map(([num,title])=>'<div><b>'+num+'</b>'+title+'</div>').join('')+'</div>'+
 bar(btn('study','Republic','country'),btn('study','Regional road','area'))+
 btn('walkLocal','Walk between households','','Follow road')+btn('siteList','Local register','',studySites.size+' sites')+
 villages.map(v=>'<section class="villageGroup">'+cap(v.name)+btn('study',families[v.n]+' household','h'+v.n,'Property')+
 bar(btn('study','Village','v'+v.n),btn('study','Interior','i'+v.n))+btn('person','Household chart',profileId(families[v.n]))+'</section>').join('')+
 cap('Landmarks')+['grove','way7','way8','ravine'].map(id=>btn('site',siteName(siteById(id)),id,siteById(id).kind)).join('')+
 btn('study',pilot?'Hide draft survey':'Show draft survey',pilot?'off':'area')+
 surveyNote()+readBtn('Grimmel Republic')+readBtn('The Two Protagonists')+readBtn('Grimmel Civic Common')+readBtn('Great Earthquake of Grimmel 444 AGD')];
actions.study=t=>{
 if(t==='off'){pilot=false;roofOnly=false;stopWalk();if(page==='pilot')refresh();else openView('pilot');return}
 enableStudy();
 const n=Number(t.at(-1))||0;
 if(t==='country'||t==='area'){
  if(page!=='pilot')openView('pilot');else refresh();
  if(t==='country')focusPlace(keys['grimmel-republic']);else cameraMetres(origin,15400,6250);
  return
 }
 if(t[0]==='v'){openView('village',n);cameraMetres(homeAt(n),795,660);return}
 showSite(siteById('h'+n),t[0]==='i')
};
views.village=n=>{
 const v=villages[+n];
 return [v.name,studyKicker()+note('Select a plot on the map. Zoom closer or choose Enter building to inspect rooms.')+
 btn('study',families[n]+' household','h'+n)+btn('site',siteName(siteById('square'+n)),'square'+n)+
 bar(btn('study','Fit village','v'+n),btn('pilot','Survey'))+
 cap('Districts')+v.quarters.map((q,i)=>btn('localDistrict',q,n+'-'+i,v.lots.filter(s=>s.quarter===q).length+' sites')).join('')+
 cap('Streets')+v.streets.map((t,i)=>btn('localStreet',t,n+'-'+i,v.lots.filter(s=>s.row===i).length+' sites')).join('')+
 btn('walkLocal','Walk between households')+btn('study','Hide draft survey','off')]
};
const siteSearch=s=>normal([s.name,siteName(s),districtName(s),s.kind,s.quarter,s.street,s.id,siteNote(s)?.note].join(' '));
const localBtn=s=>btn('site',(siteNote(s)?.star?'★ ':'')+siteName(s),s.id,s.kind);
function localResults(q){
 if(q.length<2)return;
 const list=[...studySites.values()].filter(s=>siteSearch(s).includes(q));
 if(!list.length)return;
 if(!choices.querySelector('button'))choices.innerHTML='';
 $('hits').textContent+=' · '+list.length+' study sites';
 choices.insertAdjacentHTML('beforeend',list.slice(0,6).map(s=>btn('site',siteName(s),s.id,'Draft · '+districtName(s))).join('')+(list.length>6?btn('localSearch','All local results',q):''))
}
function siteMatches(){
 return [...studySites.values()].filter(s=>(!localGroup||s.quarter===localGroup||s.street===localGroup)&&(!localZone||districtName(s)===localZone)&&
 (!localFilter||localFilter==='star'&&siteNote(s)?.star||localFilter===s.kind)&&siteSearch(s).includes(normal(localTerm)))
}
function showSiteList(){
 const hits=siteMatches();
 requestPaint();$('siteMatches').innerHTML=note(hits.length+' study sites')+(hits.length?btn('fitLocal','Fit matching sites'):'')+
 hits.slice(0,localLimit).map(localBtn).join('')+(hits.length>localLimit?btn('moreLocal','Load more'):'')
}
views.siteList=()=>['Local register',studyKicker()+inp('siteQuery','Address, district or private note',localTerm,'search')+
 combo('siteZone','Area',[['','All areas'],...['West village','East village','Regional road'].map(n=>[n,n])],localZone)+
 combo('siteKind','Type',[['','All sites'],['star','Starred'],...[...new Set([...studySites.values()].map(s=>s.kind))].sort().map(n=>[n,n])],localFilter)+
 bar(btn('localSearch','Clear filters'),btn('pilot','Survey'))+'<div id="siteMatches"></div>',()=>{
  $('siteQuery').oninput=e=>{localTerm=e.target.value;localGroup='';localLimit=24;showSiteList()};
  $('siteZone').onchange=e=>{localZone=e.target.value;localGroup='';localLimit=24;showSiteList()};
  $('siteKind').onchange=e=>{localFilter=e.target.value;localLimit=24;showSiteList()};showSiteList()
 }];
function searchLocal(q,zone=''){
 localGroup=zone?q:'';localTerm=q;localZone=zone;localFilter='';localLimit=24;openView('siteList')
}
function pickSite(hit){
 if(!hit.site)return actions.study(hit.id);
 pickedRoom=hit.room?.[4]||'';
 openView('property',hit.id);
 if(!hit.room&&localScale()<2)focusSite(hit.site)
}
function hoverSite(hit,a,b){
 clearHover();ink.style.cursor='pointer';
 const t=$('tooltip');t.innerHTML=esc(hit.name)+'<small>'+esc(hit.room?.[4]||hit.site?.kind||'Village')+' · design study</small>';
 t.hidden=false;t.style.left=lim(a+14,5,W-t.offsetWidth-5)+'px';t.style.top=lim(b-t.offsetHeight-12,5,H-t.offsetHeight-5)+'px'
}
views.property=id=>{
 const s=siteById(id),v=villages[s.n],entry=siteNote(s);
 const profile=s.kind==='Household'?profileId(families[s.n]):-1;
 const rooms=s.w?roomPlan(s):[],room=rooms.find(r=>r[4]===pickedRoom);
 return [siteName(s),studyKicker()+
 note([s.kind,districtName(s),s.quarter].filter(Boolean).join(' · '))+
 (entry?.name?note('Original study name · '+s.name):'')+
 (v?bar(btn('study','Village','v'+s.n),btn('lotView','Property',id))+(s.w?btn('insideSite','Enter building',id,s.w+' × '+s.h+' m'):''):
 note(s.description)+btn('lotView','Locate landmark',id))+
 (room?'<div class="revBanner">'+esc(room[4])+' · '+((room[2]-room[0])*(room[3]-room[1])).toFixed(1)+' m²</div>':'')+
 (s.w?'<div class="roomChoices">'+rooms.map((r,i)=>'<button data-act="pickRoom" data-arg="'+i+'" '+(room===r?'aria-current="page"':'')+'>'+esc(r[4])+'</button>').join('')+'</div>'+btn('toggleRoof',roofOnly?'Enable cutaways':'Keep roofs on'):'')+
 (v?note('Plot · '+Math.round((s.r-s.l)*(s.b-s.t)).toLocaleString('en-US')+' m² · '+s.street):'')+
 bar(btn('walkHere','Walk here',id),btn('walkAway','Walk from here',id))+
 (profile>=0?btn('person','Household chart',profile)+readBtn(families[s.n]):'')+
 bar(btn('pilot','Survey'),btn('siteList','Register'))+btn('siteEvent','Pin a personal event',id)+
 cap('Private record')+inp('siteName','Local name',entry?.name||'')+
 '<label class="field">Notes<textarea id="siteNotes" maxlength="5000" rows="3">'+esc(entry?.note||'')+'</textarea></label>'+
 '<label class="checkrow"><input type="checkbox" id="siteStar" '+(entry?.star?'checked':'')+'>Star this site</label>'+
 btn('saveSite','Save local record',id)+'<p id="siteSaved" class="hot" role="status"></p>'+
 note('Save before leaving. Records travel in full backups. Names, floor plans and positions belong to this illustration.')+
 btn('study','Hide draft survey','off'),()=>{$('siteName').maxLength=72}]
};
Object.assign(actions,{
 site:id=>showSite(siteById(id)),localSearch:q=>searchLocal(q),moreLocal:()=>{localLimit+=24;showSiteList()},
 fitLocal:()=>{enableStudy();frame(siteMatches().map(s=>s.p),kmUnit*6100)},
 localDistrict:arg=>{const [n,i]=arg.split('-'),v=villages[n];searchLocal(v.quarters[i],v.name);actions.fitLocal()},
 localStreet:arg=>{const [n,i]=arg.split('-'),v=villages[n];searchLocal(v.streets[i],v.name);actions.fitLocal()},
 lotView:id=>{enableStudy();pickedRoom='';refresh();focusSite(siteById(id))},
 insideSite:id=>{enableStudy();roofOnly=false;pickedRoom='';refresh();focusSite(siteById(id),true)},
 pickRoom:i=>{const s=activeSite();if(!s)return;enableStudy();roofOnly=false;pickedRoom=roomPlan(s)[+i][4];refresh();focusSite(s,true)},
 toggleRoof:()=>{roofOnly=!roofOnly;pickedRoom='';refresh()},
 saveSite:id=>{
  const row={id,name:$('siteName').value.trim(),note:$('siteNotes').value,star:$('siteStar').checked};
  mergeFields(readFields([row]),true);refresh();$('siteSaved').textContent=fieldStored?'Saved locally.':'Session only. Export a backup.'
 },
 siteEvent:id=>{const s=siteById(id);openView('memory');setEventPoint(s.p.slice());$('memTitle').value=siteName(s)},
 walkHere:id=>{walkTo=id;if(walkFrom===id)walkFrom=id==='h0'?'h1':'h0';beginWalk()},
 walkAway:id=>{walkFrom=id;if(walkTo===id)walkTo=id==='h1'?'h0':'h1';beginWalk()}
});
function drawStudyLabels(s){
 if(exchangeActive()||page==='promenade'||page==='route'||page==='journey'||page==='probe'||page==='memory'||tool)return;
 if(s<340)for(const v of villages)ticket(homeAt(v.n),v.name,'study','v'+v.n,'#ffe6a2',v.n?'right':'left');
 if(s>37)for(const site of studySites.values())if(!isEstate(site)&&s<4500)ticket(site.p,siteName(site),'site',site.id,'#b8f0df');
 if(s>=340&&s<3300)for(const v of villages){
  const home=siteById('h'+v.n),square=siteById('square'+v.n);
  ticket(home.p,siteName(home),'site',home.id,'#ffdf98',v.n?'left':'right');
  ticket(square.p,siteName(square),'site',square.id,'#b7f4df',v.n?'right':'left');
  for(const site of v.lots)if(siteNote(site)?.star)ticket(site.p,siteName(site),'site',site.id,'#ffebac')
 }
 if(s>=340)$('tip').textContent=activeSite()&&isCutaway(activeSite())?'Floor plan · click a room':'Select a plot · zoom in to explore'
}
function stopWalk(){
 if(walkFrame)cancelAnimationFrame(walkFrame);walkFrame=0;
 if($('walkPlay'))$('walkPlay').textContent='Play'
}
function beginWalk(){
 stopWalk();enableStudy();walking=walkBetween(walkFrom,walkTo);travelled=0;walkFollow=false;
 openView('promenade');if(walking)actions.walkFit()
}
function walkPosition(){
 let done=0;
 for(let n=1;n<walking.pts.length;n++){
  const a=walking.pts[n-1],b=walking.pts[n],km=measurePath([a,b]);
  if(done+km>=travelled&&km)return along(a,b,(travelled-done)/km);
  done+=km
 }
 return walking.pts.at(-1)
}
function timeWalking(km){
 const minutes=Math.ceil(km/walkPace*60);
 return (minutes>=60?Math.floor(minutes/60)+' h ':'')+minutes%60+' min'
}
function updateWalk(km){
 travelled=lim(km,0,walking.km);
 const step=walking.steps.find(s=>s.end>travelled)||walking.steps.at(-1);
 $('walkRead').textContent=(travelled>=walking.km?'Arrived':step.name)+' · '+distance(travelled)+' / '+distance(walking.km);
 $('walkRange').value=Math.round(10000*travelled/walking.km);
 $('walkTime').textContent=timeWalking(travelled)+' elapsed · '+timeWalking(walking.km-travelled)+' left';
 if(walkFollow)glide(...walkPosition(),z,0);
 requestPaint()
}
function playWalk(){
 if(walkFrame){stopWalk();return}
 if(travelled>=walking.km)travelled=0;
 let last=performance.now();
 function tick(now){
  if(page!=='promenade'||!walking){stopWalk();return}
  const dt=lim((now-last)/1000,0,.18);last=now;
  updateWalk(travelled+walkPace*walkRate*dt/3600);
  if(travelled>=walking.km)stopWalk();else walkFrame=requestAnimationFrame(tick)
 }
 $('walkPlay').textContent='Pause';walkFrame=requestAnimationFrame(tick)
}
views.promenade=()=>{
 const sites=[...studySites.values()].map(s=>[s.id,siteName(s)+' · '+districtName(s)+(siteNote(s)?.name?' · '+s.name:'')]);
 return ['Walk the local roads',studyKicker()+combo('walkOrigin','From',sites,walkFrom)+combo('walkDestination','To',sites,walkTo)+
 bar(btn('reverseWalk','Reverse'),walking?btn('walkFit','Fit walk'):'')+
 (!walking?note('Choose two different sites.'):
 '<div class="yearPair">'+combo('walkingPace','Pace · km/h',[2,3,4,5,6].map(n=>[n,n]),walkPace)+combo('walkSpeed','Playback',[1,15,60,180,600].map(n=>[n,n+'×']),walkRate)+'</div>'+
 '<div class="travelRead"><output id="walkRead"></output><input type="range" id="walkRange" aria-label="Position along walk" min="0" max="10000"><small id="walkTime"></small></div>'+
 '<div class="skyNav"><button data-act="walkBack">−100 m</button><button id="walkPlay" data-act="playWalk">Play</button><button data-act="walkNext">+100 m</button></div>'+
 bar(btn('followWalk',walkFollow?'Stop following':'Follow walker'),btn('walkEnd','Arrive'))+
 note(distance(measurePath([siteById(walkFrom).p,siteById(walkTo).p]))+' straight line · '+timeWalking(walking.km)+' on foot without stops.')+
 btn('site','Visit destination',walkTo,siteName(siteById(walkTo)))+btn('traceWalk','Copy to route tracer')+
 cap('Directions')+walking.steps.map((s,i)=>btn('walkStep',s.name,i,distance(s.end-s.start))).join(''))+
 btn('pilot','Grimmel survey')+surveyNote(),()=>{
  $('walkOrigin').onchange=e=>{walkFrom=e.target.value;beginWalk()};
  $('walkDestination').onchange=e=>{walkTo=e.target.value;beginWalk()};
  if(!walking)return;
  $('walkPlay').textContent=walkFrame?'Pause':'Play';
  $('walkRange').oninput=e=>{stopWalk();updateWalk(walking.km*e.target.value/10000)};
  $('walkingPace').onchange=e=>{walkPace=+e.target.value;stopWalk();refresh()};
  $('walkSpeed').onchange=e=>walkRate=+e.target.value;updateWalk(travelled)
 }]
};
Object.assign(actions,{
 walkLocal:()=>{walkFrom='h0';walkTo='h1';beginWalk()},
 walkFit:()=>{if(walking){walkFollow=false;frame(walking.pts,kmUnit*26000);if(page==='promenade')refresh()}},
 playWalk,walkBack:()=>{stopWalk();updateWalk(travelled-.1)},walkNext:()=>{stopWalk();updateWalk(travelled+.1)},
 walkEnd:()=>{stopWalk();updateWalk(walking.km);cameraMetres(walkPosition(),155,135)},
 reverseWalk:()=>{[walkFrom,walkTo]=[walkTo,walkFrom];beginWalk()},
 walkStep:i=>{stopWalk();walkFollow=true;updateWalk(walking.steps[i].start);refresh();cameraMetres(walkPosition(),400,280,0)},
 followWalk:()=>{walkFollow=!walkFollow;if(walkFollow)cameraMetres(walkPosition(),470,340,0);refresh()},
 traceWalk:()=>{stopWalk();startCourse(walking.pts.map(p=>p.slice()),(siteName(siteById(walkFrom))+' → '+siteName(siteById(walkTo))).slice(0,96),walkPace*6)}
});
function drawPromenade(){
 if(page!=='promenade'||!walking)return;
 const c=base,p=walkPosition(),behind=[walking.pts[0]];let km=0;
 for(let i=1;i<walking.pts.length;i++){
  km+=measurePath([walking.pts[i-1],walking.pts[i]]);
  if(km>=travelled)break;behind.push(walking.pts[i])
 }
 c.save();
 for(const [pts,width,col]of [[walking.pts,6,'#332b22b9'],[walking.pts,3,'#ffdc86'],[[...behind,p],3.5,'#78e6d6']]){
  c.strokeStyle=col;c.lineWidth=width;c.stroke(draftPath(pts))
 }
 for(const [id,align]of [[walkFrom,'left'],[walkTo,'right']])ticket(siteById(id).p,siteName(siteById(id)),'site',id,'#fff0ad',align);
 const [a,b]=screen(p);disc(a,b,8,'#12292d');disc(a,b,5.5,'#abfff1');disc(a,b,2.5,'#135353');c.restore()
}
