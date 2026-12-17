const tools={
 Nations:['Select','Pan','Capital'],
 Borders:['Polygon','Freehand','Paint','Erase','Annex','Split','Enclave',...nodes],
 Terrain:['Raise','Lower','Biome','Elevation'],
 Artwork:['Label','Move','River','Road','Ridge','Stamp','Scatter'],
 Layers:[],Project:[]
};
const guide11={
 Select:'Click territory to inspect it. Alt-drag to pan.',Pan:'Drag the map or scroll to zoom.',
 Capital:'Click to place the capital and map focus.',Polygon:'Click corners. Enter closes the polygon.',Freehand:'Drag an outline and release to close it.',
 Paint:'Drag to grant land to the selected nation.',Erase:'Drag to release territory to neutral land.',
 Annex:'Select a source, then brush across its border.',Split:'Choose the source and recipient. Outline the part to split off.',
 Enclave:'Draw inside the source. Finish to transfer the enclave.',Vertex:'Drag a handle. Shared borders move together.',
 Insert:'Drag from an edge to create a corner.',Delete:'Click a handle to remove a corner.',Smooth:'Click a corner to subdivide its curve.',Roughen:'Click a corner to offset the shared line.',
 Label:'Click to set a label. Drag it with Move.',Move:'Drag a label or symbol. Select it here to restyle.',
 River:'Click control points. Press Enter to finish.',Road:'Click control points. Press Enter to finish.',
 Stamp:'Click to place the selected symbol.',Scatter:'Drag to scatter a band of symbols.'
};
const biomes={Grass:'#8f9f68',Woodland:'#486a55',Desert:'#d1b071',Tundra:'#b4beb3',Marsh:'#76937b',Snow:'#e9ebe1',Volcanic:'#78615a'};
const mini=(act,text,arg='',active=false)=>'<button type="button" data-act="s'+act+'" data-arg="'+esc(arg)+'" class="mini11'+(active?' on':'')+'">'+esc(text)+'</button>';
const input=(id,label,v,type='text',extra='')=>'<label class="field">'+esc(label)+'<input id="s'+id+'" type="'+type+'" value="'+esc(v)+'" '+extra+'></label>';
const toggle=(id,label,v)=>'<label class="tick11"><input type="checkbox" id="s'+id+'" '+(v?'checked':'')+'>'+esc(label)+'</label>';
const slider=(id,label,v,min,max,step=1)=>input(id,label,v,'range','min="'+min+'" max="'+max+'" step="'+step+'"');
const val=id=>$('s'+id)?.value.trim()||'',num=id=>Number(val(id));
const textArea=(id,label,v)=>'<label class="field">'+esc(label)+'<textarea rows="3" id="s'+id+'">'+esc(v)+'</textarea></label>';
const selection=(id,label,list,v)=>combo('s'+id,label,list.map(k=>Array.isArray(k)?k:[k,k]),v);
const group=(...rows)=>'<div class="pair11">'+rows.join('')+'</div>';
const territoryList=()=>[['','Choose a nation…'],...nations().map(a=>[a.id,a.name+' · '+a.id])];
const emblem=(n,k)=>get(n?.[k])?.type==='asset'?'<img class="emblem11" alt="'+k+'" src="'+get(n[k]).src+'">':'';
const files=(id,title,accept)=>'<label class="upload11">'+esc(title)+'<input type="file" id="s'+id+'" accept="'+accept+'"></label>';
const raster='image/png,image/jpeg,image/webp,image/svg+xml';
let creating=false,temp={},style={},space=false;
function manager(n){
 const a=creating?temp:n;
 return bar(mini('New','+ New nation'),n?mini('Clone','Clone'):'',n?mini('Locate','Locate'):'')+
 (!a?note('Pick a territory on the map, choose one above, or create a new nation.'):
 cap(creating?'New nation':a.id)+input('Name','Display name',a.name,'text','maxlength="150"')+
 '<div class="swatches11">'+fillColors.map(f=>'<button data-act="sSwatch" data-arg="'+f+'" style="background:'+f+'" title="'+f+'"></button>').join('')+'</div>'+
 input('Fill','Political color',a.fill,'color')+input('Capital','Capital',a.capital)+input('Government','Government',a.government)+
 selection('Parent','Parent or holding',[['','Independent'],...territoryList().slice(1).filter(([id])=>id!==a.id)],a.parent)+
 toggle('Imperial','Erisian Empire',a.imperial)+toggle('Locked','Protect nation and borders',a.locked)+
 input('Link','Article or reference URL',a.link)+textArea('Notes','Notes',a.notes)+
 bar(mini('Save',creating?'Create nation':'Save nation','',true),creating?mini('CancelNew','Cancel'):mini('Record','Inspect',a.id))+
 (!creating?emblem(a,'flag')+emblem(a,'arms')+files('flag','Flag',raster)+files('arms','Coat of arms',raster):''))
}
function saveNation(){
 const a=creating?temp:nation(current);
 if(!a||!val('Name'))throw Error('Enter a nation name.');
 const n={...a,...time(),id:a.id||uid(),type:'nation',name:val('Name'),fill:val('Fill'),parent:val('Parent'),imperial:$('sImperial').checked,locked:$('sLocked').checked,link:val('Link'),capital:val('Capital'),government:val('Government'),notes:val('Notes')};
 if(a.locked&&n.locked)throw Error('Unlock this nation first.');
 if(!creating)n.plane=a.plane;
 if(!enabled(n,year,opts.plane))throw Error('Preview a year inside the nation’s date range.');
 const fresh=creating;
 commit(fresh?'Create '+n.name:'Edit '+n.name,[n]);
 creating=false;current=n.id;
 if(fresh){tab='Borders';toolName='Polygon'}render()
}
function borders(){
 return selection('source','Transfer only from',[['','Any unlocked land'],...territoryList().slice(1).filter(([id])=>id!==current)],opts.source)+
 bar(mini('Merge','Merge source into target'),mini('New','+ Recipient'))+
 slider('radius','Brush radius · px',opts.radius,2,150)+slider('rough','Roughness',opts.rough,0,80)+
 toggle('landOnly','Stay on mapped land',opts.landOnly)+toggle('snap','Snap to nearby vertices',opts.snap)+toggle('pin','Pin three-way junctions',opts.pin)+
 note('For a split or enclave, select the recipient above, choose a source and draw inside it. Erase releases land without lowering it.')
}
function layerUI(){
 return selection('custom','Draw into',[['','Default by tool'],...layers().map(l=>[l.id,l.name])],opts.custom)+
 bar(mini('Layer','+ New layer'),mini('Original',opts.showOriginal?'Clean political map':'Show source plates'))+
 layers().reverse().map(l=>'<section class="layer11">'+bar(mini('Visible',l.visible?'Shown':'Hidden',l.id,l.visible),mini('Lock',l.locked?'Locked':'Lock',l.id,l.locked),mini('Up','↑',l.id),mini('Down','↓',l.id))+
 slider('opacity-'+l.id,l.name+' · '+Math.round(l.opacity*100)+'%',Math.round(l.opacity*100),0,100)+'</section>').join('')+
 cap('Editable objects')+[...items.values()].reverse().filter(a=>a.layer).map(a=>btn('sObject',a.name||a.type,a.id,(get(a.layer)||layers0.find(l=>l.id===a.layer)).name)).join('')
}
function terrainUI(){
 return selection('biome','Biome',Object.keys(biomes),opts.biome)+slider('radius','Brush radius · px',opts.radius,2,150)+
 slider('hard','Hardness',opts.hard,5,100)+slider('strength','Strength',opts.strength,5,100)+
 slider('rough','Coastal roughness',opts.rough,0,80)+slider('height','Elevation · m',opts.height??500,-1000,8000,50)+
 note('Raise creates paintable land. Lower removes ownership. Elevation adds shaded relief to the map.')
}
function artwork(n){
 const a=items.get(chosen)||style;
 return (['Stamp','Scatter'].includes(toolName)?selection('stamp','Symbol',Object.keys(symbols),opts.stamp)+
 selection('asset','Custom stamp',[['','Built-in'],...[...items.values()].filter(v=>v.type==='asset').map(v=>[v.id,v.name])],opts.asset)+files('assetFile','Import symbol',raster)+slider('radius','Scatter radius',opts.radius,2,150):'')+
 (['Label','Move'].includes(toolName)?textArea('Text','Aladin lettering',a.name??n?.name??'')+bar(mini('Fit','Fit label to nation')):'')+
 input('Ink','Ink',a.fill||(['River','Road','Ridge'].includes(toolName)?toolName==='River'?'#417f9c':toolName==='Ridge'?'#625340':'#795139':'#392d24'),'color')+
 input('Size','Size at this zoom · px',a.size?+(a.size*z).toFixed(4):['River','Road','Ridge'].includes(toolName)?3:26,'number','min="0.0001" step="any"')+
 slider('Rotation','Rotation',a.rotation||0,-180,180)+slider('Curve','Curve',a.curve||0,-180,180)+slider('Spacing','Letter spacing',a.spacing||0,-20,100)+slider('Alpha','Opacity',100*(a.alpha??1),0,100)+
 group(input('Min','Min zoom',a.min??0,'number'),input('Max','Max zoom',a.max??limit,'number'))
}
function artValues(){
 return {name:val('Text'),fill:val('Ink'),size:num('Size')/z,rotation:num('Rotation'),curve:num('Curve'),spacing:num('Spacing'),alpha:num('Alpha')/100,min:num('Min'),max:num('Max')}
}
function projectUI(){
 return input('Project','Project name',project.name)+bar(mini('Export','Save .geor','',true),mini('Patch','Patch JSON'),mini('Png','View PNG'),mini('World','World PNG'))+
 files('Open','Open project or patch','.geor,.json')+bar(mini('Reset','New project'),mini('Checkpoint','Save checkpoint'))+
 note('Autosave belongs to this browser. Download a project before moving the HTML. Opening a project replaces this session.')+
 btn('n12Shelf','Projects, timelines & standalone HTML')+
 btn('backup','Full backup & restore')+cap('Checkpoints')+project.marks.map(m=>btn('sSeek',m.name,m.at)).join('')+
 cap('History · '+project.cursor+' / '+project.ops.length)+project.ops.map((op,i)=>btn('sSeek',op.title,i+1,project.cursor===i+1?'Current':String(i+1))).reverse().join('')+btn('sSeek','Original atlas',0)
}
function rail(){
 const toolsHere=['Select','Pan',...tools[tab].filter(t=>!['Select','Pan'].includes(t))];
 $('rail11').innerHTML='<div class="palette11">'+toolsHere.map(t=>mini('Tool',t,t,toolName===t)).join('')+'</div>'+
 '<div class="action11">'+mini('Undo','↶ Undo')+mini('Redo','↷ Redo')+mini('Finish','Finish','',true)+mini('Cancel','Cancel')+mini('Fold',fold?'Inspector':'Hide panel')+mini('Exit','Done')+'</div>'+
 '<div class="hint11"><span id="sHint">'+esc(hint||guide11[toolName]||'Drag to paint. Alt-drag to pan.')+'</span><small id="sSaved">'+esc(saveText)+'</small></div>';
 ink.style.cursor=toolName==='Pan'?'grab':'crosshair'
}
function render(){if(page==='studio')refresh();requestPaint()}
function exit(){
 panId=null;creating=false;
 document.body.classList.remove('editing11','fold11');fold=false;sketch=[];pointer=cursor=null;space=false;
 ink.style.cursor='';if($('rail11'))$('rail11').innerHTML=''
}
views.studio=()=>{
 document.body.classList.add('editing11');if(mode!=='political')setMode('political');
 if(strata!==opts.plane)setStrata(opts.plane,false);
 const n=nation(current),a=items.get(chosen);
 const head='<div class="tabs11">'+Object.keys(tools).map(t=>mini('Tab',t,t,tab===t)).join('')+'</div>';
 const body=tab==='Nations'?manager(n):tab==='Borders'?borders():tab==='Terrain'?terrainUI():tab==='Artwork'?artwork(n):tab==='Layers'?layerUI():projectUI();
 return ['Map Studio','<div class="studio11">'+head+
 (['Nations','Borders','Artwork'].includes(tab)?selection('Target','Active nation',territoryList(),current):'')+
 (tab==='Project'?'':'<details class="period11"><summary>'+esc(names[opts.plane])+' · '+dateName(year)+' · '+opts.start+' → '+opts.end+'</summary>'+
 selection('plane','Depth',['surface','sky','below'],opts.plane)+input('Year','Preview year',year,'number')+
 group(input('start','From',opts.start,'number'),input('end','Through',opts.end,'number'))+'</details>')+
 (a?cap(a.name)+bar(['stamp','label','path'].includes(a.type)?mini('Update','Apply style'):'',mini('Remove','Remove object'),mini('Deselect','Deselect')):'')+body+'</div>',rail]
};
function metaList12(rows){
 const clean=rows.filter(([,v])=>v!==undefined&&v!==null&&String(v).trim()!=='');
 if(!clean.length)return '';
 return '<dl class="meta12">'+clean.map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>'
}
views.studioRecord=id=>{
 const a=nation(id);if(!a)return ['Map Studio',note('Nation unavailable')];
 const poly=mesh(id,year,a.plane);
 const stats=enabled(a,year,a.plane)&&poly.length?note(areaText(poly)+' · printed scale · '+poly.length+' land parcels'):'';
 const nearby=liveNeighbors12(a,poly);
 const children=nations().filter(n=>n.parent===id);
 const divs=divisions(id,year,a.plane);
 const places=settlements(id,year,a.plane);
 const evs=historyEvents12(id);
 const badges=[a.rank,a.sovereignty||(a.parent?'Subject':''),a.imperial?'Erisian Empire'+(a.imperialRank?' · '+a.imperialRank:''):''].filter(Boolean);
 const badgeRow=badges.length?'<div>'+badges.map(b=>'<span class="badge12">'+esc(b)+'</span>').join('')+'</div>':'';
 const identity=metaList12([['Also known as',a.aliases],['Demonym',a.demonym]]);
 const gov=metaList12([['Capital',a.capital],['Government',a.government],['Ruler',a.ruler],['Dynasty',a.dynasty],['Succession',a.succession]]);
 const society=metaList12([['Population',a.population],['Cultures',a.cultures],['Languages',a.languages],['Religions',a.religions],['Currency',a.currency],['Resources',a.resources],['Industries',a.industries]])+(a.tradeNotes?note(a.tradeNotes):'');
 const preds=(a.predecessors||[]).filter(k=>nation(k)),succs=(a.successors||[]).filter(k=>nation(k));
 const hist=metaList12([['Founded',Number.isInteger(a.founded)?dateName(a.founded):''],['Dissolved',Number.isInteger(a.dissolved)?dateName(a.dissolved):'']])+(a.historyNotes?note(a.historyNotes):'')+
  preds.map(k=>btn('sRecord',nation(k).name,k,'Predecessor')).join('')+
  succs.map(k=>btn('sRecord',nation(k).name,k,'Successor')).join('')+
  evs.map(e=>btn('h12Jump',dateName(e.year)+' · '+e.name,e.year,e.kind)).join('');
 const liegeBtn=a.parent&&nation(a.parent)?btn('sRecord',nation(a.parent).name,a.parent,a.sovereignty?'Liege · '+a.sovereignty:'Liege'):'';
 const childBtns=children.length?cap('Subjects & holdings · '+children.length)+children.map(n=>btn('sRecord',n.name,n.id,n.sovereignty||'Holding')).join(''):'';
 const divBtns=divs.length?cap('Subdivisions · '+divs.length)+divs.map(d=>btn('n12DivCard',d.name,d.id,d.tier)).join(''):'';
 const placeBtns=places.length?cap('Settlements · '+places.length)+places.map(s=>btn('n12PlaceCard',s.name,s.id,s.kind)).join(''):'';
 return [a.name,'<div class="pol12">'+badgeRow+stats+emblem(a,'flag')+emblem(a,'arms')+note(names[a.plane]+' · '+dateName(a.start)+' – '+dateName(a.end))+
  identity+gov+liegeBtn+childBtns+divBtns+placeBtns+
  (society?cap('Society & economy')+society:'')+
  (hist?cap('History')+hist:'')+
  (a.notes?note(a.notes):'')+
  (a.link&&/^https?:\/\//i.test(a.link)?'<a rel="noopener noreferrer" target="_blank" href="'+esc(a.link)+'">Reference ↗</a>':a.link?note(a.link):'')+
  (nearby.length?'<details class="period11"><summary>Neighbors · '+nearby.length+'</summary>'+nearby.map(k=>btn('sRecord',label12(k),k)).join('')+'</details>':'')+
  btn('n12Record','Edit political record',id)+btn('n12Locate','Edit on map',id)+
  btn('n12Hierarchy',opts.hierarchy?'Hide sovereignty overlay':'Show sovereignty overlay')+
  btn('sEdit','Advanced tools',id)+(region(id)?btn('place','Original record',region(id)):outerId(id)?btn('area','Original area',outerId(id)):'')+'</div>']
};
function useTool(t){
 if(t==='Select'&&tab!=='Nations'&&!creating)tab='Nations';
 if(working)return;
 if(tab==='Artwork'&&$('sInk')&&t===toolName)style=artValues();else style={};
 toolName=t;hint='';sketch=[];chosen='';pointer=null;render()
}
function target(id){
 current=id;creating=false;chosen='';if(opts.source===id)opts.source='';
 const a=nation(id);if(a){opts.plane=a.plane;if(tab==='Nations'){opts.start=items.has(id)?a.start:year;opts.end=a.end}}
 render()
}
function locate(id=current){
 const a=nation(id);if(!a)return;
 const m=mesh(id,year,a.plane),p=a.capitalPin|| (m.length?insidePoint(m):a.pin);
 if(p){const b=m.length?bounds(m):[0,0,1,1];glide(...p,Math.min(.7*W/(b[2]-b[0]),.7*H/(b[3]-b[1]),fit*7200))}
}
function editableObject(a){
 if(!a?.layer||get(a.layer)?.locked||a.owner&&nation(a.owner)?.locked)throw Error('Unlock this layer or nation first.');
 return a
}
function updateLayer(id,data){
 const a=layers().find(l=>l.id===id);if(!a)return;
 if(typeof data==='number'){
  const stack=layers(),b=stack[stack.indexOf(a)+data];
  if(b)commit('Reorder layers',[{...a,order:b.order},{...b,order:a.order}])
 }else commit('Update '+a.name,[{...a,...data}])
}
function patch(){
 return {...project,marks:[],cursor:items.size?1:0,ops:items.size?[{title:'Map patch',put:[...items.values()]}]:[]}
}
function replace(p,session=false){
 opts.showOriginal=true;opts.compareAt=null;
 check(p);current=chosen=opts.source=opts.custom=opts.asset='';creating=false;saveVersion++;dirty=false;
 restore(p);if(!session)persist();else saved('Session only');render()
}
function png(world){
 const c=world?document.createElement('canvas'):canvas;
 if(world){c.width=PW;c.height=PH;const ctx=c.getContext('2d');ctx.drawImage(imgs.planet,0,0,PW,PH);draw(ctx,year,opts.plane,0,0,1,PW,PH)}
 c.toBlob(b=>b?download(world?'Geor-world.png':'Geor-view.png',b):status('PNG export failed'))
}
function stamp(p,a){
 return {...a,...time(),id:uid(),type:'stamp',name:opts.stamp,asset:opts.asset,pin:p,layer:layerFor('stamp')}
}
function label(p,a=artValues()){
 if(!a.name)throw Error('Enter label text.');
 return {...a,...time(),id:uid(),type:'label',pin:p,layer:layerFor('label')}
}
function fitLabel(){
 const m=mesh(current);if(!m.length)throw Error('Select a mapped nation first.');
 const p=insidePoint(m),a=label(p),lines=a.name.split('\n');
 over.save();over.font='100px Aladin, serif';const width=Math.max(...lines.map(s=>over.measureText(s).width+s.length*a.spacing))/100;over.restore();
 const [l,t,r,b]=bounds(m);let size=Math.min((r-l)/width,(b-t)/lines.length);
 for(let i=0;i<64;i++){
  if([-1,0,1].every(u=>[-1,0,1].every(v=>has(m,[p[0]+u*size*width*.54,p[1]+v*size*lines.length*.54]))))break;
  size*=.9
 }
 commit('Fit label',[{...a,size}])
}
function finish(){
 if(working)return;
 if(!['River','Road','Ridge','Polygon','Freehand','Enclave','Split'].includes(toolName))return;
 const pts=unroll(sketch);
 if(['Road','River','Ridge'].includes(toolName)){
  if(pts.length<2)throw Error('Add at least two points.');
  commit(toolName,[{...time(),id:uid(),layer:layerFor('path'),type:'path',name:toolName,points:sketch,size:num('Size')/z,fill:val('Ink')}]);return
 }
 if(pts.length<3)throw Error('Click at least three corners.');
 if(['Split','Enclave'].includes(toolName)&&!opts.source)throw Error('Choose the source territory.');
 if(selfCross(pts))throw Error('Boundary crosses itself. Use Backspace to correct it.');
 pts.push(pts[0]);const poly=clipWorld(pc.union([pts]));
 if(toolName==='Enclave'&&pc.difference(poly,mesh(opts.source)).length)throw Error('Keep the enclave inside its source.');
 assign(poly)
}
async function stroke(){
 const name=toolName,terrain=['Raise','Lower','Biome','Elevation'].includes(name);
 if(name==='Annex'&&!opts.source)throw Error('Choose the source territory.');
 const r=opts.radius/z,pts=unroll(sketch),v=edition;working=true;status('Joining stroke…');
 try{
  const poly=clipWorld(await brush(pts,r,terrain?opts.rough/100:0));
  if(v!==edition||page!=='studio'||name!==toolName)return;
  if(!terrain){assign(poly,name==='Erase');return}
  const h=opts.height??500,coast=['Raise','Lower'].includes(name);
  const col=name==='Lower'?'#6496aa':name==='Elevation'?(h<0?'#507994':h<1000?'#829762':h<3500?'#ab895b':'#dad8cc'):biomes[opts.biome];
  const layer=layerFor('land'),row={id:uid(),type:'land',layer,...time(),name:name==='Biome'?opts.biome:name,coast,water:name==='Lower',height:h,fill:col,alpha:coast?1:opts.strength/100,poly};
  if(row.water)for(const n of candidates(bounds(poly)))if(n.locked)row.poly=pc.difference(row.poly,mesh(n.id));
  if(!row.poly.length)throw Error('Locked territory.');
  const put=[row];
  if(!coast&&opts.hard<100){
   row.alpha*=.45;put.push({...row,id:uid(),alpha:opts.strength/100*.72,poly:clipWorld(await brush(pts,r*opts.hard/100,0))})
  }
  if(v===edition&&page==='studio')commit(name,put)
 }finally{working=false;sketch=[];requestPaint()}
}
function abort(){pointer=null;sketch=[];status(guide11[toolName]||'Ready');requestPaint(false)}
const handlers={
 Tab:t=>{creating=false;tab=t;useTool(tools[t][0]||'Pan')},Tool:useTool,Finish:finish,Cancel:abort,
 Undo:()=>{if(sketch.length){sketch.pop();requestPaint(false)}else seek(project.cursor-1)},Redo:()=>seek(project.cursor+1),Seek:i=>seek(+i),
 Fold:()=>{fold=!fold;document.body.classList.toggle('fold11',fold);rail();resize()},Exit:closePanel,
 New:()=>{temp={name:'',fill:fillColors[0]};creating=true;tab='Nations';opts.start=year;opts.end=610;useTool('Select')},
 Clone:()=>{temp={...nation(current),name:nation(current).name+' II',id:'',pin:null,capitalPin:null,locked:false};creating=true;render()},
 CancelNew:()=>{creating=false;render()},Swatch:f=>{$('sFill').value=f},Save:saveNation,Locate:()=>locate(),
 Merge:()=>{const n=nation(opts.source);if(!n||n.locked||!enabled(n,year,opts.plane))throw Error('Select an unlocked source.');
  assign(mesh(n.id))},
 Record:id=>{openView('studioRecord',id);locate(id)},Edit:id=>{tab='Nations';target(id);openView('studio')},
 Fit:fitLabel,Layer:()=>{const name=prompt('Layer name')?.trim();if(name)commit('New layer',[{...layers0[0],name,id:uid(),order:layers().length}])},
 Visible:id=>updateLayer(id,{visible:!layers().find(l=>l.id===id).visible}),Lock:id=>updateLayer(id,{locked:!layers().find(l=>l.id===id).locked}),
 Up:id=>updateLayer(id,1),Down:id=>updateLayer(id,-1),Original:()=>{opts.showOriginal=!opts.showOriginal;invalidate();render()},
 Object:id=>{chosen=id;const a=get(id);if(['label','stamp','path'].includes(a.type)){tab='Artwork';toolName='Move'}render()},
 Update:()=>{const a=editableObject(get(chosen)),v=artValues();commit('Restyle '+a.type,[{...a,...v,name:a.type==='label'?v.name:a.name}])},
 Remove:()=>{const a=editableObject(get(chosen));commit('Remove '+a.name,[{id:a.id,remove:true}])},Deselect:()=>{chosen='';render()},
 Export:()=>download('Geor.geor',project),Patch:()=>download('Geor-patch.json',patch()),Png:()=>png(false),World:()=>png(true),
 Reset:()=>{if(confirm('Start a new project? Export your current work first.'))replace(initial())},
 Checkpoint:()=>{const name=prompt('Checkpoint name');if(name){project.marks.push({name,at:project.cursor});persist();render()}}
};
for(const [k,f] of Object.entries(handlers))actions['s'+k]=arg=>guarded(()=>{if(!working)f(arg)});
actions.studio=()=>{opts.start=year;opts.end=610;opts.plane=strata==='combined'?'surface':strata;
 if(selected)current='r-'+parts[selected].id;else if(areaOpen)current='w-'+areas[areaOpen].id;
 openView('studio')};
async function upload(id,file){
 if(!file)return;
 if(id==='Open'){
  const p=check(JSON.parse(await file.text()));
  if(!project.ops.length||confirm('Replace your active project with '+p.name+'?'))replace(p);return
 }
 if(file.size>8388608)throw Error('Choose an image under 8 MB.');
 const url=URL.createObjectURL(file),img=new Image();
 try{
  img.src=url;await img.decode();
  const c=document.createElement('canvas'),s=Math.min(1,1024/Math.max(img.width,img.height));
  c.width=Math.max(1,img.width*s);c.height=Math.max(1,img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  const a={type:'asset',id:uid(),name:file.name.slice(0,150),src:c.toDataURL('image/png')};
  const put=[a];if(id!=='assetFile'){const n=nation(current);if(!n||n.locked)throw Error('Select an unlocked nation.');put.push({...n,[id]:a.id})}else opts.asset=a.id;
  commit('Import '+a.name,put)
 }finally{URL.revokeObjectURL(url)}
}
document.addEventListener('change',e=>guarded(()=>{
 if(page!=='studio'||!e.target.closest('.studio11'))return;
 const id=e.target.id.slice(1),v=e.target.value;
 if(e.target.files){upload(id,e.target.files[0]).catch(err=>status(err.message));return}
 if(id==='Target'){sketch=[];target(v)}
 else if(id==='Year'){setYear(num(id),true);opts.start=year;opts.end=Math.max(year,opts.end);render()}
 else if(id==='Project'){project.name=v;persist()}
 else if(id.startsWith('opacity-'))updateLayer(id.slice(8),{opacity:Number(v)/100});
 else if(Object.hasOwn(opts,id)||id==='height'){
  opts[id]=e.target.type==='checkbox'?e.target.checked:['range','number'].includes(e.target.type)?Number(v):v;
  if(id==='plane'){current=opts.source='';render()}
  if(id==='start'||id==='end')e.target.closest('details').querySelector('summary').textContent=names[opts.plane]+' · '+dateName(year)+' · '+opts.start+' → '+opts.end
 }
}));
function press(p,e){
 if(toolName==='Select'){tab='Nations';target(pick(p,year,opts.plane));return}
 if(toolName==='Capital'){const n=nation(current);if(!n||n.locked)throw Error('Select an unlocked nation.');commit('Move capital',[{...n,pin:p,capitalPin:p}]);return}
 if(toolName==='Label'){commit('Place label',[label(p)]);return}
 if(toolName==='Stamp'){commit('Place symbol',[stamp(p,artValues())]);return}
 if(['Polygon','Split','Enclave','River','Road','Ridge'].includes(toolName)){
  if(sketch.length>2&&Math.hypot(...screen(sketch[0]).map((v,i)=>v-screen(p)[i]))<8&&!['River','Road','Ridge'].includes(toolName))finish();
  else sketch.push(['River','Road','Ridge'].includes(toolName)?p:snap(p));return
 }
 const drag={id:e.pointerId,start:p};
 if(nodes.includes(toolName)){
  drag.node=closest(p,mesh(current),toolName==='Insert');if(!drag.node)throw Error('Select a nation and start on its border.')
 }else if(toolName==='Move'){
  const a=activeRows(year,opts.plane).findLast(a=>a.pin&&Math.hypot(near(a.pin[0],p[0])-p[0],a.pin[1]-p[1])<Math.max(10/z,a.size));
  drag.move=editableObject(a);chosen=a.id
 }else sketch=[p];
 pointer=drag;ink.setPointerCapture(e.pointerId)
}
function release(p){
 const d=pointer;pointer=null;
 if(sketch.length&&Math.hypot(...p.map((v,i)=>v-sketch.at(-1)[i]))*z>1)sketch.push(p);
 if(d.node)changeNode(d.node,p);
 else if(d.move){if(Math.hypot(...p.map((v,i)=>v-d.start[i]))*z>2)commit('Move '+d.move.type,[{...d.move,pin:p}]);else render()}
 else if(toolName==='Scatter'){
  const a=artValues(),r=opts.radius/z;
  commit('Scatter '+opts.stamp,sketch.map(([u,v])=>stamp([wrap(u+(Math.random()-.5)*r),lim(v+(Math.random()-.5)*r,0,PH)],a)))
 }else if(toolName==='Freehand')finish();
 else stroke().catch(err=>status(err.message))
}
let panId=null;
for(const event of ['pointerdown','pointermove','pointerup','pointercancel'])ink.addEventListener(event,e=>{
 if(page!=='studio')return;
 if(event==='pointerdown'&&(space||e.altKey||toolName==='Pan'))panId=e.pointerId;
 if(panId===e.pointerId){if(event==='pointerup'||event==='pointercancel')panId=null;return}
 if(toolName==='Pan')return;
 e.preventDefault();e.stopImmediatePropagation();
 if(working)return;
 const p=coordinates(...point(e));
 if(!pointer&&(p[1]<0||p[1]>PH)){cursor=null;requestPaint(false);return}
 p[1]=lim(p[1],0,PH);cursor=p;
 guarded(()=>{
  if(event==='pointerdown'&&!pointer&&e.button===0)press(p,e);
  else if(event==='pointercancel')abort();
  else if(pointer?.id===e.pointerId){
   if(event==='pointerup')release(p);
   else if(sketch.length&&Math.hypot(...p.map((v,i)=>v-sketch.at(-1)[i]))*z>Math.max(2,toolName==='Freehand'?2:opts.radius*.33))sketch.push(p)
  }
 });requestPaint(false)
},true);
ink.addEventListener('pointerleave',()=>{if(page==='studio'&&!pointer){cursor=null;requestPaint(false)}});
document.addEventListener('keyup',e=>{if(e.code==='Space')space=false});
function key(e){
 if(e.code==='Space'){space=true;e.preventDefault();return true}
 if(e.key==='Escape')abort();
 else if(e.key==='Enter')guarded(finish);
 else if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase()))(e.shiftKey||e.key.toLowerCase()==='y'?handlers.Redo:handlers.Undo)();
 else if(e.key==='Backspace'){sketch.pop();requestPaint(false)}
 else return false;
 e.preventDefault();return true
}
function search(q){
 const list=entries12(q);
 const divHits=divisions('',year,strata).filter(d=>normal([d.name,d.tier,d.capital,d.ruler,d.notes].filter(Boolean).join(' ')).includes(q));
 const placeHits=settlements('',year,strata).filter(s=>normal([s.name,s.kind,s.notes].filter(Boolean).join(' ')).includes(q));
 const total=list.length+divHits.length+placeHits.length;
 if(total){
  if(!choices.querySelector('button'))choices.innerHTML='';
  const html=
   list.map(a=>{
    const tag=a.parent&&nation(a.parent)?(a.sovereignty||'Vassal')+' · '+nation(a.parent).name:[a.rank,names[a.plane]].filter(Boolean).join(' · ');
    return btn('sRecord',a.name,a.id,tag||'Studio')
   }).join('')+
   divHits.map(d=>btn('n12DivCard',d.name,d.id,d.tier+' · '+label12(d.owner))).join('')+
   placeHits.map(s=>btn('n12PlaceCard',s.name,s.id,s.kind+(s.owner?' · '+label12(s.owner):''))).join('');
  choices.insertAdjacentHTML('afterbegin',html);
  $('hits').textContent+=' · '+total+' Studio'
 }
}
function click(p){
 const place=pickSettlement(p,year,strata,14);
 if(place){openView('settlement12',place.id);return true}
 const id=pick(p,year,strata,true);if(id===null)return false;
 if(id)openView('studioRecord',id);else closePanel();return true
}
function hoverAt(a,b){
 const p=coordinates(a,b);
 const place=pickSettlement(p,year,strata,14);
 if(place){
  clearHover();const el=$('tooltip');el.textContent=place.name+' · '+place.kind;el.hidden=false;
  el.style.left=lim(a+12,0,W-el.offsetWidth)+'px';el.style.top=Math.max(0,b-35)+'px';ink.style.cursor='pointer';return true
 }
 const id=pick(p,year,strata,true);if(id===null)return false;
 clearHover();const el=$('tooltip');el.textContent=nation(id)?.name||'Unclaimed';el.hidden=false;el.style.left=lim(a+12,0,W-el.offsetWidth)+'px';el.style.top=Math.max(0,b-35)+'px';ink.style.cursor='pointer';return true
}
function importBackup(p,overwrite,session){if(p?.ops.length&&(overwrite||!project.ops.length))replace(p,session)}
return {init,draw,entries12,exit12,preview12,globeArt,preview,exit,flush,search,click,hoverAt,check,importBackup,key,pick,mesh,nation,divisions,divisionMesh,settlements,history:historyEvents12,backup:()=>project,original:()=>opts.showOriginal,invalidate,hierarchy:()=>opts.hierarchy,compare:()=>opts.compareAt,exportHtml13:buildStandaloneHtml13}
})();
