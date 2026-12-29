/* Local place index. Numeric GeoNames keys keep same-name places separate. */
function ongPlaceRows(geo) {
 const all=new Map(),townIds=new Map(geo.places.map(p=>[p.id,p]));
 const originalNames=new Map(geo.places.filter(p=>p.origin!=='v2').map(p=>[norm(p.name),p]));
 const unresolved=new Map();
 function locate(raw,preferred){
  const found=townIds.get(preferred??geo.pinFor?.[raw]);
  if(found)return found;
  const label=raw.trim(),key=label.toLocaleLowerCase();
  if(!unresolved.has(key))unresolved.set(key,{id:'u'+unresolved.size,name:label,area:'Recorded locality · no map point',unmapped:true});
  return unresolved.get(key);
 }
 function storeRow(town,keys,date,title,kind,loc,ns,context){
  if(!town||!keys.length||keys.some(k=>!P[k]||priv(k)))return;
  const key=JSON.stringify([town.id,keys.slice().sort(),norm(date),norm(title),kind]);
  let row=all.get(key);
  if(!row){
   row={town,keys,date,title,kind,locs:[],ns:[],context,term:'',years:(date.match(/\b\d{3,4}\b/g)||[]).map(Number)};
   all.set(key,row);
  }
  if(loc&&!row.locs.includes(loc))row.locs.push(loc);
  row.ns=uniq([...row.ns,...ns]);
 }
 function original(events,keys,pointer){
  for(const [t,d,s] of events||[]){
   if(!s)continue;
   const town=locate(s);if(!town)continue;
   const title=label[t]||t;
   storeRow(town,keys,d||'',title,title,pointer+' · '+t+' · '+(d||'Undated')+' · PLAC '+s+' · Tree only — unverified.',[],s);
  }
 }
 for(const k of ids)if(!priv(k)&&!isNew(k))original(P[k][3],[k],ident(k));
 for(const [f,pp,,ev] of F)if(!f.startsWith('L'))original(ev,pp.filter(Boolean),'@'+f+'@');
 for(const [place,k,date,title,ns,locator,pin,isAddition] of DATA.mapRows||[]){
  const id=String(k).replace(/^@?I(?=\d)/,'').replace(/@$/,'');
  const town=isAddition?locate(place,pin):townIds.get(pin)||originalNames.get(norm(place))||locate(place);
  const pair=title.match(/^Marriage · (LF[A-Z0-9]+)/)?.[1];
  const keys=pair&&fam[pair]?fam[pair][1].filter(Boolean):[id];
  storeRow(town,keys,String(date||''),title,'Research',locator||'',ns.map(Number),place);
 }
 for(const r of all.values())r.term=norm([r.town.name,r.town.area,r.town.level||'',r.town.alt||'',r.context,r.title,...r.keys.flatMap(k=>[ident(k),name(k),...aliases(k)])].join(' '));
 return [...all.values()].sort((a,b)=>num(a.date)-num(b.date)||ordkeys[a.keys[0]].localeCompare(ordkeys[b.keys[0]]));
}

