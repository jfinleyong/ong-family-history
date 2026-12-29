// The archive is one navigational disclosure. Destinations use the same
// history, collection and page handlers as links in the body of the book.
function closeArchive(restore=false){
 $('archiveMenu').hidden=true;
 $('archiveKey').setAttribute('aria-expanded','false');
 if(restore)$('archiveKey').focus({preventScroll:true})
}
// Use the same page labels in the header, directory and Back history.
// Nested pages belong to the same highlighted section at every width.
const bibLabels={bib:'Works cited',notes:'Numbered notes',citations:'Tree citations',sources:'Tree source list'};
const locationLabels={tree:'Tree',artifacts:'Artifacts',timeline:'Timeline',places:'Map',people:'Register',stories:'Stories',discover:'Discoveries',families:'Family evidence',audit:'Tree checks',research:'Research notes',bibliography:'Bibliography'};
const primaryPages=new Set($$('#pageTabs button').map(b=>b.dataset.page||b.dataset.lib));
function locationInfo(s){
 let key=s.page,collection=s.collection,part='';
 if(key==='register'){
  key=(collection==='surname'||collection==='page')?'people':collection||'people';
  if(collection==='page')part='Life & records'
 }
 const primary=primaryPages.has(key);
 if(key==='bibliography'){
  collection=collection==='bySource'?'citations':collection||'bib';
  part=bibLabels[collection]
 }
 let section=locationLabels[key];
 if(!primary&&key!=='bibliography'){part=section;section='Research'}
 return {key,primary,section,part,collection,label:part?section+' / '+part:section}
}
function archiveSelection(){
 const {key,primary,section,part,label,collection}=locationInfo(state);
 const activeMenuItem=key==='bibliography'?(collection==='bib'?'bibliography':collection):key;
 function mark(el,active){
  el.classList.toggle('active',active);
  if(active)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')
 }
 for(let b of $$('#pageTabs button'))mark(b,(b.dataset.page||b.dataset.lib)===key);
 for(let b of $$('#archiveMenu button'))mark(b,(b.dataset.page||b.dataset.lib)===activeMenuItem);
 mark($('archiveKey'),!primary);
 $('archiveKey').setAttribute('aria-label',primary?'Archive menu':'Archive menu, current page '+label);
 $('archiveKey').title=primary?'Open archive menu':label+' · Open archive menu';
 $('sectionPath').hidden=!part;
 $('sectionName').textContent=section;
 $('sectionView').textContent=part;
 document.title=label+' · Ong Family History'
}
$('archiveKey').onclick=()=>{
 if(!$('archiveMenu').hidden){closeArchive();return}
 hideOptions();$('archiveKey').setAttribute('aria-expanded','true');
 $('archiveMenu').hidden=false;$('archiveMenu').scrollTop=0
};
document.addEventListener('click',e=>{
 if(!$('archiveMenu').hidden&&!e.target.closest('#archiveKey'))closeArchive()
});
document.addEventListener('focusin',e=>{if(!$('archiveMenu').hidden&&!e.target.closest('#archiveNav'))closeArchive()});
document.addEventListener('keydown',e=>{
 let k=e.key,el=e.target;
 if(k==='Escape'&&!$('archiveMenu').hidden){
  e.preventDefault();e.stopPropagation();closeArchive(true);return
 }
 if(!el.closest('#archiveNav')||!['ArrowDown','ArrowUp'].includes(k))return;
 e.preventDefault();e.stopPropagation();
 if($('archiveMenu').hidden)$('archiveKey').click();
 let buttons=$$('#archiveMenu button').filter(b=>b.getClientRects().length);
 let i=buttons.indexOf(el);
 buttons[i<0?(k==='ArrowDown'?0:buttons.length-1):(i+buttons.length+(k==='ArrowDown'?1:-1))%buttons.length]?.focus()
});
// One compact summary of the live settings, including at narrow widths.
function generationRange(above,below){return above+' above · '+below+' below'}
function viewSummary(s){
 if(s.mode==='tree')return generationRange(s.above,s.below);
 if(s.mode==='fan')return 'Fan · '+s.depth+' gen';
 return {ong:'Ong & Onge',route:'Path',custom:s.surname}[s.light]||'All branches'
}
function viewTitle(){
 const text=viewSummary(state),label=state.mode==='tree'?'Generations':'View settings';
 $('viewLabel').textContent=text;
 $('optionsKey').setAttribute('aria-label',label+'. '+text);
 $('optionsKey').title=state.mode==='tree'?'Change generations or layout':'View settings · '+text
}
