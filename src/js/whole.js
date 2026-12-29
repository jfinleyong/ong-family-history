// Geometry is calculated locally. Every vertex is keyed by
// profile ID. Only recorded partner and parent–child edges are drawn.
const network=$('network'),pen=network.getContext('2d'),ntints=['#19665e','#b55d37','#5678a0','#855474','#9d752c','#377e8c','#697f42','#895646','#3f527c','#398570','#984465'];
const netPoints={},netEdges=[],netSource=new Set();
for(const k of ids){
 let [x,y,group]=DATA.positions[k];
 netPoints[k]={k,x,y,group,c:ntints[group%ntints.length],family:P[k][1]||'',n:name(k),degree:G[k].length}
}
for(const k of ids)for(const [j,r,f] of G[k]){
 if(j<=k)continue;
 let key=k+'|'+j;
 if(netSource.has(key))continue;
 netSource.add(key);
 netEdges.push({a:netPoints[k],b:netPoints[j],pair:r==='partner'})
}
let visiblePoints=[],visibleEdges=[],regionLabels=[],networkMatches=new Set(),networkRoute=[],netRaf=0,netTargets=[],miniCanvas;
const netFit=()=>Math.max(.02,Math.min((pv()[0]-38)/1700,(pv()[1]-84)/1050));
function centerNetwork(x,y,z){
 let [w,h]=pv();state.z=z;state.x=w/2-x*z;state.y=(h-44)/2-y*z;state.init=true;transform()
}
function locateWhole(){let p=netPoints[state.who];centerNetwork(p.x,p.y,Math.max(state.z,Math.min(19,pv()[0]/39)))}
function prepareNames(){
 // One surname marker per area, using the nearest actual bearer of that
 // name to the center of the local group. No caption identifies a private ID.
 let tiles=new Map();
 for(let p of visiblePoints)if(p.family&&component[p.k]===0&&p.family.length<22&&!/^[?(.\[\-_]/.test(p.family)){
  let id=[p.group,Math.floor(p.x/170),Math.floor(p.y/130),p.family].join('|');
  if(!tiles.has(id))tiles.set(id,[]);tiles.get(id).push(p)
 }
 regionLabels=[];
 for(let pts of tiles.values()){
  if(pts.length<3)continue;
  let x=0,y=0;for(let p of pts){x+=p.x;y+=p.y}x/=pts.length;y/=pts.length;
  let d=p=>(p.x-x)**2+(p.y-y)**2;
  let p=pts.reduce((a,b)=>d(a)<d(b)?a:b);regionLabels.push({p,count:pts.length})
 }
 regionLabels.sort((a,b)=>b.count-a.count)
}
function getRoute(){
 let prev=routeTo(state.anchor,state.who),route=[];
 if(!prev)return [];
 for(let i=state.who;i;){route.push(netPoints[i]);i=prev.get(i)?.[0]}
 return route.reverse()
}
function networkLayout(){
 branchView=null;fanHide();forest.innerHTML='';cards=[];blocks=[];lines=[];root=netPoints[state.who];bounds={x1:0,y1:0,x2:1700,y2:1050};
 visiblePoints=ids.map(k=>netPoints[k]);visibleEdges=netEdges;
 rendered=new Set(visiblePoints.map(p=>p.k));networkRoute=[];networkMatches.clear();netTargets=[];
 let l=state.light;
 if(l==='route'){networkRoute=getRoute();for(let p of networkRoute)networkMatches.add(p.k)}
 else if(l)for(let p of visiblePoints){
  if(l==='ong'?/^(ong|onge)$/i.test(p.family):p.family===state.surname)networkMatches.add(p.k)
 }
 prepareNames();
 let opt=$('highlight').querySelector('[value="custom"]');
 if(l==='custom'){if(!opt){opt=new Option('','custom');$('highlight').add(opt,3)}opt.textContent=oneline(state.surname,19)}
 else if(opt)opt.remove();
 viewTitle();$('highlight').value=l;
 if(l==='route'&&state.anchor!==state.who)$('detail').querySelector('.pathPanel')?.setAttribute('open','');
 $('shown').textContent=fmt(rendered.size)+' people';
 $('keyline').textContent=l==='route'?(networkRoute.length>1?(networkRoute.length-1)+(networkRoute.length===2?' link from ':' links from ')+name(state.anchor):'Choose another person to trace a path'):l?fmt(networkMatches.size)+' highlighted · '+(l==='ong'?'Ong & Onge':state.surname):'One dot per person · Zoom for names';
 if(!miniCanvas)makeMini()
}
function showRoute(){
 if(state.page!=='tree')return;
 push();state.who=inspected();state.selection='';state.mode='whole';state.light='route';paint(true);fitRoute()
}
function fitRoute(){
 if(networkRoute.length<2){fit();return}
 let [w,h]=pv(),x=networkRoute.map(p=>p.x),y=networkRoute.map(p=>p.y),a=Math.min(...x),b=Math.max(...x),c=Math.min(...y),d=Math.max(...y);
 centerNetwork((a+b)/2,(c+d)/2,Math.max(netFit(),Math.min(22,(w-124)/(b-a+3),(h-145)/(d-c+3))))
}
function setHighlight(v,surname=''){
 push();state.light=v;state.surname=surname;networkLayout();if(v==='route')fitRoute();else fit()
}
$('highlight').onchange=e=>{
 let v=e.target.value;
 if(v!=='pick'){setHighlight(v,v==='custom'?state.surname:'');hideOptions();$('optionsKey').focus({preventScroll:true});return}
 $('highlight').value=state.light;
 modal('Highlight a surname','<div class="filters"><input type="search" id="whichFamily" placeholder="Type a surname" aria-label="Type a surname"></div><div id="surnames"></div>');
 let counts=new Map();for(let p of visiblePoints)if(p.family)counts.set(p.family,1+(counts.get(p.family)||0));
 let ordered=[...counts].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])),q=$('whichFamily');
 function updateNames(){
  let t=norm(q.value),found=ordered.filter(([s])=>norm(s).includes(t));
  $('surnames').innerHTML='<p class="tiny">'+fmt(found.length)+' surname spellings · '+(found.length>60?'Showing the 60 most frequent matches. Type to narrow the list.':'Select a name to highlight its profiles.')+'</p>'+found.slice(0,60).map(([s,n])=>btn('<b>'+esc(s)+'</b><span>'+fmt(n)+' →</span>','data-sn="'+esc(s)+'"','result')).join('')
 }
 $('surnames').onclick=ev=>{let t=ev.target.closest('[data-sn]');if(t){close();setHighlight('custom',t.dataset.sn)}};
 q.oninput=updateNames;q.onkeydown=e=>{if(e.key==='Enter')$('surnames').querySelector('button')?.click()};updateNames();q.focus()
};
function makeMini(){
 miniCanvas=document.createElement('canvas');miniCanvas.width=340;miniCanvas.height=210;let c=miniCanvas.getContext('2d');
 c.fillStyle='#fffdf7';c.fillRect(0,0,340,210);c.fillStyle='#78968a';
 for(let p of visiblePoints)c.fillRect(p.x/5,p.y/5,1.7,1.7);
 
}
function drawMini(w,h){
 let {x,y,z}=state,cv=$('miniMap');
 $('mini').hidden=z<netFit()*1.55||w<535||h<340;if($('mini').hidden)return;
 let c=cv.getContext('2d');cv.width=340;cv.height=210;c.drawImage(miniCanvas,0,0);
 let mw=Math.min(340,Math.max(12,w/(5*z))),mh=Math.min(210,Math.max(12,(h-44)/(5*z))),mx=(w/2-x)/(5*z)-mw/2,my=((h-44)/2-y)/(5*z)-mh/2;
 c.strokeStyle='#912f0e';c.fillStyle='#f1a95850';c.lineWidth=4;c.strokeRect(mx,my,mw,mh);c.fillRect(mx,my,mw,mh)
}
$('mini').onclick=e=>{let r=$('miniMap').getBoundingClientRect();if(e.detail)centerNetwork(1700*(e.clientX-r.left)/r.width,1050*(e.clientY-r.top)/r.height,state.z);else fit()};
function scheduleNetwork(){
 $('graphTip').hidden=true;
 if(!netRaf)netRaf=requestAnimationFrame(()=>{netRaf=0;if(state.page==='tree'&&isWhole())drawNetwork()})
}
function drawNetwork(){
 let [w,h]=pv(),{x,y,z,light,who,anchor}=state;
 if(!w||!h)return;
 let r=Math.min(window.devicePixelRatio||1,2),c=pen;
 if(network.width!==Math.round(w*r)||network.height!==Math.round(h*r)){network.width=Math.round(w*r);network.height=Math.round(h*r)}
 c.setTransform(r,0,0,r,0,0);c.clearRect(0,0,w,h);netTargets=[];
 let X=p=>p.x*z+x,Y=p=>p.y*z+y,inside=(p,pad=0)=>X(p)>-pad&&X(p)<w+pad&&Y(p)>-pad&&Y(p)<h+pad;
 let shown=visiblePoints.filter(p=>inside(p,100)),selected=netPoints[who],focusLine=light==='route',hot=p=>networkMatches.has(p.k),dark=p=>p.k===who||hot(p);
 let dot=Math.min(8.7,Math.max(1.02,Math.pow(z,.74)*1.66)),region=z<3.4;
 let l=-x/z,b=-y/z,rt=(w-x)/z,bt=(h-y)/z;
 let strokes=[[],[],[],[],[]];
 for(let e of visibleEdges){
  let p=e.a,q=e.b;
  if((p.x<l&&q.x<l)||(p.y<b&&q.y<b)||(p.x>rt&&q.x>rt)||(p.y>bt&&q.y>bt))continue;
  let j=light?(!focusLine&&hot(p)&&hot(q)?3:2):!region&&(p.k===who||q.k===who)?4:e.pair?1:0;
  strokes[j].push(e)
 }
 function edges(list,ink,weight,dash=false){
  if(!list.length)return;c.strokeStyle=ink;c.lineWidth=weight;if(dash)c.setLineDash([4,3]);
  c.beginPath();for(let e of list){c.moveTo(X(e.a),Y(e.a));c.lineTo(X(e.b),Y(e.b))}c.stroke();if(dash)c.setLineDash([])
 }
 let weight=Math.min(1.65,.62+.11*z);
 edges(strokes[0],region?'#6b8b826e':'#759488aa',weight);edges(strokes[1],region?'#6b8b826e':'#587a70ac',weight,z>6);
 edges(strokes[2],'#8fa39c40',weight);edges(strokes[3],'#a04b28b0',Math.max(weight,1.1));edges(strokes[4],'#174840',2.3);
 let ink=p=>p.k===who?'#103e35':light?(hot(p)?'#b34e1d':'#cbd6cd'):p.c;
 let groups=new Map();
 for(let p of shown){
  if(!inside(p,dot+1))continue;
  let color=ink(p);
  if(!groups.has(color))groups.set(color,[]);groups.get(color).push(p)
 }
 if(focusLine&&networkRoute.length>1){
  c.lineJoin='round';c.lineCap='round';c.beginPath();
  networkRoute.forEach((p,i)=>i?c.lineTo(X(p),Y(p)):c.moveTo(X(p),Y(p)));
  c.strokeStyle='#fffbeb';c.lineWidth=6;c.stroke();c.strokeStyle='#b24e1d';c.lineWidth=2.6;c.stroke()
 }
 function dots(pts,color,size){
  c.fillStyle=color;
  c.beginPath();for(let p of pts){let a=X(p),b=Y(p);c.moveTo(a+size,b);c.arc(a,b,size,0,Math.PI*2)}
  c.fill();if(size>=3.2){c.lineWidth=1.2;c.strokeStyle='#fffcf3';c.stroke()}
 }
 for(let [color,pts] of groups)if(color!=='#b34e1d')dots(pts,color,dot);
 if(light&&groups.has('#b34e1d'))dots(groups.get('#b34e1d'),'#b34e1d',Math.max(focusLine?3.6:2.3,dot*1.18));
 let occupied=[[w/2-130,h-58,w/2+130,h]],titles=new Set();
 if(z>11&&shown.length<380)for(let p of shown){let a=X(p),b=Y(p);occupied.push([a-dot,b-dot,a+dot,b+dot])}
 drawMini(w,h);if(!$('mini').hidden)occupied.push([0,h-111,167,h]);
 function chip(p,txt,kind,sub=''){
  if(!inside(p,3))return;
  let cx=X(p),cy=Y(p),hero=kind==='selected',end=kind==='from',header=hero||end,area=kind==='area',small=kind==='group';
  let font=header?'600 13px Arial':area?'bold 13px Georgia':small?'11px Arial':'13px Georgia';
  c.font=font;
  let boxw=Math.min(w-18,Math.max(sub?114:0,Math.min(header?205:157,c.measureText(txt).width+18))),boxh=sub?39:header?26:area?21:20;
  let good,space=header?Math.max(9,dot+4):dot+3;
  for(let [a,b] of [[cx-boxw/2,cy-boxh-space],[cx-boxw/2,cy+space],[cx+space,cy-boxh/2],[cx-boxw-space,cy-boxh/2]]){
   a=Math.max(5,Math.min(w-5-boxw,a));
   if(a<2||b<4||a+boxw>w-2||b+boxh>h-3||occupied.some(([u,v,U,V])=>a<U&&a+boxw>u&&b<V&&b+boxh>v))continue;
   good=[a,b];break
  }
  if(!good&&header&&inside(p)){
   let a=Math.max(4,Math.min(w-4-boxw,cx-boxw/2)),b=cy-boxh-space;
   good=[a,b>3?b:cy+space]
  }
  if(!good)return false;
  let [a,b]=good;
  occupied.push([a-(area?18:4),b-(area?12:3),a+boxw+(area?18:4),b+boxh+(area?12:3)]);
  netTargets.push({a,b,w:boxw,h:boxh,p,area:area||small});
  c.beginPath();c.roundRect(a,b,boxw,boxh,header?6:4);c.fillStyle=header?end?'#94451e':'#123f39':area?'#fffdf5f0':'#fffef9f5';c.fill();
  c.strokeStyle=header?'#faf9ef':area?'#d8d7c9':'#c9d4c9';c.lineWidth=1;c.stroke();
  c.textBaseline='middle';c.textAlign='center';c.fillStyle=header?'white':area?p.c:'#203e37';
  c.fillText(txt,a+boxw/2,b+(sub?12:boxh/2)+.5,boxw-12);
  if(sub){c.font='11px Arial';c.fillStyle=header?'#e5eee3':'#465e55';c.fillText(sub,a+boxw/2,b+28,boxw-12)}
  return true
 }
 if(inside(selected)){
  dots([selected],'#123e37',Math.max(dot+1,5));c.beginPath();c.arc(X(selected),Y(selected),Math.max(dot+3,7),0,Math.PI*2);c.strokeStyle='#123f39';c.lineWidth=1.6;c.stroke();
  chip(selected,oneline(selected.n,30),'selected',region?'':span(who))
 }
 if(focusLine&&who!==anchor)chip(netPoints[anchor],oneline(name(anchor),27),'from',region?'':span(anchor));
 if(focusLine&&z<=1.6&&networkRoute.length>2){
  // Label the least crowded stops first. All steps remain accessible
  // in the sourced path panel even when labels would overlap.
  let gap=p=>Math.min(...networkRoute.filter(q=>q!==p).map(q=>Math.hypot(q.x-p.x,q.y-p.y)));
  let stops=networkRoute.slice(1,-1).sort((p,q)=>gap(q)-gap(p));
  for(let p of stops)if(gap(p)*z>26)chip(p,oneline(p.n,23),'name')
 }
 if(region&&!light){
  chip({x:1590,y:998},w<520?'Other groups':'Separate groups','group');
  let limit=Math.max(3,Math.floor(w*h/39500));
  for(let {p} of regionLabels){
   if(titles.size>=limit)break;
   if(titles.has(p.family)||!inside(p,0))continue;
   if(chip(p,p.family,'area'))titles.add(p.family)
  }
 }
 if(!region||light&&z>1.6){
  let relatives=new Set(G[who].map(a=>a[0]));
  let priority=p=>hot(p)*1000+relatives.has(p.k)*100+(!priv(p.k))*36+p.degree;
  shown.sort((a,b)=>priority(b)-priority(a));
  let budget=Math.ceil(w*h/(z<8?25000:7300));
  for(let p of shown){
   if(p.k===who||light&&!hot(p)&&z<15||focusLine&&p.k===anchor)continue;
   if(chip(p,oneline(p.n,24),'name',z>14?span(p.k):'')&&--budget<=0)break
  }
 }
}
function networkHit(x,y){
 for(let t of netTargets)if(x>=t.a&&x<t.a+t.w&&y>=t.b&&y<t.b+t.h)return t;
 let answer,dist=state.z>5?14:8;
 for(let p of visiblePoints){
  let dx=state.x+state.z*p.x-x,dy=state.y+state.z*p.y-y;
  if(Math.abs(dx)>dist||Math.abs(dy)>dist)continue;
  let dd=Math.hypot(dx,dy);if(dd<dist){answer={p};dist=dd}
 }
 return answer
}
function pickNetwork(t,x,y){
 if(!t)return;
 if(t.area){push();centerNetwork(t.p.x,t.p.y,Math.min(20,Math.max(state.z*3,3.65)));return}
 inspectPerson(t.p.k)
}
plot.addEventListener('pointermove',e=>{
 if(!isWhole()||e.pointerType==='touch'||e.buttons)return;
 let [x,y]=coords(e),t=networkHit(x,y),el=$('graphTip');
 plot.style.cursor=t?.area?'zoom-in':t?'pointer':'';
 if(!t||t.area){el.hidden=true;return}
 el.hidden=false;el.textContent=t.p.n+' · '+span(t.p.k)+' · '+ident(t.p.k);
 el.style.left=Math.min(x+14,pv()[0]-el.offsetWidth-8)+'px';el.style.top=(y>el.offsetHeight+22?y-14-el.offsetHeight:y+14)+'px'
});
for(let action of ['pointerdown','pointerleave','wheel'])plot.addEventListener(action,()=>{$('graphTip').hidden=true},{passive:true});
function printNetwork(){
 if(plot.clientWidth>0&&plot.clientHeight>0)drawNetwork();
 $('paper').innerHTML='<div class="sheet"><div class="eyebrow">Ong family history · Whole tree</div><h2>'+esc(name(state.who))+'</h2><p>'+esc($('shown').textContent)+' · '+esc($('keyline').textContent)+'</p><img style="width:100%;max-height:6.7in;object-fit:contain" src="'+network.toDataURL()+'"><p>Each dot represents a profile. Lines connect recorded parents and children or partners. Color and position aid navigation. See the Bibliography [1, 2] and profile sources for evidence.</p></div>';
 document.body.classList.add('printing')
}
