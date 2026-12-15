// Distances from Trade Routes govern named links. Coordinates only illustrate
// the network. A ruler is available between any other two atlas entries.
const stops={
 Erisdar:mark(keys['anos-plutocracy']),Dissenbarg:[5161,1780],Meble:[5200,1510],Northaxeland:[4898,863],Kutten:[3239,1580],
 'Demon Continent':[2362,1207],'West Erisdar':[3883,1435],Lumina:[3694,2114],Tuba:[3251,2543],Kobre:[2724,2388],
 Marti:[4090,2730],Xeti:[4414,2414],Merratodoni:[5573,2171],Sister:[566,1014],Lung:[1355,2195],Moonfang:[6502,484],
 Kennberg:mark(keys.kennberg),'Pontificate of Eris':mark(keys['pontificate-of-eris']),
 Eisenheart:homeAt(0),Mortvagn:homeAt(1),Allnight:chart(5950,4250),Ryarion:mark(keys.ryarion),
 Tabontabar:[7680.55,2795.6],'South Sun Empire':[6764.16,2662.1],Karabar:[6228.16,1310.1],'Crab Union':[6578.16,1754.1],
 Zahor:[912.49,2727.98],"Demon's Horn":[3174.42,1180.93],Marko:[3217.9,1698.27],Malbodor:[3460.36,1543.17],
 'Xeti Sea':[4616.41,2962.42],"Beast's Bay":[4213,2625.6],Alborric:[3035.8,3604.8]
};
const lanes=links8.map(e=>[e.a,e.b,e.km,e.title+' · '+windows8[e.when]+(e.high?' · '+e.low+'–'+e.high+' km range, midpoint shown':''),e.type==='sea'?undefined:e.type]);
function frame(pts,max=fit*320){
 if(!pts.length)return;
 const us=pts.map(p=>near(p[0],pts[0][0])),vs=pts.map(p=>p[1]);
 const lo=Math.min(...us),hi=Math.max(...us),top=Math.min(...vs),bottom=Math.max(...vs);
 glide((lo+hi)/2,(top+bottom)/2,Math.min(max,.76*W/Math.max(hi-lo,.002),.7*H/Math.max(bottom-top,.002)))
}
function measurePath(pts){return pts.slice(1).reduce((n,p,i)=>n+kmUnit*Math.hypot(near(p[0],pts[i][0])-pts[i][0],p[1]-pts[i][1]),0)}
function findRoute(a,b,season){
 const cost=new Map([[a,0]]),routes=new Map([[a,[]]]),seen=new Set();
 while(true){
  const h=[...cost.keys()].filter(t=>!seen.has(t)).sort((i,j)=>cost.get(i)-cost.get(j))[0];
  if(!h||h===b)break;seen.add(h);
  for(const [i,row]of lanes.entries()){
   if(row[0]!==h&&row[1]!==h||season==='regular'&&links8[i].when!=='regular')continue;
   const t=h===row[0]?row[1]:row[0],sum=cost.get(h)+row[2];
   if(!cost.has(t)||sum<cost.get(t)){cost.set(t,sum);routes.set(t,[...routes.get(h),[h,t,...row.slice(2)]])}
  }
 }
 return routes.get(b)
}
function strokePath(pts,color='#ffe4ad',weight=2){
 base.save();const p=draftPath(pts);base.strokeStyle='#202b33b3';base.lineWidth=weight+2;base.stroke(p);
 base.setLineDash([8,5]);base.lineWidth=weight;base.strokeStyle=color;base.stroke(p);base.restore()
}
function drawConnections(type){
 if(trip||strata==='below'||exchangeActive())return;
 const nodes=new Set();
 for(const [a,b,km,info,t]of lanes)if(type==='road'?t&&a!=='Eisenheart':!t){
  strokePath([stops[a],stops[b]],'#ffe5a9',1.6);nodes.add(a);nodes.add(b)
 }
 for(const n of nodes)ticket(stops[n],n,'fromStop',n)
}
let departure='Erisdar',arrival='Dissenbarg',season='all',speed=150,loadKind='General',trip=null;
const travelChoices=()=>[...Object.keys(stops).map(t=>[t,t]),...currentDrafts().filter(d=>['Site','City','Port','House'].includes(d.type)).map(d=>['d'+d.id,d.name+' · draft']),...areaKeys.map(n=>['w'+n,areaName(n)+' · world']).sort((a,b)=>a[1].localeCompare(b[1])),...nationOptions().slice(1).map(([i,t])=>['p'+i,t+' · map pin'])];
const placeXY=t=>stops[t]||(t.startsWith('w')&&areas[t.slice(1)]?.pin)||currentDrafts().find(d=>'d'+d.id===t)?.xy[0]||earth.shapes[t.slice(1)]&&mark(+t.slice(1));
function calculate(){
 const a=departure,b=arrival,A=placeXY(a),B=placeXY(b);
 if(!A||!B||a===b)return {msg:'Choose two different points.'};
 const block=restriction8(a,b);
 if(block)return {msg:'No passage · '+block.reason};
 const legs=findRoute(a,b,season);
 if(!legs&&stops[a]&&stops[b]&&findRoute(a,b,'all'))return {msg:'No regular service. Seasonal or expedition access required.'};
 let pts=legs?[A,...legs.map(r=>stops[r[1]])]:[A,B];
 if([a,b].includes('Eisenheart')&&[a,b].includes('Mortvagn')){
  pts=walkBetween('h0','h1').pts;if(a==='Mortvagn')pts.reverse()
 }
 const km=legs?.reduce((n,r)=>n+r[2],0)||measurePath(pts);
 const calls=legs?.reduce((n,[u,v,d])=>n+(pair8(edge8('goblin'),u,v)?1+2*(Math.ceil(d/1600)-1):Math.max(0,Math.ceil(d/800)-1)),0)||0;
 const water=legs?.every(l=>!l[4]),lift=legs?.[0]?.[4]==='lift';
 const days=Math.ceil(km/speed);
 const crossings=water||lift?[]:legs?legs.flatMap(([u,v,,,kind])=>kind==='road'?surveyLine(u==='Eisenheart'||v==='Eisenheart'?pts:[stops[u],stops[v]]).runs.map(r=>routeName(r.id)):[]):surveyLine(pts).runs.map(r=>routeName(r.id));
 const cargo=loadKind==='Bulk'&&km>=2000?'Beyond normal bulk range. Check documented exceptions.':loadKind==='Heavy'&&km>=5000?'Beyond normal heavy cargo range.':km>=8000?'Long haul · luxury cargo favored.':'Within indicative range. Check local restrictions.';
 return {pts,legs,km,lift,water,days,cargo,crossings,calls}
}
views.journey=()=>{
 const r=trip,choices=travelChoices();
 return ['Plan a journey',note('Named routes use source distances where available. Basilica Road uses reference pins and Grimmel follows proposed roads. Other pairs use a straight ruler on the printed map.')+
 btn('openExchange','Trade & transport','','Access, pace & cargo')+btn('route','Trace a route','','Draw on the map')+
 combo('from','From',choices,departure)+combo('to','To',choices,arrival)+
 combo('season','Availability',[['all','Include seasonal & expedition'],['regular','Regular only']],season)+
 combo('cargo','Cargo',['General','Bulk','Heavy','Luxury'].map(t=>[t,t]),loadKind)+
 inp('pace','Scenario speed · km per day',speed,'number')+
 bar(btn('plan','Calculate'),btn('clearTrip','Clear'))+
 (r?r.msg?note(r.msg):cap(r.legs?'Itinerary':'Ruler · no surveyed route')+(r.legs&&!r.lift?btn('journeyFreight','Check this pair in Trade & transport'):note(r.lift?'Travel time unknown.':'Geometry only. No service is established.'))+
 (r.lift?btn('lift',departure==='Allnight'?'Ascend':'Descend',departure==='Allnight'?'up':'down'):
 '<p class="hot">≈ '+distance(r.km)+' · '+r.days+' days at '+speed+' km/day</p>')+
 (r.legs||[]).map(([a,b,n,t])=>'<p>'+esc(a+' → '+b)+'</p>'+note((n?n.toLocaleString('en-US')+' km · ':'')+t)).join('')+
 (r.legs?.some(l=>l.includes('Eisenheart'))?btn('walkJourney','Walk these roads'): '')+
 (r.water?note('At an 800 km supply interval, allow at least '+r.calls+' intermediate resupply stops. Actual havens vary. '+r.cargo):'')+
 (r.crossings.length?note('597 AGD surface along this line · '+r.crossings.join(' → '))+btn('traceTrip','Inspect crossings & edit path'):'')+
 note('Duration excludes stops and delays. 150 km/day is the maritime reference. Change the speed for walking or wagons.'):'')+
 cap('Examples')+btn('walk','Grimmel road')+btn('basilica','Basilica Road')+btn('searoute','Dissenbarg sailing')+readBtn('Trade Routes')+readBtn('Erisian Basilica Road')+
 note('49,376 km per printed sheet. The estimated planetary circumference of 54,900 km remains separate.'),()=>{
 if(r)$('pace').scrollIntoView({block:'start'})
 }]
};
function planTrip(a,b,v){
 if(mode!=='trade'&&mode!=='political')setMode('political');
 setStrata('combined',false);departure=a;arrival=b;speed=v;trip=calculate();
 if(page==='journey')refresh();else openView('journey');
 if(trip.pts){if(a==='Eisenheart'||b==='Eisenheart'){pilot=true;gridMode=false}frame(trip.pts,fit*3500)}
 requestPaint()
}
Object.assign(actions,{
 plan:()=>{season=$('season').value;loadKind=$('cargo').value;planTrip($('from').value,$('to').value,lim(+$('pace').value,1,20000))},
 walkJourney:()=>{walkFrom=departure==='Eisenheart'?'h0':'h1';walkTo=walkFrom==='h0'?'h1':'h0';beginWalk()},
 walk:()=>planTrip('Eisenheart','Mortvagn',24),basilica:()=>planTrip('Kennberg','Pontificate of Eris',30),searoute:()=>planTrip('Erisdar','Dissenbarg',150),
 clearTrip:()=>{trip=null;refresh()},tripFrom:k=>{departure='p'+k;trip=null;openView('journey')},
 fromStop:t=>{departure=t;trip=null;openView('journey')}
});
function drawTrip(){
 if(!trip?.pts||strata==='below')return;
 strokePath(trip.pts);
 for(const [i,t]of [[0,departure],[-1,arrival]])ticket(trip.pts.at(i),travelChoices().find(r=>r[0]===t)?.[1].split(' · ')[0]||t,'journey')
}
