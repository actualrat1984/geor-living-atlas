// Optional real-browser coverage for v7. Offline, disposable contexts.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.ATLAS_BROWSER});
 try{
 const page=await browser.newPage({viewport:{width:1430,height:885},reducedMotion:'no-preference',offline:true,acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)});
 page.setDefaultTimeout(5000);
 const at=s=>page.locator(s),click=a=>at('#panel [data-act="'+a+'"]').first().click(),state=s=>page.evaluate(s);
 const home=()=>at('#dock button').first().click();
 await page.goto(pathToFileURL(resolve('Geor-Atlas-14.0.html')).href);
 await page.waitForFunction('typeof ready!=="undefined"&&ready');
 await home(); await click('pilot');
 const study=async id=>at('#panel [data-act=study][data-arg="'+id+'"]').first().click();
 await study('i0');await page.waitForFunction('isCutaway(activeSite())');await page.waitForTimeout(600);
 assert(await state('measurePath([centre(),homeAt(0)])<1e-7'));
 await click('walkAway');await page.waitForTimeout(600);
 await click('followWalk');await click('playWalk');
 await page.waitForFunction('travelled>0.15');
 await click('playWalk');assert(await state('measurePath([centre(),walkPosition()])<1e-6'));
 await click('walkEnd');await page.waitForTimeout(730);
 await click('site');await click('insideSite');await page.waitForTimeout(750);
 assert(await state('activeSite().id==="h1"&&isCutaway(activeSite())&&measurePath([centre(),homeAt(1)])<1e-7'));
 assert.deepEqual(errors,[]);console.log('Chromium motion enabled. Zoom to Eisenheart, follow walker, arrive at Mortvagn and enter interior passed.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
