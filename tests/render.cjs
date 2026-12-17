// Deterministic canvas and event tests with a small view adapter, no network or DOM engine.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {createCanvas,Path2D,loadImage}=require('@napi-rs/canvas')
const read=f=>fs.readFileSync('app/'+f,'utf8')
const data=f=>JSON.parse(read('compiled/'+f+'.json'))
const atlas={world:data('world'),book:data('book'),parts:data('places'),earth:data('earth'),
 worldOwners:data('world-owners'),worldTitles:data('world-titles'),relabels:data('relabels')};
const els={},events={},save={},writes={};
class Stub{
 constructor(id){this.id=id;this.classList={add(){},remove(){}};this.style={};this.dataset={};this.hidden=true;this.clientWidth=1440;this.clientHeight=784;this.offsetWidth=id==='mc'?172:196;this.offsetHeight=46}
 setAttribute(k,v){this[k]=v}
 removeAttribute(k){delete this[k]}
 addEventListener(k,v){events[this.id+k]=v}
 querySelectorAll(s){return []}
 querySelector(s){return new Stub(s)}
 setPointerCapture(){}
 focus(){} showModal(){this.open=true} close(){this.open=false} click(){this.onclick()}
 getBoundingClientRect(){return {left:0,top:0}}
}
const $=id=>els[id]??=new Stub(id);
for(let id of ['terrain','ink']){
 let el=els[id]=createCanvas(1440,784)
 el.style={};el.addEventListener=Stub.prototype.addEventListener;el.setPointerCapture=()=>{};el.getBoundingClientRect=()=>({left:0,top:0})
}
const win={addEventListener:(s,x)=>events[s]=x}
let frameNum=0
els.ink.id='ink';
const rail=Array.from({length:8},(_,i)=>{let s=new Stub('tab'+i);s.dataset.level=String(i);return s});
const ctx=vm.createContext({assert,atlas,plates:{planet:'planet',atlas:'atlas'},console,document:{addEventListener:()=>{},createElement:()=>createCanvas(1,1),getElementById:$,querySelectorAll(s){return s==='[data-level]'?rail:[]},body:$('body')},window:win,Path2D,matchMedia:()=>({matches:true}),ResizeObserver:class{observe(){}},atob,URL,URLSearchParams,devicePixelRatio:1,performance,location:{hash:''},localStorage:{setItem(k,v){save[k]=v},getItem(k){return save[k]||null}},requestAnimationFrame:()=>++frameNum})
function run(code){return vm.runInContext(code,ctx)}
const js=read('atlas.js')
run(js+'\n'+['desk','world','backup','reader','editor','survey','network','journeys','routes','chronicle','people','shelf','council','revise','checks','settlements','properties','promenade','exchange','eras','pastmap','lifeatlas','historydesk','itineraries','traveler','journeyeditor','cosmos','sky','globe','horizon','vendor/poly','studio','geometry11','cartography12','paint11','native12','workspace11'].map(n=>read(n+'.js')).join('\n')+'\nsetupDesk()')
const plate=async (key)=>{
 const f='app/compiled/'+(key.includes('-')?'tiles/':'')+key+'.webp'
 ctx.im=await loadImage(f);
 run('imgs["'+key+'"]=im');
}
async function render(f,tiles=false){
 if(tiles){
  const keys=run(`(()=>{
   const list=[];copies((_,X,Y,A,B)=>{
    for(let j=0;j<8;j++)for(let i=0;i<10;i++)
    if(X+i*1344*A<W&&X+(i+1)*1344*A>0&&Y+j*1200*B<H&&Y+(j+1)*1200*B>0)
      list.push(i+'-'+j)
   });return list
  })()`)
  for(const k of keys)await plate(k);
 }
 run('dirty=true;paint()');
 const c=createCanvas(els.terrain.width,els.terrain.height),g=c.getContext('2d')
 g.fillStyle='#111e23';g.fillRect(0,0,c.width,c.height);g.drawImage(els.terrain,0,0);g.drawImage(els.ink,0,0)
 fs.writeFileSync(require('node:path').join(process.env.ATLAS_SHOTS||'build',f+'.jpg'),c.toBuffer('image/jpeg',95))
}
const event=(a,b,type='pointerup')=>({clientX:a,clientY:b,pointerId:1,pointerType:'mouse',button:0,type})
function click(a,b){els.ink.onpointerdown(event(a,b,'pointerdown'));els.ink.onpointerup(event(a,b))}
function drag(a,b,dx,dy){
 els.ink.onpointerdown(event(a,b,'pointerdown'));els.ink.onpointermove(event(a+dx,b+dy,'pointermove'));els.ink.onpointerup(event(a+dx,b+dy))
}
const equal=(a,b)=>assert(Math.abs(a-b)<1e-6,[a,b].join(' vs '))
;(async()=>{
 fs.mkdirSync('build',{recursive:true})
 for(const key of ['planet','atlas','political'])await plate(key)
 await run('init()')
 assert.equal(run('view'),'w')
 await render('world')
 for(const t of ['c','g']){
  run("fly('w')")
  const [a,b]=run(t==='c'?'[x+4510*z,y+1291*z]':'[x+4712*z,y+1638*z]');
  assert.equal(run('hit('+a+','+b+')'),t==='c'?1:2)
  click(a,b);
  assert.equal(run('view'),'n');assert.equal(run('selected'),0)
  await render(t)
 }
 rail[0].click();rail[1].click()
 assert.equal(run('level()'),1);
 await render('joined')
 run("fly('c');changeEmpire(true)")
 await render('empire-mode')
 run("for(const [k,x,y] of badges)assert.equal(owner(earth,x,y),k); changeEmpire(false);jump(249);assert.equal(selected,0);assert.equal(hit(W/2,H/2),0)")
 click(720,392);assert.equal(run('selected'),0)
 await render('baoth',true)
 run("glide(ox+ux*6300,oy+uy*4325,11.5);changeEmpire(false)")
 await render('orion',true)
 run("glide(ox+ux*6500,oy+uy*4300,41);gridMode=false")
 await render('smooth')
 run("gridMode=null;glide(ox+ux*6080,oy+uy*4290,50);changeEmpire(true)")
 await render('inset')
 run("changeEmpire(false)")

 run('glide(4690,1435,3.8)')
 await render('imperial',true)
 run('glide(4715,1657,3.7)')
 await render('grimmel',true)
 const m=atlas.earth;
 for(const [i,s]of Object.entries(m.shapes)){
  ctx.n=+i;
  const [a,b]=s.pin;
  ctx.cx=m.x+a*m.sx;ctx.cy=m.y+b*m.sy;
  run('glide(cx,cy,48);assert.equal(hit(W/2,H/2),n,parts[n].name);glide(cx,cy,4.1)');
  assert.equal(run('hit(W/2,H/2)'),+i,s.key);
  els.ink.onpointermove(event(720,392));
  assert.equal(run('hover'),+i,s.key);
  click(720,392);
  assert.equal(run('selected'),+i,s.key);
  assert(els.panel.innerHTML.includes(run('esc(parts[n].name)')))
  els.close.click()
 }
 console.log('Passed both world routes and pointer hover, selection, record and close for all 275 political places.')
 for(const [name,side] of [['darkne',-1],['vennerian-trade-republic',1]]){
  ctx.name=name;run(`{
   const i=keys[name],y0=name==='darkne'?2100:6400;
   const l=Array.from({length:earth.w},(_,i)=>i).filter(j=>owner(earth,j,y0)===i);
   const x0=l[Math.floor(l.length/2)];
   assert(!inDrawing(x0,y0));glide(ox+ux*(x0+.5),oy+uy*(y0+.5),4.7)
  }`);
  els.ink.onpointermove(event(720,392));assert(els.tooltip.innerHTML.includes('Provisional extension'))
  click(720,392);assert.equal(run('parts[selected].id'),name)
  await render(name,true);els.close.click()
 }
 run('openFinder(false,true)');assert(els.hits.textContent.startsWith('20 mapped'));els.finder.close()
 run("jump(keys['pinc-republic'])");assert.equal(run("selected===keys['pinc-republic']"),true)
 run('closePanel();fly("w");goLevel(1)')
 for(let n=0;n<8;n++){
  rail[n].click();await render('level'+n,n>1&&n<5);assert.equal(run('level()'),n);assert.equal(rail[n]['aria-pressed'],'true')
 }
 console.log('Passed provisional hover, search, eight camera scales and jumps.')
 run('glide(ox+ux*(earth.shapes[14].pin[0]+.2),oy+uy*(earth.shapes[14].pin[1]+.2),fit*200000)')
 run('paint()');assert.equal(els.locator.dataset.chart,'atlas');assert.equal(els.grid['aria-pressed'],'true');els.grid.click();run('paint()');assert.equal(els.grid['aria-pressed'],'false');els.grid.click();
 const [start,lat]=run('centre()'),world=run('PW*z')
 assert.equal(run('hit(W/2,H/2)'),14)
 // Travel in both directions. Use a large synthetic pointer displacement to test a full loop.
 for(const d of [-1,1]){
  drag(720,392,d*world,0)
  equal(run('centre()[0]'),start);equal(run('centre()[1]'),lat)
  assert.equal(run('hit(W/2,H/2)'),14)
 }
 click(720,392);await render('local');els.close.click()
 run('glide(.002,1510,fit*200000)')
 drag(720,392,270,0);assert(run('centre()[0]')>7999)
 await render('date-line');assert.equal(els.locator.dataset.chart,'planet')
 drag(990,392,-270,0);equal(run('centre()[0]'),.002)
 run('glide(4715,1580,6.6)')
 const before=run('local(470,360)')
 events.inkwheel({clientX:470,clientY:360,deltaY:-100,deltaMode:0,preventDefault(){}})
 const after=run('local(470,360)');before.forEach((v,i)=>equal(v,after[i]))
 const q=run('z');drag(520,362,176,40);equal(q,run('z'))
 assert.equal(run('selected'),0)
 run('art=false;glide(4591,1540,38);paint();goLevel(0);stage.clientWidth=390;stage.clientHeight=665;resize();goLevel(1);paint()')
 assert.equal(run('level()'),1)
 assert.equal(run("Object.keys(clean({'vennerian-trade-republic':{notes:'ok'},bogus:{}})).join()"),'vennerian-trade-republic')
 console.log('Passed full east and west loops at Locationwide, longitude rollover, wheel anchoring, drag, phone viewport and original record IDs.')
})().catch(e=>{console.error(e);process.exitCode=1})
