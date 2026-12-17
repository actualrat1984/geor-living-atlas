// Optional real-browser coverage for v9. Offline, disposable contexts.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.ATLAS_BROWSER});
 try{
 const page=await browser.newPage({viewport:{width:1430,height:885},reducedMotion:'reduce',offline:true,acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)});
 page.setDefaultTimeout(5000);
 const at=s=>page.locator(s),click=a=>at('#panel [data-act="'+a+'"]').first().click(),state=s=>page.evaluate(s);
 const home=()=>at('#panel .paneltop [data-act=home]:visible, #dock [data-act=home]:visible').first().click();
 const shot=async name=>{await at('#panel').evaluate(p=>p.scrollTop=0);await page.screenshot({path:resolve(process.env.ATLAS_SHOTS||'build',name+'.jpg'),quality:88})};
 const capture=async action=>{
  const pending=page.waitForEvent('download');await click(action);const file=await pending;
  return JSON.parse(fs.readFileSync(await file.path(),'utf8'))
 };
 await page.goto(pathToFileURL(resolve('Geor-Atlas-14.0.html')).href);
 await page.waitForFunction('typeof ready!=="undefined"&&ready');
 const act=(a,id)=>at('#panel [data-act="'+a+'"][data-arg="'+id+'"]').first().click();
 const past=async()=>{await home();await click('past')};
 const tour=id=>at('#tour9').selectOption(id);
 const yearInput=async(id,n)=>{await at('#'+id).fill(String(n));await at('#'+id).blur()};
 await past();await click('today9');await shot('history-present');
 assert.equal(await state('year'),597);
 console.log('Chronology',await state('[earthCases.length,earthCases.filter(e=>docId(e.source)<0||e.id!=="strife"&&!e.at).map(e=>e.id),ageTitles.length,historicalSteps9().length]'));
 await at('#profile9').selectOption(String(await state('profileId("Emrys")')));
 await shot('history-emrys');
 assert.equal(await state('year'),597);
 await click('pastSave9');await click('visit');
 assert.equal(await state('followed9===profileId("Emrys")&&pastTrack==="profile"'),true);
 await click('person');await click('follow9');
 await at('#profile9').selectOption(String(await state('profileId("Aelis")')));
 assert.equal(await state('year'),600);
 const bio=await capture('export9');assert(bio.right.following.entries.some(r=>r.kind==='Biography'&&r.referencePoint));
 await click('unfollow9');
 await tour('fall');await shot('history-fall');
 assert.deepEqual(await state('[pastCompare,year]'),[-422,-421]);
 await tour('rise');await shot('history-ethimas');
 await tour('groom');await shot('history-groom');
 await tour('venner');await shot('history-venner');
 await tour('quake');await shot('history-aelefer');
 await click('swap9');assert.deepEqual(await state('[pastCompare,year]'),[444,443]);
 await yearInput('baseYear9',0);await yearInput('year9',597);assert.deepEqual(await state('[pastCompare,year]'),[0,597]);
 await click('compare9');await yearInput('year9',610);assert.match(await at('#results9').innerText(),/Projected age transition/);
 await click('today9');await at('#pastRail [data-act=fold9]').click();assert.equal(await at('#scrub9').count(),0);
 await at('#pastRail [data-act=fold9]').click();await at('#scrub9').fill('0');assert.equal(await state('year'),-15000);
 await at('#play9').click();await page.waitForFunction('year> -15000');await at('#play9').click();assert.equal(await state('pastRun'),0);
 await tour('rise');await click('pastSave9');assert.equal(await state('bookmarks[0].past.left'),-422);
 await click('visit');assert.deepEqual(await state('[page,year,pastCompare,pastPick]'),['past',-421,-422,'rise']);
 const report=await capture('export9');assert.equal(report.right.ethimas,true);assert.equal(report.left.ethimas,false);
 await home();await click('backup');const saved=await capture('everything');assert.equal(saved.views[0].past.pick,'rise');
 await state('localStorage.clear()');await page.reload();await page.waitForFunction('typeof ready!=="undefined"&&ready');
 await home();await click('backup');await at('#bundleFile').setInputFiles({name:'past.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(saved))});await click('merge');
 await home();await click('bookmarks');await click('visit');assert.deepEqual(await state('[year,pastCompare]'),[-421,-422]);
 await at('#ink').click({position:{x:144,y:180}});assert(await state('!!pastPoint'));await click('probe9');assert.equal(await state('page'),'probe');
 await past();await tour('rustred');await state('actions.draft9()');assert.equal(await at('#edStart').inputValue(),'442');assert.equal(await at('#edEnd').inputValue(),'442');
 await at('#edName').fill('Period study');await click('start');for(const [x,y] of [[380,300],[550,400],[420,460]])await at('#ink').click({position:{x,y}});
 await click('commit');await click('past');assert.deepEqual(await state('[periodDrafts9(441).length,periodDrafts9(442).length]'),[0,1]);
 await shot('history-draft');await page.setViewportSize({width:390,height:844});await tour('groom');await shot('history-phone');
 assert(await state('panel.scrollWidth<=panel.clientWidth+1'));await at('#play9').click();await home();
 assert(await state('pastRun===0&&$("pastRail").hidden'));
 assert.deepEqual(errors,[]);
 console.log('Offline Chromium',browser.version(),'passed profile selection, saved biography, historical atlas date comparison, collapse, playback, journal drawing, point inspection, bookmark restore, JSON report and full backup, phone viewport and exit.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})

