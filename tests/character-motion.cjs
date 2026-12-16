// Optional real-browser coverage for v10. Offline, disposable contexts.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.ATLAS_BROWSER});
 try{
 const page=await browser.newPage({viewport:{width:1430,height:885},reducedMotion:'no-preference',offline:true,acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)});
 page.setDefaultTimeout(5000);
 const at=s=>page.locator(s),click=a=>at('#panel [data-act="'+a+'"]').first().click(),state=s=>page.evaluate(s);
 const home=()=>at("#panel [data-act=home]:visible, #dock button:visible").first().click();
 const shot=async name=>{await at('#panel').evaluate(p=>p.scrollTop=0);await page.screenshot({path:'build/'+name+'.jpg',quality:88})};
 const capture=async action=>{
  const pending=page.waitForEvent('download');await click(action);const file=await pending;
  return JSON.parse(fs.readFileSync(await file.path(),'utf8'))
 };
 await page.goto(pathToFileURL(resolve('Geor-Atlas-11.6.html')).href);
 await page.waitForFunction('typeof ready!=="undefined"&&ready');
 const act=(a,id)=>at('#panel [data-act="'+a+'"][data-arg="'+id+'"]').first().click();
 await home();await click('journeys10');
 await act('openPath10','tino');
 await page.waitForTimeout(650);await at('#follow10').check();
 const rail=a=>at('#pathRail10 [data-act="'+a+'"]').click();
 await rail('speed10');await rail('speed10');await rail('play10');
 await page.waitForFunction('progress10===1&&!run10');
 assert(await state('measurePath([centre(),case9("tino").at])<0.1'));
 await act('openPath10','julian');await click('copy10');await act('editStop10','3');
 assert.equal(await at('#companions10 button').count(),4);
 await click('dropMate10');await click('save10');
 assert.deepEqual(await state('[personal10[0].stops[3].companions.length,stories10[0].stops[3].companions.length]'),[3,4]);
 await state('routes=[{title:"Across the seam",id:"saved",pts:[[7999,700],[1,700]],pace:40}];memories=[{id:"m-a",title:"Early",uid:docs[traveler10].uid,text:"test",point:origin,start:0,end:1}]');
 await click('new10');await at('#import10').selectOption('0');await click('save10');
 assert(await state('shown10.stops[0].at!==routes[0].pts[0]&&shown10.stops[1].start===null'));
 await click('new10');await at('#import10').selectOption('pins');await click('save10');
 assert(await state('shown10.stops[0].at!==memories[0].point&&shown10.stops[0].start===0'));
 await click('then10');await click('seeYear10');assert.equal(await state('year'),0);
 await at('#profile9').selectOption(String(await state('julian10')));
 await click('linked10');assert.equal(await state('page'),'journeys10');
 assert.deepEqual(errors,[]);
 console.log('Animated follow camera and arrival, detached route, event and multi-companion copies, Year 0 and historical link passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
