// Trade Routes, measured table. Keep schematic coordinates out of the distance ledger.
const windows8={regular:'Regular',season:'Seasonal',autumn:'Autumn monsoon',winter:'Winter only',convoy:'Expedition'};
const regions8={
 luminous:['Erisdar & Luminous Ocean','Anos counts grain, Venner collects channel tolls and Sousu provisions the island chain.','Anosi Mark','Vennerian Ducat','Meblean Pearl','Anosi Counting Houses','Sousu','Luminous Ocean'],
 bay:["Beast’s Bay",'Two land crossings connect the bay markets. The canal is a separate water passage.','Vennerian Channel Company','Vennerian Ducat','Martian Drum','Xetian Coil','Luminal Tusk',"Beast's Bay"],
 north:['Kutten & Demon corridor','Autumn winds govern the Demonic Sea crossing. The strait starts at a distinct free port.','Kutten Fang','Demonic Ember','Kutten Fur and Ivory Consortium',"Demon's Horn",'Demonic Sea'],
 south:['Kobre & Tuba','Goblin Island divides the southern run. Heavy cargo depends on seasonal staging.','Kobran Gear','Tubian Feather','Kobre Gearwrights','Tuba Plume House','Lesser Ocean'],
 greater:['Greater Ocean','The Liberty finances risky convoys. The Groom blocks the direct Formingar crossing.','Merratodoni Liberty','Merratodoni Liberty Factors','Tyrian Purple Dye','Greater Ocean','Formingar Ocean'],
 east:['Far East','The archipelago supports regional exchange. No direct passage to Erisdar.','South Sun Aureus','Tabontabar Triad','South Sun Goldleaf Guild','Sun Archipelago'],
 free:['Free ports','Neutral exchange honors local currencies. A shared currency service does not establish a sailing route.','Freeport Doubloon','Freeport Concord Factors','Karabar','Zahor'],
 inland:['Local roads & sky','The Basilica route uses reference pins. Grimmel is a proposed road. The elevator has no published duration.','Erisian Basilica Road','Grimmel Republic','Sky Elevator','Airships']
};
const links8=[
 ['chain','Erisdar','Dissenbarg',4900,'luminous','regular','sea','Luminous island chain','Reported intervals of 600–1,200 km. Grain travels this chain.'],
 ['coast','Erisdar','Meble',2200,'luminous','regular','sea','Coastal sailing','Short coastal trade with Sousu.'],
 ['pearls','Meble','Dissenbarg',5000,'luminous','regular','sea','Pearl islands','Island staging through the Luminous Ocean.'],
 ['north','Erisdar','Northaxeland',4600,'luminous','season','sea','Northern run','Open sea. No months specified.'],
 ['horn',"Demon's Horn",'West Erisdar',1000,'north','regular','sea','Western strait','Free port crossing to the western coast.'],
 ['monsoon','Demon Continent','Kutten',6400,'north','autumn','sea','Demonic Sea','Autumn wind. The table and waterway entry give 6,400 km. The overview says about 5,500 km.'],
 ['aenid','Kutten','West Erisdar',4200,'north','season','sea','Aenid coast','Seasonal convoy.'],
 ['long','Erisdar','Kutten',7100,'north','convoy','sea','Kutten expedition','Long ocean crossing, expedition access only.'],
 ['lesser','Lumina','Tuba',3900,'south','season','sea','Lesser Ocean','Island staging. Exact calls are unknown.'],
 ['goblin','Kobre','Tuba',6500,'south','season','sea','Goblin Island','Two roughly 3,000 km stages, twice yearly. The total uses the measured table.'],
 ['aelefer','Lumina','Marti',[200,1500],'bay','regular','road','Aelefer crossing','Wagons cross the land bridge. The table gives a range between rim ports.'],
 ['wagon','Marti','Xeti',500,'bay','regular','road','Vennerian crossing','Wagons pay a toll in Vennerian Ducats. The wagon tariff is unspecified.'],
 ['rim','Lumina','Xeti',[1000,2000],'bay','regular','sea','Bay rim','Regular rim shipping. The range depends on the ports selected.'],
 ['liberty','Merratodoni','Tabontabar',5900,'greater','convoy','sea','Liberty convoy','One convoy per season. Return passage is uncertain.'],
 ['purple','Merratodoni','Dissenbarg',5900,'greater','convoy','sea','Purple Coast convoy','Western Dissenbarg. One convoy per season, with risk of loss.'],
 ['sun','Tabontabar','South Sun Empire',4000,'east','season','sea','Sun Archipelago','Internal seasonal island chain.'],
 ['crab','Karabar','Crab Union',4000,'free','season','sea','Free port sailing','Seasonal neutral exchange.'],
 ['spice','Erisdar','Lumina',8700,'luminous','convoy','sea','Lumina expedition','Long-haul expedition. Commercial spices usually move through intermediaries.'],
 ['basilica','Kennberg','Pontificate of Eris',0,'inland','regular','road','Basilica Road','Pontifical toll exemption. Eligibility for other travelers is unspecified.','Erisian Basilica Road'],
 ['homes','Eisenheart','Mortvagn',0,'inland','regular','road','Grimmel study','Illustrative street network. The two households are 12 km apart.','Grimmel Republic'],
 ['lift','Allnight','Ryarion',0,'inland','regular','lift','Sky Elevator','Coronation route. Access, height and duration are unquantified.','Sky Elevator'],
 ['ice','Marko','Malbodor',200,'north','winter','ice','Kutten Ice-Road','Frozen river, sled and sail. Four months open, dates unknown.','Kutten Ice-Road'],
 ['cut','Xeti Sea',"Beast's Bay",12,'bay','regular','canal','Vennerian Channel','12 km towed crossing. Charged per 185 m cable in Vennerian Ducats.','Vennerian Channel']
].map(([id,a,b,span,sphere,when,type,title,info,source='Trade Routes'])=>{
 const [low,high]=Array.isArray(span)?span:[span,0];
 return {id,a,b,sphere,when,type,title,info,source,low,high,km:high?(low+high)/2:low,toll:id==='wagon'||id==='cut'}
});
const closures8=[
 ['Sister','Lung',4700,'Violent, nearly impassable seas.'],
 ['Lung','Zahor',1400,'Lung is closed even across this short distance.'],
 ['Demon Continent','Merratodoni',22000,'No supply chain across the Formingar Ocean. The Groom lies in the passage.'],
 ['Erisdar','Moonfang',15800,'No feasible Wolf Ocean supply chain.'],
 ['Erisdar','Tabontabar',16200,'No direct chain to the Far East.'],
 ['Meble','Merratodoni',8000,'At least 8,000 km. Sousu has no organized Greater Ocean service.'],
 ['Kutten','Merratodoni',14000,'At least 14,000 km. No direct service.']
].map(([a,b,km,reason])=>({a,b,km,reason}));
const pair8=(e,a,b)=>e.a===a&&e.b===b||e.a===b&&e.b===a;
function restriction8(a,b){
 const row=closures8.find(e=>pair8(e,a,b));if(row)return row;
 if([a,b].some(t=>t==='Lung'||t==='Sister'))return {reason:'Sister and Lung are isolated by violent seas. No trade service.'};
 if([a,b].includes('Alborric'))return {reason:'Frozen ocean. Only a seasonal foot approach from Kramsadar is described. No quantified service.'};
 return null
}
const profiles8={
 merchant:['Merchant',150,30,40,24,['sea','road','ice','canal','lift']],
 captain:['Ship captain',150,30,40,24,['sea','canal']],
 wagon:['Wagon caravan',150,22,30,24,['road']],
 pilgrim:['Pilgrim',150,24,30,24,['road','sea','lift','canal']],
 courier:['Mounted courier',150,65,40,24,['road','sea','ice','canal','lift']],
 walker:['Walker',150,24,24,24,['road']]
};
const types8={sea:'Sailing',road:'Road',canal:'Towpath',ice:'Ice road',lift:'Elevator'};
const cargo8=['Passenger','Bulk','Heavy','Luxury'];
const goodClass8={
 'Romanium':'Heavy','Gold':'Luxury','Lumina Spices':'Luxury','Northwood Timber':'Bulk','Dwarven Iron and Steel':'Heavy','Kobre Coal and Coke':'Heavy','South Marble':'Heavy','Tyrian Purple Dye':'Luxury','Kutten Furs and Ivory':'Luxury','Arctic Salt':'Heavy','Meble Pearls':'Luxury','Luminous Pearls':'Luxury','Cubri Cowries':'Luxury','Mia Jade':'Luxury','Demonic Ash-Iron':'Heavy','Tuba Plumes':'Luxury','Marti Hides and Wolf Pelts':'Heavy','Xeti Copper':'Heavy','Dissenbarg Grain':'Bulk','South Sun Incense and Goldleaf':'Luxury'
};
const examples8={
 'Dissenbarg Grain':['chain','Dissenbarg'],'Meble Pearls':['pearls','Meble'],'Kobre Coal and Coke':['goblin','Kobre'],'Tyrian Purple Dye':['purple','Merratodoni'],'Kutten Furs and Ivory':['monsoon','Kutten'],'Arctic Salt':['monsoon','Kutten'],'Demonic Ash-Iron':['horn',"Demon's Horn"],'Xeti Copper':['rim','Xeti'],'Marti Hides and Wolf Pelts':['aelefer','Marti'],'South Sun Incense and Goldleaf':['sun','South Sun Empire'],'Tuba Plumes':['goblin','Tuba'],'Gold':['sun','South Sun Empire']
};
const interval8={sea:[1,1000],road:[1,500],ice:[1,500],canal:[1,500],range:[100,3000],rest:[0,30],transfer:[0,30],border:[0,30],tariff:[0,100000],units:[1,1000000],buy:[0,1000000],sell:[0,1000000],daily:[0,1000000]};
const choices8={profile:Object.keys(profiles8),window:['all','regular','season','autumn','winter'],metric:['fast','short'],cargo:cargo8,good:['',...Object.keys(goodClass8)]};
const edge8=id=>links8.find(e=>e.id===id);
const defaults8=()=>({from:'Dissenbarg',to:'Erisdar',profile:'merchant',window:'all',metric:'fast',cargo:'Bulk',good:'Dissenbarg Grain',sea:150,road:30,ice:40,canal:24,range:800,rest:0,transfer:0,border:0,tariff:0,units:1,buy:0,sell:0,daily:0,avoid:false,relay:false,closed:[],denied:0});
function permitted8(e,p){
 if(!profiles8[p.profile][5].includes(e.type))return 'Unavailable to this traveler';
 if(p.closed.includes(e.id))return 'Closed in your scenario';
 if(p.avoid&&e.toll)return 'Paid crossings excluded';
 if(e.when==='regular'||p.window==='all')return '';
 if(e.when==='convoy')return 'Expedition access required';
 if(p.window==='regular')return 'Seasonal service excluded';
 if(p.window==='season'||p.window===e.when)return '';
 return e.when==='season'?'Operating months unknown':windows8[e.when]+' required'
}
function segment8(e,p,back=false){
 const a=back?e.b:e.a,b=back?e.a:e.b;
 let pts=[stops[a],stops[b]];
 if(e.id==='homes'){pts=walkBetween('h0','h1').pts;if(back)pts.reverse()}
 if(e.id==='goblin')pts.splice(1,0,[3478.023,2653.818]);
 const km=e.type==='lift'?null:e.km||measurePath(pts);
 const runs=e.type==='road'?surveyLine(pts).runs.map(r=>r.id):[];
 const crossings=runs.slice(1).filter((k,i)=>k.startsWith('p')&&runs[i].startsWith('p')).length;
 const rate=p[e.type],hours=km===null?null:km/rate*24;
 const stopsAt=d=>Math.max(0,Math.ceil(d/p.range)-1);
 const calls=e.type!=='sea'?0:e.id==='goblin'?1+2*stopsAt(km/2):stopsAt(km);
 const delay=calls*p.rest+crossings*p.border;
 const days=hours===null?null:hours/24+delay;
 const tariff=e.toll?p.tariff*(e.id==='cut'?Math.ceil(12000/185):1):0;
 const reason=permitted8(e,p)||(p.denied&&runs.includes('p'+p.denied)?'Restricted territory in your scenario':'');
 return {e,a,b,pts,km,runs,crossings,calls,delay,days,tariff,reason}
}
function route8(p){
 if(p.from===p.to)return {error:'Choose two different endpoints.'};
 const direct=restriction8(p.from,p.to);
 if(direct&&!p.relay)return {error:direct.reason,direct};
 const cost=new Map([[p.from,0]]),paths=new Map([[p.from,[]]]),done=new Set(),reasons=new Set();
 while(true){
  const u=[...cost.keys()].filter(k=>!done.has(k)).sort((a,b)=>cost.get(a)-cost.get(b))[0];
  if(!u||u===p.to)break;
  done.add(u);
  for(const e of links8){
   if(e.a!==u&&e.b!==u)continue;
   const v=e.a===u?e.b:e.a;if(done.has(v))continue;
   const leg=segment8(e,p,u===e.b);
   if(leg.reason){if(u===p.from||v===p.to)reasons.add(leg.reason);continue}
   const delta=p.metric==='fast'?(leg.days??0)+(u===p.from?0:p.transfer):(leg.km??0);
   if(cost.get(u)+delta<(cost.get(v)??Infinity)){
    cost.set(v,cost.get(u)+delta);paths.set(v,[...paths.get(u),leg])
   }
  }
 }
 const legs=paths.get(p.to);
 if(!legs)return {error:(direct?direct.reason+' ':'')+'No matching chain in the register. '+[...reasons].join(' · '),direct};
 const sum=f=>legs.reduce((n,l)=>n+f(l),0),unknown=legs.some(l=>l.km===null),ranged=legs.some(l=>l.e.high);
 const km=unknown?null:sum(l=>l.km),days=unknown?null:sum(l=>l.days)+p.transfer*(legs.length-1);
 const low=unknown?null:sum(l=>l.e.low||l.km),high=unknown?null:sum(l=>l.e.high||l.km);
 let elapsed=0;
 for(const [i,l]of legs.entries()){
  elapsed+=i?p.transfer:0;l.start=elapsed;l.end=l.days===null?null:elapsed+l.days;
  elapsed=l.end
 }
 const toll=sum(l=>l.tariff),paid=legs.some(l=>l.e.toll);
 const exception=legs.find(l=>examples8[p.good]?.[0]===l.e.id&&examples8[p.good][1]===l.a);
 const over=d=>p.cargo==='Bulk'?d>=2000:p.cargo==='Heavy'?d>=5000:false;
 const verdict=unknown?'Unmeasured passage':p.cargo==='Passenger'?'Passenger itinerary':over(low)?'Beyond normal cargo range':over(high)?'Range depends on actual ports':high>8000?'Long haul · luxury scale':'Within indicative range';
 const expenses=unknown?null:p.buy*p.units+p.daily*days+toll;
 return {legs,direct,km,low,high,ranged,days,calls:sum(l=>l.calls),crossings:sum(l=>l.crossings),toll,paid,verdict,exception:exception?.e.title||'',expenses,net:unknown?null:p.sell*p.units-expenses,pts:legs.flatMap((l,i)=>i?l.pts.slice(1):l.pts)}
}
// Persist only inputs. Recompute results on restore. Reject malformed snapshots before any merge.
const freightKey='geor.transport.1';
let manifests=[],freightStored=true;
function cleanPlan8(p){
 if(!p||!Object.hasOwn(stops,p.from)||!Object.hasOwn(stops,p.to)||typeof p.from!=='string'||typeof p.to!=='string'||p.from===p.to)throw Error('Invalid endpoints');
 const result=defaults8();
 for(const key of Object.keys(result))result[key]=p[key];
 for(const [k,vs]of Object.entries(choices8))if(!vs.includes(p[k]))throw Error('Unknown travel option');
 for(const [k,[a,b]]of Object.entries(interval8))if(!Number.isFinite(p[k])||p[k]<a||p[k]>b)throw Error('Invalid travel number');
 if(!Number.isInteger(p.units)||typeof p.avoid!=='boolean'||typeof p.relay!=='boolean'||!Array.isArray(p.closed)||!p.closed.every(edge8)||new Set(p.closed).size!==p.closed.length||!(p.denied===0||regions.includes(p.denied)))throw Error('Invalid access rule');
 result.closed=p.closed.slice();return result
}
function readManifests(list=[]){
 if(!Array.isArray(list)||new Set(list.map(v=>v?.id)).size!==list.length)throw Error('Invalid travel plans');
 return list.map(v=>{
  if(!v||typeof v.id!=='string'||!/^[a-z0-9-]{1,80}$/i.test(v.id)||typeof v.name!=='string'||!v.name.trim()||v.name.length>96)throw Error('Invalid plan name');
  return {id:v.id,name:v.name,plan:cleanPlan8(v.plan)}
 })
}
function initFreight(){try{manifests=readManifests(JSON.parse(localStorage.getItem(freightKey)||'[]'))}catch{freightStored=false}}
function mergeManifests(list,replace){
 const map=new Map(manifests.map(m=>[m.id,m]));
 for(const v of list)if(replace||!map.has(v.id))map.set(v.id,v);
 manifests=[...map.values()];
 try{localStorage.setItem(freightKey,JSON.stringify(manifests));freightStored=true}catch{freightStored=false}
}

