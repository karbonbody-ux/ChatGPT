(() => {
 'use strict';
 const $=s=>document.querySelector(s);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const btn=$('.playstate'), build=$('.build');
 let paused=reduced.matches||!!navigator.connection?.saveData;
 let visible=false, active=null;
 function player(){
   const title=paused?'Воспроизвести видео':'Поставить видео на паузу';
   btn.title=title;
   btn.setAttribute('aria-label', title);
   btn.querySelector('path').setAttribute('d',paused?'M7 4v16l13-8z':'M8 5v14M16 5v14');
   const video=!visible||paused||document.hidden||$('dialog[open]')?null:build.querySelector('.on');
   if(active===video)return;
   active?.pause();
   active=video;
   if(video){
    video.muted=true;
    video.play().catch(e=>{
     if(video!==active||e.name==='AbortError')return;
     paused=true;player();
    });
   }
 }
 btn.onclick=()=>{paused=!paused;player()};
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;player()},{threshold:0.01}).observe(build);
 new MutationObserver(player).observe(document.body,{attributes:true,attributeFilter:['open'],subtree:true});
 document.addEventListener('visibilitychange',player);
 reduced.addEventListener?.('change',()=>{if(reduced.matches){paused=true;player()}});
 player();
 document.querySelectorAll('.path').forEach(tile=>{
  const media=[...tile.querySelectorAll('.shot')];
  const selectors=[...tile.querySelectorAll('.takes button')];
  tile.addEventListener("click",e=>{if(!e.target.closest("button"))tile.querySelector(".decision button").click()});
  let current=0, start;
  function change(index){
   current=(index+media.length)%media.length;
   media.forEach((v,i)=>{
    v.classList.toggle('on',i===current);
    selectors[i].setAttribute('aria-pressed',String(i===current));
   });
   if(tile===build)player();
  }
  selectors.forEach((b,i)=>{
   b.onclick=()=>change(i);
   b.onkeydown=e=>{
    if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
    e.preventDefault();change(i+(e.key==='ArrowRight'?1:-1));selectors[current].focus({preventScroll:true});
   };
  });
  tile.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  tile.addEventListener('touchend',e=>{
    if(!start)return;
    let end=e.changedTouches[0],dx=start.clientX-end.clientX,dy=start.clientY-end.clientY;
    if(Math.abs(dx)>42&&Math.abs(dx)>1.8*Math.abs(dy)){
      if(e.cancelable)e.preventDefault();
      change(current+Math.sign(dx));
    }
    start=null;
  },{passive:false});
 });
 const links=[...document.querySelectorAll('.chapter a')];
 const header=$('.mast');
 let updating=false;
 function paint(){
  updating=false;
  header.classList.toggle('floating',window.scrollY>15);
  const ref=Math.min(innerHeight*.36,header.offsetHeight+190);
  links.forEach(l=>{
   const r=$(l.hash).getBoundingClientRect();
   if(r.top<=ref&&r.bottom>ref)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current');
  });
 }
 function update(){if(!updating){updating=true;requestAnimationFrame(paint)}}
 addEventListener('scroll',update,{passive:true});addEventListener('resize',update);paint();
})();
