// Whole-world 300,000-cell performance & round-trip benchmark for Ge'or 14.0.
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const fs = require('node:fs');
const gpuArgs = process.env.ATLAS_GPU === '1'
 ? [process.platform === 'win32' ? '--use-angle=d3d11' : '--use-angle=gl-egl', '--enable-gpu', '--ignore-gpu-blocklist', '--enable-gpu-rasterization']
 : [];
(async () => {
 const browser = await chromium.launch({ executablePath: process.env.ATLAS_BROWSER, args: gpuArgs });
 const context = await browser.newContext({ viewport: { width: 1430, height: 885 }, reducedMotion: 'reduce', offline: true });
 const page = await context.newPage();
 const errors = [];
 page.on('pageerror', e => errors.push(e.message));

 await page.goto(pathToFileURL(path.resolve('Geor-Atlas-14.0.html')).href);
 await page.waitForFunction('typeof ready!=="undefined"&&ready');

 // 1. Benchmark worldMold() build time on atlas (8000x4000)
 const tBuild0 = await page.evaluate(() => {
  const t0 = performance.now();
  const m = worldMold();
  return { ms: Math.round(performance.now() - t0), w: m.width, h: m.height, nations: m.nations.length };
 });
 console.log('Atlas worldMold() clean:', JSON.stringify(tBuild0));
 assert(tBuild0.ms < 1500, `worldMold() took too long: ${tBuild0.ms}ms`);

 // 2. Benchmark whole-world 300k-cell + native ownership generation in Geor-Mold-Editor.html
 const tStart = Date.now();
 const [popup] = await Promise.all([context.waitForEvent('page'), page.locator('#moldWorld').click()]);
 const popupErrors = [];
 popup.on('pageerror', e => { console.error('POPUP PAGEERROR:', e.message); popupErrors.push(e.message); });

 await popup.waitForFunction(() => globalThis.options?.map?.lore?.name === 'Ge’or' && globalThis.grid?.cells?.i?.length > 200000 && globalThis.pack?.cells?.i?.length > 180000, null, { timeout: 120000 });
 const genMs = Date.now() - tStart;
 const worldStats = await popup.evaluate(() => ({
  gridCells: grid.cells.i.length,
  cells: pack.cells.i.length,
  states: pack.states.filter(s => s.i && !s.removed).length,
  rivers: pack.rivers.length,
  icebergs: pack.ice.filter(i=>i.type==='iceberg').length,
  misplaced: pack.states.filter(s=>s.i&&!s.removed&&pack.cells.state[FMG.Pack.findCell(...s.pole)]!==s.i).map(s=>s.name),
  smallest: Math.min(...pack.states.filter(s=>s.i&&!s.removed).map(s=>s.cells)),
  stateHalos: options.app.performance.stateHalos,
  landSubdivision: options.map.graph.landSubdivision,
  zoomMax: options.app.zoomExtent.max,
  glActive: globalThis.georMapGL?.active ?? false,
  glZones: globalThis.georMapGL?.stats?.zones ?? 0
 }));
 console.log('Whole-world mold generated in', genMs, 'ms:', JSON.stringify(worldStats));
 assert.equal(worldStats.stateHalos, false, 'stateHalos should be disabled on large molds');
 assert.equal(worldStats.landSubdivision, 2, 'whole-world default landSubdivision should be 2x2');
 assert(worldStats.cells > 180000, `expected denser land pack cells > 180000, got ${worldStats.cells}`);
 assert.equal(worldStats.states,tBuild0.nations,'no atlas entries dropped');
 assert.equal(worldStats.icebergs,0);
 assert.deepEqual(worldStats.misplaced,[]);
 assert(worldStats.smallest>=9,'each country has room for edits');
 assert(worldStats.zoomMax >= 5000, `expected zoomMax >= 5000, got ${worldStats.zoomMax}`);
 if (worldStats.glActive) assert.equal(worldStats.glZones, 8192, 'expected 8192 WebGL2 camera zones');

 const erisdarDensity = await popup.evaluate(() => {
  const get = name => pack.states.find(s => s.i && !s.removed && s.name === name)?.cells ?? 0;
  return { Auris: get('Auris'), PincRepublic: get('Pinc Republic'), Azura: get('Azura') };
 });
 console.log('Central Erisdar pre-refined cells:', JSON.stringify(erisdarDensity));
 assert(erisdarDensity.Auris > 400, `expected Auris > 400 cells, got ${erisdarDensity.Auris}`);
 assert(erisdarDensity.PincRepublic > 500, `expected Pinc Republic > 500 cells, got ${erisdarDensity.PincRepublic}`);
 assert(erisdarDensity.Azura > 30, `expected Azura > 30 cells, got ${erisdarDensity.Azura}`);

 const mergedCounts = await popup.evaluate(() => {
  const names = [
   'Crab Union',
   'United Kingdom of the Seamen, Humans, Catmen and Demons',
   'Aocubri',
   'South Sun Empire',
   'Vennerian Trade Republic',
   'Silver Republic',
   'Yaoma Tribe',
   'Glub Kingdom'
  ];
  const live = pack.states.filter(s => s.i && !s.removed);
  return Object.fromEntries(names.map(name => [name, live.filter(s => s.name === name).length]));
 });
 console.log('Merged multi-piece nation counts:', JSON.stringify(mergedCounts));
 for (const [name, count] of Object.entries(mergedCounts)) {
  assert.equal(count, 1, `expected ${name} to merge into 1 state, got ${count}`);
 }

 // 2b. Claude's exact real-input CDP TaskDuration gesture benchmark (6 wheel steps 40ms apart + 40-step drag)
 await popup.waitForTimeout(600);
 const gestureClient = await context.newCDPSession(popup);
 await gestureClient.send('Performance.enable');
 const gestureTaskDur = async () => (await gestureClient.send('Performance.getMetrics')).metrics.find(m => m.name === 'TaskDuration').value;
 await popup.mouse.move(714, 442);
 let gt = await gestureTaskDur();
 for (let i = 0; i < 6; i++) {
  await popup.mouse.wheel(0, -220);
  if (i < 5) await popup.waitForTimeout(40);
 }
 const zoomMs = Math.round(1000 * ((await gestureTaskDur()) - gt));
 await popup.waitForTimeout(650);
 gt = await gestureTaskDur();
 await popup.mouse.down();
 await popup.mouse.move(1020, 544, { steps: 40 });
 await popup.mouse.up();
 const panMs = Math.round(1000 * ((await gestureTaskDur()) - gt));
 await popup.waitForTimeout(450);
 assert.equal(await popup.locator('#map.moldMoving').count(), 0, 'moldMoving should clear after gesture');
 console.log('Real-input gesture benchmark:', JSON.stringify({ genMs, cells: worldStats.cells, states: worldStats.states, zoomMs, panMs, glActive: worldStats.glActive, glZones: worldStats.glZones }));
 await popup.evaluate(() => FMG.resetZoom(0));
 await popup.waitForTimeout(250);
 for(const scale of [12,60]){
  const title=await popup.evaluate(scale=>{
   const s=pack.states.find(s=>s.name==='Pinc Republic');
   FMG.zoomTo(...s.pole,scale,0);
   const text=document.getElementById('stateLabel'+s.i);
   return {cells:s.cells,text:text?.textContent,visible:text&&getComputedStyle(text).visibility==='visible',size:text?.getBoundingClientRect().height};
  },scale);
  assert(title.cells>200&&title.visible&&title.text==='Pinc Republic'&&title.size>9&&title.size<45,JSON.stringify(title));
 }

 // 3. Benchmark pan/zoom & drawBorders on 300k grid + denser land cells
 const panPerf = await popup.evaluate(async () => {
  const times = [];
  for (let i = 0; i < 6; i++) {
   const t0 = performance.now();
   FMG.zoomTo(options.map.graph.width * (0.45 + (i % 2) * 0.1), options.map.graph.height * 0.5, 2.5, 0);
   await new Promise(r => requestAnimationFrame(r));
   times.push(performance.now() - t0);
  }
  return { avgMs: Math.round(times.reduce((a, b) => a + b, 0) / times.length * 10) / 10, maxMs: Math.round(Math.max(...times) * 10) / 10 };
 });
 console.log('300k-cell pan frame times:', JSON.stringify(panPerf));
 await popup.evaluate(() => FMG.resetZoom(0));
 await popup.waitForTimeout(500);
 await popup.screenshot({ path: path.join(process.env.ATLAS_SHOTS || 'build', 'world-mold-editor.png') });
 await popup.evaluate(() => FMG.zoomTo(options.map.graph.width * 0.59, options.map.graph.height * 0.38, 12, 0));
 await popup.waitForTimeout(600);
 await popup.screenshot({ path: path.join(process.env.ATLAS_SHOTS || 'build', 'world-mold-zoomed.png') });

 // 3b. Deep zoom (60x & 300x = 5x deeper) + zone culling + CDP TaskDuration + Add detail at 300x
 const client = await context.newCDPSession(popup);
 await client.send('Performance.enable');
 const taskDur = async () => (await client.send('Performance.getMetrics')).metrics.find(m => m.name === 'TaskDuration').value;
 const shotDir = process.env.ATLAS_SHOTS || 'build';
 await popup.evaluate(() => {
  const s = pack.states.find(st => st.name === 'Auris') || pack.states.find(st => st.name === 'Pinc Republic');
  FMG.zoomTo(...s.pole, 60, 0);
 });
 await popup.waitForTimeout(500);
 await popup.screenshot({ path: path.join(shotDir, 'geor-zoom-60.png') });
 let tDeep = await taskDur();
 const deep300 = await popup.evaluate(async () => {
  const s = pack.states.find(st => st.name === 'Auris') || pack.states.find(st => st.name === 'Pinc Republic');
  FMG.zoomTo(...s.pole, 300, 0);
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const el = document.getElementById('stateLabel' + s.i);
  return {
   scale: Math.round(viewport?.scale ?? 300),
   visibleZones: globalThis.georMapGL?.stats?.visibleZones ?? 0,
   zones: globalThis.georMapGL?.stats?.zones ?? 0,
   title: el?.textContent,
   titleBox: el ? el.getBoundingClientRect().height : 0,
   pole: s.pole
  };
 });
 const zoom300Ms = Math.round(1000 * ((await taskDur()) - tDeep));
 await popup.waitForTimeout(500);
 await popup.screenshot({ path: path.join(shotDir, 'geor-zoom-300.png') });
 if (worldStats.glActive) assert(deep300.visibleZones > 0 && deep300.visibleZones < 40, `expected <40 visible zones at 300x, got ${deep300.visibleZones}`);
 tDeep = await taskDur();
 await popup.mouse.move(715, 442);
 await popup.mouse.down();
 await popup.mouse.move(920, 520, { steps: 40 });
 await popup.mouse.up();
 const pan300Ms = Math.round(1000 * ((await taskDur()) - tDeep));
 await popup.waitForTimeout(450);
 // Add detail on 1500x (5x deeper than 300x) viewport via #addDetailButton -> "Refine current view"
 const deep1500 = await popup.evaluate(async () => {
  const s = pack.states.find(st => st.name === 'Auris') || pack.states.find(st => st.name === 'Pinc Republic');
  FMG.zoomTo(...s.pole, 1500, 0);
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const el = document.getElementById('stateLabel' + s.i);
  const tr = document.getElementById('viewbox')?.getAttribute('transform') || '';
  const sc = Number(tr.match(/scale\(([^)]+)\)/)?.[1] ?? 0);
  return {
   scale: Math.round(sc),
   visibleZones: globalThis.georMapGL?.stats?.visibleZones ?? 0,
   zones: globalThis.georMapGL?.stats?.zones ?? 0,
   title: el?.textContent,
   titleBox: el ? el.getBoundingClientRect().height : 0
  };
 });
 assert(deep1500.scale >= 1490, `expected 1500x zoom, got ${deep1500.scale}`);
 if (worldStats.glActive) assert(deep1500.visibleZones > 0 && deep1500.visibleZones < 12, `expected <12 visible zones at 1500x, got ${deep1500.visibleZones}`);
 await popup.waitForTimeout(400);
 await popup.screenshot({ path: path.join(shotDir, 'geor-zoom-1500.png') });

 const beforeRefine = await popup.evaluate(() => pack.cells.i.length);
 await popup.evaluate(() => document.getElementById('addDetailButton').click());
 await popup.locator('#georDetailView').click();
 const finestSide = await popup.evaluate(() => {
  const opts = [...document.querySelectorAll('#georDetailSide option')].filter(o => !o.disabled).map(o => Number(o.value));
  const best = Math.max(...opts);
  document.getElementById('georDetailSide').value = String(best);
  return best;
 });
 assert(finestSide >= 64, `expected finest Add detail side >= 64, got ${finestSide}`);
 await popup.locator('.dialog-window .dialog-buttonset > button', { hasText: 'Add detail' }).click();
 await popup.waitForFunction(prev => pack.cells.i.length > prev, beforeRefine, { timeout: 60000 });
 const refined = await popup.evaluate(async before => {
  const s = pack.states.find(st => st.name === 'Auris') || pack.states.find(st => st.name === 'Pinc Republic');
  FMG.zoomTo(...s.pole, 1500, 0);
  await new Promise(r => requestAnimationFrame(r));
  return { before, after: pack.cells.i.length, originLen: options.map.geor?.origin?.length };
 }, beforeRefine);
 await popup.waitForTimeout(500);
 await popup.screenshot({ path: path.join(shotDir, 'geor-zoom-1500-refined.png') });
 console.log('Deep zoom 300x & 1500x:', JSON.stringify({ deep300, deep1500, zoom300Ms, pan300Ms, finestSide, refined }));
 assert(refined.after > refined.before, 'expected refine at 1500x to add cells');
 assert.equal(refined.originLen, refined.after, 'expected origin remapped to match refined cells');

 // Verify Undo last detail restores previous cell count & origin length
 await popup.evaluate(() => document.getElementById('addDetailButton').click());
 await popup.locator('#georDetailView').click();
 await popup.locator('.dialog-window .dialog-buttonset > button', { hasText: 'Undo last detail' }).click();
 await popup.waitForFunction(prev => pack.cells.i.length === prev, beforeRefine, { timeout: 60000 });
 const undoneOriginLen = await popup.evaluate(() => options.map.geor?.origin?.length);
 assert.equal(undoneOriginLen, beforeRefine, 'expected Undo last detail to restore origin length');

 // 4. Carve a nation from a merged multi-piece nation on the 300k-cell whole planet & Apply to worldmap
 const carved = await popup.evaluate(() => {
  const { cells, states } = pack;
  const targetState = states.find(s => s.i && !s.removed && s.name === 'Crab Union' && (s.cells || 0) > 80)
   || states.find(s => s.i && !s.removed && (s.cells || 0) > 80);
  const own = cells.i.filter(c => cells.state[c] === targetState.i && c !== targetState.center);
  const seed = own[Math.floor(own.length / 2)];
  const chunk = [seed], seen = new Set(chunk);
  for (let k = 0; k < chunk.length && chunk.length < 120; k++) {
   for (const n of cells.c[chunk[k]]) {
    if (!seen.has(n) && cells.state[n] === targetState.i && n !== targetState.center) {
     seen.add(n); chunk.push(n);
    }
   }
  }
  const tEdit0 = performance.now();
  const id = FMG.States.add(...cells.p[seed]);
  const batch = new Map(chunk.map(c => [c, id]));
  FMG.States.setCellsBatch(batch);
  FMG.States.rename(id, 'World Perf Mark');
  FMG.Layers.draw('states', 'borders');
  const editMs = Math.round(performance.now() - tEdit0);
  document.getElementById('applyMoldButton').click();
  return { cells: chunk.length, stateId: id, editMs };
 });
 await page.waitForFunction('Studio.backup().ops.length===1');
 console.log('Applied 300k-cell carve to atlas:', JSON.stringify(carved));

 // 5. Benchmark worldMold() AFTER edits & atlas pan/zoom FPS after apply
 const tAfter = await page.evaluate(async () => {
  const t0 = performance.now();
  const m = worldMold();
  const moldMs = Math.round(performance.now() - t0);
  const frames = [];
  for (let i = 0; i < 6; i++) {
   const f0 = performance.now();
   x += i % 2 ? 30 : -30; constrain(); requestPaint();
   await new Promise(r => requestAnimationFrame(r));
   frames.push(performance.now() - f0);
  }
  return { moldMs, width: m.width, height: m.height, panAvgMs: Math.round(frames.reduce((a, b) => a + b, 0) / frames.length * 10) / 10 };
 });
 console.log('Atlas worldMold() & pan AFTER edits:', JSON.stringify(tAfter));
 assert(tAfter.moldMs < 1500, `worldMold() after edits took too long: ${tAfter.moldMs}ms`);

 assert.deepEqual(errors, []);
 assert.deepEqual(popupErrors, []);
 await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
