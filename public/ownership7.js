/* Cost of ownership. The draft is read-only here. Expenses never enter the public plan. */
(()=>{
'use strict';
if(typeof document==='undefined'&&typeof module!=='undefined'){module.exports={calculate};return}
const root=document.getElementById('ownership'), H=window.KBHome,C=window.LadnyCalc;
if(!root||!H||!C)return;
const en=document.documentElement.lang==='en',t=(ru,gb)=>en?gb:ru,lang=t('ru','en');
const $=id=>document.getElementById('o7'+id),cash=H.money;
const sum=d=>C.calculate(d,lang).total, kit=d=>C.label(C.RATES.kit[d.kit],lang);
const id=d=>JSON.stringify(C.normalize(d));
const years=n=>n+t(' лет',' years'), db='karbonbody:ownership:7';
const label=t(['Расходы до заселения','Отопление','Другие счета','Обслуживание'],['Before moving in','Heating','Other bills','Maintenance']);
const units=t(['один раз','в месяц','в месяц','в год'],['one-off','per month','per month','per year']);
const zero=()=>({v:['','','',''],events:[[5,''],[10,''],[15,'']]});
const readValue=v=>/^\d{1,9}$/.test(String(v))?String(+v):'';
function clean(row){
 const s=zero();
 s.v=s.v.map((_,i)=>readValue(row?.v?.[i]));
 s.events=s.events.map(([y],i)=>{
 const [n,a]=Array.isArray(row?.events?.[i])?row.events[i]:[];
 return [Number.isInteger(n)&&n>0&&n<=20?n:y,readValue(a)];
 });
 return s;
}
function calculate(base,input,n){
 const [finish,heat,other,service]=input.v.map(Number);
 const annual=(heat+other)*12+service;
 let extra=0;
 const curve=[base+finish];
 for(let year=1;year<=n;year++){
   for(const [when,value] of input.events)if(when===year)extra+=Number(value);
   curve.push(base+finish+annual*year+extra);
 }
 const ready=input.v.every(v=>v!=='');
 return {base,finish,annual,extra,curve,ready,total:curve[n],entered:input.v.some(v=>v!=='')||input.events.some(([,a])=>a!=='')};
}
let horizon=10,compare=false,options=[],chosen='',active=[],demo=false,mem=new Map(),error=false;
const examples=()=>[
  {v:['700000','4000','2500','24000'],events:[[7,'110000'],[14,'110000'],[20,'']]},
  {v:['150000','4000','2500','24000'],events:[[7,'110000'],[14,'110000'],[20,'']]}
];
let sample=examples();
try{
 const saved=JSON.parse(localStorage.getItem(db));
 if([5,10,20].includes(saved?.years))horizon=saved.years;
 if(Array.isArray(saved?.rows))for(const pair of saved.rows.slice(-24)){
  if(Array.isArray(pair)&&typeof pair[0]==='string')mem.set(pair[0],clean(pair[1]));
 }
}catch{error=true}
const profile=i=>demo?sample[i]:mem.get(id(active[i]))||zero();
function remember(i,row){
 if(demo){sample[i]=row;return}
 if(row){
  const key=id(active[i]);
  mem.delete(key);mem.set(key,row);
  while(mem.size>24)mem.delete(mem.keys().next().value);
 }
 try{localStorage.setItem(db,JSON.stringify({years:horizon,rows:[...mem]}));error=false}catch{error=true}
}
root.setAttribute('aria-labelledby','o7Title');
root.innerHTML=`<div class="o7head">
  <div><h2 id="o7Title">${t('Стоимость владения','Cost of ownership')}</h2>
   <p>${t('Сколько вы потратите после стройки? Добавьте расходы к смете дома.','What will you spend after construction? Add running costs to the build estimate.')}</p>
  </div>
  <div class="o7switch" role="group" aria-label="${t('Срок владения','Years of ownership')}">
   ${[5,10,20].map(n=>`<button type="button" data-term="${n}">${years(n)}</button>`).join('')}
  </div>
 </div>
 <div class="o7columns">
  <div class="o7inputs">
   <div class="o7line"><strong>${t('Ваши расходы, ₽','Your expenses, ₽')}</strong><button id="o7Compare" class="o7link" aria-pressed="false">${t('Сравнить','Compare')}</button></div>
   <p class="o7help">${t('Учитывайте только то, чего нет в смете. Введите средние счета за месяц без повторов. Если расходов нет, укажите 0.','Only add costs outside the build estimate. Use monthly averages and count each bill once. Enter 0 where no cost applies.')}</p>
   <p id="o7DemoNotice" hidden>${t('Пример с условными расходами. Смета взята из «Моего дома». Изменения в примере не сохраняются.','Example with illustrative costs and your actual build estimate. Demo changes are temporary.')}</p>
   <div id="o7Variants" hidden>
    <label for="o7Choice">${t('B · С чем сравнить','B · Compare against')}</label><select id="o7Choice"></select>
    <p class="o7help">${t('Для разных комплектаций укажите, что осталось сделать до одинаковой готовности.','For different build packages, enter the cost of reaching the same level of completion.')}</p>
   </div>
   <div id="o7Grid"></div>
   <details id="o7Events"><summary id="o7EventTitle"></summary><p class="o7help">${t('Добавьте до трёх разовых работ на каждый дом. Например, обновление фасада. Укажите год после стройки и сумму вне ежегодного обслуживания.','Plan up to three one-off jobs per home, such as refinishing the facade. Choose the year after construction and a cost outside annual maintenance.')}</p><div id="o7EventGrid"></div></details>
   <div class="o7line"><button id="o7Demo" class="btn black"></button><button id="o7Clear" class="o7link"></button></div>
   <p class="o7help" id="o7Local"></p>
   <a class="o7Jump" href="#o7Result">${t('К результату','See results')}</a>
  </div>
  <div class="o7results" id="o7Result">
   <p id="o7Delivery" class="note9" hidden></p>
   <div id="o7Summary" role="status" aria-atomic="true"></div>
   <div id="o7Plot"></div><div id="o7Rows"></div>
   <a href="#my-home">${t('Изменить дом','Edit home')}</a>
  </div>
 </div>
 <div class="o7tail"><details><summary>${t('Как считаем','How it works')}</summary><p>${t('Смета дома с фундаментом плюс расходы до заселения. Каждый год добавляем 12 средних платежей за отопление и другие счета, а также годовое обслуживание. Разовые работы попадают в расчёт один раз, с выбранного года. Все суммы в сегодняшних рублях. Земля, проценты по кредиту, налоги и страховка отдельно не рассчитаны. Инфляция, доход от аренды и цена при продаже не учитываются.','The estimate includes the foundation. Add remaining work before moving in, then 12 average monthly heating and other bills plus maintenance each year. Each planned job counts once, in its specified year. All amounts are in current roubles. Land, loan interest, tax and insurance are not calculated separately. Inflation, rental income and resale value are excluded.')}</p></details>
 <div><a href="#care">${t('Уход за домом','Home care')}</a><a href="years.html">${t('Игра «Дом через 20 лет»','Play Home in 20 Years')}</a></div></div>`;
const desc=d=>d.area+t(' м²',' m²')+' · '+kit(d)+' · '+(d.terrace?t('терраса ','deck ')+d.terrace+t(' м²',' m²'):t('без террасы','no terrace'));
function sync(){
 const note=document.getElementById('o7Delivery');
 note.textContent=H.deliveryNote(H.get());note.hidden=!note.textContent;
 const a=H.get();
 const all=[];
 function add(d,title){
  const code=id(d);
  if(code!==id(a)&&!all.some(x=>x.key===code))all.push({key:code,plan:d,title:title+' · '+desc(d)+' · '+cash(sum(d))});
 }
 H.saves().forEach((d,i)=>add(d,t('Сохранённый ','Saved ')+(i+1)));
 for(const k of ['turnkey','finish','shell'])if(k!==a.kit)add({...a,kit:k},t('Та же площадь','Same size'));
 options=all;
 const index=Math.max(0,all.findIndex(x=>x.key===chosen));
 $('Choice').innerHTML=all.map((o,i)=>`<option value="${i}">${o.title}</option>`).join('');
 $('Choice').value=String(index);
 chosen=all[index].key;
 active=compare?[a,all[index].plan]:[a];
 render();
}
function formField(i,k,v,title){
 return `<input type="text" inputmode="numeric" autocomplete="off" maxlength="13" placeholder="—" aria-label="${compare?(i?'B · ':'A · '):''}${title}" value="${format(v)}" data-row="${i}" data-index="${k}">`;
}
function format(v){return v===''?'':Number(v).toLocaleString(en?'en-GB':'ru-RU')}
function render(){
 root.classList.toggle('o7compare',compare);
 $('Compare').setAttribute('aria-pressed',String(compare));
 $('Compare').textContent=compare?t('Один дом','One home'):t('Сравнить','Compare');
 $('Variants').hidden=!compare;
 $('DemoNotice').hidden=!demo;
 $('Demo').textContent=demo?t('Вернуть мои данные','Back to my data'):t('Показать пример','Show example');
 $('Clear').textContent=demo?t('Заново','Restart demo'):t('Очистить расходы','Clear expenses');
 const header=compare?`<div class="o7fields o7names"><span></span><b>A · ${t('Мой дом','My home')}</b><b>B · ${t('Вариант','Alternative')}</b></div>`:'';
 $('Grid').innerHTML=header+label.map((title,k)=>`<div class="o7fields"><div>${title}<small>${units[k]}</small></div>
   ${active.map((_,i)=>formField(i,k,profile(i).v[k],title+', '+units[k])).join('')}</div>`).join('');
 $('EventGrid').innerHTML=active.map((d,i)=>`<div>${compare?'<b>'+(i?'B':'A')+' · '+desc(d)+'</b>':''}
   ${profile(i).events.map(([when,val],j)=>{
    const name=t('Работа ','Job ')+(j+1);
    return `<div class="o7event"><span>${name}</span><select data-row="${i}" data-when="${j}" aria-label="${i?'B':'A'} · ${name} · ${t('Год','Year')}">
      ${Array.from({length:20},(_,k)=>`<option value="${k+1}" ${when===k+1?'selected':''}>${t('Год ','Year ')}${k+1}</option>`).join('')}</select>${formField(i,4+j,val,name+', ₽')}</div>`;
   }).join('')}</div>`).join('');
 update();
}
function graph(series){
 const moneyAxis=n=>n.toLocaleString(en?'en-GB':'ru-RU')+' ₽';
 const floor=Math.min(...series.map(d=>d.base+d.finish)),top=Math.max(...series.map(d=>d.total));
 const range=top-floor;
 if(!range)return '';
 const paths=series.map((r,i)=>{
   const list=r.curve.map((y,x)=>[(x*400/horizon).toFixed(1),(106-(y-floor)/range*96).toFixed(2)].join(',')).join(' ');
   return (i?'':`<polygon points="0,108 ${list} 400,108" fill="url(#o7fade)"/>`)+`<polyline points="${list}" fill="none" stroke="${i?'#edbc83':'#fff'}" stroke-width="2.5" vector-effect="non-scaling-stroke" ${i?'stroke-dasharray="6 4"':''}/>`;
 }).join('');
 return `<div class="o7axes"><span>${moneyAxis(top)}</span><span>${t('Накопленные расходы','Cumulative cost')}</span></div>
  <svg viewBox="0 0 400 116" preserveAspectRatio="none" aria-hidden="true">
  <defs><linearGradient id="o7fade" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity=".01"/></linearGradient></defs>
  <path d="M0 10H400M0 58H400M0 106H400M100 10V106M200 10V106M300 10V106" stroke="#ffffff36" stroke-dasharray="3 4" fill="none"/>${paths}</svg>
  <div class="o7axes"><span>${moneyAxis(floor)} · ${t('старт','start')}</span><span>${years(horizon)}</span></div>`;
}
function update(){
 root.querySelectorAll('[data-term]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.term===horizon)));
 const calculated=active.map((d,i)=>calculate(sum(d),profile(i),horizon));
 const any=calculated.some(r=>r.entered),full=calculated.every(r=>r.ready);
 root.classList.toggle('o7empty',!any);
 const row=(title,values,cls='')=>`<div class="o7row ${cls}"><span>${title}</span>${values.map(a=>`<b>${a}</b>`).join('')}</div>`;
 const heading=!any?t('Смета строительства','Build estimate'):full?t('Расходы за ','Expenses over ')+years(horizon):t('Частичная сумма за ','Partial total over ')+years(horizon);
 let html=`<div class="kicker">${demo?t('Пример · ','Demo · '):''}${heading}</div>`;
 html+=calculated.map((d,i)=>`<div class="o7caption">${compare?(i?'B · ':'A · '):''}${desc(active[i])}</div><strong class="o7sum">${cash(d.total)}</strong>`).join('');
 if(compare){
   const difference=(a,b)=>b===a?t('одинаково','equal'):b>a?'+'+cash(b-a):'−'+cash(a-b);
   const [a,b]=calculated;
   html+=`<p>B − A · ${t('стройка','build')} ${difference(a.base,b.base)}${full?' · '+years(horizon)+' '+difference(a.total,b.total):''}</p>`;
 }
 if(!full)html+='<p>'+(!any?t('Сейчас учтена только стройка. Введите расходы или откройте пример, чтобы увидеть расчёт за ','Build only. Enter costs or try the example to see ')+years(horizon)+'.':t('Пустые строки пропущены. Для полного сравнения заполните четыре основные статьи по каждому дому.','Blank entries are omitted. Fill all four main costs for each home to compare.'))+'</p>';
 $('Summary').innerHTML=html;
 $('Plot').innerHTML=any?graph(calculated):'';
 const rows=compare?row(t('Статьи','Items'),['A','B'],'o7legend'):'';
 const item=(title,fn)=>row(title,calculated.map((r,i)=>fn(r,profile(i))));
 $('Rows').innerHTML=any?rows+
  item(t('Строительство','Construction'),r=>cash(r.base))+
  item(t('До заселения','Before move-in'),(r,p)=>p.v[0]===''?'—':cash(r.finish))+
  item(t('Счета и уход','Bills & care'),(r,p)=>p.v.slice(1).every(v=>v==='')?'—':cash(r.annual)+' × '+horizon)+
  item(t('Разовые работы','One-off jobs'),r=>cash(r.extra)):'';
 const events=active.flatMap((_,i)=>profile(i).events).filter(([,v])=>+v>0);
 const inRange=events.filter(([year])=>year<=horizon).length;
 $('EventTitle').textContent=t('Разовые работы','One-off jobs')+(events.length?t(' · учтено ',' · included ')+inRange+'/'+events.length:'');
 $('Local').textContent=error?t('Хранилище недоступно. Скопируйте цифры перед выходом.','Storage unavailable. Copy your costs before leaving.'):t('Расходы привязаны к смете в этом браузере. В семейную ссылку они не входят.','Costs are saved per estimate in this browser and excluded from family links.');
}
root.addEventListener('input',e=>{
 const f=e.target,slot=f.dataset.index;
 if(slot===undefined)return;
 const i=+f.dataset.row,k=+slot,row=profile(i);
 const raw=f.value.replace(/\s/g,'');
 const num=/^\d{1,3}(,\d{3})+$/.test(raw)?raw.replace(/,/g,''):raw;
 if(!/^\d{0,9}$/.test(num)){f.value=k<4?row.v[k]:row.events[k-4][1];return}
 const value=readValue(num);
 f.value=value;
 if(k<4)row.v[k]=value;else row.events[k-4][1]=value;
 remember(i,row);update();
});
root.addEventListener('change',e=>{
 const f=e.target;if(f.dataset.when===undefined)return;
 const i=+f.dataset.row,row=profile(i);
 row.events[+f.dataset.when][0]=+f.value;remember(i,row);update();
});
root.addEventListener('focusin',e=>{
 const f=e.target;if(f.dataset.index===undefined)return;
 f.value=f.value.replace(/[\s,]/g,'');f.select();
});
root.addEventListener('focusout',e=>{
 const f=e.target;if(f.dataset.index!==undefined)f.value=format(f.value);
});
root.querySelectorAll('[data-term]').forEach(b=>b.onclick=()=>{horizon=+b.dataset.term;remember();update()});
$('Choice').onchange=()=>{chosen=options[+$('Choice').value].key;sync()};
$('Compare').onclick=()=>{compare=!compare;sync()};
$('Demo').onclick=()=>{demo=!demo;sample=examples();$('Events').open=demo;render()};
$('Clear').onclick=()=>{
 if(demo){sample=examples();render();return}
 if(!active.some((d,i)=>calculate(0,profile(i),horizon).entered))return;
 if(!window.confirm(compare?t('Очистить введённые расходы для обоих вариантов?','Clear costs for both versions?'):t('Очистить расходы по этой смете?','Clear costs for this estimate?')))return;
 active.forEach((_,i)=>remember(i,zero()));render();
};
window.addEventListener('kb:change',sync);
window.addEventListener('kb:refresh',sync);
document.getElementById('bDialog')?.addEventListener('close',sync);
sync();
})();
