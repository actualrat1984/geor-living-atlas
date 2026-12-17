// Portable build and test entry points. Keep the existing individual scripts usable.
const {spawnSync}=require('node:child_process');
const {mkdirSync,mkdtempSync}=require('node:fs');
const {tmpdir}=require('node:os');
const {join,resolve}=require('node:path');
const suite=process.argv[2];
if(!['pack','data','browser','all'].includes(suite))throw Error('Unknown test suite');
const python=process.env.PYTHON||(process.platform==='win32'?'py':'python3');
const html='Geor-Atlas-12.4.html';
process.env.PYTHONUTF8='1';
function run(command,...args){
 const result=spawnSync(command,args,{stdio:'inherit',cwd:resolve(__dirname,'..')});
 if(result.error)throw result.error;
 if(result.status!==0)process.exit(result.status||1)
}
run(python,'app/pack.py',html);
if(suite==='pack')process.exit(0);
run(python,'tests/release.py',html);
if(suite==='data'||suite==='all'){
 for(const name of ['geometry','world','timeline'])run(python,'tests/'+name+'.py')
}
if(suite==='data')process.exit(0);
const shots=process.env.ATLAS_SHOTS||mkdtempSync(join(tmpdir(),'geor-'));
mkdirSync(shots,{recursive:true});process.env.ATLAS_SHOTS=shots;
console.log('Preview directory',shots);
const scripts=suite==='browser'
 ?['native12','native-tools','native12-politics','native12-subdivisions-history','native13-terrain-places-projects','studio','studio-geometry','character','character-motion','usability','recovery','globe','horizon','owners','browser','workshop','history','transport','grimmel','walk-motion']
 :['render','living'];
for(const name of scripts)run(process.execPath,'tests/'+name+'.cjs')
