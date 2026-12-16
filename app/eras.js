// Chronology of attested changes. A locator can identify a place without
// asserting an outline, duration of control, or date of settlement.
const ageStarts=[-15000,-14000,-10999,-8999,-6999,-5499,-4499,-2989,-967,-421,-300,0];
const ageTitles=['Lost Era','Nomadism','First Tribes','First Empires','Dragon Tyranny','Dwarf Era','Iron Age','Human Age','Age of Baoth','Age of Anarchy','Erisian Era','Great Divergence'];
const ageAt9=t=>ageStarts.findLastIndex(v=>t>=v);
const ageLabel9=t=>'Age '+ageAt9(t)+' · '+ageTitles[ageAt9(t)];
const palette9={land:'#86ded5',rule:'#f3cc87',people:'#e8b2d6',exchange:'#b7d995',draft:'#e9a680'};
const categories9={land:'Physical geography',rule:'Political change',people:'People & events',exchange:'Trade & settlement'};
const BAOTH9=chart(...parts[keys['ruins-of-baoth']].point),ETH9=mark(keys.ryarion),GROOM9=[2940,2155];
const label9=s=>globe.labels.find(v=>v[0]===s)?.slice(1);
const ven9=mark(keys['vennerian-trade-republic']),kenn9=mark(keys.kennberg),ael9=mark(keys['aelefer-venner']);
const earthCases=[
 // Stable key, year, subject, category, title, locator, view width, article, summary, reference outline, approximate.
 ['crash',-15000,'ocean','land','MELKOR forms',GROOM9,1800,'MELKOR','The island forms around the wreck in the Formingar Ocean. Its location is approximate.',null,true],
 ['baoth',-967,'baoth','rule','Baoth rises',BAOTH9,540,'Baoth','The dragon dynasty rises after the Last War. Its seat is located using the later ruins. The kingdom’s perimeter is unknown.',null,true],
 ['war',-466,'baoth','rule','The Demonic War',BAOTH9,430,'Demonic War','The war reaches Baoth. No campaign line or border has been reconstructed.',null,true],
 ['fall',-421,'baoth','land','Baoth falls',BAOTH9,310,'Ruins of Baoth','The kingdom falls. Its former seat remains a landmark. The Baoth and Ethimas articles place the explosion in 421 BGD. The timeline dates Nethra’s detonation to about 420 BGD.'],
 ['rise',-421,'ethimas','land','Ethimas rises',ETH9,110,'Ethimas Sky Island','Land rises above Orion and leaves a crater. The diagram uses the present island footprint. The foundation dates of the six sky states are unknown.'],
 ['ruins',-420,'baoth','land','Ruins of Baoth',BAOTH9,310,'Complete Timeline','The timeline places Nethra’s detonation around 420 BGD. The atlas retains 421 BGD for the fall and the rise of Ethimas.',null,true],
 ['groom',0,'ocean','land','The Groom opens',GROOM9,1650,'Year 0 — The Great Divergence','A permanent vortex opens at MELKOR. Crimson water is shown symbolically. The Silver Bride appears in the sky.'],
 ['elves',0,'kutten','land','Elvengar destroyed',stops.Kutten,1100,'Elvengar','The Great Divergence destroys the elven kingdom. Kutten locates the event. Its earlier borders are unknown.'],
 ['kutten',1,'kutten','land','Kutten catastrophe',stops.Kutten,1050,'The Kutten Catastrophe','Toxic rain and poisoned air transform Kutten during 1–100 AGD. No exact desert boundary is recorded.'],
 ['empire',27,'empire','rule','Empire founded',kenn9,1040,'Erisian Empire','Davos renames Shamaradan. Kennberg provides a dynastic reference. The founding frontier is unknown.'],
 ['venner',94,'venner','rule','Venner breaks away',ven9,370,'Complete Timeline','Venner purchases independence from the Erisian Empire. The highlighted reference outline is from 597 AGD.','vennerian-trade-republic'],
 ['aelefer',112,'aelefer','rule','Aelefer secedes',ael9,180,'Aelefer','Nobles break from Dagar during a succession crisis. Aelefer later becomes a Vennerian vassal. The date of that transition is uncertain.','aelefer-venner'],
 ['anos',158,'anos','rule','Anos founded',stops.Erisdar,220,'Complete Timeline','The Kingdom of Tiphar collapses. The new plutocracy is located by its 597 AGD map reference.','anos-plutocracy'],
 ['tino',170,'tino','exchange','Tino reaches Lumina',label9('lumina coast'),1900,'The Great Ascension of Trade','Tino sails from Venner to the coast of Lumina. The dashed connection links regions. No precise track or landfall is known.'],
 ['conflict',214,'empire','rule','Imperial civil war',kenn9,860,'The Great Erisian Empire War','Kennberg and Prassen-Albridge contest the throne. Their present holdings locate the two rivals. No battlefronts are known.'],
 ['enkrad',227,'enkrad','exchange','Enkrad settlers arrive',label9('ENKRAD ORDER'),580,'Founding of the Enkrad Order','Settlers arrive on Dissenbarg. The world label is an approximate locator.',null,true],
 ['peace',236,'empire','rule','Imperial stalemate',kenn9,860,'The Great Erisian Empire War','The war ends after 22 years. Imperial authority weakens. The account does not specify a new border.'],
 ['gigas',290,'gigas','rule','Gigas Tribe founded',label9('Gigas'),590,'Complete Timeline','The tribe consolidates neighboring communities on Lumina. Exact limits are unrecorded.',null,true],
 ['marko',322,'marko','exchange','Marko organized',stops.Marko,670,'Complete Timeline','Settlers formalize a neutral trade hub. The modern Marko reference locates it.'],
 ['neweris',372,'neweris','exchange','New Eris founded',label9('New Eris venner'),690,'New Eris','Venner establishes a colony in southern Lumina. The modern label identifies the locality.'],
 ['rustred',442,'rustred','rule','Rustred leaves Glemor',mark(keys.rustred),106,'Duchy of Glemor','Rustred separates from its parent duchy around 442. The old duchy has no verified outline. The modern county is a locator.','rustred',true],
 ['quake',444,'aelefer','rule','Venner governs Aelefer',ael9,230,'Great Earthquake of Grimmel 444 AGD','After the earthquake, Venner assumes control of Aelefer’s government. This changes its political relationship. There is no documented new boundary.','aelefer-venner'],
 ['outpost',512,'outpost','exchange','Anos Lumina Outpost',label9('anos Lumina outpost'),610,'Anos Lumina Outpost','Anos purchases lands and tribes around the outpost. No perimeter was supplied.'],
 ['taberis',524,'taberis','rule','Taberis becomes Johannstadt',label9('Johannstadt'),610,'The Taberis War','Venner takes over Taberis and renames it Johannstadt. The world label locates the later territory.'],
 ['komme',542,'komme','exchange','Anos–Komme agreement',label9('Komme'),520,'Anos–Komme Agreement','Komme enters an agreement with Anos. The agreement alone does not establish a transfer of sovereignty.',null,true],
 ['minir',544,'minir','rule','Venner invades Minir',label9('Dukedam'),430,'The Minir Invasion','Venner conquers Neopao and Koln and makes Dukedam a puppet. The three labels locate the affected states.'],
 ['fracture',567,'tabontabar','rule','Tabontabar fractures',stops.Tabontabar,1020,'Tabontabar Fracture','The continental order fragments. Exact warlord holdings are uncharted.',null,true],
 ['hermes',570,'empire','rule','Hermes attempts reform',kenn9,880,'Hermes Kennensbach','Hermes attempts centralization as the Empire fragments. No annual membership list survives in the map data.',null,true],
 ['xikxia',589,'xikxia','rule','Xikxia declares independence',label9('xikxia'),490,'Complete Timeline','The queen’s exiled sister takes Xikxia and declares independence.'],
 ['twinning',596,'grimmel','people','The Twinning',origin,210,'The Twinning','The event involves the Eisenheart and Mortvagn families. Grimmel is a regional reference.'],
 ['births',597,'grimmel','people','The two households',origin,200,'The Two Protagonists','Emrys, Ichi and Lucien are born. The local Grimmel study illustrates the documented household separation.'],
 ['present',597,'empire','rule','The 597 AGD register',kenn9,1050,'Erisian Empire','The present map records the territories separately. Imperial membership is an overlay. Unresolved membership remains distinct from documented ties.'],
 ['aelis',600,'aelis','people','Aelis is born',label9('Moon wolf island'),820,'Aelis','The timeline places her birth on Moon Wolf Island. The label locates the island, not a specific house.'],
 ['strife',610,'future','people','Projected age transition',null,8000,'Age 12 — Age of Strife','The age outline points to a vault release at 610 AGD. Age 12 remains a draft. There is no surveyed future political map.',null,true]
].map(([id,t,group,kind,title,at,width,source,detail,shape,approx=false])=>({id,t,group,kind,title,at,width,source,detail,shape,approx}));
const case9=id=>earthCases.find(e=>e.id===id);
const chronLabel9=e=>(e.approx?'~':'')+dateName(e.t);
const eventYears9=()=>[...new Set([...calendarStops(),...ageStarts,...earthCases.map(e=>e.t),...currentDrafts().flatMap(d=>[d.start-1,d.end+1]),...memories.map(m=>m.end+1)].filter(inCalendar))].sort((a,b)=>a-b);
const lastChanges9=t=>[...new Map(earthCases.filter(e=>e.t<=t).map(e=>[e.group,e])).values()].sort((a,b)=>b.t-a.t);
const between9=(a,b)=>earthCases.filter(e=>e.t>Math.min(a,b)&&e.t<=Math.max(a,b)).sort((x,y)=>a<b?x.t-y.t:y.t-x.t);
const ageSource9=t=>docs.findIndex(d=>d.name.startsWith('Age '+ageAt9(t)+' —'));
const periodDrafts9=t=>currentDrafts().filter(d=>activeIn(d,t)&&(pastLayer==='combined'?d.layer!=='below':d.layer===pastLayer||d.layer==='combined'&&pastLayer!=='below'));
const periodDiff9=(a,b)=>currentDrafts().filter(d=>activeIn(d,a)!==activeIn(d,b));
const eraSubjects9=[
 ['fall','Fall of Baoth',-422,-421],['rise','Ethimas & the crater',-422,-421],
 ['groom','Great Divergence',-1,0],['empire','Imperial foundation',26,27],
 ['venner','Venner independence',93,94],['tino','Voyage to Lumina',169,170],
 ['conflict','Rival archduchies',213,214],['rustred','Rustred separates',441,442],
 ['quake','Aelefer after the quake',443,444],['taberis','Taberis takeover',523,524],
 ['minir','Three states of Minir',543,544],['births','The two households',596,597],
 ['aelis','Future of Moon Wolf Island',597,600]
];
const atlasHistory9={land:true,rule:true,exchange:true,people:true,local:true,outlines:true,imperial:true};
let pastCompare=null,pastLayer='combined',pastPick='',pastPoint=null,pastFold=false,pastRun=0,pastSpeed=1800,pastTrack='changes',pastScope='all';
const activeCases9=t=>lastChanges9(t).filter(e=>atlasHistory9[e.kind]&&e.at&&(e.kind!=='people'||e.t===t)&&(e.id!=='tino'||t===170));
function historicalSteps9(){
 if(pastTrack==='profile'){
  const years=profileDates9();
  if(years.length)return years
 }
 if(pastTrack==='ages')return [...ageStarts,597,610];
 if(pastTrack==='all')return eventYears9();
 return [...new Set([...earthCases.map(e=>e.t),...currentDrafts().flatMap(d=>[d.start,d.end+1]),...memories.flatMap(e=>[e.start,e.end+1])].filter(inCalendar))].sort((a,b)=>a-b)
}
function state9(t){
 return {year:t,age:ageLabel9(t),ethimas:t>=-421,baoth:t< -967?'Uncharted':t< -421?'Seat of Baoth':'Ruins of Baoth',
  vortex:t>=0,empire:t<27?'Before foundation':t===597?'597 AGD register':'Membership uncharted',
  reference:t===597,latest:lastChanges9(t).map(e=>e.id)}
}
function report9(t){
 const s=state9(t);
 return {...s,following:lifeReport9(t),latest:lastChanges9(t).map(e=>({year:e.t,title:e.title,approximate:e.approx,source:docs[docId(e.source)]?.path,referencePoint:e.at,notes:e.detail})),
  timeline:entriesAt(t).map(e=>({title:e.title,start:e.start,end:e.end,private:!!e.id})),
  drafts:periodDrafts9(t).map(d=>({id:d.id,title:d.name,type:d.type,layer:d.layer,start:d.start,end:d.end}))}
}