function initMap(){
 const host=$('places');if(!host||host.querySelector('.om-layout'))return;
 const geo=DATA.geo,rows=ongPlaceRows(geo),places=uniq(rows.map(r=>r.town)).sort((a,b)=>a.name.localeCompare(b.name)||a.area.localeCompare(b.area));
 const points=places.filter(p=>!p.unmapped);
 const kinds=uniq(rows.filter(r=>r.kind!=='Research').map(r=>r.kind)).sort();
 const count=(n,one,many=one+'s')=>fmt(n)+' '+(n===1?one:many);
 const atts=(s)=>'aria-label="'+esc(s)+'" title="'+esc(s)+'"';
 host.innerHTML=`<div class="om-layout">
 <div class="om-west">
 <div id="om-plane" role="region" tabindex="0" aria-label="Offline family map. Arrow keys pan. Plus and minus zoom. Home fits all markers. Select a numbered group to zoom or choose a place in the list.">
 <canvas id="om-canvas" aria-hidden="true"></canvas><div id="om-marks"></div>
 <div class="om-tools">${btn('+','id="om-plus" '+atts('Zoom in'))}${btn('−','id="om-minus" '+atts('Zoom out'))}${btn('<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M1.5 6V1.5H6M12 1.5h4.5V6M16.5 12v4.5H12M6 16.5H1.5V12"/></svg>','id="om-fit" '+atts('Fit matching places'))}</div>
 <div class="om-key"><i></i> Town <em></em> Area <b>3</b> Cluster</div><div id="om-unmapped" hidden></div>
 </div>
 <div class="om-credit"><span>${srclink(geo.url,'Natural Earth')} · ${srclink(geo.census,'U.S. Census')} · ${srclink(geo.geoUrl,'© GeoNames')} ${srclink(geo.license,'CC BY 4.0')}</span>${btn('Map sources','id="om-about"','link')}</div>
 </div>
 <aside class="om-east" aria-label="Map locations and events">
 <div class="om-head"><div class="om-line"><h1>Map</h1>${btn('Clear all','id="om-clear" hidden','link')}</div>
 <div class="om-controls">
 <input id="om-query" type="search" placeholder="Person or place" aria-label="Filter by person, alias, ID or place" autocomplete="off">
 <button id="om-toggle" type="button" aria-controls="om-filters" aria-expanded="false">Filters<span id="om-active"></span></button>
 <div id="om-filters" hidden>
 <label>Year or range<input id="om-year" type="text" placeholder="1850–1900" maxlength="11" aria-label="Event year or year range" autocomplete="off"></label>
 <label>Event type<select id="om-kind" aria-label="Filter by event"><option value="">All events</option>${rows.some(r=>r.kind==='Research')?'<option value="Research">Research notes</option>':''}${kinds.map(k=>'<option>'+esc(k)+'</option>').join('')}</select></label>
 <div id="om-scope" role="group" aria-label="Place coverage"><button data-coverage="all" aria-pressed="true">All</button><button data-coverage="mapped">On map</button><button data-coverage="text">List only</button></div></div>
 </div><div id="om-count" role="status" aria-live="polite"></div></div>
 <div id="om-list" tabindex="0" role="region" aria-label="Matching places and records"></div>
 <div class="om-index">${btn('Find people in the tree →','id="om-index"','link')}</div>
 </aside></div>`;
 const plane=$('om-plane'),canvas=$('om-canvas'),ctx=canvas.getContext('2d'),marks=$('om-marks'),list=$('om-list'),
 query=$('om-query'),when=$('om-year'),kind=$('om-kind');
 const toggle=$('om-toggle'),filters=$('om-filters'),clear=$('om-clear');
 function showFilters(open){
  filters.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
 }
 toggle.onclick=()=>showFilters(filters.hidden);
 host.querySelector('.om-controls').onkeydown=e=>{
  if(e.key==='Escape'&&!filters.hidden&&e.target!==query){e.preventDefault();showFilters(false);toggle.focus({preventScroll:true})}
 };
 const clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),rad=Math.PI/180,proj=lat=>-Math.asinh(Math.tan(clamp(lat,-85,85)*rad))/rad;
 const xy=new Map(points.map(p=>[p,[p.lon,proj(p.lat)]]));
 const makeLayer=paths=>{
  const path=new Path2D();
  for(const points of paths)for(let j=0;j<points.length;j++){
   const [x,y]=points[j]; if(!j)path.moveTo(x,proj(y));else path.lineTo(x,proj(y));
  }
  return path;
 };
 const land=makeLayer(geo.polys),borders=makeLayer(geo.borders),states=makeLayer(geo.states),lakes=makeLayer(geo.lakes);
 let width=0,height=0,dpr=1,scale=1,cx=0,cy=0,lo=1,hi=1200,raf=0,fitted=true,selected=null,limit=40,matching=[],byTown=new Map(),active=[],available=[],unfiltered=[],coverage="all",listLimit=65,groupOnly=null;
 const pinNodes=new Map(),pointers=new Map();
 const loc=(p)=>{const [x,y]=xy.get(p);return [width/2+(x-cx)*scale,height/2+(y-cy)*scale]};
 function clusters(){
  // A spatial hash makes all-place overviews affordable during a drag.
  let groups=[];
  for(const p of active){
   const [x,y]=loc(p);
   if(x>-55&&x<width+55&&y>-55&&y<height+55)groups.push({points:[p],x,y});
  }
  const gap=45;
  for(;;){
   const cells=new Map(),out=[],key=(x,y)=>x+','+y;
   const insert=g=>{
    const id=key(Math.floor(g.x/gap),Math.floor(g.y/gap));
    if(!cells.has(id))cells.set(id,new Set());
    cells.get(id).add(g);g.cell=id;
   };
   for(const g of groups){
    const col=Math.floor(g.x/gap),row=Math.floor(g.y/gap);
    let best=gap*gap,near=null;
    for(let u=col-1;u<=col+1;u++)for(let v=row-1;v<=row+1;v++){
     const bucket=cells.get(key(u,v));if(!bucket)continue;
     for(const a of bucket){
      const d=(g.x-a.x)**2+(g.y-a.y)**2;
      if(d<best){near=a;best=d}
     }
    }
    if(!near){out.push(g);insert(g);continue}
    cells.get(near.cell).delete(near);
    const ratio=g.points.length/(near.points.length+g.points.length);
    near.x+=(g.x-near.x)*ratio;near.y+=(g.y-near.y)*ratio;
    near.points.push(...g.points);insert(near);
   }
   if(groups.length===out.length)break;
   groups=out;
  }
  return groups;
 }
 function showPins(){
  const nodes=new Set(),occupied=[[4,4,60,144],[4,height-46,200,height]];
  const groups=clusters().filter(g=>g.x>=-20&&g.x<=width+20&&g.y>=-20&&g.y<=height+20);
  for(const {x,y} of groups)occupied.push([x-18,y-18,x+18,y+18]);
  groups.sort((a,b)=>Number(b.points.includes(selected))-Number(a.points.includes(selected)));
  for(const {x,y,points} of groups){
   const multi=points.length>1,has=points.includes(selected),id=points.map(p=>p.id).join('_'),town=points[0];nodes.add(id);
   let b=pinNodes.get(id);
   if(!b){
    b=document.createElement('button');b.type='button';
    b.title=multi?count(points.length,'place')+' · '+points.slice(0,4).map(p=>p.name).join(', ')+(points.length>4?'…':'')+' · Zoom and list':town.name+' · '+town.area;
    b.setAttribute('aria-label',b.title);
    b.innerHTML='<span>'+(multi?points.length:'')+'</span>';
    b.onclick=()=>{if(multi){groupOnly=new Set(points);selected=null;filter(true);fit(points);plane.focus({preventScroll:true})}else selectTown(town,false)};
    marks.append(b);pinNodes.set(id,b);
   }
   b.className='om-pin'+(multi?' om-many':town.level!=='Settlement'?' om-area':'')+(has?' om-chosen':'');
   if(!multi)b.setAttribute('aria-pressed',String(has));
   b.style.transform='translate('+Math.round(x-19)+'px,'+Math.round(y-19)+'px)';
   if(multi)continue;
   ctx.font=(has?'bold ':'600 ')+(has?'14':'12')+'px Arial, sans-serif';
   const w=ctx.measureText(town.name).width+8;
   for(const [left,top] of [[x+10,y-10],[x-w-10,y-10],[x-w/2,y+10],[x-w/2,y-30]]){
    const right=left+w,bottom=top+20;
    if(left<1||right>width-1||top<1||bottom>height-1||occupied.some(([a,b,c,d])=>left<c&&right>a&&top<d&&bottom>b))continue;
    occupied.push([left,top,right,bottom]);ctx.lineWidth=3.5;ctx.strokeStyle='rgba(255,253,246,.94)';ctx.strokeText(town.name,left+4,top+14);
    ctx.fillStyle=has?'#883e16':'#334b57';ctx.fillText(town.name,left+4,top+14);break;
   }
  }
  for(const [id,b] of pinNodes)if(!nodes.has(id)){b.remove();pinNodes.delete(id)}
 }
 function draw(){
  raf=0;if(!width||!height||host.hidden)return;
  cx=clamp(cx,-180,180);cy=clamp(cy,-165,165);
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);ctx.save();
  ctx.translate(width/2-cx*scale,height/2-cy*scale);ctx.scale(scale,scale);ctx.lineJoin='round';ctx.lineCap='round';
  const line=(p,color,w)=>{ctx.strokeStyle=color;ctx.lineWidth=w/scale;ctx.stroke(p)};
  ctx.fillStyle='#faf7ec';ctx.fill(land,'evenodd');line(land,'#adbfbd',.8);
  if(scale>=3)line(states,'#ced0c2',.78);
  line(borders,'#b6bcae',.85);
  ctx.fillStyle='#d9eaf0';ctx.fill(lakes,'evenodd');line(lakes,'#b6c9c7',.5);ctx.restore();showPins();
  $('om-plus').disabled=scale>=hi-.001;$('om-minus').disabled=scale<=lo+.001;
 }
 function repaint(){if(!raf)raf=requestAnimationFrame(draw)}
 function fit(group=active){
  fitted=group===active;
  if(!group.length)group=points;
  if(!group.length||!width)return;
  const xx=group.map(p=>xy.get(p)[0]),yy=group.map(p=>xy.get(p)[1]),a=Math.min(...xx),b=Math.max(...xx),c=Math.min(...yy),d=Math.max(...yy);
  cx=(a+b)/2;cy=(c+d)/2;
  // Leave space for the zoom buttons, including on a narrow touch screen.
  const left=Math.min(78,width*.20),right=Math.min(68,width*.09);
  scale=clamp(Math.min((width-left-right)/Math.max(b-a,.008),(height-Math.min(130,height*.34))/Math.max(d-c,.008)),lo,group.length===1?22:hi);
  if(group.length>1)cx-=(left-right)/(2*scale);
  repaint();
 }
 function resize(){
  const w=plane.clientWidth,h=plane.clientHeight;if(!(w&&h))return;
  const first=!width;width=w;height=h;lo=Math.min(width/360,height/225);hi=4200;
  dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  if(first||fitted)fit();else repaint();
 }
 function zoomAt(f,x=width/2,y=height/2,nx=x,ny=y){
  const s=clamp(scale*f,lo,hi);fitted=false;
  cx+=(x-width/2)/scale-(nx-width/2)/s;cy+=(y-height/2)/scale-(ny-height/2)/s;scale=s;repaint();
 }
 function local(e){let r=plane.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 plane.addEventListener('wheel',e=>{
  e.preventDefault();zoomAt(Math.exp(-clamp(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?height:1)*(e.ctrlKey?.01:.002),-.7,.7)),...local(e))
 },{passive:false});
 plane.ondblclick=e=>{if(!e.target.closest('button'))zoomAt(2,...local(e))};
 plane.onpointerdown=e=>{
  if(e.button!==0||e.target.closest('button'))return;
  plane.setPointerCapture(e.pointerId);pointers.set(e.pointerId,local(e));plane.classList.add('om-drag');
 };
 function gesture(){
  const [a,b]=[...pointers.values()];
  return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))]:[...a,1];
 }
 plane.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return;
  const [x,y,z]=gesture();pointers.set(e.pointerId,local(e));const [u,v,r]=gesture();zoomAt(r/z,x,y,u,v);
 };
 plane.onlostpointercapture=plane.onpointerup=plane.onpointercancel=e=>{pointers.delete(e.pointerId);if(!pointers.size)plane.classList.remove('om-drag')};
 plane.onkeydown=e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const move={ArrowLeft:[-75,0],ArrowRight:[75,0],ArrowUp:[0,-75],ArrowDown:[0,75]}[e.key];
  if(move){cx+=move[0]/scale;cy+=move[1]/scale;fitted=false;repaint()}
  else if(e.key==='Home'||e.key==='f')fit();
  else if('+-='.includes(e.key))zoomAt(e.key==='-'?1/1.5:1.5);
  else return;
  e.preventDefault();
 };
 $('om-plus').onclick=()=>zoomAt(1.6);$('om-minus').onclick=()=>zoomAt(1/1.6);$('om-fit').onclick=()=>fit();
 const numbers=arr=>count(uniq(arr.flatMap(r=>r.keys)).length,'person','people')+' · '+count(arr.length,'event');
 function refsFor(r){
  const spot=r.locs.join(' / ');
  return r.kind!=='Research'?ref(1,spot):r.ns.map(n=>ref(n,spot||[r.town.name,r.date,r.title].filter(Boolean).join(' · '))).join('');
 }
 const rowHtml=r=>'<div class="om-row'+(r.kind==='Research'?' om-research':'')+'"><small>'+esc(r.date||'Undated')+' · '+(r.kind==='Research'?'Research':'Tree only · unverified')+'</small><div>'+
  r.keys.map(k=>person(k)).join(' &amp; ')+'</div><span>'+esc(r.title)+'</span> '+refsFor(r)+(r.kind!=='Research'&&!r.town.unmapped?'<small class="om-raw">'+esc(r.context)+'</small>':'')+'</div>';
 function sourceLink(){return btn('ⓘ','data-om-info '+atts('How places and events were counted'),'om-info')}
 function details(p){
  if(p.unmapped)return '<span>Recorded as written · no verified map point</span>';
  const kind=p.level==='Settlement'?'Modern settlement':p.level+' reference point';
  return '<span>'+esc(p.area)+' · '+esc(kind)+'</span><details class="om-locator"><summary>Coordinates and source</summary>'+
   '<div>'+p.lat+'°, '+p.lon+'° · '+srclink(p.url,p.cite)+' '+srclink(p.dataset,'Data file')+'</div></details>';
 }
 function placeHtml(p){
  return btn('<span><strong>'+esc(p.name)+'</strong><small>'+esc(p.area)+'</small></span><span>'+count(byTown.get(p).length,'event')+' &nbsp; ›</span>','data-om-place="'+p.id+'"','om-item'+(p.unmapped?' om-no-point':''));
 }
 function renderList(){
  const subset=selected?byTown.get(selected)||[]:matching;
  $('om-count').innerHTML='<span>'+(selected?esc(selected.name):count(available.length,'place'))+' · '+numbers(subset)+'</span>'+sourceLink();
  const banner=$('om-unmapped');
  banner.hidden=!!active.length&&!selected?.unmapped;
  if(!banner.hidden)banner.textContent=selected?.unmapped?'No verified point for this locality':matching.length?'These entries have no verified map point.':'No places match the filters.';
  const back=groupOnly?btn('← Clear map selection','data-om-all','link om-uncluster'):'';
  if(selected){
   list.innerHTML='<div class="om-town">'+btn('← Matching places','data-om-back','link')+'<h2>'+esc(selected.name)+'</h2>'+details(selected)+'</div>'+
    (subset.length?subset.slice(0,limit).map(rowHtml).join(''):'<p>No matching events here.</p>')+
    (subset.length>limit?btn('Show more events','data-om-more','om-next'):'');
  }else{
   list.innerHTML=back+(available.length?available.slice(0,listLimit).map(placeHtml).join('')+(available.length>listLimit?btn('Show more places','data-om-next','om-next'):''):
   '<p>No matching places. Clear the filters or search the full tree below.</p>');
  }
  list.scrollTop=0;
 }
 function selectTown(p,fromList){
  const change=selected!==p;selected=p;limit=40;
  if(p&&!p.unmapped){
   const [x,y]=xy.get(p),[u,v]=loc(p);
   if(fromList||u<75||v<40||u>width-75||v>height-40){
    cx=x;cy=y;fitted=false;
    const nearest=Math.min(...active.filter(q=>q!==p).map(q=>Math.hypot(x-xy.get(q)[0],y-xy.get(q)[1])));
    if(fromList&&change)scale=clamp(Math.max(12,Number.isFinite(nearest)?62/nearest:0),lo,hi);
   }
   repaint();
  }else if(!p)fit();else repaint();
  renderList();if(fromList)list.focus({preventScroll:true});
 }
 function filter(keepGroup=false){
  if(keepGroup!==true)groupOnly=null;
  const q=norm(query.value),yearInput=when.value.trim(),range=yearInput.match(/^(\d{3,4})\s*[-–]\s*(\d{3,4})$/);
  const applied=[yearInput,kind.value,coverage==='mapped'?'On map':coverage==='text'?'List only':''].filter(Boolean);
  clear.hidden=!(applied.length||query.value||groupOnly);
  $('om-active').textContent=applied.length?' ('+applied.length+')':'';
  toggle.title=applied.length?applied.join(' · '):'Year, event type and map coverage';
  function time(r){
   if(!yearInput)return true;
   if(!r.years.length)return false;
   if(!range&&yearInput.length<4)return r.years.some(y=>String(y).startsWith(yearInput));
   const a=range?Number(range[1]):Number(yearInput),b=range?Number(range[2]):a;
   return Math.max(...r.years)>=a&&Math.min(...r.years)<=b;
  }
  unfiltered=rows.filter(r=>(!kind.value||kind.value===r.kind)&&(!q||match(r.term,q))&&time(r)&&(!groupOnly||groupOnly.has(r.town)));
  const all=new Set(),pins=new Set();
  for(const row of unfiltered){all.add(row.town);if(!row.town.unmapped)pins.add(row.town)}
  for(const el of $('om-scope').querySelectorAll('button')){
   const k=el.dataset.coverage;
   el.setAttribute('aria-pressed',String(coverage===k));
   el.innerHTML=({all:'All',mapped:'On map',text:'List only'})[k]+' <b>'+fmt(k==='all'?all.size:k==='mapped'?pins.size:all.size-pins.size)+'</b>';
  }
  matching=unfiltered.filter(r=>coverage==='all'||(coverage==='mapped'?!r.town.unmapped:r.town.unmapped));
  byTown=new Map();for(const r of matching){if(!byTown.has(r.town))byTown.set(r.town,[]);byTown.get(r.town).push(r)}
  available=places.filter(p=>byTown.has(p)).sort((a,b)=>byTown.get(b).length-byTown.get(a).length);
  active=available.filter(p=>!p.unmapped);if(!byTown.has(selected))selected=null;
  limit=40;listLimit=65;renderList();if(!selected)fit();else repaint();
 }
 const reset=()=>{
  let focused=document.activeElement===clear;
  coverage='all';query.value='';when.value='';kind.value='';selected=null;filter();showFilters(false);
  if(focused)query.focus({preventScroll:true})
 };
 clear.onclick=reset;query.oninput=when.oninput=kind.onchange=filter;
 query.onkeydown=e=>{if(e.key==='Enter'&&available.length===1)selectTown(available[0],true)};
 $('om-index').onclick=()=>search([query.value,when.value].filter(Boolean).join(' '));
 function about(){
  const table=Object.entries(points.reduce((a,p)=>{a[p.level]=(a[p.level]||0)+1;return a},{}));
  modal('Map sources and coverage','<p>Each place in this index comes from a public-facing individual or family event, or a cited research entry. The searchable list keeps uncertain locations in their original wording. '+ref(1,'Snapshot · visible event PLAC fields. Each event row gives its own source.')+'</p>'+
   '<p>Of '+fmt(places.length)+' place entries, '+fmt(points.length)+' have map points. '+table.map(([k,v])=>esc(k)+' · '+fmt(v)).join(' / ')+'. The totals cover the whole index before filters. Each dot represents a present-day settlement. A square locates a broader area. Neither shows an address, a historical boundary or a route.</p>'+
   '<p>Click a cluster to see its places and zoom. Drag or use the arrow keys to pan. Pinch, scroll or use + and − to zoom. Home fits the matching places. Enter one year or a range such as 1850–1900. Leave the year empty to include undated entries.</p>'+
   '<p>Matching uses the locality and region, checking the county when given. Township and county markers require explicit labels. Ambiguous or unmatched names remain searchable under List only. Open a place for the coordinates, exact gazetteer reference and individual citations.</p>'+
   '<p>Counts reflect distinct profile IDs and events in the results. Partners share one family event. Repeated entries for the same place, people, date, type and wording count once. Research entries are counted separately. Cluster numbers count places.</p>'+
   '<p>'+esc(geo.credit)+' '+refs([313,314,315,316])+' '+srclink(geo.url,'Land and lakes')+' · '+srclink(geo.boundariesUrl,'Modern boundaries')+' · '+srclink(geo.geoUrl,'GeoNames fields')+' · '+srclink(geo.license,'Licence')+'</p>'+
   '<p>'+srclink(geo.codes[0],'GeoNames regions')+' · '+srclink(geo.codes[1],'GeoNames districts')+' · '+srclink(geo.census,'U.S. Census Bureau · 2024 Gazetteer Files')+'. Area points use the Census Bureau’s representative latitudes and longitudes. Gazetteer extracts accessed 28 Dec 2026.</p>'+
   (selected?'<h3>'+esc(selected.name)+'</h3>'+details(selected):''));
 }
 $('om-about').onclick=about;
 host.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-om-info'))about();
  if(b.dataset.coverage){coverage=b.dataset.coverage;selected=null;filter()}
  if(b.hasAttribute('data-om-back'))selectTown(null,true);
  if(b.hasAttribute('data-om-all')){groupOnly=null;selected=null;filter()}
  if(b.hasAttribute('data-om-next')){
   const start=listLimit;listLimit+=100;
   b.insertAdjacentHTML('beforebegin',available.slice(start,listLimit).map(placeHtml).join(''));
   list.querySelectorAll('.om-item')[start]?.focus({preventScroll:true});
   if(listLimit>=available.length)b.remove();
  }
  if(b.dataset.omPlace)selectTown(places.find(p=>String(p.id)===b.dataset.omPlace),true);
  if(b.hasAttribute('data-om-more')){
   const subset=byTown.get(selected),start=limit;limit+=40;
   b.insertAdjacentHTML('beforebegin',subset.slice(start,limit).map(rowHtml).join(''));
   list.querySelectorAll('.om-row')[start]?.querySelector('button')?.focus({preventScroll:true});
   if(limit>=subset.length)b.remove();
  }
 });
 filter();resize();new ResizeObserver(resize).observe(plane);
}
