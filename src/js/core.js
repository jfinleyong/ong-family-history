"use strict";
const $=id=>document.getElementById(id), $$=q=>Array.from(document.querySelectorAll(q)), esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), norm=x=>String(x).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim(), fmt=n=>n.toLocaleString('en-US'),num=d=>+(String(d).match(/\b\d{3,4}\b/)||[9999])[0],match=(a,q)=>q.split(' ').every(w=>a.includes(w)),uniq=x=>[...new Set(x)],make=(tag,body,cl='')=>'<'+tag+' class="'+cl+'">'+body+'</'+tag+'>';
const {P,F,notes,stories,findings,extra,log,next,scope,proof,images}=DATA;
const PO='42477787412',WI='160084353266',JA='42254239746',JO='42457225441',AN='42473139209',KI='160102876688';
const ids=Object.keys(P),isNew=k=>k.startsWith('L'),priv=k=>!P[k].length,name=k=>P[k][0]||'Private · '+k,ident=k=>priv(k)?k:isNew(k)?k:'@I'+k+'@',year=(k,t)=>{let d=P[k][3]?.find(a=>a[0]===t)?.[1]||'';if(!d)return '';let y=d.match(/\b\d{3,4}\b/g);return y?(/abt|about|circa|ca\.|est/i.test(d)?'c. ':'')+y.join('–')+(d.includes('?')?'?':''):''},span=k=>priv(k)?'Details withheld':(year(k,'BIRT')||year(k,'DEAT'))?(year(k,'BIRT')||'?')+' – '+(year(k,'DEAT')||'?'):'Dates unrecorded';
const label={BIRT:'Birth',DEAT:'Death',RESI:'Residence',BAPM:'Baptism',BURI:'Burial',EVEN:'Event',_MILT:'Military',_DEG:'Degree',GRAD:'Graduation',EDUC:'Education',OCCU:'Occupation',ORDN:'Ordination',RELI:'Religion',DIV:'Divorce',MARR:'Marriage',PROB:'Probate',CENS:'Census',EMIG:'Emigration',IMMI:'Immigration',NATU:'Naturalization',CONF:'Confirmation',ENGA:'Engagement',MARC:'Marriage contract'};
const O={},U={},G={},fam={},ordkeys={},index={};
for(let k of ids){O[k]=[];U[k]=[];G[k]=[]}
function relate(a,b,r,f){if(a&&b)G[a].push([b,r,f])}
for(let f of F){
 let [id,[a,b],cc]=f;fam[id]=f;
 for(let i of [a,b].filter(Boolean))O[i].push(f);
 relate(a,b,'partner',id);relate(b,a,'partner',id);
 for(let [c] of cc){U[c].push(f);for(let j of [a,b]){relate(j,c,'child',id);relate(c,j,'parent',id)}}
}
function components(){let seen=new Set(),arr=[];for(let k of ids){if(seen.has(k))continue;let group=[k];seen.add(k);for(let n of group)for(let [i] of G[n])if(!seen.has(i)){seen.add(i);group.push(i)}arr.push(group)}return arr.sort((a,b)=>b.length-a.length)}
const groups=components(),component={};groups.forEach((a,i)=>a.forEach(k=>component[k]=i));
const aliases=k=>[...(P[k][2]||[]),...(DATA.also[k]?.[0]||[])];
for(let k of ids){let a=P[k];ordkeys[k]=priv(k)?'~~~~'+k:norm((a[1]||a[0])+' '+name(k));index[k]=norm([name(k),ident(k),...aliases(k),...(a[3]||[]).flat(),...O[k].flatMap(f=>f[3].flat()),...(extra[k]||[]).flatMap(z=>z.slice(0,2))].join(' '))}
ids.sort((a,b)=>ordkeys[a].localeCompare(ordkeys[b])||a.localeCompare(b));
const ref=(n,loc='')=>'<a href="#source-'+n+'" class="ref" data-note="'+n+'" data-loc="'+esc(loc)+'" aria-label="Source '+n+' '+esc(loc)+'" title="'+esc(loc||notes[n-1][0])+'">['+n+']</a>', refs=ns=>ns.map(n=>ref(n)).join(''), btn=(s,att,cl='')=>'<button class="'+cl+'" '+att+'>'+s+'</button>',person=(k,s=esc(name(k)))=>btn(s,'data-id="'+k+'"','person'),stlink=(id,s='Read the story →')=>btn(s,'data-story="'+id+'"','link'),pagebtn=(id,s)=>btn(s,'data-page="'+id+'"','link'),srclink=(u,t)=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(u)+'">'+esc(t)+'</a>';
function rich(s){return esc(s).replace(/\[(\d+)(?:\|([^\]]+))?\]/g,(_,n,l)=>ref(+n,l||'')).replace(/\{([A-Z0-9]+)\}/g,(_,k)=>person(k)).replace(/\*([^*]+)\*/g,'<em>$1</em>')}
const JOHN='42248219389';
let state={page:'tree',collection:'',target:'',listState:null,who:JOHN,selection:'',anchor:JOHN,mode:'tree',above:1,below:1,depth:4,individual:'tree',light:"",surname:"",collapsed:false,story:'',x:0,y:0,z:1,init:false},trail=[],timer;
function notify(t){$('status').textContent=t;clearTimeout(timer);timer=setTimeout(()=>$('status').textContent='',2700)}
const inspected=()=>state.selection||state.who;
function snap(){return {...state,openRows:$$('#'+state.page+' details').map(d=>d.open),panels:$$('#detail details').map(el=>el.open),scroll:scrollY,ds:$('detail').scrollTop,w:$('plot').clientWidth,h:$('plot').clientHeight}}
function push(){trail.push(snap());if(trail.length>100)trail.shift();backLabel()}
function backLabel(){
 let b=$('back'),prev=trail.at(-1);
 b.disabled=!prev;
 b.title=prev?.page==='tree'?'Back to '+name(prev.selection||prev.who)+' · '+viewSummary(prev):prev?'Back to '+locationInfo(prev).label:'Back';
}
function close(){if($('dialog').open)$('dialog').close()}
function modal(title,html){closeArchive();hideOptions();$('dialogtitle').textContent=title;$('inside').innerHTML=html;if(!$('dialog').open)$('dialog').showModal();$('dialog').scrollTop=0}
$('close').onclick=close;
function go(page,opt={},restore=false){close();hideOptions();closeArchive();if($('viewer').open)$('viewer').close();if(!restore)push();
 if(!restore&&page==='bibliography')opt={collection:'bib',target:'',listState:null,...opt};
 Object.assign(state,opt,{page});
 if(page!=='tree'){document.body.classList.remove('focusmode');if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});$('full').textContent='Full screen'}
 document.body.classList.toggle('explore',page==='tree');$$('.page').forEach(a=>a.hidden=a.id!==page);
 const bar=document.querySelector(page==='tree'?'.zoom':'.headend');
 if($('back').parentNode!==bar){if(page==='tree')bar.prepend($('back'));else bar.append($('back'))}
 archiveSelection();
 if(page==='stories')showStories(state.story);
 if(page==='places')initMap();
 if(page==='artifacts')artifacts();
 if(page==='timeline')showTime();
 if(page==='research')research();if(page==='bibliography')bibliography();if(page==='register')registerPage();
 if(page==='tree'){paint(!state.init);if(restore&&state.w){$$('#detail details').forEach((el,i)=>{if(state.panels?.[i]!==undefined)el.open=state.panels[i]});state.x+=($('plot').clientWidth-state.w)/2;state.y+=($('plot').clientHeight-state.h)/2;[oldW,oldH]=pv();transform()}$('detail').scrollTop=restore?state.ds||0:0}
 if(restore&&page!=='tree'&&state.openRows)$$('#'+page+' details').forEach((d,i)=>{if(i<state.openRows.length)d.open=state.openRows[i]});
 window.scrollTo(0,restore?state.scroll||0:0);backLabel();
}
function back(){if($('dialog').open){close();return}if(!trail.length)return;let s=trail.pop();go(s.page,s,true)}
$('back').onclick=back;
function focusPerson(k,anchor=false){
 if(!P[k])return;
 let disconnected=component[k]!==component[state.anchor],fromTree=state.page==='tree';
 let mode=fromTree?state.mode:'tree',next={who:k,selection:'',anchor:anchor||disconnected?k:state.anchor,init:false,mode,collapsed:false};
 if(!fromTree)next.individual=mode;
 go('tree',next);
 if(mode==='whole'){if(state.light==='route'&&k!==state.anchor)fitRoute();else locateWhole()}
 if(disconnected)notify('Separate group · Paths now start at '+name(k))
}
function noteBody(n,loc='',links=false){
 let [title,body,url,form]=notes[n-1];
 let related=stories.filter(s=>JSON.stringify(s).includes('['+n+']')||JSON.stringify(s).includes('['+n+'|')).map(s=>stlink(s.id,'↩ '+s.title));
 let out='<div class="snote" id="'+(links?'source-':'dialog-source-')+n+'"><span class="noteid">['+n+']</span><h4>'+esc(title)+'</h4>';
 if(loc)out+='<div class="callout">'+esc(loc)+'</div>';
 out+='<p>'+esc(body)+'</p><p class="tiny">'+esc(form)+' · Consulted 28 December 2026.</p>'+(url?srclink(url,'Open source ↗'):'')+'<div class="links">'+related.join('')+(links?'':pagebtn('bibliography','Bibliography'))+'</div></div>';return out
}
function note(n,loc){modal('Source note '+n,noteBody(n,loc)+btn('↩ Return to reading','data-act="close"','primary'))}
document.addEventListener('click',ev=>{
 let t=ev.target.closest('button,a[data-note]');if(!t)return;let d=t.dataset;
 if(d.note){ev.preventDefault();note(+d.note,d.loc);return}
 if(d.id){if(t.closest('#detail'))inspectPerson(d.id);else focusPerson(d.id,!!d.anchor);return}
 if(d.act==='center'){focusPerson(inspected());return}
 if(d.story!==undefined){go('stories',{story:d.story});return}
 if(d.page){if(d.page===state.page&&(d.page!=='stories'||!state.story)&&(d.page!=='bibliography'||state.collection==='bib')){close();if($('viewer').open)$('viewer').close();scrollTo(0,0);return}go(d.page,d.page==='stories'?{story:''}:{});return}
 if(d.jump==='sources'){go('bibliography',{collection:'notes'});return}
 if(d.jump){close();if(state.page!=='research')go('research');else push();$('researchSection').value='';document.getElementById(d.jump)?.scrollIntoView();return}
 if(d.act==='close')close();
 if(d.act==='anchor'){push();state.anchor=inspected();if(state.light==='route')state.light='';paint(false);notify('Paths start at '+name(state.anchor))}
 if(d.act==='trace')showRoute();
});
const parents=k=>U[k],unions=k=>O[k],fref=id=>DATA.fproof[id]?citeAt(...DATA.fproof[id]):id==='LF2'?refs([25,26,27,28,30]):id==='LF1'?refs([4,6,7]):ref(1,'@'+id+'@ · partner and CHIL fields, including any individual relationship modifiers. Tree only — unverified.');
function routeTo(a,b){
 let q=[a],prev=new Map([[a,null]]);
 for(let k of q){if(k===b)break;for(let [i,r,f] of G[k])if(!prev.has(i)){prev.set(i,[k,r,f]);q.push(i)}}
 return prev.has(b)?prev:null
}
function path(a,b){
 let prev=routeTo(a,b);if(!prev)return '<p>No recorded path.</p>';
 let parts=[];for(let i=b;i!==a;){let [p,r,f]=prev.get(i);
 if(r!=='partner'){let up=r==='parent',ch=fam[f][2].find(a=>a[0]===(up?p:i)),kind=ch?.[1+fam[f][1].indexOf(up?i:p)];if(kind)r=esc(kind)+' '+r;if(f==='LF2')r=up?'mother':'child of mother'}
 parts.unshift('<span>→ '+r+' '+fref(f)+'</span>'+person(i));i=p}
 return '<div class="path">'+person(a)+parts.join('')+'</div>'
}
function relative(k,r,id){return '<div class="rel">'+person(k)+' '+fref(id)+'<small>'+esc(r)+' · '+esc(span(k))+' · '+id+'</small></div>'}
function relationships(k){
 let s='';for(let f of parents(k)){let [id,pp,cc]=f,ch=cc.find(a=>a[0]===k);pp.forEach((x,j)=>{if(x)s+=relative(x,(ch[j+1]?ch[j+1]+' ':'')+'parent',id)});let sibs=cc.filter(x=>x[0]!==k);if(sibs.length)s+='<details><summary>Same family · '+sibs.length+' other children</summary>'+sibs.map(([x])=>relative(x,'Also listed as child',id)).join('')+'</details>'}
 for(let [id,pp,cc,es,u] of unions(k)){let partner=pp.find(a=>a&&a!==k),j=pp.indexOf(k);
 s+='<h3>'+id+' '+fref(id)+'</h3>'+(DATA.joins[id]?'<small>Additional children of '+DATA.joins[id]+'. Same couple.</small>':'')+(partner?relative(partner,u?'Partner type '+u:es.some(a=>a[0]==='MARR')?'Spouse':'Co-listed partner',id):'<small>One parent listed</small>')+cc.map(c=>relative(c[0],(c[1+j]?c[1+j]+' ':'')+'child',id)).join('')}
 return s||'<p>No relationship recorded in this view.</p>'
}
function detail(){
 let k=inspected(),a=P[k],pr=priv(k),add=isNew(k),evts=[],related=stories.filter(s=>s.ids.includes(k)),nx=extra[k]||[],i=0;
 let h='<div class="eyebrow">'+(state.selection?'Selected person':pr?'Private profile':isWhole()?'Family profile':'Tree center')+'</div><h2 aria-live="polite">'+esc(name(k))+' '+(add?(DATA.prefs[k]?citeAt(...DATA.prefs[k]):k==='L3'?refs([25,26,27,28,30]):refs([4,6,7,8])):ref(1,ident(k)+(pr?' · Redacted local label':' · NAME, BIRT and DEAT. Tree only — unverified.')))+'</h2><div class="quiet">'+esc(span(k))+' · '+ident(k)+'</div>';
 if(state.selection){
  h+=btn('Center tree here','data-act="center" title="'+esc('Center the chart on '+name(k))+'"','primary reCenter');
 }
 if(add&&a[2].length)h+='<p>Other forms · '+a[2].map(esc).join(' · ')+(DATA.prefs[k]?citeAt(...DATA.prefs[k]):refs([6,7,8]))+'</p>';
 if(k==='LR109'||k==='LR110')h+='<p>Given name only. The baptism records identify a mother. Her surname and marital status remain open.</p>';
 if(!pr&&!add)h+='<p class="quiet">Tree only — unverified.</p>';
 if(pr)h+='<p>Identity and dates withheld. Only the links needed for navigation are shown.</p>';
 if(!add&&a[2]?.length)h+='<p>Also recorded as '+a[2].map(esc).join(' · ')+ref(1,ident(k)+' · alternate NAME entries')+'</p>';
 if(DATA.also[k])h+='<p>Search variants · '+DATA.also[k][0].map(esc).join(' · ')+refs(DATA.also[k][1])+'</p>';
 if(state.anchor!==k)h+='<details class="pathPanel"><summary>Path from '+esc(name(state.anchor))+'</summary><div class="actions">'+btn('Show on whole tree','data-act="trace"')+btn('Start paths here','data-act="anchor"')+'</div>'+path(state.anchor,k)+'</details>';
 else h+='<p class="quiet">Relationship paths start here.</p>';
 h+='<details open class="relatives"><summary>Family &amp; sources</summary>'+relationships(k)+'</details>';
 if(related.length)h+='<div class="callout"><div class="tag">In the stories</div>'+related.map(s=>stlink(s.id,s.title+' →')).join('<br>')+'</div>';
 if([...parents(k),...unions(k)].some(f=>f[0]==='F69'))h+='<div class="callout">Family dates conflict. Two child placements are disputed. '+stlink('anna','Examine F69 →')+'</div>';
 if(k==='L3')h+='<p>Identity unknown. The link records a maternal count only. '+refs([25,26,27,28])+'</p>';
 h+=thumbs(k)+profileLinks(k);
 if(!pr){
 if(!add)for(let [t,d,p] of a[3])evts.push([d,(label[t]||t)+(p?' · '+p:''),ref(1,ident(k)+' · '+t+' · '+d+' '+p+' · Tree only — unverified.'),false]);
 for(let [id,pp,cc,events] of unions(k))if(!id.startsWith('LF'))for(let [t,d,p] of events)evts.push([d,(label[t]||t)+' · '+id+(p?' · '+p:''),ref(1,'@'+id+'@ · '+t+' · '+d+' '+p+' · Tree only — unverified.'),false]);
 for(let [d,t,ns,loc] of nx)evts.push([d,t,citeAt(ns,loc),true]);
 h+='<details open class="evidence"><summary>Timeline &amp; evidence</summary>'+(evts.length?'':'<p>No publishable events in this view.</p>')+evts.sort((x,y)=>num(x[0])-num(y[0])).map(([d,t,r,ext])=>'<div class="event"><small>'+esc(d||'Undated')+'</small>'+esc(t)+' '+r+'</div>').join('');
 h+='</details>'
 }
 if(!pr&&!add)h+='<p class="quiet">Ancestry.com · '+ident(k)+' '+ref(1,ident(k)+' · NAME, event and family pointers.')+'</p>';
 if(add&&!DATA.prefs[k]||k===WI||k==='160038982251')h+=btn('Read the relationship evidence →','data-jump="proof"','link');
 $('detail').innerHTML=h;$('detail').scrollTop=0
}
function search(init='',group=-1){
 modal('Change person','<div class="startLink">Starting person &nbsp; '+person(JOHN,esc(name(JOHN)+' · '+span(JOHN)))+'</div><div class="filters"><input type="search" id="query" aria-label="Search names, aliases, dates, places or IDs" placeholder="Name, year, place or ID" autocomplete="off"><select id="grp" aria-label="Group"><option value="-1">All branches</option>'+groups.map((a,i)=>'<option value="'+i+'">Group '+(i+1)+' · '+fmt(a.length)+'</option>').join('')+'</select></div><div id="hits"></div>');
 let page=0;$('query').value=init;$('grp').value=group;
 function refresh(){let q=norm($('query').value),g=+$('grp').value;
 let a=ids.filter(k=>(g<0||component[k]===g)&&match(index[k],q));
 if(q){
  let score=k=>(norm(name(k))===q?20:norm(name(k)).startsWith(q)?10:match(norm(name(k)+' '+span(k)),q)?6:0)+(!priv(k)?1:0);
  let ranked=a.map(k=>[k,score(k)]).sort((a,b)=>b[1]-a[1]);a=ranked.map(t=>t[0])
 }else{
  let near=new Set(G[inspected()].map(t=>t[0]));
  let score=k=>priv(k)?4:!/[a-z]/i.test(name(k))?3:near.has(k)?0:P[k][1]==='Ong'?1:2;
  a.sort((a,b)=>score(a)-score(b))
 }
 let start=page*32;
 $('hits').innerHTML='<div class="pages">'+btn('←','id="prev" '+(!page?'disabled':'')+' aria-label="Previous results"')+'<span class="tiny">'+(a.length?(start+1)+'–'+Math.min(start+32,a.length)+' of '+fmt(a.length):'No matches')+(!q&&g<0&&!page?' · Family first':'')+'</span>'+btn('→','id="nxt" '+(start+32>=a.length?'disabled':'')+' aria-label="More results"')+'</div>'+a.slice(start,start+32).map(k=>{let family=G[k].filter(([i,r,f])=>!priv(i)).slice(0,2).map(([i,r])=>r+' '+name(i)),place=P[k][3]?.find(x=>x[2])?.[2];
 return btn('<span><b>'+esc(name(k))+'</b> &nbsp; '+esc(span(k))+'<small>'+esc([place,...family].filter(Boolean).join(' · '))+'</small></span><small>'+ident(k)+' ↗</small>','data-id="'+k+'"','result')}).join('')+'<p class="tiny">Open a profile to see the records behind each name. '+refs([1,2])+'</p>';
 $('prev').onclick=()=>{page--;refresh()};$('nxt').onclick=()=>{page++;refresh()};$('dialog').scrollTop=0}
 $('query').oninput=$('grp').onchange=()=>{page=0;refresh()};$('query').onkeydown=e=>{if(e.key==='Enter')$('hits').querySelector('.result')?.click()};refresh();$('query').focus()
}
$('search').onclick=()=>search();
$('inside').addEventListener('click',e=>{let t=e.target.closest('[data-group]');if(t)search('',+t.dataset.group)});
$('detail').addEventListener('click',e=>{if(e.target.closest('[data-act="find"]'))search()});
$('overview').onclick=()=>modal('Branch overview','<p>Choose a starting point or browse a connected group. '+ref(1,'All people and family IDs · connected groups computed by following every partner and parent–child pair.')+'</p><div class="ctx">'+[JOHN,PO,JA,AN,JO,KI,'162275203158','L2'].map(k=>btn(esc(name(k))+' ↗','data-id="'+k+'" data-anchor="true"')).join('')+'</div>'+groups.map((a,i)=>btn('<span>Group '+(i+1)+' · '+fmt(a.length)+'<small>'+esc((i===0?[PO,JA,JO]:a).map(name).join(' · '))+(i===0?' …':'')+'</small></span> →','data-group="'+i+'"','result')).join(''));
$('help').onclick=()=>modal('Using the tree','<h3>Change person</h3><p>Choose <b>Change person</b> or press / to search by name, date, place or ID. Choose a search result to change the center. Select a card, fan sector or relative to see their details without moving the chart. Choose <b>Center tree here</b> to follow their branch. <b>Back</b> beside the zoom controls restores the previous person and view. Return to John Doyle Ong from Change person or View settings.</p><h3>Individual</h3><p>Open the generation settings beside Change person. In <b>Tree</b>, choose up to 20 generations on each side of the center person. <b>Above</b> traces their parents, grandparents and earlier ancestors. <b>Below</b> shows their children, grandchildren and later descendants, grouped with the recorded partners of each parent. Choose 0 on either side to hide it. Two zeros show the center person alone.</p><p>Changing either number keeps your zoom. Drag to explore, or use <b>Fit</b> to see both sides. The numbers below the chart tell you how far the records reach in this view. <b>Fan</b> has a separate setting for 1 to 20 generations of ancestors. Pale spaces in a fan mark missing information. Outer sectors widen for legibility. Width does not measure relatedness. The ↻ symbol marks a repeated profile.</p><h3>Whole tree</h3><p>One dot represents one profile. Lines join recorded partners and parents with their children. Nearby families share colors and common surnames label areas. Position and color help navigation and do not establish kinship. Profiles outside the main group appear at lower right. Zoom for names, then select a dot to inspect a person. Choose Individual to read their family chart.</p><p>Open the view settings to highlight a surname or the shortest recorded path from your starting person. Paths can include partners. To change the starting person, open Path from in Details and choose Start paths here.</p><h3>Navigation</h3><p>Drag or use the arrow keys to pan. Pinch, scroll or use + and − to zoom from individual names to the full branch. Fit (F) brings the whole chart back to the center. Locate (Home) brings the highlighted person into view without changing the tree. If their card is outside this branch, it returns to the tree center. At overview scale, point to a card for a name or tap it to read the profile. Tab and Enter select individual cards and fan sectors. Every profile is also available through Change person.</p><p>Printing a branch groups its members by family. Turn off print headers and footers to keep your local path private.</p>');