// Interpolation is schematic. Allocate supply calls at even intervals per stage.
// A road's modeled border delay is charged at its end, away from schematic crossings.
function progress8(r,p,d){
 const t=lim(d,0,r.days);
 if(t>=r.days)return {at:r.pts.at(-1),label:'Arrived at '+p.to,km:r.km};
 let km=0;
 for(const l of r.legs){
  if(t<l.start)return {at:l.pts[0],label:'Transfer at '+l.a,km};
  if(t>=l.end){km+=l.km;continue}
  const moving=l.days-l.delay,step=moving/(l.calls+1),local=t-l.start;
  const section=Math.min(l.calls,Math.floor(local/(step+p.rest)));
  const offset=local-section*(step+p.rest),fraction=(section+Math.min(1,offset/step))/(l.calls+1);
  const label=offset<step?l.a+' → '+l.b:section<l.calls?'Supply call '+(section+1)+' · estimated':'Border allowance';
  const shape=l.pts,dist=measurePath(shape);let remaining=dist*fraction;
  for(let i=1;i<shape.length;i++){
   const length=measurePath([shape[i-1],shape[i]]);
   if(remaining<=length||i===shape.length-1)return {at:along(shape[i-1],shape[i],lim(remaining/length,0,1)),label,km:km+fraction*l.km};
   remaining-=length
  }
 }
 return {at:r.pts.at(-1),label:'Arrived at '+p.to,km:r.km}
}
