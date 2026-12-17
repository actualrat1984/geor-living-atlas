// Offline Chromium check for world-map owners and colony highlighting.
// ATLAS_BROWSER=/usr/bin/chromium node tests/owners.cjs
let chromium;
try{({chromium}=require('playwright'))}catch{({chromium}=require('playwright-core'))}
const assert=require('node:assert/strict');
const path=require('node:path');
const url=require('node:url').pathToFileURL(path.resolve('Geor-Atlas-14.0.html')).href;
const shots=process.env.ATLAS_SHOTS||'build';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.ATLAS_BROWSER});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},offline:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(15000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const state=code=>page.evaluate(code);
  const frame=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
  await page.goto(url);await page.waitForFunction('ready');
  const key=id=>state(`areaKeys.find(k=>areas[k].id===${JSON.stringify(id)})`);
  const box=await page.locator('#ink').boundingBox();
  async function hoverArea(id){
   const n=await key(id);
   await state(`(clearHover(),areaJump(${n},false),true)`);
   await page.waitForTimeout(700);await frame();await frame();
   const [a,b]=await state(`screen(areas[${n}].pin)`);
   await page.mouse.move(box.x+a,box.y+b);await frame();await frame();
   return {n,tip:await page.locator('#tooltip').innerText(),hot:await state('areaHot')}
  }
  // Mikhail's examples: WD-169 is Vennerian, WD-012 is Anos, WD-085/086 are Erima under Aenid.
  const cases=[['wd-169','Vennerian Aelefer Channel','Vennerian Trade Republic'],['wd-012','Kolorad (Anos)','Anos Plutocracy'],['wd-085','Erima','Aenid Kingdom'],['wd-086','Erima','Aenid Kingdom'],['wd-104','Erima','Aenid Kingdom'],['wd-056','Harpies',''],['wd-036','Mann Order',''],['wd-025','Sus Principality','']];
  for(const [id,name,owner] of cases){
   const r=await hoverArea(id);
   assert.equal(r.hot,r.n,id+' hovered');
   assert(r.tip.includes(name)&&r.tip.includes(owner),id+' tooltip: '+r.tip);
   await page.screenshot({path:path.join(shots,'owner-'+id+'.jpg'),quality:82});
  }
  // A colony lights up every piece of the owner; the homeland part is focused too.
  assert.equal(await state(`kin(${await key('wd-169')}).length`),22);
  assert.equal(await state(`ownerNation(${await key('wd-169')})`),'vennerian-trade-republic');
  assert.equal(await state(`areaFill(${await key('wd-169')})`),await state(`parts[keys['vennerian-trade-republic']].fill`));
  assert(['Kolorad','Kolorad (Anos)','Anos Plutocracy'].includes(await state(`docs[areaDoc(${await key('wd-012')})].name`)));
  // The Venner record lists overseas holdings and outlines them.
  await state(`(jump(keys['vennerian-trade-republic']),true)`);await frame();
  const panel=await page.locator('#panel').innerText();
  assert(/overseas holdings/i.test(panel)&&panel.includes('Vennerian Aelefer Channel')&&panel.includes('New Venner'),'overseas list');
  await state('(clearHover(),glide(4300,1900,fit*4),true)');await page.waitForTimeout(900);await frame();
  await page.screenshot({path:path.join(shots,'owner-venner-record.jpg'),quality:82});
  // Every world area has a name; Northaxeland is named from its printed title.
  assert.equal(await state(`areaKeys.filter(n=>/^Area WD/.test(areaName(n))).length`),0);
  assert.equal(await state(`areaName(areaKeys.find(k=>areas[k].id==='wd-000'))`),'Northaxeland');
  // Titles use the Wonderdraft lettering font; twelve regional titles were moved.
  assert(await state(`document.fonts.check('30px Aladin')`),'Aladin loaded');
  assert.equal(await state('atlas.relabels.length'),12);
  assert(await state('atlas.worldTitles.length>150 && atlas.relabels.every(r=>r.lines.length>=1)'));
  for(const [name,u,v,s] of [['owner-north',4700,1000,6.5],['owner-mercur',4130,1690,9],['owner-meble',5040,1380,6],['owner-south',4150,2450,4.2],['owner-east',6000,2300,4.2]]){
   await state(`(clearHover(),closePanel(),glide(${u},${v},fit*${s},1),true)`);await page.waitForTimeout(1500);await frame();await frame();
   await page.screenshot({path:path.join(shots,name+'.jpg'),quality:82})
  }
  // Search finds colonies by owner name.
  assert(await state(`worldMatches('Anos Plutocracy').length>=10`));
  assert.deepEqual(errors,[]);
  console.log('World owners passed: tooltips, family highlight, homeland fill, article links, overseas holdings and search.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
