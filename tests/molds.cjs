// Offline Chromium check for molds: the atlas has no map-editing entry points, every nation panel offers a mold,
// molds carry land, water and owners, and with Geor-Mold-Editor.html beside the atlas the round trip works: the
// editor opens a nation's region with its atlas nations as states, a new nation carved there is applied back to the
// world map, the region tool molds a dragged rectangle that includes it, and the change undoes.
// ATLAS_BROWSER=/usr/bin/chromium node tests/molds.cjs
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
   'return {name:m.name,width:m.width,height:m.height,share:land/m.land.length,edge,km:m.kmPerPixel,nations:m.nations.length,frame:m.world.frame}})()');

  // A regional nation: Grimmel Republic, in the detailed regional sheet
  await state('jump(keys["grimmel-republic"])');
  assert.equal(await page.locator('#moldGen').count(),1);
  const grimmel=await summary('regionMold(keys["grimmel-republic"])');
  assert(grimmel.share>.2&&grimmel.share<.97,'Grimmel land share '+grimmel.share);
  assert(Math.max(grimmel.width,grimmel.height)===1200&&grimmel.km>0&&grimmel.nations>5);
  assert(grimmel.frame.every(Number.isFinite)&&grimmel.frame[0]<grimmel.frame[2]&&grimmel.frame[1]<grimmel.frame[3]);

  // A world area outside the regional sheet
  const n=await state('areaKeys.find(k=>areas[k].cells[0]>20000&&(areas[k].box[0]>ox+earth.w*ux||areas[k].box[2]<ox))');
  await state('openView("area",'+n+')');
  assert.equal(await page.locator('#panel [data-act="mold"]').count(),1);
  const world=await summary('areaMold('+n+')');
  assert(world.share>.05&&world.share<.97&&world.edge,'World area land share '+world.share);
  // Land no nation owns is still land: Western Erisdar's unclaimed interior and painted rivers must not become sea
  const west=await state('(()=>{const m=moldOf("Western Erisdar",[3100,900,4000,1560]);let land=0,unowned=0;for(let i=0;i<m.land.length;i++){land+=m.land[i];if(m.land[i]&&!m.owners[i])unowned++}return {land:land/m.land.length,unowned:unowned/m.land.length}})()');
  assert(west.land>.5&&west.unowned>.1,'Western Erisdar land '+JSON.stringify(west));
  // The whole planet: the world button molds every sheet at twice the usual size, with a denser editor grid
  assert.equal(await page.locator('#moldWorld').count(),1);
  const planet=await state('(()=>{const m=worldMold();let land=0;for(const v of m.land)land+=v;return {w:m.width,h:m.height,frame:m.world.frame,points:m.points,nations:m.nations.length,land:land/m.land.length}})()');
  assert.deepEqual(planet.frame,[0,0,8000,4000]);assert.equal(planet.w,2400);assert.equal(planet.points,300000);assert(planet.nations>300&&planet.land>.15);
  console.log('Molds',JSON.stringify({grimmel,world,west,planet}));

  // A blocked editor tab explains itself and offers the image, instead of saving a file unasked
  await state('window.__open=window.open;window.open=()=>null;jump(keys["grimmel-republic"])');
  let downloads=0;page.on('download',()=>downloads++);
  await page.locator('#moldGen').click();await page.waitForTimeout(400);
  assert.match(await page.locator('#moldStatus').innerText(),/blocked the Mold Editor tab/);
  assert.equal(await page.locator('#moldStatus button').count(),1);assert.equal(downloads,0);
  await state('window.open=window.__open');

  if(!fs.existsSync(editor)){
   console.log('Geor-Mold-Editor.html is not beside the atlas: skipped the editor hand-off');
  }else{
   await state('jump(keys["grimmel-republic"])');
   const [popup]=await Promise.all([context.waitForEvent('page'),page.locator('#moldGen').click()]);
   const popupErrors=[];popup.on('pageerror',e=>popupErrors.push(e.message));
   await popup.waitForFunction(name=>globalThis.options?.map?.lore?.name===name&&globalThis.pack?.cells?.i?.length,grimmel.name,{timeout:180000});
   const made=await popup.evaluate(()=>({
    states:pack.states.filter(s=>s.i&&!s.removed).length,tagged:pack.states.filter(s=>s.tags?.some(t=>t==='geor.r-grimmel-republic')).length,
    land:[...grid.cells.h].filter(h=>h>=20).length/grid.cells.h.length,rivers:pack.rivers.length,frame:options.map.geor?.frame,
    km:options.map.units.distance.scale,unit:options.map.units.distance.unit,relief:pack.relief?.length??0}));
   assert(made.states>5,'atlas nations as states');assert.equal(made.tagged,1);assert.equal(made.unit,'km');
   assert.deepEqual(made.frame,grimmel.frame);
   assert(Math.abs(made.land-grimmel.share)<.12,'Editor land share '+made.land+' vs '+grimmel.share);
   await popup.evaluate(()=>FMG.resetZoom(0));await popup.waitForTimeout(800);await popup.screenshot({path:path.join(process.env.ATLAS_SHOTS||'build','mold-grimmel.png')});

   // Carve a new nation out of Grimmel in the editor, then apply it to the world map
   const carved=await popup.evaluate(()=>{
    const {cells,states}=pack,W=options.map.graph.width,H=options.map.graph.height;
    const grimmelId=states.find(s=>s.tags?.includes('geor.r-grimmel-republic')).i;
    const own=cells.i.filter(c=>cells.state[c]===grimmelId&&c!==states[grimmelId].center);
    const seed=own[Math.floor(own.length/3)],chunk=[seed],seen=new Set(chunk);
    for(let k=0;k<chunk.length&&chunk.length<150;k++)for(const n of cells.c[chunk[k]])if(!seen.has(n)&&cells.state[n]===grimmelId&&n!==states[grimmelId].center){seen.add(n);chunk.push(n)}
    const id=FMG.States.add(...cells.p[seed]);FMG.States.setCells(id,chunk);FMG.States.rename(id,'Test Mark');
    const [l,t,r,b]=options.map.geor.frame,[x,y]=cells.p[chunk[Math.floor(chunk.length/2)]];
    document.getElementById('applyMoldButton').click();
    return {id,cells:chunk.length,point:[l+x/W*(r-l),t+y/H*(b-t)]};
   });
   await page.waitForFunction('Studio.backup().ops.length===1');
   const applied=await state('(()=>{const op=Studio.backup().ops[0];return {title:op.title,claims:op.put.filter(a=>a.type==="claim").length,nations:op.put.filter(a=>a.type==="nation").map(a=>a.name),owner:Studio.pick('+JSON.stringify(carved.point)+',year,"surface",true)}})()');
   assert.equal(applied.title,'Mold · '+grimmel.name);assert.deepEqual(applied.nations,['Test Mark']);
   assert.match(applied.owner,/^s-mold-.*-n\d+$/);assert(applied.claims>=1);
   await popup.waitForFunction(()=>options.map.geor.applied.length>0);
   await state('closePanel();glide('+carved.point[0]+','+carved.point[1]+',Math.min(W/60,H/40),0)');await page.waitForTimeout(2500);
   await page.screenshot({path:path.join(process.env.ATLAS_SHOTS||'build','mold-applied.png')});

   // The region tool molds a dragged rectangle around the same place: the new nation comes back with it
   const [cx,cy]=await state('screen('+JSON.stringify(carved.point)+')');
   await page.locator('#moldRegion').click();
   await page.mouse.move(cx-60,cy-45);await page.mouse.down();await page.mouse.move(cx,cy,{steps:4});await page.mouse.move(cx+60,cy+45,{steps:4});await page.mouse.up();
   await popup.waitForFunction(()=>options.map.lore.name.startsWith('Region ')&&pack.states.some(s=>s.name==='Test Mark'&&!s.removed),null,{timeout:180000});
   const region=await popup.evaluate(()=>({name:options.map.lore.name,frame:options.map.geor.frame,states:pack.states.filter(s=>s.i&&!s.removed).map(s=>s.name)}));
   assert(region.frame[2]-region.frame[0]<grimmel.frame[2]-grimmel.frame[0],'region frame is the rectangle');
   await state('actions.moldUndo()');assert.equal(await state('Studio.backup().cursor'),0);
   assert.deepEqual(popupErrors,[]);
   console.log('Editor round trip',JSON.stringify({made,carved:carved.cells,applied,region}));
  }
  assert.deepEqual(errors,[]);
  console.log('Offline Chromium',browser.version(),'passed the viewer-only atlas, Generate mold on regional and world nations, owners, the editor hand-off with atlas nations, Apply to worldmap, the region tool and undo.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
