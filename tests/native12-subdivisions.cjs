// Ge’or 12.6 administrative subdivisions (provinces, duchies, counties) and promotion test.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.ATLAS_BROWSER});
 try{
  const page=await browser.newPage({viewport:{width:1430,height:885},reducedMotion:'reduce',offline:true});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)});
  page.setDefaultTimeout(5000);
  const at=s=>page.locator(s),click=a=>at('#panel [data-act="'+a+'"]').first().click(),state=s=>page.evaluate(s);
  await page.goto(pathToFileURL(resolve('Geor-Atlas-12.4.html')).href);await page.waitForFunction(()=>ready);
  const act=(k,arg)=>at('[data-act="n12'+k+'"]'+(arg?'[data-arg="'+arg+'"]':'')).first().click();
  const box=await at('#ink').boundingBox(),cx=box.width/2,cy=box.height/2;
  const tap=(u=0,v=0,button='left')=>page.mouse.click(box.x+cx+u,box.y+cy+v,{button});
  const count=async n=>assert.equal(await state('Studio.backup().cursor'),n);
  const pick=(u=0,v=0)=>state('Studio.pick(coordinates(W/2+('+u+'),H/2+('+v+')))');

  await state('glide(...mark(keys.orion),fit*150,0)');
  await page.waitForFunction(()=>z/fit>145);

  // Subdivide Orion into a Duchy without changing international borders.
  await tap(0,0,'right');await act('SubNew');await act('SubTier','Duchy');
  await at('#newName12').fill('Westmarch');await act('Start','outline');
  for(const [u,v] of [[-120,-65],[110,-65],[110,75],[-120,75]])await tap(u,v);
  await act('Finish');await act('Apply');await count(1);
  assert.equal(await pick(),'r-orion');
  const subs1=await state('Studio.subdivisionsOf("r-orion")');
  assert.equal(subs1.length,1);
  assert.equal(subs1[0].name,'Westmarch');
  assert.equal(subs1[0].tier,'Duchy');
  assert(await state('Studio.subMesh("'+subs1[0].id+'").length>0'));

  // Create a nested County inside Westmarch.
  await tap(0,0,'right');await act('SubNew',subs1[0].id);
  await at('#newName12').fill('Highfen');await act('Start','outline');
  for(const [u,v] of [[-50,-30],[50,-30],[50,35],[-50,35]])await tap(u,v);
  await act('Finish');await act('Apply');await count(2);
  const subs2=await state('Studio.subdivisionsOf("r-orion")');
  assert.equal(subs2.length,2);
  const county=subs2.find(s=>s.name==='Highfen');
  assert.equal(county.tier,'County');
  assert.equal(county.parentSub,subs1[0].id);

  // Search finds the subdivision via /.
  await act('Exit');
  await page.keyboard.press('/');await at('#q').fill('Westmarch');
  assert(await at('#choices [data-act="n12SubInspect"]').count()>=1);
  await at('#choices [data-act="n12SubInspect"]').first().click();
  assert.equal(await state('page'),'subRecord12');
  await at('#p12SubRuler').fill('Duchess Elara');
  await click('n12SubSave');await count(3);

  // Promote Westmarch to an independent nation — Highfen should follow as its County.
  await click('n12Promote');await count(4);
  const promotedId=await pick();
  assert(promotedId.startsWith('s-'));
  const promoted=await state('Studio.nation("'+promotedId+'")');
  assert.equal(promoted.name,'Westmarch');
  assert.equal(promoted.ruler,'Duchess Elara');
  assert.deepEqual(promoted.predecessors,['r-orion']);
  const newSubs=await state('Studio.subdivisionsOf("'+promotedId+'")');
  assert.equal(newSubs.length,1);
  assert.equal(newSubs[0].name,'Highfen');
  assert.equal(newSubs[0].owner,promotedId);
  assert.equal(newSubs[0].parentSub,undefined);

  // Undo restores Orion's original borders and both subdivisions.
  await at('#studioButton').click();await act('Undo');await count(3);
  assert.equal(await pick(),'r-orion');
  assert.equal((await state('Studio.subdivisionsOf("r-orion")')).length,2);

  // Reload persistence check.
  await page.reload();await page.waitForFunction(()=>ready);
  await count(3);
  assert.equal((await state('Studio.subdivisionsOf("r-orion")')).length,2);
  assert.deepEqual(errors,[]);
  console.log('12.6 subdivisions, nesting, search, editing, promotion and reload passed.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
