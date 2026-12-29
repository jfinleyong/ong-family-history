// The two parent positions in each family retain their own angular slots.
// A pedigree collapse repeats a wedge, never a person in the unique count.
const fanEdges = [128, 224, 314, 404, 518, 644, 780, 922, 1068, 1218, 1372, 1530, 1692, 1854, 2016, 2178, 2340, 2502, 2664, 2826, 2988];
const fanTones = ['#9ecabc','#a8c6dc','#e6b6b0','#ebca91'];
let fanDepth=0, fanLabels=[], fanLastZoom=-1, fanHint=null, fanActive=null;
function fanXY(r,t){return [r*Math.cos(t),r*Math.sin(t)]}
function fanArc(r,a,b){
 return 'M'+fanXY(r,a)+'A'+r+' '+r+' 0 0 1 '+fanXY(r,b)
}
function fanRing(r,R,a,b){
 return fanArc(R,a,b)+'L'+fanXY(r,b)+'A'+r+' '+r+' 0 0 0 '+fanXY(r,a)+'Z'
}
// Reserve readable space for populated branches, retaining vacant parent slots.
// The first two rings keep fixed halves and quarters. Within a quarter, split
// evenly whenever possible, then widen only branches whose descendants need it.
function fanArrange(){
 for(let i=cards.length-1;i>=0;i--){
  const c=cards[i],d=c.depth;
  c.need=d?Math.max(.010,22/fanEdges[d-1]):0;
  if(!c.slots)continue;
  c.demands=c.slots.map(p=>p?p.need:Math.max(.004,8/fanEdges[d]));
  c.need=Math.max(c.need,c.demands.reduce((a,b)=>a+b,0))
 }
 for(const c of cards){
  if(!c.slots)continue;
  const extent=c.b-c.a,count=c.slots.length;
  let widths=Array(count).fill(extent/count);
  if(c.depth>=2&&Math.max(...c.demands)>widths[0]){
   const total=c.demands.reduce((a,b)=>a+b,0);
   if(total>=extent)widths=c.demands.map(n=>extent*n/total);
   else{
    // This water-filling split handles multiple parent families without
    // shifting a child into a sector belonging to a different partnership.
    let space=extent,left=count;
    for(const min of [...c.demands].sort((a,b)=>b-a)){
     if(min<=space/left)break;
     space-=min;left--
    }
    widths=c.demands.map(n=>Math.max(n,space/left))
   }
  }
  let a=c.a;
  for(let j=0;j<count;j++){
   const p=c.slots[j],b=j===count-1?c.b:a+widths[j];
   if(p){
    p.a=a;p.b=b;
    [p.x,p.y]=fanXY((fanEdges[p.depth-1]+fanEdges[p.depth])/2,(a+b)/2)
   }
   a=b
  }
 }
}
function fanLayout(){
 cards=[];lines=[];blocks=[];rendered=new Set();fanHide();
 const step=Math.max(1,Math.min(fanEdges.length-1,state.depth)), used=new Map(), idsSeen=new Set();
 root={k:state.who,x:0,y:-45,depth:0,tag:'Selected',a:-Math.PI,b:0};
 cards.push(root);used.set(root.k,1);fanDepth=1;
 // Keep the complete set of positions in the parent's group even when only one is known.
 for(let i=0;i<cards.length;i++){
  let c=cards[i], d=c.depth+1;if(d>step||c.cycle)continue;
  let sets=parents(c.k).filter(f=>f[1].some(Boolean));
  if(!sets.length)continue;
  c.slots=[];
  sets.forEach(([fid,pp,cc])=>{
   idsSeen.add(fid);
   let ch=cc.find(t=>t[0]===c.k)||[];
   pp.forEach((k,j)=>{
    if(!k||!P[k]){c.slots.push(null);return}
    let cycle=false;for(let q=c;q;q=q.child)if(q.k===k){cycle=true;break}
    let kind=ch[j+1]||'', multi=sets.length>1;
    const tag=fid==='LF2'?'mother':(kind?kind+' ':'')+'parent';
    const p={k,depth:d,child:c,cycle,fid,kind,tag,multi,index:cards.length};
    c.slots.push(p);cards.push(p);
    used.set(k,(used.get(k)||0)+1);fanDepth=Math.max(d,fanDepth)
   })
  })
 }
 fanArrange();
 for(let c of cards){c.rep=used.get(c.k)>1;
  c.label=[name(c.k),span(c.k),ident(c.k),c.depth?'Generation '+c.depth+' · '+c.tag+' of '+name(c.child.k)+' · '+c.fid:'Selected person',c.fid==='LF2'||c.k==='L3'?'LF2 · Supported maternal link only':'',c.rep?'↻ Same profile in '+used.get(c.k)+' positions':'',c.cycle?'Loop in the recorded links, stopped here':''].filter(Boolean).join(' · ')
 }
 blocks=Array.from(idsSeen);
 rendered=new Set(used.keys());
 // With no known parents, leave the root at a useful scale and explain the gap.
 let R=fanEdges[Math.min(6,fanDepth)];bounds={x1:-R-3,x2:R+3,y1:-R-3,y2:19};
 for(let c of cards)if(c.depth>6){
  let r=fanEdges[c.depth],p=c.child;
  for(let t of [p.a,p.b,Math.max(p.a,Math.min(p.b,-Math.PI/2))]){
   let [x,y]=fanXY(r,t);
   bounds.x1=Math.min(bounds.x1,x-3);bounds.x2=Math.max(bounds.x2,x+3);bounds.y1=Math.min(bounds.y1,y-3)
  }
 }
}
function fanFill(c){
 if(!c.depth)return '#143f39';
 if(priv(c.k))return '#c2c9c4';
 let t=(c.a+c.b)/2, q=Math.max(0,Math.min(3,Math.floor((t+Math.PI)*4/Math.PI)));
 let hex=c.depth===1?(q<2?'#98c0ba':'#e5b591'):fanTones[q];
 let alpha=c.depth===1?0.08:Math.min(.12,(c.depth-2)*.016)+(c.depth%2?.1:0);
 return 'rgb('+[1,3,5].map(i=>Math.round(parseInt(hex.slice(i,i+2),16)*(1-alpha)+252*alpha)).join(',')+')'
}
function fanSector(c,i){
 let d=c.depth, shape='';
 if(!d)shape=fanArc(fanEdges[0]-1,-Math.PI,0)+'V8 Q127 16 119 16H-119Q-127 16 -127 8Z';
 else{
  let r=fanEdges[d-1],R=fanEdges[d],arc=c.b-c.a;
  let gap=Math.min(arc*.091,(c.multi?2.65:1.5)/r);
  c.r=r+1.35;c.R=R-1.35;c.aa=c.a+gap;c.bb=c.b-gap;
  c.t=(c.a+c.b)/2;c.width=c.R-c.r;c.arc=c.bb-c.aa;
  c.tangent=c.arc*(c.r+c.R)/2>=119;
  shape=fanRing(c.r,c.R,c.aa,c.bb)
 }
 let mark=c.kind?'<path d="'+fanArc(c.r+3,c.aa,c.bb)+'" fill="none" stroke="#704e38" stroke-width="2.4" stroke-dasharray="3 3" pointer-events="none"/>':'';
 if(c.rep&&d){
  const size=Math.min(8.3,c.r*c.arc*.30),center=c.tangent?fanXY(c.R-12,c.aa+12/(c.R-12)):fanXY(c.R-size-3,c.t);
  mark+='<g pointer-events="none" transform="translate('+center+') scale('+size/10+')"><circle r="10" fill="#25524c"/><path d="M5 0A5 5 0 1 1 3.8-3.4M4-7V-3H0" fill="none" stroke="#fffdf7" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"/></g>'
 }
 let title=esc(c.label);
 return '<g class="card fanWedge" tabindex="0" role="button" data-k="'+esc(c.k)+'" data-index="'+i+'" aria-label="'+title+'"><desc>'+title+'</desc><path class="fanFace" fill="'+fanFill(c)+'" d="'+shape+'"/>'+mark+'<g class="fanWords" pointer-events="none"></g></g>'
}
function fanCaption(t,width,sz,f='Georgia'){
 meas.font=sz+'px '+f;let w=meas.measureText(t).width;
 return w>width?' textLength="'+width.toFixed(2)+'" lengthAdjust="spacingAndGlyphs"':''
}
function fanText(t,y,size,width,ink='#163831',serif=true,x=0){
 let font=serif?'Georgia':'Arial';
 return '<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-family="'+font+','+(serif?'serif':'sans-serif')+'" text-anchor="middle" fill="'+ink+'"'+fanCaption(t,width,size,font)+'>'+esc(t)+'</text>'
}
function fanWrap(s,width,size,n){
 meas.font=size+'px Georgia';
 if(n<2||meas.measureText(s).width<=width)return [s];
 let words=s.split(/\s+/),min=Infinity,chosen=[s];
 for(let i=1;i<words.length;i++){
  let p=[words.slice(0,i).join(' '),words.slice(i).join(' ')],w=Math.max(...p.map(t=>meas.measureText(t).width));
  if(w<min){min=w;chosen=p}
 }return chosen
}
function fanShort(c){
 let s=name(c.k).replace(/\s*\(OFA\s+[^)]*\)/ig,'').trim();
 return s||name(c.k)
}
function fanNameSize(rows,width,sz){
 meas.font=sz+'px Georgia';
 const w=Math.max(...rows.map(t=>meas.measureText(t).width),1);
 return Math.max(sz*.70,Math.min(sz,sz*width/w))
}
// At overview scale, show names only where a line can be read. Full labels
// remain in each button's accessible name, keyboard hint and hover detail.
function fanCompact(c,z,w,h){
 let size=Math.min(49,h*.65,Math.max(18,11/z));
 if(size*z<7)return null;
 let full=fanShort(c),last=priv(c.k)?'Private':P[c.k][1]||full;
 let options=[full];
 if(!priv(c.k)&&full!==last)options.push(Array.from(full)[0]+'. '+last);
 options.push(last);
 meas.font=size+'px Georgia';
 for(let s of options){
  let fit=Math.min(1,w/Math.max(1,meas.measureText(s).width));
  if(fit>.8&&fit*size*z>=7)return [s,size*fit]
 }
 return null
}
function fanRootText(c,z=1){
 if(z<.6){
  let label=fanCompact(c,z,208,98);
  if(label)return fanText(label[0],-46+label[1]*.32,label[1],208,'#fffdf2');
  return '<circle cy="-46" r="28" fill="#f7dbab"/>'
 }
 let s=fanShort(c),title='◆  SELECTED'+(c.k==='L3'?'  ·  LF2':'');
 let a=fanWrap(s,195,22,2),sz=fanNameSize(a,191,22);
 return fanText(title,-89,11.5,144,'#f7dbab',false)+a.map((t,j)=>fanText(t,-47+(j-(a.length-1)/2)*24,sz,194,'#fffdf2')).join('')+fanText(span(c.k),-5,14,193,'#dfede5',false)
}
function fanCurve(c,i,z){
 let s=fanShort(c),mid=(c.r+c.R)/2,w=(mid-12)*c.arc-16,sz=c.depth<2?23:c.depth===2?20:17.5;
 let a=fanWrap(s,w,sz,2),out='',count=0;
 sz=fanNameSize(a,w,sz);
 function row(t,y,size,ink,serif){
  let radius=mid-y,ix='fw'+i+'r'+count++,font=serif?'Georgia':'Arial';
  let len=radius*c.arc-(c.rep&&y<0?48:11);
  out+='<path d="'+fanArc(radius,c.aa,c.bb)+'" fill="none" stroke="none" id="'+ix+'"/><text fill="'+ink+'" text-anchor="middle" font-family="'+font+','+(serif?'serif':'sans-serif')+'" font-size="'+size+'"'+fanCaption(t,len,size,font)+'><textPath href="#'+ix+'" startOffset="50%">'+esc(t)+'</textPath></text>'
 }
 if(z<.6){
  let label=fanCompact(c,z,(mid-17)*c.arc-15,c.width);
  if(label)row(label[0],label[1]*.32,label[1],'#11342e',true);
  return out
 }
 let flags=[c.fid==='LF2'?'MOTHER':'',c.kind.toUpperCase(),c.fid].filter(Boolean).join('  ');
 let showExtra=z>=.74||c.kind||c.rep||c.fid==='LF2'||c.multi;
 if(showExtra)row(flags,-28,11.5,'#264b44',false);
 a.forEach((t,j)=>row(t,5+(j-(a.length-1)/2)*(sz+1)-(showExtra?0:6),sz,'#11342e',true));
 row(span(c.k),31-(showExtra?0:5),c.depth<=2?14:12.5,'#244941',false);
 return out
}
function fanRadial(c,z){
 const h=Math.min(c.width,2*(c.r+6)*Math.sin(c.arc/2)),inset=c.rep?Math.min(19,c.r*c.arc*.64+3):0,w=c.width-12-inset,px=h*z;
 // Radial lines fit inside the narrower, inner end of each annular sector.
 let rot=c.t*180/Math.PI+(c.t<-Math.PI/2?180:0);
 let open='<g transform="translate('+fanXY((c.r+c.R-inset)/2,c.t)+') rotate('+rot+')">';
 if(z<.6||px<13){
  let label=fanCompact(c,z,w,h);
  if(label)return open+fanText(label[0],label[1]*.32,label[1],w)+'</g>';
  return ''
 }
 let foot=h>45&&px>40,full=h>27&&px>26,wrap=h>31&&px>29,raw=fanShort(c);
 let sz=Math.min(17,h*(wrap?(foot ? .24 : .30):full ? .46 : .76));
 if(!wrap&&px<15&&raw.length>15&&!priv(c.k)&&P[c.k][1])raw=P[c.k][1];
 let a=fanWrap(raw,w,sz,wrap?2:1);
 sz=fanNameSize(a,w,sz);
 let info=c.fid==='LF2'?'MOTHER · LF2':(c.kind?c.kind.toUpperCase()+' · ':'')+c.fid;
 let items=a.map(t=>[t,sz,'#13352f',true]);
 if(foot)items.unshift([info,Math.min(10.5,h*.16),'#34524c',false]);
 if(full)items.push([!foot&&c.kind?c.kind:span(c.k),Math.min(12,sz*.85),'#294b43',false]);
 let sum=items.reduce((v,l)=>v+l[1]*1.14,0),scale=Math.min(1,h*.92/sum),y=-sum*scale/2;
 let out=open;
 for(let [t,size,color,serif] of items){
  size*=scale;out+=fanText(t,y+size*.90,size,w,color,serif);y+=size*1.14
 }
 return out+'</g>'
}
function fanZoom(z){
 if(state.mode!=='fan'||!fanLabels.length||!(z>0))return;
 const overview=$('fanOverview');
 if(z<.18){
  if(fanLastZoom!=='overview'){
   for(const el of fanLabels)el.textContent='';
   for(const c of cards)c.inscription='';
   fanLastZoom='overview'
  }
  overview.innerHTML=branchOverview(...pv());
  return
 }
 if(fanLastZoom==='overview')overview.textContent='';
 // A pan never rebuilds geometry. Update only the labels whose density changes.
 let level=Math.round(Math.log2(z)*5);
 if(fanLastZoom===level)return;fanLastZoom=level;
 for(let i=0;i<cards.length;i++){
  let c=cards[i],el=fanLabels[i];
  if(!el)continue;
  let html=!i?fanRootText(c,z):c.tangent?fanCurve(c,i,z):fanRadial(c,z);
  if(c.inscription!==html){c.inscription=html;el.innerHTML=html}
 }
}
function fanHide(){
 if(fanHint)fanHint.hidden=true;
 if(fanActive){for(let el of fanActive)el.classList.remove('fanOn','fanTrail');fanActive=null}
}
function fanInspect(e){
 if(state.mode!=='fan'||e.buttons||e.pointerType==='touch'){fanHide();return}
 const el=e.target.closest('.fanWedge');
 if(!el){fanHide();return}
 let i=+el.dataset.index,c=cards[i];if(!c)return;
 if(!fanActive||fanActive[0]!==el){
  fanHide();fanActive=[el];
  if(c.rep)for(let j=0;j<cards.length;j++)if(j!==i&&cards[j].k===c.k)fanActive.push(fanLabels[j].parentNode);
  for(let node of fanActive)node.classList.add('fanOn');
  // Mark the actual route back to the selected person, including repeats.
  for(let p=c.child;p;p=p.child){
   const node=fanLabels[p.index||0].parentNode;
   node.classList.add('fanTrail');fanActive.push(node)
  }
  fanHint.textContent=c.label;fanHint.hidden=false
 }
 let r=plot.getBoundingClientRect(),x=e.type==='focusin'?state.x+c.x*state.z:e.clientX-r.left,y=e.type==='focusin'?state.y+c.y*state.z:e.clientY-r.top;
 let w=fanHint.offsetWidth,h=fanHint.offsetHeight;
 fanHint.style.left=Math.max(6,Math.min(r.width-w-6,x+14))+'px';
 fanHint.style.top=Math.max(5,Math.min(r.height-h-5,y+h+32>r.height?y-h-12:y+18))+'px'
}
function drawFan(){
 if(!fanHint){
  fanHint=document.createElement('div');fanHint.hidden=true;fanHint.setAttribute('aria-hidden','true');
  fanHint.style.cssText='position:absolute;z-index:3;padding:10px 13px;max-width:min(315px,calc(100% - 16px));background:#123b35;color:white;border-radius:7px;font:13px/1.45 Arial,sans-serif;pointer-events:none;box-shadow:0 3px 18px #113b3525;overflow-wrap:anywhere';
  plot.parentElement.appendChild(fanHint);
  for(let type of ['pointermove','focusin'])plot.addEventListener(type,fanInspect);
  for(let type of ['pointerleave','pointerdown','focusout','wheel'])plot.addEventListener(type,fanHide,{passive:true})
 }
 fanHide();
 let R=fanEdges[fanDepth],base='<style>.fanWedge.fanTrail .fanFace{stroke:#204f43;stroke-width:1.75px;vector-effect:non-scaling-stroke}.fanWedge.fanOn .fanFace,.fanWedge:focus-visible .fanFace{stroke:#77380e;stroke-width:2px;vector-effect:non-scaling-stroke;filter:brightness(1.045)}.fanWords{pointer-events:none}</style>';
 // The faint, unlabelled tracks preserve the orientation of an incomplete pedigree.
 for(let d=1;d<=fanDepth;d++){
  let r=fanEdges[d-1]+1,R=fanEdges[d]-1;
  let track=d<=6?fanRing(r,R,-Math.PI,0):cards.filter(c=>c.depth===d-1&&c.slots?.some(Boolean)).map(p=>fanRing(r,R,p.a,p.b)).join(' ');
  base+='<path d="'+track+'" fill="#e5e6dc" stroke="#daddd1" stroke-width=".8"/>';
  // Extensions of real boundaries mark gaps. Avoid an exponential grid.
  let spokes='';
  for(const c of cards)if(c.depth===d&&c.a>-Math.PI)spokes+='M'+fanXY(r,c.a)+'L'+fanXY(R,c.a);
  if(spokes)base+='<path d="'+spokes+'" stroke="#faf9f3" stroke-width="2"/>'
 }
 if(cards.length===1)base+=fanText('No parents recorded',-168,16,194,'#435c55',false);
 forest.innerHTML=base+cards.map(fanSector).join('')+'<g id="fanOverview" aria-hidden="true" pointer-events="none"></g>';
 fanLabels=Array.from(forest.querySelectorAll('.fanWords'));fanLastZoom=null;
 transform();fanZoom(state.z)
}
