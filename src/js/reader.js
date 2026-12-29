const storiesById=Object.fromEntries(stories.map(s=>[s.id,s]));
const contents=stories;
const chapter=s=>String(contents.indexOf(s)+1).padStart(2,'0');
const pic=(i,cl='')=>'<img class="'+cl+'" alt="'+esc(images[i].title)+'" src="'+images[i].src+'" width="'+images[i].width+'" height="'+images[i].height+'">';
const imButton=(i,cl='')=>btn(pic(i),'data-art="'+i+'" aria-label="Inspect '+esc(images[i].title)+'"',cl);
const picturePeople=[[JA],[JA,'42250189619'],[JA,AN],[AN,JA,'42254239747'],[JA],[AN,'42254239747','160102876694','160102876693'],['42491208216',KI],[KI],['160102876694','160102876693'],['L1','L2',WI],['160038982251','42457220627','162180873462'],['160038982251','42457220627','162180873441'],['42457220623','42457220627'],['42457220627','42457220623'],['42457220627','160038982251','162180873441','162180873462']].concat(images.slice(15).map(a=>a.keys));
function thumbs(k){
 let p=images.map((a,i)=>picturePeople[i].includes(k)?imButton(i,'mini'):'').join('');
 return p?'<div class="thumbs">'+p+'</div>':''
}
const storyThumb=s=>s.im===null?'':imButton(s.im,'tile');
function fig(i){
 let a=images[i];return '<figure>'+imButton(i,'platebtn')+'<figcaption><b>'+esc(a.year)+' · '+esc(a.title)+'</b> '+esc(a.desc)+' '+refs(a.ns)+' '+btn('Inspect the record →','data-art="'+i+'"','link')+'</figcaption></figure>'
}
function prose(b){return b.startsWith('#')?'<h3>'+rich(b.slice(1))+'</h3>':b.startsWith('@')?fig(+b.slice(1)):'<p>'+rich(b)+'</p>'}
function showStories(id){
 let s=storiesById[id];
 if(!s){
  const entry=t=>'<article class="chapterEntry"><span class="chapterNo">'+chapter(t)+'</span><div><span class="when">'+esc(t.when)+'</span><h3>'+stlink(t.id,esc(t.title))+'</h3><p>'+rich(t.blurb)+'</p></div>'+storyThumb(t)+'</article>';
  $('stories').innerHTML='<div class="chapterHead"><h1>Family stories</h1><span>'+contents.length+' chapters</span></div><div class="storyPart">'+contents.map(entry).join('')+'</div>';
  return
 }
 let j=contents.indexOf(s);
 $('stories').innerHTML='<article class="article"><div class="row storyTop">'+stlink('','← All stories')+'<span class="tag">Chapter '+chapter(s)+' of '+contents.length+'</span></div><h1>'+esc(s.title)+'</h1><div class="when">'+esc(s.when)+'</div><p class="deck">'+rich(s.blurb)+'</p>'+s.body.map(prose).join('')+'<div class="jump"><span class="tag">In the tree</span>'+s.ids.map(k=>person(k)).join('')+'</div><div class="rule chapterEnd">'+(j?stlink(contents[j-1].id,'← Previous'):stlink('','All stories'))+(j+1<contents.length?stlink(contents[j+1].id,'Next · '+esc(contents[j+1].title)+' →'):stlink('','All stories →'))+'</div></article>'
}
function discovery(){
 let q=norm($('dq').value),c=$('kind').value;
 let matches=findings.map(([kind,title,k,st,t],i)=>{if(c&&kind!==c||!match(norm([kind,title,name(k),...aliases(k),storiesById[st]?.title||"",ident(k),t].join(' ')),q))return '';
 return '<article class="item"><div><span class="tag">'+String(i+1).padStart(2,'0')+' · '+esc(kind)+'</span><small>'+person(k)+'</small></div><div><h3>'+esc(title)+'</h3><p>'+rich(t)+'</p>'+(st?stlink(st):jumpLib('page/'+k,'Life & records →'))+(kind==='Supported link'?btn('Relationship evidence','data-jump="proof"','link'):'')+'</div></article>'}).filter(Boolean);
 $('results').innerHTML='<div class="tiny" role="status">'+matches.length+' of '+findings.length+' entries '+ref(2)+'</div>'+matches.join('')
}
$('kind').innerHTML='<option value="">All findings</option>'+uniq(findings.map(x=>x[0])).map(t=>'<option>'+t+'</option>').join('');
$('kind').onchange=$('dq').oninput=discovery;
function research(){
 if($('researchSection')){$('researchSection').value='';return}
 let sections=[['scope','Scope & counts'],['proof','Relationship evidence'],['log','Research log'],['next','Next five searches']];
 let hd=i=>'<h2 id="'+sections[i][0]+'">'+sections[i][1]+'</h2>';
 $('research').innerHTML='<div class="row pageTitle"><h1>Research notes</h1><select id="researchSection" aria-label="Jump to a research section"><option value="">Jump to section…</option>'+sections.map(([id,t])=>'<option value="'+id+'">'+t+'</option>').join('')+'</select></div><div class="researchgrid"><div>'+hd(0)+scope.map(prose).join('')+hd(1)+act('families','Browse household proofs →')+proof.map(prose).join('')+pagebtn('discover','Open the discovery index →')+hd(2)+'<p>Searches and image readings on 28 December 2026. Open a row for results, record coverage and limits.</p>'+log.map(([repo,t,result])=>'<details><summary>'+esc(repo)+'</summary><p class="quiet">'+rich(t)+'</p><p>'+rich(result)+'</p></details>').join('')+hd(3)+'<ol>'+next.map(t=>'<li>'+rich(t)+'</li>').join('')+'</ol></div></div>';
 $('researchSection').onchange=e=>{if(e.target.value){push();$(e.target.value).scrollIntoView();e.target.value=''}};
}
let listMode=false,artQuery='',plateOnly=false;
function artifacts(){
 let host=$('artifacts');host.innerHTML='<div class="row pageTitle"><h1>Artifacts</h1><div class="seg" role="group" aria-label="Artifact view">'+btn('Gallery','data-artmode="0" aria-pressed="'+(!listMode)+'"',listMode?'':'on')+btn('Index','data-artmode="1" aria-pressed="'+listMode+'"',listMode?'on':'')+'</div></div><div class="filters"><input type="search" id="artq" placeholder="Search images, names or dates" aria-label="Search the gallery"><select id="plates" aria-label="Image collection"><option value="">All images</option><option value="1">Ong family portraits</option></select></div><div id="artCount" class="tiny" role="status"></div><div id="artItems" class="'+(listMode?'artlist':'gallery')+'"></div>';
 $('artq').value=artQuery;$('plates').value=plateOnly?'1':'';
 function refresh(){artQuery=$('artq').value;plateOnly=!!$('plates').value;let q=norm(artQuery),rows=images.map((a,i)=>plateOnly&&!a.plate||!match(norm([a.title,a.year,a.desc,a.read,...picturePeople[i].map(summaryKey)].join(' ')),q)?'':'<figure>'+imButton(i,'tile'+(a.plate?' portrait':''))+'<figcaption><span class="tag">'+String(i+1).padStart(2,'0')+' &nbsp; · &nbsp; '+esc(a.year)+'</span>'+btn(esc(a.title),'data-art="'+i+'"','arttitle')+' '+refs(a.ns)+(listMode?'<p>'+esc(a.desc)+'</p>'+picturePeople[i].map(k=>person(k)).join(' '):'')+'</figcaption></figure>').filter(Boolean);
 $('artCount').textContent=rows.length+' of '+images.length+' images';$('artItems').innerHTML=rows.join('')}
 $('artq').oninput=$('plates').onchange=refresh;refresh()
}
let artIndex=0,zoomArt=1,isDetail=false;
function viewArt(i){
 artIndex=(i+images.length)%images.length;zoomArt=1;isDetail=false;
 let a=images[artIndex],dlg=$('viewer'),[x,y,w,h]=a.crop;
 dlg.innerHTML='<div class="arthead">'+btn('←','id="artPrev" aria-label="Previous document"')+'<span>'+(artIndex+1)+' / '+images.length+'</span>'+btn('→','id="artNext" aria-label="Next document"')+'<div class="arttools">'+btn('Full image','id="artFull"')+btn('Detail','id="artDetail"')+btn('−','id="artOut" aria-label="Zoom document out"')+btn('+','id="artIn" aria-label="Zoom document in"')+'</div>'+btn('Close ×','id="artClose"')+'</div><div class="spread"><div class="artcanvas" id="artcanvas" tabindex="0" aria-label="Document image, scroll to pan when enlarged"><div id="artmount">'+pic(artIndex)+'<button id="artmark" aria-label="Magnify highlighted area" title="Magnify selected detail" style="left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%"></button></div></div><div class="readingpane"><span class="tag">'+esc(a.year)+' · Document '+(artIndex+1)+'</span><h2>'+esc(a.title)+'</h2><div class="tag">Selected reading</div><blockquote>'+esc(a.read)+'</blockquote><div class="tag">Interpretation</div><p>'+esc(a.desc)+' '+refs(a.ns)+'</p><div class="tag">Related profiles</div><div class="links">'+picturePeople[artIndex].map(k=>person(k)).join('')+'</div><div class="tag">Credit &amp; location</div><p class="tiny">'+esc(a.cite)+'</p>'+srclink(a.url,'Open source ↗')+'</div></div>';
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
 $('artClose').onclick=()=>dlg.close();$('artPrev').onclick=()=>viewArt(artIndex-1);$('artNext').onclick=()=>viewArt(artIndex+1);
 $('artDetail').onclick=$('artmark').onclick=()=>{isDetail=true;zoomArt=1;sizeArt()};$('artFull').onclick=()=>{isDetail=false;zoomArt=1;sizeArt()};
 $('artIn').onclick=()=>{zoomArt=Math.min(zoomArt*1.5,12);sizeArt()};$('artOut').onclick=()=>{zoomArt=Math.max(zoomArt/1.5,.5);sizeArt()};sizeArt();$('artClose').focus({preventScroll:true})
}
function sizeArt(){
 if(!$('viewer').open)return;
 let a=images[artIndex],c=$('artcanvas'),m=$('artmount'),[x,y,w,h]=a.crop;
 let scale=Math.min((c.clientWidth-26)/(a.width*(isDetail?w/100:1)),(c.clientHeight-26)/(a.height*(isDetail?h/100:1)))*zoomArt;
 let width=scale*a.width,height=scale*a.height;
 m.style.cssText='width:'+width+'px;height:'+height+'px;margin:'+Math.max(0,(c.clientHeight-height)/2)+'px auto';
 $('artmark').hidden=isDetail;$('artDetail').classList.toggle('on',isDetail);$('artFull').classList.toggle('on',!isDetail);
 c.scrollLeft=width*(isDetail?(x+w/2)/100:.5)-c.clientWidth/2;c.scrollTop=height*(isDetail?(y+h/2)/100:.5)-c.clientHeight/2
}
window.addEventListener('resize',sizeArt);
$('viewer').addEventListener('keydown',e=>{if(e.target.id!=='artcanvas'&&['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();viewArt(artIndex+(e.key==='ArrowRight'?1:-1))}});
document.addEventListener('click',e=>{let d=e.target.closest('button')?.dataset;if(!d)return;if(d.art!==undefined)viewArt(+d.art);if(d.artmode!==undefined){listMode=!!+d.artmode;artifacts();document.querySelector('[data-artmode="'+d.artmode+'"]').focus({preventScroll:true})}});
let eventsCache,timeLimit=60;
function allEvents(){
 if(eventsCache)return eventsCache;
 let list=[],shared=new Map();
 function add(keys,date,title,loc,ns,context=''){
 let y=num(date),words=norm([date,title,context,...keys.flatMap(k=>[name(k),ident(k),...aliases(k)])].join(' '));list.push({keys,date,title,loc,ns,words,y})
 }
 function original(keys,events,ptr){for(let [t,d,p] of events)add(keys,d,(label[t]||t)+(p?' · '+p:''),ptr+' · '+[t,d,p].join(' ')+' · Tree only — unverified.',null)}
 for(let k of ids)if(!priv(k)&&!isNew(k))original([k],P[k][3],ident(k));
 for(let [id,pp,,events] of F)if(!id.startsWith('L'))original(pp.filter(Boolean),events,'@'+id+'@');
 for(let [k,arr] of Object.entries(extra))for(let row of arr){
 let key=JSON.stringify(row)+(DATA.prefs[k]&&!row[1].startsWith('Marriage · ')?k:'');if(!shared.has(key))shared.set(key,{keys:[],row});shared.get(key).keys.push(k)
 }
 for(let {keys,row:[d,t,ns,loc]} of shared.values()){
 let places=DATA.mapRows.filter(a=>keys.includes(a[1])&&d===a[2]&&t===a[3]).map(a=>a[0]);
 add(keys,d,t+(places.length&&!t.includes(' · ')?' · '+uniq(places).join(' / '):''),loc||'',ns)
 }
 for(let [mid,kk,cat,form,yr] of DATA.archive.media)if(yr){
   add(kk,yr,'Tree attachment · '+(cat==='Other'?'Attached item':cat)+' · '+mid,'@'+mid+'@ · OBJE.DATE · The date describes the catalog item. Its relation to the subject is unverified.',null);list.at(-1).media=true
 }
 eventsCache=list.sort((a,b)=>a.y-b.y||ordkeys[a.keys[0]].localeCompare(ordkeys[b.keys[0]]));return eventsCache
}
function showTime(){
 if($('eventlist'))return;
 $('timeline').innerHTML='<div class="row pageTitle"><h1>Timeline</h1><div class="seg" role="group" aria-label="Timeline view">'+btn('Stories','id="tStories"','on')+btn('All events','id="tAll"')+'</div></div><div id="timeFilters" hidden><div class="filters"><input id="tq" placeholder="Name, place, year or event" aria-label="Search events" type="search">'+filterSwitch('time')+'</div><div class="advanced" id="timeMore" hidden><label>Evidence<select id="timeKind"><option value="">All records</option><option value="media">Attachment dates</option><option value="research">Research</option><option value="tree">Tree only</option><option value="undated">No recorded year</option></select></label><label>Event<select id="timeType"><option value="">Every event type</option></select></label><label>From<input id="minYear" aria-label="Starting year" type="number" placeholder="Year"></label><label>To<input id="maxYear" aria-label="Ending year" type="number" placeholder="Year"></label>'+btn('Clear filters','id="clearYears"','link')+'</div><p class="tiny">Tree only — unverified. Attachment dates describe the files listed in the tree. '+refs([1,2])+'</p></div><div id="eventlist"></div>';
 bindFilter('time');
 $('clearYears').onclick=()=>{for(let id of ['minYear','maxYear','timeKind','timeType'])$(id).value='';drawTime(true)};
 $('tStories').onclick=()=>drawTime(false);$('tAll').onclick=()=>drawTime(true);$('timeType').innerHTML+=Object.values(label).sort().map(t=>'<option>'+esc(t)+'</option>').join('');$('minYear').oninput=$('maxYear').oninput=$('timeType').onchange=$('tq').oninput=$('timeKind').onchange=()=>drawTime(true);
 drawTime(false)
}
function drawTime(all,more=false){
 if(!more)timeLimit=60;
 $('tStories').setAttribute('aria-pressed',!all);$('tAll').setAttribute('aria-pressed',all);
 updateFilter('time',['minYear','maxYear','timeKind','timeType'].filter(id=>$(id).value).length);
 $('tStories').classList.toggle('on',!all);$('tAll').classList.toggle('on',all);$('timeFilters').hidden=!all;
 let row=(y,h)=>'<article class="timeitem"><div class="yeartag">'+esc(y)+'</div><div>'+h+'</div></article>';
 if(!all){$('eventlist').innerHTML=stories.slice().sort((a,b)=>a.year-b.year).map(s=>row(s.year,storyThumb(s)+'<span class="tag">'+esc(s.when)+'</span>'+stlink(s.id,esc(s.title))+'<p>'+rich(s.blurb)+'</p><div class="links">'+s.ids.slice(0,2).map(k=>person(k)).join('')+'</div>')).join('');return}
 let q=norm($('tq').value),kind=$('timeKind').value,rows=allEvents().filter(r=>(!kind||kind==='undated'&&r.y===9999||kind==='media'&&r.media||kind==='tree'&&!r.ns&&!r.media||kind==='research'&&r.ns)&&(!$('timeType').value||r.title.split(' · ')[0]===$('timeType').value)&&(!$('minYear').value||r.y!==9999&&r.y>=+$('minYear').value)&&(!$('maxYear').value||r.y<=+$('maxYear').value)&&match(r.words,q));
 let show=r=>row(r.y===9999?'—':r.y,'<span class="tag">'+(r.media?'Attachment':r.ns?'Research':'Tree')+' · '+esc(r.date||'Undated')+'</span><p>'+esc(r.title)+' '+(r.ns?citeAt(r.ns,r.loc):ref(1,r.loc))+'</p><div class="links">'+r.keys.map(k=>person(k)).join('')+'</div>');
 $('eventlist').innerHTML='<div class="tiny" role="status">'+fmt(rows.length)+' entries across '+fmt(uniq(rows.flatMap(r=>r.keys)).length)+' profiles '+refs([1,2])+'</div>'+rows.slice(0,timeLimit).map(show).join('')+(timeLimit<rows.length?btn('Show more events','id="moreTime"'):'');
 if($('moreTime'))$('moreTime').onclick=()=>{timeLimit+=60;drawTime(true,true)}
}
$('findingRef').innerHTML=ref(2);
$('finder').onclick=()=>search();
discovery();
go('tree',{},true);
