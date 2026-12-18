// Small in-memory rasters pinned to the same helpers used by the offline atlas.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const stub={addEventListener(){}};
const env={stage:stub,window:stub,actions:{},$:()=>stub};
vm.runInNewContext(fs.readFileSync('app/molds.js','utf8'),env);
const w=240,h=180,at=(x,y)=>y*w+x;
const src=new Uint16Array(w*h);
const claims={grid:new Uint16Array(src.length)};
for(let y=5;y<h-5;y++)for(let x=5;x<w-5;x++){
 const i=at(x,y);
 src[i]=x<120?1:2;
 if(y===80&&x>=120&&x<=146)src[i]=1; // narrow spur
 if(x>=130&&x<148&&y>72&&y<92)src[i]=1;
 if(y>=100&&y<=105&&x>=110&&x<=130)claims.grid[i]=1;
}
src[at(60,90)]=3;
src[at(1,1)]=4;
// Coasts are not trimmed either: peeling unowned coastal land drowned river mouths (long rivers 70 -> 47)
assert.equal(typeof env.trimCoastalBleed,'undefined');
{
 // a nation on the left, sea on the right; columns 50-51 are an unowned strip along its shore
 const W=100,H=60,o=new Uint16Array(W*H),l=new Uint8Array(W*H),c={grid:new Uint16Array(W*H)},p=(x,y)=>y*W+x;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(x<50){l[p(x,y)]=1;o[p(x,y)]=1}
  if(x>=50&&x<52&&y<30){l[p(x,y)]=1}                  // thin coastal strip -> nation 1
  if(x>=50&&x<80&&y>=30&&y<45){l[p(x,y)]=1}           // wide unowned land on the coast -> stays unowned
 }
 for(let y=46;y<50;y++){l[p(30,y)]=1;o[p(30,y)]=0}     // inland gap, not on the sea -> stays unowned
 c.grid[p(51,5)]=1;                                    // an explicit release -> stays unowned
 const land0=l.slice();
 env.fillCoastalStrips(l,o,W,H,4,c);
 assert.deepEqual(l,land0);                            // no land becomes water
 assert.equal(o[p(50,10)],1);assert.equal(o[p(51,20)],1);
 assert.equal(o[p(60,35)],0);assert.equal(o[p(50,35)],0);
 assert.equal(o[p(30,47)],0);
 assert.equal(o[p(51,5)],0);
}
{
 // two nations meet on a straight line; a third small one sits on it; sea on the right, a claim strip
 const W=240,H=160,p=(x,y)=>y*W+x,o=new Uint16Array(W*H),l=new Uint8Array(W*H),c={grid:new Uint16Array(W*H)};
 for(let y=0;y<H;y++)for(let x=0;x<200;x++){l[p(x,y)]=1;o[p(x,y)]=x<100?1:2}
 for(let y=70;y<90;y++)for(let x=95;x<105;x++)o[p(x,y)]=3;
 for(let y=10;y<20;y++)for(let x=90;x<110;x++)c.grid[p(x,y)]=1;
 for(let y=140;y<150;y++)for(let x=60;x<70;x++)o[p(x,y)]=0;   // unowned patch inside nation 1
 const run=()=>{const out=o.slice();env.warpFrontiers(out,l,W,H,[0,0,W,H],1,3,c);return out};
 const a=run();
 assert.deepEqual(a,run());                                    // deterministic
 assert.notDeepEqual(a,o);                                     // the straight border bends
 for(let i=0;i<a.length;i++){
  if(!l[i]||!o[i]||c.grid[i])assert.equal(a[i],o[i]);          // sea, unowned land and claims never move
  if(a[i]!==o[i])assert(a[i]>0);                               // land never becomes unowned
 }
 for(let k=1;k<=3;k++){
  const was=o.filter(v=>v===k).length,now=a.filter(v=>v===k).length;
  assert(Math.abs(now-was)<=was*.05,`nation ${k} area ${was} -> ${now}`);
  const start=a.indexOf(k),seen=new Set([start]);                  // still one piece
  for(const i of seen)for(const d of [1,-1,W,-W])if(a[i+d]===k)seen.add(i+d);
  assert.equal(seen.size,now,`nation ${k} split`);
 }
 const moved=a.reduce((m,v,i)=>m+(v!==o[i]),0);
 assert(moved>200,`only ${moved} pixels moved`);
}
{
 // a coarse artwork blown up 10/3x: a diagonal coast, a one-pixel islet, strait and lake
 const aw=40,ah=30,art=new Uint8Array(aw*ah),q=(x,y)=>y*aw+x,W=133,H=100;
 for(let y=0;y<ah;y++)for(let x=0;x<aw;x++)if(x+y<30)art[q(x,y)]=1;   // land to the upper left, sea beyond the diagonal
 art[q(34,20)]=1;                                                       // islet
 for(let y=0;y<12;y++)art[q(6,y)]=0;                                    // strait
 art[q(14,4)]=0;                                                        // lake
 const fine=env.upscaleLand(art,aw,ah,W,H),near=new Uint8Array(W*H);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)near[y*W+x]=art[q(Math.floor((x+.5)*aw/W),Math.floor((y+.5)*ah/H))];
 const block=(cx,cy,v)=>{let n=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(Math.floor((x+.5)*aw/W)===cx&&Math.floor((y+.5)*ah/H)===cy&&fine[y*W+x]===v)n++;return n};
 assert(block(34,20,1)>0,'the islet survives');
 assert(block(14,4,0)>0,'the lake survives');
 for(let y=0;y<Math.floor(12*H/ah)-1;y++)assert(fine.subarray(y*W+18,y*W+23).includes(0),`the strait is open at row ${y}`);
 // the longest straight run of shore along the diagonal, away from the strait, lake and islet
 const longest=m=>{let best=0;for(let y=40;y<H-12;y++){let run=0;for(let x=36;x<W-20;x++){if(m[y*W+x]!==m[(y+1)*W+x]){run++;best=Math.max(best,run)}else run=0}}return best};
 assert(longest(near)>=3,'the blocky shore steps');
 assert(longest(fine)<=2,`the smooth shore runs ${longest(fine)} pixels straight`);
 const a=fine.reduce((s,v)=>s+v,0),b=near.reduce((s,v)=>s+v,0);
 assert(Math.abs(a-b)<=b*.03,`land ${b} -> ${a}`);
}
{
 // artwork colours sampled from the planet plate: pale parchment is land, the polar and open sea are not
 const W=60,H=10,d=new Uint8ClampedArray(W*H*4),put=(x0,x1,[r,g,b],grain=0)=>{
  for(let y=0;y<H;y++)for(let x=x0;x<x1;x++){const i=(y*W+x)*4,e=grain*((x*7+y*13)%5-2);d.set([r+e,g+e,b-e,255],i)}};
 put(0,10,[219,215,212],3);   // pale parchment with its grain (red above blue by about 7)
 put(10,20,[208,202,197],3);  // polar parchment
 put(20,30,[238,243,241]);    // polar sea
 put(30,40,[192,209,217]);    // icy sea
 put(40,50,[104,124,140]);    // open ocean
 put(50,60,[88,156,18]);      // painted green land
 const land=env.warmLand(d,W,H),at=x=>land[5*W+x];
 for(const x of [4,14,54])assert.equal(at(x),1,`land at ${x}`);
 for(const x of [24,34,44])assert.equal(at(x),0,`sea at ${x}`);
 assert.equal(land.slice(W,2*W).subarray(1,9).every(v=>v===1),true,'the grain leaves no holes in parchment');
}
console.log('Mold borders bend naturally within area, piece and claim limits; thin coastal strips join their nation; coarse coasts upscale smoothly; pale parchment reads as land.');
