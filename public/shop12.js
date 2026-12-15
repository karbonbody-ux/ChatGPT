/* Main journeys. Optional tools are addressable views with native history. */
(()=>{
 'use strict';
 const H=window.KBHome,C=window.LadnyCalc;
 const el=id=>document.getElementById(id),one=s=>document.querySelector(s);
 if(!H||!C||!el('quote12'))return;
 const en=document.documentElement.lang==='en',lang=en?'en':'ru',t=(a,b)=>en?b:a;
 const landing=one('.landing12'),crumb=one('.return12'),views=[...document.querySelectorAll('.view12')];
 const control=el('details12'),bill=el('bill12'),quote=el('quote12');
 const money=H.money;
 function expand(on){
  control.setAttribute('aria-expanded',String(on));
  bill.hidden=!on;
 }
 control.addEventListener('click',()=>expand(bill.hidden));
 const numbers=[...quote.querySelectorAll('input')];
 const kit=el('kit12'),spec={
   shell:t('Утеплённый каркас, кровля, окна и фасад. Внутреннюю отделку и инженерные системы можно сделать позже.','Insulated frame, roof, windows and cladding. Interiors and utilities can follow later.'),
   finish:t('Тёплый контур, электрика, водоснабжение внутри дома, отопление и черновая отделка.','Insulated shell, wiring, internal plumbing, heating and rough finishes.'),
   turnkey:t('Тёплый контур, инженерные системы, чистовая отделка, двери и сантехника.','Insulated shell, utilities, interior finishes, doors and plumbing fixtures.')
 };
 function nonPriceInput(d){
   return [C.label(C.RATES.floors[d.floors],lang),C.label(C.RATES.foundation[d.foundation],lang)].join(' · ');
 }
 function render(){
   const d=H.get(),res=C.calculate(d,lang);
   for(const input of numbers){
     const key=input.closest('[data-quantity]').dataset.quantity;
     if(input.getAttribute('aria-invalid')!=='true' && input.valueAsNumber!==d[key])input.value=String(d[key]);
     input.parentElement.querySelector('[data-add="-1"]').disabled=d[key]<=+input.min;
     input.parentElement.querySelector('[data-add="1"]').disabled=d[key]>=+input.max;
   }
   kit.value=d.kit;
   if(!validate())return;
   const sum=money(res.total);
   if(el('amount12').textContent!==sum)el('amount12').textContent=sum;
   el('spec12').textContent=nonPriceInput(d)+'. '+spec[d.kit];
   const logistics=res.deliveryNote||(d.distance>0?
      C.deliverySummary(d,lang)+'.':
      t('Доставку уточним по адресу участка.','Delivery depends on the site address.'));
   el('limits12').textContent=t('Земля и внешние сети в расчёт не входят. ','Land and external utility connections are excluded. ')+logistics;
   const rows=res.lines.map(({label,sum})=>{
     const row=document.createElement('div'),term=document.createElement('dt'),cost=document.createElement('dd');
     term.textContent=label;cost.textContent=money(sum);row.append(term,cost);return row;
   });
   el('lines12').replaceChildren(...rows);
 }
 function change(patch){
   try{sessionStorage.setItem('kb:estimate:12','yes')}catch{}
   H.update({...patch,scope:0});
 }
 const notice=one('.range12');
 function validate(){
   const invalid=numbers.find(input=>!input.validity.valid);
   notice.hidden=!invalid;
   el('quoteAsk12').disabled=!!invalid;
   for(const input of numbers)input.setAttribute('aria-invalid',String(!input.validity.valid));
   if(!invalid)return true;
   el('amount12').textContent='—';
   notice.textContent=invalid.labels[0].textContent+' · '+t('Введите целое число от ','Enter a whole number from ')+invalid.min+t(' до ',' to ')+invalid.max+'.';
   return false;
 }
 const limits=C.LIMITS;
 numbers[0].min=limits.areaMin;numbers[0].max=limits.areaMax;numbers[1].max=limits.terraceMax;
 for(const input of numbers){
   const wrap=input.closest('[data-quantity]'),key=wrap.dataset.quantity;
   input.addEventListener('focus',()=>input.select());
   input.addEventListener('input',()=>{
     if(validate()){change({area:numbers[0].valueAsNumber,terrace:numbers[1].valueAsNumber});render()}
   });
   input.addEventListener('keydown',e=>{
     if(e.key==='Escape'){input.value=String(H.get()[key]);validate();render()}
     if(e.key==='Enter'){e.preventDefault();if(validate())input.blur();else input.reportValidity()}
   });
   input.addEventListener('blur',()=>{if(input.value===''){input.value=String(H.get()[key]);validate();render()}});
   for(const btn of wrap.querySelectorAll('button')){
      btn.addEventListener('click',()=>{
        input.value=String(H.get()[key]+Number(btn.dataset.add));
        validate();change({[key]:input.valueAsNumber});render();
      });
   }
 }
 kit.addEventListener('change',()=>change({kit:kit.value}));
 window.addEventListener('kb:change',render);render();
 function route(initial=false){
   const hash=location.hash.slice(1);
   const target=el(hash==='xray'?'studio':hash);
   const view=(hash.startsWith('family=')?el('my-home'):target)?.closest('.view12');
   const wasOpen=landing.hidden;
   if(view){
     for(let ancestor=target.parentElement;ancestor && ancestor!==view;ancestor=ancestor.parentElement){
       if(ancestor.tagName==='DETAILS')ancestor.open=true;
     }
     crumb.querySelector('span').textContent=view.dataset.name;
   }
   document.querySelectorAll(".landing12").forEach(block=>block.hidden=!!view);
   crumb.hidden=!view;
   for(const panel of views)panel.hidden=panel!==view;
   if(hash==='quote12'){
     if(H.get().scope)H.update({scope:0});
     expand(true);
   }
   if(hash==='studio'&&one('[data-mode="xray"][aria-pressed="true"]'))one('[data-mode="facade"]')?.click();
   if(!view&&!wasOpen&&!initial)return;
   if(!view&&!wasOpen&&initial&&!hash)return;
   requestAnimationFrame(()=>{
     if(location.hash.slice(1)!==hash)return;
     if(view && !['growth11','extensions','game6call','years7teaser'].includes(hash)){
        window.scrollTo({top:0,behavior:'instant'});
        const label=view.querySelector('h2')||view;
        label.setAttribute('tabindex','-1');label.focus({preventScroll:true});
     }else if(target){
        target.scrollIntoView({behavior:'instant',block:'start'});
     }else if(wasOpen)window.scrollTo({top:0,behavior:'instant'});
   });
 }
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[href]');
   if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.defaultPrevented)return;
   if(a.hash==='#quote12'){
      if(H.get().scope)H.update({scope:0});
      expand(true);
   }
   if(a.hash&&a.hash===location.hash&&a.pathname===location.pathname)requestAnimationFrame(()=>route(true));
 });
 addEventListener('hashchange',()=>route());
 addEventListener('pageshow',e=>{if(e.persisted){render();route()}});
 route(true);
})();

