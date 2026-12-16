let traveler10=julian10,shown10=null,progress10=0,speed10=1,run10=0,followCamera10=false;
let censusYear10=597,censusPrivate10=true,census10=[],filter10='';
const active10=()=>['journeys10','edit10','where10'].includes(page);
const listPeople10=()=>people.map(i=>[i,profileName(i)]);
const points10=()=>shown10?.stops.map(s=>s.at)||[];
const selected10=()=>shown10?.stops[Math.floor(progress10)];
function sample10(points,q){
 if(!points.length)return;
 q=lim(q,0,points.length-1);
 const i=Math.floor(q);
 return q===i?points[i]:along(points[i],points[i+1],q-i)
}
function exit10(){
 if(active10())$('era').textContent=dateName(year);
 stop10();$('pathRail10').hidden=true;document.body.classList.remove('traveling10')
}
function stop10(){
 if(run10)cancelAnimationFrame(run10);
 run10=0;if($('play10'))$('play10').textContent='Play'
}
function prepare10(){
 setMode('political');setStrata('combined',false);
 document.body.classList.add('traveling10')
}
function fit10(pts){
 if(!pts.length)return;
 let u=pts[0][0],lo=u,hi=u;
 for(let i=1;i<pts.length;i++){
  u+=stepX(pts[i-1][0],pts[i][0]);lo=Math.min(lo,u);hi=Math.max(hi,u)
 }
 const vs=pts.map(p=>p[1]),top=Math.min(...vs),bottom=Math.max(...vs);
 const s=Math.max(fit,Math.min(fit*55,W*.72/Math.max(hi-lo,.001),H*.55/Math.max(bottom-top,.001)));
 glide((lo+hi)/2,(top+bottom)/2+Math.min(32,H*.08)/s,s)
}
function drawPaths10(){
 pins=[];
 $('era').textContent=page==='where10'?dateName(censusYear10):'597 base map';
 $('tip').textContent=page==='edit10'?'Click to place a stop':page==='where10'?'Recorded locations · 597 reference map':'Select a stop · Dashed lines are schematic';
 const editing=page==='edit10',census=page==='where10';
 const rows=editing?working10.stops:census?census10.map(r=>r.s):shown10?.stops||[];
 const pts=rows.map(s=>s.at),c=base;
 c.save();c.fillStyle='#0c1c2552';c.fillRect(0,0,W,H);
 if(!census){
  c.lineCap='round';
  for(let j=1;j<pts.length;j++){
   const a=pts[j-1],b=pts[j],[left,top]=screen(a),dx=stepX(a[0],b[0])*z,dy=(b[1]-a[1])*z,period=PW*z;
   for(let n=Math.ceil((-left-Math.max(0,dx)-5)/period);n<=(W-left-Math.min(0,dx)+5)/period;n++){
    const u=left+n*period;
    c.beginPath();c.moveTo(u,top);c.lineTo(u+dx,top+dy);
    c.lineWidth=5;c.strokeStyle='#10262fe6';c.stroke();
    c.setLineDash([6,7]);c.lineWidth=2.3;c.strokeStyle=editing?'#ffca98':'#ffdf8e';c.stroke();c.setLineDash([])
   }
  }
 }
 const groups=new Map();
 pts.forEach((at,j)=>{const key=at.join(',');if(!groups.has(key))groups.set(key,[]);groups.get(key).push(j)});
 for(const ids of groups.values()){
  const j=!census&&!editing&&ids.includes(Math.floor(progress10))?Math.floor(progress10):ids[0],s=rows[j],at=s.at,[a,b]=screen(at);
  if(a<0||a>W||b<0||b>H)continue;
  const title=census?(ids.length===1?profileName(census10[j].i):new Set(ids.map(k=>census10[k].i)).size+' profiles'):s.name;
  const short=title.length>23?title.slice(0,22)+'…':title;
  const badge=census?'':ids.length>3?(j+1)+'+':ids.map(k=>k+1).join('·');
  const color=census?'#eabada':editing?'#ffca98':'#ffe29c';
  const action=census?'group10':editing?'editStop10':'stopAt10';
  const count=pins.length;
  ticket(at,(badge?badge+'   ':'')+short,action,j,color,a>W*.62?'left':'right');
  if(pins.length===count&&!census&&pts.length<12)ticket(at,badge,action,j,color,'left',true);
  c.beginPath();c.arc(a,b,6,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=2;c.fillStyle='#122b31';c.fill();c.stroke();
  pins.push({l:a-8,r:a+8,t:b-8,b:b+8,action,arg:String(j),a0:a,b0:b})
 }
 if(editing&&pending10){
  const [a,b]=screen(pending10);
  c.beginPath();c.arc(a,b,10,0,2*Math.PI);c.strokeStyle='#17313a';c.lineWidth=6;c.stroke();c.strokeStyle='#92ffe5';c.lineWidth=3;c.stroke()
 }
 c.restore()
}
function drawTraveler10(){
 if(page!=='journeys10'||!shown10)return;
 const [a,b]=screen(sample10(points10(),progress10)),c=over;
 c.save();
 const pts=points10();
 c.strokeStyle='#86f4ce';c.lineWidth=2.6;c.lineCap='round';
 for(let j=0;j<Math.ceil(progress10);j++){
  const start=pts[j],end=pts[j+1],fraction=Math.min(1,progress10-j);
  const [left,top]=screen(start),dx=stepX(start[0],end[0])*z*fraction,dy=(end[1]-start[1])*z*fraction,period=PW*z;
  for(let n=Math.ceil((-left-Math.max(0,dx)-5)/period);n<=(W-left-Math.min(0,dx)+5)/period;n++){
   c.beginPath();c.moveTo(left+n*period,top);c.lineTo(left+n*period+dx,top+dy);c.stroke()
  }
 }
 c.translate(a,b);c.rotate(Math.PI/4);
 c.fillStyle='#0d3d42';c.strokeStyle='#a8f3d4';c.lineWidth=2;c.fillRect(-8,-8,16,16);c.strokeRect(-8,-8,16,16);
 c.fillStyle='#fff2be';c.fillRect(-3,-3,6,6);c.restore()
}
function describe10(){
 const s=selected10(),index=Math.floor(progress10);
 $('detail10').innerHTML='<small>'+esc(s.kind+' · '+date10(s))+'</small><h3>'+esc(s.name)+'</h3>'+
 (s.note?note(s.note):'')+source10(s)+member10(s)+
 bar(btn('locate10','Locate'),s.start===null?'':btn('then10','See this year')) ;
 for(const el of panel.querySelectorAll('.stop10'))el.setAttribute('aria-current',String(+el.dataset.arg===index))
}
function seek10(q,focus=false,force=false){
 const pts=points10(),last=pts.length-1,old=Math.floor(progress10);
 progress10=lim(q,0,last);
 const index=Math.floor(progress10),s=selected10(),next=shown10.stops[index+1];
 if(force||old!==index){describe10();requestPaint()}
 $('scrub10').value=progress10;
 const name=progress10===index?s.name:s.name+' → '+next.name;
 $('label10').textContent=name;
 $('count10').textContent=(index+1)+' / '+pts.length;
 $('scrub10').setAttribute('aria-valuetext',name);
 if(focus)glide(...sample10(pts,progress10),z,0);
 else requestPaint(false)
}
function play10(){
 if(run10){stop10();return}
 const last=shown10.stops.length-1;if(last<1)return;
 if(progress10>=last)seek10(0,followCamera10);
 $('play10').textContent='Pause';
 let previous=performance.now();
 const tick=now=>{
  if(page!=='journeys10'||!run10)return;
  const dt=lim(now-previous,0,150);previous=now;
  seek10(progress10+dt*speed10/4200,followCamera10);
  if(progress10>=last){stop10();return}
  run10=requestAnimationFrame(tick)
 };
 run10=requestAnimationFrame(tick)
}
function attachRail10(){
 const rail=$('pathRail10'),last=shown10.stops.length-1;
 rail.hidden=false;
 rail.innerHTML='<div class="railHead9"><strong id="label10"></strong><span id="count10"></span></div>'+
 '<div class="railRow9"><button data-act="prev10" aria-label="Previous stop">‹</button><button id="play10" data-act="play10">Play</button><button data-act="next10" aria-label="Next stop">›</button>'+
 '<input id="scrub10" aria-label="Journey progress" type="range" min="0" max="'+last+'" step="any"><button data-act="speed10" id="speed10">'+speed10+'×</button></div>';
 for(const el of rail.querySelectorAll('input,button'))el.disabled=!last;
 $('scrub10').oninput=e=>{stop10();seek10(+e.target.value,followCamera10)};
 $('follow10').onchange=e=>{followCamera10=e.target.checked;if(followCamera10)seek10(progress10,true)};
 seek10(progress10,false,true)
}
function pickPath10(i,id='',q=0){
 const paths=pathsFor10(i),refs=facts10(i);
 if(refs.length)paths.push({id:'facts',uid:docs[i].uid,title:'Dated profile references',stops:refs});
 traveler10=i;shown10=paths.find(p=>p.id===id)||paths[0]||null;progress10=lim(q,0,Math.max(0,(shown10?.stops.length||1)-1));
 return paths
}
function visitPath10(i,id='',q=0){
 stop10();pickPath10(i,id,q);openView('journeys10',i)
}
views.journeys10=arg=>{
 stop10();prepare10();
 const i=arg!==''&&people.includes(+arg)?+arg:traveler10;
 const paths=pickPath10(i,i===traveler10?shown10?.id:'',i===traveler10?progress10:0),p=shown10;
 const privatePath=p?.id.startsWith('j-');
 $('pathRail10').hidden=true;
 return ['Character journeys',
  combo('person10','Person or family',listPeople10(),i)+
  (p?combo('path10','Journey',paths.map(t=>[t.id,t.title+(t.id.startsWith('j-')?' · Private':'')]),p.id):'')+
  bar(btn('new10','New journey'),btn('where10','Who was where'))+
  (working10?btn('edit10','Resume working copy','',profileName(who10(working10.uid))):'')+
  (p?'<div class="meta10">'+(privatePath?'Private journey':p.id==='facts'?'Timeline references':'Book sequence')+' · '+p.stops.length+' stops</div>'+
  '<article class="record9" id="detail10"></article>'+
  bar(btn('fit10','Fit journey'),btn('person','Profile',i))+
  '<label class="checkrow"><input id="follow10" type="checkbox" '+(followCamera10?'checked':'')+'>Follow marker</label>'+
  note('Stops use the 597 map. The trail is schematic. Each leg gets equal playback time regardless of distance or dates.')+
  cap('Stops')+p.stops.map((s,j)=>'<button class="stop10" data-act="stopAt10" data-arg="'+j+'"><span>'+(j+1)+'</span><b>'+esc(s.name)+'</b><small>'+esc(date10(s))+'</small></button>').join('')+
  bar(btn('copy10','Make a copy'),privatePath?btn('revise10','Edit journey'):'')+
  (measurePath(points10())>1e-8?btn('trace10','Inspect crossings','','597 map'):'')+
  btn('export10','Export journey JSON')+(privatePath?btn('delete10','Delete private journey'):''):
  note('No dated location or journey for this profile. You can add a private journey or read the biography.')+profileBtn(i))+
  cap('Book journeys')+stories10.map(row=>btn('openPath10',row.title,row.id,profileName(who10(row.uid)))).join('')+
  summaryList('Saved journeys',personal10.map(row=>btn('openPath10',row.title,row.id,profileName(who10(row.uid)))))+
  (!stored10?note('Session only. Export a full backup before closing.'):'')+btn('backup','Backup & restore'),()=>{
   $('person10').onchange=e=>visitPath10(+e.target.value);
   if(p){
    $('path10').onchange=e=>visitPath10(i,e.target.value);
    attachRail10();fit10(points10())
   }
  }]
};
Object.assign(actions,{
 openPath10:id=>{const p=[...stories10,...personal10].find(v=>v.id===id);if(p)visitPath10(who10(p.uid),id)},
 fit10:()=>{stop10();followCamera10=false;$('follow10').checked=false;fit10(points10())},
 play10,prev10:()=>{stop10();seek10(Math.ceil(progress10)-1,followCamera10)},
 next10:()=>{stop10();seek10(Math.floor(progress10)+1,followCamera10)},
 speed10:()=>{speed10=speed10===4 ? .5 : speed10*2;$('speed10').textContent=speed10+'×'},
 stopAt10:j=>{stop10();seek10(+j,followCamera10);$('detail10').scrollIntoView({block:'nearest'})},
 locate10:()=>{stop10();seek10(Math.floor(progress10));glide(...selected10().at,Math.max(z,fit*32))},
 then10:()=>{censusYear10=selected10().start;filter10='';openView('where10')},
 trace10:()=>{stop10();startCourse(points10().map(p=>p.slice()),shown10.title.slice(0,96))},
 export10:()=>writeFile('Geor-journey.json',report10(shown10))
});
function lookup10(fitMap=true){
 const i=filter10===''?-1:Number(filter10),rows=locations10(censusYear10,censusPrivate10);
 census10=rows.filter(r=>i<0||r.i===i);
 const names=new Set(census10.map(r=>r.i));
 const list=census10.map(({i,s,label},j)=>'<article class="record9" id="personAt10-'+j+'"><small>'+esc(label+' · '+s.kind+' · '+date10(s))+'</small><h3>'+esc(profileName(i))+'</h3>'+
  btn('zoomHere10',s.name,j,'Locate')+source10(s)+btn('readHere10','Open journey',j)+'</article>').join('');
 $('hits10').innerHTML=cap(dateName(censusYear10)+' · '+names.size+' profiles')+
 (list||note('No location evidence matches this year.'))+(i>=0?profileBtn(i):'');
 if(fitMap)fit10(census10.map(r=>r.s.at));
 requestPaint()
}
views.where10=()=>{
 prepare10();
 return ['Who was where',inp('date10','Year · negative for BGD',censusYear10,'number')+
 combo('filter10','Person or family',[['','All profiles'],...listPeople10()],filter10)+
 '<label class="checkrow"><input id="private10" type="checkbox" '+(censusPrivate10?'checked':'')+'>Include private journeys and event pins</label>'+
 bar(btn('show10','Show on map'),btn('seeYear10','Historical atlas'))+
 note('These records locate events within a year. Multiple stops can share a date. An affiliation, an undated visit or the absence of a later record cannot establish a current location.')+
 '<div id="hits10"></div>',()=>{
  $('date10').onchange=actions.show10;$('filter10').onchange=actions.show10;$('private10').onchange=actions.show10;lookup10()
 }]
};
Object.assign(actions,{
 show10:()=>{
  const t=$('date10').valueAsNumber;
  if(!inCalendar(t)){$('date10').value=censusYear10;return}
  censusYear10=t;filter10=$('filter10').value;censusPrivate10=$('private10').checked;lookup10()
 },
 seeYear10:()=>{pastPick='';pastPoint=null;pastCompare=null;followed9=filter10===''?-1:+filter10;pastLayer='combined';atlasHistory9.local=censusPrivate10;atlasHistory9.people=true;setYear(censusYear10);openView('past')},
 group10:j=>$('personAt10-'+j)?.scrollIntoView({block:'center'}),
 zoomHere10:j=>glide(...census10[j].s.at,fit*32),
 readHere10:j=>{
  const r=census10[j],p=[...stories10,...personal10].find(p=>p.id===r.path);
  if(p)visitPath10(who10(p.uid),p.id,r.index);
  else visitPath10(r.i,'facts',Math.max(0,facts10(r.i).findIndex(s=>s.name===r.s.name&&s.start===r.s.start)))
 }
});
actions.linked10=arg=>{
 const [id,j]=arg.split(':'),p=[...stories10,...personal10].find(v=>v.id===id);
 if(p)visitPath10(who10(p.uid),id,+j)
};
actions.lookupYear10=()=>{
 censusYear10=year;censusPrivate10=atlasHistory9.local;filter10=followed9<0?'':String(followed9);
 openView('where10')
};
