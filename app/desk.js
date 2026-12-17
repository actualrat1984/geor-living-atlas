// All layer projections share the same world transform. Only the composite
// is baked into the old overview image. Cover that footprint in other views.
const book=atlas.book,docs=book.docs;
const eth=new Set('haebeas ryarion sylran eyinor isylver mathn'.split(' ').map(id=>keys[id]));
const sky=new Set([...eth,...'auris azura phipreph armoor zures venbell'.split(' ').map(id=>keys[id])]);
const orion=keys.orion, original=earth.shapes[orion].d;
const ground=original.split('M').filter((_,n)=>n!==2).join('M');
let strata='combined',mode='political',page='',year=597,pins=[],tool='',historyStack=[],pageArgs=[],lastPlace=0;
const chart=(u,v)=>[ox+u*ux,oy+v*uy];
const mark=k=>chart(...earth.shapes[k].pin);
const screen=([u,v])=>[x+near(u,centre()[0])*z,y+v*z];
const coordinates=(a,b)=>[wrap((a-x)/z),(b-y)/z];
const projected=k=>strata==='sky'?(sky.has(k)?k:0):strata==='surface'&&sky.has(k)?(eth.has(k)?orion:0):strata==='below'?0:k;
function setStrata(v,close=true){
 if(close&&selected&&((v==='surface'&&sky.has(selected))||(v==='sky'&&!sky.has(selected))||v==='below'))closePanel();
 strata=v;applyVertices();const s=earth.shapes[orion];
 s.d=v==='surface'?ground:original;delete s.path;delete s.loops;arms=null;
 $('stratum').textContent=names[v];clearHover();Studio.invalidate()
}
const names={combined:'Combined',surface:'Surface',sky:'Sky',below:'Underground'};
const needsGeometry=()=>strata!=='combined'||mode!=='political'||drafts.length;
function drawStrata(list,left,X,Y,A,B){
 base.save();
 if(strata==='sky'||strata==='below'){
  base.fillStyle=strata==='sky'?'#0d253cee':'#111c20fa';base.fillRect(left,y,PW*z,PH*z)
 }
 if(strata==='surface'){
  for(const [k,p] of list)if(sky.has(k)){
   base.fillStyle=base.strokeStyle=eth.has(k)?parts[orion].fill:'#778789';base.lineWidth=2;base.fill(p,'evenodd');base.stroke(p)
  }
  for(const [k,p] of list)if(k===orion){base.strokeStyle='#403e29';base.lineWidth=1.2;base.stroke(p)}
 }
 if(strata==='sky'||strata==='combined'){
  let isles=list.filter(([k])=>sky.has(k));
  if(strata==='sky'&&isles.length){
   base.shadowColor='#020e1f';base.shadowOffsetY=9;base.shadowBlur=12;
   for(const [k,p] of isles){base.fillStyle=parts[k].fill;base.fill(p,'evenodd')}
   base.shadowBlur=base.shadowOffsetY=0;
   for(const [k,p]of isles){base.fillStyle=parts[k].fill;base.fill(p,'evenodd');base.strokeStyle='#e5d39c';base.lineWidth=1.15;base.stroke(p)}
  }
 }
 paintEdits(list);paintLens(list);
 base.restore()
}
function ticket(at,title,action,arg='',color='#eed099',align='right',forced=false){
 const [a,b]=screen(at);
 if(a<0||a>W||b<0||b>H)return;
 base.save();base.font='600 12px Georgia,serif';
 if(action==='site'&&base.measureText(title).width>Math.min(210,W*.43)){
  while(title.length>1&&base.measureText(title+'…').width>Math.min(210,W*.43))title=title.slice(0,-1);
  title+='…'
 }
 const width=base.measureText(title).width+20;
 let px=lim(align==='left'?a-width-10:a+10,3,W-width-3),py=lim(b-12,4,H-27);
 if(action==='site'&&page==='promenade'&&a>px-7&&a<px+width+7)py=lim(b-48,4,H-27);
 const blocked=()=>pins.some(p=>p.l<px+width+3&&p.r>px-3&&p.t<py+26&&p.b>py-3);
 if(blocked()&&!forced&&strata==='sky')px=lim(a-width-10,3,W-width-3);
 if(blocked()&&!forced&&strata==='sky'){
  for(const dy of [15,-40,44,-70,74,-99]){
   py=lim(b+dy,3,H-27);px=lim(a-width-9,3,W-width-3);if(!blocked())break;
   px=lim(a+9,3,W-width-3);if(!blocked())break
  }
 }
 if(blocked()&&!forced){base.restore();return}
 if(action==='article'&&pilot&&title.includes('household'))py=lim(b-64,4,H-27);
 if(Math.abs(py+12-b)>20){base.beginPath();base.moveTo(a,b);base.lineTo(px+width*.5,py+12);base.strokeStyle='#303325';base.lineWidth=1.2;base.stroke()}
 base.beginPath();base.arc(a,b,4,0,Math.PI*2);base.fillStyle=color;base.strokeStyle='#122328';base.lineWidth=1.8;base.fill();base.stroke();
 base.beginPath();base.roundRect(px,py,width,24,4);base.fillStyle='#122126f7';base.fill();base.strokeStyle=color;base.lineWidth=.75;base.stroke();
 base.fillStyle=color;base.fillText(title,px+10,py+16);base.restore();
 pins.push({l:px,r:px+width,t:py,b:py+24,action,arg,a0:a,b0:b})
}
function drawDesk(){
 document.body.classList.toggle?.('astral',mode==='stars');
 syncGlobeControls();
 if(mode==='stars'){
  drawOrrery();for(const id of ['markers','survey','locator','empireKey','ribbon'])$(id).hidden=true;
  return
 }
 pins=[];worldBase();
 if(mode==='political')Studio.draw(base,year,strata);
 if(page==='native12'){$('tip').textContent='Scroll to zoom  ·  Space + drag to pan  ·  Esc to cancel';return}
 if(active10()){
  for(const id of ['markers','survey','locator','empireKey','ribbon'])$(id).hidden=true;
  drawPaths10();return
 }
 if(strata==='surface'&&z>1.5)ticket(mark(keys.auris),'Ground unverified','strata');
 if(strata==='surface'||strata==='sky'){
  if(strata==='surface'&&z>1.5&&Math.abs(screen(chart(6025,4370))[0]-W/2)<W/2+ux*z*240&&Math.abs(screen(chart(6025,4370))[1]-H/2)<H/2+uy*z*240){
   const [a,b]=screen(chart(6025,4370));base.save();
   base.beginPath();base.ellipse(a,b,ux*z*161,uy*z*128,-.25,0,Math.PI*2);
   base.strokeStyle='#473c256a';base.lineWidth=4;base.setLineDash([6,4]);base.fillStyle='#31271c44';base.fill();base.stroke();base.restore();
   ticket(chart(5950,4250),'Allnight  ↑','lift','up');

  }else if(strata==='sky'){
   if(z<4){
    ticket(mark(keys.ryarion),'Ethimas','cluster','eth');
    ticket(mark(keys.auris),'Azurian','cluster','azu','#f1d89c','left')
   }else for(const k of sky)ticket(mark(k),parts[k].name+(k===keys.ryarion?'  ↓':''),k===keys.ryarion?'lift':'place',k===keys.ryarion?'down':k)
  }
 }
 drawLifeMap();drawOriginal();drawThemes();drawSurvey();drawTrip();drawHistory();drawDrafts();if(page==='probe'&&probePoint)ticket(probePoint,'Selected point','noop','','#aff0d1','right',true);paintCheck();drawOrrery();drawCourse();drawExchange();
 if(draftVisible&&drafts.some(d=>d.type==='Affiliation')&&imperial){
  $('empireKey').hidden=true;
 }else $('empireKey').hidden=!imperial;
 $('markers').hidden||=strata!=='combined'||mode!=='political';
 $('locator').hidden||=mode==='stars';
 $('survey').hidden||=mode==='stars';
 const localDraft=pilot&&['surface','combined'].includes(strata)&&Math.abs(near(origin[0],centre()[0])-centre()[0])<20/kmUnit&&Math.abs(origin[1]-centre()[1])<12/kmUnit;
 const status=[lifeStatus(),page==='memory'?'Click to place an event pin':page==='route'?(drawing?'Drawing route · click to add a stop':'Drawing paused'):'',localDraft?'Grimmel · design study':'',localDraft?'':strata==='below'?'Underground · no surveyed boundaries':strata==='surface'?'Surface · crater and lift approximate':strata==='sky'?'Sky · projected boundaries':'',year!==597?'Historical evidence on 597 AGD geography':'',modeStatus(),tool?tool+' · click map':'',drafts.length&&draftVisible?'Draft changes visible':''].filter(Boolean).join('   /   ');
 $('ribbon').textContent=status;$('ribbon').hidden=!status;
}
const tap=(a,b)=>pins.findLast(p=>p.l<=a&&p.r>=a&&p.t<=b&&p.b>=b||Math.hypot(p.a0-a,p.b0-b)<=(p.radius||6));
function deskClick(a,b){
 if(page==='studio'||page==='native12')return true;
 if(page==='past')return pastClick(a,b);
 const xy=coordinates(a,b);
 if(page==='edit10'){if(xy[1]>=0&&xy[1]<=PH)place10(xy);return true}
 if(page==='journeys10'||page==='where10'){const hit=tap(a,b);if(hit)invoke(hit.action,hit.arg);return true}
 if(page==='probe'){if(xy[1]>=0&&xy[1]<=PH){probePoint=xy;refresh()}return true}
 if(page==='memory'){setEventPoint(xy);return true}
 if(page==='route'&&drawing){addWaypoint(xy);return true}
 if(tool){if(xy[1]>=0&&xy[1]<=PH)editPoint(xy);return true}
 const p=tap(a,b);if(mode==='stars'&&!p){if(turnableSky())pickGlobe(a,b);return true}if(!p){
  if(Studio.click(xy))return true;
  if(view!=='w'&&draftHit(a,b))return true;
  const site=studyHit(xy);if(site){pickSite(site);return true}
  return externalClick(xy)
 }
 invoke(p.action,p.arg);return true
}
function deskHover(a,b){
 if(page==='studio'||page==='native12')return true;
 if(active10()){ink.style.cursor=page==='edit10'?'crosshair':tap(a,b)?'pointer':'grab';return true}
 if(page==='past'){ink.style.cursor=tap(a,b)?'pointer':'crosshair';return true}
 if(mode==='stars'){if(onGlobe())globeHover(a,b);else ink.style.cursor=tap(a,b)?'pointer':turnableSky()?'grab':'default';return true}
 if(page==='probe'||page==='memory'||page==='route'&&drawing){clearHover();ink.style.cursor='crosshair';return true}
 if(!tap(a,b)&&!tool){
  if(Studio.hoverAt(a,b))return true;
  const site=studyHit(coordinates(a,b));if(site){hoverSite(site,a,b);return true}
  return externalHover(a,b)
 }
 clearHover();ink.style.cursor=tool?'crosshair':'pointer';return true
}
const btn=(action,title,arg='',extra='')=>'<button class="wide" data-act="'+esc(action)+'" data-arg="'+esc(arg)+'"><span>'+esc(title)+'</span>'+(extra?'<small>'+esc(extra)+'</small>':icon('arrow'))+'</button>';
const note=t=>'<p class="muted">'+esc(t)+'</p>';
const cap=t=>'<h3 class="kicker">'+esc(t)+'</h3>';
const options=(rows,value)=>rows.map(([id,title])=>'<option value="'+esc(id)+'" '+(String(value)===String(id)?'selected':'')+'>'+esc(title)+'</option>').join('');
const combo=(id,label,rows,value)=>'<label class="field">'+esc(label)+'<select id="'+id+'">'+options(rows,value)+'</select></label>';
const bar=(...args)=>'<div class="cluster">'+args.join('')+'</div>';
const views={},actions={};
function deskExit(){
 if(page==='native12')Studio.exit12();
 if(page==='studio')Studio.exit();
 exit10();
 if(page==='past')leavePast();
 if(page==='promenade')stopWalk();
 areaOpen=0;compared=-1;
 if(mode==='stars'){animateSky=false;setMode('political')}
 page='';tool='';historyStack=[];lastPlace=0;requestPaint()}
