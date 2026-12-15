// The village plans are a removable layer in the atlas coordinate system.
// Each address uses a plot key, independent of its order or personal name.
const villages=[],studySites=new Map(),footways=new Map(),valleyTracks=[];
function registerSite(s){
 if(studySites.has(s.id))throw Error('Duplicate study site '+s.id);
 studySites.set(s.id,s);return s
}
const villagePoint=(v,u,w)=>kmAt(v.offset+(v.c*u-v.s*w)/1000,(v.s*u+v.c*w)/1000);
function villageLocal(v,[u,w]){
 const dx=(near(u,origin[0])-origin[0])*kmUnit*1000-v.offset*1000,dy=(w-origin[1])*kmUnit*1000;
 return [v.c*dx+v.s*dy,-v.s*dx+v.c*dy]
}
function footNode(id,p){
 if(!footways.has(id))footways.set(id,{id,p,edges:[]});
 return id
}
function footLink(a,b,name){
 const u=footways.get(a),v=footways.get(b),km=measurePath([u.p,v.p]);
 u.edges.push({id:b,name,km});v.edges.push({id:a,name,km})
}
function buildVillage(n){
 const angle=n ? .19 : -.12;
 const v={n,offset:n?6:-6,angle,c:Math.cos(angle),s:Math.sin(angle),name:n?'East village':'West village',
  xs:n?[-304,-190,-73,58,160,295]:[-295,-168,-57,57,180,302],
  ys:n?[-245,-132,-52,48,152,234]:[-219,-136,-48,48,131,228],
  streets:n?['Malt Row','Spinner Lane','Upper Green','East Road','Ash Lane','Lower Fields']:['Orchard Rise','Loom Lane','North Lane','West Road','Clay Lane','South Bank'],
  lanes:n?['Old Track','Wagon Lane','Hazel Street','Fountain Street','Long Lane','Edge Lane']:['Hay Track','Bell Lane','Market Street','Well Street','Elms Lane','Mill Track'],
  quarters:n?['North gardens','Weavers’ quarter','South farms']:['Upper orchards','Market quarter','Lower gardens'],
  lots:[],blocks:[],roads:[]};
 const at=(u,w)=>villagePoint(v,u,w),node=(u,w)=>footNode('j'+n+'_'+u+'_'+w,at(u,w));
 const gates=v.ys.map(()=>new Set(v.xs));
 const kinds=['House','House','Bakehouse','House','Weaver','Storehouse','House','Pottery','House','House','Joinery','House'];
 for(let j=0;j<5;j++)for(let i=0;i<5;i++){
  const l=v.xs[i],r=v.xs[i+1],t=v.ys[j],b=v.ys[j+1],block={i,j,l,r,t,b,park:false};
  v.blocks.push(block);
  const quarter=v.quarters[j<2?0:j===2?1:2];
  const add=lot=>{
   const {id,x,y,front,row}=lot;
   const site=registerSite({...lot,n,quarter,street:v.streets[row],p:at(x,y)});
   v.lots.push(site);gates[row].add(x);footNode(id,site.p);
   footLink(id,node(x,v.ys[row]),front<0?'North path':'South path')
  };
  if(i===2&&j===2){
   add({id:'h'+n,name:families[n]+' household',kind:'Household',x:0,y:0,w:n?27:24,h:n?16:14,front:1,row:3,l:-49,r:49,t:-41,b:41,seed:190+n});continue
  }
  if(i===(n?3:1)&&j===2){
   const x=Math.round((l+r)*.5);
   add({id:'square'+n,name:n?'Fountain green':'Market square',kind:'Square',x,y:0,w:0,h:0,front:1,row:3,l:l+6,r:r-6,t:t+6,b:b-6,seed:35+n});continue
  }
  if((i+j*2+n)%6===0||i===4&&j===0){block.park=true;continue}
  const count=Math.floor((r-l-10)/28);
  for(let side=0;side<2;side++)for(let slot=0;slot<count;slot++){
   const a=l+6+(r-l-12)*slot/count,c=l+6+(r-l-12)*(slot+1)/count;
   const seed=1+n*4096+j*400+i*40+side*10+slot;
   const x=Math.round((a+c)/2)+(seed*7%5)-2,row=j+side,front=side?1:-1;
   const y=v.ys[row]-front*(17+seed*13%6);
   const kind=kinds[(seed*17+i+j*3)%kinds.length];
   const number=(i+1)*10+slot*2+(side?1:2);
   add({id:'lot-'+[n,j,i,side,slot].join('-'),name:number+' '+v.streets[row],kind,
    x,y,w:13+seed*5%7,h:9+seed*3%5,front,row,l:a+.7,r:c-.7,t:side?(t+b)/2+1:t+6,b:side?b-6:(t+b)/2-1,seed})
  }
 }
 function road(pts,name,major){
  v.roads.push({pts,name,major});
  for(let i=1;i<pts.length;i++)footLink(node(...pts[i-1]),node(...pts[i]),name)
 }
 for(const [j,row]of gates.entries())road([...row].sort((a,b)=>a-b).map(u=>[u,v.ys[j]]),v.streets[j],j===3);
 for(const [i,col]of v.xs.entries())road(v.ys.map(w=>[col,w]),v.lanes[i],i===2||i===3);
 v.west=node(v.xs[0],48);v.east=node(v.xs.at(-1),48);
 villages.push(v)
}
function buildValley(){
 buildVillage(0);buildVillage(1);
 const path=(ids,name,trail=false)=>{
  valleyTracks.push({points:ids.map(id=>footways.get(id).p.map((a,i)=>(a-origin[i])*kmUnit)),trail});
  for(let i=1;i<ids.length;i++)footLink(ids[i-1],ids[i],name)
 };
 const ids=regionRoad.map(([a,b],i)=>footNode('way'+i,kmAt(a,b)));
 const [west,east]=villages;
 path([...ids.slice(0,5),west.west],'West approach');
 path([west.east,...ids.slice(5,12),east.west],'Bridge road');
 path([east.east,...ids.slice(12)],'East approach');
 const place=(id,name,kind,description)=>{
  const p=footways.get(id).p;registerSite({id,p,name,kind,description})
 };
 place('way8','River bridge','Bridge','The road narrows to a timber deck at the river. The bridge and stream are proposed features.');
 place('way7','Waystation','Rest stop','A sheltered halt on the western approach. The location is a proposal for the road study.');
 for(const [id,x,y,from,name,kind,desc]of [
  ['grove',-3.8,-2.18,'way6','West grove','Woodland','A footpath winds into a grove north of the western road.'],
  ['ravine',3.42,1.65,'way10','Ravine overlook','Ravine','The proposed trail ends on the near bank above a wooded gully.']
 ]){
  const p=footways.get(from).p;
  const via=footNode(id+'-turn',kmAt((x+(p[0]-origin[0])*kmUnit)/2+.15,(y+(p[1]-origin[1])*kmUnit)/2));
  footNode(id,kmAt(x,y));path([from,via,id],name+' trail',true);place(id,name,kind,desc)
 }
}
buildValley();
function walkBetween(from,to){
 if(!studySites.has(from)||!studySites.has(to)||from===to)return null;
 const best=new Map([[from,0]]),pending=new Set([from]),prev=new Map();
 while(pending.size){
  let a;for(const id of pending)if(a===undefined||best.get(id)<best.get(a))a=id;
  pending.delete(a);if(a===to)break;
  for(const e of footways.get(a).edges){
   const km=best.get(a)+e.km;
   if(km<(best.get(e.id)??Infinity)){best.set(e.id,km);pending.add(e.id);prev.set(e.id,{id:a,name:e.name})}
  }
 }
 if(!best.has(to))return null;
 const chain=[to];while(chain[0]!==from)chain.unshift(prev.get(chain[0]).id);
 const steps=[],pts=[];
 for(const [i,id]of chain.entries()){
  const p=footways.get(id).p;
  if(i){
   const name=prev.get(id).name;
   if(name!==steps.at(-1)?.name)steps.push({name,start:best.get(chain[i-1]),end:best.get(id)});
   else steps.at(-1).end=best.get(id)
  }
  // Drop intermediate collinear junctions while keeping every bend.
  if(pts.length>=2&&Math.abs(orient(pts.at(-2),pts.at(-1),p))<1e-12)pts.pop();
  pts.push(p.slice())
 }
 return {from,to,steps,pts,km:best.get(to)}
}
const siteById=id=>studySites.get(id);
const isEstate=s=>s?.n!==undefined;
const onEstate=(s,u,w)=>s.l<=u&&s.r>=u&&s.t<=w&&s.b>=w;
const onHouse=(s,u,w)=>s.w>0&&Math.abs(u-s.x)<=s.w/2&&Math.abs(w-s.y)<=s.h/2;
const localScale=()=>z/(1000*kmUnit);
const districtName=s=>isEstate(s)?villages[s.n].name:'Regional road';
function studyHit(point){
 if(!pilot||!['surface','combined'].includes(strata)||mode==='stars'||localScale()<.04)return null;
 for(const v of villages){
  const [u,w]=villageLocal(v,point);
  if(Math.abs(u)>320||Math.abs(w)>260)continue;
  if(localScale()<.34)return {id:'v'+v.n,name:v.name};
  const site=v.lots.find(s=>onEstate(s,u,w));
  if(site){
   const room=onHouse(site,u,w)&&isCutaway(site)?roomAt(site,u-site.x,w-site.y):null;
   return {id:site.id,name:siteName(site),site,room}
  }
 }
 return null
}
