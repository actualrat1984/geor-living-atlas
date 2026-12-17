// The map is the editor. Keep a proposed change separate until the author accepts it.
if(typeof document!=='undefined'&&document.head&&typeof document.head.appendChild==='function'&&!document.getElementById('style125')){
 try{
  const st=document.createElement('style');st.id='style125';
  st.textContent='.pol12 .meta12{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;margin:8px 0 12px;font-size:13px}.pol12 .meta12 dt{color:#cfbd96}.pol12 .meta12 dd{margin:0;overflow-wrap:anywhere}.pol12 .tags12{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}.pol12 .tag12{display:inline-flex;align-items:center;gap:6px;padding:3px 9px;border:1px solid #bca06c7a;border-radius:14px;background:#17292e;color:#f3e6c8;font-size:12px}.pol12 .tag12 button{padding:0 4px;min-height:20px;border:0;background:transparent;color:#f0b79a;cursor:pointer}.pol12 .badge12{display:inline-block;padding:2px 8px;border-radius:12px;border:1px solid #bca06c88;background:#d9ba7824;color:#f6d698;font-size:12px;margin:0 5px 6px 0}.pol12 .addRow12{display:flex;gap:5px;align-items:flex-end;margin:6px 0}.pol12 .addRow12 label{flex:1;margin:0}.pol12 .status12{color:#f0c48a;font-size:12px;margin:6px 0}#pop12 .tiers12{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}#pop12 .tiers12 button{flex:1 1 auto;padding:4px 7px;min-height:26px;font-size:12px;justify-content:center}#pop12 .sec12{border-top:1px solid #bca06c44;margin-top:6px;padding-top:6px}';
  document.head.appendChild(st)
 }catch{}
}
function entries12(q,scope='all'){
 return [...items.values()].filter(a=>{
  if(a.type!=='nation'||scope==='placed'&&!a.pin)return false;
  const hay=scope==='title'
   ?[a.name,a.aliases,a.demonym].filter(Boolean).join(' ')
   :[a.name,a.id,a.aliases,a.demonym,a.rank,a.sovereignty,a.capital,a.government,a.ruler,a.dynasty,a.cultures,a.languages,a.religions,a.currency,a.resources,a.industries,a.notes,a.historyNotes,a.tradeNotes].filter(Boolean).join(' ');
  return normal(hay).includes(q)
 }).sort((a,b)=>a.name.localeCompare(b.name))
}
function subEntries12(q){
 return [...items.values()].filter(a=>{
  if(a.type!=='subdivision')return false;
  return normal([a.name,a.tier,a.capital,a.ruler,a.notes,label12(a.owner)].filter(Boolean).join(' ')).includes(q)
 }).sort((a,b)=>a.name.localeCompare(b.name))
}
function liveNeighbors12(a,poly){
 if(!poly.length||!enabled(a,year,a.plane))return [];
 const plane=opts.plane;
 try{opts.plane=a.plane;return neighbors12(a.id)}finally{opts.plane=plane}
}
function canBeLiege12(childId,candId){
 if(!candId||candId===childId)return false;
 let cur=candId;const seen=new Set([childId]);
 while(cur){if(seen.has(cur))return false;seen.add(cur);cur=nation(cur)?.parent||''}
 return true
}
const live12=()=>page==='native12';
const ui12=()=>$('edit12');
const selected12=()=>nation(N.id);
const geom12=id=>mesh(id,year,opts.plane);
const at12=p=>pick(p,year,opts.plane);
const btn12=(act,text,arg='',kind='')=>'<button type="button" data-act="n12'+act+'" data-arg="'+esc(arg)+'" class="'+kind+'">'+esc(text)+'</button>';
const sw12=n=>'<i class="pigment12" style="background:'+n.fill+'"></i>';
const label12=id=>nation(id)?.name||'Unclaimed land';
const starting12=()=>({id:'',hot:'',mode:'select',seed:null,anchor:null,drag:null,pts:[],proposal:null,choice:0,who:null,radius:32,wild:true,liegeKind:'Vassal',subId:'',subTier:'Duchy',subParent:'',subScope:false,notice:'',side:null,mouse:null});
let N=starting12();
const menu12={
 select:'Click land to select  ·  Drag a frontier to reshape  ·  Right-click for more',
 create:'Choose a name, then choose how to draw the new nation.',
 subcreate:'Choose a tier and name, then draw inside the parent territory.',
 outline:'Click corners or drag an outline. Enter closes it.',
 split:'Draw one line across the country. Enter divides it.',
 paint:'Drag over the land you want. Release to preview.',
 take:'Click the neighboring territory you want to draw from.',
 give:'Click the nation that should receive this land.',
 liege:'Click the overlord nation on the map.',
 capital:'Click inside the nation to place its capital.',
 guide:'Click a river or ridge drawn in the artwork tools.',
 push:'Drag an existing border. The brush controls how much moves.',
 review:'Review the highlighted land before you apply the change.',
 rename:'Edit the name in place.',title:'Drag the name or refine its lettering.',menu:'Choose an action.',
 draw:'Choose how to mark the new territory.'
};
function begin12(p){
 const initialId=selected?'r-'+parts[selected].id:areaOpen?'w-'+areas[areaOpen].id:'';
 const hitPlane=strata==='combined'?(initialId?nation(initialId)?.plane:p&&nation(pick(p,year,'combined'))?.plane)||'surface':strata;
 closePanel();setMode('political');opts.plane=hitPlane;opts.start=year;opts.end=610;opts.custom=opts.source='';
 if(strata!==opts.plane)setStrata(opts.plane,false);
 N=starting12();N.id=initialId;page='native12';pageArgs=[page,''];document.body.classList.add('editing12');
 if(p)context12(p);else show12()
}
function returnToMap12(id,msg=''){
 const a=nation(id);begin12();
 if(a&&opts.plane!==a.plane){opts.plane=a.plane;setStrata(opts.plane,false)}
 reset12(id,msg)
}
function exit12(){
 if(!live12())return;
 N=starting12();document.body.classList.remove('editing12');ui12().innerHTML='';ink.style.cursor='';hitTitles12=[]
}
function reset12(id=N.id,msg=''){
 const {radius,wild,liegeKind,subTier}=N;N={...starting12(),radius,wild,liegeKind,subTier,id:nation(id)?id:'',notice:msg};
 show12()
}
function fail12(e){
 N.notice=e.message||String(e);const el=$('hint12');if(el)el.textContent=N.notice;
 N.drag=null;requestPaint(false)
}
function context12(p){
 const id=at12(p);if(!id){reset12('','Choose land first. Use More tools → Terrain to raise an island.');return}
 const sub=subAt(p,year,opts.plane,visibleSubTiers12(z));
 N={...starting12(),radius:N.radius,wild:N.wild,liegeKind:N.liegeKind,subTier:N.subTier,mode:'menu',seed:p,anchor:p,id,subId:sub?.owner===id?sub.id:''};
 show12()
}
function chooseColor12(id){
 const base=nation(id)?.fill||'#c8b48f';
 const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
 const avoid=[base,...[...items.values()].filter(a=>a.type==='nation'||a.type==='subdivision').slice(-5).map(a=>a.fill)];
 const distance=s=>Math.min(...avoid.map(t=>Math.hypot(...rgb(t).map((v,i)=>v-rgb(s)[i]))));
 return fillColors.slice().sort((a,b)=>distance(b)-distance(a))[0]
}
function neighbors12(id){
 const key='adj:'+id+year+opts.plane;if(cache.has(key))return cache.get(key);
 const m=geom12(id),result=new Set();
 if(m.length){
  const box=bounds(m),eps=.00001;
  const near=candidates([box[0]-eps,box[1]-eps,box[2]+eps,box[3]+eps]).filter(n=>n.id!==id);
  const grid=new Map();
  for(const a of near){
   const poly=geom12(a.id);if(!poly.length)continue;
   const b=bounds(poly);if(!overlaps([b[0]-eps,b[1]-eps,b[2]+eps,b[3]+eps],box))continue;
   for(const g of poly)for(const r of g)for(let i=1;i<r.length;i++){
    const p=r[i-1],q=r[i];if(dist12(p,q)<1e-8)continue;
    const key=midKey12(p,q);grid.set(key,a.id)
   }
  }
  for(const g of m)for(const r of g)for(let i=1;i<r.length;i++){
   const other=grid.get(midKey12(r[i-1],r[i]));if(other)result.add(other)
  }
 }
 const ids=[...result];cache.set(key,ids);return ids
}
const midKey12=(a,b)=>Math.round((a[0]+b[0])*1e6)+','+Math.round((a[1]+b[1])*1e6);
function swatches12(){
 return '<div class="colors12">'+fillColors.map((s,i)=>'<button aria-label="Color '+(i+1)+'" data-act="n12Color" data-arg="'+s+'" style="background:'+s+'" class="'+(s===N.who.fill?'marked':'')+'"></button>').join('')+'</div>'
}
function pop12(){
 const n=selected12(),mode=N.mode;
 if(!['menu','create','subcreate','rename','title'].includes(mode))return '';
 let body='';
 if(mode==='menu'){
  const m=geom12(n.id),pieces=m.length,ids=neighbors12(n.id);
  const tie=n.parent&&nation(n.parent)?' · '+(n.sovereignty||'Vassal')+' of '+label12(n.parent):n.sovereignty?' · '+n.sovereignty:'';
  const sub=N.subId?get(N.subId):null;
  const subBlock=sub&&sub.type==='subdivision'
   ?'<div class="sec12"><strong>'+sw12(sub)+esc(sub.name)+'</strong><small>'+esc(sub.tier)+' of '+esc(n.name)+' · '+areaText(subMesh(sub.id,year,opts.plane))+'</small>'+
    btn12('SubInspect','Inspect / edit '+sub.tier,sub.id)+
    btn12('SubNew','Subdivide '+sub.name,sub.id)+
    btn12('Promote','Promote to independent nation',sub.id,'gold12')+
    btn12('PromoteVassal','Promote as vassal',sub.id)+
    btn12('SubDel','Remove '+sub.tier,sub.id)+'</div>'
   :'';
  body='<strong>'+sw12(n)+esc(n.name)+'</strong><small>'+areaText(m)+' · '+ids.length+' neighbors'+esc(tie)+'</small>'+
   btn12('New','Create nation here','','gold12')+btn12('SubNew','Subdivide territory')+btn12('Record','Political record')+
   btn12('Focus','Zoom to territory')+btn12('Rename','Rename & recolor')+btn12('Mode','Place capital','capital')+
   btn12('Title','Adjust lettering')+btn12('Mode','Reshape frontier','push')+
   btn12('Mode',n.parent?'Change liege':'Set liege on map','liege')+
   (n.parent?btn12('Free','Make independent'):'')+
   (pieces>1?btn12('Give','Transfer this island','island'):'')+btn12('Give','Unite with another nation','whole')+
   btn12('Lock',n.locked?'Unlock territory':'Protect territory')+subBlock
 }else if(mode==='title'){
  body='<strong>'+esc(n.name)+'</strong>'+slider('TitleScale','Size · %',Math.round((n.titleScale||1)*100),40,220)+
   slider('TitleAngle','Angle',Math.round(n.titleAngle??N.layout?.rotation??0),-90,90)+slider('TitleCurve','Curve',Math.round(n.titleCurve??N.layout?.curve??0),-90,90)+
   btn12('Style','Apply lettering','','gold12')+btn12('Auto','Restore automatic placement')
 }else if(mode==='subcreate'){
  const parentSub=N.subParent?get(N.subParent):null;
  const tierBar='<div class="tiers12">'+subTiers.map(t=>btn12('SubTier',t,t,N.who.tier===t?'toggle12':'')).join('')+'</div>';
  body='<small>New '+esc(N.who.tier)+' inside '+esc(parentSub?parentSub.name+' ('+n.name+')':n.name)+'</small>'+
   tierBar+'<input id="newName12" aria-label="Subdivision name" placeholder="'+esc(N.who.tier)+' name" maxlength="140" autocomplete="off" value="'+esc(N.who.name)+'">'+swatches12()+
   btn12('Start','Paint '+N.who.tier,'paint','gold12')+btn12('Start','Trace outline','outline')+btn12('Start','Divide with one line','split')
 }else{
  body='<small>'+esc(mode==='create'?'New nation within '+n.name:'Edit nation')+'</small><input id="newName12" aria-label="Nation name" placeholder="Nation name" maxlength="140" autocomplete="off" value="'+esc(N.who.name)+'">'+swatches12()+
   (mode==='rename'?btn12('Save','Apply changes','','gold12'):
   btn12('Start','Paint territory','paint','gold12')+btn12('Start','Trace outline','outline')+btn12('Start','Divide with one line','split')+btn12('Start','Follow river or ridge','guide'))
 }
 return '<div id="pop12">'+body+btn12('Cancel','Cancel','','sub12')+'</div>'
}
function position12(){
 const el=$('pop12');if(!el)return;
 const [a,b]=N.anchor?screen(N.anchor):[W/2,H/2];
 el.style.left=lim(a+12,8,Math.max(8,W-el.offsetWidth-10))+'px';el.style.top=lim(b-34,54,Math.max(54,H-el.offsetHeight-12))+'px'
}
function show12(){
 if(!live12())return;
 const n=selected12(),mode=N.mode,proposed=N.proposal?.[N.choice],busy=mode!=='select';
 let actions='';
 if(mode==='select'){
  if(n){
   actions='<strong>'+sw12(n)+esc(n.name)+'</strong>'+btn12('New','Create within','','gold12')+btn12('SubNew','Subdivide')+btn12('Record','Political record')+
     btn12('Mode','Expand','take')+btn12('Mode','Push border','push')+btn12('Menu','More …')+btn12('Clear','×');
  }else actions=btn12('Pick','+ Create nation','','gold12')+'<span>or right-click land</span>'
 }else if(mode==='review'){
  const kindLabel=N.subScope?'Create '+N.who.tier:N.fresh?'Create nation':'Apply transfer';
  actions='<strong>'+sw12(N.who)+esc(N.who.name)+'</strong><span>'+(N.subScope?'inside ':'from ')+esc(label12(N.source))+' · '+areaText(proposed)+'</span>'+
  (N.proposal.length>1?btn12('Flip','Other side'):'')+btn12('Apply',kindLabel,'','gold12')+btn12('Cancel','Cancel')
 }else if(mode==='liege'){
  actions='<strong>'+esc(n?.name||'Nation')+' →</strong>'+
   sovereignties.filter(s=>s!=='Independent').map(s=>btn12('LiegeKind',s,s,N.liegeKind===s?'toggle12':'')).join('')+
   btn12('Cancel','Cancel')
 }else if(!['menu','rename','create','subcreate','title'].includes(mode)){
  actions='<strong>'+esc(N.who?.name||n?.name||'Choose land')+'</strong>';
  if(['push','paint'].includes(mode))actions+='<label>Radius <input type="range" id="radius12" min="7" max="110" value="'+N.radius+'"></label>';
  if(['split','outline','paint'].includes(mode))actions+=btn12('Wild',N.wild?'Natural':'Exact','','toggle12');
  if(['split','outline'].includes(mode))actions+=btn12('Back','Undo point')+btn12('Finish','Preview','','gold12');
  actions+=btn12('Cancel','Cancel')
 }
 const unlocked=!busy||mode==='menu';
 ui12().innerHTML='<div class="top12"><b>✧ &nbsp; Edit map</b><span>'+esc(names[opts.plane])+' · '+dateName(year)+'</span>'+
 (unlocked?btn12('Undo','↶ Undo')+btn12('Redo','↷ Redo')+btn12('Subs',opts.showSubs?'Divisions: On':'Divisions','',opts.showSubs?'toggle12':'')+btn12('Hierarchy',opts.hierarchy?'Hierarchy: On':'Hierarchy','',opts.hierarchy?'toggle12':'')+btn12('Project','Save')+btn12('Tools','More tools')+btn12('Exit','Done','','gold12'):btn12('Cancel','Cancel edit'))+'</div>'+
 (actions?'<div class="bar12">'+actions+'</div>':'')+pop12()+
 '<div class="foot12"><span id="hint12" role="status">'+esc(N.notice||menu12[mode]||'Click the land you want to divide.')+'</span><small id="sSaved">'+esc(saveText)+'</small></div>';
 position12();
 if($('newName12')){$('newName12').focus();$('newName12').select()}
 ink.style.cursor=['select','menu'].includes(mode)?'grab':'crosshair';requestPaint()
}
function unlocked12(id){
 const a=nation(id);if(!a||a.locked||!enabled(a,year,opts.plane))throw Error('Select an unlocked nation on this layer.');
 if(!get('layer-1').visible||get('layer-1').locked)throw Error('Show and unlock the Borders layer in More tools.');
 return a
}
function seed12(){
 const m=geom12(N.id);
 if(!m.length)throw Error('Select an existing territory first.');
 return N.seed&&has(m,N.seed)?N.seed:insidePoint(m)
}
function form12(fresh){
 const a=unlocked12(N.id);N.seed=seed12();N.anchor=N.seed;N.fresh=fresh;N.subScope=false;N.subParent='';
 N.who=fresh?{id:uid(),type:'nation',name:'',fill:chooseColor12(a.id),...time(),native12:true}:{...a,native12:true};
 N.mode=fresh?'create':'rename';N.notice='';show12()
}
function nextTier12(parentTier){
 const i=subTiers.indexOf(parentTier);
 return i>=0&&i+1<subTiers.length?subTiers[i+1]:'County'
}
function formSub12(parentSubId=''){
 const a=unlocked12(N.id);
 const pSub=parentSubId?get(parentSubId):null;
 const host=pSub&&pSub.type==='subdivision'?subMesh(pSub.id,year,opts.plane):geom12(a.id);
 if(!host.length)throw Error('No land available to subdivide.');
 N.seed=N.seed&&has(host,N.seed)?N.seed:insidePoint(host);N.anchor=N.seed;
 N.fresh=true;N.subScope=true;N.subParent=pSub?.id||'';
 const tier=pSub?nextTier12(pSub.tier):N.subTier||'Province';
 N.who={id:uid(),type:'subdivision',tier,owner:a.id,...(pSub?{parentSub:pSub.id}:{}),layer:'layer-1',name:'',fill:chooseColor12(a.id),...time()};
 N.mode='subcreate';N.notice='';show12()
}
function hostMesh12(){
 if(N.subScope&&N.subParent)return subMesh(N.subParent,year,opts.plane);
 return geom12(N.source)
}
function readName12(){
 const name=$('newName12').value.trim();if(!name)throw Error('Enter a name.');
 N.who.name=name
}
function change12(mode){
 N.notice='';N.mode=mode;N.pts=[];N.mouse=null;N.drag=null;N.hot='';show12()
}
function propose12(polys){
 if(!polys.length||polys.some(p=>!p.length||area11(p)<1e-10))throw Error('No land was selected. Draw inside the source border.');
 if(!N.subScope&&N.fresh&&area11(polys[0])>=area11(geom12(N.source))-1e-9)throw Error('Leave some land for the original nation, or rename it.');
 N.proposal=polys;N.choice=0;change12('review')
}
function transfer12(poly,from,to,name){
 unlocked12(from);if(!N.fresh||to!==N.who?.id)unlocked12(to);
 return {id:uid(),...time(),name,type:'claim',owner:to,from12:from,native12:true,layer:'layer-1',fill:nation(to)?.fill||N.who.fill,poly}
}
function done12(name,put,id){
 commit(name,put);reset12(id,name+' · Ctrl+Z to undo')
}
function apply12(){
 const a=N.who,m=N.proposal[N.choice];
 if(N.subScope){
  const rec={...a,poly:m,pin:insidePoint(m)};
  const title='Created '+a.tier+' '+a.name;
  opts.showSubs=true;
  done12(title,[rec],a.owner);return
 }
 const title=N.fresh?'Created '+a.name:'Transferred land to '+a.name;
 const row=transfer12(m,N.source,a.id,title.slice(0,175));
 done12(title,N.fresh?[{...a,pin:insidePoint(m)},row]:[row],a.id)
}
function promoteSub12(subId,asVassal=false){
 const sub=get(subId);
 if(!sub||sub.type!=='subdivision')throw Error('Subdivision unavailable.');
 const host=unlocked12(sub.owner);
 const poly=subMesh(sub.id,year,opts.plane);
 if(!poly.length||area11(poly)<1e-10)throw Error('This subdivision has no land to promote.');
 if(area11(poly)>=area11(geom12(host.id))-1e-9)throw Error('Leave some land in '+host.name+', or rename the nation instead.');
 const newId=uid();
 const rankMap={Province:'Republic',Duchy:'Duchy',County:'County',District:'Territory'};
 const newNation={
  id:newId,type:'nation',name:sub.name,fill:sub.fill,...time(),native12:true,
  pin:sub.capitalPin||insidePoint(poly),...(sub.capitalPin?{capitalPin:sub.capitalPin}:{}),
  rank:rankMap[sub.tier]||'Territory',
  sovereignty:asVassal?'Vassal':'Independent',
  ...(asVassal?{parent:host.id}:{}),
  ...(host.imperial?{imperial:true}:{}),
  ...(sub.capital?{capital:sub.capital}:{}),
  ...(sub.ruler?{ruler:sub.ruler}:{}),
  ...(sub.notes?{notes:sub.notes}:{}),
  founded:year,predecessors:[host.id]
 };
 const claimRow={id:uid(),...time(),name:('Promoted '+sub.name).slice(0,175),type:'claim',owner:newId,from12:host.id,native12:true,layer:'layer-1',fill:sub.fill,poly};
 // Re-parent any nested child subdivisions inside this promoted division to the new nation.
 const descendants=new Set();
 let added=true;
 while(added){
  added=false;
  for(const s of items.values())if(s.type==='subdivision'&&!descendants.has(s.id)&&(s.parentSub===sub.id||descendants.has(s.parentSub))){descendants.add(s.id);added=true}
 }
 const put=[newNation,claimRow];
 for(const cid of descendants){
  const ch=get(cid),next={...ch,owner:newId};
  if(ch.parentSub===sub.id)delete next.parentSub;
  put.push(next)
 }
 put.push({id:sub.id,remove:true});
 const title=(asVassal?'Elevated ':'Promoted ')+sub.name+(asVassal?' as vassal of '+host.name:' to independent nation');
 commit(title,put);
 if(live12())reset12(newId,title+' · Ctrl+Z to undo');
 else openView('studioRecord',newId)
}
function frontierPath12(){
 const pts=unroll(N.pts);if(N.mode==='outline'&&pts.length>2)pts.push(pts[0]);
 return frontier12(pts,N.wild?.52:0,z)
}
function finish12(){
 const split=N.mode==='split';if(!split&&N.mode!=='outline')return;
 if(N.pts.length<(split?2:3))throw Error('Add more points on the map.');
 const m=hostMesh12(),line=frontierPath12();
 if(split){propose12(cleave12(m,line,N.seed));return}
 if(selfCross(line.slice(0,-1)))throw Error('The outline crosses itself. Undo a point or retrace it.');
 propose12([pc.intersection(m,clipWorld(pc.union([line])))])
}
function update12(data){
 const a=unlocked12(N.id);done12('Updated '+a.name,[{...a,...data,native12:true}],a.id)
}
function undo12(dir){
 if(N.mode!=='select'){reset12();return}
 seek(project.cursor+dir);reset12(N.id,dir<0?'Undone':'Redone')
}
// Native 12.5 Political Record Editor (lives in the standard atlas panel).
let P12=null;
function initPol12(id,fromMap=false){
 const a=nation(id);if(!a){P12=null;return}
 P12={id:a.id,fromMap,status:'',data:{
  name:a.name||'',fill:a.fill||fillColors[0],rank:a.rank||'',aliases:a.aliases||'',demonym:a.demonym||'',
  capital:a.capital||'',locked:!!a.locked,
  sovereignty:a.sovereignty||'',parent:a.parent||'',government:a.government||'',
  ruler:a.ruler||'',dynasty:a.dynasty||'',succession:a.succession||'',
  imperial:!!a.imperial,imperialRank:a.imperialRank||'',
  population:a.population||'',cultures:a.cultures||'',languages:a.languages||'',religions:a.religions||'',
  currency:a.currency||'',resources:a.resources||'',industries:a.industries||'',tradeNotes:a.tradeNotes||'',
  founded:Number.isInteger(a.founded)?String(a.founded):'',dissolved:Number.isInteger(a.dissolved)?String(a.dissolved):'',
  predecessors:[...(a.predecessors||[])],successors:[...(a.successors||[])],
  historyNotes:a.historyNotes||'',link:a.link||'',notes:a.notes||'',
  flag:a.flag||'',arms:a.arms||''
 }}
}
function openPolitical12(id,fromMap=false){
 initPol12(id,fromMap);if(P12)openView('political12',id)
}
const pInp=(id,label,v,type='text',extra='')=>'<label class="field">'+esc(label)+'<input id="p12'+id+'" type="'+type+'" value="'+esc(v)+'" '+extra+'></label>';
const pArea=(id,label,v)=>'<label class="field">'+esc(label)+'<textarea rows="3" id="p12'+id+'">'+esc(v)+'</textarea></label>';
const pTick=(id,label,v)=>'<label class="tick11"><input type="checkbox" id="p12'+id+'" '+(v?'checked':'')+'>'+esc(label)+'</label>';
const pSel=(id,label,list,v)=>combo('p12'+id,label,list.map(k=>Array.isArray(k)?k:[k,k]),v);
const pVal=id=>$('p12'+id)?.value??'';
function capturePol12(){
 if(!P12||!$('p12Name'))return;
 const d=P12.data;
 d.name=pVal('Name');d.fill=pVal('Fill')||d.fill;d.rank=pVal('Rank');d.aliases=pVal('Aliases');d.demonym=pVal('Demonym');
 d.capital=pVal('Capital');d.locked=!!$('p12Locked')?.checked;
 d.sovereignty=pVal('Sovereignty');d.parent=pVal('Parent');d.government=pVal('Government');
 d.ruler=pVal('Ruler');d.dynasty=pVal('Dynasty');d.succession=pVal('Succession');
 d.imperial=!!$('p12Imperial')?.checked;d.imperialRank=pVal('ImperialRank');
 d.population=pVal('Population');d.cultures=pVal('Cultures');d.languages=pVal('Languages');d.religions=pVal('Religions');
 d.currency=pVal('Currency');d.resources=pVal('Resources');d.industries=pVal('Industries');d.tradeNotes=pVal('TradeNotes');
 d.founded=pVal('Founded');d.dissolved=pVal('Dissolved');d.historyNotes=pVal('HistoryNotes');
 d.link=pVal('Link');d.notes=pVal('Notes')
}
function parseOptYear12(raw,label){
 const s=String(raw??'').trim();if(!s)return undefined;
 const n=Number(s);
 if(!Number.isInteger(n)||!inCalendar(n))throw Error(label+' must be a whole year between -15000 and 610.');
 return n
}
function savePol12(){
 capturePol12();
 const a=nation(P12.id),d=P12.data;if(!a)throw Error('Nation unavailable.');
 if(a.locked&&d.locked)throw Error('Unlock this territory before saving changes.');
 const name=d.name.trim();if(!name)throw Error('Enter a nation name.');
 const founded=parseOptYear12(d.founded,'Founded year'),dissolved=parseOptYear12(d.dissolved,'Dissolved year');
 if(Number.isInteger(founded)&&Number.isInteger(dissolved)&&founded>dissolved)throw Error('Founded year cannot be after dissolved year.');
 if(d.parent&&!canBeLiege12(a.id,d.parent))throw Error('Invalid liege: that creates a circular dependency.');
 const next={...a,name,fill:color(d.fill)?d.fill:a.fill,locked:!!d.locked,imperial:!!d.imperial,parent:d.parent||''};
 const optStrings=['rank','aliases','demonym','capital','sovereignty','government','ruler','dynasty','succession','imperialRank','population','cultures','languages','religions','currency','resources','industries','tradeNotes','historyNotes','link','notes'];
 for(const k of optStrings){
  const v=String(d[k]??'').trim();
  if(v)next[k]=v;else delete next[k]
 }
 if(Number.isInteger(founded))next.founded=founded;else delete next.founded;
 if(Number.isInteger(dissolved))next.dissolved=dissolved;else delete next.dissolved;
 for(const k of ['predecessors','successors']){
  const clean=[...new Set((d[k]||[]).filter(id=>id&&id!==a.id&&nation(id)))];
  if(clean.length)next[k]=clean;else delete next[k]
 }
 if(d.flag&&get(d.flag)?.type==='asset')next.flag=d.flag;else delete next.flag;
 if(d.arms&&get(d.arms)?.type==='asset')next.arms=d.arms;else delete next.arms;
 commit('Updated political record: '+next.name,[next]);
 const backToMap=P12.fromMap;P12=null;
 if(backToMap)returnToMap12(next.id,'Saved '+next.name);
 else openView('studioRecord',next.id)
}
function chipList12(list,delAct){
 if(!list.length)return '';
 return '<div class="tags12">'+list.map(id=>'<span class="tag12">'+esc(label12(id))+'<button type="button" aria-label="Remove '+esc(label12(id))+'" data-act="'+delAct+'" data-arg="'+esc(id)+'">×</button></span>').join('')+'</div>'
}
views.political12=id=>{
 if(!P12||P12.id!==id)initPol12(id,false);
 const a=nation(id);if(!a||!P12)return ['Political record',note('Nation unavailable')];
 const d=P12.data;
 const allOther=nations().filter(n=>n.id!==a.id);
 const liegeOpts=[['','None (Independent)'],...allOther.filter(n=>canBeLiege12(a.id,n.id)).map(n=>[n.id,n.name])];
 const relOpts=[['','Choose a nation…'],...allOther.map(n=>[n.id,n.name])];
 const swatches='<div class="swatches11">'+fillColors.map(f=>'<button type="button" data-act="p12Swatch" data-arg="'+f+'" style="background:'+f+'" title="'+f+'"></button>').join('')+'</div>';
 return ['Political record · '+a.name,'<div class="studio11 pol12">'+
  note('Leave unknown fields blank. Saving records one undoable edit.')+
  (P12.status?'<p class="status12" role="status">'+esc(P12.status)+'</p>':'')+
  '<details class="period11" open><summary>Identity</summary>'+
   pInp('Name','Official name',d.name,'text','maxlength="150"')+
   swatches+pInp('Fill','Political color',d.fill,'color')+
   pSel('Rank','Administrative rank',[['','Unspecified'],...ranks],d.rank)+
   pInp('Aliases','Alternative names',d.aliases,'text','placeholder="Comma-separated" maxlength="300"')+
   pInp('Demonym','Demonym',d.demonym,'text','maxlength="120"')+
   pInp('Capital','Capital',d.capital,'text','maxlength="240"')+
   pTick('Locked','Protect territory and borders',d.locked)+
  '</details>'+
  '<details class="period11" open><summary>Government & sovereignty</summary>'+
   pSel('Sovereignty','Sovereignty status',[['','Unspecified'],...sovereignties],d.sovereignty)+
   pSel('Parent','Liege / overlord',liegeOpts,d.parent)+
   bar('<button type="button" class="mini11" data-act="p12PickLiege">Pick liege on map</button>')+
   pInp('Government','Government type',d.government,'text','maxlength="240"')+
   pInp('Ruler','Ruler',d.ruler,'text','maxlength="160"')+
   pInp('Dynasty','Ruling dynasty',d.dynasty,'text','maxlength="160"')+
   pInp('Succession','Succession',d.succession,'text','maxlength="160"')+
   pTick('Imperial','Erisian Empire member',d.imperial)+
   pInp('ImperialRank','Imperial rank / title',d.imperialRank,'text','maxlength="120"')+
  '</details>'+
  '<details class="period11"><summary>Society & economy</summary>'+
   pInp('Population','Population',d.population,'text','maxlength="120"')+
   pInp('Cultures','Cultures',d.cultures,'text','maxlength="240"')+
   pInp('Languages','Languages',d.languages,'text','maxlength="240"')+
   pInp('Religions','Religions',d.religions,'text','maxlength="240"')+
   pInp('Currency','Currency',d.currency,'text','maxlength="120"')+
   pInp('Resources','Resources',d.resources,'text','maxlength="240"')+
   pInp('Industries','Industries',d.industries,'text','maxlength="240"')+
   pArea('TradeNotes','Trade connections',d.tradeNotes)+
  '</details>'+
  '<details class="period11"><summary>History & lineage</summary>'+
   '<div class="pair11">'+pInp('Founded','Founded (year)',d.founded,'number','min="-15000" max="610"')+pInp('Dissolved','Dissolved (year)',d.dissolved,'number','min="-15000" max="610"')+'</div>'+
   '<div class="addRow12">'+pSel('PredPick','Predecessors',relOpts,'')+'<button type="button" class="mini11" data-act="p12AddPred">+ Add</button></div>'+chipList12(d.predecessors,'p12DelPred')+
   '<div class="addRow12">'+pSel('SuccPick','Successors',relOpts,'')+'<button type="button" class="mini11" data-act="p12AddSucc">+ Add</button></div>'+chipList12(d.successors,'p12DelSucc')+
   pArea('HistoryNotes','Historical notes',d.historyNotes)+
  '</details>'+
  '<details class="period11"><summary>Emblems & documentation</summary>'+
   pInp('Link','Linked article or reference URL',d.link,'text','maxlength="400"')+
   pArea('Notes','Description & notes',d.notes)+
   emblem(d,'flag')+emblem(d,'arms')+
   '<label class="upload11">Flag<input type="file" id="p12FlagFile" accept="'+raster+'"></label>'+
   (d.flag?bar('<button type="button" class="mini11" data-act="p12ClearEmblem" data-arg="flag">Remove flag</button>'):'')+
   '<label class="upload11">Coat of arms<input type="file" id="p12ArmsFile" accept="'+raster+'"></label>'+
   (d.arms?bar('<button type="button" class="mini11" data-act="p12ClearEmblem" data-arg="arms">Remove coat of arms</button>'):'')+
  '</details>'+
  bar('<button type="button" class="mini11 on" data-act="p12Save">Save record</button>','<button type="button" class="mini11" data-act="p12Cancel">Cancel</button>')+
  '</div>']
};
// 12.6 Subdivision Record & Editor View
let S12=null;
views.subRecord12=id=>{
 const s=get(id);if(!s||s.type!=='subdivision')return ['Subdivision',note('Subdivision unavailable')];
 if(!S12||S12.id!==id)S12={id,status:''};
 const host=nation(s.owner),poly=subMesh(s.id,year,s.plane);
 const parentSub=s.parentSub?get(s.parentSub):null;
 const children=subdivisionsOf(s.owner,year,s.plane).filter(c=>c.parentSub===s.id);
 return [s.name,'<div class="studio11 pol12">'+
  '<div><span class="badge12">'+esc(s.tier)+'</span><span class="badge12">'+esc(host?.name||s.owner)+'</span></div>'+
  (poly.length?note(areaText(poly)+' · printed scale · '+poly.length+' parcels'):note('Currently outside host territory at '+dateName(year)))+
  (S12.status?'<p class="status12" role="status">'+esc(S12.status)+'</p>':'')+
  (host?btn('sRecord',host.name,host.id,'Host nation'):'')+
  (parentSub?btn('n12SubInspect',parentSub.name,parentSub.id,'Parent '+parentSub.tier):'')+
  (children.length?cap('Nested divisions · '+children.length)+children.map(c=>btn('n12SubInspect',c.name,c.id,c.tier)).join(''):'')+
  '<details class="period11" open><summary>Edit '+esc(s.tier)+'</summary>'+
   pInp('SubName','Name',s.name,'text','maxlength="150"')+
   pSel('SubTier','Administrative tier',subTiers,s.tier)+
   pInp('SubFill','Shade',s.fill,'color')+
   pInp('SubCapital','Seat / capital',s.capital||'','text','maxlength="240"')+
   pInp('SubRuler','Governor / ruler',s.ruler||'','text','maxlength="160"')+
   pArea('SubNotes','Notes',s.notes||'')+
   bar('<button type="button" class="mini11 on" data-act="n12SubSave" data-arg="'+esc(s.id)+'">Save changes</button>')+
  '</details>'+
  cap('Political & map actions')+
  btn('n12SubFocus','Zoom to '+s.tier,s.id)+
  btn('n12SubFromCard','Subdivide '+s.name,s.id)+
  btn('n12Promote','Promote to independent nation',s.id)+
  btn('n12PromoteVassal','Promote as vassal of '+(host?.name||'host'),s.id)+
  btn('n12SubDel','Remove '+s.tier,s.id)+
  '</div>']
};
Object.assign(actions,{
 p12Save:()=>{if(!P12)return;try{savePol12()}catch(e){P12.status=e.message;refresh()}},
 p12Cancel:()=>{if(!P12)return;const {id,fromMap}=P12;P12=null;if(fromMap)returnToMap12(id);else openView('studioRecord',id)},
 p12Swatch:f=>{if(!P12)return;capturePol12();P12.data.fill=f;refresh()},
 p12PickLiege:()=>{if(!P12)return;const id=P12.id;P12=null;returnToMap12(id);change12('liege')},
 p12AddPred:()=>{if(!P12)return;capturePol12();const v=pVal('PredPick');if(v&&v!==P12.id&&!P12.data.predecessors.includes(v)){P12.data.predecessors.push(v);refresh()}},
 p12AddSucc:()=>{if(!P12)return;capturePol12();const v=pVal('SuccPick');if(v&&v!==P12.id&&!P12.data.successors.includes(v)){P12.data.successors.push(v);refresh()}},
 p12DelPred:id=>{if(!P12)return;capturePol12();P12.data.predecessors=P12.data.predecessors.filter(x=>x!==id);refresh()},
 p12DelSucc:id=>{if(!P12)return;capturePol12();P12.data.successors=P12.data.successors.filter(x=>x!==id);refresh()},
 p12ClearEmblem:k=>{if(!P12)return;capturePol12();P12.data[k]='';refresh()}
});
document.addEventListener('change',e=>{
 if(page!=='political12'||!P12||!e.target.files?.[0])return;
 const k=e.target.id==='p12FlagFile'?'flag':e.target.id==='p12ArmsFile'?'arms':'';
 if(!k)return;
 capturePol12();
 const file=e.target.files[0];
 if(file.size>8388608){P12.status='Choose an image under 8 MB.';refresh();return}
 const url=URL.createObjectURL(file),img=new Image();
 img.onload=()=>{
  try{
   const c=document.createElement('canvas'),s=Math.min(1,1024/Math.max(img.width,img.height));
   c.width=Math.max(1,img.width*s);c.height=Math.max(1,img.height*s);
   c.getContext('2d').drawImage(img,0,0,c.width,c.height);
   const a={type:'asset',id:uid(),name:file.name.slice(0,150),src:c.toDataURL('image/png')};
   const n=nation(P12.id);if(!n||n.locked)throw Error('Unlock this territory before uploading an emblem.');
   commit('Import '+a.name,[a,{...n,[k]:a.id}]);
   P12.data[k]=a.id;P12.status='Imported '+a.name;refresh()
  }catch(err){P12.status=err.message;refresh()}finally{URL.revokeObjectURL(url)}
 };
 img.onerror=()=>{URL.revokeObjectURL(url);P12.status='Could not read image.';refresh()};
 img.src=url
});
const commands12={
 Locate:id=>{begin12();opts.plane=nation(id).plane;setStrata(opts.plane,false);reset12(id);locate(id)},Enter:()=>begin12(),Exit:closePanel,Clear:()=>reset12(''),Pick:()=>change12('pick'),
 Cancel:()=>reset12(),Undo:()=>undo12(-1),Redo:()=>undo12(1),
 Project:()=>download('Geor.geor',project),
 Tools:()=>{current=N.id;tab='Nations';toolName='Select';openView('studio')},
 Record:id=>openPolitical12(id||N.id,live12()),
 Details:id=>openPolitical12(id||N.id,live12()),
 Hierarchy:()=>{opts.hierarchy=!opts.hierarchy;invalidate();if(live12())show12();else refresh()},
 Subs:()=>{opts.showSubs=!opts.showSubs;invalidate();if(live12())show12();else refresh()},
 SubNew:parentSubId=>formSub12(parentSubId||''),
 SubTier:t=>{if(!N.who)return;N.subTier=t;N.who.tier=t;if($('newName12'))N.who.name=$('newName12').value;show12()},
 SubInspect:id=>{const s=get(id);if(!s)return;opts.showSubs=true;openView('subRecord12',id)},
 SubFocus:id=>{
  const s=get(id);if(!s)return;
  const m=subMesh(id,year,s.plane),p=s.capitalPin||(m.length?insidePoint(m):s.pin);
  if(p){const b=m.length?bounds(m):[0,0,1,1];glide(...p,Math.min(.7*W/(b[2]-b[0]),.7*H/(b[3]-b[1]),fit*7200))}
 },
 SubFromCard:id=>{
  const s=get(id);if(!s)return;
  returnToMap12(s.owner);opts.showSubs=true;formSub12(s.id)
 },
 SubFromNation:id=>{returnToMap12(id);opts.showSubs=true;formSub12('')},
 SubSave:id=>{
  const s=get(id);if(!s||s.type!=='subdivision')throw Error('Subdivision unavailable.');
  const name=pVal('SubName').trim();if(!name)throw Error('Enter a name.');
  const next={...s,name,tier:pVal('SubTier')||s.tier,fill:color(pVal('SubFill'))?pVal('SubFill'):s.fill};
  for(const [k,fid] of [['capital','SubCapital'],['ruler','SubRuler'],['notes','SubNotes']]){
   const v=pVal(fid).trim();if(v)next[k]=v;else delete next[k]
  }
  commit('Updated '+next.tier+' '+next.name,[next]);S12={id,status:'Saved.'};refresh()
 },
 SubDel:id=>{
  const s=get(id);if(!s||s.type!=='subdivision')throw Error('Subdivision unavailable.');
  const put=[];
  for(const c of items.values())if(c.type==='subdivision'&&c.parentSub===s.id){
   const next={...c};if(s.parentSub)next.parentSub=s.parentSub;else delete next.parentSub;put.push(next)
  }
  put.push({id:s.id,remove:true});
  commit('Removed '+s.tier+' '+s.name,put);
  if(live12())reset12(s.owner,'Removed '+s.name);else openView('studioRecord',s.owner)
 },
 Promote:id=>promoteSub12(id,false),
 PromoteVassal:id=>promoteSub12(id,true),
 LiegeKind:k=>{N.liegeKind=k;show12()},
 Free:()=>{const a=unlocked12(N.id);done12(a.name+' declared independent',[{...a,parent:'',sovereignty:'Independent',native12:true}],a.id)},
 Menu:()=>{N.anchor=N.seed=seed12();change12('menu')},
 Focus:()=>{const id=N.id;reset12(id);locate(id)},New:()=>form12(true),Rename:()=>form12(false),
 Color:s=>{N.who.fill=s;for(const b of ui12().querySelectorAll('.colors12 button'))b.classList.toggle('marked',b.dataset.arg===s)},
 Start:m=>{readName12();N.source=N.id;change12(m)},
 Mode:m=>{unlocked12(N.id);change12(m)},
 Save:()=>{readName12();done12('Edited '+N.who.name,[N.who],N.who.id)},
 Lock:()=>{const n=selected12();done12(n.locked?'Unlocked':'Protected',[{...n,locked:!n.locked}],n.id)},
 Title:()=>{const n=unlocked12(N.id);N.layout=autoTitle12(base,n,geom12(n.id));change12('title')},
 Style:()=>update12({titleScale:num('TitleScale')/100,titleAngle:num('TitleAngle'),titleCurve:num('TitleCurve')}),
 Auto:()=>update12({titlePin:null,titleScale:1,titleAngle:undefined,titleCurve:undefined}),
 Give:kind=>{unlocked12(N.id);N.source=N.id;N.kind=kind;change12('give')},
 Wild:()=>{N.wild=!N.wild;show12()},Finish:finish12,Apply:apply12,
 Back:()=>{N.pts.pop();requestPaint(false)},Flip:()=>{N.choice=1-N.choice;show12()}
};
for(const [key,fn]of Object.entries(commands12))actions['n12'+key]=arg=>{
 try{fn(arg)}catch(e){
  if(live12())fail12(e);else if(page==='subRecord12'&&S12){S12.status=e.message;refresh()}else status(e.message)
 }
};
// Find the two owners across a shared segment, away from its endpoints.
function edge12(id,p){
 if(!id)return;
 const m=geom12(id),node=closest(p,m,true,8/z);if(!node)return;
 const ring=m[node.j][node.k],a=ring[node.i],b=ring[node.i+1],len=dist12(a,b);
 if(len<1e-8)return;
 const mid=mix12(a,b,.5),nx=(b[1]-a[1])/len,ny=(a[0]-b[0])/len;
 for(const eps of [Math.min(len/8,.05/z),.00001,.5/z]){
  const l=at12([mid[0]+eps*nx,mid[1]+eps*ny]),r=at12([mid[0]-eps*nx,mid[1]-eps*ny]);
  if(l&&r&&l!==r&&(l===id||r===id))return {id,peer:l===id?r:l,node}
 }
}
// Displace a sampled strip with a smooth radial falloff. Intersect each
// swept region with its donor, so the third side of a junction cannot move.
function sweep12(d,p){
 const {id,peer,node}=d.edge,q=node.q,r=N.radius/z;
 const before=geom12(id),group=before[node.j],ring=group[node.k],moved=[];
 const localBox=[q[0]-r,q[1]-r,q[0]+r,q[1]+r];
 // Pin open coastlines, junctions and any edge outside the selected pair.
 if(!d.shared||d.shared.radius!==r){
  const segments=[];
  for(const g of geom12(d.edge.peer))for(const loop of g)for(let i=1;i<loop.length;i++){
   const a=loop[i-1],b=loop[i];
   if(overlaps(localBox,[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]))segments.push([a,b])
  }
  d.shared={radius:r,segments:[segments]}
 }
 const shared=p=>!!closest(p,d.shared.segments,true,1e-7);
 const delta=p.map((v,i)=>v-d.start[i]),factor=Math.min(1,.82*r/(Math.hypot(...delta)||1));
 for(let i=1;i<ring.length;i++){
  const a=ring[i-1],b=ring[i],local=overlaps([q[0]-r,q[1]-r,q[0]+r,q[1]+r],[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])]);
  const count=local?lim(Math.ceil(dist12(a,b)*8/r),1,2048):1;
  for(let j=0;j<count;j++){
   const pt=mix12(a,b,j/count),dist=dist12(q,pt)/r;
   // Both sides of a corner must touch this peer.
   const prev=j? a:ring[(i+ring.length-3)%(ring.length-1)];
   const w=dist<1&&shared(pt)&&shared(mix12(pt,b,.001))&&shared(mix12(pt,prev,.001))?(1-dist*dist)**2*factor:0;
   moved.push(w?pt.map((v,h)=>v+w*delta[h]):pt)
  }
 }
 moved.push(moved[0]);return moved
}
function push12(d,p){
 const {id,peer,node}=d.edge;unlocked12(id);unlocked12(peer);
 const group=geom12(id)[node.j],next=group.slice();next[node.k]=sweep12(d,p);
 const gain=pc.intersection(pc.difference([next],[group]),geom12(peer));
 const loss=pc.difference([group],[next]),put=[];
 if(gain.length&&area11(gain)>1e-10)put.push(transfer12(gain,peer,id,'Push frontier'));
 if(loss.length&&area11(loss)>1e-10){
  // Do not release coastline or land along a different frontier.
  const q=node.q,r=N.radius/z,other=geom12(peer),box=bounds(loss);
  const close=closest(insidePoint(loss),other,true,r);
  if(!close||!overlaps([q[0]-r,q[1]-r,q[0]+r,q[1]+r],box))throw Error('Start on a shared frontier.');
  put.push(transfer12(loss,id,peer,'Pull frontier'))
 }
 if(!put.length)throw Error('Drag across the frontier, away from a junction.');
 if(loss.length&&!pc.difference([group],loss).length||gain.length&&!pc.difference(geom12(peer),gain).length)throw Error('This would remove a territory. Use Unite instead.');
 done12('Reshaped '+label12(id)+' / '+label12(peer),put,id)
}
function guidePath12(p){
 let best,dist=15/z;
 for(const a of activeRows(year,opts.plane)){
  if(a.type!=='path'||!['River','Ridge','MountainChain'].includes(a.name))continue;
  const pts=unroll(a.points),line=[pts[0]];
  for(let i=1;i<pts.length;i++){
   const b=pts[i-1],c=pts[i],a0=pts[i-2]||b,d=pts[i+1]||c;
   for(let k=1;k<=20;k++){
    const t=k/20;
    line.push(b.map((x,h)=>x+.5*t*(c[h]-a0[h]+t*(2*a0[h]-5*x+4*c[h]-d[h]+t*(3*x-a0[h]-3*c[h]+d[h])))))
   }
  }
  const node=closest(p,[[line]],true,dist);if(node){best=line;dist=node.d}
 }
 if(!best)throw Error('Choose a drawn River or Ridge. Add paths under More tools → Artwork.');
 propose12(cleave12(hostMesh12(),best,N.seed))
}
function click12(p){
 const id=at12(p);
 if(N.mode==='pick'){if(!id)throw Error('Choose mapped land.');N.id=id;N.seed=p;form12(true);return}
 if(N.mode==='capital'){
  if(id!==N.id)throw Error('Choose a point inside '+label12(N.id)+'.');
  update12({pin:p,capitalPin:p});return
 }
 if(N.mode==='liege'){
  if(!id||id===N.id)throw Error('Choose a different nation as overlord.');
  if(!canBeLiege12(N.id,id))throw Error('That nation is already subject to '+label12(N.id)+'.');
  const a=unlocked12(N.id),kind=N.liegeKind||'Vassal';
  done12('Set '+label12(id)+' as liege of '+a.name,[{...a,parent:id,sovereignty:kind,native12:true}],a.id);
  return
 }
 if(N.mode==='guide'){guidePath12(p);return}
 if(N.mode==='take'||N.mode==='give'){
  if(!id||id===N.id)throw Error('Choose a different nation.');
  unlocked12(id);N.fresh=false;
  if(N.mode==='take'){N.who=selected12();N.source=id;change12('paint');return}
  N.who=nation(id);const m=geom12(N.source);
  propose12([N.kind==='whole'?m:m.filter(g=>has([g],N.seed))]);return
 }
 if(N.mode==='push')throw Error('Start on a shared frontier and drag across it.');
 reset12(id);N.seed=p
}
function pointer12(e){
 if(!live12())return;
 const [u,v]=point(e),p=coordinates(u,v),start=e.type==='pointerdown',end=e.type==='pointerup';
 if(e.type==='pointercancel'){N.drag=null;N.pts=[];requestPaint(false);return}
 if(start&&(e.altKey||space)){N.pan=e.pointerId;return}
 if(N.pan===e.pointerId){if(end)N.pan=null;return}
 if(start&&e.button!==0)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(N.busy||N.mode==='review'||N.drag&&N.drag.pointer!==e.pointerId)return;
 if(!N.drag&&(p[1]<0||p[1]>PH)){N.hot='';N.mouse=null;requestPaint(false);return}
 p[1]=lim(p[1],0,PH);N.mouse=p;
 const d=N.drag;
 if(start){
  if(['rename','create','subcreate','title','menu'].includes(N.mode)){reset12();return}
  halt();ink.setPointerCapture(e.pointerId);
  const id=at12(p);
  const a=N.mode==='select'&&hitTitles12.find(a=>onChart(a.box,u,v));
  const cap=N.mode==='select'&&[...items.values()].find(n=>n.type==='nation'&&n.capitalPin&&enabled(n,year,opts.plane)&&dist12(p,n.capitalPin)*z<12);
  const edge=!cap&&['select','push'].includes(N.mode)&&edge12(N.mode==='push'?N.id:id,p);
  N.drag={pointer:e.pointerId,start:p,x,y,u,v,edge,cap,a:edge?null:a};
  if(['paint','outline','split'].includes(N.mode)){
   if(N.mode==='paint')N.pts=[];
   N.drag.index=N.pts.length;N.pts.push(p)
  }
 }else if(!d){
  const id=at12(p);
  N.hot=['select','give','take','pick','liege'].includes(N.mode)?id:'';
  N.edge=['select','push'].includes(N.mode)&&edge12(N.mode==='push'?N.id:id,p);
  ink.style.cursor=N.edge?'move':N.mode==='select'?(id?'pointer':'grab'):'crosshair';
  const el=$('hint12');if(el&&!N.notice){
   const sub=N.mode==='select'?subAt(p,year,opts.plane,visibleSubTiers12(z)):null;
   if(N.mode==='liege'&&N.hot)el.textContent=label12(id)+(canBeLiege12(N.id,id)?' · Click to set as '+(N.liegeKind||'Vassal')+' overlord':' · Cannot set as overlord');
   else if(N.edge)el.textContent=label12(N.edge.id)+' ↔ '+label12(N.edge.peer)+' · Drag to reshape';
   else if(sub)el.textContent=sub.name+' ('+sub.tier+' of '+label12(sub.owner)+') · Right-click for actions';
   else el.textContent=N.hot?label12(id)+' · '+menu12[N.mode]:menu12[N.mode]||'Choose land'
  }
 }else{
  d.moved||=Math.hypot(u-d.u,v-d.v)>4;
  if(d.index!==undefined){
   if(dist12(p,N.pts.at(-1))*z>(N.mode==='paint'?Math.max(3,N.radius*.24):5))N.pts.push(p)
  }else if(d.moved&&!d.edge&&!d.a&&!d.cap){
   x=d.x+u-d.u;y=d.y+v-d.v;constrain();requestPaint()
  }
  if(end){
   N.drag=null;
   if(N.mode==='paint'){
    const state=N;N.busy=true;
    brush(unroll(N.pts),N.radius/z,N.wild?.17:0).then(poly=>{
     if(state!==N)return;N.busy=false;N.pts=[];
     propose12([pc.intersection(hostMesh12(),clipWorld(poly))])
    }).catch(e=>{if(state===N){N.busy=false;N.pts=[];fail12(e)}})
   }else if(d.index!==undefined){
    if(d.moved&&N.pts.length>2){if(N.mode==='outline'&&dist12(N.pts.at(-1),N.pts[0])*z<4)N.pts.pop();finish12()}
    else if(N.mode==='outline'&&N.pts.length>3&&dist12(p,N.pts[0])*z<8){N.pts.pop();finish12()}
   }else if(d.moved){
    if(d.edge)push12(d,p);
    else if(d.cap||d.a){
     N.id=d.cap?.id||d.a.id;if(at12(p)!==N.id)throw Error('Keep the marker inside its nation.');
     update12(d.cap?{capitalPin:p,pin:p}:{titlePin:p})
    }
   }else click12(p)
  }
 }
 requestPaint(false)
}
for(const name of ['pointerdown','pointermove','pointerup','pointercancel'])ink.addEventListener(name,e=>{
 try{pointer12(e)}catch(err){fail12(err)}
},true);
ink.addEventListener('contextmenu',e=>{
 if(!ready||mode!=='political'||page&&!live12()||finder.open||guide.open)return;
 e.preventDefault();const p=coordinates(...point(e));if(!xy(p))return;
 try{if(!live12())begin12(p);else if(['select','menu'].includes(N.mode))context12(p);else reset12()}catch(err){fail12(err)}
});
ink.addEventListener('dblclick',e=>{
 if(!live12())return;e.preventDefault();e.stopImmediatePropagation();
 const p=coordinates(...point(e));if(N.mode==='select'&&at12(p)){N.id=at12(p);N.seed=p;try{form12(false)}catch(err){fail12(err)}}
},true);
ink.addEventListener('pointerleave',()=>{if(live12()&&!N.drag){N.hot='';N.mouse=N.edge=null;requestPaint(false)}});
document.addEventListener('keydown',e=>{
 if(!live12()||finder.open||guide.open||e.isComposing)return;
 if(e.key==='Escape')N.mode==='select'&&!N.id?closePanel():reset12();
 else if(e.key==='Enter'&&e.target.id==='newName12')actions[N.mode==='rename'?'n12Save':'n12Start']('paint');
 else if(e.target.matches('input,textarea,select'))return;
 else if(e.code==='Space')space=true;
 else if(e.key==='Enter')N.mode==='review'?actions.n12Apply():actions.n12Finish();
 else if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase()))undo12(e.shiftKey||e.key==='y'?1:-1);
 else if(e.key==='Backspace')actions.n12Back();
 else return;
 e.stopImmediatePropagation();e.preventDefault()
},true);
function preview12(){
 position12();const c=over;c.save();
 function outline(poly,col,line,alpha){
  if(!poly?.length)return;
  c.save();c.translate(x,y);c.scale(z,z);
  const offset=PW*Math.round((centre()[0]-(bounds(poly)[0]+bounds(poly)[2])/2)/PW);
  c.translate(offset,0);trace(c,poly);
  if(alpha){c.globalAlpha=alpha;c.fillStyle=col;c.fill('evenodd');c.globalAlpha=1}
  c.strokeStyle='#1b2b2ccc';c.lineWidth=(line+1.8)/z;c.stroke();c.strokeStyle=col;c.lineWidth=line/z;c.stroke();c.restore()
 }
 if(N.id&&N.mode!=='review'){
  outline(geom12(N.id),'#ffdf93',1.8,.07);
  if(N.subScope&&N.subParent)outline(subMesh(N.subParent,year,opts.plane),'#aed8c0',1.6,.08);
  const sel=selected12();
  if(sel&&!opts.hierarchy&&N.mode==='select'){
   if(sel.parent&&nation(sel.parent))outline(geom12(sel.parent),'#d9ba78',1.2,.04);
   for(const sub of subjects12(sel.id))outline(geom12(sub.id),'#b9d4c2',1.2,.05)
  }
 }
 if(N.hot&&N.hot!==N.id)outline(geom12(N.hot),'#fff7d6',1.2,.17);
 if(N.mode==='liege'&&N.id&&N.hot&&N.hot!==N.id){
  const a=anchor12(N.hot,year,opts.plane),b=anchor12(N.id,year,opts.plane);
  if(a&&b)diplomaticArc12(c,screen(a),screen([near(b[0],a[0]),b[1]]),canBeLiege12(N.id,N.hot)?'#f6d698':'#e88c7d',N.liegeKind,true)
 }
 if(N.mode==='review'){
  const poly=N.proposal[N.choice];outline(poly,N.who.fill,2,N.subScope?.45:.9);
  const a=autoTitle12(c,N.who,poly);if(a)art(c,{...a,pin:screen(a.pin),size:lim(a.size*z,10,54)},1)
 }
 if(N.pts.length){
  c.beginPath();for(const p of N.pts)c.lineTo(...screen(p));if(N.mouse)c.lineTo(...screen(N.mouse));
  c.strokeStyle=N.mode==='paint'?N.who.fill:'#ffecb2';c.lineWidth=N.mode==='paint'?N.radius*2:2;
  c.globalAlpha=.82;c.stroke();c.globalAlpha=1
 }
 if(N.mouse){
  if(N.drag?.edge){
   const ring=sweep12(N.drag,N.mouse);c.beginPath();for(const p of ring)c.lineTo(...screen(p));c.strokeStyle='#fff5da';c.lineWidth=2;c.stroke()
  }
  if(N.edge||N.drag?.edge||['paint','push','capital'].includes(N.mode)){
   c.beginPath();c.arc(...screen(N.mouse),N.mode==='capital'?7:N.radius,0,2*Math.PI);c.strokeStyle='#17222b';c.lineWidth=3;c.stroke();c.strokeStyle='#ffecbc';c.lineWidth=1.5;c.stroke()
  }
  if(N.drag?.a||N.drag?.cap){c.fillStyle='#132326';c.font='22px Aladin';c.textAlign='center';c.fillText(N.drag.cap?'★':label12(N.drag.a.id),...screen(N.mouse))}
 }
 c.restore()
}
document.addEventListener('input',e=>{if(live12()&&e.target.id==='radius12'){N.radius=+e.target.value;requestPaint(false)}});
