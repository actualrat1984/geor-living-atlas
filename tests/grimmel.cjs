// Optional real-browser coverage for v7. Offline, disposable contexts.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.ATLAS_BROWSER});
 try{
 const page=await browser.newPage({viewport:{width:1430,height:885},reducedMotion:'reduce',offline:true,acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)});
 page.setDefaultTimeout(5000);
 const at=s=>page.locator(s),click=a=>at('#panel [data-act="'+a+'"]').first().click(),state=s=>page.evaluate(s);
 const home=()=>at('#dock button').first().click();
 const shot=async name=>{await at('#panel').evaluate(p=>p.scrollTop=0);await page.screenshot({path:resolve(process.env.ATLAS_SHOTS||'build',name+'.jpg'),quality:88})};
 const capture=async action=>{
  const pending=page.waitForEvent('download');await click(action);const file=await pending;
  return JSON.parse(fs.readFileSync(await file.path(),'utf8'))
 };
 await page.goto(pathToFileURL(resolve('Geor-Atlas-14.0.html')).href);
 await page.waitForFunction('typeof ready!=="undefined"&&ready');
 const act=(a,id)=>at('#panel [data-act="'+a+'"][data-arg="'+id+'"]').first().click();
 const tapMap=async p=>at('#ink').click({position:{x:p[0],y:p[1]}});
 const survey=async()=>{await home();await click('pilot')};
 await survey();await act('study','country');await act('study','area');await shot('survey-map');
 await act('study','v0');await shot('survey-village');
 const metrics=await state(`(()=>{
  const sites=[...studySites.values()],buildings=sites.filter(s=>s.w);
  const errors=[],verify=(t,key)=>{if(!t)errors.push(key)};
  const seen=new Set(['h0']);for(const key of seen)for(const e of footways.get(key).edges)seen.add(e.id);
  verify(seen.size===footways.size,'unconnected');
  for(const s of sites){
   verify(registerOwner(s.p,'surface')===keys['grimmel-republic'],s.id+' territory');
   verify(footways.has(s.id),s.id+' disconnected');
   const w=walkBetween(s.id,s.id==='h1'?'h0':'h1');
   verify(w&&w.pts.length<128&&Math.abs(measurePath(w.pts)-w.km)<1e-7,s.id+' length');
   verify(w.steps.at(-1).end===w.km&&w.steps.every((step,i)=>step.start===(w.steps[i-1]?.end??0)),s.id+' directions');
   if(!isEstate(s))continue;
   const v=villages[s.n],[x,y]=villageLocal(v,s.p);
   verify(Math.abs(x-s.x)+Math.abs(y-s.y)<1e-7&&studyHit(s.p)?.id===s.id,s.id+' transform');
   verify(s.x-s.w/2>=s.l&&s.x+s.w/2<=s.r&&s.y-s.h/2>=s.t&&s.y+s.h/2<=s.b,s.id+' bounds');
   verify(!v.lots.some(t=>s!==t&&s.l<t.r&&s.r>t.l&&s.t<t.b&&s.b>t.t),s.id+' overlap');
   if(!s.w)continue;
   const rooms=roomPlan(s);let space=0;
   for(const [l,t,r,b,name]of rooms){space+=(r-l)*(b-t);verify(roomAt(s,(l+r)/2,(t+b)/2)?.[4]===name,s.id+' '+name)}
   verify(Math.abs(space-s.w*s.h)<1e-7,s.id+' area')
  }
  const road=walkBetween('h0','h1'),straight=measurePath([homeAt(0),homeAt(1)]);
  verify(road.km>12&&Math.abs(straight-12)<1e-7&&Math.abs(walkBetween('h1','h0').km-road.km)<1e-7,'road');
  verify(walkBetween('h0','h0')===null&&walkBetween('missing','h1')===null,'unknown');
  for(const row of [[{}],[{id:'h0',name:'a',note:'n',star:false},{id:'h0',name:'b',note:'n',star:true}],[{id:'404',name:'x',note:'',star:false}]]){
   try{readFields(row);errors.push('malformed import')}catch{}
  }
  return {sites:sites.length,buildings:buildings.length,rooms:buildings.reduce((n,s)=>n+roomPlan(s).length,0),lots:villages.map(v=>v.lots.length),nodes:seen.size,straight,walk:road.km,errors:errors.slice(0,12)}
 })()`);
 console.log('Grimmel geometry',metrics);assert.deepEqual(metrics.errors,[]);
 const target=await state(`villages[0].lots.filter(s=>s.kind==='House').map(s=>({id:s.id,pt:screen(s.p)})).find(({pt:[x,y]})=>x>140&&x<W-160&&y>130&&y<H/2-68&&!tap(x,y))`);
 await tapMap(target.pt);assert.equal(await state('activeSite()?.id'),target.id);
 await click('insideSite');assert(await state('!!isCutaway(activeSite())'));
 await click('pickRoom');assert.equal(await state('pickedRoom'),'Living room');
 await click('toggleRoof');assert(await state('!isCutaway(activeSite())'));
 await click('insideSite');await tapMap(await state('screen(activeSite().p)'));assert.equal(await state('pickedRoom'),'Living room');
 const name='Amberfinch <test>',note='Private & local <b>record</b>';
 await at('#siteName').fill(name);await at('#siteNotes').fill(note);await at('#siteStar').check();await click('saveSite');
 assert.equal(await at('#siteNotes').inputValue(),note);assert.equal(await at('#panel h2').innerText(),name);
 await click('siteEvent');assert(await state('measurePath([fieldNotes.map(row=>siteById(row.id).p)[0],eventPoint])<1e-8'));
 await at('#lookup').click();await at('#term').fill('Amberfinch');await at('#choices [data-act="site"]').first().click();
 assert.equal(await state('activeSite().id'),target.id);
 await click('siteList');await at('#siteKind').selectOption('star');assert.equal(await at('#siteMatches [data-act="site"]').count(),1);
 await click('site');await click('walkAway');assert.equal(await state('walkFrom'),target.id);
 await at('#walkDestination').selectOption('ravine');assert.equal(await state('walking.to'),'ravine');
 await at('#walkOrigin').selectOption('ravine');assert.equal(await state('walking'),null);
 await at('#walkOrigin').selectOption('way8');await click('reverseWalk');assert.equal(await state('walking.from'),'ravine');
 await survey();await click('walkLocal');await shot('survey-walk');
 await at('#walkingPace').selectOption('5');await at('#walkSpeed').selectOption('600');
 await at('#walkRange').fill('5000');assert(await state('Math.abs(travelled-walking.km*.5)<.000001'));
 await click('followWalk');await click('playWalk');await page.waitForFunction('travelled>walking.km*.5');await click('walkFit');
 assert.equal(await at('#walkPlay').innerText(),'Pause');await click('followWalk');await click('playWalk');
 assert(await state('!walkFrame&&walkFollow'));await click('walkNext');await click('walkBack');
 await click('walkStep');await click('walkEnd');assert.match(await at('#walkRead').innerText(),/Arrived/);
 await click('traceWalk');assert(await state('course.length===walking.pts.length&&course[0]!==walking.pts[0]&&coursePace===30&&Math.abs(report.km-walking.km)<1e-6'));
 await survey();await act('study','v1');await click('localDistrict');await click('fitLocal');await click('site');
 assert.equal(await state('activeSite().n'),1);
 await survey();await act('study','i0');await act('pickRoom','1');await shot('survey-interior');
 await act('study','off');assert(await state('!pilot&&!studyHit(homeAt(0))'));
 await home();await click('backup');const data=await capture('everything');assert.deepEqual(data.fieldNotes,[{id:target.id,name,note,star:true}]);
 await page.reload();await page.waitForFunction('typeof ready!=="undefined"&&ready');assert.equal(await state('fieldNotes[0].name'),name);
 await state('localStorage.clear()');await page.reload();await page.waitForFunction('typeof ready!=="undefined"&&ready');
 await home();await click('backup');assert.equal(await state('fieldNotes.length'),0);
 const upload=v=>({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(v))});
 await at('#bundleFile').setInputFiles(upload(data));await click('merge');assert.equal(await state('fieldNotes[0].note'),note);
 data.fieldNotes[0].name='Other';await at('#bundleFile').setInputFiles(upload(data));await click('merge');assert.equal(await state('fieldNotes[0].name'),name);
 page.once('dialog',d=>d.accept());await at('#bundleFile').setInputFiles(upload(data));await act('merge','replace');assert.equal(await state('fieldNotes[0].name'),'Other');
 delete data.fieldNotes;await at('#bundleFile').setInputFiles(upload(data));await click('merge');assert.equal(await state('fieldNotes[0].name'),'Other');
 await page.setViewportSize({width:390,height:844});await survey();await act('study','v1');
 assert(await state('villages[1].lots.every(s=>studyHit(s.p)?.id===s.id)'));
 await click('pilot');await act('study','i1');await shot('survey-phone');
 assert(await state('!!isCutaway(activeSite())&&panel.scrollWidth<=panel.clientWidth+1'));
 await click('walkHere');await shot('survey-phone-walk');assert(await state('panel.scrollWidth<=panel.clientWidth+1'));
 await click('playWalk');await home();assert.equal(await state('walkFrame'),0);
 await click('journey');await click('walk');assert(await state('Math.abs(trip.km-walkBetween("h0","h1").km)<1e-7'));
 await click('walkJourney');assert(await state('walking.from==="h0"&&trip===null'));
 assert.deepEqual(errors,[]);
 console.log('Offline Chromium',browser.version(),'passed Grimmel selection, room hit testing, search, event placement, filters, walks, playback, tracer, JSON download, reload, merge policies, older backup and phone layout.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
