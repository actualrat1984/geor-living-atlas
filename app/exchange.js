// Trade desk. The drawing uses schematic endpoints. The ledger uses source kilometres.
let tradeSphere='luminous',tradeFilter='all',travelPlan=defaults8(),passage=null,focusLeg=-1;
let marketType='Resources',marketQuery='',traceChoice=0,compare8='',progressDay8=0;
const source8=name=>name==='Vennerian Channel'?btn('article',name,docs.findIndex(d=>d.path==='World/Systems/Roads/Vennerian Channel.md')):readBtn(name);
function hubSources8(t){
 const ids=docs.map((d,i)=>d.name===t?i:-1).filter(i=>i>=0);
 return ids.map(i=>btn('article',t,i,docs[i].path.split('/')[1])).join('')
}
const excluded8=e=>permitted8(e,travelPlan)||(travelPlan.denied&&e.type==='road'&&segment8(e,travelPlan).reason);
function activePair8(){
 return page==='travelForm'&&$('t8_from')?[$('t8_from').value,$('t8_to').value]:[travelPlan.from,travelPlan.to]
}
const n8=n=>Number(n.toFixed(2)).toLocaleString('en-US');
const day8=d=>d===null?'Unknown':d<1?n8(d*24)+' h':n8(d)+' d';
const span8=e=>e.type==='lift'?'Unknown':e.high?n8(e.low)+'–'+n8(e.high)+' km':e.km?n8(e.km)+' km':e.id==='homes'?'Study':'Map estimate';
const pairLabel=e=>e.a+' → '+e.b;
const freightColors={regular:'#89eada',season:'#ffda85',convoy:'#f0a6dc',winter:'#b0d6ff',autumn:'#ffda85',blocked:'#f79883'};
const exchangeActive=()=>['exchange','station','passage','travelForm','tradeEdge'].includes(page);
const stopNames=()=>Object.keys(stops).sort((a,b)=>a.localeCompare(b)).map(k=>[k,k]);
function showLinks8(){
 return links8.filter(e=>(!tradeSphere||e.sphere===tradeSphere)&&(tradeFilter==='all'||tradeFilter==='allowed'&&!excluded8(e)||tradeFilter==='sea'&&e.type==='sea'||tradeFilter==='land'&&e.type!=='sea'))
}
function visibleLinks8(){
 if(page==='station')return links8.filter(e=>[e.a,e.b].includes(pageArgs[1]));
 if(page==='tradeEdge')return [edge8(pageArgs[1])];
 return showLinks8()
}
function points8(e){return e.id==='homes'?walkBetween('h0','h1').pts:e.id==='goblin'?[stops[e.a],[3478.023,2653.818],stops[e.b]]:[stops[e.a],stops[e.b]]}
function frame8(){
 let pts;
 if(page==='passage')pts=passage?.legs?.[focusLeg]?.pts||passage?.pts||[stops[travelPlan.from],stops[travelPlan.to]];
 else if(page==='travelForm')pts=activePair8().map(k=>stops[k]);
 else pts=visibleLinks8().flatMap(points8);
 if(!pts?.length)return;
 if(pts.length>2&&Math.max(...pts.map(p=>p[0]))-Math.min(...pts.map(p=>p[0]))>PW/2)glide(PW/2,PH/2,fit);
 else frame(pts,kmUnit*150);
}
function desk8(id,arg=''){
 setMode('political');setStrata('combined',false);trip=null;
 pilot=id==='tradeEdge'&&arg==='homes'||id==='passage'&&pair8(edge8('homes'),travelPlan.from,travelPlan.to);
 gridMode=false;openView(id,arg);frame8()
}
function drawExchange(){
 if(!exchangeActive()||mode==='stars')return;
 $('markers').hidden=true;
 const c=base,nodes=new Set();
 const stroke=(pts,color,dash=[],alpha=1,weight=3)=>{
  c.save();c.globalAlpha=alpha;const path=new Path2D();
  for(let i=1;i<pts.length;i++){
   const a=pts[i-1],b=pts[i],dx=stepX(a[0],b[0])*z,dy=(b[1]-a[1])*z;
   const [cx,cy]=screen(a);
   for(let k=Math.ceil((-10-cx-Math.max(0,dx))/(PW*z));k<=Math.floor((W+10-cx-Math.min(0,dx))/(PW*z));k++){
    const ax=cx+k*PW*z;let lo=0,hi=1;
    for(const [start,delta,size]of [[ax,dx,W],[cy,dy,H]]){
     if(!delta){if(start< -10||start>size+10)hi=-1;continue}
     const r=(-10-start)/delta,s=(size+10-start)/delta;
     lo=Math.max(lo,Math.min(r,s));hi=Math.min(hi,Math.max(r,s))
    }
    if(hi>lo){path.moveTo(ax+lo*dx,cy+lo*dy);path.lineTo(ax+hi*dx,cy+hi*dy)}
   }
  }
  c.lineJoin='round';c.lineCap='round';c.strokeStyle='#13242bdf';c.lineWidth=weight+3;c.stroke(path);
  c.setLineDash(dash);c.strokeStyle=color;c.lineWidth=weight;c.stroke(path);c.restore()
 };
 const endpoint=t=>nodes.add(t);
 const route=page==='passage';
 if(route||page==='travelForm'){
  activePair8().forEach(endpoint);
  if(route&&passage?.legs)for(const [i,l] of passage.legs.entries()){
   stroke(l.pts,freightColors[l.e.when],l.e.type==='sea'?[9,5]:[],focusLeg<0||focusLeg===i?1:.45,focusLeg===i?5:3);
   endpoint(l.a);endpoint(l.b)
  }
 }else{
  if(page==='station')endpoint(pageArgs[1]);
  for(const e of visibleLinks8()){
   const blocked=excluded8(e);
   stroke(points8(e),freightColors[blocked?'blocked':e.when],blocked?[2,7]:e.type==='sea'?[8,5]:[],.96);
   endpoint(e.a);endpoint(e.b)
  }
 }
 if(!nodes.size)return;
 if(route&&passage?.days&&progressDay8>0&&progressDay8<passage.days){
  const [u,v]=screen(progress8(passage,travelPlan,progressDay8).at);
  disc(u,v,9,'#12292d');disc(u,v,6,'#f8df83');disc(u,v,2.5,'#633f19')
 }
 for(const t of nodes){
  const [u,v]=screen(stops[t]);if(u<0||v<0||u>W||v>H)continue;
  disc(u,v,6,'#14292c');disc(u,v,3.7,'#ffedbc');
  pins.push({l:u-5,r:u+5,t:v-5,b:v+5,a0:u,b0:v,radius:8,action:'station8',arg:t})
 }
 for(const t of nodes)ticket(stops[t],t,'station8',t,'#fff1c3',screen(stops[t])[0]>W*.5?'left':'right');
 $('tip').textContent='Schematic links · select a hub';
 $('accuracy').textContent='Transport · reference positions'
}
const tradeHeader=()=>'<div class="tradeStrip">597 AGD · Schematic network</div>';
const legend8=()=>'<div class="tradeKey">'+[['regular','Regular'],['season','Seasonal'],['convoy','Expedition'],['winter','Winter'],['blocked','Excluded']].map(([k,s])=>'<span style="--line:'+freightColors[k]+'">'+s+'</span>').join('')+'</div>';
const go8=(a,title,arg='')=>'<button class="tradeGo" data-act="'+a+'" data-arg="'+esc(arg)+'">'+esc(title)+'</button>';
const routeButton8=e=>'<button class="tradeRoute" data-act="edge8" data-arg="'+e.id+'" style="--line:'+freightColors[excluded8(e)?'blocked':e.when]+'"><span>'+esc(e.a)+' ↔ '+esc(e.b)+'</span><b>'+esc(span8(e))+'</b><small>'+esc(e.title+' · '+windows8[e.when])+'</small></button>';
views.exchange=()=>{
 const block=regions8[tradeSphere],list=showLinks8(),places=new Set(list.flatMap(e=>[e.a,e.b]));
 return ['Trade & transport',tradeHeader()+go8('travelForm8','Plan a passage')+
 bar(btn('catalog8','Economy'),btn('plans8','Saved plans', '',String(manifests.length)))+
 combo('sphere8','Network',[['','All networks'],...Object.entries(regions8).map(([k,v])=>[k,v[0]])],tradeSphere)+
 combo('filter8','Show',[['all','All registered links'],['allowed','Available to current traveler'],['sea','Sailing only'],['land','Road, canal, ice & lift']],tradeFilter)+
 legend8()+note(block?block[1]:'Routes connect regional markets. Free ports provide exchange. Lines show connections between reference points.')+
 cap(list.length+' links · '+places.size+' hubs')+(list.map(routeButton8).join('')||note('No matching links. Try all registered links.'))+
 (block?summaryList('Currencies & sources',block.slice(2).map(v=>readBtn(v)).filter(Boolean)):'')+
 btn('barriers8','Closed passages','',closures8.length+' pairs')+btn('roadCheck8','Check a saved route')+
 btn('journey','Basic planner & ruler')+readBtn('Trade Routes')+note('Dashed lines indicate sea travel. Red dotted lines reflect your traveler and access settings. Overlapping strokes do not imply a transfer. Select a map hub to set either endpoint.'),()=>{
  for(const id of ['sphere8','filter8'])$(id).onchange=e=>{if(id==='sphere8')tradeSphere=e.target.value;else tradeFilter=e.target.value;refresh();frame8()}
 }]
};
views.station=t=>{
 const links=links8.filter(e=>e.a===t||e.b===t);
 return [t,tradeHeader()+bar(btn('setFrom8','Depart here',t),btn('setTo8','Arrive here',t))+
 cap('Connections')+(links.map(routeButton8).join('')||note(restriction8(t,'')?.reason||'No registered connections.'))+hubSources8(t)+btn('openExchange','Trade & transport')]
};
views.tradeEdge=id=>{
 const e=edge8(id),s=segment8(e,travelPlan);
 return [e.title,tradeHeader()+'<div class="tradeCall"><strong>'+esc(pairLabel(e))+'</strong><br>'+esc(span8(e)+' · '+windows8[e.when]+' · '+types8[e.type])+'</div>'+note(e.info)+
 (s.reason?note(s.reason):'')+bar(btn('forward8','Plan forward',id),btn('reverse8','Plan reverse',id))+
 btn('switch8',travelPlan.closed.includes(id)?'Reopen in scenario':'Close in scenario',id)+
 cap('Network')+btn('sphereGo8',regions8[e.sphere][0],e.sphere)+
 (e.id==='lift'?bar(btn('lift','Ascend','up'),btn('lift','Descend','down')):'')+
 (e.id==='homes'?btn('walkLocal','Walk this road'):'')+
 source8(e.source)+(e.toll?readBtn('Vennerian Channel Company'):'')+
 summaryList('Related goods',Object.entries(examples8).filter(([,v])=>v[0]===id).map(([name])=>btn('goods8',name,name)))]
};
views.barriers8=()=>['Closed passages',tradeHeader()+note('Distances are included for context. A closed direct link never becomes a sailing lane. Permit a relay in the planner to check for a separate chain of services.')+
 closures8.map((e,i)=>btn('banned8',e.a+' ↔ '+e.b,i,(i>=5?'≥ ':'')+n8(e.km)+' km')+note(e.reason)).join('')+
 note('Alborric has a seasonal foot approach across permafrost. No sea link is offered.')+readBtn('Trade Routes')+btn('openExchange','Trade & transport')];
