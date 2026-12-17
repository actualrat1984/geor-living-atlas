// Ge’or 12.5 political record editor, sovereignty links and hierarchy overlay test.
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

  // Create a nation inside Orion, then open the native 12.5 Political record editor.
  await state('glide(...mark(keys.orion),fit*150,0)');
  await page.waitForFunction(()=>z/fit>145);
  await tap(0,0,'right');await act('New');await at('#newName12').fill('Aster Vale');await act('Start','outline');
  for(const [u,v] of [[-110,-50],[110,-50],[110,60],[-110,60]])await tap(u,v);
  await act('Finish');await act('Apply');await count(1);
  const id=await pick();assert(id.startsWith('s-'));

  await act('Record');
  assert.equal(await state('page'),'political12');
  await at('#p12Rank').selectOption('Duchy');
  await at('#p12Aliases').fill('Valeland, The Aster March');
  await at('#p12Demonym').fill('Asterian');
  await at('#p12Capital').fill('Asterhold');
  await at('#p12Sovereignty').selectOption('Vassal');
  await at('#p12Parent').selectOption('r-orion');
  await at('#p12Government').fill('Ducal council');
  await at('#p12Ruler').fill('Duke Marek');
  await at('#p12Dynasty').fill('House Vael');
  await at('#p12Imperial').check();
  await at('#p12ImperialRank').fill('Imperial March');
  await page.locator('#panel details').nth(2).locator('summary').click();
  await at('#p12Population').fill('42,000');
  await at('#p12Cultures').fill('Erisian');
  await at('#p12Languages').fill('Common');
  await at('#p12Currency').fill('Aster Crown');
  await page.locator('#panel details').nth(3).locator('summary').click();
  await at('#p12Founded').fill('412');
  await at('#p12PredPick').selectOption('r-orion');
  await click('p12AddPred');
  await click('p12Save');
  await count(2);
  assert.equal(await state('page'),'native12');

  // Verify saved fields and blank-field discipline (no invented lore).
  const rec=await state('Studio.nation("'+id+'")');
  assert.equal(rec.rank,'Duchy');
  assert.equal(rec.aliases,'Valeland, The Aster March');
  assert.equal(rec.sovereignty,'Vassal');
  assert.equal(rec.parent,'r-orion');
  assert.equal(rec.ruler,'Duke Marek');
  assert.equal(rec.founded,412);
  assert.deepEqual(rec.predecessors,['r-orion']);
  assert.equal(rec.dissolved,undefined);
  assert.equal(rec.religions,undefined);
  assert.equal(rec.resources,undefined);

  // Toggle sovereignty hierarchy overlay on the map.
  assert.equal(await state('Studio.hierarchy()'),false);
  await act('Hierarchy');assert.equal(await state('Studio.hierarchy()'),true);

  // Cycle check: setting Orion's liege to its own vassal Aster Vale must fail cleanly.
  await tap(220,0,'right');await act('Mode','liege');await tap(0,0);
  assert.match(await at('#hint12').innerText(),/subject|overlord/i);
  await count(2);

  // Make Aster Vale independent via context menu, then set Orion as Tributary on map.
  await tap(0,0,'right');await act('Free');await count(3);
  assert.equal(await state('Studio.nation("'+id+'").parent'),'');
  assert.equal(await state('Studio.nation("'+id+'").sovereignty'),'Independent');
  await tap(0,0,'right');await act('Mode','liege');await act('LiegeKind','Tributary');await tap(220,0);await count(4);
  assert.equal(await state('Studio.nation("'+id+'").parent'),'r-orion');
  assert.equal(await state('Studio.nation("'+id+'").sovereignty'),'Tributary');

  // Inspect record in standard atlas panel and test alias/ruler search.
  await act('Exit');await tap(0,0);
  const body=await at('#panel').innerText();
  assert(body.includes('Duchy')&&body.includes('Tributary')&&body.includes('Duke Marek')&&body.includes('412 AGD'));
  assert(!body.includes('Religions')&&!body.includes('Resources'));

  await page.keyboard.press('/');await at('#q').fill('Valeland');
  assert(await at('#choices [data-act="sRecord"]').count()>=1);
  await page.keyboard.press('Escape');

  await at('#dock [data-act="home"]').click();await click('library');await at('#libSearch').fill('Marek');
  assert.equal(await at('#libList [data-act="sRecord"]').count(),1);

  // Reload and verify full political record survives persistence.
  await page.reload();await page.waitForFunction(()=>ready);
  await count(4);
  const after=await state('Studio.nation("'+id+'")');
  assert.equal(after.ruler,'Duke Marek');
  assert.equal(after.parent,'r-orion');
  assert.equal(after.sovereignty,'Tributary');

  // Validation rejects founded > dissolved and self-predecessor.
  const rejected=await state(()=>{
   const bad=structuredClone(Studio.backup()),n=bad.ops[1].put[0];
   n.founded=500;n.dissolved=400;
   let dateErr=false,selfErr=false;
   try{Studio.check(bad)}catch{dateErr=true}
   n.founded=412;delete n.dissolved;n.predecessors=[n.id];
   try{Studio.check(bad)}catch{selfErr=true}
   return {dateErr,selfErr}
  });
  assert.deepEqual(rejected,{dateErr:true,selfErr:true});
  assert.deepEqual(errors,[]);
  console.log('12.5 political editor, sovereignty links, hierarchy overlay, search and validation passed.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
