// Optional real-browser coverage for v6. Offline, disposable contexts.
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
 await home();await click('inspectPoint');
 await at('#probeDate').fill('-421');await at('#probeDate').blur();
 assert.equal(await state('year'),-421);
 await at('[data-act="probeLevel"][data-arg="sky"]').click();assert.equal(await state('strata'),'sky');
 await at('[data-act="probeLevel"][data-arg="surface"]').click();await click('probeYear');
 await at('#ink').click({position:{x:240,y:305}});assert(await state('probePoint[0]!==4000&&year===597'));
 await home();await click('route');await click('pincRoute');await click('keepRoute');await click('deadlines');
 await at('#allowedDays').fill('2');await click('setLimit');assert.match(await at('#budgetRead').innerText(),/days over/);
 await click('audit');await at('[data-act="checkScope"][data-arg="mine"]').click();await click('finding');
 assert.match(await at('#panel').innerText(),/over/);await at('#reviewText').fill('Check departure <day>');await click('markCheck');
 assert.equal(await state('review.notes[0].checked'),true);
 await home();await click('route');await state('invoke("courseDraft","Road")');await click('commit');
 await click('revision');await state('invoke("revise",pageArgs[1])');await at('#edName').fill('Road through Pinc');
 await at('#editHandle').selectOption('0');await at('[data-act="handle"][data-arg="insert"]').click();
 const map=at('#ink'),box=await map.boundingBox();
 await map.click({position:{x:box.width*.5,y:box.height*.45}});assert.equal(await state('sketch.length'),3);
 await click('sketchBack');assert.equal(await state('sketch.length'),2);await click('sketchNext');
 await at('#editHandle').selectOption('1');await click('handle');
 await map.click({position:{x:box.width*.5,y:box.height*.55}});
 await click('preflight');assert.match(await at('#preflight').innerText(),/Pinc/);
 await page.screenshot({path:resolve(process.env.ATLAS_SHOTS||'build','edit-path.jpg'),quality:88});
 await click('commit');assert.deepEqual(await state('[drafts.length,currentDrafts().length,currentDrafts()[0].xy.length]'),[2,1,3]);
 await click('undo');assert.equal(await state('currentDrafts()[0].xy.length'),2);
 await click('redo');assert.equal(await state('currentDrafts()[0].xy.length'),3);
 const journal=await capture('draftOut');assert.equal(journal.schema,'geor-drafts-2');
 await home();await click('backup');const data=await capture('everything');assert.equal(data.review.notes[0].text,'Check departure <day>');
 await page.reload();await page.waitForFunction('typeof ready!=="undefined"&&ready');
 assert.deepEqual(await state('[review.notes.length,review.limits.length,currentDrafts().length]'),[1,1,1]);
 await home();await click('audit');await at('[data-act="checkScope"][data-arg="checked"]').click();await click('finding');
 assert.equal(await at('#reviewText').inputValue(),'Check departure <day>');await click('markCheck');
 await click('audit');await at('[data-act="checkScope"][data-arg="open"]').click();await at('#checkGroup').selectOption('Borders');
 await shot('review-queue');await click('finding');await shot('border-evidence');
 await click('audit');await at('#checkGroup').selectOption('Coordinates');await click('finding');await state('invoke("placeCity",pageArgs[1])');
 assert(await state('tool==="City"&&form.uid.length===16&&form.name.length>0'));
 await click('cancelEd');await home();await click('audit');const list=await capture('auditFile');
 assert(list.findings.some(r=>r.group==='Travel'&&!r.reviewed));assert.equal(new Set(list.findings.map(r=>r.id)).size,list.findings.length);
 console.log('Source checks and one saved route',await state('Object.fromEntries(Object.entries(Object.groupBy(findings,v=>v.group)).map(([k,v])=>[k,v.length]))'));
 await page.setViewportSize({width:390,height:844});
 for(const name of ['audit','editor','deadlines']){
  await home();if(name==='editor')await state('openView("editor")');else await click(name==='deadlines'?'audit':name);if(name==='deadlines')await click(name);
  assert(await state('panel.scrollWidth<=panel.clientWidth+1'),name);
  if(name==='audit')await shot('review-phone')
 }
 await state('localStorage.clear()');await page.reload();await page.waitForFunction('typeof ready!=="undefined"&&ready');
 await home();await click('backup');
 const upload=obj=>({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(obj))});
 await at('#bundleFile').setInputFiles(upload(data));await click('merge');
 assert.deepEqual(await state('[review.notes.length,review.limits.length,drafts.length,currentDrafts()[0].name]'),[1,1,2,'Road through Pinc']);
 await home();await state('openView("editor")');await at('#journalFile').setInputFiles(upload(journal));
 await page.waitForFunction('editMsg.includes("Imported unique")');assert.equal(await state('drafts.length'),2);
 assert.deepEqual(errors,[]);
 console.log('Offline Chromium',browser.version(),'passed v6 revision editing, map clicks, preview, undo and redo, review notes, route limits, downloads, reload, phone layout and reimport.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
