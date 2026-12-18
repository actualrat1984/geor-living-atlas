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
// Molds carry the atlas borders as drawn: no generated frontier changes
assert.equal(typeof env.shapeFrontiers,'undefined');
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
console.log('Molds keep the atlas borders as drawn; only thin unowned coastal strips join their nation.');
