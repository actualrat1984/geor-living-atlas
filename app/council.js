// Group by stable nation ID. Shared titles, neighboring borders and textual
// mentions alone never create a political relationship.
const holdingGroups=new Map();
for(const k of regions){
 const id=parts[k].nation;
 if(!holdingGroups.has(id))holdingGroups.set(id,[]);
 holdingGroups.get(id).push(k)
}
const estateName=id=>parts[keys[id]].name;
const realmStates={documented:'Documented member',inferred:'Inferred member',draft:'Draft member',removed:'Draft independence',unknown:'No membership recorded'};
const stateColors={documented:'#edc675',inferred:'#d3996a',draft:'#58d5c6',removed:'#d394de',unknown:'#71808a'};
const estateState=k=>parts[k].empire||(activeDrafts().some(d=>d.type==='Affiliation'&&d.target===k&&d.affiliation==='independent')?'removed':'unknown');
const emptyCouncil=()=>({term:'',state:'',rank:'',level:'',id:''});
let council=emptyCouncil();
function validCouncil(v){
 return v&&typeof v.term==='string'&&v.term.length<=140&&(!v.id? v.id==='':holdingGroups.has(v.id))&&
 (v.level===''||['Surface','Ethimas','Azurian'].includes(v.level))&&(v.rank===''||ranks.includes(v.rank))&&
 (v.state===''||Object.hasOwn(realmStates,v.state))
}
function councilHit(k){
 const {id,term,state,rank,level}=council;
 if(id)return id===parts[k].nation;
 return (!state||estateState(k)===state)&&(!rank||rankOf(k)===rank)&&(!level||level===meta(k).layer)&&
 (!term||normal([estateName(parts[k].nation),parts[k].name,...(toDoc(k)?.alias||[])].join(' ')).includes(normal(term)))
}
function estatePaint(k){
 const hit=councilHit(k);
 return [hit,hit?stateColors[estateState(k)]+'eb':'#102539cf']
}
function fitCouncil(){
 const pts=regions.filter(councilHit).flatMap(k=>{
  const [l,t,r,b]=earth.shapes[k].box;return [chart(l,t),chart(r,b)]
 });
 frame(pts)
}
function estateRows(){
 const hits=regions.filter(councilHit),ids=[...new Set(hits.map(k=>parts[k].nation))].sort((a,b)=>estateName(a).localeCompare(estateName(b)));
 return note(ids.length+' political records · '+hits.length+' matching territories')+
 Object.entries(realmStates).map(([key,label])=>{
  const n=hits.filter(k=>estateState(k)===key).length;
  return n?'<span class="affKey" style="--key:'+stateColors[key]+'">'+label+' · '+n+'</span>':''
 }).join('')+(hits.length?btn('fitCouncil','Fit matches'):'')+
 ids.map(id=>{
  const ks=holdingGroups.get(id),found=ks.filter(councilHit),k=found[0];
  return btn('estate',estateName(id),id,ks.length>1?found.length+' of '+ks.length+' holdings':rankOf(k))
 }).join('')
}
function enterCouncil(id=''){
 if(mode!=='hierarchy')setMode('hierarchy');
 if(strata!=='combined')setStrata('combined');
 council.id=id
}
views.hierarchy=()=>{
 enterCouncil();
 return ['Political hierarchy',note('The 597 AGD register groups territories by political record. Imperial status includes visible affiliation drafts for '+dateName(year)+'. Other edits leave the register intact.')+
 bar(btn('empire','Empire'),btn('mode','Direct rule','domain'))+
 inp('realmTerm','Nation, holding or alias',council.term,'search')+
 combo('realmState','Erisian Empire',[['','All affiliations'],...Object.entries(realmStates)],council.state)+
 '<div class="yearPair">'+combo('realmRank','Rank',[['','All ranks'],...ranks.map(t=>[t,t])],council.rank)+
 combo('realmLevel','Location',[['','All'],...['Surface','Ethimas','Azurian'].map(t=>[t,t])],council.level)+'</div>'+
 btn('clearCouncil','Clear filters')+'<div id="realmList"></div>',()=>{
  const show=()=>{$('realmList').innerHTML=estateRows();requestPaint()};
  $('realmTerm').maxLength=140;
  $('realmTerm').oninput=e=>{council.term=e.target.value;show()};
  for(const f of ['State','Rank','Level'])$('realm'+f).onchange=e=>{council[f.toLowerCase()]=e.target.value;show()};
  show()
 }]
};
views.estate=id=>{
 enterCouncil(id);
 const group=holdingGroups.get(id),head=keys[id],neighbors=[...new Set(group.flatMap(k=>meta(k).adj).filter(k=>!group.includes(k)))];
 const readings=[...new Set(group.map(k=>meta(k).doc).filter(i=>i>=0))];
 return [estateName(id),bar(btn('hierarchy','All records'),btn('fitCouncil','Fit holdings'))+
 note('Affiliations at '+dateName(year)+' include active drafts. Grouping follows the 597 AGD register.')+
 (head===keys.kennberg?note('The imperial account identifies Kennberg as the emperor’s personal domain. Direct rule is marked only on the principal territory.')+readBtn('Erisian Empire')+readBtn('Hermes Kennensbach'):'')+
 group.slice().sort((a,b)=>Number(b===head)-Number(a===head)).map(k=>{
  const state=estateState(k),original=priorAffiliation[k]||'unknown';
  return '<section class="holding" style="--key:'+stateColors[state]+'">'+cap(k===head?'Principal territory':'Linked holding')+
   btn('place',parts[k].name,k,meta(k).layer)+note(rankOf(k)+' · '+realmStates[state])+
   (state===original?'':note('Original register · '+realmStates[original]))+'</section>'
 }).join('')+
 (group.some(k=>parts[k].empire)?btn('empire','Erisian Empire'):'')+
 summaryList('Source articles',readings.map(pathBtn))+summaryList('Adjacent territories',neighbors.map(k=>btn('estate',parts[k].name,parts[k].nation,estateName(parts[k].nation)))),fitCouncil]
};
actions.clearCouncil=()=>{council=emptyCouncil();refresh()};
actions.fitCouncil=fitCouncil;

