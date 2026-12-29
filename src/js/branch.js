const W=212,H=114,GAP=25,DY=190,PAIR=50,STEP=W+PAIR,forest=$('drawing'),plot=$('plot'),pv=()=>[plot.clientWidth,plot.clientHeight],stem='#526d64';
let cards=[],lines=[],blocks=[],root=null,bounds,rendered=new Set(),zoomLevel=0;
function layout(){
 cards=[];lines=[];blocks=[];root=null;
 if(state.mode==='fan'){fanLayout();return}
 fanHide();let seen=new Set(),done=new Set();
 function card(k,x,y,tag){let obj={k,x,y,tag,rep:seen.has(k)};seen.add(k);cards.push(obj);if(k===state.who&&!root)root=obj}
 function edge(d,id,txt='',x=0,y=0){lines.push({d,id,txt,x,y})}
 function branch(x,y,ends,id,up,paired=false,kind=''){
 let sign=up?-1:1,cy=y+sign*DY,by=y+sign*DY/2,exit=paired?y:y+sign*H/2,ey=cy-sign*H/2,lab=kind||id;
 let d='M'+x+' '+exit+'V'+by+'M'+Math.min(x,...ends)+' '+by+'H'+Math.max(x,...ends)+ends.map(ex=>'M'+ex+' '+by+'V'+ey).join('');
 edge(d,id,lab,x,by-sign*12)
 }
 // The lower half packs subtrees recursively. Only expand a person
 // at the shortest distance, even if a longer route is drawn first.
 const distance=new Map([[state.who,0]]);
 for(const [k,d] of distance){
  if(d>=state.below)continue;
  for(const [v,relation] of G[k])
   if(relation==='child'&&!distance.has(v))distance.set(v,d+1)
 }
 // Per-generation contours let branches share the empty space below
 // shorter limbs. Keep the first and last occurrence as join points.
 function absorb(rows,other,x=0,y=0){
  for(let [j,[a,b]] of other){
   let old=rows.get(j+y);
   if(old){old[0]=Math.min(old[0],a+x);old[1]=Math.max(old[1],b+x)}
   else rows.set(j+y,[a+x,b+x])
  }
 }
 function pack(parts,gap=GAP){
  if(parts.length===1){parts[0].left=0;return parts[0]}
  let rows=new Map();
  for(let part of parts){
   let shift=rows.size?-Infinity:0;
   for(let [j,[a]] of part.rows)if(rows.has(j))shift=Math.max(shift,rows.get(j)[1]+gap-a);
   part.left=shift;absorb(rows,part.rows,shift)
  }
  let last=parts.at(-1);
  return {rows,in:parts[0].in,out:last.left+last.out,draw(x,y){for(let part of parts)part.draw(x+part.left,y)}}
 }
 function single(k,tag){
  return {rows:new Map([[0,[-W/2,W/2]]]),in:0,out:0,draw(x,y){card(k,x,y,tag)}}
 }
 function downbox(k,n,tag){
  if(!n||distance.get(k)!==state.below-n||done.has(k))return single(k,tag);
  done.add(k);
  let families=unions(k);
  if(!families.length)return single(k,tag);
  return pack(families.map(([id,pp,cc])=>{
   let partner=pp.find(a=>a&&a!==k),kidx=pp.indexOf(k),a=single(k,tag),b=partner?single(partner,'Partner'):null;
   let adults=pack(b?[a,b]:[a],PAIR),pa=a.out,pb=b?b.left+b.in:pa,m=(pa+pb)/2;
   let children=cc.map(c=>downbox(c[0],n-1,(c[kidx+1]?c[kidx+1]+' ':'')+'child'+(partner&&c[2-kidx]?' · '+c[2-kidx]+' to partner':'')));
   let rows=new Map();absorb(rows,adults.rows);
   let group=children.length&&pack(children),join=children.map(o=>o.left+o.in),offset=group?m-(join[0]+join.at(-1))/2:0;
   if(group)absorb(rows,group.rows,offset,1);
   return {rows,in:a.in,out:pa,draw(x,y){
    blocks.push(id);adults.draw(x,y);
    if(b)edge('M'+(x+pa+W/2)+' '+y+'H'+(x+pb-W/2),id,id,x+m,y-7);
    if(group){
     group.draw(x+offset,y+DY);
     branch(x+m,y,join.map(v=>x+offset+v),id,false,!!b)
    }
   }}
  }))
 }
 // Set out each generation from its children. A seventh generation never
 // pushes the first six apart. Keep partners together, and shift adjacent
 // groups only as far as necessary to keep their cards from overlapping.
 function ancestorRows(){
  // The first occurrence anchors the parents, even with several unions.
  // Process rows in order so the first occurrence is also the nearest.
  let row=[root],expanded=new Set();
  for(let depth=1;depth<=state.above&&row.length;depth++){
   let units=[],offset=0,y=-depth*DY;
   for(let child of row){
    if(expanded.has(child.k))continue;
    expanded.add(child.k);
    for(let [id,pp,cc] of parents(child.k)){
     const ch=cc.find(c=>c[0]===child.k);
     const adults=pp.map((k,i)=>k&&{k,tag:id==='LF2'?'Mother · LF2':(ch[i+1]||'')+' parent'}).filter(Boolean);
     if(!adults.length)continue;
     const half=(adults.length-1)*STEP/2;
     units.push({child,adults,id,kinds:ch.slice(1).filter(Boolean).join(' / '),half,mid:offset+half});
     offset+=half*2+STEP+16
    }
   }
   // Pool overlapping runs at their mean desired shift, preserving order.
   const runs=[];
   for(let u of units){
    let run={shift:u.child.x-u.mid,items:[u]};
    while(runs.length&&runs.at(-1).shift>run.shift){
     let a=runs.pop(),n=a.items.length,m=run.items.length;
     run={shift:(a.shift*n+run.shift*m)/(n+m),items:a.items.concat(run.items)}
    }
    runs.push(run)
   }
   row=[];
   for(let run of runs)for(let {child,adults,id,kinds,half,mid} of run.items){
    const x=mid+run.shift;
    adults.forEach(({k,tag},i)=>{card(k,x-half+i*STEP,y,tag);row.push(cards.at(-1))});
    blocks.push(id);
    if(half)edge('M'+(x-PAIR/2)+' '+y+'h'+PAIR,id);
    let ym=y+DY/2;
    let d='M'+x+' '+(y+(half?0:H/2))+'V'+(y+74)+'C'+x+' '+ym+' '+child.x+' '+ym+' '+child.x+' '+(child.y-74)+'V'+(child.y-H/2);
    edge(d,id,id+(kinds?' · '+kinds:''),(x+child.x)/2,ym)
   }
  }
 }
 // Keep the center at (0,0). Changes on one side cannot displace
 // any placement on the other. Only the center’s own parents go above.
 const box=downbox(state.who,state.below,'Focus');
 box.draw(-box.in,0);
 ancestorRows();
 let [x1,y1,x2,y2]=[Infinity,Infinity,-Infinity,-Infinity];for(let c of cards){x1=Math.min(x1,c.x-W/2);y1=Math.min(y1,c.y-H/2);x2=Math.max(x2,c.x+W/2);y2=Math.max(y2,c.y+H/2)}
 bounds={x1,y1,x2,y2};rendered=seen;
}
function oneline(s,n){let t=String(s);return t.length>n?t.slice(0,n-1)+'…':t}
const meas=document.createElement('canvas').getContext('2d');
function fittext(s,px,font){meas.font=font;let w=meas.measureText(s).width;return w>px?' textLength="'+px+'" lengthAdjust="spacingAndGlyphs"':''}
// Preserve normal letter shapes at reading scales. A full name remains
// available in the native tooltip, accessible label and profile at every scale.
function branchClip(s,width){
 if(meas.measureText(s).width<=width)return s;
 let a=0,b=s.length;
 while(a+1<b){let m=(a+b)>>1;if(meas.measureText(s.slice(0,m)+'…').width>width)b=m;else a=m}
 return s.slice(0,a).trimEnd()+'…'
}
function linesOf(s,n,size){
 meas.font=size+'px Georgia';
 let words=s.trim().split(/\s+/);
 function wrap(parts){
  let rows=[],line='';
  for(let w of parts){
   let next=line?line+' '+w:w;
   if(line&&meas.measureText(next).width>W-22){rows.push(line);line=w}else line=next
  }
  return rows.concat(line)
 }
 let rows=wrap(words);
 if(rows.length>n){
  // Omit secondary annotations before abbreviating middle names.
  const short=s.replace(/\s*\([^()]*\)/g,' ').replace(/"[^"]*"/g,' ').trim();
  if(short){words=short.split(/\s+/);rows=wrap(words)}
 }
 if(rows.length>n&&words.length>2){
  let first=words[0],last=words.at(-1);
  rows=wrap([first,...words.slice(1,-1).map(w=>w.match(/\p{L}/u)?.[0]).filter(Boolean).map(ch=>ch+'.'),last]);
  if(rows.length>n)rows=wrap([first,last])
 }
 return rows.map(s=>branchClip(s,W-22))
}
function svgCard({x,y,k,rep,tag},i){
 let sel=k===state.who,fill=sel?'#143f39':priv(k)?'#eeeee7':'#fffef9';
 let s=name(k),years=span(k),label=s+' · '+years+' · '+ident(k);
 return '<g class="card '+(sel?'selected':priv(k)?'privateCard':'personCard')+'" role="button" tabindex="0" data-index="'+i+'" data-k="'+k+'" aria-label="'+esc(label+' · '+tag+(rep?' · repeated':'')+(sel?' · center':''))+'" transform="translate('+x+' '+y+')"><title>'+esc(label)+'</title><rect x="-106" y="-57" width="212" height="114" rx="9" fill="'+fill+'" stroke="'+(sel?'#0b302d':'#9aaba1')+'" stroke-width="1.25"/></g>'
}
function branchWords({x,y,k,rep,tag},level){
 let sel=k===state.who,ink=sel?'#fffdf1':'#162f2b',mut=sel?'#d4e6dc':'#445c56',fo=sel?'#f2d6a3':'#48665d',s=name(k);
 function txt(str,dy,f,c,serif,weight=400){
  let font=weight+' '+f+'px '+(serif?'Georgia':'Arial');
  meas.font=font;
  if(!serif&&meas.measureText(str).width>W+6)str=branchClip(str,W-20);
  return '<text y="'+dy+'" fill="'+c+'" text-anchor="middle" font-family="'+(serif?'Georgia,serif':'Arial,sans-serif')+'" font-weight="'+weight+'" font-size="'+f+'"'+fittext(str,W-18,font)+'>'+esc(str)+'</text>'
 }
 let start='<g transform="translate('+x+' '+y+')">';
 // Compact cards have no relationship caption. Keep the repeated-profile
 // mark in the top border so it can't displace the name or dates.
 if(rep&&level<3){
  const top=level===1.25||level===1.5?-74:-57;
  const scale=level===1?1.45:level<2?1.16:level===2?.88:.7;
  start+='<g class="repeatMark" transform="translate(94 '+top+') scale('+scale+')"><circle r="14" fill="#90431e" stroke="#fffef9" stroke-width="1.8"/><path d="M7 0a7 7 0 1 1-2-5M5-10v6H-1" stroke="#fffef9" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></g>'
 }
 if(level===1){
  let words=s.trim().split(/\s+/),brief=priv(k)?k:words[0][0]+(words.length>1?words.at(-1)[0]:'');
  return start+txt(brief,21,63,ink,true)+'</g>'
 }
 if(level<3){
  let size=level===1.25?39:level===1.5?33:level===2?25:21;
  let rows=linesOf(priv(k)?'Private '+k:s,3,size);
  let dates=priv(k)?'':span(k).replace(/ – /,'–'),dateSize=level===1.5?26:level===2?20:17;
  meas.font=dateSize+'px Arial';
  if(level===1.25||level===1.5&&rows.length===3||dates==='Dates unrecorded'||meas.measureText(dates).width>W)dates='';
  if(level===2&&rows.length===3&&dates)size=23;
  let middle=dates?(level===1.5?-8:-5):size*.33;
  let text=rows.map((t,j)=>txt(t,middle+(j-(rows.length-1)/2)*(size+2),size,ink,true)).join('');
  return start+text+(dates?txt(dates,45,dateSize,mut,false):'')+'</g>'
 }
 let size=18,rows=linesOf(s,3,size),title=(rep?'↻ ':'')+(sel?'◆ ':'')+(k==='L3'?'LF2 · ':'')+(tag==='Focus'?'Tree center':tag).trim().toUpperCase();
 if(rows.length===3){size=16;rows=linesOf(s,3,size)}
 let place=P[k][3]?.find(a=>a[2])?.[2]||ident(k);
 return start+txt(title,-40,11,fo,false,600)+rows.map((t,j)=>txt(t,-3+(j-(rows.length-1)/2)*(size+1),size,ink,true)).join('')+txt(span(k),32,14,mut,false)+'<g class="more">'+txt(place,48,11,mut,false)+'</g></g>'
}
// Keep key names at reading size when the chart shrinks to an overview.
function branchOverview(w,h){
 let {x,y,z,selection}=state,rx=W*z/2,ry=H*z/2,fan=state.mode==='fan';
 let points=[],tips=new Map(),used=[],seen=new Set(),labels='',center,pick;
 for(let c of cards){
  if(fan&&c!==root&&c.k!==selection)continue;
  let a=x+c.x*z,b=y+c.y*z;
  if(a<0||a>w||b<0||b>h)continue;
  let p={a,b,c},i=Math.floor(a/144)*2+(c.y<0?1:0),tip=tips.get(i);
  points.push(p);
  if(c===root)center=p;
  if(c.k===selection&&!pick)pick=p;
  if(!fan&&!priv(c.k)&&(!tip||(c.y<0?b<tip.b:b>tip.b)))tips.set(i,p)
 }
 for(let p of [pick,center,...tips.values()]){
  if(!p||seen.has(p.c.k))continue;
  let {a,b,c}=p,k=c.k,main=p===center||p===pick,dir=fan?(p===center?1:-1):c.y===0?(state.above>=state.below?1:-1):Math.sign(c.y);
  meas.font='600 12px Arial';
  let label=branchClip(name(k),Math.min(w-36,main?178:122)),r=Math.ceil(meas.measureText(label).width/2)+9;
  let cx=Math.max(r+6,Math.min(w-r-6,a));
  const offset=ry+20,choices=[dir*offset,-dir*offset,0];
  if(main&&!fan){
   // Put a name outside nearby rows when possible. Keep leaders short
   // in deep trees, where a label on the outer edge would lose its anchor.
   let top=-offset,bottom=offset;
   for(const q of points)if(Math.abs(q.a-cx)<r+rx+3){
    top=Math.min(top,q.b-b-offset);
    bottom=Math.max(bottom,q.b-b+offset)
   }
   const clear=dir>0?[bottom,top]:[top,bottom];
   choices.unshift(...clear.filter(d=>Math.abs(d)<=84).sort((a,b)=>Math.abs(a)-Math.abs(b)))
  }
  for(let dy of choices){
   let cy=b+dy;
   if(cy<13||cy>h-13||cy>h-60&&Math.abs(cx-w/2)<r+135)continue;
   if(used.some(t=>Math.abs(cx-t.cx)<r+t.r+6&&Math.abs(cy-t.cy)<27))continue;
   if(dy&&!main&&points.some(t=>Math.abs(cx-t.a)<r+rx+3&&Math.abs(cy-t.b)<ry+13))continue;
   if(!dy&&!main)continue;
   let bg=p===pick?'#93431b':main?'#143f39':'#fffef9',fg=main?'#fffef9':'#143f39';
   labels+='<g transform="translate('+c.x+' '+c.y+') scale('+(1/z)+')"><path d="M0 0L'+(cx-a)+' '+dy+'" stroke="#526d64"/><circle r="3" fill="'+(main?bg:fg)+'"/><g transform="translate('+(cx-a)+' '+dy+')" data-k="'+k+'" pointer-events="all" cursor="pointer"><title>'+esc(name(k)+' · '+span(k))+'</title><rect x="'+(-r)+'" y="-11" width="'+(2*r)+'" height="22" rx="6" fill="'+bg+'" stroke="'+(main?'#fffef9':'#9aaba1')+'"/><text y="4" font-family="Arial,sans-serif" font-size="12" font-weight="600" text-anchor="middle" fill="'+fg+'">'+esc(label)+'</text></g></g>';
   seen.add(k);used.push({cx,cy,r});break
  }
 }
 return labels
}
// Retain the accessible, focusable SVG nodes while changing only the
// non-interactive labels in a padded window around the current viewport.
let branchView=null;
function branchTransform(){
 if(!branchView)return;
 let {x,y,z}=state,[w,h]=pv(),v=branchView;
 let level=z<.17?0:z<.27?1:z<.40?1.25:z<.55?1.5:z<.74?2:z<.94?2.5:3;
 forest.classList.toggle('compactFamily',level===1.25||level===1.5);
 forest.classList.toggle('smallBranch',level<2);
 forest.classList.toggle('tinyBranch',level===0);
 forest.classList.toggle('farBranch',z<.025);
 if(!level){
  v.layer.innerHTML=branchOverview(w,h);
  v.level=0;return
 }
 let left=-x/z,right=(w-x)/z,top=-y/z,bottom=(h-y)/z;
 if(level===v.level&&left>=v.l&&right<=v.r&&top>=v.t&&bottom<=v.b)return;
 let dx=w*.21/z,dy=h*.21/z;
 Object.assign(v,{level,l:left-dx,r:right+dx,t:top-dy,b:bottom+dy});
 let content='';
 if(level===3)for(let line of lines){
  let {x,y,txt}=line;
  if(!txt||x<v.l-140||x>v.r+140||y<v.t-14||y>v.b+14)continue;
  content+='<text text-anchor="middle" font-size="11" font-weight="600" x="'+x+'" y="'+(y+3)+'" fill="'+stem+'" stroke="#f1f0e7" stroke-width="4" paint-order="stroke">'+esc(txt)+'</text>'
 }
 for(let c of cards){
  if(c.x<v.l-W/2||c.x>v.r+W/2||c.y<v.t-H/2||c.y>v.b+H/2)continue;
  if(c.level!==level){c.level=level;c.label=branchWords(c,level)}
  content+=c.label
 }
 v.layer.innerHTML=content
}
function draw(){
 branchView=null;
 if(state.mode==='fan'){drawFan();return}
 forest.innerHTML='<style>#drawing.smallBranch .branchLinks path{vector-effect:non-scaling-stroke;stroke-width:.86}#drawing.farBranch .branchLinks path{stroke-width:.38}#drawing.smallBranch .card rect{vector-effect:none}#drawing.tinyBranch .personCard rect{fill:#7e9b8e}#drawing.tinyBranch .privateCard rect{fill:#c2c7bf}#drawing.smallBranch .card:is(:hover,:focus-visible) rect{vector-effect:non-scaling-stroke;stroke-width:2}</style><g class="branchLinks">'+lines.map(({d,id})=>'<path data-family="'+esc(id)+'" d="'+d+'" fill="none" stroke="'+stem+'" stroke-width="1.8"/>').join('')+'</g>'+cards.map(svgCard).join('')+'<g id="branchLabels" aria-hidden="true" pointer-events="none"></g>';
 branchView={layer:$('branchLabels')};transform()
}
