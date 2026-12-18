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
const shape=()=>{
 const owners=src.slice();
 env.shapeFrontiers(owners,w,h,[3720,1000,3960,1180],1,4,claims);
 return owners;
};
const out=shape();
assert.deepEqual(out,shape());
assert.notDeepEqual(out,src);
for(let i=0;i<src.length;i++){
 if(!src[i]||claims.grid[i]||src[i]>2)assert.equal(out[i],src[i]);
}
for(let k=1;k<=4;k++){
 const a=src.filter(v=>v===k).length,b=out.filter(v=>v===k).length;
 assert(Math.abs(a-b)<=a*.12);
 const connected=new Set([out.indexOf(k)]);
 for(const i of connected)for(const d of [1,-1,w,-w])if(out[i+d]===k)connected.add(i+d);
 assert.equal(connected.size,b);
}
const land=Uint8Array.from(src,v=>Number(v>0));
for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(x===4&&y>30&&y<90)land[at(x,y)]=1;
land[at(2,150)]=1; // offshore, truly unclaimed island
claims.grid[at(4,60)]=1; // explicit release
src[at(80,80)]=0; // inland neutral territory
env.trimCoastalBleed(land,src,w,h,2,claims);
assert.equal(land[at(4,40)],0);
for(const i of [at(5,40),at(4,60),at(2,150),at(80,80)])assert.equal(land[i],1);
console.log('Mold coast, island, corridor, enclave, claims, connectivity and area checks passed.');
