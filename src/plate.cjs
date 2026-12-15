const sharp=require('sharp'),fs=require('fs')
const read=s=>sharp(s).removeAlpha().raw().toBuffer()
async function render(){
 const [left,top,labels]=JSON.parse(fs.readFileSync('tiles/layout.json'))
 const w=7994-left,h=3997-top
 const [D,F,B,A]=await Promise.all(['dist','fills','borders','alpha'].map(s=>read('tiles/'+s+'.png')))
 const base=await sharp('cbase.png').extract({left,top,width:w,height:h}).removeAlpha().raw().toBuffer()
 const color=(x)=>Math.min(255,Math.max(0,x+.5))
 const ramp=x=>Math.min(1,Math.max(0,x))
 let seed=1733
 function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296-.5}
 function field(x,y){let z=Math.sin(x*1623.32+y*4915.43)*617.4;return z-Math.floor(z)-.5}
 function noise(x,y,dx,dy){
  x/=dx;y/=dy;let j=x|0,k=y|0,u=x-j,v=y-k
  return (1-u)*(1-v)*field(j,k)+u*(1-v)*field(j+1,k)+(1-u)*v*field(j,k+1)+u*v*field(j+1,k+1)
 }
 for(let y=0,p=0;y<h;y++)for(let x=0;x<w;x++,p+=3){
   const mix=A[p]/255;if(!mix)continue
   const land=A[p+2],d=D[p]/8,c=D[p+1]*.5,e=D[p+2]*.2
   const paper=land?rand()*6+noise(x,y,10,4)*7+noise(x,y,88,30)*7+noise(x,y,260,300)*12:noise(x,y,115,170)*3
   let border=land?(ramp((4.3-d)/2)*.76+.15*Math.exp(-d/8)):0
   let dark=ramp((7-e)/1.7),lavender=ramp((4.5-e)/2)
   if(c<7){dark*=c/7;lavender*=c/7}
   for(let i=0;i<3;i++){
    let v=F[p+i]+paper
    if(!land)v+=([31,3,0][i])*Math.exp(-c/47)
    v+=border*(B[p+i]-v)
    if(land)v*=1-A[p+1]/280
    v+=ramp((3-c)*.65)*.66*([90,70,44][i]-v)
    v+=dark*([50,27,56][i]-v)
    v+=lavender*([128,119,245][i]-v)
    base[p+i]=color(base[p+i]+mix*(v-base[p+i]))
   }
 }
 for(let [i,id,x,y,z] of labels){
  const {data,info}=await sharp('tiles/label'+i+'.png').greyscale().raw().toBuffer({resolveWithObject:true})
  let ww=Math.round(info.width*z),hh=Math.round(info.height*z)
  const mask=await sharp(data,{raw:{width:info.width,height:info.height,channels:1}}).resize(ww,hh,{fit:'fill'}).greyscale().raw().toBuffer()
  const ox=x-left-(ww>>1),oy=y-top-(hh>>1)
  for(let r=0;r<hh;r++)for(let j=0;j<ww;j++){
   let p=3*((r+oy)*w+ox+j)
   for(let k=0;k<3;k++)base[p+k]*=1-mask[r*ww+j]/255
  }
 }
 const raw={width:w,height:h,channels:3}
 await sharp(base,{raw}).resize(1800).png().toFile('plate.png')
 await sharp('cbase.png').composite([{input:base,raw,left,top}]).webp({quality:91,effort:4}).toFile('app/data/central.webp')
}
render().catch(e=>{console.error(e);process.exit(1)})
