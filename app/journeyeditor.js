// Working copies are detached from the book, saved routes, events and backups.
let companions10=[],working10=null,pending10=null,editIndex10=-1;
const copyStop10=s=>({name:s.name.slice(0,100),kind:s.kind,at:s.at.slice(),start:s.start,end:s.end,note:s.note.slice(0,5000),companions:[...s.companions||[]]});
const id10=()=>'j-'+(crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2));
function begin10(mode){
 if(working10&&(working10.title||working10.stops.length)&&!confirm('Replace your unsaved working copy?'))return;
 const p=mode==='new'?null:shown10;
 working10={uid:docs[traveler10].uid,id:mode==='edit'?p.id:id10(),
  title:p?(mode==='edit'?p.title:('Copy · '+p.title).slice(0,96)):'',stops:p?p.stops.map(copyStop10):[]};
 editIndex10=-1;pending10=null;openView('edit10')
}
function place10(at){
 pending10=at?.slice()||null;
 $('pin10').textContent=at?'Map point · '+at.map(n=>n.toFixed(3)).join(' / '):'Click the map or choose a location.';
 requestPaint()
}
function showCompanions10(){
 $('companions10').innerHTML=companions10.map((u,j)=>btn('dropMate10',profileName(who10(u)),j,'Remove')).join('');
 $('with10').value=''
}
actions.dropMate10=j=>{companions10.splice(+j,1);showCompanions10()};
function populate10(j=-1){
 editIndex10=j;const s=working10.stops[j];
 $('name10').value=s?.name||'';$('kind10').value=s?.kind||'Travel';
 $('start10').value=s?.start??'';$('end10').value=s?.end??'';
 $('note10').value=s?.note||'';companions10=[...s?.companions||[]];showCompanions10();
 $('hub10').value='';$('put10').textContent=s?'Update stop':'Add stop';
 $('cancelStop10').hidden=!s;place10(s?.at)
}
function list10(){
 $('stops10').innerHTML=working10.stops.map((s,j)=>'<div class="editRow10">'+btn('editStop10',(j+1)+' · '+s.name,j,date10(s))+
  (j?'<button aria-label="Move stop up" data-act="up10" data-arg="'+j+'">↑</button>':'')+
  '<button aria-label="Remove stop" data-act="remove10" data-arg="'+j+'">×</button></div>').join('');
 $('from10').hidden=!!working10.stops.length;
 requestPaint()
}
function warn10(t){$('warn10').textContent=t}
function put10(){
 const s={name:$('name10').value.trim(),kind:$('kind10').value,at:pending10?.slice()||null,
  start:$('start10').value===''?null:$('start10').valueAsNumber,end:$('end10').value===''?null:$('end10').valueAsNumber,
  note:$('note10').value.trim(),companions:companions10.slice()};
 if(s.end===null)s.end=s.start;
 if(!s.name||!s.at){warn10('Give the stop a name and place it on the map.');return false}
 if(!validStop10(s,working10.uid)||$('start10').validity.badInput||$('end10').validity.badInput){
  warn10('Use whole years from −15000 to 610 in ascending order, or leave both dates blank.');return false
 }
 if(editIndex10<0&&working10.stops.length>=128){warn10('A journey can contain up to 128 stops.');return false}
 if(editIndex10<0)working10.stops.push(s);else working10.stops[editIndex10]=s;
 populate10();list10();warn10('Stop added to the working copy.');return true
}
views.edit10=()=>{
 if(!working10)return ['Journey editor',btn('journeys10','Back to journeys')];
 prepare10();
 const i=who10(working10.uid);
 return ['Journey editor',note('Private · '+profileName(i)+' · 597 reference map. Save before closing the file.')+inp('title10','Journey name',working10.title)+
 '<div id="from10">'+combo('import10','Start from a copy',[['','Choose existing points…'],['pins','Personal pins ('+personPins(i).length+')'],...routes.map((r,j)=>[j,r.title])],'')+'</div>'+
 '<div id="stops10"></div>'+
 inp('name10','Stop name','')+combo('kind10','Type',kinds10.map(v=>[v,v]),'Travel')+
 '<div class="yearPair">'+inp('start10','First year','','number')+inp('end10','Last year','','number')+'</div>'+
 note('Negative years mean BGD. Omit the last year for one date or both for an undated stop.')+
 combo('hub10','Map location',[['','Select on map'],...stopNames()],'')+
 '<p id="pin10" class="muted"></p>'+combo('with10','Also present',[['','Add a companion…'],...listPeople10().filter(([v])=>v!==i).map(([v,n])=>[docs[v].uid,n])],'')+
 '<div id="companions10"></div><label class="field">Notes<textarea id="note10" rows="2" maxlength="5000"></textarea></label>'+
 '<p id="warn10" class="hot" role="status"></p>'+
 '<div class="pastOps9"><button id="put10" data-act="put10"></button><button id="cancelStop10" data-act="resetStop10">Cancel edit</button><button data-act="save10">Save journey</button></div>'+
 bar(btn('back','Back'),btn('frameEdit10','Fit stops')),()=>{
  $('name10').maxLength=100;$('title10').maxLength=96;
  $('title10').oninput=e=>working10.title=e.target.value;
  $('with10').onchange=e=>{
   const uid=e.target.value;
   if(uid&&!companions10.includes(uid))companions10.push(uid);
   showCompanions10()
  };
  $('hub10').onchange=e=>{const key=e.target.value;if(!key)return;place10(stops[key]);if(!$('name10').value)$('name10').value=key;glide(...pending10,Math.max(z,fit*8))};
  $('import10').onchange=e=>{
   const key=e.target.value;if(!key||working10.stops.length)return;
   const route=routes[+key];
   const rows=key==='pins'?personPins(i).map(r=>copyStop10({name:r.title,kind:'Historical event',start:r.start,end:r.end,at:r.point,note:r.text})):
    route.pts.map((at,j)=>({name:'Stop '+(j+1),kind:'Travel',at:at.slice(),start:null,end:null,note:'',companions:[]}));
   if(!rows.length||rows.length>128){warn10('Choose a set of 1 to 128 pins.');e.target.value='';return}
   working10.stops=rows;
   if(!$('title10').value)$('title10').value=working10.title=route?.title||'Personal events';
   populate10();list10();actions.frameEdit10()
  };
  list10();populate10(editIndex10)
 }]
};
Object.assign(actions,{
 new10:()=>begin10('new'),copy10:()=>begin10('copy'),revise10:()=>begin10('edit'),
 editStop10:j=>{populate10(+j);$('name10').focus();warn10('')},
 up10:j=>{working10.stops.splice(j-1,0,working10.stops.splice(+j,1)[0]);populate10();list10()},
 remove10:j=>{working10.stops.splice(+j,1);populate10();list10()},
 frameEdit10:()=>fit10(working10.stops.map(s=>s.at)),
 put10,resetStop10:()=>{populate10();warn10('')},
 save10:()=>{
  working10.title=$('title10').value.trim();
  if(!working10.title)return warn10('Enter a journey name.');
  if((editIndex10>=0||companions10.length||pending10||$('name10').value.trim()||$('note10').value.trim()||$('start10').value||$('end10').value)&&!put10())return;
  if(!validPath10(working10))return warn10('Add at least one stop and arrange the dated stops by first year.');
  const {uid,id}=working10;
  mergePaths10([working10],true);working10=null;historyStack.pop();pickPath10(who10(uid),id);openView('journeys10',traveler10,true)
 },
 delete10:()=>{
  if(!shown10?.id.startsWith('j-')||!confirm('Delete this private journey from this device?'))return;
  personal10=personal10.filter(p=>p.id!==shown10.id);persist10();visitPath10(traveler10)
 }
});
