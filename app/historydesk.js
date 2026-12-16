// Continuous camera with optional paired historical maps.
function leavePast(){
 pause9();$('pastRail').hidden=true;document.body.classList.remove('pastActive')
}
function pause9(){
 if(pastRun)clearInterval(pastRun);pastRun=0;
 if($('play9'))$('play9').textContent='Play'
}
function drawRail9(){
 const rail=$('pastRail');rail.hidden=false;
 rail.innerHTML='<div class="railHead9"><button data-act="fold9">'+(pastFold?'Show timeline':'Collapse')+'</button><strong id="stamp9"></strong><span id="age9"></span></div>'+
 (pastFold?'':'<div class="railRow9"><button aria-label="Previous change" data-act="step9" data-arg="-1">‹</button><button id="play9" data-act="play9">Play</button><button aria-label="Next change" data-act="step9" data-arg="1">›</button><input id="scrub9" aria-label="Step through history" type="range" min="0" step="1"></div>');
 if(!pastFold)$('scrub9').oninput=e=>{pause9();go9(historicalSteps9()[+e.target.value],true)}
}
function labelRail9(){
 $('stamp9').textContent=dateName(year);$('age9').textContent=ageLabel9(year);
 if(!pastFold){
  const steps=historicalSteps9(),el=$('scrub9');
  $('play9').disabled=steps.length<2&&year===steps[0];
  el.max=steps.length-1;el.value=Math.max(0,steps.findLastIndex(v=>v<=year));
  el.setAttribute('aria-valuetext',dateName(year));$('play9').textContent=pastRun?'Pause':'Play'
 }
}
function go9(t,keep=false){
 if(!keep)pause9();if(!inCalendar(+t))return;
 setYear(+t);pastPoint=null;pastPick='';refreshPast9()
}
function step9(dir,automatic=false){
 const steps=historicalSteps9(),t=dir<0?steps.findLast(v=>v<year):steps.find(v=>v>year);
 if(t===undefined){pause9();return}
 go9(t,automatic);
 const e=earthCases.find(r=>r.t===t&&r.at&&atlasHistory9[r.kind]);
 const person=recordsFor9(followed9).find(row=>row.at&&activeIn(row.e,t));
 if($('follow9').checked){
  if(person)focus9({at:person.at,width:person.e.id?70:390});
  else if(e&&followed9<0)focus9(e)
 }
 if(automatic&&t===steps.at(-1))pause9()
}
function play9(){
 if(pastRun){pause9();return}
 const steps=historicalSteps9();
 if(year>=steps.at(-1)){
  go9(steps[0]);
  const first=recordsFor9(followed9).find(row=>row.at&&activeIn(row.e,year));
  if(first&&$('follow9').checked)focus9({at:first.at,width:first.e.id?70:390})
 }
 if(steps.length===1)return;
 pastRun=setInterval(()=>{if(page!=='past'){pause9();return}step9(1,true)},pastSpeed);
 labelRail9()
}
function focus9(e){
 if(!e?.at)return;
 const pw=pastCompare===null?W:W/2;
 const size=Math.min(pw/e.width,(H-80)/(e.width*.7));
 let [u,v]=e.at;
 if(e.id==='tino'){u=(u+ven9[0])/2;v=(v+ven9[1])/2}
 if(e.id==='rise'){[u,v]=chart(6025,4370)}
 glide(u,v,Math.max(fit,size),540)
}
function visit9(id,compare=false,keepDate=false){
 pause9();const e=case9(id);if(!e)return;
 pastPoint=null;pastPick=id;atlasHistory9[e.kind]=true;
 if(!keepDate){followed9=-1;pastLayer='combined';setYear(e.t);if(compare)pastCompare=Math.max(-15000,e.t-1)}
 refreshPast9();focus9(e);panel.scrollTop=0
}
function caseRow9(e){
 return '<button class="row9" data-act="visit9" data-arg="'+e.id+'" style="--case:'+palette9[e.kind]+'"><span>'+esc(chronLabel9(e))+'</span><b>'+esc(e.title)+'</b></button>'
}
function caseInfo9(e){
 return '<article class="record9" style="--case:'+palette9[e.kind]+'"><small>'+esc(chronLabel9(e)+' · '+categories9[e.kind])+'</small><h3>'+esc(e.title)+'</h3>'+note(e.detail)+
 (['fall','rise','ruins'].includes(e.id)?summaryList('Date evidence',['Baoth','Ethimas Sky Island','Complete Timeline'].map(v=>readBtn(v))):'')+
 bar(e.t>-15000?btn('before9','Before & after',e.id):'',e.at?btn('focus9','Locate',e.id):'')+
 (e.t!==year?btn('visit9','Go to '+chronLabel9(e),e.id):'')+readBtn(e.source)+
 (e.id==='births'?btn('pilot','Grimmel study'):'')+'</article>'
}
function pointInfo9(p){
 const desc=t=>{
  const v=pointAt9(p,t),skyPoint=registerOwner(p,'sky');
  return '<div class="record9"><small>'+esc(dateName(t))+'</small><h3>'+esc(v.ref)+'</h3>'+
   note(t===597?'597 AGD reference':eth.has(skyPoint)&&t< -421?'Ethimas had not risen. Ground names refer to the modern register.':'Modern locator only. Historical ownership is unverified.')+
   (v.k&&t===597&&priorAffiliation[v.k]?note('Erisian membership · '+priorAffiliation[v.k]):'')+
   v.known.map(caseRow9).join('')+v.here.map(d=>btn('revision',d.name,drafts.indexOf(d),'Private · '+d.type)).join('')+
   (v.here.length>1?note('Multiple active records. Review the dates and claims separately.'):'')+'</div>'
 };
 return cap('Selected location')+(pastCompare===null?'':desc(pastCompare))+desc(year)+bar(btn('probe9','Point history'),btn('clear9','Clear selection'))
}
function datedRows9(){
 const e=case9(pastPick),local=periodDrafts9(year);
 let html=pastPoint?pointInfo9(pastPoint):e?caseInfo9(e):'';
 html+=lifePanel9();
 if(pastCompare!==null){
  const changed=between9(pastCompare,year),draft=periodDiff9(pastCompare,year);
  html+=cap('Between the two dates')+(changed.length?changed.slice(0,4).map(caseRow9).join('')+summaryList('More changes',changed.slice(4).map(caseRow9)):note('No catalogued geographic transition in this interval.'))+
   draft.map(d=>btn('revision',d.name,drafts.indexOf(d),'Draft · '+(activeIn(d,year)?'right':'left'))).join('')+
   summaryList('Only on the left',entriesAt(pastCompare).filter(d=>!activeIn(d,year)).map(episodeBtn))+
   summaryList('Only on the right',entriesAt(year).filter(d=>!activeIn(d,pastCompare)).map(episodeBtn))
 }
 const current=earthCases.filter(v=>v.t===year);
 const events=entriesAt(year);
 html+=cap(dateName(year)+(year>597?' · Future':year===597?' · Present':' · Past'))+
  current.filter(v=>e!==v).map(caseRow9).join('')+
  (events.length?events.map(episodeBtn).join(''):note('No timeline event assigned to this exact year.'))+
  dateProfiles(year)+summaryList('Private map drafts',local.map(d=>btn('revision',d.name,drafts.indexOf(d),names[d.layer])))+
  (ageSource9(year)>=0?docBtn(ageSource9(year)):'')+
  summaryList('Last recorded changes',lastChanges9(year).map(caseRow9));
 return html
}
function refreshPast9(){
 if(page!=='past')return;
 const dates=profileDates9();
 if(!dates.length&&pastTrack==='profile')pastTrack='changes';
 $('track9').querySelector('[value=profile]').disabled=!dates.length;
 $('track9').value=pastTrack;
 labelRail9();
 $('year9').value=year;$('layer9').value=pastLayer;
 $('baseBox9').hidden=pastCompare===null;
 if(pastCompare!==null)$('baseYear9').value=pastCompare;
 $('compare9').textContent=pastCompare===null?'Compare years':'Single map';
 $('swap9').hidden=pastCompare===null;
 $('period9').textContent=ageLabel9(year);
 $('side9').textContent=pastCompare===null?'Year':'Right year';
 $('when9').value=ageAt9(year);$('profile9').value=followed9;
 $('tour9').value=eraSubjects9.find(row=>row[0]===pastPick)?.[0]||'';
 for(const k of Object.keys(atlasHistory9))$('opt9_'+k).checked=atlasHistory9[k];
 $('results9').innerHTML=datedRows9();
 $('key9').textContent=!atlasHistory9.outlines?'Reference outlines hidden.':year===597&&pastCompare===null?
   (atlasHistory9.imperial?'Gold shows imperial membership. Stripes mark uncertain ties.':'Colors show the 597 AGD register.'):
   'Hatching locates changes on 597 outlines. Earlier borders are unknown.';
 $('legend9').textContent=(atlasHistory9.outlines&&(year===597||pastCompare===597)?'597 AGD shows the reference map. '+(atlasHistory9.imperial?'Gold marks imperial members. Stripes indicate uncertain ties. ':''):'')+
  'The map uses 597 coastlines as a reference. Pins mark recorded events. Earlier and future frontiers are unknown.';
 requestPaint()
}
function catalog9(){
 const term=normal($('find9').value);
 const filtered=earthCases.filter(e=>(pastScope==='all'||e.kind===pastScope)&&normal([e.title,e.source,e.detail,chronLabel9(e)].join(' ')).includes(term));
 $('records9').innerHTML=note(filtered.length+' changes')+filtered.map(caseRow9).join('')
}
function bindPast9(){
 drawRail9();refreshPast9();catalog9();
 for(const id of ['year9','baseYear9'])$(id).onchange=evt=>{
  const t=evt.target.valueAsNumber;
  pause9();if(!inCalendar(t)){refreshPast9();return}
  if(id==='year9')go9(t);else{pastCompare=t;refreshPast9()}
 };
 $('when9').onchange=e=>go9(ageStarts[+e.target.value]);
 $('layer9').onchange=e=>{pastLayer=e.target.value;refreshPast9()};
 $('tour9').onchange=e=>{if(e.target.value)visit9(e.target.value,true)};
 $('profile9').onchange=e=>{if(+e.target.value===-1)actions.unfollow9();else follow9(+e.target.value)};
 $('scope9').onchange=e=>{pastScope=e.target.value;catalog9()};
 $('find9').oninput=catalog9;
 $('track9').onchange=e=>{pause9();pastTrack=e.target.value;labelRail9()};
 $('speed9').onchange=e=>{const again=pastRun;pause9();pastSpeed=+e.target.value;if(again)play9()};
 for(const k of Object.keys(atlasHistory9))$('opt9_'+k).onchange=e=>{atlasHistory9[k]=e.target.checked;refreshPast9()};
}
const historySpeeds=[800,1800,3500,6000];
views.past=()=>{
 document.body.classList.add('pastActive');
 if(mode!=='history')setMode('history');
 if(strata!=='combined')setStrata('combined',false);
 return ['Historical atlas',
 '<div id="period9" class="pastTag9"></div>'+
 '<div class="yearPair"><div id="baseBox9"><label class="field">Left year<input id="baseYear9" type="number" min="-15000" max="610" step="1"></label></div>'+
 '<label class="field"><span id="side9">Year</span><input id="year9" type="number" min="-15000" max="610" step="1"></label></div>'+
 '<div class="pastOps9"><button id="compare9" data-act="compare9"></button><button id="swap9" data-act="swap9">Swap</button><button data-act="today9">597 AGD</button></div>'+
 combo('tour9','Compare a turning point',[['','Choose a change…'],...eraSubjects9.map(([id,title,t,v])=>[id,chronLabel9(case9(id))+' · '+title])],pastPick)+
 '<div class="pastCaption9">Negative years mean BGD. Both panes share one camera.<br><span id="key9"></span></div>'+
 '<details><summary>Time, layers & playback</summary>'+combo('when9','Jump to an age',ageTitles.map((v,i)=>[i,i+' · '+v]),ageAt9(year))+
 combo('track9','Steps',[['changes','Geographic changes'],['profile','Profile dates'],['all','All indexed dates'],['ages','Ages & present']],pastTrack)+
 combo('speed9','Time per step',historySpeeds.map(ms=>[ms,ms/1000+' seconds']),pastSpeed)+
 '<label class="checkrow"><input type="checkbox" id="follow9" checked>Follow changes on the map</label>'+
 combo('layer9','Projection',Object.entries(names),pastLayer)+
 Object.entries({...categories9,local:'Private events & drafts',outlines:'Reference outlines',imperial:'Imperial membership in 597'}).map(([k,v])=>'<label class="checkrow"><input type="checkbox" id="opt9_'+k+'">'+esc(v)+'</label>').join('')+
 note('Steps are equally spaced. A tilde marks approximate dating. Enter any whole year between −15000 and 610. The current age begins on a shared boundary year.')+'</details>'+
 '<details><summary>Browse '+earthCases.length+' geographic changes</summary>'+inp('find9','Place, year or source','','search')+
 combo('scope9','Topic',[['all','All changes'],...Object.entries(categories9)],pastScope)+'<div id="records9"></div></details>'+
 combo('profile9','Follow a profile',[[-1,'All people and families'],...people.map(i=>[i,profileName(i)])],followed9)+
 '<div id="results9"></div>'+
 cap('Evidence key')+'<p class="muted" id="legend9"></p>'+note('Terrain effects are symbolic. A dated event does not establish continuous ownership. Select a location for a comparison.')+
 btn('lookupYear10','Who was where','',dateName(year))+cap('Your history')+bar(btn('draft9','Author a map change'),btn('newMemory','Add event'))+btn('pastSave9','Save historical view')+btn('export9','Export evidence JSON')+
 bar(btn('epochs','Timeline'),btn('archive','Search events'))+readBtn("Ages of Ge'or")+btn('present','Return to present map'),bindPast9]
};
const validHistoryPoint=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<PW&&p[1]>=0&&p[1]<=PH;
const validPast9=o=>o&&typeof o==='object'&&(o.left===null||inCalendar(o.left))&&Object.hasOwn(names,o.layer)&&typeof o.layer==='string'&&
 (o.point===undefined||o.pick===''&&validHistoryPoint(o.point))&&
 (o.profile===undefined||o.profile===''||who10(o.profile)>=0)&&(o.speed===undefined||historySpeeds.includes(o.speed))&&
 (o.pick===''||!!case9(o.pick))&&typeof o.fold==='boolean'&&['changes','ages','all','profile'].includes(o.steps)&&Object.keys(atlasHistory9).every(k=>typeof o.layers?.[k]==='boolean');
