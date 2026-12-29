const cat=DATA.archive,sourceKeys=Object.keys(cat.sources),per={},used={},mediaFor={};
for(let k of ids){per[k]=[];mediaFor[k]=[];}
for(let r of cat.citations){per[r[0]].push(r);(used[r[1]]??=[]).push(r)}
for(let r of cat.media)for(let k of r[1])mediaFor[k].push(r);
const citeAt=(ns,loc)=>ns.map(n=>ref(n,loc||'')).join(''),act=(v,text,cl='')=>btn(text,'data-lib="'+esc(v)+'"',cl),tag=t=>'<span class="tag">'+esc(t)+'</span>',info=t=>'<p class="tiny">'+t+'</p>',jumpLib=(type,s)=>act(type,s,'link'),summaryKey=k=>[name(k),ident(k),...aliases(k)].join(' ');
function sourceFor(k){return DATA.prefs[k]?citeAt(...DATA.prefs[k]):isNew(k)?fref(k==='L3'?'LF2':'LF1'):ref(1,ident(k)+' · Name and family entries. Tree only — unverified.')}
function itemLinks(k){
 const n=per[k].length;
 return n?jumpLib('citations/'+k,'Bibliography · '+fmt(n)+' tree citation'+(n===1?'':'s')):''
}
function treeAttachments(k){
 const list=mediaFor[k];
 if(priv(k)||!list.length)return '';
 const entries=list.map(([id,,category,format,year])=>{
  const description=[category==='Other'?'Attachment':category,format.toUpperCase(),year||'Undated'].filter(Boolean).join(' · ');
  const locator='@'+id+'@';
  return '<li><span>'+esc(description)+'</span> <small>'+esc(locator)+' '+ref(1,locator+' · OBJE record linked to '+ident(k)+'. Tree only — unverified.')+'</small></li>'
 });
 return '<details class="treeAttachments"><summary>Tree attachments ('+fmt(list.length)+')</summary>'+info('Tree only — unverified. The export lists these attachments without the files. Categories are estimates based on titles. '+ref(1,ident(k)+' · linked OBJE records.'))+'<ul>'+entries.join('')+'</ul></details>'
}
function profileLinks(k){
 if(priv(k))return '';
 let local=uniq([...U[k],...O[k]].map(a=>a[0]).filter(id=>id.startsWith('LF')));
 return '<div class="links profilelinks">'+jumpLib('page/'+k,'Life & records →')+itemLinks(k)+(P[k][3]?.some(a=>a[2])||DATA.addPlaces.some(a=>a[1]===k)?btn('Map →','data-mapkey="'+k+'"','link'):'')+(DATA.audit.some(r=>r[1].includes(k))?jumpLib('audit/'+k,'Review flags'):'')+local.map(id=>jumpLib('families/'+id,'Evidence · '+id)).join('')+'</div>'+treeAttachments(k)
}
function bio(k){
 if(priv(k))return info('Identity withheld. Use the tree to see links. '+ref(1));
 let source=sourceFor(k),records=P[k][3],rows=records.filter(a=>a[1]||a[2]).slice().sort((a,b)=>num(a[1])-num(b[1])),v=t=>rows.find(a=>a[0]===t),describe=([t,d,p])=>esc((d||'')+(p?(d?' · ':'')+p:'')),birth=v('BIRT'),death=v('DEAT'),rs=rows.filter(a=>a[0]==='RESI'&&a[2]),parents=uniq(U[k].flatMap(f=>f[1].filter(Boolean))),partners=uniq(O[k].flatMap(f=>f[1].filter(a=>a&&a!==k))),children=uniq(O[k].flatMap(f=>f[2].map(a=>a[0])));
 let line=(word,ks)=>ks.length?'<div><b>'+word+'</b> '+ks.map(a=>person(a)).join(', ')+'</div>':'';
 let lives=(birth?'<div><b>Birth</b> '+describe(birth)+'</div>':'')+(death?'<div><b>Death</b> '+describe(death)+'</div>':'')+(rs.length?'<div><b>Residences</b> '+[...new Set(rs.map(describe))].join(' &nbsp;→&nbsp; ')+'</div>':'');
 return '<div class="life">'+(lives||(!rows.length?'No dated personal events on file.':'<div>'+rows.slice(0,2).map(r=>esc(label[r[0]]||r[0])+' · '+describe(r)).join('<br>')+'</div>'))+line('Listed parents',parents)+line('Partners',partners)+line('Children',children)+'<div>'+uniq([...U[k],...O[k]]).map(f=>esc(f[0])+' '+fref(f[0])).join(' · ')+'</div></div>'
}
function lifePage(k){
 let entries=(P[k][3]||[]).map(([t,d,p])=>[d,(label[t]||t)+(p?' · '+p:''),ref(1,ident(k)+' · '+t+' '+d+' '+p)]);if(isNew(k))entries=[];
 for(let [id,,,ev]of O[k])if(!id.startsWith('L'))for(let [t,d,p]of ev)entries.push([d,(label[t]||t)+' · '+id+' '+p,fref(id)]);
 for(let [d,t,ns,loc]of extra[k]||[])entries.push([d,t,citeAt(ns,loc)]);
 let imgs=images.map((a,i)=>picturePeople[i].includes(k)?imButton(i,'mini'):'').join(''),chap=stories.filter(s=>s.ids.includes(k)).map(s=>stlink(s.id,esc(s.title))).join('');
 const chronology=entries.sort((a,b)=>num(a[0])-num(b[0])).map(([d,t,r])=>'<div class="lifeEvent">'+tag(d||'Undated')+'<div>'+esc(t)+' '+r+'</div></div>').join('');
 const families=uniq([...parents(k),...unions(k)].map(([id])=>id)).map(id=>jumpLib('families/'+id,'Family '+id)).join('');
 const links=itemLinks(k)+families;
 return '<article class="article"><div class="eyebrow">Family profile · '+ident(k)+'</div><h1>'+esc(name(k))+' '+sourceFor(k)+'</h1>'+
  '<div class="profileTreeLink">'+person(k,'View in tree →')+'</div>'+bio(k)+
  '<h2>Chronology</h2>'+(chronology||info('No shareable event recorded.'))+(isNew(k)?'':info('Tree only — unverified. Ancestry.com family tree '+ref(1,ident(k))))+
  (imgs||chap||links||mediaFor[k].length?'<h2>Related records and stories</h2>':'')+
  (imgs?'<div class="thumbs">'+imgs+'</div>':'')+(chap?'<div class="links">'+chap+'</div>':'')+
  (links?'<div class="links">'+links+'</div>':'')+treeAttachments(k)+'</article>'
}
const households=F.slice().sort((a,b)=>{
 const first=f=>f[1].find(k=>k&&!priv(k))||f[2].find(([k])=>!priv(k))?.[0];
 let a1=first(a),b1=first(b);return !a1||!b1?+!!b1-+!!a1:ordkeys[a1].localeCompare(ordkeys[b1])
});
function familyText(f){
 if(!f[0].startsWith('LF')){
  let [id,pp,cc,ev]=f;
  let adults=pp.filter(Boolean).map(k=>person(k)).join(' &amp; ')||'Parents unrecorded';
  let dates=ev.map(([t,d,p])=>esc([label[t]||t,d,p].filter(Boolean).join(' · '))).join('<br>');
  let kids=cc.map(([k,...types])=>person(k)+(types.some(Boolean)?' ('+types.map((r,j)=>r?esc(r)+(pp[j]?' · '+esc(name(pp[j])):''):'').filter(Boolean).join(', ')+')':'')).join(', ');
  return '<article class="item"><div>'+tag(id)+info('Tree only — unverified. '+fref(id))+'</div><div><h3>'+adults+'</h3>'+info(dates)+(kids?'<div class="life"><b>Children</b> '+kids+'</div>':'')+'</div></article>'
 }
 let [id,pp,cc,ev]=f,[ns,loc,why]=DATA.fproof[id]||[[],id,id==='LF1'?'The license identifies both parents of the groom. The census and newspaper help distinguish the two Williams.':'Two censuses independently report three children born. The local anonymous profile records the additional maternal relationship only.'];
 return '<article class="item"><div>'+tag(id)+'<div>'+fref(id)+'</div>'+info(esc(loc))+'</div><div><h3>'+pp.filter(Boolean).map(a=>person(a)).join(' &amp; ')+'</h3>'+info(esc(ev.map(a=>a.slice(1).filter(Boolean).join(' · ')).join(' / ')))+(DATA.joins[id]?info('Additional children of '+DATA.joins[id]+' · same couple. '+fref(DATA.joins[id])):'')+(cc.length?'<div class="life"><b>Children</b> '+cc.map(([k])=>person(k)+' '+sourceFor(k)).join(', ')+'</div>':'')+'<p>'+rich(why)+' '+fref(id)+'</p>'+(!ns.length?btn('Full proof →','data-jump="proof"','link'):'')+'</div></article>'
}
function citeText([k,s,field,loc,rec]){
 let [t,a,p,db,c]=cat.sources[s];
 return '<article class="item"><div>'+tag(c)+'<div>'+person(k)+'</div>'+info(esc(field.split(', ').map(t=>label[t]||t).join(' · '))+' '+ref(1,ident(k)+' · '+field+' · @'+s+'@'))+'</div><div><h3>'+esc(t)+'</h3><p>'+esc([loc,db?'collection '+db:'',rec?'record '+rec:''].filter(Boolean).join(' · '))+'</p>'+jumpLib('sources/'+s,'Tree source · '+esc(s))+'</div></article>'
}
function sourceText(s){
 let [t,a,p,db,c]=cat.sources[s],n=used[s]?.length||0;
 return '<article class="bibEntry"><div>'+tag(c+' · '+s)+'</div><p class="hanging">'+(a?esc(a.replace(/\.$/,'')+'. '):'')+'<i>'+esc(t)+'</i>. '+(p?esc(p.replace(/\.$/,'')+'. '):'')+(db?'Collection '+esc(db)+'. ':'')+'Ong Family History Tree, source @'+esc(s)+'@. '+ref(1,'@'+s+'@ · TITL, AUTH, PUBL and collection fields')+'</p>'+(n?jumpLib('bySource/'+s,'See '+fmt(n)+' linked citation'+(n===1?'':'s')+' →'):info('No publishable reference linked.'))+'</article>'
}
function filterSwitch(prefix){
 return btn('<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 6h3m5 0h8M2 14h8m5 0h3"/><circle cx="7.5" cy="6" r="2.35"/><circle cx="12.5" cy="14" r="2.35"/></svg>Filters<span id="'+prefix+'Count" hidden></span>','id="'+prefix+'Toggle" aria-controls="'+prefix+'More" aria-expanded="false"','filterSwitch')
}
function bindFilter(p,stay=false,save=()=>{}){
 let key=$(p+'Toggle'),more=$(p+'More');
 function show(b){more.hidden=!b;key.setAttribute('aria-expanded',b)}
 show(stay);key.onclick=()=>{show(more.hidden);save()};
 more.onkeydown=e=>{if(e.key==='Escape'){show(false);key.focus();save()}}
}
function updateFilter(p,n){let el=$(p+'Count');el.hidden=!n;el.textContent=n||''}
function grid(host,arr,words,render,kinds=null,seed='',n=32){
 let tags=kinds?uniq(arr.map(kinds).filter(Boolean)).sort():[];
 let mode=state.collection;
 let people=['people','surname'].includes(mode),advanced=people&&mode!=='surname'&&!state.target;
 let placeholder={people:'Search by name, year, place or ID',surname:'Search this family',families:'Search relatives or family IDs',bib:'Search works, authors or note numbers',audit:'Search names or family IDs',citations:'Search names, titles, places or IDs',bySource:'Search within this source',sources:'Search titles or source IDs'}[mode]||'Search this list';
 let kind=kinds?'<select class="filterK" aria-label="Filter by category"><option value="">All categories</option>'+tags.map(t=>'<option>'+esc(t)+'</option>').join('')+'</select>':'';
 let names=advanced?uniq(arr.map(k=>P[k][1]).filter(Boolean)).sort((a,b)=>a.localeCompare(b)):[];
 let extra=advanced?'<div id="peopleMore" class="advanced" hidden><label>Surname<select id="nameOnly"><option value="">All surnames</option>'+names.map(t=>'<option value="'+esc(t)+'">'+esc(t)+'</option>').join('')+'</select></label><label>Category'+kind+'</label>'+btn('Clear filters','id="clearPeople"','link')+'</div>':'';
 host.innerHTML='<div class="filters"><input class="filterQ" aria-label="'+placeholder+'" placeholder="'+placeholder+'" type="search">'+(advanced?filterSwitch('people'):kind)+'</div>'+extra+'<div class="listCount tiny" role="status"></div><div class="pageData"></div><div class="pageNav"></div>';
 let q=host.querySelector('.filterQ'),f=host.querySelector('.filterK'),surname=host.querySelector('#nameOnly'),nav=host.querySelector('.pageNav'),dest=host.querySelector('.pageData'),count=host.querySelector('.listCount'),idx=0,rows=arr,wordsCache;
 let saved=state.listState?.collection===mode&&state.listState?.target===state.target?state.listState:null;
 const remember=()=>{state.listState={collection:mode,target:state.target,q:q.value,f:f?.value||'',surname:surname?.value||'',open:advanced&&!$('peopleMore').hidden,idx};if(mode==='people')registerFilters=state.listState};
 function draw(){
  let start=idx*n,totalPages=Math.ceil(rows.length/n);
  count.textContent=rows.length?(rows.length<=n?fmt(rows.length)+(rows.length===1?' result':' results'):fmt(start+1)+'–'+fmt(Math.min(rows.length,start+n))+' of '+fmt(rows.length)):'No matches. Try a different search or clear the filters.';
  if(surname?.value)count.textContent+=' · '+surname.value;
  nav.hidden=totalPages<=1;
  if(!nav.hidden){
   nav.innerHTML=btn('← Previous','aria-label="Previous page" '+(!idx?'disabled':''),'link')+'<span class="tiny">Page '+fmt(idx+1)+' of '+fmt(totalPages)+'</span>'+btn('Next →','aria-label="Next page" '+(start+n>=rows.length?'disabled':''),'link');
   [...nav.querySelectorAll('button')].forEach((b,i)=>b.onclick=()=>{
    idx+=i?1:-1;remember();draw();host.scrollIntoView({block:'start'});
    count.tabIndex=-1;count.focus({preventScroll:true})
   })
  }
  dest.innerHTML=rows.slice(start,start+n).map(render).join('');
  if(advanced)updateFilter('people',[f.value,surname.value].filter(Boolean).length)
 }
 function filter(restore=false){
  let term=norm(q.value);
  if(term&&!wordsCache)wordsCache=arr.map(r=>norm(words(r)));
  rows=arr.filter((r,i)=>(!surname?.value||P[r][1]===surname.value)&&(!f?.value||kinds(r)===f.value)&&(!term||match(wordsCache[i],term)));
  idx=restore&&saved?.idx&&saved.idx*n<rows.length?saved.idx:0;remember();draw()
 }
 q.value=saved?.q??seed;
 q.oninput=()=>filter();
 if(f){f.value=saved?.f||'';f.onchange=()=>filter()}
 if(advanced){
  surname.value=saved?.surname||'';surname.onchange=()=>filter();
  bindFilter('people',saved?.open||false,remember);
  $('clearPeople').onclick=()=>{surname.value='';f.value='';filter()}
 }
 filter(true)
}
const scopeLine=(target,text)=>'<div class="scopeLine"><span>'+text+'</span>'+jumpLib(target,'Show all ×')+'</div>';
function registerPage(){
 let host=$('register'),mode=state.collection||'people',k=state.target||'',h='';if(mode==='page'){host.innerHTML=lifePage(k);return}
 if(mode==='audit'){
 host.innerHTML='<h1>Tree checks</h1><p class="intro">These automatic checks flag records for review. '+ref(1)+'</p>'+(k?scopeLine('audit',person(k)):'')+'<div id="auditHost"></div><details class="indexNote"><summary>How were these records flagged?</summary><p>Several flags can arise from one mistaken field. The original records remain intact. The screen uses single unqualified years. It flags conflicting years, births more than one calendar year after a parent’s death, parental or marriage age gaps below 12, maternal gaps over 55, marriages after death, lifespan gaps over 111 and matching names with identical birth and death years. A match alone cannot establish identity. '+ref(1)+'</p></details>';
 return grid($('auditHost'),DATA.audit.filter(r=>!k||r[1].includes(k)),r=>r.flat().join(' ')+' '+r[1].map(summaryKey).join(' '),([t,kk,why,f])=>'<article class="item"><div>'+tag(t)+' '+esc(f)+'</div><div><div class="links">'+kk.map(i=>person(i)).join('')+'</div><p>'+esc(why)+' '+ref(1,kk.map(ident).join(' and ')+' '+f+' · '+why)+'</p></div></article>',r=>r[0])
 }
 let title=mode==='families'?'Family evidence':'Family register';
 let desc={
  people:'Search all '+fmt(ids.length)+' profiles, including alternate names. '+refs([1,2]),
  surname:'Profiles with this recorded surname. '+refs([1,2]),
  families:'A record can name two parents without establishing a marriage. '+ref(2)
 }[mode];
 host.innerHTML='<h1>'+title+'</h1><p class="intro">'+desc+'</p><div id="listContext"></div><div id="listHost"></div>';
 let box=$('listHost'),context=$('listContext');
 if(k&&mode==='families')context.innerHTML=scopeLine('families','Family '+esc(k));
 if(mode==='families')return grid(box,k?F.filter(f=>f[0]===k):households,f=>f[0]+' '+[...f[1],...f[2].map(c=>c[0])].filter(Boolean).map(summaryKey).join(' ')+' '+(DATA.fproof[f[0]]||[]).join(' '),familyText,null,'',18);
 let arr=ids.filter(i=>mode==='surname'?P[i][1]===k:true).sort((a,b)=>+priv(a)-+priv(b)||+(!/[a-z]/i.test(name(a)))-+(!/[a-z]/i.test(name(b))));
 if(mode==='surname')context.innerHTML=scopeLine('people',esc(k));
 grid(box,arr,i=>index[i],i=>'<article class="item"><div><div>'+person(i)+' '+sourceFor(i)+'</div>'+info(esc(span(i))+' · '+ident(i))+'</div><div>'+bio(i)+'<div class="links">'+(!priv(i)?jumpLib('page/'+i,'Life & records →'):'')+'</div></div></article>',i=>priv(i)?'Private profile':mediaFor[i].length?'With attachment references':per[i].length?'With tree citations only':'Without catalog entries', '',24)
}
// Each view has a single owner. A link from a profile can filter citations
// without exposing an unrelated directory or changing the parent tab.
let registerFilters=null;
function openCollection(m,k=''){
 let page=Object.hasOwn(bibLabels,m)||m==='bySource'?'bibliography':'register';
 if(page===state.page&&state.collection===m&&state.target===k){
  closeArchive();close();scrollTo(0,0);return
 }
 go(page,{collection:m,target:k,listState:m==='people'&&!k?registerFilters:null})
}
function bibliography(){
 const host=$('bibliography'),mode=state.collection||'bib',k=state.target||'';
 const selection=mode==='bySource'?'citations':mode;
 const intro={
  bib:'Select a note number to see the exact page, image or record consulted.',
  notes:'Each note gives the source, the location and what could be examined.',
  citations:'Tree only — unverified. Each entry links a person to a source in the Ancestry.com tree. '+ref(1),
  sources:'Tree only — unverified. Repeated titles can have different source IDs. '+ref(1)
 }[selection];
 host.innerHTML='<div class="row pageTitle"><h1>Bibliography</h1><select id="bibView" aria-label="Bibliography view">'+
  Object.entries(bibLabels).map(([key,t])=>'<option value="'+key+'"'+(selection===key?' selected':'')+'>'+t+'</option>').join('')+
  '</select></div><p class="intro">'+intro+'</p><div id="bibContext"></div><div id="bibList"></div>';
 const box=$('bibList'),context=$('bibContext');
 $('bibView').onchange=e=>{openCollection(e.target.value);$('bibView').focus({preventScroll:true})};
 if(mode==='notes'){
  box.innerHTML='<div class="filters"><input id="sq" type="search" aria-label="Search numbered notes" placeholder="Search notes by number, place or keyword"></div><div class="listCount tiny" role="status"></div><div id="sourceList">'+notes.map((_,i)=>noteBody(i+1,'',true)).join('')+'</div>';
  const input=$('sq'),list=$$('#sourceList .snote'),terms=notes.map(row=>norm(row.join(' ')));
  input.value=state.listState?.q||'';
  input.oninput=()=>{
   let q=norm(input.value),n=0;
   state.listState={collection:mode,target:'',q:input.value};
   list.forEach((row,i)=>{row.hidden=/^\d+$/.test(q)?i+1!==+q:!match(terms[i],q);if(!row.hidden)n++});
   box.querySelector('.listCount').textContent=n?fmt(n)+' of '+fmt(notes.length)+' notes':'No matching notes.'
  };
  input.oninput();return
 }
 if(mode==='bib'){
  host.insertAdjacentHTML('beforeend','<details class="indexNote"><summary>Scope of this bibliography</summary><p>The entries distinguish works examined, finding aids and unresolved leads. Online resources were consulted or attempted on 28 December 2026. Several notes from one book share a single origin. The tree source list preserves the original IDs and includes unexamined sources.</p></details>');
  return grid(box,DATA.bib,([section,text,ns])=>[section,text,...ns,...ns.flatMap(n=>notes[n-1])].join(' '),([section,text,ns])=>'<article class="bibEntry">'+tag(section)+'<p class="hanging">'+rich(text)+'</p>'+info('Notes &nbsp; '+refs(ns))+'<details><summary>Locations and access · '+ns.length+'</summary>'+ns.map(n=>'<p class="bdetail">'+ref(n)+' '+esc(notes[n-1][1])+' <i>'+esc(notes[n-1][3])+'</i> '+(notes[n-1][2]?srclink(notes[n-1][2],'Digital source ↗'):'')+'</p>').join('')+'</details></article>',r=>r[0],'',100)
 }
 host.insertAdjacentHTML('beforeend','<details class="indexNote"><summary>About these entries</summary><p>Categories follow the source titles. These references record what the tree lists. Independent verification requires checking the underlying records. '+ref(1)+'</p></details>');
 if(selection==='citations'){
  const scoped=mode==='bySource';
  if(k)context.innerHTML=scopeLine('citations',esc(scoped?cat.sources[k][0]:name(k)+' · '+span(k)));
  return grid(box,scoped?used[k]||[]:k?per[k]:cat.citations,r=>summaryKey(r[0])+' '+r.join(' ')+' '+cat.sources[r[1]].join(' ')+' '+r[2].split(', ').map(t=>label[t]||t).join(' '),citeText,r=>cat.sources[r[1]][4])
 }
 if(k)context.innerHTML=scopeLine('sources','Source '+esc(k));
 const keys=k?[k]:sourceKeys.slice().sort((a,b)=>cat.sources[a][0].localeCompare(cat.sources[b][0]));
 grid(box,keys,s=>s+' '+cat.sources[s].join(' '),sourceText,s=>cat.sources[s][4])
}
document.addEventListener('click',ev=>{
 let mk=ev.target.closest('[data-mapkey]')?.dataset.mapkey;
 if(mk){go('places');$('om-clear').click();$('om-query').value=ident(mk);$('om-query').oninput();return}
 let t=ev.target.closest('button[data-lib]');if(!t)return;
 let [m,...rest]=t.dataset.lib.split('/');openCollection(m,rest.join('/'))
});