const number8=(key,label)=>{const [a,b]=interval8[key];return inp('t8_'+key,label,travelPlan[key],'number').replace('type="number"','type="number" min="'+a+'" max="'+b+'" step="'+(key==='units'?'1':'any')+'" required')};
const choice8=(key,label,values)=>combo('t8_'+key,label,values,travelPlan[key]);
const check8=(key,label,yes)=>'<label class="checkrow"><input type="checkbox" id="t8_'+key+'" '+(yes?'checked':'')+'>'+esc(label)+'</label>';
const two8=(a,b)=>'<div class="yearPair">'+a+b+'</div>';
function readForm8(){
 const p={...travelPlan};
 for(const k of ['from','to',...Object.keys(choices8)])p[k]=$('t8_'+k).value;
 for(const k of Object.keys(interval8)){
  const el=$('t8_'+k);
  if(!el.checkValidity()){for(const details of panel.querySelectorAll('details'))if(details.contains(el))details.open=true;el.reportValidity();return false}
  p[k]=Number(el.value)
 }
 p.closed=links8.filter(e=>$('t8_close_'+e.id).checked).map(e=>e.id);
 p.denied=Number($('t8_denied').value);
 for(const k of ['avoid','relay'])p[k]=$('t8_'+k).checked;
 if(p.from===p.to){$('formAlert8').textContent='Choose two different endpoints.';$('t8_to').focus();return false}
 travelPlan=cleanPlan8(p);return true
}
views.travelForm=()=>['Plan a passage',tradeHeader()+
 choice8('from','Departure',stopNames())+choice8('to','Destination',stopNames())+
 two8(choice8('profile','Traveler',Object.entries(profiles8).map(([k,v])=>[k,v[0]])),choice8('metric','Priority',[['fast','Fastest'],['short','Shortest']]))+
 choice8('window','Access',[['all','All windows & expeditions'],['regular','Regular service only'],['season','Seasonal, no expeditions'],['autumn','Confirmed autumn & regular'],['winter','Confirmed winter & regular']])+
 choice8('good','Commodity',[['','Unspecified'],...Object.keys(goodClass8).sort().map(k=>[k,k])])+
 choice8('cargo','Cargo class · editable',cargo8.map(v=>[v,v]))+
 '<div id="formAlert8" role="alert" class="hot"></div>'+go8('calculate8','Calculate passage')+
 bar(btn('swap8','Reverse'),btn('reset8','Reset defaults'))+
 '<details><summary>Speed, supply & delays</summary>'+two8(number8('sea','Sailing · km/day'),number8('road','Road · km/day'))+
 two8(number8('ice','Ice · km/day'),number8('canal','Canal · km/day'))+
 two8(number8('range','Sea range · km'),number8('rest','Days at each call'))+
 two8(number8('transfer','Days per transfer'),number8('border','Days per border'))+
 note('Selecting a traveler restores its suggested speeds. Transfers occur between links. Sea calls are planning requirements. The book confirms no precise harbor list.')+'</details>'+
 '<details><summary>Border rules & closures'+(travelPlan.closed.length?' · '+travelPlan.closed.length:'')+'</summary>'+
 check8('avoid','Avoid known tolls',travelPlan.avoid)+check8('relay','Allow indirect service around a closed pair',travelPlan.relay)+
 choice8('denied','Exclude on road segments',[[0,'No territorial exclusion'],...nationOptions().slice(1).filter(([k])=>!sky.has(k))])+
 note('Reference crossings on road sketches use the 597 AGD surface. They may differ from actual borders crossed. Checked links close in this scenario only.')+
 links8.map(e=>check8('close_'+e.id,e.title,travelPlan.closed.includes(e.id))).join('')+'</details>'+
 '<details><summary>Costs & trade margin</summary>'+note('Use Vennerian Ducats throughout. Prices, toll rates and expenses are your assumptions. Zero means no allowance.')+
 two8(number8('units','Cargo units'),number8('daily','Cost per day'))+two8(number8('buy','Buy per unit'),number8('sell','Sell per unit'))+
 number8('tariff','Rate per wagon crossing or canal cable')+note('The canal model rounds 12,000 ÷ 185 up to 65 cables. The wagon crossing uses one flat rate.')+'</details>'+
 bar(btn('openExchange','Network'),btn('plans8','Saved plans'))+
 note('All windows combines opportunities that may occur in different seasons. Access options do not predict departure dates. Classifications and speeds are editable estimates.'),()=>{
 $('t8_profile').onchange=e=>{const row=profiles8[e.target.value];['sea','road','ice','canal'].forEach((key,i)=>$('t8_'+key).value=row[i+1])};
 $('t8_good').onchange=e=>{if(e.target.value)$('t8_cargo').value=goodClass8[e.target.value]};
 for(const k of ['from','to'])$('t8_'+k).onchange=()=>{const pts=activePair8().map(x=>stops[x]);frame(pts,kmUnit*150);requestPaint()}
}];
const metrics8=r=>'<div class="revStats passageStats"><div><b>'+ (r.km===null?'—':n8(r.km))+'</b>km</div><div><b>'+day8(r.days)+'</b>Elapsed</div><div><b>'+r.calls+'</b>Sea calls</div></div>';
const borderNames8=l=>l.runs.map(routeName).join(' → ');
const evidence8=e=>e.id==='basilica'?'Between reference pins':e.id==='homes'?'Proposed alignment':e.type==='lift'?'No duration supplied':e.high?'Range midpoint':'Source distance';
function legCard8(l,i){
 const e=l.e;
 return '<section class="tradeStep" style="--line:'+freightColors[e.when]+'"><button data-act="leg8" data-arg="'+i+'"><small>'+String(i+1).padStart(2,'0')+' · '+esc(types8[e.type]+' · '+windows8[e.when])+'</small><strong>'+esc(pairLabel(l))+'</strong><span>'+esc((e.high?span8(e):l.km===null?'No distance':n8(l.km)+' km')+' · '+day8(l.days)+(l.calls?' · '+l.calls+' calls':''))+'</span></button>'+
 note(e.title+' · '+evidence8(e))+note(e.info)+
 (l.days!==null?note('Day '+n8(l.start)+' → '+n8(l.end)+' · '+n8(travelPlan[e.type])+' km/day'):'')+
 (e.id==='chain'&&travelPlan.range<1200?note('Your range falls below the longest reported gap of 1,200 km. Additional supply points need confirmation.'):'')+
 (e.toll?note((e.id==='cut'?'65 assumed billable cables':'One assumed wagon crossing')+' · '+(l.tariff?n8(l.tariff)+' ducats':'Toll unpriced')):'')+
 (l.runs.length?note('Road sketch · '+borderNames8(l)):'')+
 (l.delay?note(n8(l.delay)+' days of supply and border delays included.'):'')+
 (e.source!=='Trade Routes'?source8(e.source):'')+'</section>'
}
function totals8(r,p){
 if(r.days===null)return note('Unknown duration. No freight margin can be calculated.');
 const paid=r.paid&&!p.tariff;
 return cap('Shipment assessment')+note((p.good||'No commodity')+' · '+p.cargo)+
 '<div class="tradeCall"><strong>'+esc(r.verdict)+'</strong>'+
 (r.exception?note('The goods table lists this commodity on the '+r.exception+' segment. Other legs require separate evidence.'):note('Check the goods table before treating this as a commercial route.'))+'</div>'+
 note('Bulk normally travels under 2,000 km and heavy cargo under 5,000 km. Beyond 8,000 km, luxury cargo is favored. These are guidelines.')+
 (p.good?btn('goods8','Read commodity route',p.good):'')+
 cap('Scenario · Vennerian Ducats')+
 (p.sell||p.buy||p.daily||p.tariff?
 '<div class="tradeLedger">'+[['Purchase',p.buy*p.units],['Travel',p.daily*r.days],['Toll allowance',r.toll],['Sale',p.sell*p.units],['Estimated margin',r.net],['Break-even per unit',r.expenses/p.units]].map(([s,v])=>'<div><span>'+s+'</span><b>'+n8(v)+'</b></div>').join('')+'</div>':
 note('Set prices and expenses under Edit → Costs & trade margin to calculate break-even.'))+
 (paid?note('Known toll omitted from expenses. Supply a rate before relying on the margin.'):'')+
 note('No exchange rates, loss probabilities or market prices are assumed.')
}
views.passage=()=>{
 const p=travelPlan,r=passage=route8(p);progressDay8=0;
 const tools=bar(btn('travelForm8','Edit'),btn('flip8','Reverse'),btn('openExchange','Network'));
 return ['Passage report',tradeHeader()+'<div class="tradeTitle">'+esc(p.from+' → '+p.to)+'</div>'+
 note(profiles8[p.profile][0]+' · '+(p.metric==='fast'?'Fastest':'Shortest')+' · '+({all:'All windows',regular:'Regular',season:'Seasonal access',autumn:'Confirmed autumn',winter:'Confirmed winter'})[p.window])+tools+
 (r.error?'<div class="tradeCall danger8"><strong>Passage unavailable</strong>'+note(r.error)+'</div>'+
 (r.direct?.km?note('Rejected direct passage · '+(r.direct.km===8000||r.direct.km===14000?'≥ ':'')+n8(r.direct.km)+' km'):'')+
 (r.direct&&!p.relay?btn('relay8','Check indirect services'):'')+btn('barriers8','Review closed passages'):
 metrics8(r)+(r.days?'<div class="travelRead"><output id="progressText8"></output><input type="range" id="progress8" aria-label="Elapsed passage time" min="0" max="10000" value="0"><small id="progressKm8"></small></div>':'')+(r.ranged?note('Estimated interval '+n8(r.low)+'–'+n8(r.high)+' km. Comparison and time use midpoints.'):'')+
 (r.direct?note('Direct passage remains closed. This is a relay scenario. '+r.direct.reason):'')+
 (r.legs.length>1?note((r.legs.length-1)+' transfers · '+n8((r.legs.length-1)*p.transfer)+' days between links. Connections and waiting for weather are unverified.'):'')+
 note('Select a leg to focus the map. Figures use the distance ledger. Lines show approximate connections.')+
 r.legs.map(legCard8).join('')+
 (r.calls?note('Required intermediate calls at '+n8(p.range)+' km range, assuming even spacing. Actual harbors and safe passage are unverified.'):'')+
 bar(btn('fit8','Fit passage'),r.km===null?btn('lift',p.from==='Allnight'?'Ascend':'Descend',p.from==='Allnight'?'up':'down'):btn('trace8','Copy sketch'))+
 (r.km!==null?note('The tracer measures the drawing. Its distance may differ from the ledger.'):'')+
 (r.legs.some(l=>l.e.id==='homes')?btn('walk8','Follow the local road'):'')+totals8(r,p))+
 cap('Travel plans')+inp('name8','Plan name',p.from+' → '+p.to)+bar(btn('save8','Save copy'),btn('export8','Export JSON'))+
 '<div id="saved8" class="hot" role="status"></div>'+btn('plans8','Compare saved plans')+readBtn('Trade Routes'),()=>{
  $('name8').maxLength=96;
  if(!r.days)return;
  const seek=()=>{
   progressDay8=+$('progress8').value*r.days/10000;
   const sample=progress8(r,p,progressDay8);
   $('progressText8').textContent=sample.label;
   $('progressKm8').textContent=day8(progressDay8)+' elapsed · '+n8(sample.km)+' km · '+day8(r.days-progressDay8)+' left';
   requestPaint()
  };
  $('progress8').oninput=seek;seek()
 }]
};
function planReport8(p){
 const r=route8(p);
 return r.error?{status:'unavailable',reason:r.error}:{status:'scenario',km:r.km,low:r.low,high:r.high,days:r.days,calls:r.calls,crossings:r.crossings,tollAllowance:r.toll,unpricedToll:r.paid&&!p.tariff,margin:r.net,assessment:r.verdict,sourceSegment:r.exception,legs:r.legs.map(l=>({from:l.a,to:l.b,km:l.km,days:l.days,calls:l.calls,access:windows8[l.e.when],reference:l.e.source,basis:evidence8(l.e),startDay:l.start,endDay:l.end,note:l.e.info,surface:l.runs.map(routeName)}))}
}
function comparePlans8(){
 const row=manifests.find(m=>m.id===compare8);
 if(!row)return '';
 const summary=(p,r)=>[profiles8[p.profile][0],p.from,p.to,p.good||p.cargo,...(r.error?['Blocked','—','—','—','—']:[r.km===null?'Unknown':n8(r.km),day8(r.days),r.calls,r.paid&&!p.tariff?'Unpriced':n8(r.toll),r.net===null||!(p.buy||p.sell||p.tariff||p.daily)?'—':n8(r.net)])];
 const a=summary(travelPlan,route8(travelPlan)),b=summary(row.plan,route8(row.plan));
 return cap('Current vs saved')+'<div class="tradeCompare">'+['','Current',row.name].map(v=>'<b>'+esc(v)+'</b>').join('')+['Traveler','From','To','Cargo','km','Time','Calls','Toll','Margin'].map((v,i)=>'<span>'+v+'</span><span>'+esc(a[i])+'</span><span>'+esc(b[i])+'</span>').join('')+'</div>'+note('Values in ducats. Margin excludes unpriced costs. The current column uses the last calculated plan.')
}
views.plans8=()=>['Saved travel plans',btn('travelForm8','Plan a passage')+comparePlans8()+
 (manifests.length?manifests.map(m=>'<section class="tradeStep">'+btn('recall8',m.name,m.id,profiles8[m.plan.profile][0])+note(m.plan.from+' → '+m.plan.to)+bar(btn('compare8','Compare',m.id),btn('drop8','Remove',m.id))+'</section>').join(''):note('Calculate a passage and save a copy to start comparing.'))+
 note(freightStored?'Saved inputs travel in full backups. Results are recalculated when opened.':'Storage unavailable. Export a full backup.')+btn('backup','Backup & restore')+btn('openExchange','Trade & transport')];
