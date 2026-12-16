// A dated fact may have a regional locator. Mentions never imply a visit.
// Store a book UID in saved views, and resolve the session index on load.
let followed9=-1;
function bioPoint9(e){
 if(!e.raw||!docs[e.place])return null;
 switch(docs[e.place].name){
  case 'Grimmel Republic':return origin;
  case 'Moonfang Dominion':return case9('aelis').at;
  case 'Ruins of Baoth':return BAOTH9;
  case 'Lumina Continent':return case9('tino').at;
  case 'Aelefer':return ael9;
  default:return null
 }
}
function recordsFor9(i){
 if(!people.includes(i))return [];
 const entries=lifeRows(i).filter(e=>inCalendar(e.start)&&inCalendar(e.end)&&
  (e.id?atlasHistory9.local:atlasHistory9.people)).map(e=>({
   e,at:e.id?e.point:bioPoint9(e),
   label:e.id?'Private event':e.raw?'Biography':'Timeline mention'
  }));
 for(const p of [...stories10,...personal10]){
  const own=p.id.startsWith('j-');
  if(!(own?atlasHistory9.local:atlasHistory9.people))continue;
  p.stops.forEach((s,k)=>{
   const uid=docs[i].uid;
   if(s.start===null||p.uid!==uid&&!s.companions.includes(uid))return;
   entries.push({label:own?'Private journey':'Book journey',at:s.kind==='Affiliation'?null:s.at,
    e:{start:s.start,end:s.end,title:s.kind+' · '+s.name,journey:p.id,stop:k,source:s.source,own}})
  })
 }
 return entries.sort((a,b)=>a.e.start-b.e.start)
}
function profileDates9(){
 return [...new Set(recordsFor9(followed9).flatMap(({e})=>[e.start,e.end]))].sort((a,b)=>a-b)
}
function lifeReport9(t){
 if(followed9<0)return null;
 return {profile:docs[followed9].path,entries:recordsFor9(followed9).filter(r=>activeIn(r.e,t)).map(({e,label,at})=>({
  kind:label,date:spanLabel(e),title:e.title,referencePoint:at,source:e.journey?(docs[e.source]?.path||e.journey):e.id?e.id:e.raw?docs[e.source].path:chronology.path
 }))}
}
function lifePanel9(){
 if(followed9<0)return '';
 const i=followed9,rows=recordsFor9(i),n=rows.filter(r=>activeIn(r.e,year)).length;
 const cards=rows.map(({e,label,at},j)=>{
  const sides=pastCompare===null?(activeIn(e,year)?'Now':''):[activeIn(e,pastCompare)?'Left':'',activeIn(e,year)?'Right':''].filter(Boolean).join(' + ');
  return '<div class="lifeRow'+(sides?' now':'')+'">'+
   '<button class="lifeStamp" data-act="toLife9" data-arg="'+j+'">'+esc(spanLabel(e))+'</button>'+
   '<small>'+esc([sides,label,at&&!e.journey?(e.id?'Pin':docs[e.place].name):''].filter(Boolean).join(' · '))+'</small>'+
   '<p>'+esc(e.title)+'</p>'+(e.journey?btn('linked10','Open journey',e.journey+':'+e.stop):e.raw?'<details><summary>Source passage</summary><p>'+esc(excerpt(e.raw))+'</p>'+docBtn(i)+'</details>':btn('episode','Read entry',e.key))+'</div>'
 });
 return '<section class="record9" style="--case:#e8b2d6"><small>Following · '+n+' at '+dateName(year)+'</small><h3>'+esc(profileName(i))+'</h3>'+
 btn('journeys10','Character journeys',i)+bar(btn('person','Profile',i),btn('lifeAdd','Add event',i),btn('unfollow9','Stop following'))+
 note(rows.length?'Choose a date to locate the evidence. Pink marks the region of an event. Blue marks a private pin. Mentions alone have no marker.':'No dated records in the enabled layers. You can add a private event.')+
 '<div class="lifeTrack">'+cards.join('')+'</div></section>'
}
function follow9(i){
 if(!people.includes(i))return;
 pause9();followed9=i;pastLayer='combined';pastPoint=null;pastPick='';
 atlasHistory9.people=true;
 const rows=recordsFor9(i),best=rows.find(r=>r.at&&activeIn(r.e,year))||rows.find(r=>r.at)||rows.find(r=>activeIn(r.e,year))||rows[0];
 if(rows.length)pastTrack='profile';
 if(best&&!activeIn(best.e,year))setYear(best.e.start);
 if(page!=='past')openView('past');else refreshPast9();
 if(best?.at)focus9({at:best.at,width:best.e.id?70:390});
 panel.scrollTop=0
}
Object.assign(actions,{
 follow9:i=>follow9(+i),
 unfollow9:()=>{pause9();followed9=-1;refreshPast9()},
 toLife9:j=>{
  const row=recordsFor9(followed9)[+j];if(!row)return;
  pastLayer='combined';go9(row.e.start);
  if(row.at)focus9({at:row.at,width:row.e.id?70:390});
  panel.scrollTop=0
 }
});
