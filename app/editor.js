// Non-destructive edition journal. Each operation is reversible, including
// moves of a shared boundary. This file never writes to the lore directory.
const journalKey='geor.living.drafts.1';
let drafts=[],redo=[],draftVisible=true,sketch=[],form={},editMsg='',savedDraft=true,patches=new Map(),grip=null;
const types=['City','Port','Site','House','Road','River','Shipping lane','Country','County','Enclave','Transfer','Merge','Affiliation','Border vertex'];
const areaTypes=['Country','County','Enclave','Transfer'],lineTypes=['Road','River','Shipping lane'];
const editable=k=>k&&earth.shapes[k]&&k!==orion&&!sky.has(k);
function validDraft(d){
 const point=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&p[0]>=0&&p[0]<PW&&p[1]>=0&&p[1]<=PH;
 return d&&types.includes(d.type)&&typeof d.name==='string'&&d.name.length<=180&&typeof d.id==='string'&&d.id.length>0&&d.id.length<=160&&d.name.trim().length>0&&(d.replaces===undefined||typeof d.replaces==='string'&&!!d.replaces)&&(d.type!=='Affiliation'||['member','independent','custom'].includes(d.affiliation))&&typeof d.note==='string'&&typeof d.uid==='string'&&Number.isInteger(d.start)&&Number.isInteger(d.end)&&d.start<=d.end&&Object.hasOwn(names,d.layer)&&/^#[a-f\d]{6}$/i.test(d.fill)&&[d.target,d.source].every(k=>Number.isInteger(k)&&(k===0||!!earth.shapes[k]))&&Array.isArray(d.xy)&&d.xy.length<=2048&&d.xy.every(point)&&d.xy.length>=(areaTypes.includes(d.type)?3:lineTypes.includes(d.type)||d.type==='Border vertex'?2:['Merge','Affiliation'].includes(d.type)?0:1)&&(['Merge','Affiliation','Transfer'].includes(d.type)?!!d.target:true)&&(d.type!=='Merge'||!!d.source&&d.source!==d.target)
}
function initEditor(){
 try{const a=JSON.parse(localStorage.getItem(journalKey)||'[]');if(validJournal(a))drafts=a;else savedDraft=false}catch{savedDraft=false}
 applyVertices()
}
function activeDrafts(){return draftVisible?currentDrafts().filter(d=>year>=d.start&&year<=d.end&&(d.layer===strata||strata==='combined'&&d.layer!=='below'||d.layer==='combined'&&strata!=='below')):[]}
const priorAffiliation=parts.map(p=>p?.empire);
function applyVertices(){
 for(const k of regions)parts[k].empire=priorAffiliation[k];
 for(const d of activeDrafts())if(d.type==='Affiliation'&&d.target){
  if(d.affiliation==='member')parts[d.target].empire='draft';
  if(d.affiliation==='independent')parts[d.target].empire=null
 }
 
 for(const [k,ref]of patches)earth.shapes[k]=ref;
 patches.clear();arms=null;
 for(const d of activeDrafts().filter(d=>d.type==='Border vertex')){
  const [[a,b],[u,v]]=d.xy.map(([s,t])=>[(s-ox)/ux,(t-oy)/uy]);
  for(const k of regions){
   const s=earth.shapes[k];if(!editable(k)||!onChart(s.box,a+.000001,b+.000001)&&!onChart(s.box,a-.000001,b-.000001)&&!onChart(s.box,a,b)&&!onChart(s.box,a+.000001,b-.000001)&&!onChart(s.box,a-.000001,b+.000001))continue;
   let hit=false;
   const loops=rings(s).map(r=>r.map(p=>{if(Math.hypot(a-p[0],b-p[1])<1e-6){hit=true;return [u,v]}return p}));
   if(!hit)continue;
   if(!patches.has(k))patches.set(k,s);
   const box=[Math.min(s.box[0],u),Math.min(s.box[1],v),Math.max(s.box[2],u),Math.max(s.box[3],v)];
   earth.shapes[k]={...s,box,loops,path:null,d:loops.map(r=>'M'+r.join(' ')+'Z').join('')}
  }
 }
 requestPaint()
}
function persistDraft(){
 try{localStorage.setItem(journalKey,JSON.stringify(drafts));savedDraft=true}catch{savedDraft=false}
 applyVertices();requestPaint()
}
const nationOptions=()=>[[0,'Unassigned'],...regions.map(k=>[k,parts[k].name]).sort((a,b)=>a[1].localeCompare(b[1]))];
const inp=(id,label,v='',type='text')=>'<label class="field">'+esc(label)+'<input id="'+id+'" type="'+type+'" value="'+esc(v)+'"></label>';
function capture(){
 if(!$('edType'))return;
 form={...(form.replaces?{replaces:form.replaces}:{}),type:$('edType').value,affiliation:$('edAff').value,name:$('edName').value.trim(),start:$('edStart').valueAsNumber,end:$('edEnd').valueAsNumber,target:['Affiliation','Merge','Transfer','County','Enclave',...draftPoints].includes($('edType').value)?+$('edOwner').value:0,source:$('edType').value==='Merge'?+$('edFrom').value:0,fill:$('edFill').value,uid:$('edDoc').value,layer:$('edLayer').value,note:$('edNote').value}
}
views.editor=()=>['Map editor',btn('studio','Open Map Studio')+note('Draft journal · '+drafts.length+' changes · '+(savedDraft?'stored in this browser':'session only, export before closing'))+
 bar(btn('undo','Undo'),btn('redo','Redo'),btn('showDraft',draftVisible?'Hide':'Show'))+
 editorHeading()+
 combo('edType','Feature',types.map(t=>[t,t]),form.type)+inp('edName','Feature name or change title',form.name||'')+
 combo('edLayer','Elevation',Object.entries(names).filter(([i])=>i!=='combined'),form.layer||(strata==='combined'?'surface':strata))+
 combo('edOwner','Parent or target territory',nationOptions(),form.target||0)+combo('edFrom','Source for merge',nationOptions(),form.source||0)+
 combo('edAff','For affiliation changes',[['custom','Custom group · notes only'],['member','Erisian Empire'],['independent','Independent']],form.affiliation)+
 combo('edDoc','Linked article',[['','No article'],...docs.map(d=>[d.uid,d.name+' · '+dir(d)]).sort((a,b)=>a[1].localeCompare(b[1]))],form.uid)+
 '<label class="field">Notes or affiliation<textarea id="edNote" rows="3">'+esc(form.note||'')+'</textarea></label>'+bar(inp('edStart','From year',form.start??year,'number'),inp('edEnd','Until year',form.end??9999,'number'))+
 note('Use negative years for BGD. The start and end years are inclusive.')+inp('edFill','Map color',form.fill||'#d2ac5d','color')+
 bar(btn('start',sketch.length?'Redraw':'Start'),btn('resumeEd','Resume'),btn('cancelEd','Cancel'))+
 '<div id="handleTools"></div>'+
 '<p id="edCount" class="hot" role="status">'+esc(editMsg||sketch.length+' points')+'</p>'+'<div id="preflight"></div>'+bar(btn('preflight','Check draft'),btn('commit','Save revision'))+
 cap('Backup')+bar(btn('draftOut','Export'),btn('draftIn','Import'))+'<input type="file" hidden id="journalFile" accept=".json">'+
 journalList()+btn('audit','Review data')+btn('past','Historical atlas'),()=>{
 $('journalFile').onchange=loadDraft;
 bindEditor()
}];
function editPoint(xy){
 if(xy&&tool!=='Border vertex')placeHandle(xy);
 editMsg=(tool?tool+' · ':'')+sketch.length+' points';
 if($('edCount')){$('edCount').textContent=editMsg;renderHandles()}
 requestPaint()
}
function toast(msg){editMsg=msg;if($('edCount'))$('edCount').textContent=msg}
function nodeAt(q,radius=10){
 let best=null,dist=radius;
 const [i,j]=local(...q),tol=radius/(z*Math.min(ux,uy));
 for(const k of regions){
  if(!editable(k))continue;
  const s=earth.shapes[k],[a,b,c,d]=s.box;
  if(i<a-tol||i>c+tol||j<b-tol||j>d+tol)continue;
  for(const ring of rings(s))for(const p of ring){
   const diff=Math.hypot((p[0]-i)*ux,(p[1]-j)*uy)*z;
   if(diff<dist){dist=diff;best=p}
  }
 }
 if(!best)return null;
 const affected=regions.filter(k=>onChart(earth.shapes[k].box,...best)&&rings(earth.shapes[k]).some(r=>r.some(p=>p[0]===best[0]&&p[1]===best[1])));
 return affected.length>1&&affected.every(editable)?chart(...best):null
}
ink.addEventListener('pointerdown',e=>{
 if(tool!=='Border vertex'||e.button!==0||grip!==null)return;
 const node=nodeAt(point(e));if(!node){toast('Zoom closer to a shared ground node.');return}
 e.stopImmediatePropagation();ink.setPointerCapture(e.pointerId);grip={id:e.pointerId,previous:sketch};sketch=[node,node]
},true);
for(const type of ['pointermove','pointerup','pointercancel','lostpointercapture'])ink.addEventListener(type,e=>{
 if(grip?.id!==e.pointerId)return;
 e.stopImmediatePropagation();
 if(type==='pointermove'){sketch[1]=coordinates(...point(e));editPoint();return}
 const {previous}=grip;grip=null;
 const node=sketch[0];sketch=previous;
 if(type!=='pointerup'){editPoint();return}
 rememberSketch();sketch=[node,coordinates(...point(e))];editPoint();
 toast('Shared node moved. Save to preview both sides.')
},true);
function polygonHas(xy,q){
 if(xy.length<3)return false;const r=flatRing(xy);
 return contains({box:[-PW,0,2*PW,PH],loops:[r]},near(q[0],r[0][0]),q[1])
}
function draftPath(points,closed=false){
 const path=new Path2D();let u=centre()[0];
 points.forEach(([a,b],i)=>{u=near(a,u);path[i?'lineTo':'moveTo'](x+u*z,y+b*z)});
 if(closed)path.closePath();return path
}
function drawDrafts(){
 if(!drafts.length&&!tool)return;
 base.save();
 for(const d of activeDrafts()){
  const i=drafts.indexOf(d),area=areaTypes.includes(d.type);
  if(['Merge','Affiliation'].includes(d.type)){
   const k=d.type==='Merge'?d.source:d.target;
   ticket(mark(k),d.name,'revision',i,d.fill);continue
  }
  if(d.type==='Border vertex')continue;
  const p=draftPath(d.xy,area);
  if(area||lineTypes.includes(d.type)){
   if(area){base.fillStyle=d.fill+'eb';base.fill(p,'evenodd')}
   base.strokeStyle=d.fill;base.lineWidth=2.5;base.setLineDash([7,3]);base.stroke(p)
  }
  if(d.id!==form.replaces||!tool)ticket(d.xy[0],d.name,'revision',i,d.fill)
 }
 if(tool==='Border vertex'&&z>18){
  base.fillStyle='#ffe5a4';
  for(const k of regions)if(editable(k)){
   const [l,t,r,b]=earth.shapes[k].box;
   if(Math.abs(near(ox+ux*(l+r)/2,centre()[0])-centre()[0])>W/z+ux*(r-l)/2||oy+b*uy<centre()[1]-H/z||oy+t*uy>centre()[1]+H/z)continue;
   for(const ring of rings(earth.shapes[k]))for(const p of ring){const [a,b]=screen(chart(...p));if(a>0&&a<W&&b>0&&b<H)base.fillRect(a-2,b-2,4,4)}
  }
 }
 if(tool&&sketch.length){
  base.setLineDash([]);base.strokeStyle='#ffe19e';base.lineWidth=3;base.stroke(draftPath(sketch,areaTypes.includes(tool)));
  drawHandles()
 }
 base.restore()
}
function paintEdits(list){
 if(!draftVisible)return;
 for(const [k,p]of list){
  const rev=activeDrafts().findLast(d=>d.type==='Merge'&&d.source===k||d.type==='Affiliation'&&d.target===k);
  if(!rev&&!patches.has(k))continue;
  base.fillStyle=rev?rev.type==='Merge'?parts[rev.target].fill:rev.fill+'9a':parts[k].fill;
  base.fill(p,'evenodd');base.strokeStyle='#46392c';base.lineWidth=1.2;base.stroke(p)
 }
}
function draftAt(xy){return activeDrafts().findLast(d=>areaTypes.includes(d.type)&&polygonHas(d.xy,xy))}
function draftHit(a,b){
 const xy=coordinates(a,b),d=draftAt(xy);
 if(d){openView('revision',drafts.indexOf(d));return true}
 return false
}
function writeFile(name,obj){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
async function loadDraft(e){
 try{
  const f=e.target.files[0];if(!f||f.size>10000000)throw Error();
  const v=JSON.parse(await f.text());
  if(!['geor-drafts-1','geor-drafts-2'].includes(v.schema)||!validJournal(v.rows))throw Error();
  const next=mergedJournal(v.rows);
  if(!next)return toast('Conflicting revision history. Local edits unchanged.');
  if(next.length!==drafts.length){drafts=next;redo=[];persistDraft()}
  editMsg='Imported unique revisions.';
  if(page==='editor')refresh()
 }catch{toast('Invalid journal. Choose a Ge’or draft export.')}finally{e.target.value=''}
}
Object.assign(actions,{
 start:()=>beginSketch(true),resumeEd:()=>beginSketch(false),
 removePt:()=>{if(sketch.length){rememberSketch();sketch.pop();editPoint()}},cancelEd:()=>{resetSketch();refresh()},
 commit:()=>{
  capture();const d={...form,id:crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),xy:sketch.map(p=>[...p])};
  if(d.replaces&&!currentDrafts().some(old=>old.id===d.replaces))return toast('The feature has changed. Reopen its latest revision.');
  if(!d.name)d.name=d.type+' '+(drafts.length+1);
  if(!tool||tool!==d.type)return toast('Press Start before saving.');
  const fault=geometryError(d);if(fault)return toast(fault);
  if(!validDraft(d))return toast('Check dates, target and point count. Areas need 3 points, paths need 2.');
  if(d.type==='Border vertex'&&(d.layer!=='surface'||Math.hypot(d.xy[0][0]-d.xy[1][0],d.xy[0][1]-d.xy[1][1])>0.75))return toast('Use a smaller surface movement (under 0.75 map units).');
  drafts.push(d);redo=[];persistDraft();resetSketch();editMsg='Saved '+d.name;refresh()
 },
 undo:()=>{if(drafts.length)redo.push(drafts.pop());persistDraft();refresh()},
 redo:()=>{if(redo.length)drafts.push(redo.pop());persistDraft();refresh()},
 showDraft:()=>{draftVisible=!draftVisible;applyVertices();refresh()},
 draftOut:()=>writeFile('geor-drafts.json',{schema:drafts.some(d=>d.replaces)?'geor-drafts-2':'geor-drafts-1',rows:drafts}),draftIn:()=>$('journalFile').click(),
 restore:n=>{if(!drafts[n])return;redo.push(...drafts.splice(+n+1).reverse());persistDraft();openView('editor')},
 locateDraft:n=>{const d=drafts[n];if(d)locateEdit(d)}
});
views.revision=n=>{
 const d=drafts[n];if(!d)return ['Revision unavailable',btn('editor','Return to drafts')];
 return [d.name,note(d.type+' · '+names[d.layer]+' · '+dateName(d.start)+' to '+dateName(d.end))+'<p class="revNote">'+esc(d.note)+'</p>'+
 revisionTools(d,n)+btn('locateDraft','Locate revision',n)+(lineTypes.includes(d.type)&&d.xy.length<=128&&d.layer==='surface'?btn('traceDraft','Trace this path',n):'')+(d.target?btn('place',parts[d.target].name,d.target):'')+(byUid[d.uid]!=null?docBtn(byUid[d.uid]):'')+
 btn('editor','Open journal')+btn('restore','Rewind to this change',n)+note('Redo restores later revisions until you save a new one.')]
};
function problems(){
 const places=filter=>parts.map((p,k)=>p&&filter(p,k)?k:0).filter(Boolean);
 const g=[
 ['No exact vault match',places(p=>!p.vault)],['Ownership review',places(p=>p.review)],['Provisional extensions',places(p=>p.extension)],['Inferred imperial membership',places(p=>p.empire==='inferred')],['Short gazetteer entries',places((p,k)=>meta(k).stub)]
 ];
 return g
}
views.legacyChecks=()=>['Source notes',note('Evidence checks · candidates for review, never automatic corrections.')+
 cap('Open questions')+note('Scale bar implies a 49,376 km sheet. The trade notes estimate 54,900 km circumference. Travel uses the printed scale.')+readBtn('Trade Routes')+
 note('Adjudicium and Eristadt both appear as capitals. Check for a distinction between religious and civil seats.')+readBtn('Erisian Theocracy')+readBtn('Eristadt')+
 note('The A256 articles give overlapping orbit numbers for Mib and Ge’or, and for Sinnichi and Vocoiturn. The orrery orders them by documented AU.')+btn('system','Compare the orbits')+
 cap('World drawing')+btn('areas','Inspect world identifications')+note(areaKeys.filter(n=>!card(n)?.confirmed&&areaDoc(n)<0).length+' areas have no article link or local review.')+
 cap('Geography')+problems().map(([t,ks])=>summaryList(t,ks.map(k=>btn('place',parts[k].name,k)))).join('')+
 summaryList('Border mentions without shared edges',book.issues.map(([k,i])=>btn('place',parts[k].name+' / '+docs[i].name,k)))+
 btn('cases','Review individual links','',linkCases.length+' references')+summaryList('Unresolved or ambiguous targets',book.unresolved.map(([s,n])=>btn('query',s,s,n+' notes')))+
 summaryList('Duplicate titles',Object.entries(Object.groupBy(docs,d=>d.name)).filter(([,v])=>v.length>1).map(([s,v])=>btn('query',s,s,v.length+' articles')))+
 summaryList('Draft geometry and references',draftIssues().map(([i,msg])=>btn('revision',drafts[i].name,i,msg)))+
 btn('auditFile','Export report')];
const legacyReport=()=>({places:Object.fromEntries(problems().map(([t,ks])=>[t,ks.map(k=>parts[k].id)])),drafts:draftIssues().map(([i,msg])=>[drafts[i].id,msg]),unresolved:book.unresolved,neighbors:book.issues.map(([k,i])=>[parts[k].id,docs[i].path])});
// Segment crossings are reported on the proposed chart, without mutating
// the base topology. Restrict the periodic chart to its nearest copy.
function crossing(a,b,c,d){
 const side=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
 return side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0
}
function rawSegments(pts,closed=true){
 const r=pts.map(([u,v])=>[near(u,pts[0][0]),v]);
 return r.slice(closed?0:1).map((p,i)=>[closed?r[(i+r.length-1)%r.length]:r[i],p])
}