// A and B measure direct wiki references in either direction.
let compareSubject=-1;
const shadeKeys=['#132b3b','#ffcf68','#56dbc8','#dba5ff'];
const matchSet=ids=>!ids.length?0:subject<0?1:Number(ids.includes(subject))+2*Number(compareSubject>=0&&ids.includes(compareSubject));
const topicColor=ids=>shadeKeys[matchSet(ids)]+'d6';
function themeMatches(){
 return [...regions.map(k=>[k,topicDocs(k),false]),...areaKeys.map(n=>[n,areaTopics(n),true])].filter(([,ids])=>ids.length)
}
function themeReport(rows){
 const choices=rows.map(([i,ks])=>[i,docs[i].name+' · '+ks.length]);
 const matches=themeMatches();
 let html=note('A match is a direct article link in either direction. Counts combine territories and world areas. They do not measure population or control.')+
 combo('subject','A · Subject',[[-1,'All related articles'],...choices],subject);
 if(subject>=0)html+=combo('compareSubject','B · Compare with',[[-1,'No comparison'],...choices.filter(([i])=>i!==subject)],compareSubject)+
  docBtn(subject)+(compareSubject>=0?docBtn(compareSubject):'');
 if(!matches.length)return html+note('No mapped references for this selection.');
 html+=btn('fitThemes','Fit all matches','',matches.length+' places');
 if(compareSubject<0)return html+summaryList('Territories',matches.filter(r=>!r[2]).map(([k,ids])=>btn('place',parts[k].name,k,ids.length+' refs')))+
  summaryList('World areas',matches.filter(r=>r[2]).map(([n])=>areaBtn(n)));
 const names=['','A only','B only','Both'];
 for(const t of [3,1,2]){
  const rows=matches.filter(([,ids])=>matchSet(ids)===t);
  html+='<span class="affKey" style="--key:'+shadeKeys[t]+'">'+names[t]+' · '+rows.length+'</span>'+
   summaryList('View places',rows.map(([k,ids,area])=>{
    const i=area?areaDoc(k):meta(k).doc;
    const arrows=ids.map(j=>(j===subject?'A':'B')+(hasLink(i,j)?hasLink(j,i)?' ↔':' ←':' →')).join('  ');
    return btn(area?'area':'place',area?areaName(k):parts[k].name,k,arrows+' place')
   }))
 }
 return html+note('A → place means the subject links to the place. A ← place means the place links to the subject. ↔ indicates both directions.')
}
actions.fitThemes=()=>{setStrata('combined');frame(themeMatches().map(([k,,area])=>area?areas[k].pin:mark(k)),fit*65)};
function themeEvidence(place,subjects){
 if(place<0||!subjects.length)return '';
 return summaryList(modes[mode]+' references',subjects.map(j=>{
  const prefix=compareSubject<0?'':j===subject?'A · ':'B · ';
  const direction=hasLink(place,j)?hasLink(j,place)?'Both directions':'Place cites subject':'Subject cites place';
  return '<details><summary>'+esc(prefix+docs[j].name)+'</summary>'+note(direction)+evidenceFor(place,j)+
   (hasLink(j,place)?'':docBtn(j))+'</details>'
 }))+btn('modeInfo','Return to '+modes[mode].toLowerCase()+' filters',mode)
}
