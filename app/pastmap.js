// Both panes share the same camera. Their geometry is evaluated independently
// against the frozen 597 mesh, never by mutating the editor or clock mid-paint.
const fixedRegions9=new Map(regions.map((k,i)=>[k,surveyShapes[i].s]));
const orionGround9={box:fixedRegions9.get(orion).box,d:ground};
const historicalOffset9=u=>pastCompare===null?0:(u<W/2?-1:1)*W/4;
function periodShapes9(rows){
 const moved=new Map();
 for(const d of rows)if(d.type==='Border vertex'){
  const [[a,b],[u,v]]=d.xy.map(([s,t])=>[(s-ox)/ux,(t-oy)/uy]);
  for(const k of regions){
   if(!editable(k))continue;
   const s=moved.get(k)||fixedRegions9.get(k);
   if(a<s.box[0]-.00001||a>s.box[2]+.00001||b<s.box[1]-.00001||b>s.box[3]+.00001)continue;
   let hit=false;
   const loops=rings(s).map(r=>r.map(p=>{if(Math.hypot(a-p[0],b-p[1])<1e-6){hit=true;return [u,v]}return p}));
   if(hit)moved.set(k,{box:[Math.min(s.box[0],u),Math.min(s.box[1],v),Math.max(s.box[2],u),Math.max(s.box[3],v)],loops,d:loops.map(r=>'M'+r.join(' ')+'Z').join('')})
  }
 }
 return moved
}
const visibleRegion9=(k,t)=>pastLayer!=='below'&&(!eth.has(k)||t>=-421)&&(pastLayer==='combined'||(pastLayer==='sky')===sky.has(k));
function pointAt9(p,t){
 const [u,v]=p,i=(u-ox)/ux,j=(v-oy)/uy;
 const rows=atlasHistory9.local?periodDrafts9(t):[];
 const custom=atlasHistory9.local?Studio.pick(p,t,pastLayer,true):null;
 if(custom!==null)return {k:0,world:0,here:[],known:[],ref:Studio.nation(custom)?.name||'Unclaimed'};
 const moved=periodShapes9(rows);
 let k=owner(earth,i,j);
 if(moved.size||z>=12){
  const shape=n=>moved.get(n)||fixedRegions9.get(n);
  if(!k||!contains(shape(k),i,j))k=regions.find(n=>contains(shape(n),i,j))||0
 }
 if(eth.has(k)&&(pastLayer==='surface'||t< -421))k=orion;
 if(!visibleRegion9(k,t))k=0;
 const world=(!k&&['combined','surface'].includes(pastLayer))?areaKeys.find(n=>contains(areas[n],u,v)):0;
 const here=rows.filter(d=>areaTypes.includes(d.type)?polygonHas(d.xy,p):d.type==='Merge'?d.source===k:d.type==='Affiliation'&&d.target===k);
 const known=lastChanges9(t).filter(e=>e.shape&&keys[e.shape]===k);
 return {k,world,here,known,ref:k?parts[k].name:world?areaName(world):'No mapped territory'}
}
function pastClick(a,b){
 const hit=tap(a,b);
 if(hit){invoke(hit.action,hit.arg);return true}
 const p=coordinates(a-historicalOffset9(a),b);if(p[1]<0||p[1]>PH)return true;
 pastPoint=[wrap(p[0]),p[1]];pastPick='';pause9();refreshPast9();return true
}
function pastPlate9(t,rows,offset){
 const c=base,ref=t===597&&atlasHistory9.outlines,moved=periodShapes9(rows);
 const changes=new Map();
 for(const e of activeCases9(t))if(e.shape)changes.set(keys[e.shape],e);
 const land=[],islands=[];
 copies((left,X,Y,A,B)=>{
  left+=offset;X+=offset;
  if(pastLayer==='combined'||pastLayer==='surface'){
   for(const n of areaKeys){
    const path=chartPath(areas[n],left,y,z,z);
    if(path)land.push([0,path,areas[n].fill])
   }
  }
  for(const k of regions){
   if(!visibleRegion9(k,t))continue;
   const s=k===orion&&(t< -421||pastLayer==='surface')?orionGround9:moved.get(k)||fixedRegions9.get(k);
   const path=chartPath(s,X,Y,A,B);if(!path)continue;
   (sky.has(k)?islands:land).push([k,path,parts[k].fill])
  }
 });
 const fill=c.createLinearGradient(0,0,0,H);
 fill.addColorStop(0,'#a5af92');fill.addColorStop(.6,'#c6c49b');fill.addColorStop(1,'#969e79');
 const coast=new Path2D();
 for(const [,p] of land)coast.addPath(p);
 c.save();c.fillStyle='#91b5a1';c.shadowColor='#092430';c.shadowBlur=9;c.shadowOffsetY=3;c.fill(coast,'evenodd');c.restore();
 c.lineWidth=1.1;c.strokeStyle='#c6c49b';c.stroke(coast);c.fillStyle=fill;c.fill(coast,'evenodd');
 function hatch(p,color){
  c.save();c.clip(p,'evenodd');c.beginPath();c.lineWidth=1;c.strokeStyle=color;
  for(let u=-H;u<W;u+=7){c.moveTo(u,H);c.lineTo(u+H,0)}c.stroke();c.restore()
 }
 for(const [k,p,color] of land){
  if(ref){
   const status=k&&atlasHistory9.imperial&&priorAffiliation[k];
   c.fillStyle=status?'#d6ab5e':color;c.globalAlpha=status ? .92 : .7;c.fill(p,'evenodd');c.globalAlpha=1;
   c.strokeStyle='#263c3bba';c.lineWidth=.75;c.stroke(p);
   if(status==='inferred')hatch(p,'#6e492e')
  }else if(atlasHistory9.outlines&&changes.has(k)){
   const e=changes.get(k);c.fillStyle=e.id==='quake'?'#b97150':'#6f9885';c.fill(p,'evenodd');
   hatch(p,'#f2eac188');c.strokeStyle='#57482d';c.lineWidth=1.3;c.setLineDash([5,3]);c.stroke(p);c.setLineDash([])
  }
  if(k&&(moved.has(k)||rows.some(d=>d.type==='Merge'&&d.source===k||d.type==='Affiliation'&&d.target===k))){
   const d=rows.findLast(d=>d.type==='Merge'&&d.source===k||d.type==='Affiliation'&&d.target===k);
   c.fillStyle=d?d.fill+'c8':'#d891668f';c.fill(p,'evenodd');c.strokeStyle='#693d2e';c.lineWidth=2;c.stroke(p)
  }
 }
 if(islands.length){
  const top=new Path2D();
  for(const [,p]of islands)top.addPath(p);
  c.save();c.fillStyle='#89c7b2';c.shadowColor='#173338d9';c.shadowBlur=10;c.shadowOffsetY=7;c.fill(top,'evenodd');c.restore();
  for(const [k,p,cl]of islands){
   c.fillStyle=ref?cl:'#8ac7b7';c.fill(p,'evenodd');c.lineWidth=ref ? .8 : .55;c.strokeStyle=ref?'#264a47':'#8ac7b7';c.stroke(p)
  }
 }
}
function pastPane9(t,L,R,offset){
 const c=base,rows=atlasHistory9.local?periodDrafts9(t):[],narrow=R-L<335;
 const map=p=>{const [a,b]=screen(p);return [a+offset,b]};
 c.save();c.beginPath();c.rect(L,0,R-L,H);c.clip();
 const ocean=c.createLinearGradient(0,0,W*.5,H);ocean.addColorStop(0,'#1c4550');ocean.addColorStop(1,'#285360');
 c.fillStyle=ocean;c.fillRect(L,0,R-L,H);
 pastPlate9(t,rows,offset);
 if(atlasHistory9.local)Studio.draw(c,t,pastLayer,x+offset);
 c.lineWidth=.7;c.strokeStyle='#dde6c52a';const step=PW*z/2**Math.round(Math.log2(PW*z/100));
 c.beginPath();for(let u=wrap(x+offset,step);u<W;u+=step){c.moveTo(u,0);c.lineTo(u,H)}
 for(let v=wrap(y,step);v<H;v+=step){c.moveTo(L,v);c.lineTo(R,v)}c.stroke();
 const visible=(a,b,r=0)=>a>=L-r&&a<=R+r&&b>=-r&&b<=H+r;
 const labels=[];
 const add=(at,name,action,arg,color,priority=0)=>{if(at)labels.push({at,name,action,arg,color,priority})};
 const surface=pastLayer==='combined'||pastLayer==='surface',skyView=pastLayer==='sky'||pastLayer==='combined';
 const pick=case9(pastPick);
 if(atlasHistory9.land){
  if(t>=0&&surface){
   const [a,b]=map(GROOM9),r=lim(87*z,12,160);
   if(visible(a,b,r*2)){
    const glow=c.createRadialGradient(a,b,0,a,b,2*r);
    glow.addColorStop(0,'#421f2a');glow.addColorStop(.48,'#b94940e0');glow.addColorStop(1,'#b8433900');
    c.fillStyle=glow;c.fillRect(a-2*r,b-2*r,r*4,r*4);
    for(let i=0;i<4;i++){
     c.beginPath();for(let j=0;j<90;j++){const q=j*.057+i*Math.PI/2,r0=r*(.05+j/93);c.lineTo(a+Math.cos(q)*r0,b+Math.sin(q)*r0*.82)}
     c.strokeStyle=i%2?'#efae83ae':'#591b2e';c.lineWidth=Math.max(1,r*.032);c.stroke()
    }
    disc(a,b,r*.12,'#231c29')
   }
  }
  if(t>=-421&&surface){
   const [a,b]=map(chart(6025,4370)),r=lim(161*ux*z,6,400000);
   if(visible(a,b,r)){
    c.beginPath();c.ellipse(a,b,r,r*.79,-.25,0,Math.PI*2);c.fillStyle='#73473159';c.fill();c.lineWidth=2;c.strokeStyle='#834c39';c.stroke();
    c.setLineDash([3,5]);c.strokeStyle='#f1d9a0';c.stroke();c.setLineDash([])
   }
  }
  if(t>=-967&&surface){
   const [a,b]=map(BAOTH9);
   if(visible(a,b,32)){
    c.save();c.translate(a,b);c.rotate(.785);c.fillStyle=t>=-421?'#873828':'#e2be67';c.fillRect(-9,-9,18,18);c.strokeStyle='#403224';c.lineWidth=2;c.strokeRect(-9,-9,18,18);
    if(t>=-421){c.beginPath();c.moveTo(0,-10);c.lineTo(-3,-2);c.lineTo(3,2);c.lineTo(0,10);c.strokeStyle='#ffd7a0';c.stroke()}c.restore()
   }
  }
 }
 if(t===170&&surface&&atlasHistory9.exchange){
  c.save();c.setLineDash([5,6]);c.lineWidth=2;c.strokeStyle='#ffe3a1';
  if(z<100){const [a,b]=map(ven9),[u,v]=map(case9('tino').at);c.beginPath();c.moveTo(a,b);c.lineTo(u,v);c.stroke()}
  c.restore();add(ven9,'Venner','case9','tino',palette9.exchange,4)
 }
 if(t>=214&&t<=236&&surface&&atlasHistory9.rule)add(mark(keys['prassen-albridge']),'Prassen-Albridge','case9','conflict',palette9.rule,3);
 if(t>=544&&surface&&atlasHistory9.rule)for(const title of ['Neopao','Koln'])add(label9(title),title,'case9','minir',palette9.rule,2);
 for(const e of activeCases9(t)){
  if(!surface&&!(skyView&&e.id==='rise'))continue;
  let title=e.title;
  if(e.id==='fall'||e.id==='ruins')title='Ruins of Baoth';
  if(e.id==='rise')title=skyView?'Ethimas · raised':'Crater · schematic';
  if(e.id==='groom')title='The Groom';
  if(e.id==='kutten'&&t>100)title='Kutten · after the rains';
  if(e.id==='minir')title='Dukedam · puppet';
  if(e.id==='conflict')title='Kennberg';
  if(e.id==='present')title='Kennberg · 597';
  if(e.id==='baoth')title='Baoth · seat';
  add(e.at,title,'case9',e.id,palette9[e.kind],pick?.group===e.group?9:e.t===t?5:1)
 }
 if(pick&&t<pick.t&&surface&&atlasHistory9[pick.kind]){
  const prev={fall:'Baoth · seat',rise:'Before the uplift',groom:'MELKOR',venner:'Before independence',rustred:'Glemor · parent duchy',quake:'Aelefer · vassal',taberis:'Taberis',minir:'Dukedam',aelefer:'Dagar succession',empire:'Before foundation',tino:'Lumina coast'};
  if(t===pick.t-1&&prev[pick.id])add(pick.at,prev[pick.id],'case9',pick.id,'#e0d8bf',12)
 }
 if((surface||skyView)&&atlasHistory9.people)for(const m of markersFor(t)){
  const k=registerOwner(m.at,'combined');
  if(m.kind==='Territory'?!visibleRegion9(k,t):!surface)continue;
  if(m.kind!=='Milestone'&&m.kind!=='My pin')add(m.at,m.name,'episode',m.key,'#f7d6eb',0)
 }
 if(surface&&followed9>=0)for(const {e,at} of recordsFor9(followed9)){
  if(at&&activeIn(e,t))add(at,docs[followed9].name+' · '+e.title,e.journey?'linked10':e.id?'episode':'person',e.journey?e.journey+':'+e.stop:e.id||followed9,e.id||e.own?'#bde9ff':'#ffbfde',20)
 }
 if(surface&&atlasHistory9.local)for(const m of memories)if(m.point&&activeIn(m,t))add(m.point,m.title,'episode',m.id,'#bde9ff',7);
 for(const d of rows){
  const poly=areaTypes.includes(d.type),line=lineTypes.includes(d.type);
  if(poly||line){
   c.save();c.translate(offset,0);const p=draftPath(d.xy,poly);
   if(poly){c.fillStyle=d.fill+'a8';c.fill(p,'evenodd')}
   c.strokeStyle=d.fill;c.lineWidth=2.4;c.stroke(p);c.restore()
  }
  const pt=d.type==='Merge'?mark(d.source):d.type==='Affiliation'?mark(d.target):d.xy[0];
  add(pt,'Draft · '+d.name,'revision',drafts.indexOf(d),palette9.draft,8)
 }
 const bottom=H-(pastFold?48:91);
 const used=[];
 for(const item of labels.sort((a,b)=>b.priority-a.priority)){
  const {at,name,action,arg,color}=item,[a,b]=map(at);
  if(!visible(a,b)||used.some(q=>Math.hypot(q[0]-a,q[1]-b)<5))continue;
  used.push([a,b]);
  c.font=(narrow?'11':'12')+'px Georgia';
  let label=name;
  while(label.length>1&&c.measureText(label).width>Math.min(195,R-L-37))label=label.slice(0,-1);
  if(label!==name)label+='…';
  const w=c.measureText(label).width+18;
  let rect=null;
  for(const j of [0,1,-1,2,-2]){
   const u=lim(a-w/2,L+4,R-w-4),v=b-36+j*28;
   if(v<55||v+23>bottom||pins.some(p=>p.r>u-3&&p.l<u+w+3&&p.t<v+26&&p.b>v-3))continue;
   rect=[u,v];break
  }
  if(rect){
   const [u,v]=rect;
   c.beginPath();c.moveTo(a,b);c.lineTo(u+w*.5,v+11);c.strokeStyle='#293f3e';c.lineWidth=1.1;c.stroke();
   c.fillStyle='#11282cf7';c.beginPath();c.roundRect(u,v,w,22,4);c.fill();c.strokeStyle=color;c.stroke();
   c.fillStyle=color;c.fillText(label,u+9,v+15)
  }
  const [u,v]=rect||[a-4,b-4];
  disc(a,b,5,'#18343a');disc(a,b,3,color);
  pins.push({l:u,r:u+(rect?w:8),t:v,b:v+(rect?22:8),action,arg,a0:a,b0:b})
 }
 if(pastPoint){const [a,b]=map(pastPoint);disc(a,b,8,'#102a36');disc(a,b,5,'#ffed9a');disc(a,b,2,'#102a36')}
 const tag=dateName(t)+(narrow?'':t===597?'  ·  Reference':t>597?'  ·  Future':'  ·  Evidence');
 c.font='bold 13px Georgia';const w=c.measureText(tag).width+24;
 c.fillStyle='#11262cf2';c.beginPath();c.roundRect((L+R-w)/2,13,w,28,5);c.fill();c.fillStyle='#ffe6ae';c.fillText(tag,(L+R-w)/2+12,32);
 c.restore()
}
function drawPast(){
 pins=[];
 for(const id of ['markers','locator','survey','ribbon','empireKey'])$(id).hidden=true;
 $('tip').textContent='597 AGD land reference · select a place to inspect';
 if(pastCompare!==null){
  pastPane9(pastCompare,0,W/2,-W/4);pastPane9(year,W/2,W,W/4);
  base.fillStyle='#e4c58a';base.fillRect(W/2-1,0,2,H)
 }else pastPane9(year,0,W,0)
}
