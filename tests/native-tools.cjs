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
 await state('glide(...mark(keys["grimmel-republic"]),fit*75,0)');await page.waitForFunction(()=>z/fit>74);
 await tap(0,0,'right');await act('New');await at('#newName12').fill('North Grimmel');await page.keyboard.press('Enter');
 await drag(-70,20,80,-50);await act('Apply');await count(1);
 const id=await pick();assert(id.startsWith('s-'));await shot('12-brush');
 await page.mouse.dblclick(box.x+cx,box.y+cy);await at('#newName12').fill('West Concord');await act('Save');await count(2);
 await tap(0,0,'right');await act('Title');await act('Style');await count(3);
 await act('Mode','take');await tap(0,100);await drag(0,0,0,100);await act('Apply');await count(4);
 assert.equal(await pick(0,85),id);
 await tap(0,0,'right');await act('Give','whole');await tap(130,0);await act('Apply');await count(5);
 assert.equal(await pick(),'r-grimmel-republic');
 await act('Undo');assert.equal(await pick(),id);
 await act('Exit');await at('#studioButton').click();await act('Tools');await at('[data-act="sTab"][data-arg="Artwork"]').click();
 await at('[data-act="sTool"][data-arg="Ridge"]').click();
 const r=await at('#ink').boundingBox();for(const [x,y]of [[-140,-130],[-135,0],[-100,140]])await page.mouse.click(r.x+r.width/2+x,r.y+r.height/2+y);
 await at('[data-act="sFinish"]').click();
 assert.equal(await state('Studio.backup().ops.at(-1).put[0].name'),'Ridge');await at('[data-act="sExit"]').click();
 await tap(-180,0,'right');await act('New');await at('#newName12').fill('Hills');await act('Start','guide');const [rx,ry]=await state('screen(Studio.backup().ops.at(-1).put[0].points[1])');
 await tap(rx-cx,ry-cy);
 await act('Apply');await count(6);
 await page.setViewportSize({width:390,height:844});await act('Menu');await shot('12-phone');
 assert.deepEqual(errors,[]);console.log('Brush, rename, lettering, land transfer, union, undo and ridge division passed.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
