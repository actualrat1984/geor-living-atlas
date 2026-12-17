// The map is the editor. Keep a proposed change separate until the author accepts it.
function entries12(q,scope='all'){
 return [...items.values()].filter(a=>a.type==='nation'&&(scope!=='placed'||a.pin)&&normal(scope==='title'?a.name:[a.name,a.id,a.capital,a.government,a.notes].join(' ')).includes(q)).sort((a,b)=>a.name.localeCompare(b.name))
}
function liveNeighbors12(a,poly){
 if(!poly.length||!enabled(a,year,a.plane))return [];
 const plane=opts.plane;
 try{opts.plane=a.plane;return neighbors12(a.id)}finally{opts.plane=plane}
}
const live12=()=>page==='native12';
const ui12=()=>$('edit12');
const selected12=()=>nation(N.id);
const geom12=id=>mesh(id,year,opts.plane);
const at12=p=>pick(p,year,opts.plane);
const btn12=(act,text,arg='',kind='')=>'<button type="button" data-act="n12'+act+'" data-arg="'+esc(arg)+'" class="'+kind+'">'+esc(text)+'</button>';
const sw12=n=>'<i class="pigment12" style="background:'+n.fill+'"></i>';
const label12=id=>nation(id)?.name||'Unclaimed land';
const starting12=()=>({id:'',hot:'',mode:'select',seed:null,anchor:null,drag:null,pts:[],proposal:null,choice:0,who:null,radius:32,wild:true,notice:'',side:null,mouse:null});
let N=starting12();
const menu12={
 select:'Click land to select  ·  Drag a frontier to reshape  ·  Right-click for more',
 create:'Choose a name, then choose how to draw the new nation.',
 outline:'Click corners or drag an outline. Enter closes it.',
 split:'Draw one line across the country. Enter divides it.',
 paint:'Drag over the land you want. Release to preview.',
 take:'Click the neighboring territory you want to draw from.',
 give:'Click the nation that should receive this land.',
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
function exit12(){
 if(!live12())return;
 N=starting12();document.body.classList.remove('editing12');ui12().innerHTML='';ink.style.cursor='';hitTitles12=[]
}
function reset12(id=N.id,msg=''){
 const {radius,wild}=N;N={...starting12(),radius,wild,id:nation(id)?id:'',notice:msg};
 show12()
}
function fail12(e){
 N.notice=e.message||String(e);const el=$('hint12');if(el)el.textContent=N.notice;
 N.drag=null;requestPaint(false)
}
function context12(p){
 const id=at12(p);if(!id){reset12('','Choose land first. Use More tools → Terrain to raise an island.');return}
 N={...starting12(),radius:N.radius,wild:N.wild,mode:'menu',seed:p,anchor:p,id};show12()
}
function chooseColor12(id){
 const base=nation(id)?.fill||'#c8b48f';
 const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
 const avoid=[base,...[...items.values()].filter(a=>a.type==='nation').slice(-5).map(a=>a.fill)];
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
 if(!['menu','create','rename','title'].includes(mode))return '';
 let body='';
 if(mode==='menu'){
  const m=geom12(n.id),pieces=m.length,ids=neighbors12(n.id);
  body='<strong>'+sw12(n)+esc(n.name)+'</strong><small>'+areaText(m)+' · '+ids.length+' neighbors</small>'+
   btn12('New','Create nation here','','gold12')+btn12('Focus','Zoom to territory')+btn12('Rename','Rename & recolor')+btn12('Mode','Place capital','capital')+
   btn12('Title','Adjust lettering')+btn12('Mode','Reshape frontier','push')+
   (pieces>1?btn12('Give','Transfer this island','island'):'')+btn12('Give','Unite with another nation','whole')+
   btn12('Details','Record & holdings')+btn12('Lock',n.locked?'Unlock territory':'Protect territory')
 }else if(mode==='title'){
  body='<strong>'+esc(n.name)+'</strong>'+slider('TitleScale','Size · %',Math.round((n.titleScale||1)*100),40,220)+
   slider('TitleAngle','Angle',Math.round(n.titleAngle??N.layout?.rotation??0),-90,90)+slider('TitleCurve','Curve',Math.round(n.titleCurve??N.layout?.curve??0),-90,90)+
   btn12('Style','Apply lettering','','gold12')+btn12('Auto','Restore automatic placement')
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
   actions='<strong>'+sw12(n)+esc(n.name)+'</strong>'+btn12('New','Create within','','gold12')+btn12('Mode','Expand','take')+
     btn12('Mode','Push border','push')+btn12('Menu','More …')+btn12('Clear','×');
  }else actions=btn12('Pick','+ Create nation','','gold12')+'<span>or right-click land</span>'
 }else if(mode==='review'){
  actions='<strong>'+sw12(N.who)+esc(N.who.name)+'</strong><span>from '+esc(label12(N.source))+' · '+areaText(proposed)+'</span>'+
  (N.proposal.length>1?btn12('Flip','Other side'):'')+btn12('Apply',N.fresh?'Create nation':'Apply transfer','','gold12')+btn12('Cancel','Cancel')
 }else if(!['menu','rename','create','title'].includes(mode)){
  actions='<strong>'+esc(N.who?.name||n?.name||'Choose land')+'</strong>';
  if(['push','paint'].includes(mode))actions+='<label>Radius <input type="range" id="radius12" min="7" max="110" value="'+N.radius+'"></label>';
  if(['split','outline','paint'].includes(mode))actions+=btn12('Wild',N.wild?'Natural':'Exact','','toggle12');
  if(['split','outline'].includes(mode))actions+=btn12('Back','Undo point')+btn12('Finish','Preview','','gold12');
  actions+=btn12('Cancel','Cancel')
 }
 const unlocked=!busy||mode==='menu';
 ui12().innerHTML='<div class="top12"><b>✧ &nbsp; Edit map</b><span>'+esc(names[opts.plane])+' · '+dateName(year)+'</span>'+
 (unlocked?btn12('Undo','↶ Undo')+btn12('Redo','↷ Redo')+btn12('Project','Save')+btn12('Tools','More tools')+btn12('Exit','Done','','gold12'):btn12('Cancel','Cancel edit'))+'</div>'+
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
 const a=unlocked12(N.id);N.seed=seed12();N.anchor=N.seed;N.fresh=fresh;
 N.who=fresh?{id:uid(),type:'nation',name:'',fill:chooseColor12(a.id),...time(),native12:true}:{...a,native12:true};
 N.mode=fresh?'create':'rename';N.notice='';show12()
}
function readName12(){
 const name=$('newName12').value.trim();if(!name)throw Error('Enter a nation name.');
 N.who.name=name
}
function change12(mode){
 N.notice='';N.mode=mode;N.pts=[];N.mouse=null;N.drag=null;N.hot='';show12()
}
function propose12(polys){
 if(!polys.length||polys.some(p=>!p.length||area11(p)<1e-10))throw Error('No land was selected. Draw inside the source border.');
 if(N.fresh&&area11(polys[0])>=area11(geom12(N.source))-1e-9)throw Error('Leave some land for the original nation, or rename it.');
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
 const a=N.who,m=N.proposal[N.choice],title=N.fresh?'Created '+a.name:'Transferred land to '+a.name;
 const row=transfer12(m,N.source,a.id,title.slice(0,175));
 done12(title,N.fresh?[{...a,pin:insidePoint(m)},row]:[row],a.id)
}
function frontierPath12(){
 const pts=unroll(N.pts);if(N.mode==='outline'&&pts.length>2)pts.push(pts[0]);
 return frontier12(pts,N.wild?.52:0,z)
}
function finish12(){
 const split=N.mode==='split';if(!split&&N.mode!=='outline')return;
 if(N.pts.length<(split?2:3))throw Error('Add more points on the map.');
 const m=geom12(N.source),line=frontierPath12();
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
const commands12={
 Locate:id=>{begin12();opts.plane=nation(id).plane;setStrata(opts.plane,false);reset12(id);locate(id)},Enter:()=>begin12(),Exit:closePanel,Clear:()=>reset12(''),Pick:()=>change12('pick'),
 Cancel:()=>reset12(),Undo:()=>undo12(-1),Redo:()=>undo12(1),
 Project:()=>download('Geor.geor',project),
 Tools:()=>{current=N.id;tab='Nations';toolName='Select';openView('studio')},
 Details:()=>{current=N.id;tab='Nations';toolName='Select';target(N.id);openView('studio')},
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
  if(a.type!=='path'||!['River','Ridge'].includes(a.name))continue;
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
 propose12(cleave12(geom12(N.source),best,N.seed))
}
function click12(p){
 const id=at12(p);
 if(N.mode==='pick'){if(!id)throw Error('Choose mapped land.');N.id=id;N.seed=p;form12(true);return}
 if(N.mode==='capital'){
  if(id!==N.id)throw Error('Choose a point inside '+label12(N.id)+'.');
  update12({pin:p,capitalPin:p});return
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
  if(['rename','create','title','menu'].includes(N.mode)){reset12();return}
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
  N.hot=['select','give','take','pick'].includes(N.mode)?id:'';
  N.edge=['select','push'].includes(N.mode)&&edge12(N.mode==='push'?N.id:id,p);
  ink.style.cursor=N.edge?'move':N.mode==='select'?(id?'pointer':'grab'):'crosshair';
  const el=$('hint12');if(el&&!N.notice)el.textContent=N.edge?label12(N.edge.id)+' ↔ '+label12(N.edge.peer)+' · Drag to reshape':N.hot?label12(id)+' · '+menu12[N.mode]:menu12[N.mode]||'Choose land'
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
     propose12([pc.intersection(geom12(N.source),clipWorld(poly))])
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
 if(N.id&&N.mode!=='review')outline(geom12(N.id),'#ffdf93',1.8,.07);
 if(N.hot&&N.hot!==N.id)outline(geom12(N.hot),'#fff7d6',1.2,.17);
 if(N.mode==='review'){
  const poly=N.proposal[N.choice];outline(poly,N.who.fill,2,.9);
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
