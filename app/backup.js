// Local backup is explicit. Never overwrite saved work merely by choosing a file.
const bookmarkKey='geor.atlas.views.1';
let bookmarks=[],bookmarkStored=true,incoming=null,backupStatus='';
function validList(list,validate){
 return Array.isArray(list)&&list.every(validate)&&new Set(list.map(row=>row.id)).size===list.length
}
function validBookmark(v){
 return v&&(v.markers===undefined||typeof v.markers==='boolean')&&(v.past===undefined||validPast9(v.past))&&typeof v.name==='string'&&v.name.length<=96&&typeof v.id==='string'&&v.id.length>0&&v.id.length<=96&&Number.isFinite(v.u)&&Number.isFinite(v.v)&&v.v>=0&&v.v<=PH&&Number.isFinite(v.zoom)&&v.zoom>=.999&&v.zoom<=limit+1&&Number.isInteger(v.year)&&v.year>=-15000&&v.year<=610&&Object.hasOwn(names,v.layer)&&Object.hasOwn(modes,v.mode)&&typeof v.subject==='string'&&(v.council===undefined||validCouncil(v.council))&&(v.compare===undefined||typeof v.compare==='string')&&(v.sky===undefined||validSky(v.sky))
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
views.bookmarks=()=>{
 const n=worldAt(...centre()),k=resolve(...local(W/2,H/2));
 const title=(k?parts[k].name:n?areaName(n):levels[level()])+' · '+dateName(year);
 return ['Saved views',note('Save a location with its zoom, elevation, year, map mode and grid. Journeys and temporary link highlights are excluded.')+
 inp('newView','Name',title)+btn('bookmark','Save this view')+
 cap('My views')+(bookmarks.map((v,i)=>'<div class="bm">'+btn('visit',v.name,i,names[v.layer])+btn('forget','×',i)+'</div>').join('')||note('No saved views yet.'))+
 note(bookmarkStored?'Saved on this device.':'Session only. Export before closing.')+btn('backup','Backup & restore')]
};
const backupObject=()=>({format:'geor-backup-1',records,world:cards,views:bookmarks,drafts,routes,events:memories,shelf,review,fieldNotes,manifests});
function validBundle(v){
 if(!v||v.format!=='geor-backup-1'||!v.records||Array.isArray(v.records)||typeof v.records!=='object'||!validJournal(v.drafts)||!validList(v.views,validBookmark))throw Error('Unsupported archive');
 if(v.routes!==undefined&&!validList(v.routes,validRoute))throw Error('Invalid saved route');
 if(v.events!==undefined&&!validMemories(v.events))throw Error('Invalid personal event');
 const cleanRecords=checkedRecords(v.records);
 return {records:cleanRecords,world:readCards(v.world),views:v.views,drafts:v.drafts,routes:v.routes||[],events:v.events||[],review:readReview(v.review),fieldNotes:readFields(v.fieldNotes),manifests:readManifests(v.manifests),shelf:checkShelf(v.shelf===undefined?{stars:[],choices:[]}:v.shelf)}
}
const bundleStats=v=>[Object.keys(v.records).length+' nation records',Object.keys(v.world).length+' world records',v.drafts.length+' edits',v.views.length+' saved views',v.routes.length+' saved routes',v.events.length+' personal events',v.shelf.stars.length+' saved articles',v.shelf.choices.length+' link choices',v.review.notes.length+' review notes',v.review.limits.length+' travel deadlines',v.fieldNotes.length+' Grimmel records',v.manifests.length+' travel plans'].join(' · ');
function mergeList(a,b){
 const ids=new Set(a.map(i=>i.id));
 for(const row of b)if(!ids.has(row.id)){a.push(row);ids.add(row.id)}
}
function combineBundle(v,replace){
 const next=mergedJournal(v.drafts);if(!next)throw Error('Conflicting revision history');
 const choice=(dest,source)=>{for(const [k,obj]of Object.entries(source))if(replace||!Object.hasOwn(dest,k))dest[k]=obj};
 choice(records,v.records);choice(cards,v.world);
 drafts=next;mergeManifests(v.manifests,replace);mergeFields(v.fieldNotes,replace);mergeReview(v.review,replace);mergeList(bookmarks,v.views);mergeList(routes,v.routes);
 const seen=new Map(memories.map((e,i)=>[e.id,i]));
 for(const e of v.events){
  if(!seen.has(e.id))memories.push(e);else if(replace)memories[seen.get(e.id)]=e
 }
 mergeShelf(v.shelf,replace);persistMemories();saveRoutes();redo=[];
 save();saveWorld();saveBookmarks();persistDraft();indexWorld()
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
  ['Grimmel records',overlapping(fieldNotes,v.fieldNotes)],['travel plans',overlapping(manifests,v.manifests)]
 ].filter(([,n])=>n);
 return matches.length?'Matching local entries · '+matches.map(([label,n])=>n+' '+label).join(' · '):'No local entries would be replaced.'
}
let backupRead=0;
actions.fullBackup=()=>{guide.close();openView('backup')};
views.backup=()=>['Backup & restore',note('A single JSON file holds your changes. It excludes map artwork and vault text.')+
 cap('This device')+note(bundleStats(backupObject()))+
 (!(stored&&worldStored&&bookmarkStored&&savedDraft&&routesStored&&eventsStored&&shelfStored&&reviewStored&&fieldStored&&freightStored)?note('Some changes are session only. Export before closing.'):'')+
 btn('everything','Download full backup')+
 btn('pickBackup','Choose full backup')+'<input type="file" accept=".json,application/json" id="bundleFile" hidden>'+
 '<p role="status">'+esc(backupStatus)+'</p>'+
 (incoming?cap('File contents')+note(bundleStats(incoming))+note(replacementSummary(incoming))+note('Both choices add missing items. Replace updates matching records. Existing saved routes and views keep their original versions.')+
 btn('merge','Add missing only','add')+btn('merge','Replace matching records','replace')+btn('discard','Cancel'):'')+
 cap('Previous editions')+note('Use the book for earlier nation exports. Import an older edit journal in the Map editor.')+
 bar(btn('guidebook','Book'),btn('editor','Editor')),()=>{
 $('bundleFile').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  const read=++backupRead;
  incoming=null;backupStatus='Checking backup…';refresh();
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
  }
  if(page==='backup')refresh()
 }
}];
Object.assign(actions,{
 bookmark:()=>{const v=snapshot($('newView').value.trim()||'Saved view');if(!validBookmark(v))return;bookmarks.unshift(v);saveBookmarks();refresh()},
 visit:i=>loadView(+i),forget:i=>{if(confirm('Delete this saved view?')){bookmarks.splice(+i,1);saveBookmarks();refresh()}},
 everything:()=>writeFile('Geor-backup.json',backupObject()),pickBackup:()=>$('bundleFile').click(),
 merge:choice=>{if(!incoming)return;if(choice==='replace'&&!confirm('Replace matching local records with the ones in this file?'))return;if(!mergedJournal(incoming.drafts)){incoming=null;backupStatus='Conflicting revision history. Reopen the file to compare.';refresh();return}combineBundle(incoming,choice==='replace');incoming=null;backupStatus='Backup merged.';refresh()},
 discard:()=>{backupRead++;incoming=null;backupStatus='';refresh()}
});
