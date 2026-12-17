// World reference polygons preserve the regional mesh and live in their
// own ID space. A label in a polygon is evidence, not a grant of sovereignty.
const globe=atlas.world, areas=globe.areas, areaKeys=Object.keys(areas).map(Number);
const worldKey='geor.world.cards.v1';
const outer=globe.sheets[0],margin=globe.sheets[1];
let cards=Object.create(null),areaHot=0,areaOpen=0,areaFilter='all',areaTerm='',worldNames=true,worldStored=true;
const hasArea=n=>Object.hasOwn(areas,n);
const eligibleWorld=()=>strata!=='sky'&&strata!=='below'&&mode!=='stars';
const evidence=n=>book.world[n];
const card=n=>cards[areas[n].id];
// Owner rulings from src/world_owners.py: a nation and its colonies share one
// colour on the world map. Lettering-based names stay marked unconfirmed.
const worldOwners=atlas.worldOwners||{};
const areaById=new Map(areaKeys.map(n=>[areas[n].id,n]));
const ownerOf=n=>worldOwners[areas[n].id];
const pathDoc=new Map(docs.map((d,i)=>[d.path,i]));
const ownerDoc=n=>{const o=ownerOf(n);if(!o)return -1;return pathDoc.get(o.holding)??pathDoc.get(o.article)??pathDoc.get(o.proposal)??-1};
const areaDoc=n=>card(n)?.article!==undefined?(byUid[card(n).article]??-1):evidence(n).doc>=0?evidence(n).doc:ownerDoc(n);
const rawTexts=n=>areas[n].labels.map(j=>globe.labels[j][0]).filter(t=>t.length>1);
const kinIndex=new Map();
for(const n of areaKeys){const a=ownerOf(n)?.article;if(a){if(!kinIndex.has(a))kinIndex.set(a,[]);kinIndex.get(a).push(n)}}
const kin=n=>kinIndex.get(ownerOf(n)?.article)||[n];
const ownerNation=n=>{const k=ownerOf(n)?.nation;return k&&Object.hasOwn(keys,k)?k:null};
const nationAreas=nation=>areaKeys.filter(n=>ownerOf(n)?.nation===nation);
function areaName(n){
 const words=rawTexts(n);
 return card(n)?.name||ownerOf(n)?.name||(words.length===1?words[0]:'Area '+areas[n].id.toUpperCase())
}
function ownerLine(n){
 const o=ownerOf(n);if(!o||card(n)?.name)return '';
 if(o.owner)return normal(o.owner)===normal(areaName(n))?'':o.owner;
 return o.basis==='ruling'?'':'Name from nearby lettering · unconfirmed'
}
function sourceStatus(n){
 const c=card(n);if(c?.confirmed)return 'Reviewed locally';
 if(c?.name||c?.article!=null)return 'Local draft';
 const o=ownerOf(n);
 if(o?.basis==='ruling')return 'Owner ruling';
 if(o?.basis==='printed')return 'Printed on the world map';
 if(o&&evidence(n).state!=='Exact nation title')return o.owner?'Same map colour as '+o.owner:'Unconfirmed name';
 return evidence(n).state
}
const areaFill=n=>{const k=ownerNation(n);return k?parts[keys[k]].fill:areas[n].fill};
const areaBtn=n=>btn('area',areaName(n),n,areas[n].id.toUpperCase()+' · '+sourceStatus(n));
function readCards(input){
 const accepted=Object.create(null);
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid register');
 const ids=new Set(areaKeys.map(n=>areas[n].id));
 for(const [k,v]of Object.entries(input)){
  if(!ids.has(k)||!v||typeof v.name!=='string'||typeof v.notes!=='string'||v.name.length>140||v.notes.length>20000||v.article!=null&&typeof v.article!=='string')throw Error('Unknown area or oversized data');
  accepted[k]={name:v.name,notes:v.notes,confirmed:v.confirmed===true};
  if(typeof v.article==='string')accepted[k].article=v.article
 }
 return accepted
}
function saveWorld(){
 try{localStorage.setItem(worldKey,JSON.stringify(cards));worldStored=true}catch{worldStored=false}
 requestPaint()
}
function initWorld(){
 for(const m of globe.sheets)prepare(m)
 try{cards=readCards(JSON.parse(localStorage.getItem(worldKey)||'{}'))}catch{worldStored=false}
 indexWorld()
}
const worldTopics=new Map();
function indexWorld(){
 historyMarkers=null;
 worldTopics.clear();
 for(const k of areaKeys){
  const i=areaDoc(k);if(i<0)continue;
  const rel=related(i);
  for(const [name,rule]of Object.entries(tags)){
   if(!worldTopics.has(name))worldTopics.set(name,new Map());
   const table=worldTopics.get(name);
   for(const j of rel)if(rule.test(docs[j].path)){
    if(!table.has(j))table.set(j,[]);table.get(j).push(k)
   }
  }
 }
}
const areaTopics=k=>[...worldTopics.get(mode)||[]].filter(([i,keys])=>keys.includes(k)&&(subject<0||i===subject||i===compareSubject)).map(([i])=>i);
// Use the same continuous edge at both resolutions. Only the half-cell
// at the edge of the inset is stretched to meet the high resolution plate.
const bx=ox+earth.w*ux,by=oy+earth.h*uy;
function worldAt(u,v){
 if(!eligibleWorld()||v<0||v>=PH)return 0;
 u=wrap(u);
 const inside=u>=ox&&u<bx&&v>=oy&&v<by;
 const m=inside?margin:outer;
 const i=inside?(u-ox)/ux:u,j=inside?(v-oy)/uy:v;
 if(inside&&rawOwner(i,j))return 0;
 const k=owner(m,i,j);
 if(z<=(inside?12:1.4))return k;
 if(k&&contains(areas[k],u,v))return k;
 for(const a of areaKeys)if(k!==a&&contains(areas[a],u,v))return a;
 return 0
}
function chartPath(s,X,Y,A,B){
 const [a,b,c,d]=s.box;
 const left=(-15-X)/A,right=(W+15-X)/A,top=(-15-Y)/B,bottom=(H+15-Y)/B;
 if(a>right||b>bottom||c<left||d<top)return null;
 const p=new Path2D();
 if(A<8){p.addPath(s.path??=new Path2D(s.d),{a:A,b:0,c:0,d:B,e:X,f:Y});return p}
 for(let r of rings(s)){
  if(a<left)r=cut(r,0,left,1);if(c>right)r=cut(r,0,right,-1);
  if(b<top)r=cut(r,1,top,1);if(d>bottom)r=cut(r,1,bottom,-1);
  if(r.length<3)continue;
  p.moveTo(X+A*r[0][0],Y+B*r[0][1]);
  for(let q=1;q<r.length;q++)p.lineTo(X+A*r[q][0],Y+B*r[q][1]);
  p.closePath()
 }
 return p
}
function areaPaths(fn,only=0){
 const list=Array.isArray(only)?only:only?[only]:areaKeys;
 copies(left=>{
  for(const n of list){
   const p=chartPath(areas[n],left,y,z,z);
   if(p)fn(n,p)
  }
 })
}
function worldBase(){
 if(!eligibleWorld())return;
 const lens=tags[mode]||mode==='links'||mode==='domain'||mode==='admin';
 const lines=[];
 if(z>1.4||lens)areaPaths((n,p)=>{
  const alpha=lim((z-1.4)/3,0,1);
  if(alpha===0&&!lens)return;
  base.save();
  if(alpha>0){
   base.globalAlpha=alpha;base.fillStyle=areaFill(n);base.fill(p,'evenodd');
   if(imperial){base.fillStyle='#071f30a1';base.fill(p,'evenodd')}
  }
  if(lens){
   const highlight=mode==='links'?linkedDocs.has(areaDoc(n)):areaTopics(n).length;
   base.globalAlpha=1;base.fillStyle=tags[mode]?topicColor(areaTopics(n)):highlight?'#ffcf68bc':'#132b3bb0';base.fill(p,'evenodd')
  }
  base.restore();lines.push([p,lens?1:alpha])
 });
 base.save();base.strokeStyle='#392f24cf';base.lineWidth=1.03;
 for(const [p,alpha]of lines){base.globalAlpha=alpha;base.stroke(p)}
 base.restore();
 if(!Studio.original()||!worldNames||view==='w'||mode!=='political'||z>250)return;
 // Titles placed and sized at build time (src/title_layout.py), in map units
 // like the painted Central Erisdar lettering, so they scale with the map.
 const used=[];base.save();
 for(const t of worldTitles){
  const n=areaById.get(t.id);if(n===undefined)continue;
  if(page==='whereabouts')continue;
  const renamed=card(n)?.name,size=t.size*z;
  if(size<5.5)continue;
  const lines=renamed?[renamed.toLocaleUpperCase()]:t.lines;
  base.font=size+'px Aladin,Georgia,serif';
  if('letterSpacing' in base)base.letterSpacing=(size*.08).toFixed(1)+'px';
  let wide=Math.max(...lines.map(l=>base.measureText(l).width)),scale=1;
  if(renamed){const room=Math.max(...t.lines.map(l=>base.measureText(l).width));if(wide>room)scale=room/wide}
  const s2=size*scale,[a,b]=screen([t.x,t.y]),half=wide*scale/2,tall=s2*(.5+.51*(lines.length-1));
  if(s2<5.5||a+half<0||a-half>W||b+tall<0||b-tall>H||half>W*1.2)continue;
  if(used.some(([l,tp,r,d])=>l<a+half&&r>a-half&&tp<b+tall&&d>b-tall))continue;
  used.push([a-half,b-tall,a+half,b+tall]);
  base.font=s2+'px Aladin,Georgia,serif';
  titleText(base,lines,a,b,s2)
 }
 base.restore()
}
// Titles follow the Central Erisdar lettering: Aladin, black ink, letterspaced.
const worldTitles=atlas.worldTitles||[];
function titleText(ctx,label,a,b,size){
 ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
 if('letterSpacing' in ctx)ctx.letterSpacing=(size*.08).toFixed(1)+'px';
 const lines=Array.isArray(label)?label:label.split('\n'),step=size*1.02,top=b-(lines.length-1)*step/2;
 ctx.lineJoin='round';ctx.lineWidth=Math.max(1.5,size*.11);ctx.strokeStyle='rgba(244,234,204,.32)';
 lines.forEach((t,i)=>ctx.strokeText(t,a,top+i*step));
 ctx.fillStyle='#14110d';lines.forEach((t,i)=>ctx.fillText(t,a,top+i*step));
 ctx.restore()
}
// Regional titles moved off the edge of provisional extensions (src/relabel.py).
function drawRelabels(X,Y,A,B,alpha){
 const list=atlas.relabels||[];if(!list.length||alpha<=0)return;
 base.save();base.globalAlpha=alpha;
 for(const r of list){
  const size=r.size*A;if(size<5)continue;
  const a=X+(r.x+.5)*A,b=Y+(r.y+.5)*B;
  if(a<-size*8||a>W+size*8||b<-size*3||b>H+size*3)continue;
  base.font=size+'px Aladin,Georgia,serif';titleText(base,r.lines||r.text.toLocaleUpperCase(),a,b,size)
 }
 base.restore()
}
if(document.fonts)document.fonts.load('40px Aladin').then(()=>{dirty=true;requestPaint()}).catch(()=>{});
function worldOutline(n,hot,boost,family=true,only=null){
 if(!n||!eligibleWorld())return;
 // A colony lights up with every piece of its owner, the homeland included.
 const nation=family&&ownerNation(n);
 if(nation&&view!=='w')drawFocus(over,keys[nation],hot,boost);
 over.save();
 areaPaths((k,p)=>{
  over.fillStyle=hot?'rgba(255,245,198,'+(.12+boost*.13)+')':'#fdd16c2b';over.fill(p,'evenodd');
  over.lineWidth=4;over.strokeStyle='#1c271fbb';over.stroke(p);
  over.lineWidth=(hot?1.7:2.4)+boost*.9;over.strokeStyle=hot?'#fff4c2':'#ffca62';over.stroke(p)
 },only||(family?kin(n):n));over.restore()
}
// Regional selection or hover: outline the nation's overseas pieces too.
function colonyOutline(k,hot,boost){
 if(!k||!eligibleWorld())return;
 const list=nationAreas(parts[k]?.nation);
 if(list.length)worldOutline(list[0],hot,boost,false,list)
}
function overseasBlock(nation){
 const list=nationAreas(nation);
 if(!list.length)return '';
 const seen=new Set(),rows=[];
 for(const n of list.toSorted((a,b)=>areas[b].radius-areas[a].radius)){const t=areaName(n);if(!seen.has(t)){seen.add(t);rows.push(btn('area',t,n,'World map'))}}
 return '<div class="block"><h3>Overseas holdings</h3><p>Pieces painted in this nation’s colour on the world map.</p>'+rows.join('')+'</div>'
}
function externalHover(a,b){
 if(!eligibleWorld()||draftVisible&&drafts.length&&draftAt(coordinates(a,b)))return false;
 const n=worldAt(...coordinates(a,b));
 if(!n){if(areaHot)clearHover();return false}
 if(n!==areaHot){clearHover();areaHot=n;flash=performance.now();requestPaint(false)}
 ink.style.cursor='pointer';
 const tip=$('tooltip');
 tip.innerHTML=view==='w'?'Explore this region<small>Click to zoom</small>':esc(areaName(n))+(ownerLine(n)?'<small>'+esc(ownerLine(n))+'</small>':'<small>'+esc(sourceStatus(n))+' · World map</small>');
 tip.hidden=false;tip.style.left=lim(a+15,6,W-tip.offsetWidth-5)+'px';tip.style.top=lim(b-tip.offsetHeight-14,5,H-tip.offsetHeight-4)+'px';
 return true
}
function areaJump(n,record=true,at){
 if(!hasArea(n))return;
 if(!eligibleWorld())setStrata('combined');
 if(record)openView('area',String(n));else closePanel();
 const [l,t,r,b]=areas[n].box;
 const pos=at||areas[n].pin;
 glide(...pos,lim(Math.min(W*.63/Math.max(r-l,1),H*.62/Math.max(b-t,1)),fit*6,fit*200))
}
function externalClick(xy){
 const n=worldAt(...xy);if(!n)return false;
 if(view==='w')areaJump(n,false,xy);else openView('area',String(n));
 return true
}
function worldMatches(q){
 const term=normal(q).replace(/^wd\s*(\d{1,3})$/,(_,id)=>'wd '+id.padStart(3,'0'));
 const matches=[];
 for(const n of areaKeys){
  const title=areaName(n),name=normal(title),id=normal(areas[n].id);
  const aliases=normal([ownerOf(n)?.name,ownerOf(n)?.owner,...rawTexts(n),docs[areaDoc(n)]?.name].join(' '));
  const score=!term||name===term||id===term?0:name.startsWith(term)?1:name.includes(term)?2:id.includes(term)||aliases.includes(term)?3:4;
  if(score<4)matches.push({n,title,score})
 }
 return matches.sort((a,b)=>a.score-b.score||a.title.localeCompare(b.title)).map(r=>r.n)
}
actions.allWorldResults=q=>{areaFilter='all';areaTerm=q;openView('areas')};
function worldSearch(q,only=false){
 const list=worldMatches(q);
 if(!list.length)return;
 if(!choices.querySelector('button'))choices.innerHTML='';
 $('hits').textContent=(only?'':$('hits').textContent+' · ')+list.length+' world areas';
 const more=list.length>35?btn('allWorldResults','All '+list.length+' world areas',q):'';
 choices.insertAdjacentHTML('beforeend',list.slice(0,35).map(areaBtn).join('')+more)
}
const showAreaList=()=>{
 const list=worldMatches(areaTerm).filter(n=>areaFilter==='all'||areaFilter==='matched'&&areaDoc(n)>=0||areaFilter==='unlinked'&&areaDoc(n)<0||areaFilter==='pending'&&!card(n)?.confirmed||areaFilter==='edited'&&card(n));
 $('areaList').innerHTML=note(list.length+' areas')+list.map(areaBtn).join('')
};
views.areas=()=>['World register',note(areaKeys.length+' areas from Wonderdraft. At Worldwide, click a region to zoom. At closer levels click land to inspect its source and record.')+
 btn('lettering','Inspect source lettering','',globe.labels.length+' labels')+btn('toggleWorld',worldNames?'Hide world lettering':'Show world lettering')+
 bar(btn('backup','Backup'),btn('sample','Tour a country'))+
 combo('areaFilter','Show',[['all','All areas'],['matched','With a linked article'],['unlinked','Without a linked article'],['pending','Waiting for review'],['edited','My records']],areaFilter)+
 inp('areaTerm','Search names or source IDs',areaTerm,'search')+'<div id="areaList"></div>',()=>{
 $('areaFilter').onchange=e=>{areaFilter=e.target.value;showAreaList()};
 $('areaTerm').oninput=e=>{areaTerm=e.target.value;showAreaList()};showAreaList()
}];
views.area=id=>{
 const n=+id,p=areas[n],d=areaDoc(n),c=card(n)||{},ev=evidence(n),texts=rawTexts(n),o=ownerOf(n),nation=ownerNation(n);
 const adjacent=(p.neighbors||[]).map(areaBtn);
 const worldLinks=docs.map(d=>[d.uid,d.name+' · '+dir(d)]).sort((a,b)=>a[1].localeCompare(b[1]));
 if(c.article&&!Object.hasOwn(byUid,c.article))worldLinks.unshift([c.article,'Article unavailable · keep link']);
 return [areaName(n),note(p.id.toUpperCase()+' · '+sourceStatus(n))+
 bar(btn('area','Locate',n),btn('horizon','Local sky','w'+n),btn('areas','Register'))+btn('mold','Generate mold','w'+n,'Blank region in the Mold Editor')+
 (o?.owner?cap('Held by '+o.owner)+note(o.note+'.'+(kin(n).length>1?' '+kin(n).length+' world pieces share this owner.':''))+(nation?btn('place',parts[keys[nation]].name,keys[nation],'Homeland'):''):o?note(o.note+'. Confirm the owner before relying on it.'):'')+
 (d>=0?docBtn(d)+peopleAt(d)+timelineLinks(d)+summaryList('Other areas linked to this article',areaKeys.filter(j=>j!==n&&areaDoc(j)===d).map(areaBtn)):note('No unique linked nation.'))+
 (ev.state==='Spelling candidate'?note('The linked title differs from the source. Confirm its identity before treating it as canonical.'):'')+
 themeEvidence(d,areaTopics(n))+
 cap('Map evidence')+note(texts.length?'Printed inside · '+texts.join(' / '):'No label center falls inside the source polygon.')+
 note('Coarse world boundary. This footprint is part of the 597 AGD drawing. Label placement alone does not establish ownership.')+
 summaryList('Nearby lettering · unconfirmed',ev.near.map(([distance,i])=>btn('compare',globe.labels[i][0],i,Math.round(distance*kmUnit)+' km')))+
 btn('endCompare','Clear label guide')+summaryList('Shared edges',adjacent)+btn('worldTrip','Travel from here',n)+btn('addStop','Add to route','w'+n)+
 cap('My record')+note('Save edits before opening another record.')+inp('localName','Display name',c.name??'')+
 combo('worldArticle','Article',[['auto','Use source match'],['','No linked article'],...worldLinks],c.article??'auto')+
 '<label class="field">Notes<textarea id="localNotes" rows="4" maxlength="20000">'+esc(c.notes||'')+'</textarea></label>'+
 '<label class="checkrow"><input id="confirmed" type="checkbox" '+(c.confirmed?'checked':'')+'> I reviewed this identification</label>'+
 btn('saveCard','Save record',n)+note(worldStored?'Changes stay on this device. Use Backup before moving the atlas.':'Storage unavailable. Export a backup before leaving.')+
 (card(n)?btn('removeCard','Restore source match',n):'')+btn('backup','Backup & restore'),()=>{
 areaOpen=n;$('localName').maxLength=140
 }]
};
Object.assign(actions,{
 area:n=>areaJump(+n),toggleWorld:()=>{worldNames=!worldNames;refresh()},
 sample:()=>areaJump(areaKeys.find(k=>docs[areaDoc(k)]?.name==='Moonfang Dominion')||areaKeys[0]),
 saveCard:n=>{
  const v={name:$('localName').value.trim().slice(0,140),notes:$('localNotes').value.slice(0,20000),confirmed:$('confirmed').checked};
  if($('worldArticle').value!=='auto')v.article=$('worldArticle').value;
  cards[areas[n].id]=v;saveWorld();indexWorld();refresh()
 },
 removeCard:n=>{if(confirm('Remove your local identification and notes for this area?')){delete cards[areas[n].id];saveWorld();indexWorld();refresh()}},
 worldTrip:n=>{departure='w'+n;trip=null;openView('journey')}
});
// Display the original positions when the owner wants to check a label.
// The guide line is a comparison aid and never updates the identification.
let compared=-1,sourceTerm='';
function drawOriginal(){
 if(!eligibleWorld())return;
 if(areaOpen&&compared>=0){
  const [name,u,v]=globe.labels[compared];
  strokePath([areas[areaOpen].pin,[u,v]],'#ffd18a');
  ticket([u,v],name,'compare',compared,'#ffde97','right',true);
  return
 }
 if(mode!=='lettering')return;
 globe.labels.forEach(([title,u,v],i)=>{
  if(title.length<2||title.length>58)return;
  if(z<.6&&!/Ocean$|Kingdom|Empire/i.test(title))return;
  ticket([u,v],title,'inscription',i,'#f3ddb1')
 })
}
actions.compare=j=>{
 compared=+j;
 const [,u,v]=globe.labels[j];frame([areas[areaOpen].pin,[u,v]],fit*110);
 requestPaint()
};
actions.endCompare=()=>{compared=-1;requestPaint()};
actions.lettering=()=>{setStrata('combined');setMode('lettering');openView('sourceNames')};
views.sourceNames=()=>['Original lettering',note('372 label placements from World map Beta 0.3. A marker indicates the position of text in the source. Zoom to separate overlapping labels.')+
 btn('mode','Return to political map','political')+inp('literal','Find an inscription',sourceTerm,'search')+'<div id="sourceRows"></div>',()=>{
 const show=()=>{$('sourceRows').innerHTML=globe.labels.map(([t],i)=>normal(t).includes(normal(sourceTerm))?btn('inscription',t||'Empty label',i,'#'+i):'').join('')};
 $('literal').oninput=e=>{sourceTerm=e.target.value;show()};show()
}];
views.inscription=j=>{
 const [t,u,v]=globe.labels[j];
 const refs=areaKeys.filter(n=>areas[n].labels.includes(+j));
 const matches=docs.map((d,i)=>normal(d.name)===normal(t)&&t?i:-1).filter(i=>i>=0);
 return [t||'Empty label',note('Source label #'+j+' · '+u.toFixed(2)+' / '+v.toFixed(2))+
 (refs.length?cap('Contains the label center')+refs.map(areaBtn).join(''):note('No additional world area contains the text center. The marker may sit offshore or on a detailed regional map.'))+
 matches.map(docBtn).join('')+btn('query','Search the encyclopedia',t)+btn('sourceNames','All inscriptions'),()=>glide(u,v,fit*25)]
};
