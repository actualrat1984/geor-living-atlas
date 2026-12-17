// Studio browser workflow with a disposable offline project.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const {pathToFileURL}=require('node:url'),{resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.ATLAS_BROWSER});
 try{
 const page=await browser.newPage({viewport:{width:1430,height:885},reducedMotion:'reduce',offline:true,acceptDownloads:true});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)});
 page.setDefaultTimeout(5000);
 const at=s=>page.locator(s),click=a=>at('#panel [data-act="'+a+'"]').first().click(),state=s=>page.evaluate(s);
 await page.goto(pathToFileURL(resolve('Geor-Atlas-12.4.html')).href);await page.waitForFunction(()=>ready);
 const act=(a,v)=>at('[data-act="s'+a+'"]'+(v?'[data-arg="'+v+'"]':'')).first().click();
 const draw=async(...pts)=>{const b=await at('#ink').boundingBox();for(const [u,v] of pts)await page.mouse.click(b.x+u,b.y+v)};
 const count=async n=>assert.equal(await state('Studio.backup().cursor'),n,await at('#sHint').innerText());
 const pick=(a,b)=>state('Studio.pick(coordinates('+a+','+b+'))');
 const add=async name=>{await act('New');await at('#sName').fill(name);await act('Save');return at('#sTarget').inputValue()};
 await at('#studioButton').click();await at('[data-act="n12Tools"]').click();
 const home=await add('Home');
 await at('#slandOnly').uncheck();await at('#ssnap').uncheck();
 await draw([225,235],[625,235],[625,510],[225,510]);await act('Finish');await count(2);
 const inner=await add('Inner');
 await act('Tool','Enclave');await at('#ssource').selectOption(home);
 await draw([310,320],[410,320],[410,410],[310,410]);await act('Finish');await count(4);
 assert.equal(await pick(380,360),inner);assert.equal(await pick(425,360),home);
 const shape=()=>page.evaluate(id=>Studio.mesh(id).map(g=>g.length),home);
 assert.deepEqual(await shape(),[2]);
 const move=async(x,y,u,v)=>{
  const r=await at('#ink').boundingBox();
  await page.mouse.move(x+r.x,y+r.y);await page.mouse.down();await page.mouse.move(u+r.x,v+r.y,{steps:4});await page.mouse.up()
 };
 await act('Tool','Vertex');await move(410,320,470,320);await count(5);
 assert.equal(await pick(435,335),inner);assert.equal(await pick(455,390),home);
 await act('Tool','Insert');await move(360,410,360,448);await count(6);
 assert.equal(await pick(360,429),inner);
 await act('Tool','Delete');await draw([360,448]);await count(7);assert.equal(await pick(360,429),home);
 await act('Undo');assert.equal(await pick(360,429),inner);await act('Redo');
 await act('Tab','Layers');await act('Visible','layer-1');assert.notEqual(await pick(360,350),inner);
 await act('Visible','layer-1');assert.equal(await pick(360,350),inner);
 await act('Tab','Nations');await at('#sTarget').selectOption(home);await at('#sLocked').check();await act('Save');await count(10);
 await act('Tab','Borders');await at('#sTarget').selectOption(inner);await act('Tool','Paint');await draw([500,380]);await count(10);
 assert.equal(await pick(500,380),home);
 await act('Tab','Project');
 const download=page.waitForEvent('download');await act('Patch');const patch=await (await download).path();
 await act('Undo');await count(9);
 page.once('dialog',d=>d.accept());await at('#sOpen').setInputFiles(patch);
 await page.waitForFunction(()=>Studio.backup().cursor===1);assert.equal(await pick(360,350),inner);
 const ok=await page.evaluate(()=>{
  const p=structuredClone(Studio.backup());p.ops[0].put.find(a=>a.poly).poly[0][0][0]=[-1,0];
  try{Studio.check(p);return false}catch{return true}
 });assert(ok);
 await act('Exit');await at('#studioButton').click();await at('[data-act="n12Tools"]').click();await act('Tab','Borders');
 await at('#sTarget').selectOption(inner);await act('Tool','Polygon');
 await state('glide(0,2000,fit,0)');await page.waitForFunction(()=>Math.abs(near(centre()[0],0))<.1);
 const [cx,cy]=await state('[W/2,H/2]');
 await draw([cx-40,cy-40],[cx+40,cy-40],[cx+40,cy+40],[cx-40,cy+40]);await act('Finish');await count(2);
 assert.equal(await state('Studio.pick([7999,2000])'),inner);assert.equal(await state('Studio.pick([1,2000])'),inner);
 assert.equal(await state('Studio.pick([1,2000],596,"surface",true)'),null);
 assert.deepEqual(errors,[]);console.log('Studio shared edges, enclave, locks, layers, patch import, wrapped longitude and date checks passed.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
