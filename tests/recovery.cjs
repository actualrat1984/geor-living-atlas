// Test recovery with synthetic data in a disposable offline browser profile.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.ATLAS_BROWSER});
 try{
  const page=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1440,height:900}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(10000);
  const at=s=>page.locator(s),state=expr=>page.evaluate(expr);
  const click=id=>at('#panel [data-act="'+id+'"]').first().click();
  const upload=(id,object)=>at('#'+id).setInputFiles({name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(object))});
  const ready=()=>page.waitForFunction('typeof ready!=="undefined"&&ready');
  await page.goto(pathToFileURL(resolve('Geor-Atlas-14.0.html')).href);await ready();

  // Save a point in a comparison, change it and restore after a reload.
  await page.click('#dock [data-act=home]');await click('past');
  await at('#tour9').selectOption('rise');
  await at('#speed9').selectOption('3500',{force:true});
  await at('#ink').click({position:{x:144,y:180}});
  const pin=await state('pastPoint');assert(pin);
  await click('pastSave9');
  assert(await state('!validPast9({...bookmarks[0].past,point:[PW,0]})&&!validPast9({...bookmarks[0].past,speed:0})'));
  assert(await state('validPast9({...bookmarks[0].past,point:undefined,speed:undefined})'));
  await at('#newView').fill('Other view');await at('#newView').press('Enter');
  await at('#viewFilter').fill('Historical atlas');
  assert.equal(await at('#viewList [data-act=visit]').count(),1);
  await click('renameView');await at('#renameViewInput').fill('Survey <one>');await at('#renameViewInput').press('Enter');
  await page.reload();await ready();await page.click('#saveView');
  await page.setViewportSize({width:390,height:844});
  await at('#viewFilter').fill('Survey');
  assert.equal(await at('#viewList [data-act=visit] span').innerText(),'Survey <one>');
  assert(await state('panel.scrollWidth<=panel.clientWidth+1'));
  await at('#viewList [data-act=visit]').scrollIntoViewIfNeeded();
  if(process.env.ATLAS_SHOTS)await page.screenshot({path:resolve(process.env.ATLAS_SHOTS,'views-phone.png')});
  await click('visit');
  assert.deepEqual(await state('[pastPoint,pastSpeed,pastCompare,year,pastRun]'),[pin,3500,-422,-421,0]);
  await page.setViewportSize({width:1440,height:900});

  // Drop one write midway through a multi-category merge.
  await click('home');await click('backup');
  await state('records.orion={notes:"local"};save()');
  const archive=await state('backupObject()');
  archive.records.orion.notes='revised';
  archive.routes=[{id:'r1',title:'Short walk',pts:[[1,5],[2,5]],pace:10}];
  archive.review.notes=[{id:'n1',text:'A note',checked:true}];
  const original=await state('[JSON.stringify(backupObject()),JSON.stringify(localStorage)]');
  await upload('bundleFile',archive);await page.waitForFunction('!!incoming');
  await state(`window.baseWrite=Storage.prototype.setItem;window.calls=0;
    Storage.prototype.setItem=function(...args){
     if(++window.calls===3)throw new DOMException("Full","QuotaExceededError");
     return baseWrite.apply(this,args)
    }`);
  const replace=async()=>{page.once('dialog',d=>d.accept());await at('[data-act=merge][data-arg=replace]').click()};
  await replace();
  assert(await state('calls>=4&&incoming&&failedPolicy==="replace"&&backupStatus.includes("No changes applied")'));
  assert.deepEqual(await state('[JSON.stringify(backupObject()),JSON.stringify(localStorage)]'),original);
  await click('discard');
  assert(await state('!failedPolicy&&!incoming&&!$("bundleFile").value'));
  await state('Storage.prototype.setItem=window.baseWrite');
  await upload('bundleFile',archive);await page.waitForFunction('!!incoming');
  await replace();assert(await state('!incoming&&routes.length===1&&records.orion.notes==="revised"'));
  await page.reload();await ready();
  assert(await state('routes.length===1&&records.orion.notes==="revised"&&review.notes.length===1'));
  await page.click('#dock [data-act=home]');await click('backup');
  archive.routes.push({...archive.routes[0],id:'r2'});
  await upload('bundleFile',archive);await page.waitForFunction('!!incoming');
  await state('window.baseWrite=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error("disabled")}');
  await click('merge');await click('sessionMerge');
  assert(await state('routes.length===2&&!routesStored&&JSON.parse(localStorage.getItem(traceStore)).length===1'));
  await state('Storage.prototype.setItem=window.baseWrite');

  // Redraw and point shortcuts are separate from the saved journal.
  await click('home');await state('openView("editor")');
  await at('#edType').selectOption('Road');await click('start');
  for(const x of [450,500,550])await at('#ink').click({position:{x,y:350}});
  await page.keyboard.press('Control+z');assert.equal(await state('sketch.length'),2);
  await page.keyboard.press('Control+Shift+z');assert.equal(await state('sketch.length'),3);
  await click('start');assert.equal(await state('sketch.length'),0);
  await click('sketchBack');assert.equal(await state('sketch.length'),3);
  page.once('dialog',d=>d.dismiss());await at('#edType').selectOption('City');
  assert(await state('tool==="Road"&&sketch.length===3&&$("edType").value==="Road"'));
  const notes='First line\nSecond line';
  await at('#edNote').fill(notes);await click('commit');
  const row=await state('drafts[0]');assert.equal(row.note,notes);
  const journal={schema:'geor-drafts-1',rows:[{...row,id:'two',uid:'abc0000000000000'},{...row,id:'three'}]};
  await upload('journalFile',journal);await page.waitForFunction('drafts.length===3');
  await click('undo');
  await upload('journalFile',{...journal,rows:journal.rows.slice(0,1)});
  await page.waitForFunction('!$("journalFile").value&&editMsg.includes("Imported unique")');
  assert.equal(await state('redo.length'),1);
  await at('#panel [data-act=revision][data-arg="0"]').click();await click('restore');
  await click('redo');await click('redo');
  assert.deepEqual(await state('drafts.slice(1).map(d=>d.id)'),['two','three']);
  await at('#panel [data-act=revision][data-arg="1"]').click();
  assert.equal(await at('#panel .revNote').innerText(),notes);
  assert.equal(await state('getComputedStyle(document.querySelector("#panel .revNote")).whiteSpace'),'pre-wrap');
  await state('invoke("revise",pageArgs[1])');
  assert.equal(await at('#edDoc').inputValue(),journal.rows[0].uid);
  assert.equal(await at('#edNote').inputValue(),notes);

  // Prototype-free byUid, unavailable world article preservation, route tracer hardening & timeline input guard.
  assert.equal(await state('!("toString" in byUid)'),true);
  await state('cards["wd-012"]={name:"Test area",notes:"Before",confirmed:false,article:"deadbeef12345678"};openView("area",areaById.get("wd-012"))');
  await at('#localNotes').fill('After');await click('saveCard');
  assert.equal(await state('cards["wd-012"].article'),'deadbeef12345678');

  await click('home');await click('route');
  for(const x of [420,470,520])await at('#ink').click({position:{x,y:360}});
  assert.equal(await state('course.length'),3);
  await page.keyboard.press('Control+z');assert.equal(await state('course.length'),2);
  await page.keyboard.press('Control+Shift+z');assert.equal(await state('course.length'),3);
  await at('#tracePace').fill('');await at('#tracePace').press('Tab');
  assert.equal(await state('Number.isFinite(coursePace)&&coursePace===24'),true);
  await at('#traceName').fill('Harbor <run>');await click('keepRoute');
  assert.equal(await state('routes[0].pts!==course'),true);
  await click('renameRoute');await at('#renameRouteInput').fill('Harbor renamed');await at('#renameRouteInput').press('Enter');
  assert.equal(await state('routes[0].title'),'Harbor renamed');
  assert.equal(await at('#traceName').inputValue(),'Harbor renamed');
  await click('resetRoute');assert.equal(await state('course.length'),0);
  await click('openRoute');await at('#traceName').fill('Unsaved title');
  await click('renameRoute');await at('#renameRouteInput').fill('Harbor renamed twice');await click('applyRouteName');
  assert.equal(await at('#traceName').inputValue(),'Unsaved title');
  await at('#routeFilter').fill('Harbor renamed');
  assert.equal(await at('#savedRoutesList [data-act=openRoute]').count(),1);
  await page.setViewportSize({width:390,height:844});
  assert(await state('panel.scrollWidth<=panel.clientWidth+1'));
  await page.setViewportSize({width:1440,height:900});

  await click('home');await click('epochs');
  await at('#yearInput').fill('');await at('#yearInput').press('Tab');
  assert.equal(await state('year'),597);

  assert.deepEqual(errors,[]);
  console.log('Historical pins, view names, failed writes, session restore, sketch shortcuts, notes, links and journal rewind passed.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
