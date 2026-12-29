 {
 const eq=(a,b)=>Math.abs(a-b)<1e-7;
 const zoomOutTo=z=>{let n=0;while(state.z>z&&!$('zout').disabled&&++n<60)click('#zout')};
 for(const mode of ['tree','fan']){
  if(mode==='fan')click('#radial');
  click('#reset');zoomOutTo(.34);
  ok(state.z<.34&&!$('zout').disabled,'manual zoom past old limit in '+mode);
  const v0=state.z;
  plot.dispatchEvent(new KeyboardEvent('keydown',{key:'-',bubbles:true,cancelable:true}));
  ok(eq(state.z,v0*.8),'keyboard zoom '+mode);
  const [ww,hh]=pv(),mx=ww*.31,my=hh*.38,r=plot.getBoundingClientRect();
  const dx=(mx-state.x)/state.z,dy=(my-state.y)/state.z;
  const scroll=(dy,pinch)=>plot.dispatchEvent(new WheelEvent('wheel',{clientX:r.left+mx,clientY:r.top+my,ctrlKey:pinch,deltaY:dy,bubbles:true,cancelable:true}));
  scroll(80,false);scroll(27,true);
  ok(state.z<v0*.63&&Math.abs(mx-state.x-dx*state.z)<1&&Math.abs(my-state.y-dy*state.z)<1,'scroll and trackpad anchor '+mode);
  scroll(-27,true);scroll(-80,false);
  ok(eq(state.z,v0*.8),'smooth reversal '+mode);
  click('#fit');zoomOutTo(.09);
  const sel8=mode==='tree'?'#branchLabels':'#fanOverview';
  ok(sel(sel8).textContent.includes('John Doyle Ong'),'overview name '+mode);
  if(mode==='tree'){
   const label8=sel('#branchLabels [data-k="'+JOHN+'"] rect').getBoundingClientRect();
   ok($$('#plot .card rect').every(el=>{const a=el.getBoundingClientRect();return label8.bottom<=a.top||label8.top>=a.bottom||label8.left>=a.right||label8.right<=a.left}),'nameplate clear of default branch');
  }
  const start8=state.z;
  pointers.set(21,[mx-40,my]);pointers.set(22,[mx+40,my]);
  plot.onpointermove({pointerId:21,clientX:r.left+mx-24,clientY:r.top+my});
  plot.onpointermove({pointerId:22,clientX:r.left+mx+24,clientY:r.top+my});
  pointers.clear();
  ok(eq(state.z,start8*.6),'pinch handler below 10% '+mode);
  let z=state.z;click('#zin');ok(eq(state.z,z*1.32),'smooth overview zoom '+mode);
  if(mode==='tree'){set('above',20);set('below',20)}else set('depth',20);
  click('#fit');const full=state.z;click('#zout');
  ok(eq(state.z,full/1.32),'zoom further than fit '+mode);
  zoomOutTo(.000001);
  const floor=state.z,extent=Math.max(bounds.x2-bounds.x1,bounds.y2-bounds.y1);
  ok(eq(extent*floor,12)&&parseFloat($('pct').textContent)>0&&$('zout').disabled,'nonzero minimal readout '+mode);
  if(mode==='tree'){set('above',0);set('below',0)}else set('depth',1);
  ok(eq(state.z,floor),'inherited zoom holds '+mode);
  zoom(.7);ok(eq(state.z,floor),'no accidental zoom-in '+mode);
  click('#zin');ok(eq(state.z,floor*1.32),'one step after contraction '+mode);
  click('#reset');ok(state.z>=.75,'recover via locate '+mode);
  if(mode==='fan')ok(!!sel('.fanWords text')&&!sel('#fanOverview text'),'fan name detail restored');
  click('#returnHome');
 }
 }
