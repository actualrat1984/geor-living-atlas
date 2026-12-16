// Run on an offline file with a disposable browser profile and synthetic notes.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.ATLAS_BROWSER});
 try{
  const page=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1366,height:820}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(12000);
  const state=expr=>page.evaluate(expr);
  const click=id=>page.locator('[data-act="'+id+'"]').first().click();
  const upload=(selector,value)=>page.setInputFiles(selector,{
   name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(value))
  });
  const shot=name=>process.env.ATLAS_SHOTS&&page.screenshot({path:path.join(process.env.ATLAS_SHOTS,name+'.png')});
  await page.goto(pathToFileURL(path.resolve('Geor-Atlas-10.0.html')).href);
  await page.waitForFunction('ready');
  // A broad query used to show 35 areas without a way to get the others.
  await page.keyboard.press('/');
  await page.selectOption('#findScope','world');
  assert.equal(await page.locator('#choices [data-act=area]').count(),35);
  await click('allWorldResults');
  assert.equal(await page.locator('#areaList button').count(),await state('areaKeys.length'));
  await page.click('#lookup');
  await page.selectOption('#findScope','world');
  await page.fill('#term','wd12');
  await page.press('#term','Enter');
  assert.equal(await state('areas[areaOpen].id'),'wd-012');
  await page.fill('#localName','São クリスタル');
  await click('saveCard');
  assert(await state('worldMatches("sao")[0]===areaOpen && worldMatches("クリスタル")[0]===areaOpen'));
  await page.click('#lookup');
  await page.fill('#term','!!!');
  assert.equal(await page.locator('#choices button').count(),0);
  await page.selectOption('#findScope','book');
  await page.fill('#term','Vennerian Channel');
  assert(await page.locator('#choices [data-act=article]').count()>=2);
  await page.keyboard.press('Escape');
  await page.click('#globeButton');
  await page.selectOption('#skyRate','-40');
  await click('globeNames');
  await click('keepSky');
  await page.selectOption('#skyRate','1');await click('globeNames');
  await page.click('#lookup');await page.selectOption('#findScope','saved');
  await page.fill('#term','globe');await page.press('#term','Enter');
  assert(await state('onGlobe()&&!globeNames&&skyRate===-40&&!animateSky'));
  assert(await state('!validSky({...skySnapshot(),rate:NaN})'));
  await state('observer=areas[areaById.get("wd-012")].pin.slice();showGlobePoint()');
  assert((await page.innerText('#globePoint')).includes('クリスタル'));
  await page.click('#globeRecord button');
  assert.equal(await state('areas[areaOpen].id'),'wd-012');
  await page.click('#logo');await page.click('#names');
  await page.click('#saveView');await page.fill('#newView','No markers');await click('bookmark');
  await page.click('#names');await page.locator('#panel [data-act=visit]').first().click();
  assert.equal(await page.getAttribute('#names','aria-pressed'),'false');
  // A malformed nation record must never wipe a valid local note.
  await state('records.orion={notes:"keep"};save()');
  await page.click('#guide');
  for(const value of [{notes:42},{notes:'a'.repeat(32001)},[],{unknown:'bad'}]){
   await upload('#pick',{version:1,records:{orion:value}});
   await page.waitForFunction('!$("pick").value');
   assert.equal(await state('records.orion.notes'),'keep')
  }
  await click('fullBackup');
  const archive=await state('backupObject()');
  const route={id:'a',title:'test',pace:1,pts:[[100,10],[200,20]]};
  for(const invalid of [{views:[archive.views[0],archive.views[0]]},{routes:[route,route]},{records:{orion:[]}}]){
   await upload('#bundleFile',{...archive,...invalid});
   await page.waitForFunction('backupStatus.includes("Could not validate")');
   assert(await state('!incoming&&records.orion.notes==="keep"'))
  }
  archive.records.orion.notes='incoming';
  for(const policy of ['add','replace']){
   await upload('#bundleFile',archive);await page.waitForFunction('!!incoming');
   assert((await page.innerText('#panel')).includes('Matching local entries'));
   if(policy==='replace')page.once('dialog',dialog=>dialog.accept());
   await page.click('[data-act=merge][data-arg='+policy+']');
   assert.equal(await state('records.orion.notes'),policy==='add'?'keep':'incoming')
  }
  await page.setViewportSize({width:390,height:844});
  await page.click('#lookup');await page.selectOption('#findScope','world');await page.fill('#term','Venner');
  assert(await state('finder.scrollWidth<=finder.clientWidth && choices.scrollWidth<=choices.clientWidth'));
  await shot('finder-phone');await page.keyboard.press('Escape');
  await page.setViewportSize({width:1440,height:900});
  await page.click('#logo');await page.click('#globeButton');
  await state('globeNames=true;globeZoom=2.4;requestPaint()');
  await page.waitForFunction('!queued');await shot('globe-labels');
  assert.deepEqual(errors,[]);
  console.log('Search, globe records, saved settings, malformed imports, both merge choices and phone layout passed.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
