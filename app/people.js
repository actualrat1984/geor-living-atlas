// Profiles are projections of the existing book and the user's dated entries.
// Article paths identify curated facts. Numeric indices are session-local.
const people=docs.flatMap((d,i)=>/\/(Characters|Families)\//.test(d.path)?[i]:[])
 .sort((i,j)=>docs[i].name.localeCompare(docs[j].name)||docs[i].path.localeCompare(docs[j].path));
const isHouse=i=>docs[i]?.path.includes('/Families/');
const profileId=name=>people.find(i=>docs[i].path==='World/History/'+(families.includes(name)?'Families':'Characters')+'/'+name+'.md');
const profileName=i=>people.some(j=>j!==i&&docs[j].name===docs[i].name)?docs[i].name+' · '+dir(docs[i]):docs[i].name;
const profileBtn=(i,extra='')=>people.includes(i)?btn('person',profileName(i),i,extra):'';
const familyCards=[
 {parents:['Marco Eisenheart','Annika Eisenheart'],children:['Emrys','Ichi Eisenheart'],others:[['Camillia Eisenheart','Second wife · stepmother'],['Narin Eisenheart','Household member']]},
 {parents:['Gallio Mortvagn','Herennia Mortvagn'],children:['Sofia Mortvagn','Donna Mortvagn','Oleana Mortvagn','Lucien','Mana'],others:[]}
];
const households=new Map(),relations=new Map(),lifeFacts=new Map(),nameRefs=new Map();
const linkIds=(s,i)=>[...s.matchAll(/\[\[([^\]|#]+)/g)].map(m=>docs[i].links[m[1]]).filter(j=>j>=0);
const hasLink=(i,j)=>Object.values(docs[i].links).includes(j);
const sourceLine=(i,j)=>[...docs[i].text.split('\n'),...Object.values(docs[i].fields)].find(line=>linkIds(line,i).includes(j))||'';
const excerpt=s=>plainEvent(s).replace(/^[|\s├└─*>#-]+/,'').replace(/\s*\|$/,'').trim();
const pathPair=(i,j)=>Math.min(i,j)+'/'+Math.max(i,j);
const roleNames=new Set(['Husband','Wife','First wife','Second wife','Co-wife','Father','Mother','Step-children','Children','Son','Siblings','Sister','Brother','Twin Brother','Kin','Party','Companion','Companions','Friend','Closest friend','Sworn to','Served','Enemy','Foe of','Opposed','Opposes','Betrayed','Rival','Essential ally','Essential Ally','Co-protagonist','AI Companion','Previous life of','Love Lost','Appeared to','Household','Family','King','Encountered','Hiding From','Told Truth By','Prophet','AI']);
function indexPeople(){
 relations.clear();lifeFacts.clear();households.clear();nameRefs.clear();
 for(const i of people){
  // Only use a role when the list starts with the actual linked subject.
  for(const line of docs[i].text.split('\n')){
   const match=excerptPrefix(line);
   if(!match||!roleNames.has(match[1]))continue;
   const list=match[1]==='Children'?match[2]:match[2].split(' — ')[0];
   for(const j of linkIds(list,i)){
    if(i===j||!people.includes(j))continue;
    const key=pathPair(i,j),rows=relations.get(key)||[];
    rows.push({i,j,role:match[1],line});relations.set(key,rows)
   }
  }
 }
 familyCards.forEach((card,n)=>{
  const house=profileId(families[n]);
  if(house===undefined)return;
  const members=[...card.parents,...card.children,...card.others.map(v=>v[0])].map(profileId);
  if(members.some(i=>i===undefined||!hasLink(house,i)))return;
  for(const i of [house,...members])households.set(i,n)
 });
 indexLifeFacts();
 // Review specific unlinked mentions, never attach an event by surname alone.
 for(const [name,dates,term=name] of [
  ['Kirivis',[-526,-476,-466,-421]],['Nethra',[-421,-420,-419]],['Rulfred',[-421,-420]],
  ['Rex Pollo IV',[597]],['Hermes Kennensbach',[570],'Hermes becomes Emperor'],
  ['Amelia',[602],"Amelia's father"],['Hope Goddess',[597]],['Princess Charlotte',[158]],
  ['Eisenheart',[596]],['Mortvagn',[596]],['Eris',[27],'atoned by Eris']
 ]){
  const i=profileId(name);if(i===undefined)continue;
  for(const e of calendar)if(dates.includes(e.start)&&e.text.includes(term)&&!e.refs.includes(i)){
   const list=nameRefs.get(e.key)||[];list.push(i);nameRefs.set(e.key,list)
  }
 }
}
function excerptPrefix(line){
 return line.replace(/^[|\s├└─-]+/,'').replaceAll('**','').match(/^([^:]+):\s*(\[\[.*)$/)
}
function indexLifeFacts(){
 // Reviewed passages. A missing date or phrase suppresses a stale fact on recompile.
 function add(name,start,title,phrase,place='',approx=false){
  const i=profileId(name);if(i===undefined)return;
  const raw=docs[i].text.split('\n').find(s=>{
   const plain=plainEvent(s).replaceAll(',','');
   return plain.includes(phrase)&&plain.includes(dateName(start))
  });
  if(!raw)return;
  const row={start,end:start,title,raw,source:i,approx:approx?'~':'',place:place?docs[i].links[place]:undefined};
  const rows=lifeFacts.get(i)||[];rows.push(row);lifeFacts.set(i,rows)
 }
 for(const [name,year,place]of [
  ['Emrys',597,'Grimmel Republic'],['Lucien',597,'Grimmel Republic'],['Ichi Eisenheart',597,'Grimmel Republic'],
  ['Mana',600,'Grimmel Republic'],['Amelia',598,'Grimmel Republic'],['Aelis',600,'Moonfang Dominion'],
  ['Marco Eisenheart',568],['Annika Eisenheart',575],['Camillia Eisenheart',580],['Narin Eisenheart',591],
  ['Gallio Mortvagn',573],['Herennia Mortvagn',577],['Sofia Mortvagn',591],['Donna Mortvagn',593],['Oleana Mortvagn',594],
  ['Hermes Kennensbach',557],['Masaaki Sytrenis',-1667],['Prophet Spasius',-380]
 ])add(name,year,'Birth',name==='Mana'||name==='Prophet Spasius'?'Born:':'born',place,name==='Mana'||name==='Prophet Spasius');
 add('Prophet Spasius',-310,'Death','Died:','',true);
 add('Annika Eisenheart',596,'Chosen by the Black Agent','chose her');
 add('Herennia Mortvagn',596,'Chosen by the Black Agent','chose her');
 add('Mikhail',597,'Rebirth','Rebirth:','Grimmel Republic');
 add('Arkady',597,'Rebirth','Rebirth:','Grimmel Republic');
 add('Tino the Explorer',170,'Discovery of Lumina','Discovery:','Lumina Continent');
 add('Erilio',278,'Crusade','responsible for');
 add('Jonnes Alister',112,'Independence of Aelefer','declared independence','Aelefer');
 add('Kirivis',-421,'The dragon hall of Baoth','stormed the dragon hall','Ruins of Baoth');
 add('Davos the Magnificent',27,'Founding of the Erisian Empire','Founded:');
 add('Princess Charlotte',158,'Rescued','Rescued');
 add('Fireborn',-528,'Encounter at Dragonreach','appeared before him','Dragonreach');
 for(const name of ['Diana','Julian the Dragon Tamer','Korvald','Plenio'])add(name,-528,'Period of activity','Era: Active','',true);
}
const lifeBirth=i=>lifeFacts.get(i)?.find(e=>e.title==='Birth');
const tiedTo=(e,i)=>e.refs.includes(i)||nameRefs.get(e.key)?.includes(i);
const personEvents=i=>allEntries().filter(e=>tiedTo(e,i));
const lifeRows=i=>[...lifeFacts.get(i)||[],...personEvents(i)].sort((a,b)=>(a.start??Infinity)-(b.start??Infinity));
const personPins=i=>localEntries().filter(e=>e.refs.includes(i)&&e.point).sort((a,b)=>a.start-b.start||a.end-b.end);
const neighborsOf=i=>related(i).filter(j=>people.includes(j)).sort((a,b)=>docs[a].name.localeCompare(docs[b].name));
function dateProfiles(t){
 const entries=entriesAt(t);
 return summaryList('People & families at this date',people.flatMap(i=>{
  const fact=lifeFacts.get(i)?.find(e=>activeIn(e,t));
  if(!fact&&!entries.some(e=>tiedTo(e,i)))return [];
  return [profileBtn(i,fact?(fact.approx||'')+fact.title:'Mention')]
 }))
}
function profileMentions(e){
 const list=people.filter(i=>tiedTo(e,i));
 return list.length?summaryList('People & families',list.map(i=>profileBtn(i,nameRefs.get(e.key)?.includes(i)?'Named in text':'Linked'))):''
}
function peopleAt(i){
 if(i<0||people.includes(i)||!docs[i])return '';
 const list=neighborsOf(i);
 return summaryList('People & families',list.map(j=>profileBtn(j,hasLink(j,i)?'Mentions this article':'Mentioned here')))
}
function placesOf(i){
 const points=eventLocations({refs:related(i)}).filter(p=>p.kind!=='Label'||['Locations','Nations'].includes(docs[p.i].cat));
 const ruins=keys['ruins-of-baoth'],j=meta(ruins)?.doc;
 if(j>=0&&related(i).includes(j)&&!points.some(p=>p.i===j))points.push({i:j,at:chart(...parts[ruins].point),kind:'Landmark',name:parts[ruins].name});
 return points.sort((a,b)=>Number(hasLink(i,b.i))-Number(hasLink(i,a.i))||a.name.localeCompare(b.name))
}
function pathBetween(a,b,rolesOnly=false){
 if(!people.includes(a)||!people.includes(b))return [];
 const queue=[[a]],seen=new Set([a]);
 for(const path of queue){
  const i=path.at(-1);if(i===b)return path;
  for(const j of neighborsOf(i)){
   if(seen.has(j)||rolesOnly&&!relations.has(pathPair(i,j)))continue;
   seen.add(j);queue.push([...path,j])
  }
 }
 return []
}
function evidenceFor(i,j){
 const rows=relations.get(pathPair(i,j))||[];
 return [i,j].map(from=>{
  const to=from===i?j:i;if(!hasLink(from,to))return '';
  const lines=rows.filter(r=>r.i===from).map(r=>r.line);
  if(!lines.length)lines.push(sourceLine(from,to));
  return '<div class="lifeSource">'+docBtn(from)+lines.filter(Boolean).map(s=>'<p>'+esc(excerpt(s))+'</p>').join('')+'</div>'
 }).join('')
}

let peopleQuery='',peopleScope='all';
views.people=()=>['People & families',
 '<input type="search" id="peopleQuery" aria-label="Find a profile" placeholder="Search names and aliases" value="'+esc(peopleQuery)+'">'+
 combo('peopleScope','Collection',[['all','All profiles'],['family','Family articles'],['dated','With a dated entry'],['current','Mentioned in '+dateName(year)],['mapped','With a map reference'],['mine','With my events']],peopleScope)+
 btn('pathFinder','Find a connection',profileId('Emrys'))+
 '<div id="peopleRows"></div>',()=>{
 const known=new Set([...anchors.filter(a=>['Locations','Nations'].includes(docs[a[0]].cat)).map(a=>a[0]),...areaKeys.map(areaDoc),...docs.flatMap((d,i)=>d.places?[i]:[])]);
 const entries=allEntries(),personal=localEntries();
 const indexed=people.map(i=>({i,search:normal([docs[i].name,...docs[i].alias].join(' ')),
  family:isHouse(i),current:lifeFacts.get(i)?.some(e=>activeIn(e,year))||entries.some(e=>e.start!==null&&activeIn(e,year)&&tiedTo(e,i)),dated:lifeFacts.has(i)||entries.some(e=>e.start!==null&&tiedTo(e,i)),
  mapped:related(i).some(j=>known.has(j))||personal.some(e=>e.point&&tiedTo(e,i)),mine:personal.some(e=>tiedTo(e,i))}));
 function show(){
  const q=normal(peopleQuery),hits=indexed.filter(v=>(peopleScope==='all'||v[peopleScope])&&v.search.includes(q));
  const featured=!q&&peopleScope==='all';
  $('peopleRows').innerHTML=(featured?cap('Grimmel households')+'<div class="houseGrid">'+families.map(n=>profileBtn(profileId(n),'')).join('')+'</div>'+
   bar(...['Emrys','Lucien','Mana'].map(n=>profileBtn(profileId(n))))+cap('Index'):'')+
   note(hits.length+' of '+people.length+' articles')+hits.map(({i,family})=>profileBtn(i,family?'Family':lifeBirth(i)?'Born '+spanLabel(lifeBirth(i)):docs[i].fields.status||'')).join('')+
   (!hits.length?btn('clearPeople','Clear filters'):'')
 }
 $('peopleQuery').oninput=e=>{peopleQuery=e.target.value;show()};
 $('peopleScope').onchange=e=>{peopleScope=e.target.value;show()};show()
}];
actions.clearPeople=()=>{peopleScope='all';peopleQuery='';refresh()};
function profileHead(i){
 const birth=lifeBirth(i),d=docs[i],alias=d.alias.filter(a=>a!==d.name)[0];
 const lines=[isHouse(i)?'Family':alias,d.fields.species,birth?'Born '+spanLabel(birth):''].filter(Boolean);
 return (lines.length?'<div class="profileIntro">'+esc(lines.join(' · '))+'</div>':'')+
 '<div role="navigation" class="profileTabs" aria-label="Profile sections">'+[['person',isHouse(i)?'House':'Life'],['ties','Links'],['whereabouts','Places']].map(([act,label])=>
 '<button data-act="'+act+'" data-arg="'+i+'" '+(page===act?'aria-current="page"':'')+'>'+label+'</button>').join('')+'</div>'
}
function householdChart(n){
 const data=familyCards[n];
 function member(name,tag){
  const i=profileId(name),birth=lifeBirth(i);
  return '<button data-act="person" data-arg="'+i+'"><span>'+esc(name.replace(' '+families[n],''))+'</span><small>'+esc([tag,birth?spanLabel(birth):''].filter(Boolean).join(' · '))+'</small></button>'
 }
 return '<div class="houseTree"><div class="houseGrid">'+data.parents.map((name,k)=>member(name,k?'Mother':'Father')).join('')+
 '</div><div class="branch">'+(n?'Children in birth order':'Twins')+'</div><div class="houseGrid children">'+data.children.map(name=>member(name,'')).join('')+'</div></div>'+
 (data.others.length?cap('Also in the household')+data.others.map(([name,t])=>profileBtn(profileId(name),t)).join(''):'')+
 btn('study','Visit household study','h'+n,'Illustrative')+note('The two households are 12 km apart. Their positions and layouts are illustrative.')
}
function profileTimeline(i){
 const rows=lifeRows(i),dated=rows.filter(e=>e.start!==null),other=rows.filter(e=>e.start===null);
 const at=dated.filter(e=>activeIn(e,year));
 const years=[...new Set(dated.flatMap(e=>[e.start,e.end]))].sort((a,b)=>a-b);
 const back=years.findLast(t=>t<year),next=years.find(t=>t>year);
 const step=(t,label)=>'<button '+(t===undefined?'disabled':'data-act="lifeYear" data-arg="'+t+'"')+'>'+label+'</button>';
 const cards=dated.map(e=>{
  const now=activeIn(e,year);
  const label=e.id?'My event':e.raw?'Biography':nameRefs.get(e.key)?.includes(i)?'Timeline · named':'Timeline · linked';
  const detail=e.raw?'<details><summary>Source passage</summary><p>'+esc(excerpt(e.raw))+'</p>'+docBtn(i)+'</details>':
   '<button class="detailLink" data-act="episode" data-arg="'+e.key+'">Open entry '+icon('arrow')+'</button>';
  const locate=e.point?btn('personalPin','Show my pin',e.key):e.place>=0&&placesOf(i).some(p=>p.i===e.place)?btn('focusBio','Locate '+docs[e.place].name,i+':'+e.place):'';
  return '<div class="lifeRow'+(now?' now':'')+'"><button class="lifeStamp" data-act="lifeYear" data-arg="'+e.start+'">'+esc(spanLabel(e))+'</button>'+
   '<small>'+label+'</small><p>'+esc(e.title)+'</p>'+detail+locate+'</div>'
 });
 return cap('Life timeline')+(dated.length?
  '<div class="lifeSteps">'+step(back,'← Earlier')+'<b>'+dateName(year)+'</b>'+step(next,'Later →')+'</div>'+
  '<div class="lifeFilter">'+note(at.length+' active at this date · '+dated.length+' dated references')+'</div>'+
  '<div class="lifeTrack">'+cards.join('')+'</div>':note('No dated entries are linked to this profile.'))+
  summaryList('Other dates',other.map(episodeBtn))
}
views.person=arg=>{
 const i=+arg;if(!people.includes(i))return ['Profile unavailable',btn('people','All profiles')];
 const n=households.get(i),d=docs[i];
 return [d.name,profileHead(i)+(isHouse(i)&&n!==undefined?householdChart(n):'')+
  bar(btn('article','Read article',i),btn('lifeAdd','+ Add event',i))+
  (!isHouse(i)&&n!==undefined?profileBtn(profileId(families[n]),'Household chart'):'')+
  (!eventsStored?note('Session only. Export your full backup before closing.'):'')+
  btn('journeys10','Character journeys',i)+btn('follow9','Follow on historical atlas',i)+profileTimeline(i)+btn('pathFinder','Find a connection',i)+btn('people','All profiles')]
};
actions.lifeAdd=i=>openView('memory','profile-'+docs[i].uid);
actions.lifeYear=t=>{
 const i=+pageArgs[1];setYear(+t);refresh();
 const entries=personPins(i).filter(e=>activeIn(e,year));
 if(entries.length)mapHistory(entries.map(e=>({at:e.point})));
 panel.querySelector('.lifeSteps')?.scrollIntoView({block:'nearest'})
};
function relationshipRow(i,j){
 const rows=relations.get(pathPair(i,j))||[];
 const labels=rows.map(r=>docs[r.i].name+' · '+r.role+' → '+docs[r.j].name);
 return '<section class="tieRow">'+profileBtn(j)+
  (labels.length?labels.map(t=>'<div class="roleText">'+esc(t)+'</div>').join(''):'')+
  '<details><summary>Source passages</summary>'+evidenceFor(i,j)+'</details></section>'
}
views.ties=arg=>{
 const i=+arg,list=neighborsOf(i),labels=list.filter(j=>relations.has(pathPair(i,j))),other=list.filter(j=>!labels.includes(j));
 return [docs[i].name,profileHead(i)+btn('pathFinder','Find a connection',i)+
  note('Roles follow the wording and direction of each source. Other links show where the articles mention each other.')+
  (labels.length?cap('Stated roles · '+labels.length)+labels.map(j=>relationshipRow(i,j)).join(''):'')+
  (other.length?cap('Other references · '+other.length)+other.map(j=>relationshipRow(i,j)).join(''):'')+
  (!list.length?note('No direct links to other profiles in the current book.'):'')+btn('people','All profiles')]
};
let pathTarget=null,pathStrict=false;
views.pathFinder=arg=>{
 const start=people.includes(+arg)?+arg:people[0];
 if(pathTarget===null||pathTarget===start)pathTarget=profileId(docs[start].name==='Lucien'?'Emrys':'Lucien');
 const choices=people.map(i=>[i,profileName(i)]);
 return ['Find a connection',combo('kinFrom','From',choices,start)+combo('kinTo','To',choices,pathTarget)+
  '<label class="checkrow"><input id="onlyRoles" type="checkbox" '+(pathStrict?'checked':'')+'>Only links with a stated role</label>'+
  '<div id="pathContent"></div>'+btn('people','All profiles'),()=>{
  function search(){
   const i=+$('kinFrom').value;pathTarget=+$('kinTo').value;pathStrict=$('onlyRoles').checked;
   const path=pathBetween(i,pathTarget,pathStrict);
   $('pathContent').innerHTML=path.length?note('Shortest chain · '+(path.length-1)+(path.length===2?' link. ':' links. ')+'You can follow links in either direction. Each passage shows who mentions whom.')+
    '<div class="linkChain">'+path.map((j,n)=>{
     if(n===0)return profileBtn(j);
     const prev=path[n-1],rows=relations.get(pathPair(prev,j)),role=rows?.[0];
     const label=role?docs[role.i].name+' · '+role.role+' → '+docs[role.j].name:hasLink(prev,j)?'Article link ↓':'Article link ↑';
     return '<div class="chainEdge"><div class="roleText">'+esc(label)+'</div><details><summary>Source passages</summary>'+evidenceFor(prev,j)+'</details></div>'+profileBtn(j)
    }).join('')+'</div>':note(pathStrict?'No chain with stated roles. Uncheck the filter to include ordinary article links.':'No chain in the current character and family articles.')
  }
  for(const id of ['kinFrom','kinTo','onlyRoles'])$(id).onchange=search;search()
 }]
};

// An association does not assert physical presence. Only a deliberate action
// can send personal pins to the independent route sketcher.
let mapPerson=-1,lifePoints=[],lifeScope='all',chosenPoint=-1;
function lifeStatus(){
 if(page!=='whereabouts'||mapPerson<0||mode!=='political')return '';
 return docs[mapPerson].name+' · '+(lifeScope==='pins'?'Personal pins':lifeScope==='year'?'Personal pins · '+dateName(year):'Map references and personal pins')
}
function drawLifeMap(){
 if(page!=='whereabouts'||mode!=='political')return;
 const order=lifePoints.map((_,k)=>k);
 if(chosenPoint>=0)order.unshift(...order.splice(chosenPoint,1));
 for(const k of order){
  const p=lifePoints[k];if(!p)continue;
  const text=p.kind==='Label'?p.name+' · label':p.name;
  const title=text.length>30?text.slice(0,28)+'…':text;
  ticket(p.at,title,p.entry?'episode':p.kind==='Landmark'?'article':'lifePlace',p.entry?.key??(p.kind==='Landmark'?p.i:k),p.entry?'#94e3d4':'#f0cf91')
 }
}
function showPersonalPin(id){
 const e=localEntries().find(v=>v.id===id);
 if(!e?.point)return;
 setYear(e.start);mapHistory([{at:e.point}])
}
function placeLine(p,k){
 return '<div class="lifePlace'+(p.entry?' personal':'')+(k===chosenPoint?' chosen':'')+'">'+
  btn('lifeFocus',p.name,k,p.entry?spanLabel(p.entry):p.kind)+
  (p.entry?'<button class="detailLink" data-act="episode" data-arg="'+p.entry.id+'">Event details</button>':
  '<details><summary>'+(hasLink(mapPerson,p.i)?'Referenced by this profile':'Profile mentioned here')+'</summary>'+evidenceFor(mapPerson,p.i)+(hasLink(p.i,mapPerson)?'':docBtn(p.i))+'</details>')+'</div>'
}
function lifeZoom(p){
 if(p.entry)return fit*450;
 if(p.kind==='World area'){
  const area=areaKeys.find(n=>areas[n].pin===p.at);
  if(area){
   const [l,t,r,b]=areas[area].box;
   return lim(Math.min(W*.67/Math.max(1,r-l),H*.64/Math.max(1,b-t)),fit*4,fit*100)
  }
 }
 return fit*(p.kind==='Label'?9:p.kind==='Landmark'?27:54)
}
function fitLifePoints(){
 if(lifePoints.length===1)glide(...lifePoints[0].at,lifeZoom(lifePoints[0]));
 else if(lifePoints.length)frame(lifePoints.map(p=>p.at),fit*85)
}
function loadLifePoints(i){
 const personal=personPins(i).filter(e=>lifeScope!=='year'||activeIn(e,year)).map(e=>({at:e.point,name:e.title,entry:e}));
 lifePoints=[...personal,...(lifeScope==='all'?placesOf(i):[])];
 chosenPoint=-1;
 $('pointList').innerHTML=lifePoints.length?btn('lifeFrame','Fit all references','',lifePoints.length+' points')+
  lifePoints.map(placeLine).join(''):note(lifeScope==='year'?'No personal pins active in '+dateName(year)+'.':'No matching map references. Add an event with a pin to mark a location.');
 fitLifePoints();
 requestPaint()
}
function focusLifePoint(k){
 const p=lifePoints[k];if(!p)return;
 chosenPoint=k;
 if(p.entry&&lifeScope!=='year'){setYear(p.entry.start);setMode('political');$('lifeScope').options[2].textContent='Personal pins · '+dateName(year)}
 panel.querySelectorAll('.lifePlace').forEach((el,j)=>el.classList.toggle('chosen',j===k));
 glide(...p.at,lifeZoom(p));requestPaint()
}
function personalSketch(i){
 const pts=[];
 for(const e of personPins(i))if(!pts.length||measurePath([pts.at(-1),e.point])>1e-8)pts.push(e.point.slice());
 return pts
}
views.whereabouts=arg=>{
 const i=+arg,pts=personalSketch(i),pins=personPins(i),n=households.get(i);
 if(i!==mapPerson)lifeScope='all';
 mapPerson=i;
 const overlap=pins.some((p,k)=>k&&pins[k-1].end>=p.start);
 return [docs[i].name,profileHead(i)+
  combo('lifeScope','Map content',[['all','All references and personal pins'],['pins','Personal pins · all dates'],['year','Personal pins · '+dateName(year)]],lifeScope)+
  note('Gold marks article references. Labels show original lettering positions. Teal marks your event pins. A reference alone cannot establish a visit.')+
  btn('journeys10','Character journeys',i)+bar(btn('lifeAdd','+ Add event',i),btn('epochs','Timeline', '',dateName(year)))+
  '<div id="pointList"></div>'+
  (n!==undefined?btn('study','Visit household study','h'+n,'Illustrative'):'')+
  (pts.length>1?cap('Route sketch')+note('Copy all personal pins in order of start year. The sketch uses 597 AGD surface geography. No journey is assumed or saved.')+
    (overlap?note('Some date ranges overlap. Check the order before saving.'):'')+
    (pts.length<=128?btn('sketchLife','Trace personal pins',i,pts.length+' stops'):note('The route editor supports 128 stops.')):'')+
  btn('people','All profiles'),()=>{
   setMode('political');setStrata('combined',false);
   $('lifeScope').onchange=e=>{lifeScope=e.target.value;loadLifePoints(i)};
   loadLifePoints(i)
  }]
};
Object.assign(actions,{
 personalPin:id=>{showPersonalPin(id);if(page==='person')refresh()},
 focusBio:arg=>{
  const [i,j]=arg.split(':').map(Number);
  lifeScope='all';openView('whereabouts',i);focusLifePoint(lifePoints.findIndex(p=>p.i===j))
 },
 lifeFrame:()=>{chosenPoint=-1;panel.querySelectorAll('.lifePlace').forEach(el=>el.classList.remove('chosen'));fitLifePoints()},
 lifePlace:k=>{const p=lifePoints[+k];if(p)openView('article',p.i)},
 lifeFocus:k=>focusLifePoint(+k),
 sketchLife:i=>{
  const pts=personalSketch(+i);
  if(pts.length>=2&&pts.length<=128)startCourse(pts,('Personal sketch · '+docs[i].name).slice(0,90))
 }
});