const snapshot9=()=>({profile:docs[followed9]?.uid||'',left:pastCompare,layer:pastLayer,pick:pastPick,...(pastPoint?{point:pastPoint.slice()}:{}),speed:pastSpeed,fold:pastFold,steps:pastTrack,layers:{...atlasHistory9}});
function restore9(o){
 pause9();followed9=o.profile?byUid[o.profile]:-1;pastCompare=o.left;pastLayer=o.layer;pastPick=o.pick;pastPoint=o.point?.slice()??null;pastSpeed=o.speed??1800;pastFold=o.fold;pastTrack=o.steps;
 for(const k of Object.keys(atlasHistory9))atlasHistory9[k]=o.layers[k];
 openView('past')
}
Object.assign(actions,{
 step9:d=>step9(+d),play9,fold9:()=>{pastFold=!pastFold;drawRail9();labelRail9()},
 compare9:()=>{pause9();pastCompare=pastCompare===null?Math.max(-15000,year-1):null;refreshPast9()},
 swap9:()=>{if(pastCompare===null)return;pause9();const v=pastCompare;pastCompare=year;setYear(v);refreshPast9()},
 today9:()=>{followed9=-1;pastCompare=null;pastLayer='combined';go9(597);glide(4510,1348,Math.min(W/1230,H/1020))},
 visit9:id=>visit9(id),case9:id=>visit9(id,false,true),before9:id=>visit9(id,true),focus9:id=>focus9(case9(id)),
 clear9:()=>{pastPoint=null;pastPick='';refreshPast9()},
 probe9:()=>{if(!pastPoint)return;probePoint=pastPoint.slice();probeLayer=pastLayer==='combined'?'surface':pastLayer;openView('probe')},
 draft9:()=>{
  if(!sketch.length&&!form.replaces){
   const e=case9(pastPick);form={type:'Country',start:year,end:year,layer:pastLayer==='combined'?'surface':pastLayer,uid:e?docs[docId(e.source)]?.uid||'':''}
  }
  openView('editor')
 },
 pastSave9:()=>{
  pause9();const v=snapshot((pastCompare===null?'':dateName(pastCompare)+' / ')+dateName(year)+' · '+(pastPoint?'Selected point':docs[followed9]?.name||case9(pastPick)?.title||ageLabel9(year)));
  v.past=snapshot9();if(!validBookmark(v))return;
  bookmarks.unshift(v);saveBookmarks();openView('bookmarks')
 },
 export9:()=>writeFile('Geor-history.json',{format:'geor-history-1',referenceYear:597,scope:'Modern coastlines. Reference points locate evidence only. Private records may be included.',options:snapshot9(),right:report9(year),left:pastCompare===null?null:report9(pastCompare),changes:pastCompare===null?[]:between9(pastCompare,year).map(e=>e.title)})
});

