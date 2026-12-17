// Local backup is explicit. Never overwrite saved work merely by choosing a file.
const bookmarkKey='geor.atlas.views.1';
let bookmarks=[],bookmarkStored=true,incoming=null,backupStatus='';
function validList(list,validate){
 return Array.isArray(list)&&list.every(validate)&&new Set(list.map(row=>row.id)).size===list.length
}
function validBookmark(v){
 return v&&(v.markers===undefined||typeof v.markers==='boolean')&&(v.past===undefined||v.mode==='history'&&validPast9(v.past))&&typeof v.name==='string'&&v.name.length<=96&&typeof v.id==='string'&&v.id.length>0&&v.id.length<=96&&Number.isFinite(v.u)&&Number.isFinite(v.v)&&v.v>=0&&v.v<=PH&&Number.isFinite(v.zoom)&&v.zoom>=.999&&v.zoom<=limit+1&&Number.isInteger(v.year)&&v.year>=-15000&&v.year<=610&&Object.hasOwn(names,v.layer)&&Object.hasOwn(modes,v.mode)&&typeof v.subject==='string'&&(v.council===undefined||validCouncil(v.council))&&(v.compare===undefined||typeof v.compare==='string')&&(v.sky===undefined||validSky(v.sky))
}
function initBookmarks(){
 try{const list=JSON.parse(localStorage.getItem(bookmarkKey)||'[]');if(Array.isArray(list)&&list.every(validBookmark))bookmarks=list;else bookmarkStored=false}catch{bookmarkStored=false}
}
function saveBookmarks(){try{localStorage.setItem(bookmarkKey,JSON.stringify(bookmarks));bookmarkStored=true}catch{bookmarkStored=false}}
function snapshot(name){
 const [u,v]=centre();
 return {id:crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),name:name.slice(0,96),u:wrap(u),v,zoom:z/fit,year,layer:strata,mode:mode==='links'?'political':mode,subject:docs[subject]?.uid||'',compare:docs[compareSubject]?.uid||'',...(mode==='hierarchy'?{council:{...council}}:{}),rank:rankFilter,imperial,art,pilot,roofOnly,markers,grid:gridMode,labels:worldNames,...(mode==='stars'?{sky:skySnapshot()}:{})}
}
function loadView(i){
 const v=bookmarks[i];if(!validBookmark(v))return;
 closePanel();setYear(v.year);setStrata(v.layer);setMode(v.mode);

 subject=Object.hasOwn(byUid,v.subject)?byUid[v.subject]:-1;
 compareSubject=subject>=0&&v.compare!==v.subject&&Object.hasOwn(byUid,v.compare)?byUid[v.compare]:-1;
 if(v.mode==='hierarchy'&&validCouncil(v.council))council={...v.council};
 rankFilter=ranks.includes(v.rank)?v.rank:'';
 changeEmpire(v.imperial===true);art=v.art!==false;pressed('borders',art);pilot=v.pilot===true;roofOnly=v.roofOnly===true;
 markers=v.markers!==false;pressed('names',markers);
 gridMode=typeof v.grid==='boolean'?v.grid:null;worldNames=v.labels!==false;
 if(v.past){restore9(v.past);glide(v.u,v.v,fit*v.zoom,0);return}
 if(v.mode==='stars'){glide(v.u,v.v,fit*v.zoom,0);restoreSky(v.sky)}
 else glide(v.u,v.v,fit*v.zoom);requestPaint()
}
function viewSummary(v){
 const kind=v.past?'Historical atlas':v.sky?skyTabs[savedSkyTab(v.sky)]:names[v.layer];
 return kind+' · '+dateName(v.year)
}
function showViews(){
 const q=normal($('viewFilter').value);
 $('viewList').innerHTML=bookmarks.map((v,i)=>{
  const summary=viewSummary(v);
  if(!normal(v.name+' '+summary).includes(q))return '';
  return '<div class="bm">'+btn('visit',v.name,i,summary)+
   '<button data-act="renameView" data-arg="'+i+'" aria-label="Rename '+esc(v.name)+'">Rename</button>'+
   '<button data-act="forget" data-arg="'+i+'" aria-label="Delete '+esc(v.name)+'" title="Delete saved view">×</button></div>'
 }).join('')||note(bookmarks.length?'No matching views.':'No saved views yet.')
}
views.bookmarks=()=>{
 const n=worldAt(...centre()),k=resolve(...local(W/2,H/2));
 const title=(k?parts[k].name:n?areaName(n):levels[level()])+' · '+dateName(year);
 return ['Saved views',note('Save a location with its zoom, elevation, year, map mode and grid. Journeys and temporary link highlights are excluded.')+
 inp('newView','Name',title)+btn('bookmark','Save this view')+
 cap('My views · '+bookmarks.length)+inp('viewFilter','Filter by name, view or year','','search')+'<div id="viewList"></div>'+
 '<p class="muted" id="viewStatus" role="status">'+(bookmarkStored?'Saved on this device.':'Session only. Export before closing.')+'</p>'+btn('backup','Backup & restore'),()=>{
  $('newView').maxLength=96;
  $('newView').onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)actions.bookmark()};
  $('viewFilter').oninput=()=>{
   showViews();
   if(W<=760)$('viewFilter').scrollIntoView({block:'center'})
  };
  showViews()
 }]
};
actions.renameView=i=>{
 showViews();
 const view=bookmarks[i],btnEl=$('viewList')?.querySelector('[data-act=renameView][data-arg="'+i+'"]');
 if(!view||!btnEl)return;
 const row=btnEl.parentElement;
 row.className='renameForm';
 row.innerHTML=inp('renameViewInput','Rename saved view',view.name)+bar(btn('applyViewName','Save name',i),btn('cancelViewName','Cancel'));
 const input=$('renameViewInput');input.maxLength=96;input.focus();input.select();
 input.onkeydown=e=>{
  if(e.isComposing||!['Enter','Escape'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();
  if(e.key==='Escape')showViews();else actions.applyViewName(i)
 };
};
actions.applyViewName=i=>{
 const input=$('renameViewInput'),name=input.value.trim().slice(0,96);
 if(!name){$('viewStatus').textContent='Enter a name.';input.focus();return}
 bookmarks[i].name=name;saveBookmarks();showViews();
 $('viewStatus').textContent=bookmarkStored?'Renamed to '+name+'.':'Session only. Export before closing.'
};
actions.cancelViewName=showViews;
const backupObject=()=>({format:'geor-backup-1',records,world:cards,views:bookmarks,drafts,routes,events:memories,shelf,review,fieldNotes,manifests,itineraries:personal10,studio:Studio.backup()});
function validBundle(v){
 if(!v||v.format!=='geor-backup-1'||!v.records||Array.isArray(v.records)||typeof v.records!=='object'||!validJournal(v.drafts)||!validList(v.views,validBookmark))throw Error('Unsupported archive');
 if(v.routes!==undefined&&!validList(v.routes,validRoute))throw Error('Invalid saved route');
 if(v.events!==undefined&&!validMemories(v.events))throw Error('Invalid personal event');
 const cleanRecords=checkedRecords(v.records);
 return {studio:v.studio===undefined?null:Studio.check(v.studio),itineraries:readPaths10(v.itineraries),records:cleanRecords,world:readCards(v.world),views:v.views,drafts:v.drafts,routes:v.routes||[],events:v.events||[],review:readReview(v.review),fieldNotes:readFields(v.fieldNotes),manifests:readManifests(v.manifests),shelf:checkShelf(v.shelf===undefined?{stars:[],choices:[]}:v.shelf)}
}
const bundleStats=v=>[Object.keys(v.records).length+' nation records',Object.keys(v.world).length+' world records',v.drafts.length+' edits',v.views.length+' saved views',v.routes.length+' saved routes',v.events.length+' personal events',v.shelf.stars.length+' saved articles',v.shelf.choices.length+' link choices',v.review.notes.length+' review notes',v.review.limits.length+' travel deadlines',v.fieldNotes.length+' Grimmel records',v.manifests.length+' travel plans',v.itineraries.length+' character journeys',(v.studio?.cursor||0)+' Studio operations'].join(' · ');
function mergedRows(local,rows,replace,key=r=>r.id){
 const result=new Map(local.map(r=>[key(r),r]));
 for(const row of rows)if(replace||!result.has(key(row)))result.set(key(row),row);
 return [...result.values()]
}
// Stage the entire merge before writing. Only touch changed categories.
// localStorage has no transactions, so keep the original bytes until all writes succeed.
function storeChanges(changes){
 const written=[];
 try{
  const pending=changes.map(([key,,value])=>[key,localStorage.getItem(key),JSON.stringify(value)]);
  // Release space before growing other categories.
  const delta=([key,old,value])=>value.length-(old?.length||0);
  for(const [key,old,value] of pending.sort((a,b)=>delta(a)-delta(b))){
   localStorage.setItem(key,value);
   written.push([key,old])
  }
  return true
 }catch{
  let restored=true;
  for(const [key,old] of written.reverse()){
   try{if(old===null)localStorage.removeItem(key);else localStorage.setItem(key,old)}
   catch{restored=false}
  }
  backupStatus=restored?'Could not save the merge. No changes applied. Free up browser storage and retry, or load for this session.':
   'Storage failed during recovery. Some saved categories may have changed. Download your current backup before reloading.';
  return false
 }
}
function combineBundle(v,replace,session=false){
 const next=mergedJournal(v.drafts);if(!next)throw Error('Conflicting revision history');
 const joined=(local,rows)=>{
  const result=Object.assign(Object.create(null),local);
  for(const [key,value] of Object.entries(rows))if(replace||!Object.hasOwn(result,key))result[key]=value;
  return result
 };
 const changes=[
  [storeKey,records,joined(records,v.records),value=>{records=value},ok=>{stored=ok}],
  [worldKey,cards,joined(cards,v.world),value=>{cards=value},ok=>{worldStored=ok}],
  [journalKey,drafts,next,value=>{drafts=value;redo=[]},ok=>{savedDraft=ok}],
  [bookmarkKey,bookmarks,mergedRows(bookmarks,v.views,false),value=>{bookmarks=value},ok=>{bookmarkStored=ok}],
  [traceStore,routes,mergedRows(routes,v.routes,false),value=>{routes=value},ok=>{routesStored=ok}],
  [memoryKey,memories,mergedRows(memories,v.events,replace),value=>{memories=value},ok=>{eventsStored=ok}],
  [shelfKey,shelf,mergedShelf(v.shelf,replace),value=>{shelf=value},ok=>{shelfStored=ok}],
  [reviewKey,review,mergedReview(v.review,replace),value=>{review=value},ok=>{reviewStored=ok}],
  [localKey,fieldNotes,mergedRows(fieldNotes,v.fieldNotes,replace),value=>{fieldNotes=value},ok=>{fieldStored=ok}],
  [store10,personal10,mergedRows(personal10,v.itineraries,replace),v=>{personal10=v},ok=>{stored10=ok}],
  [freightKey,manifests,mergedRows(manifests,v.manifests,replace),value=>{manifests=value},ok=>{freightStored=ok}]
 ].filter(([,old,value])=>JSON.stringify(old)!==JSON.stringify(value));
 if(!session&&!storeChanges(changes))return false;
 Studio.importBackup(v.studio,replace,session);
 for(const [,,value,apply,setStored] of changes){
  // Apply only after the last write succeeded or the user chose session mode.
  apply(value);setStored(!session)
 }
 indexWorld();applyVertices();return true
}
// Show exactly which categories can replace local data before a merge.
function replacementSummary(v){
 const overlapping=(local,rows,key=r=>r.id)=>{
  const ids=new Set(local.map(key));return rows.filter(row=>ids.has(key(row))).length
 };
 const matches=[
  ['nation records',Object.keys(v.records).filter(k=>Object.hasOwn(records,k)).length],
  ['world records',Object.keys(v.world).filter(k=>Object.hasOwn(cards,k)).length],
  ['personal events',overlapping(memories,v.events)],['link choices',overlapping(shelf.choices,v.shelf.choices,shelfId)],
  ['review notes',overlapping(review.notes,v.review.notes)],['deadlines',overlapping(review.limits,v.review.limits)],
  ['Grimmel records',overlapping(fieldNotes,v.fieldNotes)],['character journeys',overlapping(personal10,v.itineraries)],['travel plans',overlapping(manifests,v.manifests)]
 ].filter(([,n])=>n);
 return matches.length?'Matching local entries · '+matches.map(([label,n])=>n+' '+label).join(' · '):'No local entries would be replaced.'
}
let backupRead=0,failedPolicy=null;
actions.fullBackup=()=>{guide.close();openView('backup')};
views.backup=()=>['Backup & restore',note('A single JSON file holds your changes. It excludes map artwork and vault text.')+
 cap('This device')+note(bundleStats(backupObject()))+
 (!(stored&&worldStored&&bookmarkStored&&savedDraft&&routesStored&&eventsStored&&shelfStored&&reviewStored&&fieldStored&&freightStored&&stored10)?note('Some changes are session only. Export before closing.'):'')+
 btn('everything','Download full backup')+
 btn('pickBackup','Choose full backup')+'<input type="file" accept=".json,application/json" id="bundleFile" hidden>'+
 '<p role="status">'+esc(backupStatus)+'</p>'+
 (incoming?cap('File contents')+note(bundleStats(incoming))+note(replacementSummary(incoming))+note('Both choices add missing items. Replace updates matching records. Replace also replaces a matching Studio project. Existing saved routes and views keep their original versions.')+
 btn('merge','Add missing only','add')+btn('merge','Replace matching records','replace')+
 (failedPolicy?btn('sessionMerge','Load for this session',failedPolicy,failedPolicy==='replace'?'Replace matches':'Add missing only'):'')+btn('discard','Cancel'):'')+
 cap('Molds')+note('Borders applied from the Mold Editor are local changes: they are included in the full backup above.')+
 btn('moldFile','Apply mold file','','Saved by the Mold Editor')+btn('moldUndo','Undo last applied mold')+
 cap('Previous editions')+note('Use the book for earlier nation exports.')+
 bar(btn('guidebook','Book')),()=>{
 $('bundleFile').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  const read=++backupRead;
  incoming=null;failedPolicy=null;backupStatus='Checking backup…';refresh();
  try{
   if(f.size>64000000)throw Error();
   const text=await f.text();
   if(read!==backupRead)return;
   const checked=validBundle(JSON.parse(text));
   if(!mergedJournal(checked.drafts))backupStatus='Conflicting revision history. Local data unchanged.';
   else{incoming=checked;backupStatus='File checked. Choose how to merge.'}
  }catch{
   if(read!==backupRead)return;
   backupStatus='Could not validate that backup. No changes applied.'
  }finally{e.target.value=''}
  if(page==='backup')refresh()
 }
}];
Object.assign(actions,{
 bookmark:()=>{const v=snapshot($('newView').value.trim()||'Saved view');if(!validBookmark(v))return;bookmarks.unshift(v);saveBookmarks();refresh()},
 visit:i=>loadView(+i),forget:i=>{if(confirm('Delete this saved view?')){bookmarks.splice(+i,1);saveBookmarks();refresh()}},
 everything:()=>writeFile('Geor-backup.json',backupObject()),pickBackup:()=>$('bundleFile').click(),
 merge:choice=>finishMerge(choice,false),
 sessionMerge:choice=>{if(choice===failedPolicy)finishMerge(choice,true)},
 discard:()=>{backupRead++;incoming=null;failedPolicy=null;backupStatus='';refresh()}
});

function finishMerge(choice,session){
 if(!incoming)return;
 if(choice==='replace'&&!confirm('Replace matching local records with the ones in this file?'))return;
 if(!mergedJournal(incoming.drafts)){
  incoming=null;failedPolicy=null;backupStatus='Conflicting revision history. Reopen the file to compare.'
 }else if(combineBundle(incoming,choice==='replace',session)){
  incoming=null;failedPolicy=null;
  backupStatus=session?'Merged for this session. Download a full backup before closing.':'Backup merged.'
 }else failedPolicy=choice;
 refresh()
}
