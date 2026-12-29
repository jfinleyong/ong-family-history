async function qa3(){
 let n=0,bad=[],out='',w=innerWidth;
 const ok=(a,t)=>{if(!a)throw Error(t);n++},wait=(t=95)=>new Promise(r=>setTimeout(r,t)),sel=s=>document.querySelector(s),click=s=>{let e=sel(s);if(!e)throw Error(s);e.click()},set=(i,v,t='change')=>{$(i).value=v;$(i).dispatchEvent(new Event(t))};
 const width=t=>{ok(document.documentElement.scrollWidth<=w+1,t+' overflow '+document.documentElement.scrollWidth+'/'+w);if(state.page==='tree'){ok($('tools').scrollWidth<=w+1,t+' tools '+$('tools').scrollWidth);ok(plot.clientWidth>160&&plot.clientHeight>130,t+' viewport '+pv());ok($('detail').scrollWidth<=$('detail').clientWidth+1,t+' detail')}}
 let err;window.addEventListener('error',e=>err=e.message);
 try{
 await wait();width('start');ok(!sel('#home')&&!sel('[data-page=home]')&&state.page==='tree'&&!trail.length&&$('back').disabled,'direct launch');
 const box=plot.getBoundingClientRect(),limit=sel('#tree .zoom').getBoundingClientRect().top;
 ok($$('#plot .card').length===7&&$$('#plot .card').every(el=>{const r=el.getBoundingClientRect();return r.left>=box.left&&r.right<=box.right&&r.top>=box.top&&r.bottom<limit}),'landing family fits '+pv()+' z='+state.z+' count='+$$('#plot .card').length+' height to bar='+(limit-box.top));
 ok($$('#pageTabs button').map(b=>b.textContent).join('|')==='Tree|Artifacts|Timeline|Map|Register','primary order');
 ok(!!sel('#archiveMenu [aria-labelledby=researchGroup] [data-page=stories]')&&!sel('#pageTabs [data-page=stories]')&&$$('#archiveMenu [role=group]').length===2,'stories under research');ok(state.who===JOHN&&state.anchor===JOHN&&$('detail').innerText.includes('John Doyle Ong'),'John');width('default');ok($$('#branchLabels text').length>0,'initial labels');
 click('#search');ok($('dialog').open&&document.activeElement.id==='query','person search');set('query','John Doyle Ong 1933','input');ok(sel('#hits [data-id="'+JOHN+'"]'),'found John');set('query','Jacob Ong','input');click('#hits [data-id="'+JA+'"]');ok(state.who===JA,'change');click('#back');ok(state.who===JOHN,'back');
 /* combined */
 /* zoom trials */
 click('#radial');set('depth',20);ok(state.mode==='fan'&&rendered.size===221&&cards.length===259&&fanDepth===20,'20 fan '+rendered.size+' '+cards.length+' '+fanDepth);width('fan');click('#zin');click('#fit');click('#reset');
 click('#rect');ok(state.above===1&&state.below===1,'return to tree');set('below',0);set('above',20);ok(state.above===20&&rendered.size===221,'up');width('ancestor');set('above',0);set('below',20);width('descendant');
 focusPerson('160166274705');ok(state.below===20&&cards.length===4020,'largest '+cards.length);click('#fit');click('#reset');ok($('branchLabels').children.length>0,'deep labels');
 click('#optionsKey');click('#returnHome');ok(state.who===JOHN&&state.mode==='tree','home');
 printBranch();ok($('paper').innerText.includes('John Doyle Ong'),'branch print');document.body.classList.remove('printing');
 click('#all');await wait();width('whole');ok(visiblePoints.length===8836&&visibleEdges.length===15172,'whole '+visiblePoints.length+' / '+visibleEdges.length);
 ok(netTargets.length>2&&netTargets.some(t=>t.p.k===JOHN),'targets '+netTargets.length);ok(network.width>0&&network.height>0,'canvas');
 let choose=netTargets.find(t=>t.area);ok(!!choose,'labels');pickNetwork(choose);await wait();ok(state.z>netFit(),'area');click('#fit');click('#reset');await wait();ok(state.z>7,'locate');
 let pos=netPoints[JOHN];ok(networkHit(state.x+pos.x*state.z,state.y+pos.y*state.z)?.p.k===JOHN,'hit');
 set('highlight','ong');ok(networkMatches.size>100,'Ong count');set('highlight','pick');set('whichFamily','Blackburn','input');click('#surnames [data-sn="Blackburn"]');ok(networkMatches.size>1,'surname');
 set('highlight','');click('#search');set('query','Polly Ong','input');click('#hits [data-id="'+PO+'"]');await wait();ok(state.mode==='whole'&&state.who===PO&&state.z>5,'Polly in whole');
 set('highlight','route');await wait();ok(networkRoute.length>2&&networkRoute[0].k===JOHN&&networkRoute.at(-1).k===PO,'path');width('path');printBranch();ok(sel('#paper img'),'print whole');document.body.classList.remove('printing');
 click('#inspector');await wait();ok($('detail').hidden,'collapse');click('#inspector');await wait();
 click('#single');ok(state.mode==='tree'&&state.who===PO,'individual Polly');click('#detail .pathPanel summary');click('[data-act="trace"]');ok(isWhole()&&state.light==='route','path via details');
 set('highlight','');focusPerson(groups.at(-1)[0]);ok(state.anchor===state.who&&networkMatches.size===0,'separate');click('#returnHome');
 click('#radial');set('depth',17);click('#all');click('#single');ok(state.mode==='fan'&&state.depth===17,'layout preserved');click('#returnHome');
 for(let page of ['artifacts','timeline','places','stories','discover','research','bibliography']){click('nav [data-page="'+page+'"]');await wait(70);width(page);ok($(page).innerText.trim().length>10,page)}
 click('nav [data-page="tree"]');width('nav');ok(state.who===JOHN,'nav focus');
 const drawer=(type,key)=>{
  const target='[data-'+type+'="'+key+'"]',tab=sel('#pageTabs '+target);
  if(tab){ok(tab.getClientRects().length>0,'visible tab '+key);click('#pageTabs '+target);ok($('archiveMenu').hidden,'no menu needed '+key);return}
  click('#archiveKey');ok(!$('archiveMenu').hidden,'archive opened');click('#archiveMenu [data-'+type+'="'+key+'"]');ok($('archiveMenu').hidden,'archive closed')};
 click('#archiveKey');width('archive');ok($('archiveMenu').getBoundingClientRect().right<=w+1,'archive view');$('archiveKey').dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));ok($('archiveMenu').hidden,'esc');
 drawer('page','stories');ok($$('.chapterEntry').length===23&&!!sel('.chapterEntry [data-story=cheek]'),'unified chapters');
 ok(!/New relatives|original tree|expanded edition/i.test($('stories').innerText),'no labels in stories');
 click('.chapterEntry [data-story=cheek]');ok(!sel('.ticks')&&sel('.storyTop')&&sel('.chapterEnd'),'clean chapter');click('#back');
 drawer('lib','citations');width('cites');ok(sel('#bibList .listCount').textContent.includes('23,036'),'all citations');ok(!sel('#register .libTabs'),'tabs gone');
 let cq=sel('#bibList .filterQ');cq.value='John Doyle';cq.oninput();ok(!!sel('#bibList [data-id="'+JOHN+'"]'),'citations search');click('#bibList [data-lib^="sources/"]');width('source');click('#back');ok(sel('#bibList .filterQ').value==='John Doyle','restore citations');
 drawer('lib','people');width('people');ok(sel('#listHost .listCount').textContent.includes('8,836'),'combined register');click('#peopleToggle');set('nameOnly','Ong');width('surname filter');ok(sel('#listHost .listCount').textContent.includes('956'),'Ong surname all');
 click('#listHost [aria-label="Next page"]');let savedPage=sel('#listHost .listCount').textContent;ok(savedPage.includes('25–48'),'next page');click('#listHost [data-lib^="page/"]');click('#back');ok(sel('#listHost .listCount').textContent===savedPage&&$('nameOnly').value==='Ong'&&!$('peopleMore').hidden,'page, filter, scroll saved');
 click('#clearPeople');click('#peopleToggle');ok(sel('#listHost .listCount').textContent.includes('8,836'),'clear filters');
 drawer('lib','families');width('families');ok(sel('#listHost .listCount').textContent.includes('2,535'),'all households');
 for(let id of ['F812','LF1','LFA1']){let q=sel('#listHost .filterQ');q.value=id;q.oninput();ok(sel('#listHost .pageData').textContent.includes(id),'record '+id)}
 for(let section of ['sources','audit']){drawer('lib',section);width(section)}
 drawer('page','timeline');ok($('timeFilters').hidden,'timeline simplicity');click('#tAll');click('#timeToggle');set('minYear','1902','input');set('maxYear','1912','input');width('time');ok($('timeCount').textContent==='2','time filter feedback');click('#clearYears');click('#timeToggle');
 drawer('page','places');ok($('om-filters').hidden,'map simplicity');click('#om-toggle');set('om-year','1900','input');click('[data-coverage="text"]');width('place filters');ok(!$('om-clear').hidden,'map clear');click('#om-clear');if(!$('om-filters').hidden)click('#om-toggle');
 drawer('page','artifacts');click('[data-artmode="1"]');ok(sel('.artlist'),'index');click('[data-artmode="0"]');ok(sel('.gallery'),'gallery');drawer('lib','notes');ok(state.page==='bibliography'&&!!$('sourceList'),'archive numbered sources');
 drawer('page','tree');click('#optionsKey');ok(!$('moreOptions').hidden,'tree settings open');click('#radial');ok(!$('moreOptions').hidden&&state.mode==='fan','settings retained');set('depth',20);width('options');ok($('moreOptions').getBoundingClientRect().left>=-1,'view menu fits');click('#optionsKey');ok($('moreOptions').hidden,'settings closed');
 for(let k of [JOHN,'L1','LA3','LR111']){focusPerson(k);ok(!/NEW ·|Original profile|Supported addition|Added profiles|Expanded edition/i.test($('tree').innerText),'single tree UI '+k)}
 click('#returnHome');set('below',0);set('above',6);
 const view=()=>[state.x,state.y,state.z].join('|'),inView=(c)=>[state.x+c.x*state.z,state.y+c.y*state.z].map(v=>v.toFixed(4)).join('|');
 let [vw,vh]=pv();
 state.x=vw*.6;state.y=(vh-56)*.82;state.z=.25;transform();
 let before=view();ok(rendered.size===85,'six generations');
 set('above',7);ok(rendered.size===116,'seven generations');ok(view()===before,'25 percent holds on generation change '+view());
 const leaf=cards.find(c=>norm(name(c.k)).includes('johann jacob ro'));
 ok(leaf,'recorded leaf found');
 state.z=.65;state.x=vw/2-leaf.x*state.z;state.y=vh/2-leaf.y*state.z;transform();
 before=view();let card=sel('.card[data-k="'+leaf.k+'"]'),prv=cards;
 inspectPerson(leaf.k);ok(state.who===JOHN&&inspected()===leaf.k&&card.classList.contains('inspecting')&&rendered.size===116&&prv===cards&&view()===before,'select in place');
 ok(!!sel('#detail .reCenter[data-act="center"]')&&$('detail').innerText.includes(name(leaf.k)),'context action');
 ok(sel('.zoom #back')&&$('back').getBoundingClientRect().left>=0&&$('back').offsetWidth>0,'back is on chart');
 click('#detail .reCenter');ok(state.who===leaf.k&&rendered.size===1&&state.mode==='tree'&&state.above===7&&state.below===0,'preserve requests at end of branch');click('#back');
 ok(state.who===JOHN&&inspected()===leaf.k&&state.mode==='tree'&&view()===before&&rendered.size===116,'return exactly to selected branch');
 click('#back');ok(!state.selection&&view()===before&&rendered.size===116,'undo selection');
 let prior=inView(leaf);set('above',8);ok(state.z===.65&&inView(cards.find(c=>c.k===leaf.k))===prior,'anchor panned relative '+prior+' to '+inView(cards.find(c=>c.k===leaf.k))+' '+leaf.k);
 set('above',1);ok(state.z===.65&&cards.some(c=>Math.abs(c.x*state.z+state.x-vw/2)<vw/2&&Math.abs(c.y*state.z+state.y-vh/2)<vh/2),'shallower tree stays visible');
 zoom(.001);ok(state.z<.04&&$('zout').disabled,'minimum only at tiny scale');
 click('#fit');ok(state.z>0,'fit control');click('#back');
 click('#returnHome');let pId=G[JOHN].find(a=>a[1]==='parent')[0];
 before=view();click('#detail .rel [data-id="'+pId+'"]');ok(inspected()===pId&&state.who===JOHN&&view()===before,'sidebar relatives inspect');
 click('[data-act="trace"]');ok(isWhole()&&state.who===pId&&networkRoute.length===2,'path uses previewed relative');click('#back');ok(inspected()===pId&&state.who===JOHN&&view()===before,'back from path');
 click('#detail .reCenter');ok(state.who===pId&&state.mode==='tree','explicit center');click('#back');click('#back');
 click('#radial');before=view();set('depth',9);ok(view()===before,'fan zoom retained');
 let fanNode=sel('.fanWedge[data-k="'+pId+'"]');
 fanNode.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));ok(state.who===JOHN&&inspected()===pId&&fanNode.classList.contains('inspecting')&&view()===before,'fan keyboard preview');
 click('#back');click('#all');await wait();before=view();pickNetwork({p:netPoints[pId]});ok(state.who===pId&&view()===before&&rendered.size===8836,'whole tree inspect in place');click('#back');ok(state.who===JOHN&&view()===before,'back whole tree');
 click('#returnHome');set('above',0);before=view();set('below',10);ok(view()===before,'descendant zoom retained');click('#optionsKey');ok(['above','below'].every(id=>getComputedStyle($(id)).appearance==='none'&&getComputedStyle($(id)).backgroundImage.includes('svg')),'alignment');click('#optionsKey');
 click('#returnHome');
 set('below',0);set('above',6);
 let first6=cards.map(c=>[c.k,c.x,c.y].join('|'));before=view();set('above',7);
 ok(first6.every((c,i)=>c===[cards[i].k,cards[i].x,cards[i].y].join('|'))&&before===view(),'all earlier generations stay fixed');
 click('#fit');inspectPerson(leaf.k);
 ok(!!sel('#branchLabels [data-k]')&&!!sel('.activeLink'),'overview labels and path');
 before=view();click('#reset');let found=cards.find(c=>c.k===leaf.k);
 ok(state.who===JOHN&&rendered.size===116&&Math.abs(state.x+found.x*state.z-pv()[0]/2)<1,'locate keeps whole branch');click('#back');ok(view()===before&&state.selection===leaf.k,'return to fit overview');
 click('#inspector');await wait();ok($('detail').hidden,'close detail');inspectPerson(pId);await wait();ok(!$('detail').hidden&&inspected()===pId&&state.who===JOHN,'reopen profile');click('#back');await wait();ok($('detail').hidden&&state.selection===leaf.k,'restore hidden panel');
 click('#returnHome');await wait();
 for(const mode of ['above','below','depth']){if(mode==='depth')click('#radial');set(mode,1);before=view();set(mode,20);ok(view()===before&&state[mode]===20,'expansion '+mode);click('#back');ok(state[mode]===1&&view()===before,'depth back '+mode)}
 click('#returnHome');
 // Follow actual controls to the new directory destinations.
 const checkTab=(words)=>{
  let shown=$$('#masthead [aria-current=page]').filter(el=>el.getClientRects().length&&!el.closest('#archiveMenu'));
  ok(shown.length===1&&(shown[0].innerText+' '+($('sectionPath').getClientRects().length?$('sectionPath').innerText:'')).toLowerCase().includes(words.toLowerCase()),'current '+words+' on '+state.page+' '+shown.map(el=>el.innerText).join('/'));
  let a=shown[0].getBoundingClientRect();
  ok(a.left>=0&&a.right<=w+1&&a.top>=-1&&a.bottom<=96,words+' visible '+[a.left,a.right,a.top]);
  ok($('masthead').scrollWidth<=w+1,'bar fits '+words+' '+$('masthead').scrollWidth);
  const rects=$$('#pageTabs button').map(el=>el.getBoundingClientRect());
  ok(rects.length===5&&rects.every((r,j)=>r.width>20&&r.height>=36&&r.left>=0&&r.right<=w+1&&r.y===rects[0].y&&(!j||rects[j-1].right<=r.left+1)),'5 tabs visible on '+words);
  const names=sel('.identity').getBoundingClientRect(),b=$('archiveKey').getBoundingClientRect();
  ok(names.right<=b.left+1&&b.right<=w+1,'archive positioned '+words);
  if(!$('sectionPath').hidden)ok($('sectionPath').scrollWidth<=$('sectionPath').clientWidth+1,'deep path width '+words);
 
 };
 click('.brand');checkTab('Tree');drawer('page','stories');checkTab('Stories');
 click('.chapterEntry [data-story=cheek]');checkTab('Stories');
 for(let route of ['timeline','places','discover','research','artifacts']){
  drawer('page',route);width(route);
  checkTab({places:'Map',timeline:'Timeline',discover:'Discoveries',research:'Research notes',artifacts:'Artifacts'}[route])
 }
 ok(!sel('#artifacts [data-lib],#artifacts [data-page],#archiveMenu [data-lib=media]'),'clean artifacts');
 click('#artifacts [data-artmode="1"]');set('artq','Ong','input');scrollTo(0,236);let artY=scrollY;checkTab('Artifacts');
 click('#artifacts [data-art]');ok($('viewer').open,'viewer from filtered index');click('#artClose');checkTab('Artifacts');
 drawer('page','bibliography');width('bibliography');checkTab('Works cited');
 set('bibView','citations');checkTab('Tree citations');width('tree citations');
 ok(state.page==='bibliography'&&$('sectionName').textContent==='Bibliography'&&$('bibView').value==='citations','citation parent');
 let input5=sel('#bibList .filterQ');input5.value='John Doyle';input5.oninput();
 click('#bibList [data-lib^="sources/"]');checkTab('Tree source list');
 click('#bibList [data-lib^="bySource/"]');checkTab('Tree citations');
 click('#back');checkTab('Tree source list');click('#back');checkTab('Tree citations');ok(sel('#bibList .filterQ').value==='John Doyle','restore query');
 click('#back');checkTab('Works cited');click('#back');checkTab('Artifacts');
 ok($('artq').value==='Ong'&&listMode&&Math.abs(scrollY-artY)<3,'artifacts preserve '+scrollY+' '+artY);
 drawer('lib','notes');checkTab('Numbered notes');set('sq','92','input');ok($$('#sourceList .snote:not([hidden])').length===1,'notes matched');
 set('bibView','sources');checkTab('Tree source list');click('#back');ok($('sq').value==='92','restore note filter');
 drawer('lib','people');checkTab('Register');openCollection('page',JOHN);checkTab('Life & records');
 ok($$('#register .treeAttachments li').length===mediaFor[JOHN].length&&mediaFor[JOHN].length>0,'inline pointers');
 click('#register .treeAttachments summary');click('#register .treeAttachments .ref');ok($('dialog').open,'attachment provenance');close();
 click('#register [data-lib^="citations/"]');checkTab('Tree citations');ok(!sel('#bibContext [data-page],#bibContext [data-id]'),'no cross destinations in header');
 click('#back');checkTab('Life & records');ok(sel('#register .treeAttachments').open,'open state saved');
 drawer('lib','families');checkTab('Family evidence');drawer('lib','audit');checkTab('Tree checks');
 drawer('page','research');set('researchSection','proof');checkTab('Research notes');ok($('proof').getBoundingClientRect().top>=$('masthead').getBoundingClientRect().bottom-1,'sticky heading offset');click('#back');
 drawer('page','tree');checkTab('Tree');

 click('#returnHome');click('#radial');changeDepth('depth',8);zoom(1.5);move(21,-34);inspectPerson(pId);
 const navPos=()=>[state.who,state.selection,state.mode,state.above,state.below,state.depth,state.x,state.y,state.z].join(',');
 const marker6=navPos();
 for(const route of ['artifacts','timeline','places','people']){
  drawer(route==='people'?'lib':'page',route);await wait(35);width(route);
  if(route==='people'){let q=sel('#listHost .filterQ');q.value='John Doyle';q.oninput()}
  click(route==='timeline'?'.brand':'#pageTabs [data-page="tree"]');await wait(45);
  ok(navPos()===marker6,'retain tree after '+route+' '+navPos()+' '+marker6)
 }
 drawer('lib','people');ok(sel('#listHost .filterQ').value==='John Doyle','register query restored');click('#back');
 drawer('page','stories');ok(!!sel('#stories [data-story=reunion]'),'former cover story retained');click('#stories [data-story=reunion]');checkTab('Stories');
 click('#back');checkTab('Stories');click('#back');checkTab('Tree');
 ok(!$$('[data-id]').filter(e=>!P[e.dataset.id]).length,'broken person');ok(!$$('img').some(t=>!t.src.startsWith('data:')),'image');ok(!performance.getEntriesByType('resource').some(t=>/^http/.test(t.name)),'external');
 ok(!err,'event '+err);out='PASS '+w+' / '+n+' checks';
 }catch(e){out='FAIL '+w+' at '+n+' '+e.message+' '+String(e.stack).slice(0,155)}
 clearTimeout(timer);document.body.className='';document.body.innerHTML='<pre style="white-space:pre-wrap;padding:14px"></pre>';sel('pre').textContent=out;scrollTo(0,0)
}
if(location.hash==='#qa')qa3();
if(location.hash==='#tree')go('tree');
if(location.hash==='#whole'){go('tree');$('all').click()}
if(location.hash==='#locate'){go('tree');$('all').click();locateWhole()}
if(location.hash==='#fan'){go('tree');$('radial').click();$('depth').value='20';$('depth').dispatchEvent(new Event('change'))}
async function moreQA(){
 const out=[],ok=(q,t)=>{if(!q)throw new Error(t);out.push(t)},pick=q=>document.querySelector(q),click=q=>{let e=pick(q);if(!e)throw Error(q);e.click()},pause=()=>new Promise(r=>setTimeout(r,90)),input=(id,v)=>{$(id).value=v;$(id).dispatchEvent(new Event('input'))},checkW=tag=>ok(document.documentElement.scrollWidth<=innerWidth+1,tag+' fits '+innerWidth),keys=()=>[state.z,state.x,state.y,state.who].join(',');
 try{
 await pause();checkW('launch');
 click('nav [data-page=tree]');await pause();checkW('tree');focusPerson(PO);ok(!rendered.has('L2')&&rendered.has(WI)&&rendered.has(PO)&&rendered.has(JO)&&rendered.has('42477780421')&&$('detail').innerText.includes('Polly'),'own parents + partner');inspectPerson(WI);click('#detail .reCenter');ok(rendered.has('L2')&&blocks.includes('LF1'),'partner parents visible when centered');click('#back');click('#back');ok(state.who===PO&&!state.selection,'restore Polly');
 click('#search');input('query','Jacob Ong');ok($$('#hits .result').length>2,'similar names');click('#hits [data-id="42254239746"]');ok(state.who===JA,'Jacob selected');
 click('#zin');move(-40,18);let z=keys();click('#detail [data-story=jacob]');await pause();let records=$$('#stories .ref');records[1].click();ok($('dialog').open,'source opens');click('#close');click('#stories [data-art]');await pause();click('#artDetail');ok($('viewer').open&&$('artmount').clientWidth>0,'detail');click('#viewer [data-note]');click('#close');ok($('viewer').open,'note returns to image');click('#artNext');click('#artPrev');click('#artClose');
 click('#back');await pause();ok(z===keys(),'saved pan and zoom '+z+' / '+keys());click('#radial');ok($$('.fanWedge').length>2,'fan '+rendered.size);click('#rect');changeDepth('below',3);click('#fit');click('#reset');changeDepth('above',5);click('#zin');click('#zout');ok(state.depth===4&&state.above===5&&state.below===3,'combined depth');
 changeDepth('above',1);changeDepth('below',1);click('#search');input('query','Reynolds Henry');click('#hits [data-id="162275203158"]');ok(rendered.size>=20,'Henry group '+rendered.size);click('#fit');printBranch();ok($$('.sheet').length>=4,'paginated '+$$('.sheet').length);document.body.classList.remove('printing');checkW('dense');
 click('#search');input('query','portioner Cupar');click('#hits [data-id="162589663350"]');ok($('detail').scrollWidth<=$('detail').clientWidth,'long name panel');checkW('long name');
 go('places');await pause();checkW('places');input('om-query','Kenansville');input('om-year','1955');click('#om-list [data-om-place]');ok($('om-list').textContent.includes('Polly'),'map Polly 1955');click('#om-clear');
 go('timeline');click('#tAll');input('tq','Kenansville 1955');ok($('eventlist').textContent.includes('Polly'),'timeline Polly 1955');checkW('timeline');
 go('discover');input('dq','Kinsey');ok($$('#results .item').length>0,'discovery filter');checkW('discover');
 go('research');checkW('research');openCollection('notes');for(let j=1;j<=notes.length;j++){if(!$('source-'+j))throw Error('missing '+j);note(j,'');if(!pick('#dialog-source-'+j))throw Error('note '+j);close()}ok(true,'all source dialogs');
 for(let s of stories){go('stories',{story:s.id});checkW(s.id);for(let t of $$('#stories [data-id]'))if(!P[t.dataset.id])throw Error('bad id');for(let t of $$('#stories .ref'))if(!$(t.hash.slice(1)))throw Error('bad note '+t.hash)}
 go('artifacts');await Promise.all($$('#artifacts img').map(i=>i.decode()));checkW('artifacts');ok($$('#artifacts img').length===images.length,'all images decoded');
 for(let i=0;i<images.length;i++){viewArt(i);click('#artDetail');if(!$('artmount').clientHeight||$('viewer').scrollWidth>$('viewer').clientWidth+1)throw Error('viewer layout '+i);click('#artClose')}
 go('bibliography');checkW('bibliography');ok($$('#bibList .bibEntry').length>30,'bibliography');click('#bibList .ref');close();click('#archiveMenu [data-lib=sources]');checkW('inherited bib');pick('#bibList input').value='1950';pick('#bibList input').oninput();ok($$('.bibEntry').length>0,'bib search');
 go('register',{collection:'people',target:'',listState:null});checkW('register');click('#listHost [data-lib^="page/"]');checkW('life');click('#back');click('#archiveMenu [data-lib=families]');checkW('household proofs');click('#archiveMenu [data-lib=citations]');checkW('citations');click('#bibList [data-lib^="sources/"]');checkW('source and back');
 go('artifacts');$('plates').value='1';$('plates').onchange();ok($$('#artItems img').length===30,'portraits');go('tree',{who:'LA3',ed:1,mode:'tree',init:false});printBranch();ok($('paper').innerText.includes('LFA1'),'print new');document.body.classList.remove('printing');
 go('register',{collection:'audit',target:''});checkW('tree flags');ok($$('#auditHost .item').length===32,'audit results');focusPerson('LR111');click('#detail [data-mapkey]');ok($('om-count').innerText.indexOf('0 places')<0,'map by new ID');click('#back');click('#detail [data-lib^="families/"]');ok($('listHost').innerText.includes('Harriet'),'Necton proof');
 go('artifacts');click('.brand');ok(state.who==='LR111','retained family');go('register',{collection:'people',target:'',listState:null});let iq=pick('#listHost input');iq.value='Upham';iq.oninput();click('#listHost [data-id]');click('#back');ok(pick('#listHost input').value==='Upham','register search restored');
 let bad=$$('[data-id]').filter(e=>!P[e.dataset.id]);ok(!bad.length,'person links');ok(!$$('img').some(t=>!t.src.startsWith('data:')),'inline images');ok(!performance.getEntriesByType('resource').some(t=>/^http/.test(t.name)),'no external loads');
 out.unshift('PASS '+out.length+' checks including all images, source notes, all views, no external requests');
 }catch(e){out.unshift('FAIL '+e.message+' '+e.stack.slice(0,360))}
 clearTimeout(timer);document.body.className='';document.body.innerHTML='<pre style="font-size:15px;padding:12px;white-space:pre-wrap"></pre>';document.querySelector('pre').textContent=out.join(' · ');scrollTo(0,0)
}
if(location.hash==='#extended')moreQA();
if(location.hash==='#preview'){
 go('tree');printBranch();
 let css=document.createElement('style');
 for(let s of document.styleSheets)for(let rule of s.cssRules)if(rule.media?.mediaText==='print')for(let r of rule.cssRules)css.textContent+=r.cssText;
 css.textContent+='body{max-width:8.5in;margin:auto;background:#d4d8cf!important} .sheet{background:white;min-height:10in;margin:10px auto}';
 document.head.append(css)
}
if(location.hash.startsWith('#ux')){
 go('tree');changeDepth('above',7);
 const c=cards.find(c=>norm(name(c.k)).includes('johann jacob ro'));
 if(c){state.z=.65;state.x=pv()[0]/2-c.x*state.z;state.y=(pv()[1]-50)/2-c.y*state.z;transform();inspectPerson(c.k)}
 if(location.hash.endsWith('fit'))fit();
 if(location.hash.endsWith('menu'))$('optionsKey').click()
}
if(location.hash==='#cites')openCollection('citations');
if(location.hash==='#record'){openCollection('page',JOHN);document.querySelector('#register .treeAttachments').open=true;document.querySelector('#register .treeAttachments').scrollIntoView()}
if(location.hash==='#artifacts')go('artifacts');
if(location.hash==='#notes')openCollection('notes');
if(location.hash==='#stories')go('stories',{story:''});
if(location.hash==='#archive'){go('stories',{story:''});$('archiveKey').click()}
if(location.hash==='#views'){$('optionsKey').click()}
