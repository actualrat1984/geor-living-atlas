// The map is the editor. Keep a proposed change separate until the author accepts it.
if(typeof document!=='undefined'&&document.head&&typeof document.head.appendChild==='function'&&!document.getElementById('style125')){
 try{
  const st=document.createElement('style');st.id='style125';
  st.textContent='.pol12 .meta12{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;margin:8px 0 12px;font-size:13px}.pol12 .meta12 dt{color:#cfbd96}.pol12 .meta12 dd{margin:0;overflow-wrap:anywhere}.pol12 .tags12{display:flex;flex-wrap:wrap;gap:5px;margin:6px 0}.pol12 .tag12{display:inline-flex;align-items:center;gap:6px;padding:3px 9px;border:1px solid #bca06c7a;border-radius:14px;background:#17292e;color:#f3e6c8;font-size:12px}.pol12 .tag12 button{padding:0 4px;min-height:20px;border:0;background:transparent;color:#f0b79a;cursor:pointer}.pol12 .badge12{display:inline-block;padding:2px 8px;border-radius:12px;border:1px solid #bca06c88;background:#d9ba7824;color:#f6d698;font-size:12px;margin:0 5px 6px 0}.pol12 .addRow12{display:flex;gap:5px;align-items:flex-end;margin:6px 0}.pol12 .addRow12 label{flex:1;margin:0}.pol12 .status12{color:#f0c48a;font-size:12px;margin:6px 0}#edit12 .seg12{display:inline-flex;gap:2px;padding:2px;background:#0b161b99;border:1px solid #ba9d6555;border-radius:6px}#edit12 .seg12 button{min-height:28px;padding:4px 9px;font-size:12px}#edit12 .seg12 button.on12{background:#d9ba7836;color:#ffe6aa;border-color:#dfbd7588}#edit12 .yr12{display:inline-flex;align-items:center;gap:2px;padding:0 4px;border-left:1px solid #ba9d6544;border-right:1px solid #ba9d6544}#edit12 .yr12 button{min-height:26px;padding:2px 6px;font-size:12px}#edit12 #year12{width:64px;padding:3px 5px;border:1px solid #97825488;border-radius:4px;background:#0e1a20;color:#f6e6be;font:12px var(--ui);text-align:center}#edit12 .pillrow12{display:flex;gap:4px;flex-wrap:wrap;margin:6px 0}#edit12 .pillrow12 button{flex:1 1 auto;min-height:26px;padding:4px 7px;font-size:12px;border:1px solid #ba9d6544}.pol12 .card13{border:1px solid #bca06c55;border-radius:7px;padding:9px;margin:8px 0;background:#122026aa}.pol12 .card13 strong{display:block;font:15px var(--serif);color:#f6d698;margin-bottom:3px}.pol12 .card13 small{display:block;color:#c2d0cc;font-size:12px;margin-bottom:6px}';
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
function canBeParentDiv12(divId,candId,ownerId){
 if(!candId||candId===divId)return false;
 let cur=candId;const seen=new Set([divId]);
 while(cur){
  const d=get(cur);
  if(seen.has(cur)||d?.type!=='division'||d.owner!==ownerId)return false;
  seen.add(cur);cur=d.parentDiv||''
 }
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
const starting12=()=>({
 id:'',divId:'',hot:'',mode:'select',tab:'political',seed:null,anchor:null,drag:null,pts:[],proposal:null,choice:0,who:null,
 radius:32,wild:true,liegeKind:'Vassal',divTier:'Province',subdividing:false,parentDiv:'',histKind:'',
 terrainTool:'raise',terrainBiome:'Grass',terrainRough:28,terrainDensity:1.1,
 placeTool:'settlement',settleKind:'City',pathKind:'Highway',pathWidth:4,placeAsset:'',
 notice:'',side:null,mouse:null
});
let N=starting12();
const menu12={
 select:'Click land to select  ·  Drag a frontier to reshape  ·  Right-click for more',
 create:'Choose a name, then choose how to draw the new nation.',
 subdivide:'Choose a name and tier, then draw inside the parent territory.',
 outline:'Click corners or drag an outline. Enter closes it.',
 split:'Draw one line across the country. Enter divides it.',
 paint:'Drag over the land you want. Release to preview.',
 take:'Click the neighboring territory you want to draw from.',
 give:'Click the nation that should receive this land.',
 liege:'Click the overlord nation on the map.',
 dissolveTo:'Click the successor nation that should inherit this territory from the active year.',
 capital:'Click inside the nation to place its capital.',
 guide:'Click a river or ridge drawn in the artwork or terrain tools.',
 push:'Drag an existing border. The brush controls how much moves.',
 review:'Review the highlighted land before you apply the change.',
 rename:'Edit the name in place.',title:'Drag the name or refine its lettering.',menu:'Choose an action.',
 histmenu:'Choose a dated historical operation starting at the active year.',
 histlog:'Record a dated historical event on this nation.',
 placePrompt:'Enter a name for this settlement.',
 terrain:'Drag to paint terrain, or click waypoints for mountains and rivers.',
 places:'Click the map to place a settlement or trace an infrastructure path.',
 draw:'Choose how to mark the new territory.'
};
function begin12(p){
 const initialId=selected?'r-'+parts[selected].id:areaOpen?'w-'+areas[areaOpen].id:'';
 const hitPlane=strata==='combined'?(initialId?nation(initialId)?.plane:p&&nation(pick(p,year,'combined'))?.plane)||'surface':strata;
 closePanel();setMode('political');opts.plane=hitPlane;opts.start=year;opts.end=Math.max(year,610);opts.custom=opts.source='';
 if(strata!==opts.plane)setStrata(opts.plane,false);
 N=starting12();N.id=initialId;page='native12';pageArgs=[page,''];document.body.classList.add('editing12');
 if(p)context12(p);else show12()
}
function returnToMap12(id,msg='',tabName='political'){
 const a=nation(id);begin12();
 if(a&&opts.plane!==a.plane){opts.plane=a.plane;setStrata(opts.plane,false)}
 N.tab=tabName;reset12(id,msg)
}
function exit12(){
 if(!live12())return;
 N=starting12();document.body.classList.remove('editing12');ui12().innerHTML='';ink.style.cursor='';hitTitles12=[]
}
function reset12(id=N.id,msg=''){
 const {radius,wild,liegeKind,divTier,tab,terrainTool,terrainBiome,terrainRough,terrainDensity,placeTool,settleKind,pathKind,pathWidth,placeAsset}=N;
 N={...starting12(),radius,wild,liegeKind,divTier,tab,terrainTool,terrainBiome,terrainRough,terrainDensity,placeTool,settleKind,pathKind,pathWidth,placeAsset,id:nation(id)?id:'',notice:msg};
 show12()
}
function fail12(e){
 N.notice=e.message||String(e);const el=$('hint12');if(el)el.textContent=N.notice;
 N.drag=null;requestPaint(false)
}
function context12(p){
 const id=at12(p);if(!id){reset12('','Choose land first. Switch to Terrain to raise an island.');return}
 const divId=pickDivision(p,year,opts.plane);
 const keep={radius:N.radius,wild:N.wild,liegeKind:N.liegeKind,divTier:N.divTier,terrainTool:N.terrainTool,terrainBiome:N.terrainBiome,terrainRough:N.terrainRough,terrainDensity:N.terrainDensity,placeTool:N.placeTool,settleKind:N.settleKind,pathKind:N.pathKind,pathWidth:N.pathWidth,placeAsset:N.placeAsset};
 N={...starting12(),...keep,tab:'political',mode:'menu',seed:p,anchor:p,id,divId};show12()
}
function chooseColor12(id){
 const base=nation(id)?.fill||'#c8b48f';
 const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
 const avoid=[base,...[...items.values()].filter(a=>a.type==='nation'||a.type==='division').slice(-5).map(a=>a.fill)];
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
 if(!['menu','create','subdivide','rename','title','histmenu','histlog','placePrompt'].includes(mode))return '';
 let body='';
 if(mode==='menu'){
  const m=geom12(n.id),pieces=m.length,ids=neighbors12(n.id);
  const tie=n.parent&&nation(n.parent)?' · '+(n.sovereignty||'Vassal')+' of '+label12(n.parent):n.sovereignty?' · '+n.sovereignty:'';
  const div=N.divId?get(N.divId):null;
  const divSection=div?'<small class="sub12">'+esc(div.tier+' · '+div.name)+'</small>'+
   btn12('DivPromote','Promote to nation',div.id,'gold12')+
   btn12('DivEdit','Edit '+div.tier.toLowerCase(),div.id)+
   btn12('DivSub','Subdivide '+div.name,div.id)+
   btn12('DivRemove','Remove '+div.tier.toLowerCase(),div.id):'';
  body='<strong>'+sw12(n)+esc(n.name)+'</strong><small>'+areaText(m)+' · '+ids.length+' neighbors'+esc(tie)+'</small>'+
   btn12('New','Create nation here','','gold12')+
   btn12('Subdivide','Subdivide territory')+
   btn12('Record','Political record')+
   btn12('HistMenu','Historical action ('+dateName(year)+')')+
   btn12('Focus','Zoom to territory')+
   btn12('Rename','Rename & recolor')+btn12('Mode','Place capital','capital')+
   btn12('Title','Adjust lettering')+btn12('Mode','Reshape frontier','push')+
   btn12('Mode',n.parent?'Change liege':'Set liege on map','liege')+
   (n.parent?btn12('Free','Make independent'):'')+
   (pieces>1?btn12('Give','Transfer this island','island'):'')+btn12('Give','Unite with another nation','whole')+
   btn12('Lock',n.locked?'Unlock territory':'Protect territory')+divSection
 }else if(mode==='title'){
  body='<strong>'+esc(n.name)+'</strong>'+slider('TitleScale','Size · %',Math.round((n.titleScale||1)*100),40,220)+
   slider('TitleAngle','Angle',Math.round(n.titleAngle??N.layout?.rotation??0),-90,90)+slider('TitleCurve','Curve',Math.round(n.titleCurve??N.layout?.curve??0),-90,90)+
   btn12('Style','Apply lettering','','gold12')+btn12('Auto','Restore automatic placement')
 }else if(mode==='histmenu'){
  body='<strong>'+sw12(n)+esc(n.name)+'</strong><small>Dated operation at '+dateName(year)+'</small>'+
   btn12('HistIndep','Declare independence ('+dateName(year)+')','','gold12')+
   btn12('HistAnnex','Annex into neighbor ('+dateName(year)+')')+
   btn12('HistDissolve','Dissolve nation ('+dateName(year)+')')+
   btn12('HistDissolveTo','Dissolve & hand to successor')+
   btn12('HistLogOpen','Log historical event')
 }else if(mode==='histlog'){
  body='<strong>'+esc(n.name)+' · '+dateName(year)+'</strong>'+
   combo('h12Kind','Event type',histKinds.map(k=>[k,k]),'Government')+
   '<label class="field">Headline<input id="h12Title" maxlength="140" placeholder="e.g. Proclamation of the Senate"></label>'+
   '<label class="field">Notes<textarea id="h12Notes" rows="3" placeholder="Optional historical record"></textarea></label>'+
   btn12('HistLogSave','Record event','','gold12')
 }else if(mode==='placePrompt'){
  const ownerName=N.who.owner?label12(N.who.owner):'Unclaimed land';
  const assetList=[['','Built-in glyph'],...[...items.values()].filter(v=>v.type==='asset').map(v=>[v.id,v.name])];
  body='<strong>'+esc(N.who.kind)+'</strong><small>'+esc(ownerName)+' · '+dateName(year)+'</small>'+
   '<input id="newName12" aria-label="Settlement name" placeholder="Settlement name" maxlength="140" autocomplete="off" value="'+esc(N.who.name)+'">'+
   '<label class="field">Population<input id="s12Pop" maxlength="100" placeholder="Optional"></label>'+
   (assetList.length>1?combo('s12Asset','Icon',assetList,N.placeAsset):'')+
   '<label class="field">Notes<textarea id="s12Notes" rows="2" placeholder="Optional"></textarea></label>'+
   btn12('PlaceSave','Place '+N.who.kind,'','gold12')
 }else if(mode==='subdivide'){
  const parentName=N.parentDiv?get(N.parentDiv)?.name:n.name;
  body='<small>New subdivision inside '+esc(parentName)+'</small>'+
   '<div class="pillrow12">'+divTiers.map(t=>btn12('DivTier',t,t,N.who.tier===t?'toggle12':'')).join('')+'</div>'+
   '<input id="newName12" aria-label="Subdivision name" placeholder="Subdivision name" maxlength="140" autocomplete="off" value="'+esc(N.who.name)+'">'+swatches12()+
   btn12('Start','Paint territory','paint','gold12')+btn12('Start','Trace outline','outline')+btn12('Start','Divide with one line','split')
 }else{
  const heading=mode==='create'?(N.histKind==='Independence'?'Independent nation from '+n.name+' ('+dateName(year)+')':'New nation within '+n.name):'Edit nation';
  body='<small>'+esc(heading)+'</small><input id="newName12" aria-label="Nation name" placeholder="Nation name" maxlength="140" autocomplete="off" value="'+esc(N.who.name)+'">'+swatches12()+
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
 if(N.tab==='terrain'&&mode==='select'){
  const tt=N.terrainTool;
  actions=
   btn12('TerrainTool','Raise land','raise',tt==='raise'?'gold12':'')+
   btn12('TerrainTool','Lower sea','lower',tt==='lower'?'gold12':'')+
   btn12('TerrainTool','Mountains','mountain',tt==='mountain'?'gold12':'')+
   btn12('TerrainTool','River','river',tt==='river'?'gold12':'')+
   btn12('TerrainTool','Forest','forest',tt==='forest'?'gold12':'')+
   btn12('TerrainTool','Biome','biome',tt==='biome'?'gold12':'')+
   btn12('TerrainTool','Erase','erase',tt==='erase'?'gold12':'');
  if(['raise','lower','forest','biome'].includes(tt))actions+='<label>Radius <input type="range" id="radius12" min="8" max="120" value="'+N.radius+'"></label>';
  if(['raise','lower'].includes(tt))actions+='<label>Rough <input type="range" id="rough12" min="0" max="70" value="'+N.terrainRough+'"></label>';
  if(['forest','mountain'].includes(tt))actions+='<label>Density <input type="range" id="density12" min="30" max="240" value="'+Math.round(N.terrainDensity*100)+'"></label>';
  if(tt==='biome')actions+=Object.keys(biomes).map(b=>btn12('TerrainBiome',b,b,N.terrainBiome===b?'toggle12':'')).join('');
  if(['mountain','river'].includes(tt)&&N.pts.length)actions+=btn12('Back','Undo point')+btn12('Finish','Finish '+tt,'','gold12')
 }else if(N.tab==='places'&&mode==='select'){
  const pt=N.placeTool;
  actions=
   btn12('PlaceTool','Settlement','settlement',pt==='settlement'?'gold12':'')+
   btn12('PlaceTool','Route','path',pt==='path'?'gold12':'')+
   btn12('PlaceTool','Move / Edit','move',pt==='move'?'gold12':'')+
   btn12('ImportAsset','+ Icon');
  if(pt==='settlement')actions+=settleKinds.slice(0,7).map(k=>btn12('SettleKind',k,k,N.settleKind===k?'toggle12':'')).join('')+
   btn12('SettleKind','Temple','Temple',N.settleKind==='Temple'?'toggle12':'')+
   btn12('SettleKind','Landmark','Landmark',N.settleKind==='Landmark'?'toggle12':'')+
   btn12('SettleKind','Magical Site','Magical Site',N.settleKind==='Magical Site'?'toggle12':'');
  if(pt==='path'){
   actions+=['Highway','Road','Trail','Sea Route','Bridge'].map(k=>btn12('PathKind',k,k,N.pathKind===k?'toggle12':'')).join('')+
    '<label>Width <input type="range" id="pathW12" min="1" max="12" value="'+N.pathWidth+'"></label>';
   if(N.pts.length)actions+=btn12('Back','Undo point')+btn12('Finish','Finish '+N.pathKind,'','gold12')
  }
 }else if(mode==='select'){
  if(n){
   actions='<strong>'+sw12(n)+esc(n.name)+'</strong>'+btn12('New','Create within','','gold12')+btn12('Subdivide','Subdivide')+
     btn12('Record','Political record')+btn12('Mode','Expand','take')+btn12('Mode','Push border','push')+btn12('Menu','More …')+btn12('Clear','×');
  }else actions=btn12('Pick','+ Create nation','','gold12')+'<span>or right-click land</span>'
 }else if(mode==='review'){
  const label=N.subdividing?'Create '+N.who.tier:N.fresh?'Create nation':'Apply transfer';
  actions='<strong>'+sw12(N.who)+esc(N.who.name)+'</strong><span>from '+esc(label12(N.source))+' · '+areaText(proposed)+'</span>'+
  (N.proposal.length>1?btn12('Flip','Other side'):'')+btn12('Apply',label,'','gold12')+btn12('Cancel','Cancel')
 }else if(mode==='liege'){
  actions='<strong>'+esc(n?.name||'Nation')+' →</strong>'+
   sovereignties.filter(s=>s!=='Independent').map(s=>btn12('LiegeKind',s,s,N.liegeKind===s?'toggle12':'')).join('')+
   btn12('Cancel','Cancel')
 }else if(!['menu','rename','create','subdivide','title','histmenu','histlog','placePrompt'].includes(mode)){
  actions='<strong>'+esc(N.who?.name||n?.name||'Choose land')+'</strong>';
  if(['push','paint'].includes(mode))actions+='<label>Radius <input type="range" id="radius12" min="7" max="110" value="'+N.radius+'"></label>';
  if(['split','outline','paint'].includes(mode))actions+=btn12('Wild',N.wild?'Natural':'Exact','','toggle12');
  if(['split','outline'].includes(mode))actions+=btn12('Back','Undo point')+btn12('Finish','Preview','','gold12');
  actions+=btn12('Cancel','Cancel')
 }
 const unlocked=!busy||mode==='menu';
 const divLbl=opts.subdivisions==='show'?'Divisions: On':opts.subdivisions==='hide'?'Divisions: Off':'Divisions';
 const tabBar='<div class="seg12">'+
  btn12('Tab','Political','political',N.tab==='political'?'on12':'')+
  btn12('Tab','Terrain','terrain',N.tab==='terrain'?'on12':'')+
  btn12('Tab','Places','places',N.tab==='places'?'on12':'')+'</div>';
 const yearBar='<div class="yr12" title="Active editing year">'+
  btn12('YearStep','-10','-10')+btn12('YearStep','‹','-1')+
  '<input id="year12" type="number" min="-15000" max="610" value="'+year+'" aria-label="Active year">'+
  btn12('YearStep','›','1')+btn12('YearStep','+10','10')+'</div>';
 ui12().innerHTML='<div class="top12"><b>✧ &nbsp; Edit map</b>'+
 (unlocked?tabBar+yearBar+btn12('Undo','↶ Undo')+btn12('Redo','↷ Redo')+
  btn12('Hierarchy',opts.hierarchy?'Hierarchy: On':'Hierarchy','',opts.hierarchy?'toggle12':'')+
  btn12('DivToggle',divLbl,'',opts.subdivisions==='show'?'toggle12':'')+
  (opts.compareAt!==null?btn12('CompareOff','Exit compare','','toggle12'):'')+
  btn12('History','History')+btn12('Shelf','Projects')+btn12('Project','Save')+btn12('Tools','More tools')+btn12('Exit','Done','','gold12'):
  '<span>'+esc(names[opts.plane])+' · '+dateName(year)+'</span>'+btn12('Cancel','Cancel edit'))+'</div>'+
 (actions?'<div class="bar12">'+actions+'</div>':'')+pop12()+
 '<input type="file" id="n12AssetInput" accept="'+raster+'" hidden>'+
 '<div class="foot12"><span id="hint12" role="status">'+esc(N.notice||menu12[mode==='select'&&N.tab!=='political'?N.tab:mode]||'Click the land you want to divide.')+'</span><small id="sSaved">'+esc(saveText)+'</small></div>';
 position12();
 if($('newName12')){$('newName12').focus();$('newName12').select()}
 const cStyle=N.tab==='terrain'?'crosshair':N.tab==='places'?(N.placeTool==='move'?'pointer':'crosshair'):['select','menu'].includes(mode)?'grab':'crosshair';
 ink.style.cursor=cStyle;requestPaint()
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
function form12(fresh,histKind=''){
 const a=unlocked12(N.id);N.seed=seed12();N.anchor=N.seed;N.fresh=fresh;N.subdividing=false;N.parentDiv='';N.histKind=histKind;
 N.who=fresh?{id:uid(),type:'nation',name:'',fill:chooseColor12(a.id),...time(),native12:true,...(histKind==='Independence'?{founded:year,predecessors:[a.id]}:{})}:{...a,native12:true};
 N.mode=fresh?'create':'rename';N.notice='';show12()
}
function formSubdivide12(parentDivId=''){
 const a=unlocked12(N.id);N.seed=seed12();N.anchor=N.seed;N.fresh=true;N.subdividing=true;N.parentDiv=parentDivId;N.histKind='';
 const pDiv=parentDivId?get(parentDivId):null;
 const nextTier=pDiv?divTiers[Math.min(divTiers.length-1,divTiers.indexOf(pDiv.tier)+1)]:N.divTier;
 N.who={id:uid(),type:'division',name:'',tier:nextTier,owner:a.id,...(parentDivId?{parentDiv:parentDivId}:{}),fill:chooseColor12(a.id),...time()};
 N.mode='subdivide';N.notice='';show12()
}
function readName12(){
 const name=$('newName12').value.trim();if(!name)throw Error('Enter a name.');
 N.who.name=name
}
function change12(mode){
 N.notice='';N.mode=mode;N.pts=[];N.mouse=null;N.drag=null;N.hot='';show12()
}
function sourceMesh12(){
 return N.subdividing&&N.parentDiv?divisionMesh(N.parentDiv,year,opts.plane):geom12(N.source)
}
function propose12(polys){
 if(!polys.length||polys.some(p=>!p.length||area11(p)<1e-10))throw Error('No land was selected. Draw inside the source border.');
 if(!N.subdividing&&N.fresh&&area11(polys[0])>=area11(geom12(N.source))-1e-9)throw Error('Leave some land for the original nation, or rename it.');
 N.proposal=polys;N.choice=0;change12('review')
}
function transfer12(poly,from,to,name){
 unlocked12(from);if(!N.fresh||to!==N.who?.id)unlocked12(to);
 return {id:uid(),...time(),name,type:'claim',owner:to,from12:from,native12:true,layer:'layer-1',fill:nation(to)?.fill||N.who.fill,poly}
}
function done12(name,put,id){
 commit(name,put);reset12(id,name+' · Ctrl+Z to undo')
}
function subdivideApply12(){
 const d=N.who,m=N.proposal[N.choice];
 const put=[{...d,poly:m,pin:insidePoint(m),layer:layerFor('division'),...time()}];
 // Keep same-tier sibling subdivisions watertight with no overlap.
 for(const sib of divisions(d.owner,year,opts.plane)){
  if(sib.tier!==d.tier||(sib.parentDiv||'')!==(d.parentDiv||''))continue;
  if(!overlaps(bounds(sib.poly),bounds(m)))continue;
  const rem=pc.difference(sib.poly,m);
  if(!rem.length||area11(rem)<1e-10)put.push({id:sib.id,remove:true});
  else put.push({...sib,poly:rem,pin:insidePoint(rem)})
 }
 if(opts.subdivisions==='hide')opts.subdivisions='auto';
 done12('Created '+d.tier+' '+d.name,put,d.owner)
}
function apply12(){
 if(N.subdividing){subdivideApply12();return}
 const a=N.who,m=N.proposal[N.choice],title=N.fresh?'Created '+a.name:'Transferred land to '+a.name;
 const row=transfer12(m,N.source,a.id,title.slice(0,175));
 const put=N.fresh?[{...a,pin:insidePoint(m)},row]:[row];
 if(N.histKind){
  put.push({id:uid(),type:'history',name:N.histKind==='Independence'?a.name+' declared independence from '+label12(N.source):label12(N.source)+' ceded territory to '+a.name,kind:N.histKind,year,subject:N.fresh?a.id:N.source,other:N.fresh?N.source:a.id,notes:'',...time()})
 }
 done12(title,put,a.id)
}
function frontierPath12(){
 const pts=unroll(N.pts);if(N.mode==='outline'&&pts.length>2)pts.push(pts[0]);
 return frontier12(pts,N.wild?.52:0,z)
}
function finish12(){
 if(N.tab==='terrain'&&['mountain','river'].includes(N.terrainTool)){applyTerrainPath12();return}
 if(N.tab==='places'&&N.placeTool==='path'){applyInfraPath12();return}
 const split=N.mode==='split';if(!split&&N.mode!=='outline')return;
 if(N.pts.length<(split?2:3))throw Error('Add more points on the map.');
 const m=sourceMesh12(),line=frontierPath12();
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
// 12.6 Promote subdivision to sovereign nation + subdivision record editor.
function promoteDivision12(divId,asVassal=false){
 const d=get(divId);if(!d||d.type!=='division')throw Error('Subdivision unavailable.');
 const owner=unlocked12(d.owner),m=divisionMesh(d.id,year,opts.plane);
 if(!m.length||area11(m)<1e-10)throw Error('This subdivision has no active land.');
 const newId=uid();
 const n={id:newId,type:'nation',name:d.name,fill:d.fill,rank:ranks.includes(d.tier)?d.tier:'Territory',sovereignty:asVassal?'Vassal':'Independent',parent:asVassal?owner.id:'',capital:d.capital||'',ruler:d.ruler||'',population:d.population||'',notes:d.notes||'',founded:year,predecessors:[owner.id],pin:insidePoint(m),...(d.capitalPin?{capitalPin:d.capitalPin}:{}),...time(),native12:true};
 const claimRow={id:uid(),type:'claim',owner:newId,from12:owner.id,native12:true,layer:'layer-1',fill:n.fill,name:'Promoted '+d.name,poly:m,...time()};
 const hist={id:uid(),type:'history',name:d.name+' separated from '+owner.name,kind:'Independence',year,subject:newId,other:owner.id,notes:'Promoted from '+d.tier,...time()};
 const retire=div=>year>div.start?{...div,end:year-1}:{id:div.id,remove:true};
 const put=[n,claimRow,hist,retire(d)];
 for(const child of divisions(owner.id,year,opts.plane))if(child.parentDiv===d.id)put.push(retire(child));
 commit('Promoted '+d.name+' to nation',put);
 if(live12())reset12(newId,'Promoted '+d.name+' · Ctrl+Z to undo');
 else openView('studioRecord',newId)
}
let D12=null;
function openDivision12(id,fromMap=false){
 const d=get(id);if(!d||d.type!=='division')return;
 D12={id:d.id,fromMap,status:'',data:{name:d.name,tier:d.tier,fill:d.fill,capital:d.capital||'',ruler:d.ruler||'',population:d.population||'',notes:d.notes||''}};
 openView('division12',id)
}
views.division12=id=>{
 const d=get(id);if(!d||d.type!=='division')return ['Subdivision',note('Subdivision unavailable')];
 if(!D12||D12.id!==id)D12={id:d.id,fromMap:false,status:'',data:{name:d.name,tier:d.tier,fill:d.fill,capital:d.capital||'',ruler:d.ruler||'',population:d.population||'',notes:d.notes||''}};
 const m=divisionMesh(d.id,year,d.plane),v=D12.data;
 const children=divisions(d.owner,year,d.plane).filter(c=>c.parentDiv===d.id);
 return [d.name,'<div class="studio11 pol12">'+
  '<div><span class="badge12">'+esc(d.tier)+'</span><span class="badge12">'+esc(label12(d.owner))+'</span></div>'+
  (m.length?note(areaText(m)+' · printed scale'):'')+
  (D12.status?'<p class="status12" role="status">'+esc(D12.status)+'</p>':'')+
  pInp('DivName','Name',v.name,'text','maxlength="140"')+
  pSel('DivTier','Administrative tier',divTiers,v.tier)+
  pInp('DivFill','Tint color',v.fill,'color')+
  pInp('DivCapital','Seat / capital',v.capital,'text','maxlength="160"')+
  pInp('DivRuler','Governor / lord',v.ruler,'text','maxlength="160"')+
  pInp('DivPop','Population',v.population,'text','maxlength="120"')+
  pArea('DivNotes','Notes',v.notes)+
  bar('<button type="button" class="mini11 on" data-act="d12Save">Save subdivision</button>','<button type="button" class="mini11" data-act="d12Promote" data-arg="'+esc(d.id)+'">Promote to nation</button>')+
  bar('<button type="button" class="mini11" data-act="d12PromoteVassal" data-arg="'+esc(d.id)+'">Promote as vassal</button>','<button type="button" class="mini11" data-act="d12Delete" data-arg="'+esc(d.id)+'">Remove</button>')+
  btn('sRecord','Parent nation: '+label12(d.owner),d.owner)+
  (children.length?cap('Nested subdivisions · '+children.length)+children.map(c=>btn('n12DivCard',c.name,c.id,c.tier)).join(''):'')+
  '</div>']
};
Object.assign(actions,{
 d12Save:()=>{
  if(!D12)return;const d=get(D12.id);if(!d)return;
  try{
   const name=pVal('DivName').trim();if(!name)throw Error('Enter a subdivision name.');
   const next={...d,name,tier:pVal('DivTier')||d.tier,fill:color(pVal('DivFill'))?pVal('DivFill'):d.fill};
   for(const [k,id] of [['capital','DivCapital'],['ruler','DivRuler'],['population','DivPop'],['notes','DivNotes']]){
    const val=pVal(id).trim();if(val)next[k]=val;else delete next[k]
   }
   commit('Updated '+next.tier+' '+next.name,[next]);
   const back=D12.fromMap,owner=d.owner;D12=null;
   if(back)returnToMap12(owner,'Updated '+next.name);else openView('studioRecord',owner)
  }catch(e){D12.status=e.message;refresh()}
 },
 d12Promote:id=>{try{promoteDivision12(id,false)}catch(e){if(D12){D12.status=e.message;refresh()}}},
 d12PromoteVassal:id=>{try{promoteDivision12(id,true)}catch(e){if(D12){D12.status=e.message;refresh()}}},
 d12Delete:id=>{
  const d=get(id);if(!d)return;
  const put=[{id:d.id,remove:true}];
  for(const c of divisions(d.owner,year,d.plane))if(c.parentDiv===d.id)put.push({id:c.id,remove:true});
  commit('Removed '+d.name,put);const back=D12?.fromMap,owner=d.owner;D12=null;
  if(back)returnToMap12(owner,'Removed '+d.name);else openView('studioRecord',owner)
 }
});
// 12.7 Dated Historical Territorial Editing.
function stepYear12(nextYear){
 const y=lim(Math.round(Number(nextYear))||0,-15000,610);
 setYear(y,true);opts.start=year;opts.end=Math.max(year,610);
 if(live12()){N.notice='Active year: '+dateName(year)+' (new edits start here)';show12()}
 else refresh()
}
function historyEvents12(nationId=''){
 return [...items.values()].filter(a=>a.type==='history'&&(!nationId||a.subject===nationId||a.other===nationId)).sort((a,b)=>a.year-b.year||a.name.localeCompare(b.name))
}
function dissolveNation12(id,successorId=''){
 const a=unlocked12(id);
 if(year<=a.start)throw Error('Move the year after '+dateName(a.start)+' to dissolve '+a.name+'.');
 const m=geom12(a.id),endYear=year-1;
 const updated={...a,end:endYear,dissolved:year,native12:true};
 if(successorId&&successorId!==a.id)updated.successors=[...new Set([...(a.successors||[]),successorId])];
 const put=[updated];
 if(m.length){
  if(successorId){
   unlocked12(successorId);
   put.push({id:uid(),type:'claim',owner:successorId,from12:a.id,native12:true,layer:'layer-1',fill:nation(successorId).fill,name:'Succession of '+a.name,poly:m,start:year,end:Math.max(year,610),plane:a.plane})
  }else{
   put.push({id:uid(),type:'claim',owner:'',from12:a.id,native12:true,layer:'layer-1',fill:'#bcb793',name:'Dissolved '+a.name,poly:m,start:year,end:Math.max(year,610),plane:a.plane})
  }
 }
 put.push({id:uid(),type:'history',name:successorId?a.name+' dissolved into '+label12(successorId):a.name+' dissolved',kind:'Dissolution',year,subject:a.id,...(successorId?{other:successorId}:{}),notes:'',start:year,end:Math.max(year,610),plane:a.plane});
 done12('Dissolved '+a.name+' at '+dateName(year),put,successorId||'')
}
views.history12=()=>{
 const evs=historyEvents12();
 const datedClaims=[...items.values()].filter(a=>a.type==='claim'&&a.start>-15000).sort((a,b)=>a.start-b.start);
 return ['Historical timeline · '+dateName(year),'<div class="studio11 pol12">'+
  note('Navigate to any year to inspect borders before and after dated operations.')+
  '<div class="pair11">'+pInp('JumpYear','Jump to year',year,'number','min="-15000" max="610"')+'<button type="button" class="mini11 on" data-act="h12JumpInput">Go</button></div>'+
  bar('<button type="button" class="mini11" data-act="n12Enter">Back to Edit map</button>','<button type="button" class="mini11" data-act="past">Historical atlas compare</button>')+
  cap('Recorded historical events · '+evs.length)+
  (evs.length?evs.map(e=>'<div class="card13"><strong>'+esc(dateName(e.year)+' · '+e.kind)+'</strong>'+
   '<div>'+esc(e.name)+'</div>'+
   (e.notes?'<small>'+esc(e.notes)+'</small>':'')+
   bar('<button type="button" class="mini11" data-act="h12Jump" data-arg="'+(e.year-1)+'">Before ('+esc(dateName(e.year-1))+')</button>',
       '<button type="button" class="mini11 on" data-act="h12Jump" data-arg="'+e.year+'">At '+esc(dateName(e.year))+'</button>',
       '<button type="button" class="mini11" data-act="sRecord" data-arg="'+esc(e.subject)+'">'+esc(label12(e.subject))+'</button>')+
   '</div>').join(''):note('No dated historical events yet. Right-click a nation in Edit map and choose Historical action.'))+
  (datedClaims.length?cap('Dated territorial changes · '+datedClaims.length)+datedClaims.slice(-20).reverse().map(c=>btn('h12Jump',dateName(c.start)+' · '+c.name,c.start,label12(c.owner))).join(''):'')+
  '</div>']
};
Object.assign(actions,{
 h12Jump:y=>{stepYear12(Number(y));if(page==='history12')refresh()},
 h12JumpInput:()=>{const v=$('p12JumpYear')?.value;if(v!==undefined)actions.h12Jump(v)}
});
// 12.8 Native Terrain Mode helpers.
async function applyTerrainStroke12(pts){
 const tt=N.terrainTool,r=N.radius/z,rough=['raise','lower'].includes(tt)?N.terrainRough/100:tt==='forest'?.22:.08;
 const state=N;N.busy=true;
 try{
  const poly=clipWorld(await brush(unroll(pts),r,rough));
  if(state!==N)return;N.busy=false;N.pts=[];
  if(!poly.length)throw Error('Drag farther to paint terrain.');
  let finalPoly=poly;
  if(tt==='lower')for(const n of candidates(bounds(poly)))if(n.locked)finalPoly=pc.difference(finalPoly,mesh(n.id));
  if(!finalPoly.length)throw Error('Territory is protected.');
  const layer=layerFor('land');
  const row=tt==='raise'?{id:uid(),type:'land',kind:'coast',coast:true,water:false,layer,...time(),name:'Raised landmass',fill:'#c8b994',alpha:1,poly:finalPoly}
   :tt==='lower'?{id:uid(),type:'land',kind:'water',coast:true,water:true,layer,...time(),name:'Lowered sea',fill:'#4b7b8c',alpha:1,poly:finalPoly}
   :tt==='forest'?{id:uid(),type:'land',kind:'forest',coast:false,water:false,density:N.terrainDensity,layer,...time(),name:'Woodland',fill:'#577556',alpha:.92,poly:finalPoly}
   :{id:uid(),type:'land',kind:'biome',coast:false,water:false,layer,...time(),name:N.terrainBiome,fill:biomes[N.terrainBiome]||'#8f9f68',alpha:.58,poly:finalPoly};
  done12('Painted '+row.name,[row],N.id)
 }catch(e){if(state===N){N.busy=false;N.pts=[];fail12(e)}}
}
function applyTerrainPath12(){
 if(N.pts.length<2)throw Error('Click at least two points on the map.');
 const isMtn=N.terrainTool==='mountain';
 const row=isMtn
  ?{id:uid(),type:'path',name:'Ridge',style:'Mountain',density:N.terrainDensity,layer:layerFor('path'),...time(),points:N.pts.slice(),size:4/z,fill:'#7e6d57'}
  :{id:uid(),type:'path',name:'River',style:'River',taper:true,layer:layerFor('path'),...time(),points:N.pts.slice(),size:3.5/z,fill:'#417f9c'};
 done12(isMtn?'Drew mountain range':'Drew river',[row],N.id)
}
function eraseTerrainAt12(p){
 const rows=activeRows(year,opts.plane).slice().reverse();
 for(const a of rows){
  if(a.type==='land'&&has(a.poly,p)){done12('Removed '+a.name,[{id:a.id,remove:true}],N.id);return}
  if(a.type==='path'&&closest(p,[[unroll(a.points)]],true,12/z)){done12('Removed '+a.name,[{id:a.id,remove:true}],N.id);return}
 }
 throw Error('Click directly on a drawn landmass, forest, biome, mountain range, or river.')
}
// 12.9 Native Settlements & Infrastructure helpers.
const settleDefaults12={
 Capital:{size:16,fill:'#6e2f24',min:0},City:{size:14,fill:'#5e3425',min:2},Town:{size:11,fill:'#4e382b',min:10},
 Village:{size:9,fill:'#4d3e31',min:32},Fortress:{size:13,fill:'#423934',min:5},Port:{size:13,fill:'#2c5569',min:5},
 Ruin:{size:12,fill:'#665645',min:5},Temple:{size:13,fill:'#7b5b2a',min:5},Landmark:{size:12,fill:'#5a4738',min:5},'Magical Site':{size:14,fill:'#5b3f78',min:4}
};
const pathColor12={Highway:'#8f5236',Road:'#795139',Trail:'#6d5540','Sea Route':'#9cd1d6',Bridge:'#5c4738'};
function applyInfraPath12(){
 if(N.pts.length<2)throw Error('Click at least two points for this '+N.pathKind+'.');
 const row={id:uid(),type:'path',name:N.pathKind,style:N.pathKind,layer:layerFor('path'),...time(),points:N.pts.slice(),size:N.pathWidth/z,fill:pathColor12[N.pathKind]||'#795139'};
 done12('Drew '+N.pathKind,[row],N.id)
}
let S12=null;
function openSettlementEdit12(id,fromMap=false){
 const s=get(id);if(!s||s.type!=='settlement')return;
 S12={id:s.id,fromMap,status:'',data:{name:s.name,kind:s.kind,owner:s.owner||'',population:s.population||'',founded:Number.isInteger(s.founded)?String(s.founded):'',dissolved:Number.isInteger(s.dissolved)?String(s.dissolved):'',fill:s.fill||'#5e3425',size:String(Math.round(s.size||12)),min:String(s.min??0),asset:s.asset||'',notes:s.notes||''}};
 openView('settlementEdit12',id)
}
views.settlement12=id=>{
 const s=get(id);if(!s||s.type!=='settlement')return ['Settlement',note('Settlement unavailable')];
 const meta=metaList12([
  ['Type',s.kind],['Nation',s.owner?label12(s.owner):'Unclaimed'],
  ['Population',s.population],['Founded',Number.isInteger(s.founded)?dateName(s.founded):''],
  ['Dissolved',Number.isInteger(s.dissolved)?dateName(s.dissolved):''],
  ['Active',dateName(s.start)+' – '+dateName(s.end)]
 ]);
 return [s.name,'<div class="pol12">'+
  '<div><span class="badge12">'+esc(s.kind)+'</span>'+(s.owner?'<span class="badge12">'+esc(label12(s.owner))+'</span>':'')+'</div>'+
  (s.asset&&get(s.asset)?'<img class="emblem11" alt="'+esc(s.name)+'" src="'+get(s.asset).src+'">':'')+
  meta+(s.notes?note(s.notes):'')+
  (s.owner?btn('sRecord','Open '+label12(s.owner),s.owner):'')+
  btn('s12Edit','Edit settlement',s.id)+
  btn('s12Locate','Locate on map',s.id)+
  '</div>']
};
views.settlementEdit12=id=>{
 const s=get(id);if(!s||s.type!=='settlement')return ['Edit settlement',note('Settlement unavailable')];
 if(!S12||S12.id!==id)openSettlementEdit12(id,false);
 const d=S12.data;
 const assetsList=[['','Built-in glyph'],...[...items.values()].filter(v=>v.type==='asset').map(v=>[v.id,v.name])];
 return ['Edit · '+s.name,'<div class="studio11 pol12">'+
  (S12.status?'<p class="status12" role="status">'+esc(S12.status)+'</p>':'')+
  pInp('StName','Name',d.name,'text','maxlength="140"')+
  pSel('StKind','Kind',settleKinds,d.kind)+
  pSel('StOwner','Nation',[['','Unclaimed'],...nations().map(n=>[n.id,n.name])],d.owner)+
  pInp('StPop','Population',d.population,'text','maxlength="120"')+
  '<div class="pair11">'+pInp('StFounded','Founded',d.founded,'number','min="-15000" max="610"')+pInp('StDissolved','Dissolved',d.dissolved,'number','min="-15000" max="610"')+'</div>'+
  '<div class="pair11">'+pInp('StSize','Symbol px',d.size,'number','min="6" max="32"')+pInp('StMin','Min zoom',d.min,'number','min="0" max="500"')+'</div>'+
  pInp('StFill','Color',d.fill,'color')+
  pSel('StAsset','Custom icon',assetsList,d.asset)+
  pArea('StNotes','Notes',d.notes)+
  bar('<button type="button" class="mini11 on" data-act="s12SaveEdit">Save</button>','<button type="button" class="mini11" data-act="s12Remove" data-arg="'+esc(s.id)+'">Delete</button>','<button type="button" class="mini11" data-act="s12CancelEdit">Cancel</button>')+
  '</div>']
};
Object.assign(actions,{
 s12Edit:id=>openSettlementEdit12(id,live12()),
 s12Locate:id=>{const s=get(id);if(s?.pin)glide(...s.pin,Math.max(z,fit*Math.max(12,s.min*1.5)))},
 s12CancelEdit:()=>{if(!S12)return;const {id,fromMap}=S12;S12=null;if(fromMap)returnToMap12(N.id,'','places');else openView('settlement12',id)},
 s12SaveEdit:()=>{
  if(!S12)return;const s=get(S12.id);if(!s)return;
  try{
   const name=pVal('StName').trim();if(!name)throw Error('Enter a settlement name.');
   const founded=parseOptYear12(pVal('StFounded'),'Founded'),dissolved=parseOptYear12(pVal('StDissolved'),'Dissolved');
   if(Number.isInteger(founded)&&Number.isInteger(dissolved)&&founded>dissolved)throw Error('Founded year cannot be after dissolved year.');
   const next={...s,name,kind:pVal('StKind')||s.kind,owner:pVal('StOwner')||'',fill:color(pVal('StFill'))?pVal('StFill'):s.fill,size:lim(Number(pVal('StSize'))||12,6,36),min:lim(Number(pVal('StMin'))||0,0,500)};
   const pop=pVal('StPop').trim(),notes=pVal('StNotes').trim(),ast=pVal('StAsset');
   if(pop)next.population=pop;else delete next.population;
   if(notes)next.notes=notes;else delete next.notes;
   if(ast&&get(ast)?.type==='asset')next.asset=ast;else delete next.asset;
   if(Number.isInteger(founded))next.founded=founded;else delete next.founded;
   if(Number.isInteger(dissolved))next.dissolved=dissolved;else delete next.dissolved;
   commit('Updated settlement '+next.name,[next]);
   const back=S12.fromMap;S12=null;
   if(back)returnToMap12(next.owner||'','Updated '+next.name,'places');else openView('settlement12',next.id)
  }catch(e){S12.status=e.message;refresh()}
 },
 s12Remove:id=>{
  const s=get(id);if(!s)return;
  commit('Removed '+s.name,[{id:s.id,remove:true}]);
  const back=S12?.fromMap;S12=null;
  if(back)returnToMap12('','Removed '+s.name,'places');else closePanel()
 }
});
// 13.0 Multi-Project & Alternate-Timeline Shelf, Before/After Compare, Standalone HTML Export.
const shelfKey13='geor.atlas.shelf.13';
let shelfDb13=null,shelfList13=[],shelfActive13='',shelfStatus13='';
function openShelfDb13(){
 if(shelfDb13)return Promise.resolve(shelfDb13);
 if(!globalThis.indexedDB)return Promise.resolve(null);
 return new Promise(resolve=>{
  try{
   const req=indexedDB.open(shelfKey13,1);
   req.onupgradeneeded=()=>req.result.createObjectStore('shelf',{keyPath:'id'});
   req.onerror=req.onblocked=()=>resolve(null);
   req.onsuccess=()=>{shelfDb13=req.result;resolve(shelfDb13)}
  }catch{resolve(null)}
 })
}
function readShelfFallback13(){
 try{const raw=localStorage.getItem(shelfKey13);return raw?JSON.parse(raw):[]}catch{return []}
}
function writeShelfFallback13(list){
 try{localStorage.setItem(shelfKey13,JSON.stringify(list))}catch{}
}
async function loadShelf13(){
 const sdb=await openShelfDb13();
 if(!sdb){shelfList13=readShelfFallback13();return shelfList13}
 return new Promise(resolve=>{
  try{
   const tx=sdb.transaction('shelf','readonly'),req=tx.objectStore('shelf').getAll();
   req.onerror=()=>{shelfList13=readShelfFallback13();resolve(shelfList13)};
   req.onsuccess=()=>{shelfList13=(req.result||[]).sort((a,b)=>(b.updated||0)-(a.updated||0));resolve(shelfList13)}
  }catch{shelfList13=readShelfFallback13();resolve(shelfList13)}
 })
}
async function saveShelfEntry13(entry){
 const record={...entry,updated:Date.now(),cursor:entry.data.cursor,opsCount:entry.data.ops.length};
 const sdb=await openShelfDb13();
 if(sdb){
  await new Promise(resolve=>{
   try{const tx=sdb.transaction('shelf','readwrite');tx.objectStore('shelf').put(record);tx.oncomplete=tx.onabort=()=>resolve()}catch{resolve()}
  })
 }else{
  const list=readShelfFallback13().filter(e=>e.id!==record.id);list.unshift(record);writeShelfFallback13(list)
 }
 await loadShelf13();return record
}
async function deleteShelfEntry13(id){
 const sdb=await openShelfDb13();
 if(sdb){
  await new Promise(resolve=>{
   try{const tx=sdb.transaction('shelf','readwrite');tx.objectStore('shelf').delete(id);tx.oncomplete=tx.onabort=()=>resolve()}catch{resolve()}
  })
 }else writeShelfFallback13(readShelfFallback13().filter(e=>e.id!==id));
 if(shelfActive13===id)shelfActive13='';
 await loadShelf13()
}
async function saveCurrentToShelf13(customName=''){
 const id=shelfActive13||'proj-'+uid().slice(2);
 shelfActive13=id;
 const name=(customName||project.name||'My Ge’or').trim();
 project.name=name;persist();
 await saveShelfEntry13({id,name,data:structuredClone(project)});
 shelfStatus13='Saved "'+name+'" to shelf.'
}
async function switchProject13(id){
 const entry=shelfList13.find(e=>e.id===id);if(!entry)throw Error('Project not found.');
 if(project.ops.length)await saveCurrentToShelf13();
 shelfActive13=entry.id;
 replace(check(structuredClone(entry.data)));
 shelfStatus13='Opened "'+entry.name+'".'
}
async function branchProject13(branchName=''){
 const name=(branchName||project.name+' · Alt '+dateName(year)).trim();
 const prev=structuredClone(project),prevId=shelfActive13||'proj-'+uid().slice(2);
 const cloned=structuredClone(project);cloned.name=name;
 const newId='proj-'+uid().slice(2);
 shelfActive13=newId;
 replace(check(cloned));
 if(prev.ops.length)await saveShelfEntry13({id:prevId,name:prev.name||'My Ge’or',data:prev});
 await saveShelfEntry13({id:newId,name,data:structuredClone(project)});
 shelfStatus13='Branched timeline "'+name+'".'
}
function hashEdition13(str){
 let h1=0xdeadbeef^str.length,h2=0x41c6ce57^str.length;
 for(let i=0;i<str.length;i++){
  const ch=str.charCodeAt(i);
  h1=Math.imul(h1^ch,2654435761);h2=Math.imul(h2^ch,1597334677)
 }
 h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
 h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
 return (h2>>>0).toString(16).padStart(8,'0')+(h1>>>0).toString(16).padStart(8,'0')
}
function buildStandaloneHtml13(){
 const clone=document.documentElement.cloneNode(true);
 const clearSel=['#edit12','#rail11','#choices','#panelBody'];
 for(const s of clearSel){const el=clone.querySelector(s);if(el)el.innerHTML=''}
 const style125=clone.querySelector('#style125');if(style125)style125.remove();
 const body=clone.querySelector('body');if(body)body.className='';
 const pnl=clone.querySelector('#panel');if(pnl)pnl.hidden=true;
 const load=clone.querySelector('#loading');if(load)load.hidden=false;
 const scripts=[...clone.querySelectorAll('script')];
 const target=scripts.find(sc=>sc.textContent.includes(';globalThis.studioSeed='));
 if(!target)throw Error('Open a packed Geor-Atlas HTML file to export a standalone copy directly.');
 const payload=structuredClone(project);
 const raw=JSON.stringify(payload);
 payload.edition='.'+hashEdition13(raw);
 const safeJson=JSON.stringify(payload).replace(/<\//g,'<\\/');
 const text=target.textContent,marker=';globalThis.studioSeed=';
 const idx=text.indexOf(marker),end=text.indexOf(';\n',idx);
 if(idx<0||end<0)throw Error('Could not locate project seed slot in this HTML.');
 target.textContent=text.slice(0,idx)+marker+safeJson+text.slice(end);
 const titleEl=clone.querySelector('title');
 if(titleEl&&project.name&&project.name!=='My Ge’or')titleEl.textContent='Ge’or · '+project.name;
 return '<!doctype html>\n'+clone.outerHTML
}
views.projects13=()=>{
 const nCount=[...items.values()].filter(a=>a.type==='nation').length;
 const dCount=[...items.values()].filter(a=>a.type==='division').length;
 const sCount=[...items.values()].filter(a=>a.type==='settlement').length;
 const hCount=[...items.values()].filter(a=>a.type==='history').length;
 return ['Projects & timelines','<div class="studio11 pol12">'+
  note('Manage worlds, alternate timelines, restoration points, before/after comparisons, and standalone offline HTML builds.')+
  (shelfStatus13?'<p class="status12" role="status">'+esc(shelfStatus13)+'</p>':'')+
  '<div class="card13"><strong>Active world · '+esc(project.name)+'</strong>'+
   '<small>'+project.cursor+' / '+project.ops.length+' edits · '+nCount+' nations · '+dCount+' subdivisions · '+sCount+' settlements · '+hCount+' events</small>'+
   pInp('P13Name','World name',project.name,'text','maxlength="120"')+
   bar('<button type="button" class="mini11 on" data-act="p13SaveShelf">Save to shelf</button>',
       '<button type="button" class="mini11" data-act="p13Branch">Branch timeline</button>',
       '<button type="button" class="mini11" data-act="p13NewWorld">New blank world</button>')+
  '</div>'+
  cap('Standalone & portable export')+
  bar('<button type="button" class="mini11 on" data-act="p13ExportHtml">Export standalone atlas (.html)</button>')+
  bar('<button type="button" class="mini11" data-act="sExport">Save .geor</button>',
      '<button type="button" class="mini11" data-act="sPatch">Patch JSON</button>',
      '<button type="button" class="mini11" data-act="sPng">View PNG</button>',
      '<button type="button" class="mini11" data-act="sWorld">World PNG</button>')+
  files('Open13','Open .geor or patch','.geor,.json')+
  cap('Restoration points & before/after comparison')+
  '<div class="addRow12">'+pInp('P13Mark','Checkpoint name','','text','placeholder="e.g. Before Orion split" maxlength="100"')+'<button type="button" class="mini11 on" data-act="p13AddMark">+ Save</button></div>'+
  bar('<button type="button" class="mini11" data-act="p13Compare" data-arg="0">Compare vs Original</button>',
      opts.compareAt!==null?'<button type="button" class="mini11 on" data-act="n12CompareOff">Exit compare</button>':'')+
  (project.marks.length?project.marks.map((m,idx)=>'<div class="card13"><strong>'+esc(m.name)+'</strong><small>Step '+m.at+'</small>'+
   bar('<button type="button" class="mini11" data-act="p13Restore" data-arg="'+m.at+'">Restore</button>',
       '<button type="button" class="mini11 on" data-act="p13Compare" data-arg="'+m.at+'">Compare before/after</button>',
       '<button type="button" class="mini11" data-act="p13DelMark" data-arg="'+idx+'">Delete</button>')+'</div>').join(''):note('Save a restoration point before major border or timeline experiments.'))+
  cap('Saved worlds & alternate timelines · '+shelfList13.length)+
  (shelfList13.length?shelfList13.map(e=>'<div class="card13"><strong>'+esc(e.name)+(e.id===shelfActive13?' · Active':'')+'</strong>'+
   '<small>'+e.cursor+' / '+e.opsCount+' edits</small>'+
   bar('<button type="button" class="mini11 on" data-act="p13Open" data-arg="'+esc(e.id)+'">Open</button>',
       '<button type="button" class="mini11" data-act="p13Delete" data-arg="'+esc(e.id)+'">Delete</button>')+'</div>').join(''):note('Click Save to shelf or Branch timeline to store multiple offline worlds.'))+
  bar('<button type="button" class="mini11" data-act="n12Enter">Back to Edit map</button>')+
  '</div>']
};
Object.assign(actions,{
 p13SaveShelf:()=>{saveCurrentToShelf13(pVal('P13Name')).then(()=>refresh()).catch(e=>{shelfStatus13=e.message;refresh()})},
 p13Branch:()=>{
  const baseName=pVal('P13Name')||project.name;
  branchProject13(baseName+' · Branch').then(()=>refresh()).catch(e=>{shelfStatus13=e.message;refresh()})
 },
 p13NewWorld:()=>{
  (project.ops.length?saveCurrentToShelf13():Promise.resolve()).then(()=>{
   shelfActive13='proj-'+uid().slice(2);
   replace(initial('New Ge’or'));
   shelfStatus13='Started a new blank world (previous world kept on shelf).';refresh()
  }).catch(e=>{shelfStatus13=e.message;refresh()})
 },
 p13Open:id=>{switchProject13(id).then(()=>refresh()).catch(e=>{shelfStatus13=e.message;refresh()})},
 p13Delete:id=>{deleteShelfEntry13(id).then(()=>{shelfStatus13='Removed project from shelf.';refresh()}).catch(e=>{shelfStatus13=e.message;refresh()})},
 p13AddMark:()=>{
  const name=(pVal('P13Mark')||'Checkpoint '+(project.marks.length+1)).trim();
  project.marks.push({name,at:project.cursor});persist();
  shelfStatus13='Saved restoration point "'+name+'" at step '+project.cursor+'.';refresh()
 },
 p13DelMark:idx=>{
  const i=Number(idx);if(i>=0&&i<project.marks.length){project.marks.splice(i,1);persist();refresh()}
 },
 p13Restore:at=>{seek(Number(at));shelfStatus13='Restored step '+at+'.';refresh()},
 p13Compare:at=>{
  opts.compareAt=lim(Number(at)||0,0,project.ops.length);opts.compareSplit=.5;
  invalidate();returnToMap12(N.id,'Drag the gold center divider to compare before and after.')
 },
 p13ExportHtml:()=>{
  try{
   const html=buildStandaloneHtml13();
   const slug=(project.name||'Geor').replace(/[^a-z0-9_-]+/gi,'-').replace(/^-|-$/g,'')||'Geor';
   download('Geor-Atlas-'+slug+'.html',new Blob([html],{type:'text/html;charset=utf-8'}));
   shelfStatus13='Exported standalone offline atlas HTML.'
  }catch(e){shelfStatus13=e.message}
  refresh()
 }
});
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
 if(e.target.id==='year12'&&live12()){stepYear12(e.target.value);return}
 if(e.target.id==='sOpen13'&&e.target.files?.[0]){
  e.target.files[0].text().then(txt=>{
   const p=check(JSON.parse(txt));
   replace(p);shelfStatus13='Opened "'+p.name+'" from file.';refresh()
  }).catch(err=>{shelfStatus13=err.message;refresh()});
  return
 }
 if(e.target.id==='n12AssetInput'&&e.target.files?.[0]){
  const file=e.target.files[0];
  if(file.size>8388608){fail12(Error('Choose an image under 8 MB.'));return}
  const url=URL.createObjectURL(file),img=new Image();
  img.onload=()=>{
   try{
    const c=document.createElement('canvas'),s=Math.min(1,1024/Math.max(img.width,img.height));
    c.width=Math.max(1,img.width*s);c.height=Math.max(1,img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
    const a={type:'asset',id:uid(),name:file.name.slice(0,150),src:c.toDataURL('image/png')};
    N.placeAsset=a.id;done12('Imported icon '+a.name,[a],N.id)
   }catch(err){fail12(err)}finally{URL.revokeObjectURL(url)}
  };
  img.onerror=()=>{URL.revokeObjectURL(url);fail12(Error('Could not read image.'))};
  img.src=url;return
 }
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
 Tab:t=>{N.tab=t;reset12(N.id)},
 YearStep:d=>stepYear12(year+Number(d)),
 Cancel:()=>reset12(),Undo:()=>undo12(-1),Redo:()=>undo12(1),
 Project:()=>download('Geor.geor',project),
 Shelf:()=>{shelfStatus13='';openView('projects13');loadShelf13().then(()=>{if(page==='projects13')refresh()})},
 History:()=>openView('history12'),
 CompareOff:()=>{opts.compareAt=null;invalidate();if(live12())show12();else refresh()},
 Tools:()=>{current=N.id;tab='Nations';toolName='Select';openView('studio')},
 Record:id=>openPolitical12(id||N.id,live12()),
 Details:id=>openPolitical12(id||N.id,live12()),
 Hierarchy:()=>{opts.hierarchy=!opts.hierarchy;invalidate();if(live12())show12();else refresh()},
 DivToggle:()=>{const seq=['auto','show','hide'];opts.subdivisions=seq[(seq.indexOf(opts.subdivisions)+1)%seq.length];invalidate();if(live12())show12();else refresh()},
 Subdivide:()=>formSubdivide12(''),
 DivTier:t=>{N.divTier=t;if(N.who)N.who.tier=t;show12()},
 DivPromote:id=>promoteDivision12(id||N.divId,false),
 DivEdit:id=>openDivision12(id||N.divId,live12()),
 DivCard:id=>{const d=get(id);if(d){const m=divisionMesh(d.id,year,d.plane);if(m.length)glide(...insidePoint(m),Math.max(z,fit*24));openDivision12(d.id,false)}},
 DivSub:id=>formSubdivide12(id||N.divId),
 DivRemove:id=>{const d=get(id||N.divId);if(!d)return;done12('Removed '+d.name,[{id:d.id,remove:true}],d.owner)},
 HistMenu:()=>{unlocked12(N.id);N.anchor=N.seed=seed12();change12('histmenu')},
 HistIndep:()=>form12(true,'Independence'),
 HistAnnex:()=>{unlocked12(N.id);N.source=N.id;N.kind='whole';N.histKind='Annexation';change12('give')},
 HistDissolve:()=>dissolveNation12(N.id,''),
 HistDissolveTo:()=>{unlocked12(N.id);N.source=N.id;change12('dissolveTo')},
 HistLogOpen:()=>{unlocked12(N.id);change12('histlog')},
 HistLogSave:()=>{
  const a=unlocked12(N.id),title=$('h12Title')?.value.trim();if(!title)throw Error('Enter a headline for this event.');
  const kind=$('h12Kind')?.value||'Government',notes=$('h12Notes')?.value.trim()||'';
  done12('Logged '+kind+' ('+dateName(year)+')',[{id:uid(),type:'history',name:title,kind,year,subject:a.id,notes,...time()}],a.id)
 },
 TerrainTool:t=>{N.terrainTool=t;N.pts=[];N.notice='';show12()},
 TerrainBiome:b=>{N.terrainBiome=b;show12()},
 PlaceTool:t=>{N.placeTool=t;N.pts=[];N.notice='';show12()},
 SettleKind:k=>{N.settleKind=k;show12()},
 PathKind:k=>{N.pathKind=k;show12()},
 ImportAsset:()=>$('n12AssetInput')?.click(),
 PlaceSave:()=>{
  readName12();const pop=$('s12Pop')?.value.trim()||'',notes=$('s12Notes')?.value.trim()||'',ast=$('s12Asset')?.value||N.placeAsset||'';
  const def=settleDefaults12[N.who.kind]||settleDefaults12.City;
  const row={id:uid(),type:'settlement',name:N.who.name,kind:N.who.kind,pin:N.who.pin,owner:N.who.owner||'',fill:def.fill,size:def.size,min:def.min,max:1e6,layer:layerFor('settlement'),...time(),...(pop?{population:pop}:{}),...(notes?{notes}:{}),...(ast&&get(ast)?.type==='asset'?{asset:ast}:{})};
  done12('Placed '+row.kind+' '+row.name,[row],N.id)
 },
 PlaceCard:id=>{const s=get(id);if(s){glide(...s.pin,Math.max(z,fit*Math.max(12,s.min*1.5)));openView('settlement12',s.id)}},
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
 Give:kind=>{unlocked12(N.id);N.source=N.id;N.kind=kind;N.histKind='';change12('give')},
 Wild:()=>{N.wild=!N.wild;show12()},Finish:finish12,Apply:apply12,
 Back:()=>{N.pts.pop();requestPaint(false)},Flip:()=>{N.choice=1-N.choice;show12()}
};
for(const [key,fn]of Object.entries(commands12))actions['n12'+key]=arg=>{try{fn(arg)}catch(e){fail12(e)}};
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
  if(a.type!=='path'||!['River','Ridge','Mountain'].includes(a.style||a.name))continue;
  const line=sampleSpline12(a.points,20);
  const node=closest(p,[[line]],true,dist);if(node){best=line;dist=node.d}
 }
 if(!best)throw Error('Choose a drawn River or Mountain Ridge. Draw one under Terrain or More tools → Artwork.');
 propose12(cleave12(sourceMesh12(),best,N.seed))
}
function click12(p){
 if(N.tab==='terrain'){
  if(N.terrainTool==='erase'){eraseTerrainAt12(p);return}
  if(['mountain','river'].includes(N.terrainTool)){N.pts.push(p);show12();return}
  return
 }
 if(N.tab==='places'){
  if(N.placeTool==='settlement'){
   N.who={type:'settlement',name:'',kind:N.settleKind,pin:p,owner:at12(p)||''};
   N.anchor=p;N.mode='placePrompt';N.notice='';show12();return
  }
  if(N.placeTool==='path'){
   N.pts.push(snapSettlement(p));show12();return
  }
  if(N.placeTool==='move'){
   const hit=pickSettlement(p,year,opts.plane,16);
   if(hit){openSettlementEdit12(hit.id,true);return}
   throw Error('Click a placed settlement to edit, or drag it to move.')
  }
  return
 }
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
 if(N.mode==='dissolveTo'){
  if(!id||id===N.source)throw Error('Choose a different successor nation.');
  dissolveNation12(N.source,id);return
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
 // Dragging the 13.0 Before/After comparison curtain divider.
 if(opts.compareAt!==null){
  const sx=W*lim(opts.compareSplit,.05,.95);
  if(start&&Math.abs(u-sx)<18){e.preventDefault();e.stopImmediatePropagation();ink.setPointerCapture(e.pointerId);N.drag={pointer:e.pointerId,curtain:true};return}
  if(N.drag?.curtain&&N.drag.pointer===e.pointerId){
   e.preventDefault();e.stopImmediatePropagation();
   opts.compareSplit=lim(u/W,.05,.95);
   if(end)N.drag=null;
   requestPaint();return
  }
 }
 e.preventDefault();e.stopImmediatePropagation();
 if(N.busy||N.mode==='review'||N.drag&&N.drag.pointer!==e.pointerId)return;
 if(!N.drag&&(p[1]<0||p[1]>PH)){N.hot='';N.mouse=null;requestPaint(false);return}
 p[1]=lim(p[1],0,PH);N.mouse=p;
 const d=N.drag;
 if(start){
  if(['rename','create','subdivide','title','menu','histmenu','histlog','placePrompt'].includes(N.mode)){reset12();return}
  halt();ink.setPointerCapture(e.pointerId);
  if(N.tab==='terrain'&&['raise','lower','forest','biome'].includes(N.terrainTool)){
   N.pts=[p];N.drag={pointer:e.pointerId,start:p,x,y,u,v,terrainBrush:true};requestPaint(false);return
  }
  if(N.tab==='places'&&N.placeTool==='move'){
   const st=hitSettlements12.find(h=>Math.hypot(h.u-u,h.v-v)<=h.r+4);
   N.drag={pointer:e.pointerId,start:p,x,y,u,v,settle:st?get(st.id):null};requestPaint(false);return
  }
  const id=at12(p);
  const a=N.tab==='political'&&N.mode==='select'&&hitTitles12.find(a=>onChart(a.box,u,v));
  const cap=N.tab==='political'&&N.mode==='select'&&[...items.values()].find(n=>n.type==='nation'&&n.capitalPin&&enabled(n,year,opts.plane)&&dist12(p,n.capitalPin)*z<12);
  const edge=N.tab==='political'&&!cap&&['select','push'].includes(N.mode)&&edge12(N.mode==='push'?N.id:id,p);
  N.drag={pointer:e.pointerId,start:p,x,y,u,v,edge,cap,a:edge?null:a};
  if(N.tab==='political'&&['paint','outline','split'].includes(N.mode)){
   if(N.mode==='paint')N.pts=[];
   N.drag.index=N.pts.length;N.pts.push(p)
  }
 }else if(!d){
  if(opts.compareAt!==null&&Math.abs(u-W*opts.compareSplit)<16){ink.style.cursor='ew-resize';requestPaint(false);return}
  if(N.tab==='terrain'||N.tab==='places'){
   ink.style.cursor=N.tab==='places'&&N.placeTool==='move'?'pointer':'crosshair';requestPaint(false);return
  }
  const id=at12(p);
  N.hot=['select','give','take','pick','liege','dissolveTo'].includes(N.mode)?id:'';
  N.edge=['select','push'].includes(N.mode)&&edge12(N.mode==='push'?N.id:id,p);
  ink.style.cursor=N.edge?'move':N.mode==='select'?(id?'pointer':'grab'):'crosshair';
  const el=$('hint12');if(el&&!N.notice){
   if(N.mode==='liege'&&N.hot)el.textContent=label12(id)+(canBeLiege12(N.id,id)?' · Click to set as '+(N.liegeKind||'Vassal')+' overlord':' · Cannot set as overlord');
   else el.textContent=N.edge?label12(N.edge.id)+' ↔ '+label12(N.edge.peer)+' · Drag to reshape':N.hot?label12(id)+' · '+menu12[N.mode]:menu12[N.mode]||'Choose land'
  }
 }else{
  d.moved||=Math.hypot(u-d.u,v-d.v)>4;
  if(d.terrainBrush){
   if(dist12(p,N.pts.at(-1))*z>Math.max(3,N.radius*.26))N.pts.push(p)
  }else if(d.index!==undefined){
   if(dist12(p,N.pts.at(-1))*z>(N.mode==='paint'?Math.max(3,N.radius*.24):5))N.pts.push(p)
  }else if(d.moved&&!d.edge&&!d.a&&!d.cap&&!d.settle){
   x=d.x+u-d.u;y=d.y+v-d.v;constrain();requestPaint()
  }
  if(end){
   N.drag=null;
   if(d.terrainBrush){
    applyTerrainStroke12(N.pts.slice())
   }else if(d.settle){
    if(d.moved)done12('Moved '+d.settle.name,[{...d.settle,pin:p,owner:at12(p)||''}],N.id);
    else openSettlementEdit12(d.settle.id,true)
   }else if(N.mode==='paint'){
    const state=N;N.busy=true;
    brush(unroll(N.pts),N.radius/z,N.wild?.17:0).then(poly=>{
     if(state!==N)return;N.busy=false;N.pts=[];
     propose12([pc.intersection(sourceMesh12(),clipWorld(poly))])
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
 if(!live12()||N.tab!=='political')return;e.preventDefault();e.stopImmediatePropagation();
 const p=coordinates(...point(e));if(N.mode==='select'&&at12(p)){N.id=at12(p);N.seed=p;try{form12(false)}catch(err){fail12(err)}}
},true);
ink.addEventListener('pointerleave',()=>{if(live12()&&!N.drag){N.hot='';N.mouse=N.edge=null;requestPaint(false)}});
document.addEventListener('keydown',e=>{
 if(!live12()||finder.open||guide.open||e.isComposing)return;
 if(e.key==='Escape')N.mode==='select'&&!N.id&&!N.pts.length?closePanel():reset12();
 else if(e.key==='Enter'&&e.target.id==='year12'){stepYear12(e.target.value);e.target.blur()}
 else if(e.key==='Enter'&&e.target.id==='newName12'){
  if(N.mode==='placePrompt')actions.n12PlaceSave();
  else actions[N.mode==='rename'?'n12Save':'n12Start']('paint')
 }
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
 if(N.tab==='political'){
  if(N.id&&N.mode!=='review'){
   outline(geom12(N.id),'#ffdf93',1.8,.07);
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
   const poly=N.proposal[N.choice];outline(poly,N.who.fill,2,.9);
   const a=autoTitle12(c,N.who,poly);if(a)art(c,{...a,pin:screen(a.pin),size:lim(a.size*z,10,54)},1)
  }
 }
 if(N.pts.length){
  c.beginPath();for(const p of N.pts)c.lineTo(...screen(p));
  if(N.mouse){const mp=N.tab==='places'&&N.placeTool==='path'?snapSettlement(N.mouse):N.mouse;c.lineTo(...screen(mp))}
  const isBrush=N.mode==='paint'||N.tab==='terrain'&&['raise','lower','forest','biome'].includes(N.terrainTool);
  c.strokeStyle=N.mode==='paint'?N.who.fill:N.tab==='terrain'?(N.terrainTool==='lower'?'#4b7b8c':N.terrainTool==='forest'?'#577556':N.terrainTool==='river'?'#417f9c':'#e5c48b'):'#ffecb2';
  c.lineWidth=isBrush?N.radius*2:2.4;c.lineCap='round';
  c.globalAlpha=.82;c.stroke();c.globalAlpha=1
 }
 if(N.mouse){
  if(N.drag?.edge){
   const ring=sweep12(N.drag,N.mouse);c.beginPath();for(const p of ring)c.lineTo(...screen(p));c.strokeStyle='#fff5da';c.lineWidth=2;c.stroke()
  }
  const showRing=N.edge||N.drag?.edge||['paint','push','capital'].includes(N.mode)||N.tab==='terrain'&&['raise','lower','forest','biome'].includes(N.terrainTool);
  if(showRing){
   c.beginPath();c.arc(...screen(N.mouse),N.mode==='capital'?7:N.radius,0,2*Math.PI);c.strokeStyle='#17222b';c.lineWidth=3;c.stroke();c.strokeStyle='#ffecbc';c.lineWidth=1.5;c.stroke()
  }
  if(N.tab==='places'&&N.placeTool==='path'){
   const sn=snapSettlement(N.mouse);
   if(sn[0]!==N.mouse[0]||sn[1]!==N.mouse[1]){c.beginPath();c.arc(...screen(sn),10,0,2*Math.PI);c.strokeStyle='#ffe29c';c.lineWidth=2;c.stroke()}
  }
  if(N.drag?.a||N.drag?.cap||N.drag?.settle){
   c.fillStyle='#132326';c.font='22px Aladin';c.textAlign='center';
   c.fillText(N.drag.cap?'★':N.drag.settle?N.drag.settle.name:label12(N.drag.a.id),...screen(N.mouse))
  }
 }
 c.restore()
}
document.addEventListener('input',e=>{
 if(!live12())return;
 if(e.target.id==='radius12'){N.radius=+e.target.value;requestPaint(false)}
 else if(e.target.id==='rough12'){N.terrainRough=+e.target.value}
 else if(e.target.id==='density12'){N.terrainDensity=+e.target.value/100}
 else if(e.target.id==='pathW12'){N.pathWidth=+e.target.value}
});
