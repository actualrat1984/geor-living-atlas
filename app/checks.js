// Findings carry evidence and navigation targets. Nothing in a review modifies
// the underlying register, articles, draft geometry or time intervals.
const reviewKey='geor.atlas.review.1';
let review={notes:[],limits:[]},reviewStored=true,findings=[],checkTerm='',checkGroup='',checkScope='open',checkLimit=30;
function readReview(data){
 if(data===undefined)return {notes:[],limits:[]};
 const unique=(a,validate)=>Array.isArray(a)&&new Set(a.map(r=>r?.id)).size===a.length&&a.every(r=>r&&typeof r.id==='string'&&r.id.length>0&&r.id.length<=200&&validate(r));
 if(!data||!unique(data.notes,r=>typeof r.text==='string'&&r.text.length<=1500&&typeof r.checked==='boolean')||
 !unique(data.limits,r=>Number.isInteger(r.days)&&r.days>=1&&r.days<=1000000))throw Error('Invalid review data');
 return {notes:data.notes.map(({id,text,checked})=>({id,text,checked})),limits:data.limits.map(({id,days})=>({id,days}))}
}
function initReview(){
 try{review=readReview(JSON.parse(localStorage.getItem(reviewKey)||'{"notes":[],"limits":[]}'))}catch{reviewStored=false}
}
function saveReview(){try{localStorage.setItem(reviewKey,JSON.stringify(review));reviewStored=true}catch{reviewStored=false}}
function mergedReview(data,replace){
 return {notes:mergedRows(review.notes,data.notes,replace),limits:mergedRows(review.limits,data.limits,replace)}
}
function mergeReview(data,replace){review=mergedReview(data,replace);saveReview()}
function reviewID(values){
 // Stable across list sorting. Include the evidence so changed inputs reopen.
 let a=2166136261,b=52711;
 for(const c of JSON.stringify(values)){a=Math.imul(a^c.codePointAt(0),16777619);b=Math.imul(b+c.codePointAt(0),65599)}
 return 'check-'+(a>>>0).toString(36)+'-'+(b>>>0).toString(36)
}
function registerOwner(p,layer){
 const k=owner(earth,(p[0]-ox)/ux,(p[1]-oy)/uy);
 if(layer==='below')return 0;
 if(layer==='sky')return sky.has(k)?k:0;
 if(layer==='surface'&&sky.has(k))return eth.has(k)?orion:0;
 return k
}
function cityParent(i){
 const key=docs[i]?.text.match(/\bis a city of\s*\**\[\[([^\]|#]+)/i)?.[1];
 const j=docs[i]?.links[key];
 return j>=0&&docs[j].cat==='Nations'?j:-1
}
const tierMismatch=(k,l)=>k&&(l==='sky'&&!sky.has(k)||l==='surface'&&sky.has(k));
function checkDrafts(rows){
 const out=[],pinc=keys['pinc-republic'];
 for(const [i,d] of rows.entries()){
  const add=(group,title,detail,other=null,links={})=>out.push({group,title,detail,edits:other?[d,other]:[d],...links});
  const doc=Object.hasOwn(byUid,d.uid)?byUid[d.uid]:-1;
  if(d.uid&&doc<0)add('Links','Missing article · '+d.name,'The selected article ID is absent from this book. Reconnect it in the editor.');
  const fault=geometryError(d);
  if(fault)add('Geometry',d.name,fault);
  if(d.end< -15000||d.start>610)add('Dates',d.name+' · outside calendar',spanLabel(d)+' falls outside the interactive years.');
  if((tierMismatch(d.target,d.layer)||d.type==='Merge'&&tierMismatch(d.source,d.layer))&&
   ![...lineTypes,'Border vertex','Country'].includes(d.type))add('Layers',d.name+' · elevation mismatch','The assigned territory and the draft use different elevations.');
  if(d.target&&[...draftPoints,'County'].includes(d.type)&&d.layer!=='below'){
   const where=d.xy.find(p=>registerOwner(p,d.layer)!==d.target);
   if(where){
    const k=registerOwner(where,d.layer);
    add('Placement',d.name+' · check parent','Assigned to '+parts[d.target].name+'. The 597 AGD reference at a vertex shows '+(k?parts[k].name:'no verified owner')+'. Check dated changes before deciding.',null,{places:[d.target,...(k?[k]:[])],point:where})
   }
  }
  if(d.type==='City'&&doc>=0&&d.target){
   const j=cityParent(doc);
   if(j>=0&&docs[j].places?.length&&!docs[j].places.some(k=>parts[k].nation===parts[d.target].nation))
    add('Placement',d.name+' · city article differs',docs[doc].name+' names '+docs[j].name+' as its parent. This draft uses '+parts[d.target].name+'.',null,{articles:[doc,j],places:[d.target]})
  }
  if(d.type==='Enclave'&&d.layer==='surface'){
   const hosts=new Set(surveyLine([...d.xy,d.xy[0]]).runs.map(s=>s.id));
   if(hosts.size!==1||![...hosts][0]?.startsWith('p'))add('Enclaves',d.name+' · check enclosure','A single 597 AGD regional host could not be verified along the entire perimeter. Review crossings and any dated changes.');
  }
  if(compatibleLayers(d.layer,'surface')&&((d.type==='Merge'&&d.source===pinc)||(areaTypes.includes(d.type)&&d.type!=='County'&&polygonHas(d.xy,mark(pinc))&&d.target!==pinc)))
   add('Enclaves',d.name+' · Pinc affected','The change covers the reference point of the Pinc enclave or merges its territory. Verify the intended year and ownership.',null,{places:[pinc],point:mark(pinc)});
  for(const b of rows.slice(i+1)){
   if(d.start>b.end||b.start>d.end||!compatibleLayers(d.layer,b.layer))continue;
   const both=spanLabel({start:Math.max(d.start,b.start),end:Math.min(d.end,b.end)});
   if(areaTypes.includes(d.type)&&areaTypes.includes(b.type)&&conflict(d,b))
    add('Geometry',d.name+' / '+b.name,'Draft interiors overlap during '+both+'. Check the intended ownership or subdivision.',b);
   if(d.type==='Affiliation'&&b.type===d.type&&d.target===b.target&&d.affiliation!==b.affiliation&&![d.affiliation,b.affiliation].includes('custom'))
    add('Dates',parts[d.target].name+' · competing affiliations','Membership and independence both apply during '+both+'.',b);
   if(d.type==='Merge'&&b.type===d.type&&(d.source===b.source||d.target===b.source||d.source===b.target))
    add('Dates',d.name+' / '+b.name,'Merges share a source or form a chain during '+both+'. Check which territory should remain.',b);
   if(d.type===b.type&&draftPoints.includes(d.type)&&(normal(d.name)&&normal(d.name)===normal(b.name)||d.uid&&d.uid===b.uid))
    add('Duplicates',d.name+' / '+b.name,'Same feature name or article during '+both+'. The pins are '+distance(measurePath([d.xy[0],b.xy[0]]))+' apart.',b)
  }
 }
 return out
}
function draftIssues(){return checkDrafts(currentDrafts()).map(r=>[drafts.indexOf(r.edits[0]),r.title+' · '+r.detail])}
const limitFor=r=>review.limits.find(x=>x.id===r.id)?.days;
function routeBudget(r,days=limitFor(r)){
 const km=measurePath(r.pts),need=Math.ceil(km/r.pace);
 return {km,need,days,short:days?Math.max(0,need-days):0}
}
function collectChecks(){
 const live=currentDrafts(),list=checkDrafts(live);
 function add(group,title,detail,links={}){list.push({group,title,detail,...links})}
 for(const [k,j]of book.issues){
  const i=meta(k).doc;
  add('Borders',parts[k].name+' / '+docs[j].name,'The border list has a reference without a shared edge in the 597 AGD mesh. Check alternate names, corners and elevation.',{places:[k,...(docs[j].places||[]).filter(a=>earth.shapes[a])],articles:[i,j].filter(a=>a>=0)})
 }
 for(const k of regions){
  if(priorAffiliation[k]==='inferred')add('Membership',parts[k].name,'The original imperial membership is inferred. A draft cannot confirm it as a source fact.',{places:[k]});
  if(parts[k].review)add('Ownership',parts[k].name,'The source register marks ownership for review.',{places:[k]})
 }
 for(const [i,d] of docs.entries())if(d.path.includes('/Cities/')&&!anchors.some(a=>a[0]===i)&&!live.some(v=>['City','Site','Port'].includes(v.type)&&v.uid===d.uid)){
  const parent=cityParent(i),ks=docs[parent]?.places?.filter(k=>earth.shapes[k])||[];
  add('Coordinates',d.name+' · city location','No article-linked position was found in the map label index or current city, port or site drafts. Choose a position only with supporting evidence.',{articles:[i,...(parent>=0?[parent]:[])],places:ks,city:i})
 }
 const titles=new Map();
 for(const [i,d]of docs.entries()){
  const name=d.name;if(!titles.has(name))titles.set(name,[]);titles.get(name).push(i)
 }
 for(const [name,ids]of titles)if(ids.length>1)add('Duplicates',name,ids.length+' articles have this exact title. Verify their paths before linking. They can represent different entities.',{articles:ids});
 for(const r of linkCases)if(privateTarget(r)<0)add('Links',r.key+' · '+docs[byUid[r.source]].name,r.missing?'No destination was resolved in the book.':'Multiple destinations share this name or alias.',{link:r.n,articles:[byUid[r.source]]});
 for(const e of memories){
  const i=Object.hasOwn(byUid,e.uid)?byUid[e.uid]:-1;
  const birth=i>=0?lifeBirth(i):null;
  if(e.uid&&i<0)add('Links',e.title,'The linked event article is absent from the current book.',{event:e});
  if(birth&&e.end<birth.start)add('Dates',e.title+' · before birth','This entry ends in '+dateName(e.end)+'. '+docs[i].name+' has a birth reference at '+spanLabel(birth)+'. A retrospective reference may be intentional.',{event:e,articles:[i]})
 }
 for(const route of routes){
  const b=routeBudget(route);
  if(b.short)add('Travel',route.title+' · '+b.short+' days over',distance(b.km)+' at '+route.pace+' km/day needs '+b.need+' whole days. The saved allowance is '+b.days+' days. The check assumes steady progress along the sketch.',{route})
 }
 for(const r of list){
  r.edits??=[];r.places??=[];r.articles??=[];
  r.id=reviewID([r.group,r.title,r.detail,r.edits.map(d=>d.id),r.places.map(k=>parts[k].id),r.articles.map(i=>docs[i].uid),r.event,r.route?.id,r.link!==undefined?linkCases[r.link].key:''])
 }
 return list.sort((a,b)=>Number(!!(b.edits.length||b.event||b.route))-Number(!!(a.edits.length||a.event||a.route)))
}
const noteFor=r=>review.notes.find(n=>n.id===r.id);
const checkPoints=r=>[...(r.point?[r.point]:[]),...r.edits.flatMap(editCoords),...r.places.map(mark),...(r.event?.point?[r.event.point]:[]),...(r.route?.pts||[])];
const checkOwn=r=>!!(r.edits.length||r.event||r.route);
function refreshList(){
 const done=new Set(review.notes.filter(n=>n.checked).map(n=>n.id)),term=normal(checkTerm);
 const hits=findings.filter(r=>(!checkGroup||checkGroup===r.group)&&
  (checkScope==='all'||checkScope==='mine'&&checkOwn(r)||checkScope==='open'&&!done.has(r.id)||checkScope==='checked'&&done.has(r.id))&&
  (!term||normal([r.title,r.detail,r.group,...r.articles.map(i=>docs[i].path),...r.edits.map(d=>d.name),noteFor(r)?.text||''].join(' ')).includes(term)));
 $('checkRows').innerHTML=note(hits.length+' matching findings')+hits.slice(0,checkLimit).map(r=>
  '<button class="wide checkRow" data-act="finding" data-arg="'+r.id+'"><small>'+esc(r.group)+(done.has(r.id)?' · Reviewed':checkOwn(r)?' · My work':'')+'</small><span>'+esc(r.title)+'</span></button>').join('')+
 (hits.length>checkLimit?btn('moreChecks','Show more'):'')+(!hits.length?note('No findings match these filters.'):'')
}
views.audit=()=>{
 findings=collectChecks();const groups=new Map();
 for(const r of findings)groups.set(r.group,1+(groups.get(r.group)||0));
 if(!groups.has(checkGroup))checkGroup='';
 const checked=findings.filter(r=>noteFor(r)?.checked).length;
 return ['Consistency report',
 '<div class="revStats">'+[[findings.length-checked,'Open'],[findings.filter(checkOwn).length,'My work'],[checked,'Reviewed']].map(([n,t])=>'<div><b>'+n+'</b>'+t+'</div>').join('')+'</div>'+
 note('These are review candidates. Open a finding to inspect the evidence, locate it or add a private note.')+
 bar(btn('deadlines','Travel times'),btn('legacyChecks','Source notes'))+btn('auditFile','Export report','',findings.length+' findings')+
 inp('checkTerm','Find by name, path or note',checkTerm,'search')+
 combo('checkGroup','Check',[['','All checks'],...[...groups].sort().map(([k,n])=>[k,k+' · '+n])],checkGroup)+
 '<div class="profileTabs reviewTabs">'+[['open','Open'],['mine','My work'],['checked','Reviewed'],['all','All']].map(([k,t])=>'<button data-act="checkScope" data-arg="'+k+'" '+(checkScope===k?'aria-current="page"':'')+'>'+t+'</button>').join('')+'</div>'+
 '<div id="checkRows"></div>'+btn('backup','Backup & restore'),()=>{
 $('checkTerm').oninput=e=>{checkTerm=e.target.value;checkLimit=30;refreshList()};
 $('checkGroup').onchange=e=>{checkGroup=e.target.value;checkLimit=30;refreshList()};refreshList()
 }]
};
views.finding=value=>{
 const r=findings.find(f=>f.id===value);if(!r)return ['Finding unavailable',btn('audit','Run checks')];
 const n=noteFor(r),points=checkPoints(r),k=r.places[0],j=r.articles.at(-1);
 return [r.title,cap(r.group+(n?.checked?' · Reviewed':' · Open'))+note(r.detail)+
 (points.length?btn('focusCheck','Show on map',value):'')+
 (r.link!==undefined?btn('caseFile','Review this link',r.link):'')+
 (r.city!==undefined?btn('placeCity','Draft city location',value):'')+
 (r.event?btn('episode','Inspect event',r.event.id):'')+
 (r.route?btn('deadlines','Check route timing',routes.indexOf(r.route)):'')+
 r.edits.map(d=>btn('revision',d.name,drafts.indexOf(d),d.type)).join('')+
 r.places.map(a=>btn('place',parts[a].name,a,meta(a).layer)).join('')+
 (r.group==='Borders'&&k&&j>=0&&meta(k).doc>=0?note(excerpt(sourceLine(meta(k).doc,j))):'')+
 r.articles.map(pathBtn).join('')+
 '<label class="field">Private review note<textarea id="reviewText" rows="3" maxlength="1500">'+esc(n?.text||'')+'</textarea></label>'+
 bar(btn('saveCheck','Save note',value),btn('markCheck',n?.checked?'Reopen':'Mark reviewed',value))+
 '<p id="checkStatus" class="hot" role="status"></p>'+btn('audit','Return to checks'),()=>{if(points.length)focusCheck(r)}]
};
function focusCheck(r){
 setMode('political');setStrata(r.edits[0]?.layer||'combined');
 frame(checkPoints(r),fit*90);requestPaint()
}
function paintCheck(){
 if(page!=='finding')return;
 const r=findings.find(f=>f.id===pageArgs[1]);if(!r)return;
 base.save();base.setLineDash([6,4]);
 if(r.route||r.edits.length)for(const d of r.route?[{xy:r.route.pts}]:r.edits){
  const path=draftPath(d.xy,areaTypes.includes(d.type));base.lineWidth=2.5;base.strokeStyle='#ffcb78';base.stroke(path)
 }
 base.setLineDash([]);
 for(const [i,k]of r.places.entries()){
  const color=i?'#83f0d4':'#ffda87',path=earth.shapes[k];
  const [u,v]=screen([ox,oy]);base.save();base.translate(u,v);base.scale(ux*z,uy*z);
  base.fillStyle=color+'70';base.fill(new Path2D(path.d),'evenodd');base.restore();
  ticket(mark(k),parts[k].name,'place',k,color)
 }
 for(const [p,title]of [...r.edits.filter(d=>d.xy.length).map(d=>[d.xy[0],d.name]),[r.event?.point,r.event?.title],[r.point,'Check here']])if(p)ticket(p,title,'noop','','#ffcf8b');
 base.restore()
}
function storeCheck(i,toggle){
 const r=findings.find(f=>f.id===i);if(!r)return;
 const n=noteFor(r)||{id:r.id,checked:false};
 n.text=$('reviewText').value.slice(0,1500);if(toggle)n.checked=!n.checked;
 if(!n.checked&&!n.text.trim())review.notes=review.notes.filter(x=>x.id!==r.id);
 else if(!review.notes.includes(n))review.notes.push(n);
 saveReview();
 if(toggle)refresh();
 $('checkStatus').textContent=reviewStored?'Saved locally.':'Session only. Export a backup.'
}
views.deadlines=arg=>{
 const idx=Math.max(0,Number(arg)||0),r=routes[idx];
 if(!r)return ['Travel times',note('Save a route in the tracer to check a travel deadline.')+btn('route','Trace a route')];
 const {km,need,days}=routeBudget(r);
 return ['Travel times',combo('timedRoute','Saved route',routes.map((v,i)=>[i,v.title]),idx)+
 note(distance(km)+' · '+r.pace+' km/day · '+need+' whole days at this pace.')+
 inp('allowedDays','Available days',days||need,'number')+'<div id="budgetRead" role="status"></div>'+
 bar(btn('setLimit','Save deadline',idx),btn('clearLimit','Remove',idx))+
 '<p id="budgetStatus" role="status"></p>'+btn('openRoute','Inspect route',idx)+btn('audit','Consistency report')+
 note('Uses the printed map scale and the saved pace. Stops, delays and terrain are excluded. A year has 480 days.'),()=>{
  $('timedRoute').onchange=e=>{pageArgs[1]=e.target.value;refresh()};
  const show=()=>{
   const days=$('allowedDays').valueAsNumber;
   $('budgetRead').innerHTML='<div class="revBanner">'+(!validDays(days)?'Enter 1 to 1,000,000 whole days.':(need>days?(need-days)+' days over':(days-need)+' days to spare')+' · '+(km/days).toFixed(2)+' km/day required')+'</div>'
  };
  $('allowedDays').oninput=show;show()
 }]
};
const validDays=d=>Number.isInteger(d)&&d>0&&d<=1000000;
function setDeadline(i,remove){
 const id=routes[i].id,days=$('allowedDays').valueAsNumber;
 if(!remove&&!validDays(days))return;
 review.limits=review.limits.filter(r=>r.id!==id);if(!remove)review.limits.push({id,days});
 saveReview();refresh();$('budgetStatus').textContent=reviewStored?(remove?'Deadline removed.':'Deadline saved.'):'Session only. Export a backup.'
}
function reportData(){
 const items=collectChecks();
 return {...legacyReport(),schema:'geor-review-2',findings:items.map(r=>({
  id:r.id,group:r.group,title:r.title,detail:r.detail,places:r.places.map(k=>parts[k].id),
  articles:r.articles.map(i=>docs[i].path),drafts:r.edits.map(d=>d.id),event:r.event?.id,route:r.route?.id,
  reviewed:noteFor(r)?.checked||false,note:noteFor(r)?.text||''
 }))}
}
Object.assign(actions,{
 auditFile:()=>writeFile('geor-review.json',reportData()),
 moreChecks:()=>{checkLimit+=30;refreshList()},checkScope:t=>{checkScope=t;checkLimit=30;refresh()},
 focusCheck:i=>focusCheck(findings.find(f=>f.id===i)),saveCheck:i=>storeCheck(i,false),markCheck:i=>storeCheck(i,true),
 setLimit:i=>setDeadline(i,false),clearLimit:i=>setDeadline(i,true),
 placeCity:i=>{
  const r=findings.find(f=>f.id===i),doc=docs[r.city],k=r.places.length===1?r.places[0]:0;
  if(sketch.length&&!confirm('Replace the unfinished sketch?'))return;
  resetSketch();form={name:doc.name,type:'City',uid:doc.uid,target:k,layer:sky.has(k)?'sky':'surface'};
  openView('editor');beginSketch(false);toast('Choose a location on the map. Review the parent before saving.')
 }
});
