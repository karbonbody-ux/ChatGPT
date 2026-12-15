(()=>{
 'use strict';
 const menu=document.querySelector('#kbNav');
 document.getElementById('kbToggle').onclick=()=>menu.showModal();
 document.getElementById('kbClose').onclick=()=>menu.close();
 menu.addEventListener('click',event=>{
    if(event.target===menu||event.target.closest('a')) menu.close();
 });
 const header=document.querySelector('.kb-head');
 if(document.body.dataset.page==='index'){
   const paint=()=>header.classList.toggle('top',scrollY<40);
   // A direct anchor can be applied before the first scroll event.
   if(location.hash && !['#main','#home'].includes(location.hash))header.classList.remove('top');
   const service=document.querySelector('.tasks9');
   if(service){
    const loadImages=()=>service.querySelectorAll('img[loading="lazy"]').forEach(img=>{img.loading='eager'});
    if(location.hash==='#renovate')loadImages();
    document.querySelectorAll('a[href$="#renovate"]').forEach(link=>link.addEventListener('click',loadImages,{once:true}));
    if('IntersectionObserver' in window){
     const near=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){loadImages();near.disconnect()}
     },{rootMargin:'450px'});
     near.observe(service);
    }
   }
   addEventListener('scroll',paint,{passive:true});
   addEventListener('pageshow',()=>requestAnimationFrame(paint));addEventListener('hashchange',paint);
   if(!location.hash)paint();
 }
 document.querySelectorAll('a.language').forEach(a=>{
   if(!location.pathname.includes('karkasnye'))a.addEventListener('click',()=>{
     const to=new URL(a.href);to.search=location.search;to.hash=location.hash;a.href=to.href;
   });
 });
})();
