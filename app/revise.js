// Journal links point backwards. A correction replaces a whole feature.
// To represent different dates, keep separate dated operations.
function validJournal(rows){
 if(!Array.isArray(rows))return false;
 const heads=new Map(),seen=new Set();
 for(const d of rows){
  if(!validDraft(d)||seen.has(d.id))return false;
  if(d.replaces){
   if(heads.get(d.replaces)!==d.type)return false;
   heads.delete(d.replaces)
  }
  heads.set(d.id,d.type);seen.add(d.id)
 }
 return true
}
function mergedJournal(rows){
 const ids=new Map(drafts.map(d=>[d.id,d])),next=drafts.slice();
 const signature=d=>JSON.stringify(Object.keys(d).sort().map(k=>[k,d[k]]));
 for(const d of rows){
  if(!ids.has(d.id))next.push(d);
  else if(signature(ids.get(d.id))!==signature(d))return null
 }
 return validJournal(next)?next:null
}
function currentDrafts(){
 const hidden=new Set(drafts.map(d=>d.replaces).filter(Boolean));
 return hidden.size?drafts.filter(d=>!hidden.has(d.id)):drafts
}
const draftPoints=['Site','City','Port','House'];
const flatRing=pts=>pts.map(([u,v])=>[near(u,pts[0][0]),v]);
const orient=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const onLine=(a,b,p)=>Math.abs(orient(a,b,p))<=1e-11&&[0,1].every(i=>p[i]>=Math.min(a[i],b[i])-1e-10&&p[i]<=Math.max(a[i],b[i])+1e-10);
const meets=(a,b,c,d)=>crossing(a,b,c,d)||onLine(a,b,c)||onLine(a,b,d)||onLine(c,d,a)||onLine(c,d,b);
function selfCross(pts){
 const edges=rawSegments(pts);
 for(let i=0;i<edges.length;i++){
  const [a,b]=edges[i],c=edges[(i+1)%edges.length][1];
  if(onLine(a,b,c)||onLine(b,c,a))return true;
  for(let j=i+2;j<edges.length;j++)if((i!==0||j!==edges.length-1)&&meets(a,b,...edges[j]))return true
 }
 return false
}
function footprint(pts){
 const v=flatRing(pts);
 return Math.abs(v.slice(2).reduce((a,p,i)=>a+orient(v[0],v[i+1],p),0))*.5*kmUnit**2
}
function geometryError(d){
 if(d.type==='Border vertex'&&(d.xy.length!==2||d.layer!=='surface'||measurePath(d.xy)>.75*kmUnit))return 'Move a shared surface vertex by at most 0.75 map units.';
 if(areaTypes.includes(d.type)&&d.xy.length>=3){
  const xs=flatRing(d.xy).map(p=>p[0]);
  if(Math.max(...xs)-Math.min(...xs)>=PW/2)return 'Split a boundary that spans half the world into smaller areas.';
  if(selfCross(d.xy))return 'The boundary crosses or doubles back on itself. Move or remove a point.';
  if(footprint(d.xy)<1e-9)return 'This boundary encloses no measurable area.'
 }
 if(lineTypes.includes(d.type)&&d.xy.length>1&&!measurePath(d.xy))return 'Choose at least two distinct points.';
 return ''
}
function compatibleLayers(a,b){
 return a===b||(a==='combined'&&b!=='below')||(b==='combined'&&a!=='below')
}
function conflict(a,b){
 if(!compatibleLayers(a.layer,b.layer)||a.end<b.start||a.start>b.end||(a.type==='County')!==(b.type==='County'))return false;
 const u=a.xy[0][0],A=flatRing(a.xy),B=flatRing(b.xy),shift=near(B[0][0],u)-B[0][0];
 for(const p of B)p[0]+=shift;
 const edges=r=>r.map((p,i)=>[r[(i+r.length-1)%r.length],p]);
 const ea=edges(A),eb=edges(B);
 if(ea.some(([p,q])=>eb.some(([r,s])=>crossing(p,q,r,s))))return true;
 // Collinear boundaries count only when both polygons occupy the same side.
 const sign=r=>Math.sign(r.slice(2).reduce((n,p,i)=>n+orient(r[0],r[i+1],p),0));
 const side=sign(A)*sign(B);
 for(const [p,q]of ea)for(const [r,s]of eb){
  if(Math.abs(orient(p,q,r))>1e-11||Math.abs(orient(p,q,s))>1e-11)continue;
  const i=Math.abs(p[0]-q[0])>Math.abs(p[1]-q[1])?0:1;
  if((q[i]-p[i])*(s[i]-r[i])*side>0&&Math.min(Math.max(p[i],q[i]),Math.max(r[i],s[i]))>Math.max(Math.min(p[i],q[i]),Math.min(r[i],s[i]))+1e-10)return true
 }
 const inside=(p,r,e)=>!e.some(([x,y])=>onLine(x,y,p))&&contains({box:[-2*PW,0,3*PW,PH],loops:[r]},...p);
 return ea.some(([p,q])=>inside(p,B,eb)||inside([(p[0]+q[0])/2,(p[1]+q[1])/2],B,eb))||
  eb.some(([p,q])=>inside(p,A,ea)||inside([(p[0]+q[0])/2,(p[1]+q[1])/2],A,ea))
}
let handleIndex=0,handleMode='',sketchUndo=[],sketchRedo=[];
function resetHandles(){grip=null;handleIndex=0;handleMode='';sketchUndo=[];sketchRedo=[]}
function resetSketch(){resetHandles();form={};tool='';sketch=[];editMsg=''}
function rememberSketch(){sketchUndo.push(sketch.slice());if(sketchUndo.length>80)sketchUndo.shift();sketchRedo=[]}
function placeHandle(xy){
 if(['Affiliation','Merge'].includes(tool))return;
 if(sketch.length>=2048&&handleMode!=='move')return;
 rememberSketch();
 if(draftPoints.includes(tool)){sketch=[xy];handleIndex=0}
 else if(handleMode==='move'&&sketch.length)sketch[handleIndex]=xy;
 else if(handleMode==='insert'&&sketch.length)sketch.splice(++handleIndex,0,xy);
 else{sketch.push(xy);handleIndex=sketch.length-1}
 handleMode=''
}
function editorHeading(){
 return (form.replaces?'<div class="revBanner">Revising a saved feature. The previous version stays in History. Changing the dates replaces its whole interval.</div>':'')+
 note('Choose a feature and press Start. Click the map to add points. Drag to pan. Check draft previews its effects before saving. Use Ctrl or ⌘ with Z to undo a point and Shift+Z to redo it.')+
 btn('audit','Consistency report')
}
function journalList(){
 const live=new Set(currentDrafts());
 return cap('History')+drafts.map((d,i)=>btn('revision',d.name,i,live.has(d)?d.type:'Previous version')).reverse().join('')
}
function revisionTools(d,n){
 const prev=drafts.findIndex(v=>v.id===d.replaces),next=drafts.findIndex(v=>v.replaces===d.id);
 return (d.type==='Affiliation'?note({member:'Erisian Empire',independent:'Independent',custom:'Custom affiliation'}[d.affiliation]):'')+
 (next<0?btn('revise','Edit this feature',n):note('Earlier version · excluded from the active map.')+btn('revision','Next version',next))+
 (prev>=0?btn('revision','Previous version',prev):'')+
 (next<0&&inCalendar(lim(year,d.start,d.end))?btn('showAtDate','Show at an active date',n,dateName(lim(year,d.start,d.end))):'')
}
const editCoords=d=>d.xy.length?d.xy:[d.source,d.target].filter(Boolean).map(mark);
function locateEdit(d){frame(editCoords(d),fit*1200)}
function beginSketch(clear){
 capture();
 if(clear&&sketch.length){rememberSketch();sketch=[];handleIndex=0;handleMode=''}
 tool=form.type;draftVisible=true;setStrata(form.layer,false);applyVertices();editPoint();
 if(tool==='Border vertex')toast('Drag a shared ground vertex at high zoom.')
}
function bindEditor(){
 $('edType').disabled=!!form.replaces;
 $('edName').maxLength=180;
 if(form.uid&&!Object.hasOwn(byUid,form.uid))$('edDoc').add(new Option('Article unavailable · keep link',form.uid,true,true));
 $('edLayer').onchange=e=>{if(tool)setStrata(e.target.value,false)};
 if(form.layer==='combined')$('edLayer').add(new Option('Combined','combined',true,true));
 function fields(){
  const t=$('edType').value;
  for(const [id,hide] of [['edOwner',!['Affiliation','Merge','Transfer','County','Enclave',...draftPoints].includes(t)],['edFrom',t!=='Merge'],['edAff',t!=='Affiliation']]){
   $(id).parentElement.hidden=hide
  }
 }
 $('edType').onchange=e=>{
  if(sketch.length&&!confirm('Changing the feature type clears the unfinished sketch. Continue?')){
   e.target.value=form.type;return
  }
  tool='';resetHandles();sketch=[];fields();capture();editPoint()
 };
 for(const el of panel.querySelectorAll('input,select,textarea'))el.addEventListener('change',()=>{capture();$('preflight').innerHTML=''});
 fields();renderHandles()
}
function renderHandles(){
 if(!$('handleTools'))return;
 $('preflight').innerHTML='';
 handleIndex=lim(handleIndex,0,Math.max(0,sketch.length-1));
 const t=tool||form.type,n=sketch.length;
 const stats=n>1?(areaTypes.includes(t)&&n>=3?footprint(sketch).toLocaleString('en-US',{maximumFractionDigits:3})+' km² · '+distance(measurePath([...sketch,sketch[0]]))+' perimeter':distance(measurePath(sketch))):'';
 $('handleTools').innerHTML=(stats?'<div class="revBanner">'+esc(stats)+' · printed scale</div>':'')+
 (n&&t!=='Border vertex'?combo('editHandle','Selected point',sketch.map(([a,b],i)=>[i,(i+1)+' · '+a.toFixed(5)+', '+b.toFixed(5)]),handleIndex)+
 bar(btn('handle','Move','move'),draftPoints.includes(t)?'':btn('handle','Insert after','insert'),btn('dropHandle','Remove')):'')+
 ((n||sketchUndo.length||sketchRedo.length)?bar(btn('sketchBack','Undo point'),btn('sketchNext','Redo point'),n?btn('fitEdit','Fit sketch'):''):'');
 if($('editHandle'))$('editHandle').onchange=e=>{handleIndex=+e.target.value;handleMode='';editPoint()}
}
function drawHandles(){
 base.setLineDash([]);
 if(areaTypes.includes(tool)&&sketch.length>2){base.fillStyle=($('edFill')?.value||'#edce88')+'50';base.fill(draftPath(sketch,true),'evenodd')}
 for(const [i,xy]of sketch.entries()){
  const [a,b]=screen(xy);base.fillStyle=i===handleIndex?'#ffda74':'#162e35';base.strokeStyle=i===handleIndex?'#19282d':'#ffe19e';
  base.lineWidth=2;base.beginPath();base.arc(a,b,i===handleIndex?6:4,0,Math.PI*2);base.fill();base.stroke()
 }
}
function rewindPoint(src,dst){
 if(grip||!src.length)return;
 dst.push(sketch.slice());sketch=src.pop();handleMode='';editPoint()
}
function checkSketch(){
 capture();const d={...form,name:form.name||'Untitled feature',id:'proposed',xy:sketch};
 const error=(!tool?'Press Start or Resume to check the draft.':'')||geometryError(d)||(!validDraft(d)?'Check the dates, target and number of points.':'');
 if(error){$('preflight').innerHTML=note(error);return}
 const items=checkDrafts([...currentDrafts().filter(v=>v.id!==d.replaces),d]).filter(r=>r.edits.includes(d));
 const crossings=[];
 if(d.layer==='surface'&&sketch.length>=2&&d.type!=='Border vertex'){
  const points=areaTypes.includes(d.type)?[...sketch,sketch[0]]:sketch;
  for(const run of surveyLine(points).runs)crossings.push(routeName(run.id))
 }
 $('preflight').innerHTML='<div class="revBanner">'+esc(items.length?items.length+' findings to review':'No issues found by these checks')+'</div>'+
 note(names[d.layer]+' · '+spanLabel(d)+(activeIn(d,year)?' · active this year':' · outside current year'))+
 (crossings.length?note('597 AGD surface along the path · '+crossings.join(' → ')):'')+
 items.map(row=>note(row.title+' — '+row.detail)).join('')
}
Object.assign(actions,{
 revise:n=>{
  const d=drafts[n];if(!d||!currentDrafts().includes(d))return;
  if(sketch.length&&!confirm('Replace the unfinished sketch?'))return;
  resetHandles();form={...d,replaces:d.id};sketch=d.xy.map(p=>p.slice());editMsg='Editing '+d.name;
  openView('editor');beginSketch(false);locateEdit(d)
 },
 showAtDate:n=>{
  const d=drafts[n];if(!d)return;
  draftVisible=true;setYear(lim(year,d.start,d.end));setMode('political');setStrata(d.layer);locateEdit(d)
 },
 handle:op=>{if(!tool)beginSketch(false);handleMode=op;toast(op==='move'?'Click the new position for this point.':'Click the map to insert the next point.')},
 dropHandle:()=>{rememberSketch();sketch.splice(handleIndex,1);handleMode='';editPoint()},
 sketchBack:()=>rewindPoint(sketchUndo,sketchRedo),sketchNext:()=>rewindPoint(sketchRedo,sketchUndo),
 fitEdit:()=>frame(sketch,fit*1200),preflight:checkSketch
});

