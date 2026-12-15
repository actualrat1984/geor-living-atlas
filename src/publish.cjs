const fs=require('fs'),sharp=require('sharp')
const root='app/compiled/',w=13440,h=9600,grid=require('../build/grid.json');
const open=(s,width=w,height=h)=>sharp(fs.readFileSync('build/'+s+'.rgb'),{raw:{width,height,channels:3},limitInputPixels:false});
const world=open('base',8000,4000)
async function go(){
 const art=open('art'),plain=open('plain')
 await art.clone().resize(1512).jpeg({quality:93}).toFile('build/look.jpg')
 for(const [file,left,top,width,height,n]of [
  ['empire',6730,4240,4200,2940,1260],['venner',5300,5180,2700,1760,1030],['north',6150,1570,3320,1220,1130],['west',2050,2640,2260,3630,730],['east',9970,1940,2250,2510,735],['south',7420,6550,3400,2770,940]
 ])await art.clone().extract({left,top,width,height}).resize(n).jpeg({quality:95}).toFile('build/'+file+'.jpg')
 if(process.argv.includes('look'))return
 await plain.clone().resize(5040,3600).webp({quality:93,effort:4}).toFile(root+'political.webp')
 const map=await plain.clone().resize(Math.round(grid.sx*w),Math.round(grid.sy*h),{fit:'fill'}).png().toBuffer()
 await world.composite([{input:map,left:Math.round(grid.x),top:Math.round(grid.y)}]).webp({quality:92,effort:4}).toFile(root+'planet.webp')
 await art.clone().resize(3360,2400).webp({quality:89,effort:4}).toFile(root+'atlas.webp')
 const tiles=root+'tiles/'
 fs.mkdirSync(tiles,{recursive:true})
 for(let y=0;y<8;y++)for(let a=0;a<10;a+=5){
  await Promise.all(Array.from({length:5},(_,i)=>{
   const x=a+i
   const left=Math.max(0,x*1344-4),top=Math.max(0,y*1200-4)
   return art.clone().extract({left,top,width:Math.min(w,(x+1)*1344+4)-left,height:Math.min(h,(y+1)*1200+4)-top}).webp({quality:93,effort:4}).toFile(tiles+x+'-'+y+'.webp')
  }))
 }
 await art.webp({quality:94,effort:4}).toFile('build/Erisdar.webp')
}
go().catch(e=>{console.error(e);process.exit(1)})