function openView(id,arg='',back=false){
 if(!views[id])return;
 if(page==='native12')Studio.exit12();
 if(page==='studio'&&page!==id)Studio.exit();
 if(page!==id)exit10();
 if(onGlobe())setGlobePanel(true);
 if(page==='past'&&id!=='past')leavePast();
 if(page==='promenade'&&id!=='promenade')stopWalk();
 areaOpen=0;compared=-1;
 if(mode==='stars'&&!['article',...skyPages].includes(id)){animateSky=false;setMode('political')}
 if(id==='article'&&mode==='stars')stopSky();
 if(id==='empire'&&mode==='hierarchy')setMode('imperial');
 if(id==='editor'&&mode!=='political')setMode('political');
 if(selected)lastPlace=selected;
 if(!back&&page&&!(id===page&&arg===pageArgs[1]))historyStack.push([...pageArgs,panel.scrollTop]);
 if(historyStack.length>50)historyStack.shift();
 if(id==='home'){historyStack=[];lastPlace=0}
 if(id!==page)tool='';
 page=id;pageArgs=[id,arg];selected=0;clearHover();
 const [title,body,post]=views[id](arg);
 panel.hidden=false;document.body.classList.add('selected');
 panel.innerHTML='<div class="paneltop"><button data-act="back" aria-label="Back">←</button><button data-act="home">Atlas desk</button><button data-act="close" aria-label="Close">'+icon('close-icon')+'</button></div><div class="entry desk"><h2>'+esc(title)+'</h2>'+body+'</div>';
 panel.scrollTop=0;resize();post?.();requestPaint()
}
function refresh(){let scroll=panel.scrollTop;openView(...pageArgs,true);panel.scrollTop=scroll}
function invoke(act,arg=''){if(Object.hasOwn(actions,act))actions[act](arg);else if(Object.hasOwn(views,act))openView(act,arg)}
Object.assign(actions,{
 close:closePanel,back:()=>{const prev=historyStack.pop();if(prev){openView(prev[0],prev[1],true);panel.scrollTop=prev[2]}else if(lastPlace)select(lastPlace);else if(page==='home')closePanel();else openView('home')},
 place:k=>jump(+k),depth:v=>{setStrata(v);refresh()},
 cluster:v=>{setStrata('sky');glide(...chart(...(v==='eth'?[6020,4360]:[4370,4350])),Math.min(W/67,H/67))},
 lift:v=>{const up=v==='up';setStrata(up?'sky':'surface');openView('article',docId(up?'Ryarion':'Allnight Capital'));glide(...(up?mark(keys.ryarion):chart(5950,4250)),Math.min(W/41,H/35),900)},
 find:()=>openFinder()
});
views.home=()=>['Explore Ge’or',note(docs.length.toLocaleString('en-US')+' articles  ·  275 territories  ·  12 sky nations')+
 cap('World')+btn('globe','Globe','', 'Ge’or and its moons')+btn('areas','World register','',areaKeys.length+' areas')+btn('strata','Surface & sky','',names[strata])+btn('lenses','Map modes','',modes[mode])+btn('hierarchy','Political hierarchy','',holdingGroups.size+' records')+btn('empire','Erisian Empire')+btn('pilot','Grimmel survey')+
 cap('Explore')+btn('library','Encyclopedia')+btn('openExchange','Trade & transport','','597 AGD')+btn('journeys10','Character journeys','','Life & travels')+btn('journey','Plan a journey')+btn('route','Trace a route','','Border crossings')+btn('past','Historical atlas','','Compare maps')+btn('epochs','Timeline','',dateName(year))+btn('people','People & families','',people.length+' articles')+btn('cosmos','The night sky')+
 cap('Workshop')+btn('n12Enter','Edit territories')+btn('studio','Advanced map tools')+btn('bookmarks','Saved views')+btn('backup','Backup & restore')+btn('editor','Map editor')+btn('inspectPoint','Ownership history')+btn('audit','Consistency report')+btn('guidebook','Controls & records')];
views.strata=()=>['Surface & sky',note('Change elevation without moving the camera. Combined preserves the political projection on the original sheet.')+
 Object.entries(names).map(([id,n])=>btn('depth',n,id,strata===id?'Active':'')).join('')+
 cap('Floating nations')+btn('cluster','Ethimas','eth','6 nations')+btn('cluster','Azurian','azu','6 nations')+
 note('Orion continues below Ethimas. Slate marks unverified ground below Azurian. The crater and elevator are schematic. Underground is available for draft surveys.')+
 btn('lift','Ascend from Allnight','up')+btn('lift','Descend from Ryarion','down')+readBtn('Sky Islands')+readBtn('Sky Elevator')];
actions.guidebook=()=>$('guide').click();
function setupDesk(){
 if(sky.size!==12||sky.has(undefined))throw Error('Sky register mismatch');
 document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;if(finder.open)finder.close();invoke(b.dataset.act,b.dataset.arg)});
 initEditor();initReader();initWorld();initBookmarks();initRoutes();initMemories();indexPeople();initShelf();initReview();initFields();initFreight();initPaths10()
}
