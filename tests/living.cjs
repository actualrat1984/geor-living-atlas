const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {JSDOM}=require('jsdom'),{Path2D,createCanvas,loadImage,Image}=require('@napi-rs/canvas');
const html=fs.readFileSync(process.argv[2]||'Geor-Atlas-14.0.html','utf8');
const [head,data,code]=html.split('<script>');
const dom=new JSDOM(head+'</body></html>',{url:'https://example.invalid/',runScripts:'outside-only',pretendToBeVisual:true});
const w=dom.window,ctx=dom.getInternalVMContext(),$=id=>w.document.getElementById(id);
const run=code=>vm.runInContext(code,ctx);
w.matchMedia=()=>({matches:true});w.ResizeObserver=class{observe(){}};
w.Path2D=Path2D;w.requestAnimationFrame=()=>1;w.Image=Image;
w.HTMLElement.prototype.scrollIntoView=()=>{};w.HTMLElement.prototype.setPointerCapture=()=>{};
w.HTMLDialogElement.prototype.showModal=function(){this.open=true}
w.HTMLDialogElement.prototype.close=function(){this.open=false}
w.HTMLCanvasElement.prototype.getContext=function(){this.c??=['terrain','ink'].includes(this.id)?createCanvas(1320,740):createCanvas(this.width,this.height);return this.c.getContext('2d')};
Object.defineProperties($('stage'),{clientWidth:{value:1320},clientHeight:{value:740}});
run(data.split('</script>')[0]);run(code.split('</script>')[0].replace(/boot\(\);\s*$/,''));
const click=sel=>{const el=w.document.querySelector(sel);assert(el,sel);el.click()};
const save=name=>{run('requestPaint();paint()');fs.writeFileSync(require('node:path').join(process.env.ATLAS_SHOTS||'build',name+'.jpg'),$('terrain').c.toBuffer('image/jpeg',92))};
(async()=>{
 fs.mkdirSync('build',{recursive:true});
 for(const k of ['planet','atlas','political']){w.image=await loadImage('app/compiled/'+k+'.webp');run('imgs["'+k+'"]=image')}
 await run('setupDesk();init()');run('imgs.seam=imgs.seam.c');assert(run('ready'));console.log(run('[sky.size,docs.length,Object.fromEntries([...tagged].map(([k,v])=>[k,v.size]))]'))
 click('#dock button');assert.equal(run('page'),'home');
 run('invoke("cluster","eth")');save('ethimas');assert.equal(run('pins.length'),6);
 run('invoke("lift","down")');save('surface');
 run('openView("pilot");invoke("study","h0")');save('farm');run('invoke("study","i0")');save('interior');
 run('invoke("study","v0")');save('village');
 run('invoke("study","area")');save('road');
 run('openView("cosmos")');save('orrery');run('openView("system")');save('system');assert.equal(run('pins.length'),11);
 run('invoke("earthView");pilot=false;setStrata("combined");fly("both")');
 console.log('Painted sky, surface, road, village, household and orrery.');
 for(const [v,f]of Object.entries({library:'',empire:'',lenses:'',strata:'',pilot:'',journey:'',editor:'',people:'',epochs:'',audit:'',person:run('docId("Emrys")'),article:run('docId("Grimmel Republic")')})){
  run('openView("'+v+'","'+f+'");paint()');assert.equal(run('page'),v);assert(!$('panel').innerHTML.includes('undefined'),v)
 }
 console.log('Opened all tools and read articles');
 for(const m of run('Object.keys(modes)')){run('actions.mode("'+m+'");paint()')}
 run('setMode("political");setStrata("combined");fly("both");trip=null');
 for(const k of run('regions')){
  w.k=k;run('glide(...mark(k),4.1)');assert.equal(run('hit(W/2,H/2)'),k);
  run('select(k)');assert.equal(run('selected'),k);$('close').click()
 }
 for(const k of run('[...sky]')){
  w.k=k;for(const sc of [4,45]){
   run('glide(...mark(k),'+sc+');setStrata("sky")');assert.equal(run('hit(W/2,H/2)'),k);
   run('setStrata("surface")');assert.equal(run('hit(W/2,H/2)'),run('eth.has(k)?orion:0'));
  }
 }
 console.log('275 selections and 12 stacked owners at both scales passed');
 run('setStrata("combined");openView("journey");actions.searoute()');
 assert.equal(run('trip.days'),33);assert.equal(run('trip.km'),4900);
 run('actions.walk()');assert(run('trip.km>12&&trip.km<20'));assert(run('Math.abs(measurePath([homeAt(0),homeAt(1)])-12)<1e-7'));
 run('planTrip("Sister","Lung",150)');assert.match(run('trip.msg'),/No passage/);
 run('jumpDate(-421)');assert.match($('eventText').textContent,/Baoth/);
 run('jumpDate(0)');assert.match($('eventText').textContent,/Groom/);
 run('setYear(597);openView("editor")');$('edName').value='Smoke test';click('[data-act=start]');run('editPoint(origin)');click('[data-act=commit]');
 assert.equal(run('drafts.length'),1);click('[data-act=undo]');assert.equal(run('drafts.length'),0);click('[data-act=redo]');assert.equal(run('drafts.length'),1);
 run('openView("library")');$('libSearch').value='sky elevator';$('libSearch').dispatchEvent(new w.Event('input'));click('#libList [data-act=article]');
 assert.match($('panel').textContent,/Sky Elevator/);
 run('actions.groom()');save('groom');
 run('setMode("political");setStrata("combined");gridMode=false;pilot=false;jump(keys.kennberg);setMode("admin")');save('ranks');
 assert(run("selfCross([[0,0],[3,3],[3,0],[0,3]])"));
 assert(run("!selfCross([[0,0],[3,0],[3,3],[0,3]])"));
 run('openFinder();term.value="vennerian channel";results()');
 assert($('choices').querySelectorAll('[data-act=article]').length>=2);run('finder.close()');
 assert(run("docs.filter(d=>d.name==='Vennerian Channel').length===2"));
 run('openView("editor");form={};sketch=[]');
 $('edType').value='County';$('edName').value='Draft district';click('[data-act=start]');
 run('editPoint(kmAt(-1,-1));editPoint(kmAt(1,-1));editPoint(kmAt(1,1));editPoint(kmAt(-1,1))');click('[data-act=commit]');
 assert.equal(run('draftAt(origin).name'),'Draft district');
 run('setYear(596)');assert(!run('draftAt(origin)'));run('setYear(597)');assert(run('draftAt(origin)'));
 run('actions.undo();setMode("political");setStrata("surface");jump(keys.kornon)');
 const vertex=run(`(()=>{for(const p of rings(earth.shapes[keys.kornon])[0]){const v=chart(...p);glide(...v,250);if(nodeAt([W/2,H/2]))return v}})()`);
 assert(vertex);w.v=vertex;
 run('openView("editor")');$('edType').value='Border vertex';click('[data-act=start]');
 run('sketch=[v,[v[0]+.01,v[1]+.01]]');click('[data-act=commit]');assert(run('patches.size>=2'));run('actions.undo()');assert.equal(run('patches.size'),0);
 $('edType').value='Affiliation';$('edOwner').value=String(run("keys['pinc-republic']"));$('edAff').value='member';click('[data-act=start]');click('[data-act=commit]');
 assert.equal(run("parts[keys['pinc-republic']].empire"),'draft');run('actions.undo()');assert(!run("parts[keys['pinc-republic']].empire"));
 console.log('Draft imperial affiliation and rollback passed.');
 console.log('Layered draft ownership, revision dates, polygon validation, shared vertex edits and ambiguous article paths passed.');
 console.log('Journeys, year zero, drafts, undo/redo and full text search passed')
 run('trip=null;pilot=false;gridMode=false;setMode("political");setStrata("combined");fly("w");paint()');
 assert.equal(run('areaKeys.length'),291);
 const failed=run(`(()=>{
  const bad=[];
  for(const n of areaKeys){
   const a=areas[n];for(const zoom of [1,8,50]){
    glide(...a.pin,zoom);const picked=worldAt(...a.pin);if(picked!==n)bad.push([n,zoom,picked])
   }
  }
  return bad
 })()`);
 console.log('World pin discrepancies',JSON.stringify(failed).slice(0,230));
 run('actions.sample()');save('moonfang');
 run('closePanel();glide(5190,1754,3.2)');save('dissenbarg');
 run('glide(3700,2300,1.55)');save('lumina');
 run('glide(4700,1200,1.72)');save('north');
 assert.equal(failed.length,0);
 run('fly("w");paint()');
 const z0=run('z'),land=run('areaKeys.find(n=>docs[areaDoc(n)]?.name==="Moonfang Dominion")');
 w.land=land;
 assert(run('externalClick(areas[land].pin)'));assert.equal(run('page'),'');assert(run('z')>z0);
 run('externalHover(...screen(areas[land].pin))');assert.equal(run('areaHot'),land);
 run('externalClick(areas[land].pin)');assert.equal(run('page'),'area');assert.equal(run('areaOpen'),land);
 $('localName').value='Test realm';$('localNotes').value='Test text';$('confirmed').checked=true;click('[data-act=saveCard]');
 assert.equal(run('areaName(land)'),'Test realm');assert.equal(run('worldMatches("test realm")[0]'),land);
 run('openView("bookmarks");setYear(94);setStrata("surface");glide(...areas[land].pin,9)');
 $('newView').value='Saved view';click('[data-act=bookmark]');assert.equal(run('bookmarks.length'),1);
 run('fly("w");setYear(597);setStrata("combined");loadView(0)');assert.equal(run('year'),94);assert.equal(run('strata'),'surface');assert.equal(run('z'),9);
 run('records.orion={notes:"Local record"};window.full=JSON.stringify(backupObject());cards=Object.create(null);records=Object.create(null);drafts=[];bookmarks=[];combineBundle(validBundle(JSON.parse(window.full)),false)');
 assert.equal(run('areaName(land)'),'Test realm');assert.equal(run('records.orion.notes'),'Local record');assert.equal(run('bookmarks.length'),1);assert(run('drafts.length>0'));
 run('records.orion.notes="Updated";combineBundle(validBundle(JSON.parse(window.full)),false)');assert.equal(run('records.orion.notes'),'Updated');
 run('combineBundle(validBundle(JSON.parse(window.full)),true)');assert.equal(run('records.orion.notes'),'Local record');assert.equal(run('bookmarks.length'),1);
 assert.throws(()=>run('validBundle({format:"geor-backup-1",drafts:[],world:{bad:{}},records:{},views:[]})'));
 run('openView("areas");openView("backup");openView("area",land);paint()');
 run('actions.compare(evidence(land).near[0][1]);paint()');assert(run('compared>=0'));
 run('actions.lettering();paint()');assert.equal(run('page'),'sourceNames');assert.equal($('sourceRows').children.length,372);
 run('openView("inscription",globe.labels.findIndex(v=>v[0].toLowerCase()==="moonfang dominion"));paint()');
 assert($('panel').textContent.includes('Test realm'));
 run('setMode("political");closePanel();setYear(597);setMode("political");glide(5087.64,1160,11.3);paint()');save('joined-world');
 run('openView("area",land);actions.worldTrip(land);planTrip("w"+land,"p7",100)');
 assert(run('trip.km>0'));
 
 console.log('291 world pins passed at three zooms. Region zoom, area edits, bookmarks and combined backup round trip passed.');
 run('closePanel();trip=null;actions.pincRoute()');
 const pinc=run('keys["pinc-republic"]'),grim=run('keys["grimmel-republic"]');
 assert.equal(run('report.runs.map(s=>s.id).join()'),['p'+grim,'p'+pinc,'p'+grim].join());
 assert(run('Math.abs(report.km-measurePath(course))<1e-6'));
 run('visitMile(report.km/2)');save('pinc-crossings');
 assert.match($('mileRead').textContent,/Pinc Republic/);
 run('actions.keepRoute();window.routeData=JSON.stringify(backupObject());routes=[];combineBundle(validBundle(JSON.parse(window.routeData)),false);combineBundle(validBundle(JSON.parse(window.routeData)),true)');
 assert.equal(run('routes.length'),1);
 assert(run('(()=>{const b=JSON.parse(window.routeData);delete b.routes;combineBundle(validBundle(b),true);return routes.length===1})()'));
 assert.throws(()=>run('validBundle({...backupObject(),routes:[{...routes[0],pts:[[0,0],[8000,10]]}]})'));
 assert.throws(()=>run('validBundle({...backupObject(),routes:[{...routes[0],pace:0}]})'));
 assert(run('Math.abs(surveyLine([[7999,2400],[1,2400]]).km-2*kmUnit)<1e-6'));
 assert(run('Math.abs(atDistance(surveyLine([[7999,2400],[1,2400]]),kmUnit)[0])<1e-6'));
 assert(run('surveyLine([mark(keys.ryarion),along(mark(keys.ryarion),mark(keys.sylran),.01)]).runs[0].id==="p"+orion'));
 assert(run('surveyLine([mark(keys.auris),along(mark(keys.auris),mark(keys.azura),.01)]).runs[0].id==="unknown"'));
 assert(run('(()=>{const p=areas[land].pin;return surveyLine([p,[p[0]+.005,p[1]]]).runs[0].id==="w"+land})()'));
 assert(run('(()=>{const [a,b]=rings(earth.shapes[keys["pinc-republic"]])[0];return traceLeg(chart(...a),chart(...b)).runs[0].id==="edge"})()'));
 assert(run('(()=>{const p=[course[0],course[1],course[0]],r=surveyLine(p);return r.runs.length===5&&r.runs[0].id===r.runs[4].id})()'));
 assert(run('(()=>{const pts=[[3860,1284],[5190,1241]],a=surveyLine(pts),b=surveyLine(pts.reverse());return a.km>6000&&a.runs.length>10&&a.runs.map(r=>r.id).join()===b.runs.reverse().map(r=>r.id).join()&&Math.abs(a.km-a.runs.reduce((sum,s)=>sum+s.end-s.start,0))<1e-5})()'));
 run('planTrip("p"+keys.kennberg,"p"+keys["pontificate-of-eris"],30)');
 assert(run('trip.crossings.length>2'));
 console.log('Route checks passed. Enclave re-entry, retracing, long crossings in reverse, edge ambiguity, ground under both sky groups, world areas, wrap, old archives and invalid data.');
 run('jumpDate(-421);actions.mapYear()');save('chronicle');
 assert.equal(run('calendar.length'),75);assert.equal(run('extraDates.length'),14);
 assert.equal(run('markersFor(-421).filter(p=>p.kind==="Milestone").length'),2);
 assert(run('calendar.find(e=>e.start===442).text.endsWith("and [[Mane]]).")'));
 assert(run('calendar.find(e=>e.start===444).refs.includes(docId("Vennerian Trade Republic"))'));
 assert(run('timelineLinks(docId("Emrys")).includes("Protagonists")'));
 run('actions.compareDates();jumpDate(0)');
 assert.match($('yearMap').textContent,/Baoth destroyed/);assert.match($('yearMap').textContent,/Silver Bride/);
 run('actions.swapDates()');assert.equal(run('year'),-421);run('actions.clearDates()');
 run('jumpDate(444);actions.newMemory()');
 $('memTitle').value='My test';$('memText').value='<b>Test</b>';
 $('memStart').value='-1';$('memEnd').value='2';
 run('setEventPoint([7999,1800]);actions.commitEvent("");jumpDate(0)');
 assert.match($('eventText').textContent,/<b>Test<\/b>/);
 assert.equal(run('visibleHistory().filter(p=>p.kind==="My pin").length'),1);
 assert(run('[-1,0,1,2].every(t=>entriesAt(t).some(e=>e.id))&&![3,-2].some(t=>entriesAt(t).some(e=>e.id))'));
 run('window.testData=JSON.stringify(backupObject());memories[0].title="Keep";combineBundle(validBundle(JSON.parse(testData)),false)');
 assert.equal(run('memories[0].title'),'Keep');
 run('combineBundle(validBundle(JSON.parse(testData)),true)');
 assert.equal(run('memories[0].title'),'My test');
 run('window.legacy42=JSON.parse(testData);delete legacy42.events;combineBundle(validBundle(legacy42),true);delete legacy42.routes;combineBundle(validBundle(legacy42),false)');
 assert.equal(run('memories.length'),1);
 for(const patch of [{start:2,end:1},{point:[8000,3]},{point:[0,null]},{text:12},{id:'bad'},{uid:'stale'},{start:-15001},{end:611},{title:' '}])
  assert.throws(()=>run('validBundle({...backupObject(),events:[{...memories[0],...'+JSON.stringify(patch)+'}]})'));
 assert.throws(()=>run('validBundle({...backupObject(),events:[memories[0],memories[0]]})'));
 console.log('Calendar, article links, comparison, inclusive date ranges, private pins, backup conflicts, prior versions and invalid events passed.');
 run('memories=[];initMemories()');assert.equal(run('memories[0].title'),'My test');
 run('openView("archive")');
 const query=t=>{$('eventQuery').value=t;$('eventQuery').dispatchEvent(new w.Event('input'))};
 query('Rustred');assert.equal($('eventResults').querySelectorAll('button').length,1);
 click('#eventResults button');click('[data-act=eventLocation]');assert.equal(run('year'),442);
 click('#panel [data-act=back]');assert.equal(run('page'),'archive');query('500s');
 click('#eventResults button');assert(!$('panel').querySelector('[data-act=date]'));
 run('jumpDate(0)');click('.own .detailLink');click('[data-act=memory]');
 $('memTitle').value='Revised event';$('memEnd').value='-2';click('[data-act=commitEvent]');assert.equal(run('page'),'memory');
 $('memEnd').value='3';run('deskClick(310,301)');click('[data-act=commitEvent]');
 assert.equal(run('memories.length'),1);assert.equal(run('memories[0].title'),'Revised event');
 assert(run('memories[0].point[0]!==7999'));
 run('jumpDate(3)');click('.own .detailLink');w.confirm=()=>true;click('[data-act=deleteMemory]');
 assert.equal(run('memories.length'),0);
 run('combineBundle(validBundle(JSON.parse(testData)),false)');
 for(const e of run('allEntries()')){
  run('openView("episode",'+JSON.stringify(e.key)+',true)');
  assert(!$('panel').textContent.includes('undefined'));
 }
 // Capture the exact JSON payload of the three download buttons in a mock.
 const downloaded={};w.Blob=Blob;w.URL.createObjectURL=b=>{w.blob=b;return 'blob:example'};
 w.URL.revokeObjectURL=()=>{};w.HTMLAnchorElement.prototype.click=function(){downloaded[this.download]=w.blob};
 $('export').click();run('actions.draftOut();actions.everything()');
 const file=name=>({target:{files:[downloaded[name]]}});
 const dataCounts=run('[Object.keys(records).length,drafts.length,memories.length,routes.length].join()');
 run('drafts=[];records={};memories=[];routes=[];openView("editor")');
 await $('pick').onchange(file('geor-records.json'));assert.equal(run('records.orion.notes'),'Local record');
 await $('journalFile').onchange(file('geor-drafts.json'));assert(run('drafts.length>0'));
 run('openView("backup")');await $('bundleFile').onchange(file('Geor-backup.json'));click('[data-act=merge]');
 assert.equal(run('[Object.keys(records).length,drafts.length,memories.length,routes.length].join()'),dataCounts);
 console.log('Simulated archive search, all entry details, editing, local reload, delete, and three button export/import round trips passed.');
 // Check both the private snapshot and the independent personal-event layer.
 const id44=name=>run('profileId('+JSON.stringify(name)+')');
 const [emrys,lucien,arkady,marco,annika,camillia,narin,mana,kirivis]=
 ['Emrys','Lucien','Arkady','Marco Eisenheart','Annika Eisenheart','Camillia Eisenheart','Narin Eisenheart','Mana','Kirivis'].map(id44);
 run('jumpDate(575)');assert.match($('dateDrafts').textContent,/Annika Eisenheart/);
 run('jumpDate(-380)');assert.match($('dateDrafts').textContent,/Prophet Spasius/);
 assert(run('calendarStops().includes(-380)'));
 assert.equal(run('people.length'),84);
 assert.equal(run('people.filter(isHouse).length'),2);
 assert.equal(run('households.size'),15);
 assert.equal(run('[...lifeFacts.values()].flat().length'),34);
 assert.equal(run('people.filter(lifeBirth).length'),18);
 assert.equal(run('relations.size'),85);
 assert.equal(run('people.filter(i=>placesOf(i).length).length'),69);
 assert.equal(run('people.filter(i=>lifeRows(i).some(e=>e.start!==null)).length'),45);
 assert.equal(run('[...nameRefs.values()].flat().length'),20);
 assert(run('placesOf('+emrys+').every(p=>p.name==="Grimmel Republic")'));
 assert(run('placesOf('+kirivis+').some(p=>p.kind==="Landmark"&&p.name==="Ruins of Baoth")'));
 assert(run('lifeRows('+kirivis+').some(e=>e.start===-526)'));
 assert(run('lifeRows(profileId("Hermes Kennensbach")).some(e=>e.start===570)'));
 assert(!run('lifeRows(profileId("Amelia")).some(e=>e.start===377)'));
 assert(run('lifeBirth('+mana+').approx==="~"'));
 assert(!run('relations.get(pathPair('+lucien+','+emrys+')).some(r=>r.role==="Previous life")'));
 assert(run('relations.get(pathPair('+lucien+','+arkady+')).some(r=>r.role==="Previous life of")'));
 assert(run('relations.get(pathPair('+emrys+','+camillia+')).some(r=>r.role==="Step-children")'));
 assert(!run('relations.get(pathPair('+emrys+','+narin+')).some(r=>r.role==="Siblings")'));
 assert(run('pathBetween('+annika+','+lucien+',true).length===3'));
 assert(run('pathBetween('+emrys+','+emrys+').length===1'));
 assert(run('pathBetween(profileId("Aelis"),profileId("Mikhail"),true).length===0'));
 assert(run('[...relations.values()].flat().every(r=>hasLink(r.i,r.j)&&linkIds(r.line,r.i).includes(r.j))'));
 for(const i of run('people')){
  for(const name of ['person','ties','whereabouts']){
   run('openView("'+name+'",'+i+',true)');
   assert(!$('panel').textContent.includes('undefined'),name+' '+i);
   assert.equal($('panel').querySelectorAll('[aria-current="page"]').length,1)
  }
 }
 run('openView("people")');$('peopleQuery').value='The first protagonist';$('peopleQuery').dispatchEvent(new w.Event('input'));
 assert.equal($('peopleRows').querySelectorAll('.wide').length,1);
 click('#peopleRows .wide');assert.equal(run('+pageArgs[1]'),emrys);
 click('#panel .desk > [data-act=person]');assert.equal($('panel').querySelectorAll('.houseTree button').length,4);
 run('openView("person",profileId("Mortvagn"))');assert.equal($('panel').querySelectorAll('.houseTree .children button').length,5);
 click('#panel [data-act=ties]');click('#panel [data-act=pathFinder]');
 $('kinFrom').value=annika;$('kinTo').value=lucien;$('onlyRoles').click();
 assert.equal($('pathContent').querySelectorAll('.chainEdge').length,2);
 run('openView("person",profileId("Hermes Kennensbach"));actions.lifeYear("557")');
 click('.lifeSteps button:last-child');assert.equal(run('year'),570);
 assert(run('placesOf(profileId("Aelis")).some(p=>p.name==="Test realm"&&p.i===docId("Moonfang Dominion"))'));
 run('delete cards[areas[land].id];indexWorld();openView("person",profileId("Aelis"))');click('#panel [data-act=focusBio]');save('aelis');
 assert.equal(run('lifePoints[chosenPoint].name'),'Moonfang Dominion');
 run('openView("whereabouts",profileId("Kirivis"));focusLifePoint(lifePoints.findIndex(p=>p.kind==="Landmark"))');save('kirivis');
 assert(run('pins.some(p=>p.action==="article"&&p.arg===docId("Ruins of Baoth"))'));
 run('openView("person",profileId("Emrys"));course=[];setYear(597)');
 const prevCount=run('memories.length');
 for(const [t,x0] of [[601,4751],[599,4730]]){
  click('#panel [data-act=lifeAdd]');assert.equal($('memLink').value,run('docs[profileId("Emrys")].uid'));
  $('memStart').value=t;$('memTitle').value='Waypoint <test> '+t;run('setEventPoint(['+x0+',1550])');
  click('#panel [data-act=commitEvent]');assert.equal(run('page'),'person');
 }
 assert.equal(run('memories.length'),prevCount+2);
 assert.equal(run('personPins(profileId("Emrys"))[0].start'),599);
 assert.equal(run('personPins(profileId("Lucien")).length'),0);
 click('#panel [data-act=whereabouts]');
 assert.equal(run('lifePoints.length'),3);
 $('lifeScope').value='year';$('lifeScope').dispatchEvent(new w.Event('change'));assert.equal(run('lifePoints.length'),1);
 $('lifeScope').value='pins';$('lifeScope').dispatchEvent(new w.Event('change'));assert.equal(run('lifePoints.length'),2);
 click('#pointList .personal [data-act=lifeFocus]');assert.equal(run('year'),599);
 assert.match($('pointList').textContent,/<test>/);
 run('invoke("sketchLife",pageArgs[1])');assert.equal(run('page'),'route');
 assert.equal(run('course.map(p=>p[0]).join()'),'4730,4751');
 run('course[0][0]=10');assert.equal(run('personPins(profileId("Emrys"))[0].point[0]'),4730);
 run('window.newBackup=JSON.stringify(backupObject());memories=[];combineBundle(validBundle(JSON.parse(newBackup)),false)');
 assert.equal(run('personPins(profileId("Emrys")).length'),2);
 run('memories=[];initMemories()');assert.equal(run('personPins(profileId("Emrys")).length'),2);
 console.log('84 profiles × three tabs, 2 households, 85 sourced relationship pairs, shortest paths, alias lookup, 34 biography entries, 20 name references, place filtering, personal pins, route isolation and backup round trip passed.');
 const change50=(id,v,t='change')=>{$(id).value=String(v);$(id).dispatchEvent(new w.Event(t))};
 run('closePanel();pilot=false;drafts=[];setYear(597);fly("both");openView("cases")');
 assert.equal(run('linkCases.length'),791);
 assert.equal(run('linkCases.filter(r=>r.missing).length'),14);
 change50('reviewFilter','ambiguous');assert.match($('caseRows').textContent,/777 source/);
 change50('linkTerm','Kent','input');
 run('window.kCase=linkCases.find(r=>r.key==="Kent");window.kDest=docs.findIndex(d=>d.name==="Kent"&&d.cat==="Nations");openView("caseFile",kCase.n)');
 assert($('destRows').querySelectorAll('.dest').length>=2);
 click('#destRows [data-arg="'+run('kCase.n+":"+kDest')+'"]');
 assert(run('privateTarget(kCase)===kDest&&docs[byUid[kCase.source]].links.Kent<0'));
 assert(run('linkCases.filter(r=>r.key==="Kent"&&r!==kCase).every(r=>privateTarget(r)===-1)'));
 assert.match(run('inline("[[Kent|the land]]",docs[byUid[kCase.source]])'),/the land ◇/);
 run('openView("article",kDest)');click('#panel [data-act=favorite]');click('#panel [data-act=readingList]');
 assert.match($('panel').textContent,/Kent/);
 run('window.otherKent=docs.find(d=>d.cat==="Locations"&&d.name==="Kent").uid;window.altChoice={stars:[],choices:[{...shelf.choices[0],dest:otherKent}]};mergeShelf(altChoice,false)');
 assert(run('privateTarget(kCase)===kDest'));
 run('mergeShelf(altChoice,true)');assert(run('docs[privateTarget(kCase)].uid===otherKent'));
 assert.throws(()=>run('checkShelf({stars:["bad"],choices:[]})'));
 assert.throws(()=>run('checkShelf({stars:[],choices:[...altChoice.choices,...altChoice.choices]})'));
 assert(run('validBundle({...backupObject(),shelf:undefined}).shelf.stars.length===0'));
 console.log('791 source references, Kent disambiguation, article saving, conflict policies, legacy and invalid reading data passed.');
 run('openView("library");libraryQuery="";libraryFilter="";refresh()');change50('readScope','star');assert.equal($('libList').querySelectorAll('button').length,1);
 change50('readScope','title');change50('libSearch','Kent','input');assert($('libList').querySelectorAll('button').length>=2);
 run('openView("home")');click('#panel [data-act=hierarchy]');
 assert.equal(run('holdingGroups.size'),269);
 assert(run('[...holdingGroups].every(([id,ks])=>ks.includes(keys[id])&&ks.every(k=>parts[k].nation===id))'));
 assert.equal(run('regions.filter(councilHit).length'),275);
 assert.equal(run('regions.filter(k=>estateState(k)==="documented").length'),194);
 change50('realmState','inferred');assert.equal(run('regions.filter(councilHit).length'),11);
 click('#panel [data-act=clearCouncil]');change50('realmLevel','Ethimas');assert.equal(run('regions.filter(councilHit).length'),6);
 change50('realmLevel','');change50('realmTerm','Davis','input');assert.match($('realmList').textContent,/Kennberg/);
 click('#realmList [data-act=estate]');assert.equal($('panel').querySelectorAll('.holding').length,3);save('kennberg-holdings');
 click('#panel [data-act=hierarchy]');assert.equal($('realmTerm').value,'Davis');
 run('bookmarks.unshift(snapshot("Council"));council=emptyCouncil();loadView(0)');assert.equal(run('council.term'),'Davis');
 assert(!run('validBookmark({...bookmarks[0],council:{...council,id:"baoth"}})'));
 run('drafts=[{type:"Affiliation",target:keys.kennberg,start:597,end:598,layer:"combined",affiliation:"independent"}];draftVisible=true;applyVertices()');
 assert.equal(run('estateState(keys.kennberg)'),'removed');
 run('setYear(599);drafts=[];setYear(597)');assert.equal(run('estateState(keys.kennberg)'),'documented');
 run('openView("hierarchy");actions.clearCouncil();fitCouncil()');save('hierarchy');
 for(const m of run('Object.keys(tags)')){
  run('actions.mode("'+m+'")');
  const pair=run('themeMatches().find(r=>r[1].length>=2)?.[1]||[]');
  const a=pair[0]??$('subject').options[1].value;
  change50('subject',a);
  const b=pair[1]??$('compareSubject').options[1].value;
  change50('compareSubject',b);
  assert(run('themeMatches().every(([,ids])=>ids.every(i=>i===subject||i===compareSubject))'));
  if(pair.length)assert(run('themeMatches().some(([,ids])=>matchSet(ids)===3)'));
  assert.match($('panel').textContent,/A only/);
  assert(run('themeMatches().every(([k,ids,area])=>themeEvidence(area?areaDoc(k):meta(k).doc,ids).includes("lifeSource"))'));
  run('actions.mode(mode)');assert.equal(run('compareSubject'),Number(b));
  click('#panel [data-act=fitThemes]');run('paint()');
  if(m==='culture')save('cultural-comparison');
  run('bookmarks.unshift(snapshot("Comparison"));setMode("political");loadView(0)');
  assert.equal(run('subject'),Number(a));assert.equal(run('compareSubject'),Number(b));
 }
 console.log('269 political groups, 275 holdings, draft expiration, filters, all eight thematic comparisons, overlaps and bookmark restoration passed.');
 run('closePanel();fly("both");openView("daylight");observer=[4570,1500];lookAt=observer.slice();actions.season(120);actions.noon()');
 save('daylight');
 assert(run('Math.abs(sunlight(observer).local-13)<1e-7'));
 assert(run('sunlight([2000,0],120).lit===26&&sunlight([2000,4000],120).lit===0&&sunlight([4000,2000],0).lit===13'));
 assert(run('[[4700,1610],[4000,800],[4820,1970]].every(p=>globeAt(...projectGlobe(p).slice(0,2)).every((v,i)=>Math.abs(v-p[i])<1e-6))'));
 assert(run('globeAt(1,1)===null'));
 run('rotateGlobe(26,14);pickGlobe(...diskShape())');assert(run('observer.every((v,i)=>Math.abs(v-lookAt[i])<1e-7)'));
 click('#panel [data-act=cosmos]');change50('period0',31.5);change50('period1',0);assert.equal(run('periods.join()'),'31.5,8,112');
 run('setSkyDay(-.5)');assert.equal(run('year'),-1);assert(!run('ringPresent()'));
 click('#panel [data-act=shiftSky][data-arg="1"]');assert(run('ringPresent()&&year===0&&skyDay===.5'));
 assert(run('Math.abs(orbitalAngle(1,597*480)-orbitalAngle(1,598*480))<1e-9'));
 click('#panel [data-act=system]');change50('worldPick',9);assert.match($('worldStats').textContent,/Cinzars/);
 click('#skyPlay');run('skyTime-=100;paint()');assert(run('skyDay>.5&&animateSky'));
 click('#panel [data-act=keepSky]');assert(run('!animateSky&&validSky(bookmarks[0].sky)'));
 assert(!run('validSky({...bookmarks[0].sky,periods:[4,0,1]})'));
 run('actions.earthView();periods=[1,1,1];chosenWorld=2;actions.everything();shelf={stars:[],choices:[]};bookmarks=[];openView("backup")');
 await $('bundleFile').onchange(file('Geor-backup.json'));click('[data-act=merge]');
 assert(run('shelf.stars.length===1&&shelf.choices.length===1&&docs[privateTarget(kCase)].uid===otherKent'));
 run('loadView(0)');assert(run('skyPage==="system"&&mode==="stars"&&periods[0]===31.5&&chosenWorld===9&&year===0'));
 run('setSkyDay(611*480)');assert(run('year===610&&skyDay<480&&!animateSky'));
 run('actions.earthView();openView("caseFile",kCase.n)');click('#panel [data-act=unsetLink]');assert.equal(run('privateTarget(kCase)'),-1);
 console.log('Daylight, polar seasons, inverse projection, globe interaction, adjustable periods, ring chronology, orbital repeat, playback, bounds and JSON restore passed.');
 // Independent synthetic journal. None of these records enter the source snapshot.
 run(`
 closePanel();setYear(597);setStrata('surface');resetSketch();
 window.baseline6=JSON.stringify(book);
 window.pol6=keys['pinc-republic'];window.host6=keys['grimmel-republic'];
 window.d6={id:'old',name:'Example',note:'',uid:'',source:0,target:host6,fill:'#dcc07a',type:'City',start:590,end:598,layer:'surface',xy:[mark(pol6)]};
 window.new6={...d6,id:'new',replaces:'old',name:'Revised',xy:[mark(host6)]};
 drafts=[d6,new6];draftVisible=true;applyVertices();
 window.square6=(x,y,w=1)=>[[x,y],[x+w,y],[x+w,y+w],[x,y+w]];
 window.area6={...d6,type:'Country',xy:square6(0,0)};
 window.aff6={...d6,type:'Affiliation',affiliation:'member',xy:[]};
 `);
 assert(run('validJournal(drafts)&&currentDrafts().length===1&&currentDrafts()[0]===new6'));
 assert(!run('validJournal([d6,d6])||validJournal([new6])||validJournal([d6,new6,{...new6,id:"branch"}])'));
 assert(run('mergedJournal([d6,new6]).length===2&&mergedJournal([d6,{...new6,id:"branch"}])===null'));
 assert(run('checkDrafts([d6]).some(r=>r.group==="Placement")&&!checkDrafts([new6]).length'));
 assert(run('checkDrafts([d6,{...d6,id:"duplicate"}]).some(r=>r.group==="Duplicates")'));
 assert(run('checkDrafts([{...d6,layer:"sky"}]).some(r=>r.group==="Layers")'));
 assert(run('checkDrafts([{...d6,uid:"deadbeef"}]).some(r=>r.group==="Links")'));
 assert(run('checkDrafts([aff6,{...aff6,affiliation:"independent",start:598}]).some(r=>r.group==="Dates")'));
 assert(run('!checkDrafts([aff6,{...aff6,affiliation:"independent",start:599,end:601}]).length'));
 assert(run('checkDrafts([{...d6,type:"Merge",source:pol6,xy:[]}]).some(r=>r.group==="Enclaves")'));
 assert(run('checkDrafts([{...area6,type:"Enclave"}]).some(r=>r.group==="Enclaves")'));
 assert(run('!selfCross(area6.xy)&&selfCross([[0,0],[2,2],[0,2],[2,0]])&&selfCross([[0,0],[1,0],[2,0]])'));
 assert(run('geometryError({...area6,xy:[[0,0],[1,0],[0,0],[1,1]]})'));
 assert(run('!conflict(area6,{...area6,xy:square6(1,0)})&&!conflict(area6,{...area6,xy:square6(1,1)})'));
 assert(run('conflict(area6,area6)&&conflict(area6,{...area6,xy:square6(.25,.25,.1)})&&conflict(area6,{...area6,xy:square6(.5,0)})'));
 assert(run('!conflict(area6,{...area6,layer:"sky"})&&!conflict(area6,{...area6,start:599})&&!conflict(area6,{...area6,type:"County"})'));
 assert(run('conflict(area6,{...area6,layer:"combined"})'));
 run('window.seam6=[[7999,100],[1,100],[1,101],[7999,101]]');
 assert(run('polygonHas(seam6,[0,100.5])&&!polygonHas(seam6,[4000,100.5])&&conflict({...area6,xy:seam6},{...area6,xy:square6(0,100,.5)})'));
 assert(run('registerOwner(mark(keys.ryarion),"surface")===orion&&registerOwner(mark(keys.ryarion),"sky")===keys.ryarion&&registerOwner(mark(keys.auris),"surface")===0'));
 run('drafts=[d6,new6];openView("editor");actions.undo()');assert.equal(run('currentDrafts()[0].name'),'Example');
 run('actions.redo()');assert.equal(run('currentDrafts()[0].name'),'Revised');
 run('drafts=[{...d6,id:"pinc-transfer",type:"Merge",source:pol6,xy:[]},aff6];actions.inspectPoint(pol6)');
 assert.equal(run('pointHistory(mark(pol6),"surface").entries.length'),2);
 assert.match($('panel').textContent,/2 active drafts/);change50('probeDate',599);assert.match($('panel').textContent,/0 active drafts/);
 assert(run('pointHistory(mark(pol6),"below").entries.length===0'));
 run('actions.probeYear(598)');assert.match($('panel').textContent,/2 active drafts/);
 run('actions.probeYear(597);drafts=[];applyVertices();closePanel();memories=[];routes=[];shelf={stars:[],choices:[]};review={notes:[],limits:[]};window.rows6=collectChecks()');
 assert.equal(run('rows6.length'),1078);assert.equal(run('new Set(rows6.map(r=>r.id)).size'),1078);
 assert.equal(run('rows6.filter(r=>r.group==="Coordinates").length'),6);
 run('window.born6=[...lifeFacts.keys()].find(i=>lifeBirth(i));memories=[{id:"m-t6",title:"Past",uid:docs[born6].uid,start:-14999,end:-14999,text:"",point:null}]');
 assert(run('collectChecks().some(r=>r.event?.id==="m-t6"&&r.group==="Dates")'));
 assert(run('validBundle({...backupObject(),review:undefined}).review.notes.length===0'));
 assert.throws(()=>run('validBundle({...backupObject(),review:{notes:[],limits:[{id:"test",days:0}]}})'));
 assert.throws(()=>run('validBundle({...backupObject(),drafts:[new6]})'));
 run('review.notes=[{id:"check-abc",text:"first",checked:false}];window.testReview={notes:[{id:"check-abc",text:"second",checked:true}],limits:[]};mergeReview(testReview,false)');
 assert.equal(run('review.notes[0].text'),'first');run('mergeReview(testReview,true);review={notes:[],limits:[]};initReview()');
 assert(run('review.notes[0].checked&&review.notes[0].text==="second"&&baseline6===JSON.stringify(book)'));
 console.log('6.0 checks passed. Revision chains and conflicts, point history, layers, self-intersections, seams, shared edges, enclosure, duplicate pins, parent mismatch, dates, 1,078 baseline findings, review merge and unchanged lore.');
 run('closePanel();trip=null;pilot=false;setYear(597);actions.study("v0")');
 assert(run('studySites.size===266&&footways.size===542&&villages.every(v=>v.lots.every(t=>studyHit(t.p)?.id===t.id))'));
 assert(run('villages.every(v=>new Set(v.lots.map(s=>s.name)).size===v.lots.length)'));
 assert(run('[...studySites.values()].every(s=>registerOwner(s.p,"surface")===keys["grimmel-republic"])'));
 run('window.road7=walkBetween("h0","h1")');
 assert(run('Math.abs(measurePath([homeAt(0),homeAt(1)])-12)<1e-7&&Math.abs(road7.km-measurePath(road7.pts))<1e-7&&road7.km>12&&road7.km<13'));
 assert(run('surveyLine(road7.pts).runs.every(r=>r.id==="p"+keys["grimmel-republic"])'));
 assert(run('walkBetween("h0","h0")===null&&walkBetween("unknown","h0")===null'));
 run('actions.walk();window.localKm=trip.km');
 assert(run('Math.abs(localKm-road7.km)<1e-7'));
 run('actions.walkJourney();updateWalk(walking.km/2);actions.reverseWalk()');
 assert(run('walking.from==="h1"&&walking.to==="h0"&&travelled===0&&Math.abs(walking.km-localKm)<1e-7'));
 run('actions.study("i0");actions.pickRoom("1");paint()');
 assert(run('pickedRoom==="Kitchen"&&isCutaway(activeSite())&&roomPlan(activeSite()).length===5'));
 run('actions.toggleRoof();bookmarks=[snapshot("Gables")];roofOnly=false;pilot=false;loadView(0)');
 assert(run('pilot&&roofOnly'));
 run('window.note7={id:"h1",name:"New name",note:"Amberfinch",star:true};mergeFields([note7],true);fieldNotes=[];initFields()');
 assert(run('validBundle(backupObject()).fieldNotes[0].star&&validBundle({...backupObject(),fieldNotes:undefined}).fieldNotes.length===0'));
 assert.throws(()=>run('validBundle({...backupObject(),fieldNotes:[note7,note7]})'));
 assert.throws(()=>run('validBundle({...backupObject(),fieldNotes:[{...note7,id:"missing"}]})'));
 assert.throws(()=>run('validBundle({...backupObject(),fieldNotes:[{...note7,note:"x".repeat(5001)}]})'));
 run('searchLocal("Amberfinch")');
 assert(run('siteMatches().length===1&&siteMatches()[0].id==="h1"'));
 run('actions.study("off")');
 assert(run('!studyHit(homeAt(0))&&fieldNotes[0].star&&baseline6===JSON.stringify(book)'));
 console.log('7.0 checks passed. Georeferenced sites, unique addresses, Pinc exclusion, household distance, journey and walk agreement, interior, bookmark, search, backup validation and unchanged book.');
 // Transport ledger and passage constraints.
 run('window.base8=defaults8();window.testPlan8=(from,to,extra={})=>route8({...base8,from,to,...extra})');
 assert(run('links8.length===23&&new Set(links8.map(l=>l.id)).size===23&&links8.every(l=>stops[l.a]&&stops[l.b]&&docId(l.source)>=0)'));
 assert(run('goodsRows8.size===20&&Object.keys(goodClass8).every(k=>goodsRows8.has(k)&&docId(k)>=0)'));
 assert(run('Object.entries(examples8).every(([k,[id,a]])=>goodsRows8.has(k)&&[edge8(id).a,edge8(id).b].includes(a))'));
 assert(run('closures8.every(l=>testPlan8(l.a,l.b).error&&testPlan8(l.b,l.a).error)'));
 assert(run('Object.keys(stops).every(k=>["Lung","Sister","Alborric"].every(t=>testPlan8(k,t,{relay:true}).error))'));
 assert(run('testPlan8("Erisdar","Tabontabar",{relay:true}).km===16700&&testPlan8("Erisdar","Tabontabar",{relay:true,window:"regular"}).error'));
 assert(run('testPlan8("Erisdar","Kennberg").error&&testPlan8("Erisdar","Erisdar").error'));
 assert(run('testPlan8("Kutten","Demon Continent",{window:"autumn"}).km===6400&&testPlan8("Kutten","Demon Continent",{window:"winter"}).error'));
 assert(run('testPlan8("Marko","Malbodor",{window:"winter"}).days===5&&testPlan8("Marko","Malbodor",{window:"season"}).km===200&&testPlan8("Marko","Malbodor",{window:"autumn"}).error'));
 assert(run('testPlan8("Allnight","Ryarion").days===null&&testPlan8("Allnight","Ryarion").km===null'));
 assert(run('testPlan8("Lumina","Xeti").km===1500&&testPlan8("Lumina","Xeti",{metric:"short"}).km===1350'));
 assert(run('testPlan8("Lumina","Xeti",{profile:"wagon"}).legs.length===2&&testPlan8("Lumina","Xeti",{profile:"captain"}).legs.length===1'));
 assert(run('testPlan8("Lumina","Xeti",{closed:["rim"]}).km===1350&&testPlan8("Lumina","Xeti",{closed:["rim"],avoid:true}).error'));
 assert(run('testPlan8("Lumina","Marti",{profile:"wagon"}).low===200&&testPlan8("Lumina","Marti",{profile:"wagon"}).high===1500'));
 assert(run('testPlan8("Xeti Sea","Beast\'s Bay",{tariff:2}).toll===130&&testPlan8("Xeti Sea","Beast\'s Bay",{avoid:true}).error'));
 assert(run('testPlan8("Eisenheart","Mortvagn",{denied:keys["grimmel-republic"]}).error'));
 assert(run('Math.abs(testPlan8("Eisenheart","Mortvagn").km-road7.km)<1e-6'));
 assert(run('testPlan8("Kobre","Tuba").calls===9&&testPlan8("Dissenbarg","Erisdar").calls===6'));
 run('window.trip8=route8({...base8,rest:1,units:100,buy:2,sell:4,daily:3})');
 assert(run('trip8.exception&&trip8.verdict.includes("Beyond")&&Math.abs(trip8.days-4900/150-6)<1e-7&&Math.abs(trip8.net-84)<1e-7'));
 assert(run('progress8(trip8,{...base8,rest:1},5).label.includes("Supply call")'));
 assert(run('links8.every(e=>{const p={...base8,from:e.a,to:e.b,rest:.5,transfer:2},r=route8(p);if(!r.legs)return false;if(r.days===null)return e.id==="lift";let km=-1;for(let n=0;n<=100;n++){const sample=progress8(r,p,r.days*n/100);if(sample.km+1e-7<km||!sample.at.every(Number.isFinite))return false;km=sample.km}return Math.abs(km-r.km)<1e-6})'));
 assert(run('Object.keys(stops).every(a=>Object.keys(stops).every(b=>{const r=testPlan8(a,b),v=testPlan8(b,a);return !!r.error===!!v.error&&(r.error||Math.abs(r.km-v.km)<1e-7&&Math.abs(r.days-v.days)<1e-7)}))'));
 run('window.m8={id:"alpha",name:"Plan",plan:base8};mergeManifests([m8],false)');
 assert(run('validBundle({...backupObject(),manifests:undefined}).manifests.length===0&&validBundle(backupObject()).manifests.length===1'));
 for(const change of ['{range:0}','{window:"spring"}','{units:2.5}','{closed:["broken"]}','{closed:["ice","ice"]}','{denied:-1}','{profile:"constructor"}','{from:"__proto__"}','{daily:Infinity}']){
  assert.throws(()=>run('validBundle({...backupObject(),manifests:[{...m8,plan:{...base8,...'+change+'}}]})'))
 }
 assert.throws(()=>run('validBundle({...backupObject(),manifests:[m8,m8]})'));
 assert(run('baseline6===JSON.stringify(book)'));
 console.log('8.0 checks passed. 33 × 33 pairs, 23 links, 7 direct closures, 20 goods, storms and seasons, modes, exclusions, route priorities, supply delays, tolls, margins, animation samples, backward compatibility and malformed plans.');
 run('closePanel();drafts=[];setYear(597);openView("past");visit9("rise",true)');
 assert(run('earthCases.length===34&&new Set(earthCases.map(e=>e.id)).size===34'));
 assert(run('earthCases.every((e,i)=>docId(e.source)>=0&&(!e.shape||keys[e.shape])&&(e.at?e.at.every(Number.isFinite):e.id==="strife")&&(!i||e.t>=earthCases[i-1].t))'));
 assert(run('ageStarts.every((t,i)=>ageAt9(t)===i&&ageSource9(t)>=0)&&eraSubjects9.every(([id,title,a,b])=>case9(id).t===b&&a<b)'));
 assert(run('!state9(-422).ethimas&&state9(-421).ethimas&&!state9(-1).vortex&&state9(0).vortex'));
 assert(run('between9(-422,-421).length===2&&between9(444,443)[0].id==="quake"&&between9(27,27).length===0'));
 assert(run('pointAt9(ETH9,-422).k===orion&&pointAt9(ETH9,-421).k===keys.ryarion'));
 run('pastLayer="surface"');assert(run('pointAt9(ETH9,597).k===orion&&pointAt9(mark(keys.auris),597).k===0'));
 run('pastLayer="sky"');assert(run('!pointAt9(ETH9,-422).k&&pointAt9(ETH9,-421).k===keys.ryarion'));
 run('pastLayer="combined";window.b9={...snapshot("Period"),past:snapshot9()}');
 assert(run('validBundle({...backupObject(),views:[b9]}).views[0].past.left===-422'));
 for(const change of ['{left:-16000}','{left:0.5}','{pick:"missing"}','{layer:"x"}','{layers:{}}','{steps:"x"}','{profile:"unavailable"}']){
  assert.throws(()=>run('validBundle({...backupObject(),views:[{...b9,past:{...b9.past,...'+change+'}}]})'))
 }
 assert(run('!validBookmark({...b9,mode:"political"})'));
 run('drafts=[{...d6,type:"Border vertex",start:200,end:210,xy:[v,[v[0]+.01,v[1]+.01]]}]');
 assert(run('periodDrafts9(199).length===0&&periodDrafts9(200).length===1&&periodDrafts9(210).length===1&&periodDiff9(210,211).length===1'));
 assert(run('periodShapes9(periodDrafts9(200)).size>=2&&periodShapes9(periodDrafts9(211)).size===0&&patches.size===0'));
 run('drafts=[];closePanel();setYear(597);follow9(profileId("Emrys"))');
 assert(run('year===597&&lifeReport9(597).entries.some(r=>r.kind==="Biography"&&r.referencePoint===origin)&&!lifeReport9(596).entries.some(r=>r.kind==="Biography")'));
 assert(run('validPast9(snapshot9())&&validPast9({...snapshot9(),profile:undefined})'));
 assert(run('people.every(i=>recordsFor9(i).every(r=>r.e.raw||r.e.id||r.e.journey||!r.at))'));
 run('follow9(profileId("Aelis"))');
 assert(run('year===600&&lifeReport9(600).entries.some(r=>r.referencePoint===case9("aelis").at)'));
 run('window.m9={id:"m-study",title:"Private stop",uid:docs[followed9].uid,text:"",point:origin,start:602,end:605};memories=[m9];refreshPast9()');
 assert(run('pastTrack==="profile"&&historicalSteps9().includes(602)&&historicalSteps9().includes(605)&&lifeReport9(603).entries.some(e=>e.kind==="Private event")'));
 run('atlasHistory9.local=false;refreshPast9()');
 assert(run('!lifeReport9(603).entries.some(e=>e.kind==="Private event")'));
 run('memories=[];atlasHistory9.local=true;actions.unfollow9();closePanel();setYear(597)');
 assert(run('pastTrack==="changes"'));
 console.log('Profile maps passed. Timeline mentions across 84 profiles, birth references in Grimmel and Moonfang, private pins and date filters.');
 assert(run('baseline6===JSON.stringify(book)'));
 console.log('9.0 checks passed. 34 source links, 12 age starts, 13 paired maps, Year 0, Ethimas projections, date intervals, shared borders, historical view validation and unchanged book.');
 assert(run('stories10.length===5&&stories10.every(p=>who10(p.uid)>=0&&p.stops.every(s=>s.source>=0&&s.at.every(Number.isFinite)&&s.companions.every(u=>who10(u)>=0)))'));
 assert(run('locations10(-528).filter(r=>r.s.name==="Dragonreach").length===5&&locations10(-527).every(r=>r.s.name!=="Dragonreach")'));
 assert(run('locations10(170).filter(r=>r.path==="tino").length===2'));
 assert(run('Math.abs(sample10([[PW-2,700],[2,704]],.5)[0])<1e-6&&sample10([[PW-2,700],[2,704]],.5)[1]===702'));
 run('visitPath10(julian10);paint();seek10(3);paint();begin10("copy");paint()');
 assert(run('working10.stops[3].companions.length===4&&validPath10(working10)'));
 run('window.a10=working10;window.b10=a10.stops[0];b10.at[0]+=1');
 assert(run('b10.at[0]!==stories10[0].stops[0].at[0]'));
 assert(run('validBundle({...backupObject(),itineraries:undefined}).itineraries.length===0'));
 assert.throws(()=>run('validBundle({...backupObject(),itineraries:[a10,a10]})'));
 for(const change of ['{start:0,end:-1}','{start:null,end:1}','{start:-15001,end:610}','{start:2.5,end:3}','{kind:"Other"}','{companions:[a10.uid]}','{companions:[uid10("Diana"),uid10("Diana")]}','{at:[0,NaN]}','{at:[PW,0]}','{at:[0,PH+1]}','{at:[0]}','{note:1}','{name:""}','{extra:1}']){
  assert.throws(()=>run('validBundle({...backupObject(),itineraries:[{...a10,stops:[{...b10,...'+change+'}]}]})'))
 }
 assert(run('!validPath10({...a10,uid:"constructor"})&&!validPath10({...a10,stops:[]})&&!validPath10({...a10,stops:Array(129).fill(b10)})'));
 run('window.z10={...a10,title:"One",stops:[{...b10,start:-2,end:0,kind:"Affiliation"},{...b10,start:0,end:2,kind:"Education",companions:[uid10("Diana")]}]};mergePaths10([z10],false);mergePaths10([{...z10,title:"Two"}],false)');
 assert(run('personal10.length===1&&personal10[0].title==="One"&&!validPath10({...z10,stops:[...z10.stops].reverse()})'));
 run('mergePaths10([{...z10,title:"Two"}],true)');
 assert(run('personal10.length===1&&personal10[0].title==="Two"&&personal10[0].stops!==z10.stops'));
 assert(run('[-1,0,1,2,3].map(t=>locations10(t).filter(r=>r.path===z10.id).length).join()==="0,2,2,2,0"'));
 assert(run('locations10(0,false).every(r=>r.path!==z10.id)&&recordsFor9(julian10).some(r=>r.e.journey===z10.id&&r.at===null)'));
 run('follow9(profileId("Diana"));go9(0);paint()');
 assert(run('lifeReport9(0).entries.some(r=>r.source===z10.id&&r.referencePoint)&&profileDates9().includes(2)'));
 run('atlasHistory9.local=false;refreshPast9()');
 assert(run('!lifeReport9(0).entries.some(r=>r.source===z10.id)'));
 run('atlasHistory9.local=true;actions.unfollow9();closePanel();working10=null;personal10=[];persist10();setYear(597)');
 assert(run('baseline6===JSON.stringify(book)'));
 console.log('10.0 checks passed. Five book journeys, no inferred stays, all companions, seam crossing, affiliation exclusion, date bounds, chronological order, copy isolation, both merge policies, malformed imports and history filters.');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>dom.window.close())
