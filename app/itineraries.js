// Ordered stops are evidence. Lines joining them are a reading aid only.
const kinds10=['Birth','Residence','Education','Travel','Encounter','Affiliation','Historical event'];
const store10='geor.atlas.itineraries.1',julian10=profileId('Julian the Dragon Tamer');
let personal10=[],stored10=true,stories10=[];
const who10=uid=>typeof uid==='string'&&Object.hasOwn(byUid,uid)&&people.includes(byUid[uid])?byUid[uid]:-1;
const uid10=name=>docs[profileId(name)].uid;
const date10=s=>s.start===null?'Undated':spanLabel(s);
const text10=(s,n)=>typeof s==='string'&&s.length<=n&&!!s.trim();
const only10=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).every(k=>keys.includes(k));
function validStop10(s,uid){
 return only10(s,['name','kind','note','at','start','end','companions'])&&text10(s.name,100)&&kinds10.includes(s.kind)&&
  typeof s.note==='string'&&s.note.length<=5000&&Array.isArray(s.at)&&s.at.length===2&&s.at.every(Number.isFinite)&&
  s.at[0]>=0&&s.at[0]<PW&&s.at[1]>=0&&s.at[1]<=PH&&
  (s.start===null&&s.end===null||inCalendar(s.start)&&inCalendar(s.end)&&s.start<=s.end)&&
  Array.isArray(s.companions)&&s.companions.length<people.length&&new Set(s.companions).size===s.companions.length&&
  s.companions.every(u=>who10(u)>=0&&u!==uid)
}
function validPath10(p){
 if(!only10(p,['id','title','uid','stops'])||typeof p.id!=='string'||!/^j-[a-z0-9-]{1,90}$/.test(p.id)||
    !text10(p.title,96)||who10(p.uid)<0||!Array.isArray(p.stops)||!p.stops.length||p.stops.length>128)return false;
 let last=-Infinity;
 for(const s of p.stops){
  if(!validStop10(s,p.uid))return false;
  if(s.start!==null){if(s.start<last)return false;last=s.start}
 }
 return true
}
function readPaths10(rows=[]){
 const ids=new Set();
 if(!Array.isArray(rows))throw Error('Invalid journeys');
 for(const p of rows){
  if(!validPath10(p)||ids.has(p.id))throw Error('Invalid journey or duplicate identifier');
  ids.add(p.id)
 }
 return rows
}
function persist10(){
 try{localStorage.setItem(store10,JSON.stringify(personal10));stored10=true}catch{stored10=false}
}
function mergePaths10(rows=[],replace=false){
 const map=new Map(personal10.map(p=>[p.id,p]));
 for(const p of rows)if(replace||!map.has(p.id))map.set(p.id,JSON.parse(JSON.stringify(p)));
 personal10=[...map.values()];persist10()
}
function initPaths10(){
 try{personal10=readPaths10(JSON.parse(localStorage.getItem(store10)||'[]'))}catch{stored10=false}
 const forest=label9('Lyrical Forest'),dragon=label9('Dragonreach'),north=label9('NORTHAXELAND');
 const stop=(name,kind,at,start,note,source,companions=[])=>({name,kind,at,start,end:start,note,source:profileId(source)??docId(source),companions:companions.map(uid10)});
 const story=(id,title,person,stops)=>({id,title,uid:uid10(person),stops});
 const j='Julian the Dragon Tamer';
 stories10=[
  story('julian','From Shuttil to Baoth',j,[
   stop('Shuttil','Birth',north,null,'The later Northaxeland region locates his birthplace. The village site and year are unknown.','Shuttil'),
   stop('Near Baoth','Residence',BAOTH9,null,'Julian and Agartha settled near the capital. The marker locates the island.','Agartha',['Agartha']),
   stop('Lyrical Forest','Travel',forest,-528,'A speaking tree sent Julian toward Dragonreach. The journey from the forest to Dragonreach took two months.','Lyrical Forest'),
   stop('Dragonreach','Encounter',dragon,-528,'Diana, Plenio and Korvald joined him on the road. Inside Dragonreach they witnessed his encounter with Fireborn.','Plenio',['Diana','Plenio','Korvald','Fireborn']),
   stop('Baoth','Historical event',BAOTH9,null,'Julian marched to Baoth and confronted Goldenborn. The year of arrival remains open.',j,['Goldenborn'])
  ]),
  story('tino','West to Lumina','Tino the Explorer',[
   stop('South Erisdar','Travel',ven9,170,'Tino sailed west from South Erisdar. Venner gives the regional context. The departure port is unknown.','Tino the Explorer'),
   stop('Lumina coast','Travel',case9('tino').at,170,'After weeks at sea he reached Lumina. Its coast label stands in for an unknown landfall.','The Great Ascension of Trade')
  ]),
  story('companions','The companions of Dragonreach','Diana',[
   stop('Dragonreach','Encounter',dragon,-528,'The three adventurers accompanied Julian into Dragonreach.','Diana',[j,'Plenio','Korvald','Fireborn']),
   stop('Northaxeland','Residence',north,null,'Diana, Plenio and Korvald eventually settled in the Northaxeland region. The year is unrecorded.',j,['Plenio','Korvald'])
  ]),
  story('nethra','The forest and the island','Nethra',[
   stop('Lyrical Forest','Travel',forest,null,'The forest account describes Nethra receiving a modified device here.','Lyrical Forest'),
   stop('Baoth','Historical event',BAOTH9,null,'Two accounts date the explosion differently, 421 BGD and approximately 420 BGD. No single year is assigned here.','Lyrical Forest')
  ]),
  story('agartha','A new home near Baoth','Agartha',[
   stop('Shuttil region','Residence',north,null,'Agartha met Julian in the countryside. Northaxeland locates the wider region.','Agartha',[j]),
   stop('Near Baoth','Residence',BAOTH9,null,'The couple left Shuttil and settled near the capital. The home has no surveyed position.','Agartha',[j])
  ])
 ]
}
function pathsFor10(i){
 const uid=docs[i].uid;
 return [...stories10,...personal10].filter(p=>p.uid===uid)
}
// A private pin is a point in an author's event. A biography locates a region.
// Neither a timeline mention nor a political affiliation locates a person.
function facts10(i){
 const own=personPins(i).map(e=>({name:e.title,kind:'Historical event',start:e.start,end:e.end,at:e.point,note:e.text,event:e.id}));
 const facts=(lifeFacts.get(i)||[]).map(e=>({name:docs[e.place]?.name||e.title,kind:e.title==='Birth'?'Birth':'Historical event',
  start:e.start,end:e.end,approx:e.approx,at:bioPoint9(e),source:i,note:excerpt(e.raw)})).filter(s=>s.at);
 return [...facts,...own].sort((a,b)=>a.start-b.start)
}
function locations10(t,includePrivate=true){
 const rows=[];
 function add(i,s,label,path,index){
  if(s.start!==null&&activeIn(s,t)&&s.kind!=='Affiliation')rows.push({i,s,label,path,index})
 }
 for(const p of [...stories10,...(includePrivate?personal10:[])])p.stops.forEach((s,index)=>{
  const label=p.id.startsWith('j-')?'Private journey':'Book region';
  add(who10(p.uid),s,label,p.id,index);
  for(const uid of s.companions||[])add(who10(uid),s,label,p.id,index)
 });
 for(const i of people)for(const s of facts10(i))if(includePrivate||!s.event)add(i,s,s.event?'Private pin':'Biography','',0);
 const seen=new Set();
 return rows.filter(v=>{
  if(v.label!=='Book region')return true;
  const key=JSON.stringify([v.i,v.s.name,v.s.at,v.s.kind]);
  if(seen.has(key))return false;
  seen.add(key);return true
 })
}
const source10=s=>s.event?btn('episode','Personal event',s.event):s.source>=0?docBtn(s.source):'';
const member10=s=>(s.companions||[]).map(u=>profileBtn(who10(u),'At this stop')).join('');
const report10=p=>({format:'geor-character-journey-1',profile:docs[who10(p.uid)].path,title:p.title,
 kind:p.id.startsWith('j-')?'Private journey':p.id==='facts'?'Profile references':'Book sequence',
 geometry:'Straight connections on the 597 reference map. Intermediate positions do not establish a visit.',
 stops:p.stops.map(s=>({name:s.name,kind:s.kind,date:date10(s),start:s.start,end:s.end,point:s.at,notes:s.note,
  article:docs[s.source]?.path,personalEvent:s.event,with:(s.companions||[]).map(u=>docs[who10(u)].path)}))});