// Point history uses the fixed ownership grid as a reference. Changes are
// listed as evidence, including concurrent claims, without inventing a winner.
let probePoint=null,probeLayer='surface';
function pointHistory(point,layer){
 const k=registerOwner(point,layer);
 const list=currentDrafts().filter(d=>compatibleLayers(d.layer,layer));
 const areasHere=list.filter(d=>areaTypes.includes(d.type)&&polygonHas(d.xy,point));
 const merges=list.filter(d=>d.type==='Merge'&&d.source===k);
 const owners=new Set([k,...merges.map(d=>d.target),...areasHere.filter(d=>d.type!=='County').map(d=>d.target)].filter(Boolean));
 const affiliation=list.filter(d=>d.type==='Affiliation'&&owners.has(d.target));
 return {k,entries:[...areasHere,...merges,...affiliation].sort((a,b)=>a.start-b.start||a.end-b.end)}
}
function probeYear(y){
 setYear(+y,true);refresh()
}
views.probe=()=>{
 if(!probePoint)probePoint=[wrap(centre()[0]),lim(centre()[1],0,PH)];
 const {k,entries}=pointHistory(probePoint,probeLayer);
 const dates=[...new Set(entries.flatMap(d=>[d.start,d.end+1]).filter(inCalendar))].sort((a,b)=>a-b);
 const prev=dates.findLast(y=>y<year),next=dates.find(y=>y>year);
 const live=entries.filter(d=>activeIn(d,year));
 const claims=live.filter(d=>['Country','Transfer','Enclave','Merge'].includes(d.type));
 const row=d=>'<article class="lifeRow '+(activeIn(d,year)?'now':'')+'">'+btn('revision',d.name,drafts.indexOf(d),d.type)+
 note(spanLabel(d)+(d.target?' · '+parts[d.target].name:''))+
 (d.type==='Affiliation'?note({member:'Erisian Empire',independent:'Independent',custom:'Custom affiliation'}[d.affiliation]):'')+
 (inCalendar(d.start)?btn('probeYear','Go to start',d.start):'')+'</article>';
 return ['Ownership history',note('Click any map point. Compare the 597 AGD register with dated claims and affiliation drafts at that location.')+
 '<div class="profileTabs">'+['surface','sky','below'].map(l=>'<button data-act="probeLevel" data-arg="'+l+'" '+(probeLayer===l?'aria-current="page"':'')+'>'+names[l]+'</button>').join('')+'</div>'+
 '<div class="revBanner">'+esc(probePoint.map(n=>n.toFixed(4)).join(' / '))+' · '+esc(dateName(year))+'</div>'+
 (k?btn('place',parts[k].name,k,'597 AGD register'):note('No regional political owner in this layer at this reference point.'))+
 inp('probeDate','Inspect year · negative for BGD',year,'number')+
 bar(prev!==undefined?btn('probeYear','← '+dateName(prev),prev):'',btn('probeYear','Today',597),next!==undefined?btn('probeYear',dateName(next)+' →',next):'')+
 note(live.length+' active drafts · '+entries.length+' in the journal at this point')+
 (claims.length>1?note('Multiple claims apply at this date. Review the overlapping drafts.'): '')+
 (!draftVisible?btn('showDraft','Draft overlay hidden · show'):'')+
 '<div class="lifeTrack">'+entries.map(row).join('')+'</div>'+
 note('The register uses the original grid. Results include hidden drafts, overlapping claims and affiliations for possible owners. Shared vertex moves and world reference polygons are outside this index.')+
 btn('editor','Map editor')+btn('audit','Consistency report'),()=>{
  if(mode!=='political')setMode('political');if(strata!==probeLayer)setStrata(probeLayer,false);
  $('probeDate').onchange=e=>{if(e.target.value!=='')probeYear(e.target.value)}
 }]
};
Object.assign(actions,{
 probeYear,probeLevel:l=>{probeLayer=l;refresh()},
 inspectPoint:k=>{
  probePoint=k?mark(+k):[wrap(centre()[0]),lim(centre()[1],0,PH)];
  probeLayer=k?(sky.has(+k)?'sky':'surface'):strata==='combined'?'surface':strata;
  openView('probe');if(k)frame([probePoint],Math.max(z,fit*32))
 }
});
