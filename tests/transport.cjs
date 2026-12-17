// Optional real-browser coverage for v8. Offline, disposable contexts.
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
 await page.goto(pathToFileURL(resolve('Geor-Atlas-12.4.html')).href);
 await page.waitForFunction('typeof ready!=="undefined"&&ready');
 const act=(a,id)=>at('#panel [data-act="'+a+'"][data-arg="'+id+'"]').first().click();
 const tapMap=async p=>at('#ink').click({position:{x:p[0],y:p[1]}});
 const desk=async()=>{await home();await click('openExchange')};
 const select=(k,v)=>at('#t8_'+k).selectOption(v);
 const form=async(a,b)=>{await click('travelForm8');await select('from',a);await select('to',b)};
 const openSettings=async label=>{await at('summary').filter({hasText:label}).first().click()};
 const fill=(k,v)=>at('#t8_'+k).fill(String(v));
 const safe=async()=>assert(await state('panel.scrollWidth<=panel.clientWidth+1'));
 await desk();await shot('transport');await safe();
 console.log('Register',await state('[links8.length,Object.keys(stops).length,goodsRows8.size,Object.keys(goodClass8).filter(k=>!goodsRows8.has(k))]'));
 await at('#sphere8').selectOption('bay');await shot('transport-bay');
 await tapMap(await state('screen(stops.Marti)'));assert.equal(await state('page'),'station');
 await click('setFrom8');await select('to','Xeti');await select('profile','wagon');await select('good','Xeti Copper');
 await openSettings('Costs');await fill('tariff',5);await fill('units',10);await fill('buy',2);await fill('sell',12);
 await click('calculate8');assert(await state('passage.net===95&&passage.legs[0].e.id==="wagon"'));
 await at('#name8').fill('Marti toll <sample>');await click('save8');assert.equal(await state('manifests.length'),1);
 const report=await capture('export8');assert.equal(report.report.tollAllowance,5);assert.equal(report.report.margin,95);
 await click('travelForm8');await openSettings('Border rules');await at('#t8_avoid').check();await click('calculate8');
 assert.match(await at('#panel').innerText(),/Paid crossings excluded/);
 await click('plans8');await click('compare8');await safe();await click('recall8');
 assert.equal(await state('passage.net'),95);
 await click('openExchange');await click('travelForm8');await click('reset8');await click('calculate8');
 await at('#progress8').fill('5000');assert.match(await at('#progressKm8').innerText(),/2,450 km/);
 await shot('transport-report');assert(await state('passage.km===4900&&passage.calls===6'));
 await click('goods8');await shot('transport-goods');await click('catalog8');
 for(const [key,count]of Object.entries({Resources:20,Currencies:25,Guilds:16,Roads:12,Ships:28})){
  await at('#marketType8').selectOption(key);assert.equal(await at('#marketRows8 button').count(),count,key)
 }
 await at('#marketType8').selectOption('Resources');await at('#marketFind8').fill('tyrian purple');await act('goods8','Tyrian Purple Dye');
 await click('example8');await click('calculate8');assert(await state('passage.km===5900&&passage.exception'));
 await click('openExchange');await click('barriers8');await act('banned8','4');assert.match(await at('#panel').innerText(),/Passage unavailable/);
 await click('relay8');assert(await state('passage.legs.length===3&&!!passage.direct'));
 await at('#progress8').fill('10000');assert.match(await at('#progressText8').innerText(),/Arrived/);
 await at('#progress8').fill('5500');await shot('transport-relay');await click('trace8');assert(await state('course.length===4&&course[0]!==passage.pts[0]'));
 await click('keepRoute');await desk();await click('roadCheck8');assert.match(await at('#roadRead8').innerText(),/crossings/);
 await home();await click('backup');const data=await capture('everything');assert.equal(data.manifests[0].name,'Marti toll <sample>');
 const reload=async()=>{await page.reload();await page.waitForFunction('typeof ready!=="undefined"&&ready')};
 await reload();assert.equal(await state('manifests.length'),1);await state('localStorage.clear()');await reload();
 await home();await click('backup');const upload=v=>({name:'sample.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(v))});
 await at('#bundleFile').setInputFiles(upload(data));await click('merge');assert.equal(await state('manifests[0].plan.tariff'),5);
 data.manifests[0].plan.tariff=12;await at('#bundleFile').setInputFiles(upload(data));await click('merge');assert.equal(await state('manifests[0].plan.tariff'),5);
 page.once('dialog',d=>d.accept());await at('#bundleFile').setInputFiles(upload(data));await act('merge','replace');assert.equal(await state('manifests[0].plan.tariff'),12);
 await page.setViewportSize({width:390,height:844});await desk();await safe();await shot('transport-phone');
 await form('Demon Continent','Kutten');await select('window','winter');await click('calculate8');await safe();assert(await state('!!passage.error'));
 await click('travelForm8');await select('window','autumn');await click('calculate8');await safe();await shot('transport-phone-plan');
 assert.equal(await state('passage.km'),6400);
 assert.deepEqual(errors,[]);
 console.log('Offline Chromium',browser.version(),'passed v8 map selection, cargo links, ledger, network filters, tolls, relay, closed service, saved routes, report download, reload, backup conflict policies, desktop and phone layout.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
