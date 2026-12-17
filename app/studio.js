// The Studio modules share a private scope inside the offline build.
const Studio=(()=>{
const fmt='geor-studio-1',storage='geor.atlas.studio.1'+(globalThis.studioSeed?.edition||''),uid=()=> 's-'+(crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2));
const initial=(name='My Ge’or')=>({format:fmt,name,ops:[],cursor:0,marks:[]});
const library=new Map(),defaults=['Terrain','Borders','Roads & water','Symbols','Names'];
const layers0=defaults.map((name,i)=>({id:'layer-'+i,type:'layer',name,visible:true,locked:false,opacity:1,order:i}));
const fillColors=['#ab7256','#a59a54','#738c59','#608d84','#6986a4','#907599','#c38780','#c8b48f'];
const sovereignties=['Independent','Vassal','Tributary','Protectorate','Colony','Constituent'];
const ranks=['Empire','Kingdom','Republic','Grand Duchy','Duchy','Principality','County','City-State','Free City','Territory'];
const divTiers=['Province','Duchy','County','District'];
const histKinds=['Independence','Conquest','Annexation','Partition','Unification','Dissolution','Sovereignty','Capital','Dynasty','Government','Imperial'];
const settleKinds=['Capital','City','Town','Village','Fortress','Port','Ruin','Temple','Landmark','Magical Site'];
const pathStyles=['River','Road','Ridge','Highway','Trail','Sea Route','Bridge','Mountain'];
let project=initial(),items=new Map(),db=null,dirty=false,saveText='Ready',edition=0,saveVersion=0;
let current='',chosen='',tab='Nations',toolName='Select',sketch=[],pointer=null,cursor=null,hint='',working=false,fold=false;
const opts={start:597,end:610,plane:'surface',radius:24,hard:80,strength:90,rough:12,landOnly:true,source:'',snap:true,pin:true,custom:'',color:'#789361',stamp:'Town',biome:'Grass',size:20,style:'River',asset:'',showOriginal:true,hierarchy:false,subdivisions:'auto',compareAt:null,compareSplit:.5};
const time=()=>({start:opts.start,end:opts.end,plane:opts.plane});
const anyDate={start:-15000,end:610,plane:'surface'};
const get=id=>items.get(id)||library.get(id)||layers0.find(a=>a.id===id);
const layers=()=>[...layers0.map(a=>items.get(a.id)||a),...[...items.values()].filter(a=>a.type==='layer'&&!layers0.some(l=>l.id===a.id))].sort((a,b)=>a.order-b.order);
const nation=id=>get(id)?.type==='nation'?get(id):null;
const nations=()=>[...new Map([...library,...items]).values()].filter(a=>a.type==='nation').sort((a,b)=>a.name.localeCompare(b.name));
const okid=s=>typeof s==='string'&&/^[a-z0-9_-]{1,128}$/i.test(s);
const color=s=>typeof s==='string'&&/^#[0-9a-f]{6}$/i.test(s);
const range=(x,a,b)=>Number.isFinite(x)&&x>=a&&x<=b;
const xy=p=>Array.isArray(p)&&p.length===2&&range(p[0],0,PW)&&range(p[1],0,PH);
const shortText=(v,max=240)=>v===undefined||typeof v==='string'&&v.length<=max;
const longText=(v,max=4000)=>v===undefined||typeof v==='string'&&v.length<=max;
const idList=v=>v===undefined||Array.isArray(v)&&v.length<=40&&v.every(okid);
const optYear=v=>v===undefined||v===''||v===null||inCalendar(v);
const validPoly=poly=>Array.isArray(poly)&&poly.length&&poly.every(p=>Array.isArray(p)&&p.length&&p.every(r=>Array.isArray(r)&&r.length>=4&&r.every(xy)&&r[0][0]===r.at(-1)[0]&&r[0][1]===r.at(-1)[1]));
function valid(a){
 if(!a||!okid(a.id)||typeof a.name!=='string'||a.name.length>180||a.remove!==undefined||a.type!=='asset'&&a.src!==undefined)return false;
 if(a.type==='layer')return !a.layer&&range(a.opacity,0,1)&&range(a.order,-1e6,1e6)&&typeof a.visible==='boolean'&&typeof a.locked==='boolean';
 if(!['nation','division'].includes(a.type)&&a.capitalPin!==undefined)return false;
 if(!['land','claim','division'].includes(a.type)&&a.poly!==undefined||a.type!=='path'&&a.points!==undefined)return false;
 if(a.type==='asset')return !a.layer&&typeof a.src==='string'&&/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(a.src);
 if(!inCalendar(a.start)||!inCalendar(a.end)||a.start>a.end||!['sky','surface','below'].includes(a.plane))return false;
 if(a.from12!==undefined&&!okid(a.from12))return false;
 if(a.type==='nation'){
  if(!((!a.titlePin||xy(a.titlePin))&&(a.titleCurve===undefined||range(a.titleCurve,-90,90))&&(a.titleScale===undefined||range(a.titleScale,.4,2.2))&&(a.titleAngle===undefined||range(a.titleAngle,-90,90))&&!a.layer&&a.name.trim()&&color(a.fill)&&(!a.pin||xy(a.pin))&&(!a.capitalPin||xy(a.capitalPin))&&(!a.parent||okid(a.parent))&&(!a.flag||okid(a.flag))&&(!a.arms||okid(a.arms))))return false;
  if(a.rank!==undefined&&a.rank!==''&&!ranks.includes(a.rank))return false;
  if(a.sovereignty!==undefined&&a.sovereignty!==''&&!sovereignties.includes(a.sovereignty))return false;
  if(!optYear(a.founded)||!optYear(a.dissolved))return false;
  if(Number.isInteger(a.founded)&&Number.isInteger(a.dissolved)&&a.founded>a.dissolved)return false;
  if(!idList(a.predecessors)||!idList(a.successors))return false;
  return shortText(a.aliases,300)&&shortText(a.demonym,120)&&shortText(a.ruler,160)&&shortText(a.dynasty,160)&&shortText(a.succession,160)&&shortText(a.imperialRank,120)&&shortText(a.population,120)&&shortText(a.cultures,240)&&shortText(a.languages,240)&&shortText(a.religions,240)&&shortText(a.currency,120)&&shortText(a.resources,240)&&shortText(a.industries,240)&&longText(a.tradeNotes,1200)&&longText(a.historyNotes,2400)&&shortText(a.capital,240)&&shortText(a.government,240)&&shortText(a.link,400)&&longText(a.notes,4000)
 }
 if(a.type==='history'){
  return !a.layer&&a.name.trim()&&histKinds.includes(a.kind)&&inCalendar(a.year)&&okid(a.subject)&&(!a.other||okid(a.other))&&longText(a.notes,2400)
 }
 if(a.type==='path'&&a.pin!==undefined)return false;
 if(!okid(a.layer)||a.alpha!==undefined&&!range(a.alpha,0,1))return false;
 if(a.type==='division'){
  return a.name.trim()&&divTiers.includes(a.tier)&&okid(a.owner)&&(!a.parentDiv||okid(a.parentDiv))&&color(a.fill)&&validPoly(a.poly)&&(!a.pin||xy(a.pin))&&(!a.capitalPin||xy(a.capitalPin))&&(!a.titlePin||xy(a.titlePin))&&(a.titleCurve===undefined||range(a.titleCurve,-90,90))&&(a.titleScale===undefined||range(a.titleScale,.4,2.2))&&(a.titleAngle===undefined||range(a.titleAngle,-90,90))&&shortText(a.capital,160)&&shortText(a.ruler,160)&&shortText(a.population,120)&&longText(a.notes,2400)
 }
 if(a.type==='settlement'){
  if(!a.name.trim()||!settleKinds.includes(a.kind)||!xy(a.pin)||!color(a.fill)||!range(a.size,.000001,3000))return false;
  if(!range(a.min,0,2e6)||!range(a.max,a.min,2e6)||(a.owner&&!okid(a.owner))||(a.asset&&!okid(a.asset)))return false;
  if(!optYear(a.founded)||!optYear(a.dissolved))return false;
  if(Number.isInteger(a.founded)&&Number.isInteger(a.dissolved)&&a.founded>a.dissolved)return false;
  return shortText(a.population,120)&&longText(a.notes,2400)
 }
 if(a.type!=='claim'&&a.owner!==undefined)return false;
 if(a.type==='claim'||a.type==='land'){
  if(a.type==='land'&&a.kind!==undefined&&!['coast','water','forest','biome','elevation'].includes(a.kind))return false;
  if(a.type==='land'&&a.density!==undefined&&!range(a.density,.1,3))return false;
  return (!a.owner||okid(a.owner))&&color(a.fill)&&validPoly(a.poly)
 }
 if(a.type==='path'){
  if(a.style!==undefined&&!pathStyles.includes(a.style))return false;
  if(a.density!==undefined&&!range(a.density,.1,3))return false;
  return Array.isArray(a.points)&&a.points.length>=2&&a.points.every(xy)&&range(a.size,.000001,1000)&&color(a.fill)&&shortText(a.title,180)&&longText(a.notes,2400)
 }
 return ['label','stamp'].includes(a.type)&&xy(a.pin)&&range(a.size,.000001,3000)&&color(a.fill)&&range(a.rotation,-360,360)&&range(a.curve,-180,180)&&range(a.spacing,-20,100)&&range(a.alpha,0,1)&&range(a.min,0,2e6)&&range(a.max,a.min,2e6)&&(!a.asset||okid(a.asset))
}
function check(p){
 if(!p||p.format!==fmt||typeof p.name!=='string'||!Array.isArray(p.ops)||!Number.isInteger(p.cursor)||!range(p.cursor,0,p.ops.length)||!Array.isArray(p.marks)||!p.marks.every(m=>m&&typeof m.name==='string'&&Number.isInteger(m.at)&&range(m.at,0,p.ops.length)))throw Error('Invalid Studio project');
 const known=new Map([...library,...layers0.map(l=>[l.id,l])]);
 for(const row of p.ops){
  if(!row||typeof row.title!=='string'||!Array.isArray(row.put)||!row.put.length)throw Error('Invalid operation');
  for(const a of row.put){
   if(!a||!okid(a.id))throw Error('Invalid identifier');
   if(a.remove===true){if(!known.has(a.id)||['asset','nation','layer'].includes(known.get(a.id).type))throw Error('Invalid removal');known.delete(a.id);continue}
   if(!known.has(a.id)&&!a.id.startsWith('s-'))throw Error('Unknown source ID');
   if(!valid(a)||known.has(a.id)&&known.get(a.id).type!==a.type)throw Error('Invalid Studio object');
   known.set(a.id,a)
  }
  for(const a of row.put){
   if(a.remove===true)continue;
   if(a.from12&&known.get(a.from12)?.type!=='nation'||a.layer&&known.get(a.layer)?.type!=='layer'||a.owner&&known.get(a.owner)?.type!=='nation')throw Error('Missing layer or nation');
   for(const id of [a.flag,a.arms,a.asset])if(id&&known.get(id)?.type!=='asset')throw Error('Unknown image');
   if(a.type==='nation'){
    let link=a.parent;const seen=new Set([a.id]);
    while(link){if(seen.has(link)||known.get(link)?.type!=='nation')throw Error('Invalid parent chain');seen.add(link);link=known.get(link).parent}
    for(const rel of [a.predecessors,a.successors])if(rel){
     for(const id of rel)if(id===a.id||known.get(id)?.type!=='nation')throw Error('Invalid lineage reference')
    }
   }
   if(a.type==='division'){
    let link=a.parentDiv;const seen=new Set([a.id]);
    while(link){
     const parent=known.get(link);
     if(seen.has(link)||parent?.type!=='division'||parent.owner!==a.owner)throw Error('Invalid subdivision hierarchy');
     seen.add(link);link=parent.parentDiv
    }
   }
   if(a.type==='history'){
    if(known.get(a.subject)?.type!=='nation'||a.other&&known.get(a.other)?.type!=='nation')throw Error('Missing nation in history event')
   }
  }
 }
 return p
}
function itemsAt(at){
 const map=new Map();
 for(const op of project.ops.slice(0,lim(at,0,project.ops.length)))for(const a of op.put)if(a.remove===true)map.delete(a.id);else map.set(a.id,a);
 return map
}
function restore(p){
 project=p;items=itemsAt(p.cursor);
 if(opts.compareAt!==null&&opts.compareAt>p.ops.length)opts.compareAt=null;
 if(!nation(current))current='';if(!items.has(chosen))chosen='';
 if(!get(opts.source))opts.source='';if(!items.has(opts.custom))opts.custom='';if(!items.has(opts.asset))opts.asset='';
 invalidate()
}
function invalidate(){
 edition++;spatial=null;cache.clear();orbitalTexture=null;orbitalBuffer=null;requestPaint()
}
function status(msg){
 hint=msg;if($('sHint'))$('sHint').textContent=msg
}
function saved(msg){saveText=msg;if($('sSaved'))$('sSaved').textContent=msg}
function persist(){
 saveVersion++;dirty=true;saved('Saving…');flush()
}
function flush(event){
 if(!dirty)return;
 const v=saveVersion;const fallback=()=>{try{localStorage.setItem(storage,JSON.stringify(project));dirty=false;saved('Saved locally')}catch{saved('Session only · export project')}};
 if(event?.type==='pagehide'){
  // A browser may discard new async transactions when the document closes.
  try{localStorage.setItem(storage,JSON.stringify(project))}catch{}
  return
 }
 if(!db){fallback();return}
 try{
  const tx=db.transaction('projects','readwrite');tx.objectStore('projects').put(project,'active');
  tx.oncomplete=()=>{if(v===saveVersion){dirty=false;try{localStorage.removeItem(storage)}catch{}saved('Saved locally')}};
  tx.onabort=()=>{if(v===saveVersion)fallback()}
 }catch{fallback()}
}
function init(){
 for(const k of regions){
  const p=parts[k];
  library.set('r-'+p.id,{...anyDate,type:'nation',id:'r-'+p.id,name:p.name,fill:p.fill,plane:sky.has(k)?'sky':'surface',imperial:!!p.empire,pin:mark(k),capital:records[p.id]?.capital||'',government:records[p.id]?.government||'',notes:records[p.id]?.notes||''})
 }
 for(const k of areaKeys){const a=areas[k];library.set('w-'+a.id,{...anyDate,type:'nation',id:'w-'+a.id,name:areaName(k),fill:areaFill(k),pin:a.pin})}
 if(globalThis.studioSeed)restore(check(globalThis.studioSeed));
 try{const local=localStorage.getItem(storage);if(local)restore(check(JSON.parse(local)))}catch{saved('Recovery needed · check project')}
 if(!globalThis.indexedDB)return;
 const v=edition;
 return new Promise(resolve=>{
  try{const req=indexedDB.open(storage,1);req.onupgradeneeded=()=>req.result.createObjectStore('projects');
   req.onerror=req.onblocked=()=>resolve();
   req.onsuccess=()=>{
    db=req.result;const read=db.transaction('projects').objectStore('projects').get('active');
    read.onerror=()=>resolve();
    read.onsuccess=()=>{try{if(edition===v&&read.result&&!localStorage.getItem(storage)){restore(check(read.result));saved('Restored')}}catch{saved('Recovery needed')}resolve()}
   }
  }catch{resolve()}
 })
}
function commit(title,put){
 if(!put.length)return;
 const p={...project,ops:[...project.ops.slice(0,project.cursor),{title,put}],cursor:project.cursor+1,marks:project.marks.filter(m=>m.at<=project.cursor)};
 check(p);restore(p);persist();sketch=[];hint=title;render()
}
function seek(at){if(working)return;project.cursor=lim(at,0,project.ops.length);restore(project);sketch=[];persist();status(project.ops[project.cursor-1]?.title||'Original map');render()}
function download(name,data){
 const a=document.createElement('a');a.href=URL.createObjectURL(data instanceof Blob?data:new Blob([JSON.stringify(data)],{type:'application/json'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function layerFor(type){
 const id=opts.custom||'layer-'+({land:0,claim:1,division:1,path:2,stamp:3,settlement:3,label:4}[type]??1);
 const layer=get(id)||layers0.find(l=>l.id===id);
 if(layer?.locked||!layer?.visible)throw Error('Unlock and show this layer first.');
 return id
}
const enabled=(a,t,plane)=>a.start<=t&&a.end>=t&&(plane==='combined'?a.plane!=='below':a.plane===plane);
const region=id=>id?.startsWith('r-')&&Object.hasOwn(keys,id.slice(2))?keys[id.slice(2)]:0;
const outerId=id=>id?.startsWith('w-')?areaById.get(id.slice(2)):undefined;
const activeRows=(t,plane)=>[...items.values()].filter(a=>a.layer&&enabled(a,t,plane)&&get(a.layer)?.visible!==false&&(!a.owner||enabled(nation(a.owner),t,plane)));
function guarded(fn){try{return fn()}catch(e){status(e.message)}}
