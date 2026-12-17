// Studio browser workflow with a disposable offline project.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.ATLAS_BROWSER});
 try{
 const page=await browser.newPage({viewport:{width:1430,height:885},reducedMotion:'reduce',offline:true,acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)});
 page.setDefaultTimeout(5000);
 const at=s=>page.locator(s),click=a=>at('#panel [data-act="'+a+'"]').first().click(),state=s=>page.evaluate(s);
 await page.goto(pathToFileURL(resolve('Geor-Atlas-12.4.html')).href);
 await page.waitForFunction(()=>ready);
 const action=(a,v)=>at('[data-act="s'+a+'"]'+(v?'[data-arg="'+v+'"]':'')).first().click();
 const draw=async(u,v)=>{const r=await at('#ink').boundingBox();await page.mouse.click(r.x+u,r.y+v)};
 const count=()=>state('Studio.backup().cursor');
 const check=async n=>assert.equal(await count(),n,await at('#sHint').innerText());
 await at('#studioButton').click();await at('[data-act="n12Tools"]').click();
 await action('New');await at('#sName').fill('Tessara');await at('#sCapital').fill('Mera');
 await action('Save');await check(1);
 await at('#slandOnly').uncheck();await at('#ssnap').uncheck();
 for(const p of [[310,220],[510,220],[510,450],[310,450]])await draw(...p);
 await action('Finish');await check(2);
 const id=await at('#sTarget').inputValue();
 assert.equal(await state('Studio.pick(coordinates(420,350))'),id);
 await action('Tab','Artwork');await action('Tool','Label');
 await at('#sText').fill('Tessara');await draw(400,320);await check(3);
 await page.screenshot({path:resolve(process.env.ATLAS_SHOTS||'/tmp','studio.png')});
 await action('Tool','Road');await draw(360,290);await draw(380,420);await action('Finish');await check(4);
 await action('Tool','Stamp');await draw(385,265);await check(5);
 await action('Undo');await check(4);await action('Redo');await check(5);
 await action('Tab','Borders');await action('Tool','Paint');
 const r=await at('#ink').boundingBox();
 await page.mouse.move(r.x+490,r.y+300);await page.mouse.down();await page.mouse.move(r.x+660,r.y+390,{steps:30});await page.mouse.up();
 await page.waitForFunction(()=>Studio.backup().cursor===6);
 await action('Tab','Terrain');await draw(300,340);await check(7);
 await action('Tab','Project');
 const save=page.waitForEvent('download');await action('Export');await (await save).saveAs(resolve(process.env.ATLAS_SHOTS||'/tmp','sample.geor'));
 await page.waitForFunction(()=>document.getElementById('sSaved').textContent==='Saved locally');
 await page.reload();await page.waitForFunction(()=>ready);assert.equal(await count(),7);
 await page.keyboard.press('/');await at('#term').fill('Tessara');
 await at('#choices [data-act="sRecord"]').first().click();assert.equal(await at('#panel h2').innerText(),'Tessara');
 assert.equal(await state('validBundle(JSON.parse(JSON.stringify(backupObject()))).studio.cursor'),7);
 assert.equal(await state('globeLocation(Studio.nation('+JSON.stringify(id)+').pin).studio'),id);
 const merge=await page.evaluate(()=>{
  const b=validBundle(JSON.parse(JSON.stringify(backupObject())));
  b.studio.name='Recovered';
  const none=combineBundle(b,false,true)&&Studio.backup().name!=='Recovered';
  const update=combineBundle(b,true,true)&&Studio.backup().name==='Recovered';
  delete b.studio;const old=combineBundle(b,true,true)&&Studio.backup().cursor===7;
  return {none,update,old}
 });
 assert.deepEqual(merge,{none:true,update:true,old:true});
 await at('#studioButton').click();await at('[data-act="n12Tools"]').click();await action('Tab','Nations');
 await at('#sTarget').selectOption('r-orion');await at('#sName').fill('Test Orion');await action('Save');await check(8);
 assert.equal(await state('Studio.nation("r-orion").name'),'Test Orion');
 await action('Undo');assert.equal(await state('Studio.nation("r-orion").name'),'Orion');
 await action('Tab','Project');
 const picture=page.waitForEvent('download');await action('Png');
 const png=fs.readFileSync(await (await picture).path());
 assert.equal(png.readUInt32BE(0),0x89504e47);
 await page.setViewportSize({width:390,height:844});await action('Fold');
 assert(!await at('#panel').isVisible());await action('Fold');assert(await at('#panel').isVisible());
 assert.deepEqual(errors,[]);console.log('Studio offline workflow passed.');
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
