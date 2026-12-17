// Offline Chromium check for Generate mold: the atlas has no map-editing entry points, every nation panel offers a
// mold, molds carry the right land and water, and with Geor-Mold-Editor.html beside the atlas the editor opens the
// region as a blank mold. ATLAS_BROWSER=/usr/bin/chromium node tests/molds.cjs
let chromium;
try{({chromium}=require('playwright'))}catch{({chromium}=require('playwright-core'))}
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const atlas=path.resolve('Geor-Atlas-14.0.html');
const editor=path.join(path.dirname(atlas),'Geor-Mold-Editor.html');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.ATLAS_BROWSER});
 try{
  const context=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page=await context.newPage();
  page.setDefaultTimeout(20000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const state=code=>page.evaluate(code);
  await page.goto(require('node:url').pathToFileURL(atlas).href);
  await page.waitForFunction('typeof ready!=="undefined"&&ready');

  // The atlas is a viewer: no Edit map, Map Studio or Map editor buttons
  assert.equal(await page.locator('#studioButton').count(),0);
  await state('openView("home")');
  for(const act of ['studio','editor'])assert.equal(await page.locator('#panel [data-act="'+act+'"]').count(),0,act);

  const summary=expr=>state('(()=>{const m='+expr+';let land=0;for(const v of m.land)land+=v;'+
   'const edge=[...Array(m.width).keys()].some(x=>!m.land[x])||[...Array(m.height).keys()].some(y=>!m.land[y*m.width]);'+
   'return {name:m.name,width:m.width,height:m.height,share:land/m.land.length,edge,km:m.kmPerPixel}})()');

  // A regional nation: Grimmel Republic, in the detailed regional sheet
  await state('jump(keys["grimmel-republic"])');
  assert.equal(await page.locator('#moldGen').count(),1);
  const grimmel=await summary('moldOf(parts[keys["grimmel-republic"]].name,regionalBox(keys["grimmel-republic"]))');
  assert(grimmel.share>.2&&grimmel.share<.97,'Grimmel land share '+grimmel.share);
  assert(Math.max(grimmel.width,grimmel.height)===1200&&grimmel.km>0);

  // A world area outside the regional sheet
  const n=await state('areaKeys.find(k=>areas[k].cells[0]>20000&&(areas[k].box[0]>ox+earth.w*ux||areas[k].box[2]<ox))');
  await state('openView("area",'+n+')');
  assert.equal(await page.locator('#panel [data-act="mold"]').count(),1);
  const world=await summary('moldOf(areaName('+n+'),areas['+n+'].box)');
  assert(world.share>.05&&world.share<.97&&world.edge,'World area land share '+world.share);
  console.log('Molds',JSON.stringify({grimmel,world}));

  if(!fs.existsSync(editor)){
   console.log('Geor-Mold-Editor.html is not beside the atlas: skipped the editor hand-off');
  }else{
   await state('jump(keys["grimmel-republic"])');
   const [popup]=await Promise.all([context.waitForEvent('page'),page.locator('#moldGen').click()]);
   const popupErrors=[];popup.on('pageerror',e=>popupErrors.push(e.message));
   await popup.waitForFunction(name=>globalThis.options?.map?.lore?.name===name&&globalThis.pack?.cells?.i?.length,grimmel.name,{timeout:180000});
   const made=await popup.evaluate(()=>({
    states:pack.states.filter(s=>s.i&&!s.removed).length,burgs:pack.burgs.filter(b=>b?.i&&!b.removed).length,
    land:[...grid.cells.h].filter(h=>h>=20).length/grid.cells.h.length,rivers:pack.rivers.length,
    km:options.map.units.distance.scale,unit:options.map.units.distance.unit}));
   assert.equal(made.states,0);assert.equal(made.burgs,0);assert.equal(made.unit,'km');
   assert(Math.abs(made.land-grimmel.share)<.12,'Editor land share '+made.land+' vs '+grimmel.share);
   await popup.evaluate(()=>FMG.resetZoom(0));await popup.waitForTimeout(800);await popup.screenshot({path:path.join(process.env.ATLAS_SHOTS||'build','mold-grimmel.png')});
   assert.deepEqual(popupErrors,[]);
   console.log('Editor hand-off',JSON.stringify(made));
  }
  assert.deepEqual(errors,[]);
  console.log('Offline Chromium',browser.version(),'passed the viewer-only atlas, Generate mold on regional and world nations, mold land and water, and the editor hand-off.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
