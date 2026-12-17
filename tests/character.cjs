// Optional real-browser coverage for v10. Offline, disposable contexts.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.ATLAS_BROWSER});
 try{
 const page=await browser.newPage({viewport:{width:1430,height:885},reducedMotion:'reduce',offline:true,acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)});
 page.setDefaultTimeout(5000);
 const at=s=>page.locator(s),click=a=>at('#panel [data-act="'+a+'"]').first().click(),state=s=>page.evaluate(s);
 const home=()=>at("#panel [data-act=home]:visible, #dock button:visible").first().click();
 const shot=async name=>{await at('#panel').evaluate(p=>p.scrollTop=0);await page.screenshot({path:(process.env.ATLAS_SHOTS||'build')+'/'+name+'.jpg',quality:88})};
 const capture=async action=>{
  const pending=page.waitForEvent('download');await click(action);const file=await pending;
  return JSON.parse(fs.readFileSync(await file.path(),'utf8'))
 };
 await page.goto(pathToFileURL(resolve('Geor-Atlas-14.0.html')).href);
 await page.waitForFunction('typeof ready!=="undefined"&&ready');
 const act=(a,id)=>at('#panel [data-act="'+a+'"][data-arg="'+id+'"]').first().click();
 const show=async()=>{await home();await click('journeys10')};
 const rail=a=>at('#pathRail10 [data-act="'+a+'"]').click();
 const year=async n=>{await at('#date10').fill(String(n));await at('#date10').blur()};
 await show();await shot('character-julian');
 assert.equal(await state('shown10.id'),'julian');
 await rail('next10');assert.match(await at('#detail10').innerText(),/Agartha/);
 await at('#scrub10').fill('3');await shot('character-dragon');
 assert.match(await at('#detail10').innerText(),/Plenio/);
 await rail('speed10');await rail('play10');
 await page.waitForFunction('progress10>3.05');await rail('play10');assert.equal(await state('run10'),0);
 await click('then10');assert.equal(await state('censusYear10'),-528);
 await shot('character-where');
 await year(597);assert.match(await at('#hits10').innerText(),/Emrys/);
 await at('#filter10').selectOption(String(await state('profileId("Emrys")')));
 await year(598);assert.match(await at('#hits10').innerText(),/No location evidence/);
 await year(597);await click('readHere10');assert.equal(await state('shown10.id'),'facts');
 await act('openPath10','tino');await shot('character-tino');
 const report=await capture('export10');assert.equal(report.stops.length,2);assert.equal(report.stops[0].start,170);
 await click('new10');await at('#title10').fill('A private study');
 await at('#ink').click({position:{x:346,y:232}});
 await at('#name10').fill('First stop');await at('#start10').fill('-1');await at('#kind10').selectOption('Education');await click('put10');
 await at('#hub10').selectOption('Kennberg');await at('#start10').fill('-5');await click('put10');await click('save10');
 assert.match(await at('#warn10').innerText(),/arrange/);
 await act('editStop10','1');await at('#start10').fill('0');await at('#end10').fill('1');
 await at('#with10').selectOption(await state('uid10("Diana")'));await click('save10');
 assert.equal(await state('personal10.length'),1);
 await click('revise10');await act('editStop10','0');await at('#name10').fill('Updated');await click('save10');
 assert.equal(await state('personal10[0].stops[0].name'),'Updated');
 await click('where10');await at('#filter10').selectOption('');await year(0);
 assert.match(await at('#hits10').innerText(),/Diana/i);
 await at('#private10').uncheck();assert.doesNotMatch(await at('#hits10').innerText(),/Diana/i);
 await home();await click('backup');const saved=await capture('everything');
 assert.equal(saved.itineraries.length,1);
 await page.reload();await page.waitForFunction('typeof ready!=="undefined"&&ready');
 assert.equal(await state('personal10.length'),1);
 await state('localStorage.clear()');await page.reload();await page.waitForFunction('typeof ready!=="undefined"&&ready');
 await home();await click('backup');await at('#bundleFile').setInputFiles({name:'study.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});await click('merge');
 assert.equal(await state('personal10[0].stops[1].end'),1);
 await show();await at('#panel summary').filter({hasText:'Saved journeys'}).click();await act('openPath10',saved.itineraries[0].id);await click('trace10');assert.equal(await state('course.length'),2);
 await show();await act('openPath10','julian');
 await page.setViewportSize({width:390,height:844});await shot('character-phone');
 assert(await state('panel.scrollWidth<=panel.clientWidth+1&&$("pathRail10").scrollWidth<=$("pathRail10").clientWidth+1'));
 await rail('play10');await home();assert(await state('run10===0&&$("pathRail10").hidden'));
 assert.deepEqual(errors,[]);
 console.log('Offline Chromium',browser.version(),'passed stop selection, playback, year lookup, private editing, date guards, companionship, export, restore, trace, phone layout and exit.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
