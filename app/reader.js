// The reader handles trusted text as text. No HTML or vault scripts execute.
const docId=name=>docs.findIndex(d=>d.name===name);
const readBtn=(name,label=name)=>docId(name)<0?'':btn('article',label,docId(name));
const meta=k=>book.lines[k];
const toDoc=k=>docs[meta(k)?.doc];
const related=i=>[...new Set([...Object.values(docs[i]?.links||{}),...docs[i]?.back||[]])].filter(j=>j>=0&&j!==i);
const docBtn=i=>btn('article',docs[i].name,i,docs[i].cat);
const dir=d=>d.path.slice(6,d.path.lastIndexOf('/'));
let libraryFilter='',libraryQuery='',topic='',subject=-1;
let findIndex=[],byUid=Object.create(null),tagged=new Map();
function initReader(){
 findIndex=docs.map((d,i)=>{byUid[d.uid]=i;return {i,name:normal(d.name),alt:normal([d.path,...d.alias].join(' ')),content:normal([d.text,...Object.values(d.fields)].join(' '))}});
 indexTags()
}
function lookup(q,category=''){
 q=normal(q);let matches=[];
 for(const r of findIndex){
  if(category&&docs[r.i].cat!==category)continue;
  const score=!q?0:r.name===q?0:r.name.startsWith(q)?1:r.name.includes(q)?2:r.alt.includes(q)?3:r.content.includes(q)?4:5;
  if(score<5)matches.push([score,r.i])
 }
 return matches.sort((a,b)=>a[0]-b[0]||docs[a[1]].name.localeCompare(docs[b[1]].name)).map(m=>m[1])
}
function bookResults(q,only=false){
 const found=lookup(q);
 $('hits').textContent=(only?'':$('hits').textContent+' · ')+found.length+' articles';
 if(found.length){
  const exists=choices.querySelector('button');
  if(!exists)choices.innerHTML='';
  const html=found.slice(0,45).map(i=>btn('article',docs[i].name,i,dir(docs[i]).split('/').slice(-1)[0])).join('');
  choices.insertAdjacentHTML('beforeend',html);
  if(found.length>45)choices.insertAdjacentHTML('beforeend',btn('query','All article results',q))
 }
}
function inline(s,d){
 return s.split(/(\[\[[^\]]+\]\])/g).map((v,j)=>{
  if(!(j%2))return esc(v).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');
  const [raw,alias]=v.slice(2,-2).split('|'),key=raw.split('#')[0],i=d.links[key];
  const name=alias||raw.split('/').at(-1);
  if(i==null||i<0)return unresolvedButton(d,key,name);
  return '<button class="jump" data-act="article" data-arg="'+i+'">'+esc(name)+'</button>'
 }).join('')
}
function renderNote(d){
 let s='',table=false;
 for(let t of d.text.split('\n')){
  t=t.trim();if(!t)continue;
  if(t.startsWith('|')){
   if(!table)s+='<div class="table"><table>';
   table=true;if(/^\|[-: |]+$/.test(t))continue;
   const cells=t.replace(/^\|+|\|+$/g,'').replace(/\[\[[^\]]+\]\]/g,m=>m.replaceAll('|','⁞')).split('|');
   s+='<tr>'+cells.map(c=>'<td>'+inline(c.replaceAll('⁞','|'),d)+'</td>').join('')+'</tr>';continue
  }
  if(table){table=false;s+='</table></div>'}
  if(t.startsWith('# ' )||t==='---'||t.startsWith('! [['))continue;
  if(t.startsWith('##'))s+='<h3>'+inline(t.replace(/^#+ */,''),d)+'</h3>';
  else s+='<p'+(t.startsWith('>')?' class="quote"':'')+'>'+inline(t.replace(/^> */,'').replace(/^- /,'• '),d)+'</p>'
 }
 return s+(table?'</table></div>':'')
}
const summaryList=(title,rows)=>rows.length?'<details><summary>'+esc(title)+' · '+rows.length+'</summary>'+rows.join('')+'</details>':'';
function placeCard(k){
 const b=meta(k),d=toDoc(k),id=parts[k].id;
 const focus=topicDocs(k);
 return (b.layer!=='Surface'?note('Sky nation · '+b.layer)+(eth.has(k)?btn('place','Orion below',orion):note('Ground ownership unverified.')):'')+
 (k===orion?btn('cluster','Ethimas above Orion','eth')+btn('lift','Take the Sky Elevator','up'):'')+
 (id==='ryarion'?btn('lift','Descend to Allnight','down'):'')+
 (id==='grimmel-republic'?btn('pilot','Explore the Grimmel survey'):'')+
 themeEvidence(b.doc,focus)+
 (b.rank?note(b.rank+(parts[k].empire==='documented'?' · Erisian Empire · Hermes Kennensbach':'')):'')+
 (d?btn('article','Read '+d.name,b.doc,b.stub?'Stub':'Vault')+summaryList('Linked lore',related(b.doc).map(docBtn)):btn('query','Find related lore',parts[k].name))+
 peopleAt(b.doc)+timelineLinks(b.doc)+summaryList('Shared borders',b.adj.map(i=>btn('place',parts[i].name,i)))+
 (parts[k].empire?btn('empire','Explore imperial institutions'):'')+btn('estate','Political hierarchy',parts[k].nation)+btn('inspectPoint','Ownership at reference pin',k)+btn('horizon','Local sky','p'+k,'Reference pin')+btn('tripFrom','Travel from here',k)+(sky.has(k)?'':btn('addStop','Add to route','p'+k))
}
views.article=arg=>{
 const i=+arg,d=docs[i];if(!d)return ['Unresolved article',note('No unique article found.')];
 const markers=anchors.filter(a=>a[0]===i);
 const refs=related(i);
 return [d.name,note(dir(d))+articleTools(i)+areaKeys.filter(n=>areaDoc(n)===i).map(n=>btn('area','World map · '+areaName(n),n)).join('')+(d.places||[]).map(k=>btn('place','Locate '+parts[k].name,k)).join('')+
 markers.map(a=>btn('anchor','World label · '+a[3],anchors.indexOf(a))).join('')+
 peopleAt(i)+timelineLinks(i)+(d.name==='Allnight Capital'?btn('lift','Ride to Ryarion','up'):'')+
 (d.name==='Ryarion'?btn('lift','Ride to Allnight','down'):'')+
 (d.name==='Grimmel Republic'?btn('pilot','Open local survey'):'')+
 (d.name==='Erisian Empire'?btn('empire','Imperial administration'):'')+
 (d.path.includes('/Characters/')||d.path.includes('/Families/')?btn('person','Open profile',i):'')+
 (refs.some(j=>docs[j].places||docs[j].world)?btn('relations','Map linked territories',i):'')+
 '<div class="reading">'+Object.entries(d.fields).map(([k,v])=>'<p><b>'+esc(k)+'</b> · '+inline(v,d)+'</p>').join('')+renderNote(d)+'</div>'+
 cap('References')+summaryList('Cited by',d.back.map(docBtn))+summaryList('Related articles',refs.map(docBtn))+note(d.path+' · '+d.uid)]
};
actions.query=q=>{libraryQuery=q;libraryFilter='';readScope='all';openView('library')};
views.library=()=>['Encyclopedia','<input type="search" placeholder="Title, alias or article text" id="libSearch" aria-label="Search articles" value="'+esc(libraryQuery)+'">'+
 combo('category','Collection',[['','All collections'],...[...new Set(docs.map(d=>d.cat))].sort().map(t=>[t,t])],libraryFilter)+combo('readScope','Include',[['all','All articles'],['title','Titles and aliases'],['placed','Mapped articles'],['star','Saved articles'],['cases','Articles needing link review']],readScope)+
 bar(btn('readingList','Reading list'),btn('cases','Link review'))+'<div id="libList"></div>',()=>{
 let count=50;
 function show(){
  const q=normal(libraryQuery),placed=new Set([...areaKeys.map(areaDoc),...anchors.map(a=>a[0])]);
  const found=lookup(libraryQuery,libraryFilter).filter(i=>{
   const d=docs[i];return readScope==='all'||readScope==='title'&&(findIndex[i].name.includes(q)||d.alias.some(v=>normal(v).includes(q)))||readScope==='placed'&&(d.places||placed.has(i))||readScope==='star'&&shelf.stars.includes(d.uid)||readScope==='cases'&&Object.keys(d.links).some(key=>d.links[key]<0&&privateTarget({source:d.uid,key})<0)
  });
  const local=!libraryFilter&&['all','placed','title'].includes(readScope)?Studio.entries12(q,readScope):[];
  const additions=local.length?cap('Local atlas · '+local.length)+local.map(a=>btn('sRecord',a.name,a.id,'Nation')).join(''):'';
  $('libList').innerHTML=additions+note(found.length+' articles')+found.slice(0,count).map(i=>shelfHit(i,q)).join('')+(found.length>count?'<button class="wide" id="more">Load more</button>':'');
  if($('more'))$('more').onclick=()=>{count+=50;show()}
 }
 $('libSearch').oninput=e=>{libraryQuery=e.target.value;count=50;show()};
 $('readScope').onchange=e=>{readScope=e.target.value;count=50;show()};$('category').onchange=e=>{libraryFilter=e.target.value;count=50;show()};show()
}];
const modes={political:'Political',hierarchy:'Political hierarchy',imperial:'Imperial',admin:'Administrative',domain:'Direct rule',faith:'Religious',culture:'Cultural',species:'Species',tongue:'Linguistic',economy:'Economic',trade:'Trade',terrain:'Terrain',magic:'Magical',history:'Historical',colony:'Colonial',roads:'Infrastructure',ocean:'Waters',stars:'Astronomical',world:'World labels',lettering:'Original lettering',links:'Connections'};
const tags={faith:/^World\/Religions\//,culture:/^World\/Culture\//,species:/^World\/Species\//,tongue:/\/Languages\//,economy:/^World\/Economy,/,magic:/magic|metrak|sky islands?|mage|vortex|the groom/i,roads:/\/Roads\/|\/Ships\/|Sky Elevator|\/Buildings\//,colony:/\/Outposts\/|\(colony\)|colonial|colonies/i};
const palette=['#edc675','#76cfc3','#e59180','#99b8ed','#cad58c','#dba4d3','#edaa66'];
let rankFilter='';
const rankOf=k=>meta(k).rank||'Unclassified';
const ranks=[...new Set(regions.map(rankOf))].sort();
const anchors=book.anchors.slice();
for(const [t,u,v]of [['Venner Sea',4610,1540],['Eris Sea',4900,1525],['The Groom',2940,2155]])if(docId(t)>=0&&!anchors.some(a=>a[0]===docId(t)))anchors.push([docId(t),u,v,t,'Regional approximation']);
function indexTags(){
 for(const [name,rule]of Object.entries(tags)){
  const table=new Map();
  for(const k of regions){
   const i=meta(k).doc;if(i<0)continue;
   for(const j of related(i))if(rule.test(docs[j].path)){
    if(!table.has(j))table.set(j,[]);table.get(j).push(k)
   }
  }
  tagged.set(name,table)
 }
}
const topicDocs=k=>[...tagged.get(mode)||[]].filter(([j,ks])=>ks.includes(k)&&(subject<0||subject===j||compareSubject===j)).map(([j])=>j);
function modeStatus(){
 if(mode==='hierarchy')return council.id?estateName(council.id)+' · grouped holdings':'Political hierarchy · imperial status';
 if(tags[mode]&&compareSubject>=0)return 'Gold · '+docs[subject].name+' / Teal · '+docs[compareSubject].name+' / Lilac · both';
 if(tags[mode])return (subject>=0?docs[subject].name:modes[mode])+' · highlighted mentions only';
 return {domain:'Kennberg · documented personal domain',links:'Linked places · references only',admin:rankFilter||'Ranks · grey is unknown',ocean:'Sea labels · approximate',world:'Wonderdraft labels · approximate',terrain:'Survey art · political pigments muted',trade:'Schematic routes',stars:'Illustrative sky · no ephemeris'}[mode]||''
}
function paintLens(list){
 if(!tags[mode]&&!['links','admin','domain','hierarchy'].includes(mode))return;
 for(const [k,p]of list){
  if(projected(k)!==k)continue;
  if(mode==='hierarchy'){
   const [yes,fill]=estatePaint(k);base.fillStyle=fill;base.fill(p,'evenodd');
   base.strokeStyle=yes?'#ffe8bf':'#23414c';base.lineWidth=yes?1.3:.6;base.stroke(p);continue
  }
  const hit=mode==='domain'?k===keys.kennberg:mode==='links'?linkedPlaces.includes(k):mode==='admin'?rankFilter?rankOf(k)===rankFilter:!!meta(k).rank:topicDocs(k).length;
  base.fillStyle=tags[mode]?topicColor(topicDocs(k)):hit?(mode==='admin'?rankColor(rankOf(k))+'df':'#ffcf68bc'):'#132b3bc4';
  base.fill(p,'evenodd');
  base.strokeStyle=hit?'#ffe9b8':'#203e44';base.lineWidth=hit?1.4:.65;base.stroke(p)
 }
}
const rankColor=r=>r==='Unclassified'?'#647481':palette[ranks.indexOf(r)%palette.length];
let linkedPlaces=[];
function drawThemes(){
 if(mode==='hierarchy'&&council.id&&!selected){
  for(const k of holdingGroups.get(council.id))if(projected(k)===k)ticket(mark(k),parts[k].name,'place',k)
 }
 if(mode==='magic'&&subject<0&&strata==='combined'){
   const [a,b]=screen([2940,2155]),r=lim(z*80,10,150);
   const g=base.createRadialGradient(a,b,0,a,b,r);g.addColorStop(0,'#eeaa77');g.addColorStop(.23,'#be4036b5');g.addColorStop(1,'#90213200');
   base.save();base.fillStyle=g;base.fillRect(a-r,b-r,r*2,r*2);
   base.beginPath();for(let q=0;q<18;q+=.15)base.lineTo(a+Math.cos(q)*q*r/21,b+Math.sin(q)*q*r/22);
   base.strokeStyle='#ffdfa997';base.lineWidth=1.5;base.stroke();base.restore()
  }
 if(mode==='terrain'){base.save();base.globalCompositeOperation='saturation';base.fillStyle='#5c6464cd';base.fillRect(0,0,W,H);base.restore()}
 if(['world','ocean','colony','roads','magic','links'].includes(mode)&&strata==='combined'){
  for(const [n,u,v,t] of anchors){
   if(mode==='ocean'&&!(/ Sea$| Ocean$|channel|the groom/i.test(t)))continue;
   if(mode==='links'&&!linkedDocs.has(n))continue;
   if(tags[mode]&&!tags[mode].test(docs[n].path)&&!(mode==='roads'&&/Cities/.test(docs[n].path)))continue;
   if(subject>=0&&tags[mode]&&n!==subject&&n!==compareSubject)continue;
   if(mode==='world'&&z<.65&&!/Ocean$/i.test(t))continue;
   ticket([u,v],docs[n].name,'article',n,'#b7e5eb')
  }
 }
 if(mode==='roads'&&subject<0)drawConnections('road');
 if(mode==='trade')drawConnections('trade');
 if(mode==='links')for(const k of linkedPlaces)if(earth.shapes[k]&&projected(k)===k)ticket(mark(k),parts[k].name,'place',k);
}
let linkedDocs=new Set();
function mapLinks(i){
 linkedDocs=new Set([i,...related(i)]);
 linkedPlaces=[...new Set([...linkedDocs].flatMap(j=>docs[j].places||[]))].filter(k=>earth.shapes[k]);
 setMode('links');setStrata('combined');const places=[...linkedPlaces.map(mark),...areaKeys.filter(n=>linkedDocs.has(areaDoc(n))).map(n=>areas[n].pin)];if(places.length)frame(places)
}
actions.relations=i=>mapLinks(+i);
actions.anchor=n=>{const [i,u,v]=anchors[n];setMode('world');setStrata('combined');openView('article',i);glide(u,v,fit*18)};
function setMode(name){
 if(name!=='trade')trip=null;
 if(name!=='stars')animateSky=false;
 if(name==='hierarchy'&&mode!=='hierarchy')council=emptyCouncil();
 mode=name;subject=compareSubject=-1;rankFilter='';changeEmpire(name==='imperial');$('lens').textContent=modes[mode];requestPaint()
}
actions.mode=v=>{
 if(mode!==v||!tags[v])setMode(v);
 if(tags[v]||['world','ocean','trade','domain','hierarchy'].includes(v))setStrata('combined');
 if(v==='hierarchy')openView('hierarchy');else if(v==='lettering')actions.lettering();else if(v==='history')openView('epochs');else if(v==='stars')openView('cosmos');else if(v==='imperial')openView('empire');
 else if(v==='trade')openView('journey');else if(v==='political')closePanel();else openView('modeInfo',v)
};
views.lenses=()=>['Map modes',btn('past','Historical atlas','','Compare maps')+note('The camera stays in place. Gold in a subject view means a direct article connection. Grey leaves the question open.')+
 Object.entries(modes).filter(([m])=>m!=='links').map(([m,s])=>btn('mode',s,m,m===mode?'Active':'')).join('')];
views.modeInfo=v=>{
 if(mode!==v)setMode(v);
 let body=btn('lenses','Change map mode')+note(modeStatus());
 const table=tagged.get(v);
 if(table){
  const joined=new Map(table);for(const [j,areas]of worldTopics.get(v)||[])joined.set(j,[...joined.get(j)||[],...areas]);
  const rows=[...joined].sort((a,b)=>b[1].length-a[1].length);
  body+=themeReport(rows)
 }
 if(v==='domain')body+=note('The Erisian Empire article identifies the Archduchy of the Kennberg as the personal domain of Hermes Kennensbach. Grey leaves the degree of central control open.')+btn('place','Locate Kennberg',keys.kennberg)+readBtn('Erisian Empire');
 if(v==='admin')body+=combo('rank','Show rank',[['','All ranks'],...ranks.map(t=>[t,t])],rankFilter)+ranks.map(r=>summaryList(r,regions.filter(k=>rankOf(k)===r).map(k=>btn('place',parts[k].name,k))).replace('<summary>','<summary><span style="color:'+rankColor(r)+'">● </span>')).join('');
 if(v==='ocean'||v==='world')body+=note('Markers come from label positions. The Venner Sea and Groom use regional estimates. No water boundaries are inferred.')+
 anchors.map(([i,u,w,t],n)=>v==='world'||/ Sea$| Ocean$|channel|the groom/i.test(t)?btn('anchor',docs[i].name,n,'Locate')+ (v==='ocean'?docBtn(i):''):'').join('');
 if(v==='magic')body+=readBtn('The Groom')+btn('groom','Locate the vortex');
 if(v==='terrain')body+=note('Original relief and water remain visible at artwork scales. A height field has yet to be surveyed.');
 return [modes[v],body,()=>{
  if($('subject'))$('subject').onchange=e=>{subject=+e.target.value;if(subject<0||subject===compareSubject)compareSubject=-1;refresh()};
  if($('compareSubject'))$('compareSubject').onchange=e=>{compareSubject=+e.target.value;refresh()};
  if($('rank'))$('rank').onchange=e=>{rankFilter=e.target.value;refresh()}
 }]
};
views.empire=()=>['Erisian Empire',note('597 AGD · Emperor Hermes Kennensbach')+
 '<p>Countism gives regional lords their own revenues and considerable independence. Imperial membership alone tells us little about direct rule.</p>'+
 btn('hierarchy','Political hierarchy')+btn('gold',imperial?'Hide gold overlay':'Show gold overlay')+readBtn('Erisian Empire')+readBtn('Countism')+readBtn('Hermes Kennensbach')+readBtn('Erisian church')+btn('mode','Inspect ranks','admin')+btn('mode','Personal domain','domain')+btn('mode','Ecclesiastical references','faith')+
 note('Gold indicates documented affiliation. Hatched members are inferred. Direct authority, privileges and centralization require individual evidence.')+
 ['documented','inferred','draft'].map(t=>summaryList(t==='documented'?'Documented':t==='draft'?'Draft memberships':'Inferred',regions.filter(k=>parts[k].empire===t).map(k=>btn('place',parts[k].name,k,rankOf(k))))).join('')];
actions.gold=()=>{setMode(imperial?'political':'imperial');refresh()};

actions.groom=()=>{subject=-1;setMode('magic');setStrata('combined');openView('article',docId('The Groom'));glide(2940,2155,fit*8)};
