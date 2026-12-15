// The closed offsets are the projected displacements of each Blender collection.
// Percentages use the original orthographic 2200 × 1400 camera, from outside in.
window.mountWall = function (props) {
 'use strict';
 const {model, sheets, choose, selected}=props;
 const closed = [[36.117929, -15.569842], [26.963538, -11.623532], [17.861843, -7.699943], [8.683497, -3.743309], [-0.628981, 0.271142], [-9.242058, 3.984094], [-17.893457, 7.713568], [-26.975995, 11.628899], [-36.065717, 15.547326]];
 const plate=model.firstElementChild;
 const ground=document.createElement('div');
 ground.className='wall-ground';
 ground.setAttribute('aria-hidden','true');
 plate.after(ground);
 const shadows=[[-3.81818, 72.35714], [5.54545, 68.35714], [14.95455, 64.28571], [24.31818, 60.21429], [33.72727, 56.21429], [43.09091, 52.14286], [52.5, 48.07143], [61.86364, 44.07143], [71.27273, 40.0]].map(([x,y],i)=>{
   const piece=document.createElement('i');piece.style.left=x+'%';piece.style.top=y+'%';
   piece.style.backgroundImage='url("/media/contact'+(i+1)+'.webp")';
   ground.append(piece);
   return piece;
 });
 const en=document.documentElement.lang==='en';
 const t=(a,b)=>en?b:a;
 const $=s=>document.querySelector(s);
 const wall=$('#wall'),viewer=wall.parentElement,full=$('#full'),fullview=$('#fullview');
 const pins=Array.from(model.querySelectorAll('.pick')), rows=Array.from(document.querySelectorAll('#layerList button'));
 const visited=new Set(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const rail=document.createElement('div');
 rail.className='wall-rail';
 rail.innerHTML='<button class="fold"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 7 5 5-5 5m18-10-5 5 5 5M12 4v16"/></svg><span></span></button>'+
 '<input id="spread" aria-label="'+t('Расстояние между слоями','Layer separation')+'" type="range" min="0" max="100" value="0" step="1"><span class="separation"></span>';
 const range=rail.querySelector('input'),btn=rail.querySelector('button'),label=btn.querySelector('span'),percent=rail.querySelector('.separation');
 const state=document.createElement('div');state.className='trail';
 state.innerHTML='<div><span role="status"></span><div class="notches" aria-hidden="true">'+'<i></i>'.repeat(rows.length)+'</div></div>'+
 '<button type="button">'+t('Следующий слой','Next layer')+' <span aria-hidden="true">→</span></button><a hidden href="postroy-dom.html">'+t('Построить дом в игре','Play the building game')+' →</a>';
 $('.layer-detail').before(state);
 viewer.append(rail);
 let p=0,target=0,run=0,auto=0,seen=false,scheduled=false;
 const captions=[t('Разложить','Separate'),t('Собрать','Assemble')];
 function intent(next){
   target=next;label.textContent=captions[next];btn.classList.toggle('expand',!next);
 }
 function draw(step){
   p=Math.min(1,Math.max(0,step));
   const finished=p===1;
   model.classList.toggle('in-transit',!finished);
   const n=finished?100:Math.min(99,Math.round(100*p));
   range.value=n;range.style.setProperty('--portion',n+'%');
   percent.textContent=n+'%';
   range.setAttribute('aria-valuetext',p===0?t('Стена собрана','Wall assembled'):finished?t('Слои разложены','Layers separated'):n+'%');
   const scale=1-p;
   plate.style.opacity='0';
   ground.style.opacity=String(.38+.62*Math.min(1,p*5));
   sheets.forEach((sheet,i)=>{
      const [x,y]=closed[i];
      shadows[i].style.translate=finished?'':(scale*x*2200/740)+'% '+(scale*y*1400/504)+'%';
      sheet.style.translate=finished?'':(scale*x)+'% '+(scale*y)+'%';
   });
   // Blend to the highlighted sheet only at the end of the movement.
   model.style.setProperty('--dim',String(1-.42*(p**7)));
   model.style.setProperty('--rise',(-1.5*(p**7))+'%');
   pins.forEach(pin=>pin.tabIndex=finished?0:-1);
   if(model.parentElement===fullview)$('#fullLabel').hidden=!finished;
 }
 function halt(){
   auto++;cancelAnimationFrame(run);run=0;
 }
 function play(to,immediate=false){
   if(visited.size===0)read(selected());
   halt();intent(to);
   if(immediate||reduce.matches||to===p){draw(to);return}
   const from=p, duration=Math.max(380,1750*Math.abs(to-from));
   let at;
   function frame(now){
     at??=now;
     const r=Math.min(1,(now-at)/duration);
     draw(r===1?to:from+(to-from)*r*r*(3-2*r));
     run=r===1?0:requestAnimationFrame(frame);
   }
   run=requestAnimationFrame(frame);
 }
 function read(idx){
   visited.add(idx);
   rows.forEach((row,i)=>{
      const done=visited.has(i);
      row.classList.toggle('visited',done);
      pins[i].classList.toggle('visited',done);
      state.querySelector('.notches').children[i].classList.toggle('read',done);
   });
   const all=visited.size===rows.length;
   state.querySelector('[role=status]').textContent=all?t('Все слои изучены','All layers explored'):t('Изучено '+visited.size+' из 9',visited.size+' of 9 explored');
   state.querySelector('button').hidden=all;
   state.querySelector('a').hidden=!all;
 }
 state.querySelector('button').onclick=()=>{
    let i=selected();if(visited.size===rows.length)return;
    do{i=(i+1)%rows.length}while(visited.has(i));
    choose(i);
    if(visited.size===rows.length)state.querySelector('a').focus({preventScroll:true});
 };
 btn.onclick=()=>play(target?0:1);
 range.addEventListener('input',()=>{halt();read(selected());draw(+range.value/100);intent(p>=.5?1:0)});
 reduce.addEventListener('change',e=>{if(e.matches&&run)play(target,true)});
 function arrange(){
   if(fullview.contains(model)){
     full.append(rail);$('#fullLabel').hidden=p!==1;
   }else if(rail.parentElement!==viewer) viewer.append(rail);
 }
 new MutationObserver(arrange).observe(fullview,{childList:true});
 function preview(){
   if(wall.hidden||scheduled||seen)return;
   scheduled=true;
   const id=++auto;
   Promise.allSettled(sheets.map(sheet=>sheet.decode())).then(()=>{
     if(wall.hidden||id!==auto)return;
     read(selected());
     if(reduce.matches){play(1,true);return}
     window.setTimeout(()=>{if(id===auto&&!wall.hidden)play(1)},320);
   });
 }
 const watch=new IntersectionObserver(([entry])=>{
   if(entry.isIntersecting&&entry.intersectionRatio>=.24)preview();
 },{threshold:[0,.24]});
 watch.observe(wall);
 function entered(){
   scheduled=seen=false;
   if(wall.hidden){halt();return}
   intent(0);draw(0);
   if(reduce.matches){read(selected());play(1,true);scheduled=true}
   else if(model.parentElement===fullview)preview();
 }
 let wasVisible=!wall.hidden;
 new MutationObserver(()=>{
   if(wasVisible!==(!wall.hidden)){wasVisible=!wall.hidden;entered()}
 }).observe(wall,{attributes:true,attributeFilter:['hidden']});
 entered();
 model.addEventListener('layerchange',event=>{
   if(wall.hidden)return;
   seen=true;read(event.detail);
   if(p<1||run)play(1,true);
 });
};
