// Ge’or 12.6–12.7 browser test: administrative subdivisions, promotion, dated independence & dissolution.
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
  await at('#studioButton').click();

  // Set editing year to 410 AGD, then subdivide Orion into a Duchy.
  await at('#year12').fill('410');await at('#year12').press('Enter');
  assert.equal(await state('year'),410);
  await tap(0,0,'right');await act('Subdivide');
  await act('DivTier','Duchy');
  await at('#newName12').fill('Duchy of Velmere');
  await act('Start','outline');
  for(const [u,v] of [[-120,-60],[90,-60],[90,70],[-120,70]])await tap(u,v);
  await act('Finish');await act('Apply');await count(1);
  const divs=await state('Studio.divisions("r-orion")');
  assert.equal(divs.length,1);
  assert.equal(divs[0].name,'Duchy of Velmere');
  assert.equal(divs[0].tier,'Duchy');
  assert.equal(await pick(),'r-orion');

  // Edit subdivision record via context menu.
  await tap(0,0,'right');await act('DivEdit',divs[0].id);
  assert.equal(await state('page'),'division12');
  await at('#p12DivRuler').fill('Duchess Lyra');
  await click('d12Save');await count(2);
  assert.equal((await state('Studio.divisions("r-orion")'))[0].ruler,'Duchess Lyra');

  // 12.7: Move editing year to 420 AGD and promote Duchy of Velmere into an independent nation.
  await at('#year12').fill('420');await at('#year12').press('Enter');
  assert.equal(await state('year'),420);
  await tap(0,0,'right');await act('DivPromote',divs[0].id);await count(3);
  const velId=await pick();
  assert(velId.startsWith('s-'));
  assert.equal(await state('Studio.nation("'+velId+'").name'),'Duchy of Velmere');
  assert.equal(await state('Studio.nation("'+velId+'").founded'),420);

  // Check time-travel: in 419 AGD Orion owns the land with Duchy of Velmere intact; in 420 AGD Velmere is independent.
  await act('YearStep','-1');
  assert.equal(await state('year'),419);
  assert.equal(await pick(),'r-orion');
  assert.equal((await state('Studio.divisions("r-orion")')).length,1);
  await act('YearStep','1');
  assert.equal(await state('year'),420);
  assert.equal(await pick(),velId);
  assert.equal((await state('Studio.divisions("r-orion")')).length,0);

  // Move to 480 AGD and dissolve Velmere back into Orion.
  await at('#year12').fill('480');await at('#year12').press('Enter');
  await tap(0,0,'right');await act('HistMenu');await act('HistDissolveTo');await tap(220,0);await count(4);
  assert.equal(await pick(),'r-orion');
  await act('YearStep','-1');
  assert.equal(await state('year'),479);
  assert.equal(await pick(),velId);

  // Inspect History timeline panel and verify both historical events are logged.
  await act('History');
  assert.equal(await state('page'),'history12');
  const events=await state('Studio.history()');
  assert.equal(events.length,2);
  assert.equal(events[0].kind,'Independence');
  assert.equal(events[1].kind,'Dissolution');

  // Reload persistence check.
  await page.reload();await page.waitForFunction(()=>ready);
  await count(4);
  assert.deepEqual(errors,[]);
  console.log('12.6 subdivisions, promotion, and 12.7 dated historical editing passed.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
