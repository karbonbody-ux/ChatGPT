(()=>{
const el=s=>document.querySelector(s),n=el('.v6nav'),H=window.KBHome;
if(!n||!H)return;
const index=!!el('#my-home'),scope=el('#scope5'),region=el('#region5');
function active(){
 const here=location.hash;
 let i=document.body.dataset.page==='ceny'?2:!index?-1:['#about','#capital','#built','#season','#care'].includes(here)?3:here==='#ownership'?2:['#my-home','#brief','#principles','#growth11'].includes(here)?1:0;
 [...n.children].forEach((node,j)=>j===i?node.setAttribute('aria-current','location'):node.removeAttribute('aria-current'))
}
active();window.addEventListener('hashchange',active);
if(index){
 const b=el('#newHome6');
 const read=()=>{if(scope)scope.value=String(H.get().scope)};
 read();window.addEventListener('kb:change',read);
 b.addEventListener('click',()=>{
   if(!H.get().scope)return;
   H.update({scope:0});
 });
 function follow(){
   const id=location.hash;
   if(['#brief','#ownership','#principles','#packages','#growth11'].includes(id)&&H.get().scope){
     H.update({scope:0});
     requestAnimationFrame(()=>document.getElementById(id.slice(1))?.scrollIntoView());
   }
   if(['#years7teaser','#extensions','#facade9','#game6call'].includes(id)){
    const target=document.getElementById(id.slice(1)),wrap=target?.closest('details');
    if(wrap&&!wrap.open){wrap.open=true;requestAnimationFrame(()=>target.scrollIntoView())}
   }
 }
 follow();addEventListener('hashchange',follow);
 document.querySelectorAll('[data-choose]').forEach(b=>b.addEventListener('click',()=>H.update({scope:+b.dataset.choose+1})));
 scope?.addEventListener('change',()=>H.update({scope:+scope.value}));
}
if(region){
 region.value=H.get().region;
 region.addEventListener('change',()=>H.update({region:region.value}));
 window.addEventListener('kb:refresh',()=>{region.value=H.get().region;region.dispatchEvent(new Event('change'))});
}
if(el('.workfront')){
 const job=Number(el('#season')?.dataset.service)+1;
 const select=()=>{if(job>=1&&job<=5&&H.get().scope!==job)H.update({scope:job})};
 select();
 addEventListener('pageshow',select);
 document.addEventListener('click',e=>{if(e.target.closest('[data-startwork],[data-idea],#askMonth,.kb-call'))select()},true);
}
})();
