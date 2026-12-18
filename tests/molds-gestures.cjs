// Run from the atlas directory with the offline editor beside it. Timings are diagnostic.
const assert = require('node:assert/strict');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');

(async () => {
 const browser = await chromium.launch({executablePath: process.env.ATLAS_BROWSER,args:["--enable-precise-memory-info"]});
 try {
  const context = await browser.newContext({viewport:{width:1430,height:885},offline:true,reducedMotion:'reduce'});
  const errors = [];
  context.on('page', p => p.on('pageerror', e => errors.push(e.message)));
  const atlas = await context.newPage();
  await atlas.goto(pathToFileURL(path.resolve('Geor-Atlas-14.0.html')).href);
  await atlas.waitForFunction('typeof ready!=="undefined"&&ready');
  const grimmel=process.argv.includes('--grimmel');
  if(grimmel)await atlas.evaluate('jump(keys["grimmel-republic"])');
  const start = Date.now();
  const [editor] = await Promise.all([context.waitForEvent('page'),atlas.locator(grimmel?'#moldGen':'#moldWorld').click()]);
  await editor.waitForFunction(() => globalThis.options?.map?.geor?.origin?.length > 0, null, {timeout:120000});
  const generationMs = Date.now()-start;
  await editor.waitForTimeout(600);
  const client = await context.newCDPSession(editor);
  await client.send('Performance.enable');
  const time = async () => (await client.send('Performance.getMetrics')).metrics.find(m=>m.name==='TaskDuration').value;
  await editor.mouse.move(714,442);
  let t = await time();
  for(let i=0;i<6;i++){await editor.mouse.wheel(0,-220);if(i<5)await editor.waitForTimeout(40)}
  const zoomMs = Math.round(1000*((await time())-t));
  await editor.waitForTimeout(650);
  t = await time();
  await editor.mouse.down();
  await editor.mouse.move(1020,544,{steps:40});
  await editor.mouse.up();
  const panMs = Math.round(1000*((await time())-t));
  await editor.waitForTimeout(450);
  console.log({generationMs,zoomMs,panMs,webGL:await editor.evaluate(()=>georMapGL.active)});
  assert.equal(await editor.locator('#map.moldMoving').count(),0);
  const geometry=await editor.evaluate(()=>{
   const {cells,vertices}=pack,{width,height}=options.map.graph;
   let longCells=0,uncovered=0,samples=0;
   for(const i of cells.i){
    if(cells.h[i]<20)continue;
    const [x,y]=cells.p[i];
    if(cells.v[i].some(k=>Math.hypot(vertices.p[k][0]-x,vertices.p[k][1]-y)>6))longCells++;
   }
   // The closest site must contain the sample, including near the outer sea.
   for(let y=.25;y<height;y+=3.91)for(let x=.25;x<width;x+=3.91){
    const ring=cells.v[FMG.Pack.findCell(x,y)];
    samples++;
    let sign=0;
    for(let j=0;j<ring.length;j++){
     const a=vertices.p[ring[j]],b=vertices.p[ring[(j+1)%ring.length]];
     const d=(x-a[0])*(b[1]-a[1])-(y-a[1])*(b[0]-a[0]);
     if(Math.abs(d)<1e-8)continue;
     if(sign&&Math.sign(d)!==sign){uncovered++;break}
     sign=Math.sign(d);
    }
    if(!sign)uncovered++;
   }
   const center=pack.states.find(s=>s.name==='Grimmel Republic').center;
   FMG.zoomTo(...cells.p[center],6000,0);
   return {longCells,uncovered,samples,cells:cells.i.length,states:pack.states.filter(s=>s.i&&!s.removed).length,
    rivers:pack.rivers.length,heap:performance.memory.usedJSHeapSize,zoom:document.querySelector('#map').__zoom.k};
  });
  console.log(geometry);
  assert.equal(geometry.zoom,5000);
  assert.equal(geometry.states,grimmel?59:417);
  if(!grimmel){assert.equal(geometry.longCells,0);assert.equal(geometry.uncovered,0)}
  await editor.evaluate(()=>FMG.resetZoom(0));
  const state = await editor.evaluate(async name => {
   const {Save,Load} = FMG.Services;
   const s = pack.states.find(s=>s.name===name);
   const snapshot=()=>{
    const {cells}=pack,{detail,refineFixed}=options.map.graph;
    let hash=0;
    for(const i of cells.i){
     const [x,y]=cells.p[i];
     hash=Math.imul(hash^Math.round(x*1e6),16777619);
     hash=Math.imul(hash^Math.round(y*1e6),16777619);
     hash=Math.imul(hash^cells.state[i],16777619);
    }
    return [cells.i.length,pack.states[s.i].name,cells.p[s.center],detail.version,detail.landRuns.length,
      detail.pixels.length,refineFixed,options.map.geor.origin.length,cells.state[s.center],hash];
   };
   const before = snapshot();
   const data = await Save.prepareMapData();
   pack.states[s.i].name = 'This temporary name must disappear on reload';
   await Load.uploadMap(new Blob([data]));
   return {before,after:snapshot()};
  },grimmel?'Grimmel Republic':'Pinc Republic');
  assert.deepEqual(state.after,state.before);
  assert.deepEqual(errors,[]);
  console.log('Reopened mold with matching detail, centre, site and ownership hash',state.after);
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1});
