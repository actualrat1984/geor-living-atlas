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
 const act=(k,arg)=>at('[data-act="n12'+k+'"]'+(arg?'[data-arg="'+arg+'"]':'')).first().click();
 const shot=async name=>page.screenshot({path:resolve(process.env.ATLAS_SHOTS||'/tmp',name+'.png')});
 const box=await at('#ink').boundingBox(),cx=box.width/2,cy=box.height/2;
 const move=(u,v,o)=>page.mouse.move(box.x+cx+u,box.y+cy+v,o);
 const tap=(u=0,v=0,button='left')=>page.mouse.click(box.x+cx+u,box.y+cy+v,{button});
 const drag=async(a,b,x,y)=>{await move(a,b);await page.mouse.down();await move(x,y,{steps:14});await page.mouse.up()};
 const count=async n=>assert.equal(await state('Studio.backup().cursor'),n,await at('#hint12').innerText());
 const pick=(u=0,v=0)=>state('Studio.pick(coordinates(W/2+('+u+'),H/2+('+v+')))');
 await state('glide(...mark(keys.orion),fit*150,0)');
 await page.waitForFunction(()=>z/fit>145);
 await at('#studioButton').click();
 assert.equal(await state('page'),'native12');assert(await at('#panel').isHidden());
 const from=await pick();assert.equal(from,'r-orion');
 await tap(0,0,'right');await shot('12-menu');
 await act('New');await at('#newName12').fill('Aster Vale');await act('Start','outline');
 for(const [u,v] of [[-128,-45],[-70,-95],[27,-70],[135,-80],[86,12],[72,64],[-26,83],[-95,64]])await tap(u,v);
 await act('Finish');await shot('12-preview');await act('Apply');await count(1);
 const id=await pick();assert.notEqual(id,from);assert.equal(await state('Studio.nation("'+id+'").name'),'Aster Vale');
 await move(250,120);await shot('12-nation');
 await act('Undo');await count(0);assert.equal(await pick(),from);
 await act('Redo');await count(1);assert.equal(await pick(),id);
 await tap(0,0,'right');await act('New');await at('#newName12').fill('Eastvale');await act('Start','split');
 await drag(18,-145,21,120);await act('Flip');await act('Apply');await count(2);
 assert.notEqual(await pick(45,0),await pick(-35,0));
 await shot('12-divided');
 await act('Mode','push');await drag(20,0,44,0);await count(3);
 await tap(0,0,'right');await act('Mode','capital');await tap(-30,0);await count(4);
 await act('Exit');await tap(-28,1);assert(await at('#panel h2').isVisible());
 await page.reload();await page.waitForFunction(()=>ready);assert.equal(await state('Studio.backup().cursor'),4);
 await at('#dock [data-act="home"]').click();await click('library');await at('#libSearch').fill('Eastvale');
 assert.equal(await at('#libList [data-act="sRecord"]').count(),1);
 await at('#libList [data-act="sRecord"]').click();assert.equal(await at('#panel h2').innerText(),'Eastvale');
 await at('#panel [data-act="n12Locate"]').click();await act('Menu');await act('Lock');await count(5);
 await act('New');assert.match(await at('#hint12').innerText(),/unlocked/);await act('Undo');await count(4);
 const downloading=page.waitForEvent('download');await act('Project');const file=resolve(process.env.ATLAS_SHOTS||'/tmp','native.geor');
 await (await downloading).saveAs(file);
 assert.equal(JSON.parse(fs.readFileSync(file,'utf8')).cursor,4);
 assert.deepEqual(errors,[]);console.log('Native creation, shared frontier, division, capital, inspection and reload passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
