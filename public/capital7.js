(()=>{
'use strict';
const H=window.KBHome,C=window.LadnyCalc,$=id=>document.getElementById(id);
const en=document.documentElement.lang==='en',t=(a,b)=>en?b:a;
const all=selector=>Array.from(document.querySelectorAll(selector));
const pressed=(button,on)=>button.setAttribute('aria-pressed',String(on));
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
const focusYear=key=>{
 all('[data-year]').forEach(b=>pressed(b,b.dataset.year===key));
 all('[data-preview7]').forEach(p=>p.hidden=p.dataset.preview7!==key);
 all('[data-era]').forEach(img=>{
  const use=img.dataset.era===key;
  if(use&&img.hidden&&!reduced.matches)img.animate([{opacity:.3},{opacity:1}],{duration:420});
  img.hidden=!use;
 });
};
all('[data-year]').forEach(b=>b.addEventListener('click',()=>focusYear(b.dataset.year)));
function selectCare(key){
 const blocks=all('[data-detail7]');
 const selected=blocks.find(b=>b.dataset.detail7===key);
 if(!selected)return;
 $('carePick7').value=key;
 all('[data-care7]').forEach(b=>pressed(b,b.dataset.care7===key));
 blocks.forEach(p=>p.hidden=p!==selected);
 const subject=selected.querySelector('h3').textContent;
 const btn=$('careAsk7');
 btn.dataset.leadSource=t('Забота о доме','Home care')+' · '+subject;
 btn.dataset.leadTitle=subject;
 btn.dataset.leadMessage=t('Александр, хочу обсудить работы по дому.','Alexander, I would like to discuss work on my home.')+'\n'+subject+'. '+t('Какие фото и сведения понадобятся для оценки?','What photos and details do you need to assess the job?');
}
all('[data-care7]').forEach(b=>b.onclick=()=>selectCare(b.dataset.care7));
$('carePick7').onchange=e=>selectCare(e.target.value);
selectCare('0');
const recordLink=document.querySelector('.c7actions a');
const adjustRecord=()=>{
 const hand=$('carePick7').value==='6';
 recordLink.href=hand?'passport.html#handover':'passport.html';
 recordLink.textContent=hand?t('История для покупателя','Buyer summary'):t('История дома','Home history');
};
$('carePick7').addEventListener('change',adjustRecord);
all('[data-care7]').forEach(b=>b.addEventListener('click',adjustRecord));
if(!H||!C)return;
const size=n=>n?n+t(' м²',' m²'):t('Без террасы','No terrace');
let baseline=-1,selected=0,before=null,after=null;
const lang=en?'en':'ru';
const allocation=$('allocate11');
let selection='keep',menuState='',savedMessage='';
function compare(d){
 return window.KBCompare11(C,d,selected,selection,lang);
}
allocation.onchange=()=>{selection=allocation.value;render()};
function render(){
 const d=H.get(),n=d.terrace;
 if(after&&JSON.stringify(d)!==after){before=after=null;savedMessage=''}
 if(n!==baseline){
  baseline=n;
  selection='keep';
  selected=n>15?15:n?0:15;
  const options=[...new Set([n,21,15,0])].sort((a,b)=>b-a);
  const root=$('variant7');
  root.replaceChildren();
  for(const v of options){
   const button=document.createElement('button');
   button.type='button';button.dataset.size7=String(v);
   button.textContent=size(v);
   if(v===n)button.title=t('Уже в смете','In your estimate');
   button.addEventListener('click',()=>{selected=v;selection='keep';render()});
   root.append(button);
  }
 }
 all('[data-size7]').forEach(b=>pressed(b,+b.dataset.size7===selected));
 const result=compare(d);
 const {initial,next,freed,net,choice,menu}=result;
 const money=H.money;
 selection=choice?.key||'keep';
 const options=JSON.stringify(menu.map(x=>[x.key,x.price]));
 if(menuState!==options){
  menuState=options;
  allocation.replaceChildren(new Option(t('Оставить в бюджете','Keep in my budget'),'keep'));
  for(const item of menu)allocation.add(new Option(item.label+' · '+money(item.price),item.key));
 }
 $('use11').hidden=!menu.length;
 allocation.value=selection;
 $('change7').textContent=freed===0?t('Ваша текущая смета','Your current estimate'):net===0?t('В пределах прежней сметы','Same total as before'):net>0?t('Смета меньше на ','Estimate reduced by ')+money(net):'+'+money(-net)+t(' к смете',' on the estimate');
 const from=t('Сейчас','Now')+' · '+size(n)+' · '+money(initial);
 const to=t('После изменения','Proposed')+' · '+size(selected)+' · '+money(next);
 const line=document.createElement('span');
 line.textContent=from;
 $('totals7').replaceChildren(line);
 if(freed){
  const preview=document.createElement('span');preview.textContent=to;
  $('totals7').append(preview);
  if(d.limit>0){
   const check=document.createElement('span');
   const delta=d.limit-next;
   check.textContent=delta===0?t('Ровно по бюджету','On budget'):(delta>0?t('Остаток бюджета · ','Budget remaining · '):t('Сверх бюджета · ','Over budget · '))+money(Math.abs(delta));
   check.className='checkBudget11'+(delta<0?' above11':'');
   $('totals7').append(check);
  }
 }
 let note;
 if(choice){
  note=t('На террасе высвободится ','The terrace change frees up ')+money(freed)+t('. Из этой суммы на улучшение пойдёт около ','. The upgrade uses about ')+money(choice.price)+'.';
 }else if(freed===0){
  note=t('Выберите другую площадь и сравните два варианта.','Choose another size to compare two estimates.');
 }else if(!selected){
  note=t('Террасу можно добавить позже. Отдельный выезд и будущие работы потребуют нового расчёта.','Adding a terrace later will need a new quote, including a separate visit.');
 }else if(menu.length){
  note=t('Можно уменьшить смету или направить часть суммы на улучшение. Например, ','Lower the estimate or spend some of the difference. For example, ')+menu[0].label.toLocaleLowerCase(lang)+t(' обойдётся примерно в ',' costs about ')+money(menu[0].price)+'.';
 }else{
  note=t('Меняем только площадь террасы. Основание и комплектация дома остаются прежними.','Only the terrace size changes. The foundation and build specification stay the same.');
 }
 if(choice&&!selected)note+=' '+t('Будущая пристройка террасы потребует отдельного расчёта.','Adding a terrace later needs a separate quote.');
 if(freed!==0&&n===0&&(d.later==='deck'||d.future==='deck'))note+=' '+t('Терраса перейдёт из будущих работ в текущую смету.','The terrace will move from your future plan to the current estimate.');
 if(freed&&(d.game||d.layout))note+=' '+t('При смене площади расстановку мебели придётся выбрать заново.','The furniture layout will need updating for the new terrace.');
 $('why7').textContent=[note,H.deliveryNote(d)].filter(Boolean).join(' ');
 $('act7').disabled=!freed;
 $('act7').textContent=freed?t('Применить к смете','Apply to estimate'):t('В смете','Applied');
 $('msg7').replaceChildren();
 if(before){
  const undo=document.createElement('button');undo.className='u6';undo.type='button';
  undo.textContent=t('Отменить изменение','Undo change');
  undo.onclick=()=>{const prior=before;before=after=null;H.restore(prior);$('act7').focus({preventScroll:true})};
  $('msg7').append(savedMessage+' ',undo);
 }
}
$('act7').onclick=()=>{
 const d=H.get();if(d.terrace===selected)return;
 const previous=d;
 before=after=null;
 const goal=selected;
 const change=compare(d);
 savedMessage=t('Смета обновлена','Estimate updated')+' · '+size(goal)+(change.choice?' · '+change.choice.label:'')+' · '+H.money(change.next)+'.';
 H.update(change.patch);
 before=previous;after=JSON.stringify(H.get());
 selected=goal;render();$('msg7').querySelector('button')?.focus({preventScroll:true});
};
window.addEventListener('kb:change',render);
window.addEventListener('pageshow',render);
render();
})();
