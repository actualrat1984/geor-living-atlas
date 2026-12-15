// Private reading data never changes resolved source links or ownership.
const shelfKey='geor.atlas.shelf.1';
let shelf={stars:[],choices:[]},shelfStored=true,readScope='all',reviewFilter='open';
const issuesBySource=new Map(),linkCases=[];
const shelfId=r=>r.source+'|'+r.key;
function initShelf(){
 for(const d of docs)for(const [key,id]of Object.entries(d.links))if(id<0){
  const row={source:d.uid,key,missing:id===-1,n:linkCases.length};
  linkCases.push(row);issuesBySource.set(shelfId(row),row)
 }
 try{const data=JSON.parse(localStorage.getItem(shelfKey)||'null');if(data)shelf=checkShelf(data)}catch{shelfStored=false}
}
function checkShelf(data){
 const uid=s=>typeof s==='string'&&/^[a-f0-9]{16}$/.test(s);
 if(!data||!Array.isArray(data.stars)||!Array.isArray(data.choices)||!data.stars.every(uid)||
 !data.choices.every(r=>r&&uid(r.source)&&uid(r.dest)&&typeof r.key==='string'&&r.key.length>0&&r.key.length<512)||
 new Set(data.stars).size!==data.stars.length||new Set(data.choices.map(shelfId)).size!==data.choices.length)throw Error('Invalid reading data');
 return {stars:data.stars.slice(),choices:data.choices.map(({source,key,dest})=>({source,key,dest}))}
}
function saveShelf(){try{localStorage.setItem(shelfKey,JSON.stringify(shelf));shelfStored=true}catch{shelfStored=false}}
function mergeShelf(data,replace){
 shelf.stars=[...new Set([...shelf.stars,...data.stars])];
 const all=new Map(shelf.choices.map(r=>[shelfId(r),r]));
 for(const r of data.choices)if(replace||!all.has(shelfId(r)))all.set(shelfId(r),r);
 shelf.choices=[...all.values()];saveShelf()
}
const privateTarget=r=>byUid[shelf.choices.find(v=>shelfId(v)===shelfId(r))?.dest]??-1;
function unresolvedButton(d,key,title){
 const row=issuesBySource.get(d.uid+'|'+key),id=row?privateTarget(row):-1;
 const act=id>=0?'article':row?'caseFile':'query';
 return '<button class="jump" data-act="'+act+'" data-arg="'+esc(id>=0?id:row?row.n:key)+'">'+esc(title)+(id>=0?' ◇':' ?')+'</button>'
}
const pathBtn=i=>btn('article',docs[i].name,i,docs[i].path.replace(/^World\//,'').replace(/\.md$/,''));
function articleTools(i){
 const d=docs[i],list=Object.keys(d.links).map(k=>issuesBySource.get(d.uid+'|'+k)).filter(Boolean);
 const incoming=shelf.choices.filter(r=>r.dest===d.uid&&issuesBySource.has(shelfId(r)));
 return bar(btn('favorite',shelf.stars.includes(d.uid)?'★ Saved':'☆ Save article',i),btn('readingList','Reading list'))+
  (shelfStored?'':note('Session only. Export a full backup before closing.'))+
  summaryList('Review links in this article',list.map(row=>btn('caseFile',row.key,row.n,privateTarget(row)>=0?'◇ Local':row.missing?'Missing':'Ambiguous')))+
  summaryList('Personal backlinks',incoming.map(r=>pathBtn(byUid[r.source])))
}
views.readingList=()=>['Reading list',note('Saved articles and local link choices travel in full backups.')+
 (shelf.stars.length?shelf.stars.map(uid=>Object.hasOwn(byUid,uid)?pathBtn(byUid[uid]):note('Unavailable article · '+uid)).join(''):note('Use Save article inside a record.'))+
 btn('cases','Review links','',shelf.choices.length+' local choices')+btn('library','Search articles')+btn('backup','Backup & restore')];
views.cases=()=>['Link review',note('A choice applies to one link name in one source article. The private book stays intact.')+
 combo('reviewFilter','Show',[['open','Unreviewed'],['selected','My choices'],['missing','Missing targets'],['ambiguous','Ambiguous titles'],['all','All references']],reviewFilter)+
 '<input type="search" id="linkTerm" placeholder="Target or source path" aria-label="Filter links"><div id="caseRows"></div>',()=>{
 let limit=30;
 function show(){
  const term=normal($('linkTerm').value),resolved=new Set(shelf.choices.filter(r=>Object.hasOwn(byUid,r.dest)).map(shelfId));
  const found=linkCases.filter(r=>{
   const chosen=resolved.has(shelfId(r));
   return ({all:true,selected:chosen,open:!chosen,missing:r.missing,ambiguous:!r.missing})[reviewFilter]&&normal(r.key+' '+docs[byUid[r.source]].path).includes(term)
  });
  $('caseRows').innerHTML=note(found.length+' source links')+found.slice(0,limit).map(r=>btn('caseFile',r.key,r.n,docs[byUid[r.source]].name)).join('')+
   (found.length>limit?'<button class="wide" id="moreCases">Show more</button>':'');
  if($('moreCases'))$('moreCases').onclick=()=>{limit+=30;show()}
 }
 $('linkTerm').oninput=()=>{limit=30;show()};$('reviewFilter').onchange=e=>{reviewFilter=e.target.value;show()};show()
}];
views.caseFile=n=>{
 const r=linkCases[+n],i=byUid[r.source],d=docs[i],j=privateTarget(r);
 const passage=[...d.text.split('\n'),...Object.values(d.fields)].find(s=>s.includes('[['+r.key))||r.key;
 const pos=passage.indexOf('[['+r.key);
 return [r.key,note(r.missing?'No unique source file was found.':'Multiple articles share this title or alias.')+
  cap('Source')+pathBtn(i)+'<p class="quoteCase">'+esc(excerpt(passage.slice(Math.max(0,pos-130),pos+215)))+'</p>'+
  (j>=0?cap('Your choice')+pathBtn(j)+btn('unsetLink','Remove local choice',n):'')+
  cap('Choose a destination')+note('Open an article to inspect it. Choose Use here to apply it to this source only.')+
  inp('caseSearch','Search by title, alias or path',r.key,'search')+'<div id="destRows"></div>'+btn('cases','All source links'),()=>{
   function find(){
    const q=normal($('caseSearch').value);
    const ids=lookup(q).filter(k=>findIndex[k].name.includes(q)||findIndex[k].alt.includes(q));
    $('destRows').innerHTML=(ids.length>24?note('First 24 results. Type more to narrow the list.'):'')+
     (ids.slice(0,24).map(k=>'<div class="dest">'+pathBtn(k)+btn('useLink','Use here',n+':'+k)+'</div>').join('')||note('No matching title. Change the search or leave this link unresolved.'))
   }
   $('caseSearch').oninput=find;find()
  }]
};
Object.assign(actions,{
 favorite:i=>{const uid=docs[i].uid;shelf.stars=shelf.stars.includes(uid)?shelf.stars.filter(v=>v!==uid):[uid,...shelf.stars];saveShelf();refresh()},
 useLink:value=>{const [n,j]=value.split(':').map(Number),{source,key}=linkCases[n];mergeShelf({stars:[],choices:[{source,key,dest:docs[j].uid}]},true);refresh();panel.scrollTop=0},
 unsetLink:n=>{shelf.choices=shelf.choices.filter(r=>shelfId(r)!==shelfId(linkCases[n]));saveShelf();refresh()}
});
function shelfHit(i,q){
 const d=docs[i];let snippet='';
 if(q&&!findIndex[i].name.includes(q)){
  const line=[...Object.values(d.fields),...d.text.split('\n')].find(s=>normal(s).includes(q));
  if(line){const s=excerpt(line),at=normal(s).indexOf(q),start=Math.max(0,at-42);snippet='<small>'+esc((start?'…':'')+s.slice(start,start+138)+(s.length>start+138?'…':''))+'</small>'}
 }
 return '<button class="wide shelfRow" data-act="article" data-arg="'+i+'"><b>'+esc((shelf.stars.includes(d.uid)?'★ ':'')+d.name)+'</b><small>'+esc(dir(d))+'</small>'+snippet+'</button>'
}
