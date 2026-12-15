const sharp=require('sharp')
async function go(){
 const f=s=>sharp('app/data/'+s+'.webp').removeAlpha()
 for(const [k,im]of Object.entries({w:f('world'),c:f('central'),g:f('grimmel').resize(3674,4770,{fit:'fill'})})){
  require('fs').writeFileSync('build/'+k+'.rgb',await im.raw().toBuffer())
 }
}
go().catch(e=>{console.error(e);process.exit(1)})
