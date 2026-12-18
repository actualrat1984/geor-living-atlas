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
console.log('Molds keep the atlas borders and coasts as drawn.');
