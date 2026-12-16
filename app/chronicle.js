const dateName=t=>t===0?'Year 0':Math.abs(t)+(t<0?' BGD':' AGD');
const chronology=docs[docId('Complete Timeline')];
const datedPins=[
 [-421,'Baoth falls',chart(...parts[keys['ruins-of-baoth']].point),'Ruins of Baoth'],
 [-421,'Rise of Ethimas',mark(keys.ryarion),'Ethimas Sky Island'],
 [0,'The Groom',[2940,2155],'The Groom'],
 [27,'Imperial foundation',mark(keys.kennberg),'Erisian Empire'],
 [94,'Venner independence',mark(keys['vennerian-trade-republic']),'Vennerian Trade Republic'],
 [170,'Great Ascension',stops.Erisdar,'The Great Ascension of Trade'],
 [444,'Earthquake in Grimmel',origin,'Great Earthquake of Grimmel 444 AGD'],
 [597,'Two households',origin,'The Two Protagonists']
];
// Calendar bounds are independent of the earliest date in a particular import.
const inCalendar=n=>Number.isInteger(n)&&n>=-15000&&n<=610;
const memoryKey='geor.atlas.events.1';
let memories=[],eventsStored=true,referenceYear=null,eventPoint=null;
function validMemories(rows){
 const ids=new Set();
 return Array.isArray(rows)&&rows.every(e=>{
  if(!e||Object.keys(e).some(k=>!['id','title','text','uid','point','start','end'].includes(k))||typeof e.id!=='string'||!/^m-[a-z0-9-]{1,90}$/.test(e.id)||ids.has(e.id))return false;
  ids.add(e.id);
  return inCalendar(e.start)&&inCalendar(e.end)&&e.start<=e.end&&
   typeof e.title==='string'&&e.title.trim()&&e.title.length<=100&&
   typeof e.text==='string'&&e.text.length<=5000&&typeof e.uid==='string'&&(!e.uid||/^[0-9a-f]{16}$/.test(e.uid))&&
   (e.point===null||Array.isArray(e.point)&&e.point.length===2&&e.point.every(Number.isFinite)&&e.point[0]>=0&&e.point[0]<PW&&e.point[1]>=0&&e.point[1]<=PH)
 })
}
function initMemories(){
 try{const v=JSON.parse(localStorage.getItem(memoryKey)||'[]');if(validMemories(v))memories=v;else eventsStored=false}catch{eventsStored=false}
}
function persistMemories(){
 historyMarkers=null;
 try{localStorage.setItem(memoryKey,JSON.stringify(memories));eventsStored=true}catch{eventsStored=false}
 requestPaint()
}
const activeIn=(e,t)=>e.start<=t&&t<=e.end;
const spanLabel=e=>e.label||((e.approx?'~':'')+dateName(e.start)+(e.start===e.end?'':' – '+dateName(e.end)));
const plainEvent=s=>s.replace(/\[\[([^\]]+)\]\]/g,(_,v)=>v.split('|').at(-1)).replaceAll('**','');
function bookEntry(text,key,start=null,end=null,approx='',label=''){
 const refs=[...new Set([...text.matchAll(/\[\[([^\]|#]+)/g)].map(m=>chronology.links[m[1]]).filter(i=>i>=0))];
 const title=plainEvent(text.match(/^\*\*(.+?)\*\*/)?.[1]||text).replace(/\.$/,'');
 return {text,title,key,start,end,approx,label,refs}
}
const calendar=book.events.map(([a,b,t,s],i)=>bookEntry(s,'d'+i,a,b,t));
const extraDates=book.broad.map(([label,s],i)=>bookEntry(s,'u'+i,null,null,'',label));
function localEntries(){
 return memories.map(e=>({...e,key:e.id,refs:Object.hasOwn(byUid,e.uid)?[byUid[e.uid]]:[]}))
}
function datedEntries(){return [...calendar,...localEntries()].sort((a,b)=>a.start-b.start)}
const allEntries=()=>[...datedEntries(),...extraDates];
const entriesAt=t=>datedEntries().filter(e=>activeIn(e,t));
const calendarStops=()=>[...new Set([-15000,0,597,610,...datedEntries().flatMap(e=>[e.start,e.end]),...[...lifeFacts.values()].flat().map(e=>e.start),...currentDrafts().flatMap(d=>[d.start,d.end]).filter(inCalendar)])].sort((a,b)=>a-b);
function setYear(n,keepSky=false){
 historyMarkers=null;
 year=lim(Math.round(n)||0,-15000,610);Studio.invalidate();
 $('time').textContent=$('era').textContent=dateName(year);
 if(!keepSky&&mode!=='history')setMode('history');
 applyVertices();requestPaint()
}
function episodeBtn(e){
 return btn('episode',e.title,e.key,(e.id?'My event · ':'')+spanLabel(e))
}
function timelineLinks(i){
 if(i<0)return '';
 const list=allEntries().filter(e=>e.refs.includes(i));
 return summaryList('Timeline mentions',list.map(episodeBtn))
}
// Explicit book links and the author's own coordinates have different meanings.
// A world label can locate a reference without implying a surveyed frontier.
function eventLocations(e){
 if(e.id)return e.point?[{at:e.point,name:e.title,kind:'My pin'}]:[];
 const out=[];
 for(const i of e.refs){
  const d=docs[i],before=out.length;
  for(const k of d.places||[])if(earth.shapes[k])out.push({at:mark(k),name:parts[k].name,kind:'Territory',i});
  for(const n of areaKeys)if(areaDoc(n)===i)out.push({at:areas[n].pin,name:areaName(n),kind:'World area',i});
  if(before===out.length)for(const [j,u,v,title]of anchors)if(i===j)out.push({at:[u,v],name:title,kind:'Label',i})
 }
 return out
}
function markersFor(t){
 const list=datedPins.filter(row=>row[0]===t).map(([,name,at,doc])=>({at,name,i:docId(doc),kind:'Milestone'}));
 for(const e of entriesAt(t))for(const p of eventLocations(e)){
  if(!list.some(v=>v.name===p.name&&v.at[0]===p.at[0]&&v.at[1]===p.at[1]))list.push({...p,key:e.key})
 }
 return list
}
let historyMarkers=null;
function visibleHistory(){
 if(!historyMarkers)historyMarkers=markersFor(year);
 return historyMarkers
}
function mapHistory(rows){
 if(!rows.length)return;
 setStrata('combined',false);
 frame(rows.map(p=>p.at),fit*(rows.length===1?65:40))
}
function eventBody(e){
 if(e.id)return '<b class="hot">'+esc(e.title)+'</b><p class="personalText">'+esc(e.text)+'</p>';
 // Keep bold spans intact when they contain one or more wiki links.
 return e.text.split('**').map((s,i)=>i%2?'<strong>'+inline(s,chronology)+'</strong>':inline(s,chronology)).join('')
}
function eventList(){
 const local=entriesAt(year);
 return local.sort((a,b)=>Number(!!b.id)-Number(!!a.id)||(a.end-a.start)-(b.end-b.start)).map(e=>
  '<section class="eraCard'+(e.id?' own':'')+'"><div class="eraStamp">'+(e.id?'My event · ':'')+esc(spanLabel(e))+'</div><div class="reading">'+eventBody(e)+'</div>'+
  '<button class="detailLink" data-act="episode" data-arg="'+e.key+'">Details &amp; references '+icon('arrow')+'</button></section>').join('')||note('No master timeline or personal entries for this year. Check the profile and draft lists above for other dated references.')
}
function comparison(){
 if(referenceYear===null)return '';
 const a=referenceYear,b=year;
 const both=[...datedEntries(),...currentDrafts()];
 const diff=(x,y)=>both.filter(e=>activeIn(e,x)&&!activeIn(e,y));
 const group=(x,y)=>{
  const items=diff(x,y);
  return '<p class="eraStamp">Only at '+dateName(x)+' · '+items.length+'</p>'+items.map(e=>e.key?episodeBtn(e):btn('revision',e.name,drafts.indexOf(e),'Draft · '+names[e.layer])).join('')
 };
 return '<div class="compareYears">'+bar(btn('swapDates','Go to '+dateName(a)),btn('clearDates','End comparison'))+
 (a===b?note('Choose another year to compare its entries and map drafts.'):note('Comparing active entries and draft dates across all layers. An entry may span both years.')+group(a,b)+group(b,a))+'</div>'
}
function polishDate(){
 const stops=calendarStops(),pins=visibleHistory(),n=stops.findLastIndex(t=>t<=year);
 $('dateRead').textContent=dateName(year);
 $('dateFlag').textContent=year>597?'Future':year===597?'Present day':'Past';
 $('clock').max=stops.length-1;$('clock').value=n;$('clock').setAttribute('aria-valuetext',dateName(stops[n]));
 $('yearInput').value=year;
 $('yearMap').innerHTML=(pins.length?btn('mapYear','Show references on map','',pins.length+' pins'):'')+
 (referenceYear===null?bar(btn('compareDates','Compare years'),btn('newMemory','+ Add event')):comparison());
 $('eventText').innerHTML=eventList();
 $('dateDrafts').innerHTML=dateProfiles(year)+summaryList('Active map drafts',currentDrafts().flatMap(d=>activeIn(d,year)?[btn('revision',d.name,drafts.indexOf(d),names[d.layer])]:[]));
 $('datePins').innerHTML=summaryList('Map references',pins.map((p,i)=>btn('datePin',p.name,i,p.kind)))
}
views.epochs=()=>['Timeline',
 '<div class="timeBox"><div class="dateRow"><strong id="dateRead"></strong><small id="dateFlag"></small></div>'+
 '<input id="clock" type="range" min="0" step="1" aria-label="Indexed dates">'+
 '<div class="timeEnds"><span>15,000 BGD</span><span>Indexed dates</span><span>610 AGD</span></div>'+
 bar(btn('prevDate','← Previous'),btn('date','Today',597),btn('nextDate','Next →'))+
 '<label class="exactYear">Exact year · negative for BGD<input id="yearInput" type="number" min="-15000" max="610" step="1"></label></div>'+
 btn('past','Historical atlas','','Compare maps')+btn('archive','Search the timeline','',allEntries().length+' entries')+
 '<div id="yearMap"></div><div id="datePins"></div><div id="dateDrafts"></div>'+
 note('This timeline shows references on the 597 AGD map. Open Historical atlas to see geographic changes. A tilde (~) marks an approximate date.')+
 (!eventsStored?note('Changes are session only. Export a full backup before closing.'):'')+
 '<div id="eventText"></div>'+cap('Milestones')+datedPins.map(([y,t],i)=>btn('milestone',t,i,dateName(y))).join('')+
 cap('Sources')+readBtn('Complete Timeline')+readBtn("Ages of Ge'or")+btn('present','Return to 597 AGD'),()=>{
 if(mode!=='history')setMode('history');
 $('clock').oninput=e=>{setYear(calendarStops()[+e.target.value]);polishDate()};
 $('yearInput').onchange=e=>{const n=e.target.valueAsNumber;if(Number.isFinite(n))setYear(n);polishDate()};
 polishDate()
}];
function jumpDate(n){
 setYear(+n);if(page!=='epochs')openView('epochs');else {polishDate();panel.scrollTop=0}
}
Object.assign(actions,{
 date:jumpDate,prevDate:()=>jumpDate(calendarStops().findLast(t=>t<year)??year),nextDate:()=>jumpDate(calendarStops().find(t=>t>year)??year),
 milestone:i=>{const [t,,p]=datedPins[i];jumpDate(t);mapHistory([{at:p}])},
 mapYear:()=>mapHistory(visibleHistory()),datePin:i=>mapHistory([visibleHistory()[+i]]),
 compareDates:()=>{referenceYear=year;polishDate()},clearDates:()=>{referenceYear=null;polishDate()},
 swapDates:()=>{const other=referenceYear;referenceYear=year;jumpDate(other)},
 present:()=>{referenceYear=null;setYear(597);setMode('political');closePanel()}
});
function drawHistory(){
 if(mode!=='history')return;
 if(page==='memory'&&eventPoint)ticket(eventPoint,'Event pin','noop','','#94e5d8');
 for(const p of visibleHistory()){
  const own=p.kind==='My pin';
  ticket(p.at,p.name.length>29?p.name.slice(0,27)+'…':p.name,p.key?'episode':'article',p.key??p.i,own?'#94e5d8':'#eed099')
 }
}

let archiveQuery='',archiveScope='all';
views.archive=()=>['Timeline archive',
 '<input id="eventQuery" type="search" placeholder="Name, subject or date" aria-label="Find timeline entries" value="'+esc(archiveQuery)+'">'+
 combo('eventScope','Show',[['all','All entries'],['before','Before Year 0'],['after','Year 0 and later'],['future','After 597 AGD'],['broad','Other dates & cosmic prelude'],['mine','My events']],archiveScope)+
 bar(btn('newMemory','+ Add event'),btn('epochs','Year view'))+'<div id="eventResults"></div>',()=>{
 function show(){
  const words=normal(archiveQuery).split(' ');
  const hits=allEntries().filter(e=>{
   const time=e.start!==null;
   if(!({all:true,before:time&&e.start<0,after:time&&e.end>=0,future:time&&e.end>597,broad:!time,mine:!!e.id})[archiveScope])return false;
   const hay=normal([spanLabel(e),e.title,e.text,...e.refs.map(i=>docs[i].name)].join(' '));
   return words.every(w=>hay.includes(w))
  });
  const dated=hits.filter(e=>!e.label),other=hits.filter(e=>e.label);
  $('eventResults').innerHTML=note(hits.length+' '+(hits.length===1?'match':'matches'))+dated.map(episodeBtn).join('')+
   (other.length?cap('Other dates')+note('Listed in source order. These dates have no exact position on the year slider.')+other.map(episodeBtn).join(''):'')
 }
 $('eventQuery').oninput=e=>{archiveQuery=e.target.value;show()};
 $('eventScope').onchange=e=>{archiveScope=e.target.value;show()};show()
}];
views.episode=key=>{
 const e=allEntries().find(row=>row.key===key);
 if(!e)return ['Event unavailable',btn('epochs','Timeline')];
 const locations=eventLocations(e);
 const context=e.start===e.end&&e.start!==null?datedPins.flatMap(([t,title],i)=>t===e.start?[btn('milestone',title,i,dateName(t))]:[]):[];
 return [e.title,'<div class="eraStamp">'+(e.id?'My event · ':'')+esc(spanLabel(e))+'</div>'+
  '<div class="reading">'+(e.id?'<p class="personalText">'+esc(e.text)+'</p>':eventBody(e))+'</div>'+
  (e.label?note('Source date preserved without assigning an atlas year.'):bar(btn('date','View '+dateName(e.start),e.start),e.end!==e.start?btn('date','View '+dateName(e.end),e.end):''))+
  (locations.length?cap('Map references')+note(e.id?'Personal location on the reference map.':'Linked places provide context. A mention alone does not establish the site of an event.')+
    locations.map((p,i)=>btn('eventLocation',p.name,key+':'+i,p.kind)).join(''):'')+
  (context.length?summaryList('Milestones in this year',context):'')+
  profileMentions(e)+(e.refs.length?cap('Linked articles')+e.refs.map(docBtn).join(''):'')+
  (e.id?(e.uid&&!e.refs.length?note('Linked article unavailable in this edition.'):'')+bar(btn('memory','Edit event',key),btn('deleteMemory','Delete',key)):cap('Source')+readBtn('Complete Timeline'))+
  btn('past','Historical atlas','','Compare maps')+btn('archive','Search the timeline')]
};
actions.eventLocation=arg=>{
 const [key,index]=arg.split(':'),e=allEntries().find(v=>v.key===key);
 if(!e)return;
 if(e.start!==null)setYear(activeIn(e,year)?year:e.start);
 else setMode('political');
 mapHistory([eventLocations(e)[index]])
};
function setEventPoint(p){
 if(p&&(p[1]<0||p[1]>PH))return;
 eventPoint=p;
 $('pointRead').textContent=p?'Pin at '+p.map(n=>n.toFixed(3)).join(', '):'No pin. Click the map to place one.';
 requestPaint()
}
views.memory=id=>{
 const prefill=id.startsWith('profile-')?id.slice(8):'';
 if(prefill)id='';
 const item=memories.find(e=>e.id===id);
 const links=docs.map(d=>[d.uid,d.name+' · '+dir(d)]).sort((a,b)=>a[1].localeCompare(b[1]));
 if(item?.uid&&!Object.hasOwn(byUid,item.uid))links.unshift([item.uid,'Article unavailable · keep link']);
 return [item?'Edit event':'Add event',
  note('Personal events stay in this browser and in full backups. The source timeline remains read-only.')+
  inp('memTitle','Title',item?.title||'')+
  '<div class="yearPair">'+inp('memStart','First year',item?.start??year,'number')+inp('memEnd','Last year',item?.end??'','number')+'</div>'+
  note('Negative for BGD. Leave the last year empty for a single date. Both ends are included.')+
  '<label class="field">Notes<textarea id="memText" rows="4" maxlength="5000">'+esc(item?.text||'')+'</textarea></label>'+
  combo('memLink','Article',[['','No linked article'],...links],item?.uid||prefill)+
  '<p id="pointRead" class="muted"></p>'+bar(btn('pinCenter','Use map center'),btn('noPin','Remove pin'))+
  '<p class="hot" id="memStatus" role="status"></p>'+bar(btn('commitEvent','Save event',id),btn('back','Cancel')),()=>{
   if(mode!=='history')setMode('history');
   $('memTitle').maxLength=100;
   setEventPoint(item?.point||null)
  }]
};
Object.assign(actions,{
 newMemory:()=>openView('memory'),
 pinCenter:()=>{const [u,v]=centre();setEventPoint([wrap(u),v])},noPin:()=>setEventPoint(null),
 commitEvent:id=>{
  const start=$('memStart').valueAsNumber,end=$('memEnd').value===''?start:$('memEnd').valueAsNumber;
  const row={id:id||'m-'+(crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)),
   title:$('memTitle').value.trim(),text:$('memText').value.trim(),uid:$('memLink').value,start,end,point:eventPoint};
  if(!validMemories([row])){
   $('memStatus').textContent=!row.title?'Enter a title.':'Use whole years from −15000 to 610, with the last year at or after the first.';return
  }
  const i=memories.findIndex(e=>e.id===id);
  if(id&&i<0)return;
  if(i<0)memories.push(row);else memories[i]=row;
  persistMemories();historyStack=historyStack.filter(([v,a])=>v!=='memory'&&!(v==='episode'&&a===id));
  setYear(start);
  if(pageArgs[1]?.startsWith('profile-')&&people.includes(byUid[row.uid])){
   openView('person',byUid[row.uid],true);
   if(row.point)showPersonalPin(row.id)
  }else{openView('epochs','',true);if(row.point)mapHistory([{at:row.point}])}
 },
 deleteMemory:id=>{
  if(!confirm('Delete this personal event?'))return;
  memories=memories.filter(e=>e.id!==id);persistMemories();openView('epochs','',true)
 }
});
