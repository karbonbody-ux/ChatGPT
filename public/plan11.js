/* All comparisons use the same rounded line items as the main estimate. */
((root)=>{
 'use strict';
 function compare(C,plan,size,requested='keep',lang='ru'){
  const base=C.calculate(plan,lang);
  const smaller=C.calculate({...plan,terrace:size},lang);
  const freed=base.total-smaller.total;
  const menu=[];
  // Never trade away a paid upgrade or offer an option unavailable for this kit.
  if(freed>0){
   for(const [slot,id] of [['air','exhaust'],['windows','pvc82'],['insulation','w250'],['heating','floor'],['smart','smart']]){
    const item=C.RATES.game.find(g=>g.slot===slot);
    const current=item.options[base.params.upgrades[slot]];
    if(current&&C.upgradePrice(current,base.params.area)>0)continue;
    const upgrades={...base.params.upgrades,[slot]:id};
    const next=C.calculate({...plan,terrace:size,upgrades},lang);
    const price=next.total-smaller.total;
    if(price>0&&price<=freed&&next.params.upgrades[slot]===id){
     menu.push({key:slot,label:C.label(item.options[id],lang),price,upgrades});
    }
   }
  }
  const choice=menu.find(o=>o.key===requested);
  const patch={terrace:smaller.params.terrace,scope:0};
  if(choice)patch.upgrades=choice.upgrades;
  const next=C.calculate({...plan,...patch},lang).total;
  return {menu,choice,patch,initial:base.total,next,freed,net:base.total-next};
 }
 if(typeof module!=='undefined'&&module.exports){module.exports={compare};return}
 root.KBCompare11=compare;
 const find=s=>Array.from(document.querySelectorAll(s));
 const stages=find('[data-stage11]');
 function show(i){
  stages.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.stage11===i)));
  find('[data-record11]').forEach(el=>el.hidden=el.dataset.record11!==i);
  find('[data-photo11]').forEach(el=>el.hidden=el.dataset.photo11!==i);
  document.getElementById('credit11').hidden=i==='0';
 }
 stages.forEach(b=>b.addEventListener('click',()=>show(b.dataset.stage11)));
 const openPlan=()=>{
  if(location.hash!=='#growth11')return;
  const plan=document.getElementById('growth11');
  if(!plan)return;
  plan.open=true;
  plan.querySelector('summary')?.focus({preventScroll:true});
  requestAnimationFrame(()=>plan.scrollIntoView({block:'center'}));
 };
 document.querySelector('[data-growth11]')?.addEventListener('click',()=>{
  if(location.hash==='#growth11')openPlan();
 });
 window.addEventListener('hashchange',openPlan);
 openPlan();
})(globalThis);
