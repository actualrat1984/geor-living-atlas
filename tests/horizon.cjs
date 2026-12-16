// Offline observer chart, astronomical directions and map round trips.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.ATLAS_BROWSER});
 try{
  const page=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1360,height:850}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(10000);
  const state=expr=>page.evaluate(expr),draw=()=>page.waitForFunction('!queued');
  const click=async action=>{await page.locator('#panel [data-act="'+action+'"]').first().click();await draw()};
  const shot=async file=>{
   if(!process.env.ATLAS_SHOTS)return;
   await state('panel.scrollTop=0');await draw();
   await page.screenshot({path:resolve(process.env.ATLAS_SHOTS,file+'.png')})
  };
  await page.goto(pathToFileURL(resolve('Geor-Atlas-10.0.html')).href+'#map=globe');
  await page.waitForFunction('ready&&onGlobe()');
  await click('horizon');await click('midnight');
  assert.equal(await page.locator('.skyObject').count(),13);
  assert.equal(await page.innerText('#sheet'),'Horizon');
  assert.equal(await page.innerText('#localClock'),'00:00 local · Night');
  assert(await state('horizonObjects().every(b=>b.arg>=0)&&horizonObjects()[0].alt< -89.9'));
  assert(await state('pins.length===horizonObjects().filter(o=>o.alt>=0).length'));
  await shot('horizon-night');
  const moon=await state('pins.find(p=>p.action==="article")');
  await page.locator('#ink').click({position:{x:moon.a0,y:moon.b0}});
  assert.equal(await state('page'),'article');await click('back');
  await click('noon');assert.equal(await page.innerText('#localClock'),'13:00 local · Day');
  assert(await state('horizonObjects()[0].alt>89'));
  await page.locator('#panel [data-act=shiftSky]').last().click();await draw();
  assert.match(await page.innerText('#localClock'),/^14:00/);
  await click('inspectPlanet');assert.equal(await state('page'),'system');await click('back');
  assert.equal(await state('page'),'horizon');

  // Check across both poles, both sides of the longitude seam and Year 0.
  assert(await state('(()=>{for(const point of [[0,0],[7999.9,2500],[0.1,2500],[3421,4000],[4000,2000]]){'+
   'observer=point;for(const t of [-7200000,-.25,0,120.25,360.75,597*480+479.25]){'+
   'setSkyDay(t);const list=horizonObjects();if(Math.abs(list[0].alt-sunlight(point).height)>1e-5)return false;'+
   'if(list.some(o=>!Number.isFinite(o.alt)||Math.abs(o.alt)>90||Math.abs(Math.hypot(...o.ray)-1)>1e-8||'+
   '(o.az!==null&&!(o.az>=0&&o.az<360))||(o.light&&o.alt>=0&&Math.abs(Math.hypot(...o.light)-1)>1e-7)))return false;'+
   '}}return true})()'));
  await state('setSkyDay(597*480+.25)');assert(await state('Math.abs(horizonObjects()[0].az-90)<1'));
  await state('setSkyDay(597*480+.75)');assert(await state('Math.abs(horizonObjects()[0].az-270)<1'));
  await click('earthView');await state('jump(keys["pinc-republic"])');
  await click('horizon');assert.deepEqual(await state('observer'),await state('mark(keys["pinc-republic"])'));
  await click('midnight');assert.match(await page.innerText('#localClock'),/^00:00/);
  await click('keepSky');const saved=await state('skySnapshot()');
  assert.equal(saved.tab,'daylight');assert.equal(saved.horizon,true);
  assert(await state('savedSkyTab(validBundle(JSON.parse(JSON.stringify(backupObject()))).views[0].sky)==="horizon"'));
  assert(await state('!validSky({...skySnapshot(),horizon:"yes"})'));
  assert(await state('viewSummary(bookmarks[0]).startsWith("Horizon")'));
  await page.reload();await page.waitForFunction('ready&&onGlobe()');await click('earthView');
  await page.click('#saveView');await click('visit');
  assert.equal(await state('page'),'horizon');assert.deepEqual(await state('skySnapshot()'),saved);
  await click('earthView');await state('areaJump(areaById.get("wd-012"))');await click('horizon');
  assert.deepEqual(await state('observer'),await state('areas[areaById.get("wd-012")].pin'));
  await page.setViewportSize({width:390,height:844});await page.waitForFunction('W===390');
  await click('noon');await shot('horizon-phone');
  assert(await state('panel.scrollWidth<=panel.clientWidth+1&&document.body.scrollWidth<=390'));
  await page.click('[data-level="3"]');await draw();
  assert(await state('mode==="political"&&Math.hypot(...centre().map((v,i)=>v-observer[i]))<1'));
  await page.goto(pathToFileURL(resolve('Geor-Atlas-10.0.html')).href+'#map=horizon&place=pinc-republic');
  await page.reload();await page.waitForFunction('ready&&page==="horizon"&&!queued');
  assert.deepEqual(await state('observer'),await state('mark(keys["pinc-republic"])'));
  assert.equal(await page.locator('nav [aria-pressed=true]').count(),0);
  assert.deepEqual(errors,[]);
  console.log('Horizon chart passed observer geometry, local time, body links, saved views, map pins, phone layout and map return.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