const goodsRows8=new Map((docs[docId('Trade Routes')]?.text.split('## Trade Goods')[1]||'').split('\n## ')[0].split('\n').filter(line=>line.startsWith('| **[[')).map(line=>{
 const cells=line.slice(1,-1).replace(/\[\[[^\]]+\]\]/g,m=>m.replaceAll('|','⁞')).split('|').map(v=>v.trim().replaceAll('⁞','|'));
 return [cells[0].replaceAll(/\*|\[|\]/g,''),cells.slice(1)]
}));
const marketGroups8={Resources:'Goods',Currencies:'Currencies',Guilds:'Guilds',Roads:'Roads & canals',Ships:'Ships'};
const marketItems8=()=>docs.map((d,i)=>({d,i})).filter(({d})=>d.name!=='index'&&d.path.includes('/'+marketType+'/')&&normal(d.name+' '+d.text).includes(normal(marketQuery)));
function renderMarket8(){
 const rows=marketItems8();
 $('marketRows8').innerHTML=note(rows.length+' records')+rows.map(({d,i})=>marketType==='Resources'&&goodsRows8.has(d.name)?btn('goods8',d.name,d.name,goodClass8[d.name]):docBtn(i)).join('')
}
views.catalog8=()=>['Economic register',tradeHeader()+combo('marketType8','Collection',Object.entries(marketGroups8),marketType)+
 inp('marketFind8','Search names and articles',marketQuery,'search')+bar(btn('openExchange','Network'),btn('travelForm8','Plan passage'))+
 '<div id="marketRows8"></div>'+readBtn('Trade Routes')+readBtn('Airships')+readBtn('Sky Elevator'),()=>{
 $('marketType8').onchange=e=>{marketType=e.target.value;marketQuery='';$('marketFind8').value='';renderMarket8()};
 $('marketFind8').oninput=e=>{marketQuery=e.target.value;renderMarket8()};renderMarket8()
}];
views.goods8=name=>{
 const d=docs[docId('Trade Routes')],row=goodsRows8.get(name),sample=examples8[name];
 if(!row)return [name,note('No goods table available for this entry.')+readBtn(name)];
 return [name,tradeHeader()+note('Trade Routes · goods table')+
 row.map((v,i)=>cap(['Source','Controller','Recorded path','Currency'][i])+'<div class="reading"><p>'+inline(v,d)+'</p></div>').join('')+
 (sample?btn('example8','Plan documented segment',name,edge8(sample[0]).title):note('The register has no matched measured segment for this commodity.'))+
 btn('loadGood8','Use in current plan',name)+note('Suggested cargo class · '+goodClass8[name]+'. Editable assumption.')+readBtn(name)+readBtn('Trade Routes')+btn('catalog8','Economic register')]
};
views.roadCheck8=()=>['Saved route review',note('Inspect a saved ground sketch against 597 AGD surface ownership. Each re-entry is counted separately. Use Edit in the passage planner to set a border delay or exclude a territory.')+
 (routes.length?combo('roadPick8','Saved route',routes.map((r,i)=>[i,r.title]),Math.min(traceChoice,routes.length-1))+'<div id="roadRead8"></div>':note('Save a route in the tracer first.'))+
 btn('route','Trace a route')+btn('travelForm8','Edit travel assumptions')+btn('openExchange','Network'),()=>{
 if(!routes.length)return;
 function review(){
  traceChoice=+$('roadPick8').value;
  const v=routes[traceChoice],s=surveyLine(v.pts),p=travelPlan;
  const n=s.runs.filter((r,i)=>i&&r.id.startsWith('p')&&s.runs[i-1].id.startsWith('p')).length;
  const denied=s.runs.some(r=>r.id==='p'+p.denied);
  $('roadRead8').innerHTML=note(n8(s.km)+' km · '+n+' land crossings · '+n8(n*p.border)+' days of border delays')+
   '<div class="tradeCall">'+esc(denied?'Excluded territory on this sketch':day8(s.km/p.road+n*p.border)+' at '+p.road+' km/day')+'</div>'+
   note('Water, ambiguous edges and unverified ground require separate review. A road estimate assumes the entire line can be traveled.')+
   s.runs.map(r=>note(routeName(r.id)+' · '+distance(r.end-r.start))).join('')+btn('openRoute','Open saved route',traceChoice)
 }
 $('roadPick8').onchange=review;review()
}];
function run8(){focusLeg=-1;desk8('passage')}
function setPair8(a,b){travelPlan={...travelPlan,from:a,to:b};desk8('travelForm')}
function useLink8(id,back=false){
 const {a,b}=edge8(id);setPair8(back?b:a,back?a:b)
}
Object.assign(actions,{
 openExchange:()=>desk8('exchange'),travelForm8:()=>desk8('travelForm'),
 sphereGo8:id=>{tradeSphere=id;tradeFilter='all';desk8('exchange')},
 station8:t=>{if(page==='travelForm'&&!readForm8())return;desk8('station',t)},edge8:id=>desk8('tradeEdge',id),
 setFrom8:t=>setPair8(t,travelPlan.to===t?travelPlan.from:travelPlan.to),
 setTo8:t=>setPair8(travelPlan.from===t?travelPlan.to:travelPlan.from,t),
 forward8:id=>useLink8(id),reverse8:id=>useLink8(id,true),
 journeyFreight:()=>{if(Object.hasOwn(stops,departure)&&Object.hasOwn(stops,arrival))setPair8(departure,arrival)},
 switch8:id=>{const p=travelPlan;p.closed=p.closed.includes(id)?p.closed.filter(v=>v!==id):[...p.closed,id];refresh()},
 banned8:i=>{const {a,b}=closures8[i];travelPlan={...travelPlan,from:a,to:b,relay:false};run8()},
 relay8:()=>{travelPlan.relay=true;run8()},
 calculate8:()=>{if(readForm8())run8()},
 reset8:()=>{travelPlan=defaults8();desk8('travelForm')},
 swap8:()=>{if(readForm8())setPair8(travelPlan.to,travelPlan.from)},
 flip8:()=>{[travelPlan.from,travelPlan.to]=[travelPlan.to,travelPlan.from];run8()},
 fit8:()=>{focusLeg=-1;frame8();requestPaint()},
 leg8:i=>{focusLeg=+i;frame8();requestPaint()},
 trace8:()=>{if(passage?.pts)startCourse(passage.pts.map(pt=>pt.slice()),(travelPlan.from+' → '+travelPlan.to+' · sketch').slice(0,96),travelPlan[passage.legs[0].e.type]||24)},
 walk8:()=>{walkFrom=travelPlan.from==='Eisenheart'?'h0':'h1';walkTo=walkFrom==='h0'?'h1':'h0';beginWalk()},
 loadGood8:name=>{travelPlan.good=name;travelPlan.cargo=goodClass8[name];desk8('travelForm')},
 example8:name=>{const [id,a]=examples8[name];travelPlan={...defaults8(),good:name,cargo:goodClass8[name]};useLink8(id,edge8(id).a!==a)},
 save8:()=>{
  const name=$('name8').value.trim()||travelPlan.from+' → '+travelPlan.to;
  const row={name,id:crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2),plan:cleanPlan8(travelPlan)};
  mergeManifests([row],false);$('saved8').textContent=freightStored?'Saved '+name+'.':'Session only. Export a full backup.'
 },
 export8:()=>writeFile('Geor-passage.json',{format:'geor-passage-1',name:$('name8').value,year:597,plan:travelPlan,report:planReport8(travelPlan),scope:'Planning scenario. Schematic geometry. Rates in Vennerian Ducats are private inputs. Use a full backup to restore.'}),
 compare8:id=>{compare8=id;refresh();panel.scrollTop=0},
 recall8:id=>{travelPlan=cleanPlan8(manifests.find(v=>v.id===id).plan);run8()},
 drop8:id=>{if(confirm('Remove this saved travel plan?')){manifests=manifests.filter(m=>m.id!==id);mergeManifests([],false);refresh()}}
});
