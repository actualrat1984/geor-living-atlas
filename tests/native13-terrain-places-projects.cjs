// Ge’or 12.8–13.0 browser test: native terrain, settlements/routes, multi-project shelf, before/after compare & HTML export.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.ATLAS_BROWSER});
 try{
  const page=await browser.newPage({viewport:{width:1430,height:885},reducedMotion:'reduce',offline:true,acceptDownloads:true});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)});
  page.setDefaultTimeout(5000);
  const at=s=>page.locator(s),click=a=>at('#panel [data-act="'+a+'"]').first().click(),state=s=>page.evaluate(s);
  await page.goto(pathToFileURL(resolve('Geor-Atlas-12.4.html')).href);await page.waitForFunction(()=>ready);
  const act=(k,arg)=>at('[data-act="n12'+k+'"]'+(arg?'[data-arg="'+arg+'"]':'')).first().click();
  const box=await at('#ink').boundingBox(),cx=box.width/2,cy=box.height/2;
  const move=(u,v,o)=>page.mouse.move(box.x+cx+u,box.y+cy+v,o);
  const tap=(u=0,v=0,button='left')=>page.mouse.click(box.x+cx+u,box.y+cy+v,{button});
  const drag=async(a,b,x,y)=>{await move(a,b);await page.mouse.down();await move(x,y,{steps:10});await page.mouse.up()};
  const waitCount=async n=>page.waitForFunction(k=>Studio.backup().cursor===k,n);

  await state('glide(...mark(keys.orion),fit*120,0)');
  await page.waitForFunction(()=>z/fit>115);
  await at('#studioButton').click();

  // 12.8 Native Terrain Mode: paint woodland, draw mountain range, draw tapered river.
  await act('Tab','terrain');
  await act('TerrainTool','forest');
  await drag(-90,-20,-30,10);await waitCount(1);
  await act('TerrainTool','mountain');
  await tap(-120,-80);await tap(-40,-60);await tap(40,-75);await act('Finish');await waitCount(2);
  await act('TerrainTool','river');
  await tap(-100,40);await tap(-10,55);await tap(90,70);await act('Finish');await waitCount(3);
  const riverOp=await state('Studio.backup().ops[2].put[0]');
  assert.equal(riverOp.style,'River');assert.equal(riverOp.taper,true);

  // 12.9 Native Places & Infrastructure Mode: place two settlements and connect with a Highway.
  await act('Tab','places');
  await act('PlaceTool','settlement');await act('SettleKind','Fortress');
  await tap(-60,0);await at('#newName12').fill('Ironwatch Keep');await at('#s12Pop').fill('3,200');await act('PlaceSave');await waitCount(4);
  await act('SettleKind','Port');
  await tap(70,20);await at('#newName12').fill('Saltmere Harbor');await act('PlaceSave');await waitCount(5);
  const places=await state('Studio.settlements()');
  assert.equal(places.length,2);
  await act('PlaceTool','path');await act('PathKind','Highway');
  await tap(-60,0);await tap(0,10);await tap(70,20);await act('Finish');await waitCount(6);
  const hw=await state('Studio.backup().ops[5].put[0]');
  assert.equal(hw.style,'Highway');

  // Verify settlement search via / and inspection outside Edit mode.
  await act('Exit');
  await page.keyboard.press('/');await at('#q').fill('Ironwatch');
  assert.equal(await at('#choices [data-act="n12PlaceCard"]').count(),1);
  await at('#choices [data-act="n12PlaceCard"]').click();
  assert.equal(await state('page'),'settlement12');
  assert((await at('#panel').innerText()).includes('3,200'));

  // 13.0 Projects, Alternate Timelines, Before/After Comparison & Standalone HTML Export.
  await at('#studioButton').click();
  await act('Shelf');
  await at('#p12P13Name').waitFor({state:'visible'});
  assert.equal(await state('page'),'projects13');
  await at('#p12P13Name').fill('Geor Main Canon');
  await click('p13SaveShelf');
  await page.waitForFunction(()=>document.querySelector('.status12')?.textContent.includes('Saved'));
  await at('#p12P13Mark').fill('Before Alternate Split');
  await click('p13AddMark');
  assert.equal(await state('Studio.backup().marks.length'),1);

  // Activate before/after comparison curtain against step 0.
  await click('p13Compare');
  assert.equal(await state('Studio.compare()'),0);
  await act('CompareOff');
  assert.equal(await state('Studio.compare()'),null);

  // Branch an alternate timeline and verify standalone HTML export contains embedded studioSeed!
  await act('Shelf');
  await at('#p12P13Name').waitFor({state:'visible'});
  await click('p13Branch');
  await page.waitForFunction(()=>document.querySelector('.status12')?.textContent.includes('Branched'));
  assert.match(await state('Studio.backup().name'),/Branch/);
  const exportedHtml=await state('Studio.exportHtml13()');
  assert(exportedHtml.includes('<!doctype html>'));
  assert(exportedHtml.includes('Ironwatch Keep'));
  assert(exportedHtml.includes('Geor Main Canon'));

  assert.deepEqual(errors,[]);
  console.log('12.8 terrain, 12.9 settlements/routes, and 13.0 projects/compare/HTML export passed.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
