// Run from the atlas directory with the offline editor beside it. Timings are diagnostic.
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

(async () => {
 const browser = await chromium.launch({executablePath: process.env.ATLAS_BROWSER});
 try {
  const context = await browser.newContext({viewport:{width:1430,height:885},offline:true,reducedMotion:'reduce'});
  const errors = [];
  context.on('page', p => p.on('pageerror', e => errors.push(e.message)));
  const atlas = await context.newPage();
  await atlas.goto(pathToFileURL(path.resolve('Geor-Atlas-14.0.html')).href);
  await atlas.waitForFunction('typeof ready!=="undefined"&&ready');
  const start = Date.now();
  const [editor] = await Promise.all([context.waitForEvent('page'),atlas.locator('#moldWorld').click()]);
  await editor.waitForFunction(() => globalThis.options?.map?.geor?.origin?.length > 0, null, {timeout:120000});
  const generationMs = Date.now()-start;
  await editor.waitForTimeout(600);
  const client = await context.newCDPSession(editor);
  await client.send('Performance.enable');
  const time = async () => (await client.send('Performance.getMetrics')).metrics.find(m=>m.name==='TaskDuration').value;
  await editor.mouse.move(714,442);
  let t = await time();
  for(let i=0;i<6;i++) await editor.mouse.wheel(0,-220);
  await editor.waitForTimeout(650);
  const zoomMs = Math.round(1000*((await time())-t));
  t = await time();
  await editor.mouse.down();
  await editor.mouse.move(1020,544,{steps:40});
  await editor.mouse.up();
  await editor.waitForTimeout(450);
  const panMs = Math.round(1000*((await time())-t));
  console.log({generationMs,zoomMs,panMs,webGL:await editor.evaluate(()=>georMapGL.active)});
  assert.equal(await editor.locator('#map.moldMoving').count(),0);
  const state = await editor.evaluate(async () => {
   const {Save,Load} = FMG.Services;
   const s = pack.states.find(s=>s.name==='Pinc Republic');
   const snapshot = () => [pack.cells.i.length,pack.states[s.i].name,pack.cells.p[s.center],
    options.map.graph.detail.pixels.length,options.map.geor.origin.length,pack.cells.state[s.center]];
   const before = snapshot();
   const data = await Save.prepareMapData();
   pack.states[s.i].name = 'This temporary name must disappear on reload';
   await Load.uploadMap(new Blob([data]));
   return {before,after:snapshot()};
  });
  assert.deepEqual(state.after,state.before);
  assert.deepEqual(errors,[]);
  console.log('Reopened the world with matching cell count, name, detail plan and Pinc centre',state.after);
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
