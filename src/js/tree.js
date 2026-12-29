const isWhole=()=>state.mode==='whole', pressedOn=(id,a)=>{let b=$(id);b.classList.toggle('on',a);b.setAttribute('aria-pressed',String(a))};
// Manual zoom passes through the overview scale without changing the
// focal point. Only stop when the entire diagram is a few pixels wide.
function zoomFloor(){
 if(isWhole())return netFit()*.68;
 if(!bounds)return 0;
 const {x1,x2,y1,y2}=bounds;
 return 12/Math.max(x2-x1,y2-y1)
}
function transform(){
 let {x,y,z}=state;
 $('zout').disabled=z<=zoomFloor();
 $('zout').title=$('zout').disabled?'Fully zoomed out · Fit to recenter':'Zoom out';
 $('reset').title='Locate '+name(rendered.has(state.selection)?state.selection:state.who)+' (Home)';
 $('pct').textContent=isWhole()?((z/netFit()).toFixed(z/netFit()<10?1:0)+'×'):((z<.1?Number((z*100).toPrecision(2)):Math.round(z*100))+'%');
 if(isWhole()){scheduleNetwork();return}
 forest.setAttribute('transform','translate('+x+' '+y+') scale('+z+')');forest.classList.toggle('closeup',z>=.94);
 if(state.mode==='fan')fanZoom(z);else branchTransform()
}
function fit(auto=false){
 let [w,h]=pv(),{x1,y1,x2,y2}=bounds;
 if(w<=30||h<=68)return;
 if(isWhole()){centerNetwork(850,525,netFit());return}
 // Reserve space for the floating controls and the taller compact cards.
 // On large branches, start at readable scale with room in each active direction.
 if(state.mode==='tree'){
  const scale=Math.min(auto?1.04:1.35,(w-(w<430?10:30))/(x2-x1),(h-76)/(y2-y1+34));
  if(auto&&scale<.33){
   state.z=Math.max(.4,Math.min(.78,(w-24)/(W+STEP),(h-64)/460));
   const {above,below}=reached(),room=Math.max(0,(h-54)/2-88);
   state.x=w/2-root.x*state.z;
   state.y=(h-54)/2-root.y*state.z+(above&&!below?room:below&&!above?-room:0)
  }else{
   state.z=Math.max(.00001,scale);
   state.x=w/2-(x1+x2)/2*state.z;
   state.y=(h-54)/2-(y1+y2)/2*state.z
  }
 }else{
  state.z=Math.max(.00001,Math.min(1.75,(w-30)/(x2-x1),(h-68)/(y2-y1)));
  state.x=w/2-(x1+x2)/2*state.z;state.y=(h-44)/2-(y1+y2)/2*state.z
 }
 state.init=true;transform()
}
function currentCard(){
 if(!state.selection)return root;
 const [w,h]=pv(),distance=c=>Math.hypot(state.x+c.x*state.z-w/2,state.y+c.y*state.z-(h-42)/2);
 return cards.filter(c=>c.k===state.selection).sort((a,b)=>distance(a)-distance(b))[0]||root
}
function locatePerson(){
 if(isWhole()){locateWhole();return}
 let [w,h]=pv(),fan=state.mode==='fan',target=currentCard();
 state.z=Math.max(.75,Math.min(fan?1.6:1,(w-12)/(fan?310:300)));
 state.x=w/2-target.x*state.z;
 state.y=fan&&target===root?h-66:(h-46)/2-target.y*state.z;
 transform()
}
// The center is generation zero. The fan retains its own positive range.
function reached(){
 return {above:Math.round((-bounds.y1-H/2)/DY),below:Math.round((bounds.y2-H/2)/DY)}
}
for(const side of ['above','below']){
 $(side).innerHTML=Array.from({length:21},(_,i)=>'<option value="'+i+'">'+i+' '+side+'</option>').join('')
}
$('depth').innerHTML=Array.from({length:20},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+(i?' generations':' generation')+'</option>').join('');
function highlightCard(){
 for(const el of forest.querySelectorAll('.inspecting'))el.classList.remove('inspecting');
 if(state.selection)for(const el of forest.querySelectorAll('.card[data-k="'+state.selection+'"]'))el.classList.add('inspecting');
 if(branchView){
  for(let el of forest.querySelectorAll('.activeLink'))el.classList.remove('activeLink');
  if(state.selection&&rendered.has(state.selection)){
   for(const [id] of [...parents(state.selection),...unions(state.selection)])
    for(let el of forest.querySelectorAll('.branchLinks [data-family="'+id+'"]'))el.classList.add('activeLink')
  }
  if(state.z<.2)branchTransform()
 }else if(state.mode==='fan'&&state.z<.2)fanZoom(state.z);
 $('reset').title='Locate '+name(rendered.has(state.selection)?state.selection:state.who)+' (Home)'
}
// The chart center owns the layout. Inspecting a person changes only
// the sidebar and highlights, including all occurrences in a pedigree.
function inspectPerson(k){
 if(!P[k]||state.page!=='tree')return;
 if(inspected()===k&&!state.collapsed){$('detail').scrollTop=0;return}
 push();
 const closed=state.collapsed;
 state.collapsed=false;
 if(isWhole()){
  state.who=k;
  if(component[k]!==component[state.anchor])state.anchor=k;
  paint(false);return
 }
 state.selection=k===state.who?'':k;
 if(closed)menuControls();
 detail();highlightCard();
 if(closed){
  const [w,h]=pv(),v=cards.filter(c=>c.k===k).sort((a,b)=>Math.abs(a.x*state.z+state.x-w/2)-Math.abs(b.x*state.z+state.x-w/2))[0];
  // Reopening a hidden pane should only move the scene if it would cover the person.
  oldW=w;oldH=h;
  if(v){let x=v.x*state.z+state.x,y=v.y*state.z+state.y;
   move(Math.min(0,w-50-x),Math.min(0,h-80-y))}
 }
}
function menuControls(){
 viewTitle();
 let all=isWhole(),fan=state.mode==='fan';
 pressedOn('all',all);pressedOn('single',!all);pressedOn('rect',!fan);pressedOn('radial',fan);
 $('views').hidden=all;$('worldSettings').hidden=!all;
 $('focusName').textContent=name(state.who);
 $('search').setAttribute('aria-label','Change person. Centered on '+name(state.who)+' · '+span(state.who));
 $('treeDepths').hidden=fan;$('fanRange').hidden=!fan;
 for(const key of ['above','below','depth'])$(key).value=state[key];
 $('rangeFrom').textContent='Generations from '+name(state.who);
 $('network').hidden=!all;$('mini').hidden=true;$('graphTip').hidden=true;plot.style.cursor='';
 $('canvas').classList.toggle('world',all);
 $('stage').classList.toggle('collapsed',state.collapsed);$('detail').hidden=state.collapsed;
 $('inspector').setAttribute('aria-expanded',String(!state.collapsed));
 $('inspector').querySelector('span').textContent=state.collapsed?'Show details':'Details';
 $('print').textContent=all?'Print current view':'Print branch';
 $('plot').setAttribute('aria-label',(all?'Whole tree. Change person to select any profile.':fan?'Ancestor fan. Tab to sectors and press Enter to select.':'Family tree. Tab to people and press Enter to select.')+' Arrow keys to pan, plus and minus to zoom, F to fit, slash to search.');
}
function paint(reset=false,keep=false){
 menuControls();if(!keep)detail();
 if(isWhole()){networkLayout();if(reset)fit();else transform();return}
 layout();draw();highlightCard();
 $('shown').textContent=fmt(rendered.size)+(rendered.size===1?' person':' people');
 const note=$('rangeNote'),key=$('keyline');
 let limit='';
 if(state.mode==='fan'){
  key.innerHTML='<b>'+((cards.length===1)?'No known parents':fanDepth+(fanDepth===1?' generation':' generations'))+'</b> · '+(fanDepth>8?'Zoom for names':'Pale gaps are unknown')+'<span class="repeatKey"> · ↻ Repeated person</span>';
  if(cards.length===1)limit='No parents recorded.';else if(fanDepth<state.depth)limit='Records reach '+fanDepth+(fanDepth===1?' generation.':' generations.')
 }else{
  const {above,below}=reached();
  const range=generationRange(above,below);
  const limitHit=above<state.above||below<state.below;
  if(limitHit)limit='Records reach '+above+' above and '+below+' below.';
  let label=limitHit?'Showing '+range:above+below?(above+below+1)+' generations':rendered.size>1?'Partners':'Center only';
  if(rendered.size===1&&limitHit)label=state.above&&state.below?'No relatives recorded':state.above?'No parents recorded':'No children recorded';
  key.innerHTML=label+(cards.length>rendered.size?'<span class="treeRepeat"> · ↻ Repeat<span>ed person</span></span>':'')
 }
 note.textContent=limit;note.hidden=!limit;
 if(reset)fit(true)
}
function changeMode(mode){
 if(mode===state.mode)return;
 push();
 if(mode==='whole'&&state.selection){state.who=state.selection;state.selection=''}
 state.mode=mode;
 if(!isWhole())state.individual=mode;
 paint(true)
}
$('all').onclick=()=>changeMode('whole');$('single').onclick=()=>changeMode(state.individual);
$('rect').onclick=()=>changeMode('tree');$('radial').onclick=()=>changeMode('fan');
// Keep a visible profile pinned to the same pixel, even when the two
// sides of a large branch expand by different amounts. Prefer the reader's
// selection, then the center person, then a card near the viewport center.
function changeDepth(side,next){
 next=Math.min(20,Math.max(side==='depth'?1:0,next));
 if(next===state[side])return;
 push();
 let {x,y,z,selection}=state,[w,h]=pv(),cx=w/2,cy=(h-46)/2;
 const visible=[],prev=cards;
 for(let c of prev){
  const px=c.x*z+x,py=c.y*z+y;
  if(px<0||px>w||py<0||py>h-40)continue;
  const score=(c.k===selection?-2:c===root?-1:0)*1e6+Math.hypot(px-cx,py-cy);
  visible.push({c,score})
 }
 visible.sort((a,b)=>a.score-b.score);
 state[side]=next;paint(false,true);
 const byKey=new Map();
 for(let c of cards){if(!byKey.has(c.k))byKey.set(c.k,[]);byKey.get(c.k).push(c)}
 // Repeated profiles can have multiple legitimate positions.
 function nearest(c){return byKey.get(c.k)?.reduce((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)<=Math.hypot(b.x-c.x,b.y-c.y)?a:b)}
 let pivot=visible.find(t=>byKey.has(t.c.k))?.c;
 if(pivot){
  let n=nearest(pivot);state.x=x+(pivot.x-n.x)*z;state.y=y+(pivot.y-n.y)*z
 }else{
  // The entire visible generation may have been removed. Follow the
  // recorded relationships back to the nearest person still on the chart.
  let start=visible[0]?.c||prev.reduce((a,b)=>Math.hypot(a.x*z+x-cx,a.y*z+y-cy)<=Math.hypot(b.x*z+x-cx,b.y*z+y-cy)?a:b);
  let q=new Set([start.k]),target=root;
  for(let k of q){if(byKey.has(k)){target=byKey.get(k)[0];break}
   for(let [rel] of G[k])q.add(rel)
  }
  state.x=cx-target.x*z;state.y=cy-target.y*z
 }
 if(selection&&prev.some(c=>c.k===selection)&&!byKey.has(selection)){
  state.selection='';detail();highlightCard()
 }
 transform()
}
for(const side of ['above','below','depth'])$(side).onchange=e=>changeDepth(side,+e.target.value);
function hideOptions(){$('moreOptions').hidden=true;$('optionsKey').setAttribute('aria-expanded','false')}
$('optionsKey').onclick=()=>{let open=$('moreOptions').hidden;$('moreOptions').hidden=!open;$('optionsKey').setAttribute('aria-expanded',open)};
document.addEventListener('click',e=>{if(!e.target.closest('#options')||e.target.closest('#moreOptions>button'))hideOptions()});
document.addEventListener('focusin',e=>{if(!e.target.closest('#options'))hideOptions()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('moreOptions').hidden){e.stopPropagation();hideOptions();$('optionsKey').focus()}});
$('returnHome').onclick=()=>go('tree',{who:JOHN,anchor:JOHN,selection:'',individual:'tree',mode:'tree',above:1,below:1,depth:4,init:false,collapsed:false,light:'',surname:''});
$('inspector').onclick=()=>{state.collapsed=!state.collapsed;menuControls();if(isWhole())scheduleNetwork()};
function zoom(f,x=pv()[0]/2,y=(pv()[1]-42)/2){
 // A shorter branch may inherit an even smaller scale. Do not jump up
 // to its new minimum when the user starts zooming back in.
 const low=isWhole()?zoomFloor():Math.min(state.z,zoomFloor());
 const z=Math.max(low,Math.min(isWhole()?135:state.mode==='fan'?24:3.6,state.z*f));
 if(z===state.z)return;
 const r=z/state.z;
 state.x=x+(state.x-x)*r;state.y=y+(state.y-y)*r;state.z=z;transform()
}
function move(dx,dy){state.x+=dx;state.y+=dy;transform()}
$('fit').onclick=()=>{push();fit()};$('zin').onclick=()=>zoom(isWhole()?1.85:1.32);$('zout').onclick=()=>zoom(isWhole()?1/1.85:1/1.32);$('reset').onclick=()=>{push();locatePerson()};
function resizeMode(active){document.body.classList.toggle('focusmode',active);$('full').textContent=active?'Exit full screen':'Full screen'}
$('full').onclick=async()=>{if(document.fullscreenElement){await document.exitFullscreen();return}if(document.body.classList.contains('focusmode')){resizeMode(false);return}try{await document.documentElement.requestFullscreen()}catch{resizeMode(true)}};
document.addEventListener('fullscreenchange',()=>resizeMode(!!document.fullscreenElement));
let oldW=0,oldH=0;new ResizeObserver(()=>{let [w,h]=pv();if(!w||!h){oldW=0;return}if(oldW){if(isWhole()&&Math.abs(state.z-Math.min((oldW-38)/1700,(oldH-84)/1050))<.0001)fit();else move((w-oldW)/2,(h-oldH)/2)}else if(bounds&&!state.init)fit(true);oldW=w;oldH=h}).observe(plot);
const coords=e=>{let r=plot.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]};
plot.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY*(e.deltaMode?16:1)))*(e.ctrlKey?.009:isWhole()?.004:.002)),...coords(e))},{passive:false});
let pointers=new Map(),start,moved,pressed;
function pinch(){let [[a,b],[c,d]]=[...pointers.values()];return [(a+c)/2,(b+d)/2,Math.hypot(a-c,b-d)]}
plot.onpointerdown=e=>{if(e.button!==0)return;let p=coords(e);pointers.set(e.pointerId,p);if(pointers.size===1){start=p;moved=false;pressed=isWhole()?networkHit(...p):e.target.closest('[data-k]')?.dataset.k;plot.focus({preventScroll:true})}else moved=true;plot.setPointerCapture(e.pointerId)};
plot.onpointermove=e=>{if(!pointers.has(e.pointerId))return;let p=coords(e),q=pointers.get(e.pointerId);
 if(pointers.size>=2){let [a,b,d]=pinch();pointers.set(e.pointerId,p);let [u,v,n]=pinch();if(d>1&&n>1)zoom(n/d,a,b);move(u-a,v-b)}
 else {pointers.set(e.pointerId,p);if(Math.hypot(p[0]-start[0],p[1]-start[1])>4)moved=true;if(moved)move(p[0]-q[0],p[1]-q[1])}
};
plot.onpointerup=e=>{if(!pointers.delete(e.pointerId))return;if(!moved&&pointers.size===0){if(isWhole())pickNetwork(pressed,...start);else if(pressed)inspectPerson(pressed)}};
plot.onpointercancel=e=>{moved=true;pointers.delete(e.pointerId)};
plot.addEventListener('focusin',e=>{let el=e.target.closest('[data-index]');if(!el)return;let c=cards[+el.dataset.index],x=c.x*state.z+state.x,y=c.y*state.z+state.y,[w,h]=pv();if(x<W/2*state.z||x>w-W/2*state.z||y<H/2*state.z||y>h-H/2*state.z-45)move(w/2-x,h/2-y-20)});
window.addEventListener('keydown',e=>{
 if($('dialog').open||$('viewer').open||e.metaKey||e.ctrlKey||e.altKey||e.target.matches('input,select,textarea'))return;
 if(e.key==='/'){e.preventDefault();search();return}
 if(state.page!=='tree'||!$('archiveMenu').hidden)return;let k=e.key;
 if(k==='Escape'&&document.body.classList.contains('focusmode')&&!document.fullscreenElement){resizeMode(false);return}
 if((k==='Enter'||k===' ')&&e.target.dataset.k){e.preventDefault();inspectPerson(e.target.dataset.k);plot.focus({preventScroll:true});return}
 if(k==='Escape'&&state.selection){e.preventDefault();if(trail.at(-1)?.who===state.who&&!trail.at(-1)?.selection)back();else inspectPerson(state.who);return}
 if(e.target.closest('#detail,#options,header'))return;
 let a={ArrowUp:()=>move(0,65),ArrowDown:()=>move(0,-65),ArrowLeft:()=>move(65,0),ArrowRight:()=>move(-65,0),'+':()=>zoom(1.25),'=':()=>zoom(1.25),'-':()=>zoom(.8),f:()=>$('fit').click(),Home:()=>$('reset').click(),Backspace:back};
 if(Object.hasOwn(a,k)){e.preventDefault();a[k]()}
});
function branchTip(e){
 if(isWhole()||state.mode==='fan')return;
 const tip=$('graphTip'),el=e.target.closest('[data-k]');
 if(!el||e.buttons||e.pointerType==='touch'||state.z>=.85){tip.hidden=true;return}
 let k=el.dataset.k;
 tip.textContent=name(k)+' · '+span(k)+(cards[el.dataset.index]?.rep?' · Repeated person':'');tip.hidden=false;
 let [w,h]=pv(),[x,y]=e.type==='focusin'?[w/2,4]:coords(e);
 tip.style.left=Math.max(6,Math.min(x+14,w-tip.offsetWidth-7))+'px';
 tip.style.top=Math.max(5,Math.min(h-tip.offsetHeight-6,y>tip.offsetHeight+20?y-14-tip.offsetHeight:y+16))+'px'
}
for(let type of ['pointermove','focusin'])plot.addEventListener(type,branchTip);
plot.addEventListener('focusout',()=>{$('graphTip').hidden=true});
function printBranch(){
 if(isWhole()){printNetwork();return}
 let list=uniq(blocks),sheets=[];
 function box(k,kind){return '<div><strong>'+esc(name(k))+'</strong> · '+esc(span(k))+'<br><small>'+esc(kind)+' · '+ident(k)+' '+(DATA.prefs[k]?'['+DATA.prefs[k][0].join(', ')+']':k==='L3'?'[25, 26]':isNew(k)?'[4, 6–8]':'[1]')+'</small></div>'}
 if(!list.length){let f=state.who==='L3'?'LF2':isNew(state.who)?[...parents(state.who),...unions(state.who)][0][0]:'';sheets.push(['Single profile'+(f?' · '+f:''),box(state.who,'Selected'),'',f])}
 for(let f of list){let [id,pp,cc]=fam[f];let chosen=cc.filter(c=>rendered.has(c[0]));let adults=pp.filter(Boolean).map(k=>box(k,id==='LF2'?'Mother':'Partner or parent')).join('');
 for(let i=0;i<Math.max(1,chosen.length);i+=6)sheets.push([id+(chosen.length>6?' · children '+(i+1)+'–'+Math.min(i+6,chosen.length):''),adults,chosen.slice(i,i+6).map(([k,ra,rb])=>box(k,'Child'+(ra?' · first parent '+ra:'')+(rb?' · second parent '+rb:''))).join(''),id.startsWith('LF')?id:''])}
 const locators={
 LF1:' [4] Duplin Co., NC, marriage license 279, parent fields, 2 Apr 1955, return 7 Apr, image 13,561. [6] 1950 US census, Kenansville, NC, ED 31-24, sheet 20, lines 9–11. [7] Bob Grady, The Duplin Times, 10 May 1956, p. 1, cols. 6–7. [8] M. and K. Lanier, Golden Grove &amp; Farrior Cemetery survey, Mar 2010, Ingram markers 294–295.',
 LF2:' [25] 1900 US census, Edgar, ward 1, Clay Co., Nebraska, ED 28, sheet 1B, dwelling 16, line 55, cols. 11–12, T623 roll 920. [26] 1910 US census, Seattle, ward 7, King Co., Washington, ED 128, sheet 10B, line 66, cols. 9–11, T624 roll 1660.'
 };
 for(let [id,[ns,loc]]of Object.entries(DATA.fproof))locators[id]=' ['+ns.join(', ')+'] '+esc(loc)+' · See the Bibliography and Discoveries by family ID.';
 $('paper').innerHTML=sheets.map(([id,pp,cc,ad],i)=>'<div class="sheet"><div class="row"><span>ONG FAMILY HISTORY</span><span>'+(i+1)+' / '+sheets.length+'</span></div><hr><h2>'+esc(name(state.who))+' · '+(state.mode==='fan'?'Fan pedigree':'Tree')+'</h2><p>'+ (state.mode==='tree'?generationRange(reached().above,reached().below):cards.length===1?'No parents recorded':fanDepth+(fanDepth===1?' generation':' generations'))+' · Group '+id+' · '+(ad==='LF2'?'Maternal link [25, 26]. Two census counts imply one more child of Mary Emma. Identity and paternity are unknown.':ad?'See household sources below':'Tree only — unverified')+'</p><div class="printrow">'+pp+'</div>'+(cc?'<h3>Children in this view</h3><div class="printrow">'+cc+'</div>':'')+'<hr><p><small>Repeated IDs are one profile. Only children drawn in the selected branch are listed. Each family ID identifies the links on this sheet.</small></p><p><small>[1] Ancestry, Ong Family History Tree, 68532106, 28 Dec 2026 GEDCOM. See the individual and family IDs above. Private IDs are local codes.'+(locators[ad]||'')+'</small></p></div>').join('');
 document.body.classList.add('printing')
}
$('print').onclick=()=>{hideOptions();printBranch();window.print()};window.addEventListener('beforeprint',()=>{if(state.page==='tree'&&!document.body.classList.contains('printing'))printBranch()});window.addEventListener('afterprint',()=>document.body.classList.remove('printing'));
