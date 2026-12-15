(()=>{
'use strict';
if(document.getElementById('quality'))return;
const $=id=>document.getElementById(id), en=document.documentElement.lang==='en';
const t=(ru,eng)=>en?eng:ru;
const H=window.KBHome, C=window.LadnyCalc, fmt=H.money, lang=en?'en':'ru';
const years=[1,3,7,12,20], last=years.length;
let plan=H.get(), build=C.calculate(plan,lang).total;
let reserve=600000, step=0, picks=[], papers=[];
const option=(title,cost,hint,document)=>({title,cost,hint,document});
function chapter(i){
 const partition=picks[0]===1, extension=picks[0]===2;
 switch(i){
 case 0:return {
  title:t('Первые ключи','The first keys'),
  prompt:t('В гостиной ещё пахнет деревом. Пока нет мебели, можно оставить место для будущего кабинета. Или сохранить всю площадь для семейных ужинов.','The living room still smells of timber. Before the furniture arrives, you could set aside space for a study or keep the whole room for family dinners.'),
  question:t('Что предусмотрим сейчас?','What will you plan for now?'),
  options:[
   option(t('Открытая гостиная','An open living room'),0,t('Всё место остаётся семье. Если понадобится перегородка, придётся переносить розетки.','Keep all the space for family. Adding a partition later will mean moving outlets.'),t('Исходный план','Original plan')),
   option(t('Место под перегородку','Plan a partition'),55000,t('Заранее делим свет и розетки на две зоны. До установки перегородки комната останется открытой.','Plan separate lights and outlets for two zones. The room stays open until you add the partition.'),t('Схема проводки','Wiring map')),
   option(t('План будущей пристройки','Plan an extension'),25000,t('Выбираем место на участке и продумываем выход. Если семья решит расшириться, часть проекта уже готова.','Choose a site and plan the doorway. Part of the design is ready if you decide to expand.'),t('План участка','Site plan'))
  ]};
 case 1:return {
  title:t('Третья зима','The third winter'),
  prompt:t('В этом году вся семья впервые зимует за городом. Утром в спальне прохладно, а в гостиной к обеду жарко.','It’s the first full winter here for the whole family. The bedroom feels cool in the morning and the living room gets hot by noon.'),
  question:t('Как настроим отопление?','How will you adjust the heating?'),
  options:[
   option(t('Сравнить режимы самим','Test the settings yourself'),0,t('Неделю записываете температуру и показания счётчика. Теперь есть с чем сравнить следующую зиму.','You log temperatures and meter readings for a week. Next winter you’ll have a baseline.'),t('Зимний дневник','Winter log')),
   option(t('Пригласить мастера','Book a technician'),18000,t('Мастер проверяет систему и подбирает режимы для комнат. Его запись пригодится при следующем обслуживании.','A technician checks the system and tunes room settings. Their notes will help at the next service.'),t('Акт обслуживания','Service record')),
   option(t('Добавить управление по зонам','Add zone controls'),52000,t('Спальня и гостиная получают отдельные настройки. Экономию на отоплении можно проверить только по фактическим счетам.','Each room gets separate controls. Only real bills will tell you whether this saves energy.'),t('Схема управления','Control diagram'))
  ]};
 case 2:return {
  title:t('Седьмое лето','The seventh summer'),
  prompt:t('На солнечной стороне потускнела отделка у входа. В этой истории пора обновить покрытие. Кто займётся деревом?','Sun has faded the finish on the timber by the entrance. In this story, the wood needs a fresh coat. Who will do the work?'),
  question:t('Как обновим дерево?','How will you refinish the wood?'),
  options:[
   option(t('Выделить два выходных','Spend two weekends'),38000,t('Семья берёт на себя работу, в расходах только материалы. Сохраняем название покрытия, оттенок и фото.','You provide the labour. Only materials count towards the reserve. Keep the product name, colour and a photo.'),t('Фото и код оттенка','Photo and colour code')),
   option(t('Поручить работу бригаде','Hire a crew'),85000,t('В сумму входят материалы и работа. Выходные свободны, а в акте указаны обработанные участки.','The price includes labour and materials. You keep your weekends and get a record of the areas treated.'),t('Акт и фото отделки','Work record and photos'))
  ]};
 case 3:return {
  title:t('Ещё одна комната','One more room'),
  prompt:t('Двенадцатый год. Теперь один из вас работает дома каждый день. На созвонах нужна тишина. ','In year twelve, one of you starts working from home every day. Calls need quiet. ')+(partition?t('Под перегородку уже есть две зоны света.','Two lighting zones are ready.'):extension?t('План пристройки сохранился у проектировщика.','Your designer still has the extension plan.'):t('Гостиная осталась открытой.','The living room is still open.')),
  question:t('Где устроим кабинет?','Where will you work?'),
  options:[
   option(t('Стол и стеллаж в гостиной','Desk and shelving'),30000,t('Рабочее место готово, но через открытый стеллаж слышны разговоры. Уединения пока нет.','There’s space to work, but sound travels through the shelves. Calls still lack privacy.'),t('Расстановка мебели','Furniture plan')),
   option(t('Отделить часть гостиной','Divide the living room'),partition?35000:145000,partition?t('Подготовка в первый год сработала. Осталась перегородка с дверью. Получаем тихий кабинет за счёт части гостиной.','Earlier preparation paid off. Only a wall and door remain. Your study takes some living space.'):t('В игре нужно перенести розетки и изменить освещение. Теперь есть тихий кабинет, но гостиная стала меньше.','This scenario includes moving outlets and changing lights. You get a quiet study and a smaller living room.'),t('Новая планировка','Revised floor plan')),
   option(t('Пристроить кабинет','Extend the house'),extension?490000:555000,extension?t('Старый план подошёл. Сохраняем просторную гостиную и получаем отдельный кабинет.','The original plan fits. You keep the whole living room and gain a private study.'):t('В сумму входит проектирование с нуля. У семьи остаётся вся гостиная и появляется отдельный кабинет.','The cost includes design from scratch. The family keeps the entire living room and gains a private study.'),t('Проект пристройки','Extension design'))
  ]};
 case 4:return {
  title:t('Вторые ключи','A second set of keys'),
  prompt:t('Прошло двадцать лет. В ящике у двери до сих пор лежит запасной ключ. Пора решить, в чьи руки он попадёт.','Twenty years have passed. There’s still a spare key in the drawer near the door. It’s time to decide who will take it.'),
  question:t('Что дальше?','What happens next?'),
  options:[
   option(t('Оставить дом семье','Keep it in the family'),0,t('Вместе проходите по комнатам и подписываете, где находятся счётчики и документы. Следующему хозяину будет проще начать.','Walk through the rooms together and note where to find the meters and paperwork for the next owner.'),t('Памятка для семьи','Family handover notes')),
   option(t('Подготовить к продаже','Prepare for sale'),28000,t('Заказываете осмотр текущего состояния. Покупатель увидит, что проверено. Рыночную цену игра не определяет.','Book a condition check. The buyer can see what was inspected. The game does not estimate a sale price.'),t('Отчёт об осмотре','Condition report'))
  ]};
 }
}
const choice=i=>chapter(i).options[picks[i]];
const sum=n=>years.slice(0,n).reduce((v,_,i)=>v+(choice(i)?.cost||0),0);
const count=n=>papers.slice(0,n).filter(Boolean).length;
const year=i=>t('Год ','Year ')+years[i];
const room=()=>[t('Рабочий уголок без двери','Open workspace'),t('Кабинет внутри дома','Study inside the house'),t('Кабинет в пристройке','Study in the extension')][picks[3]];
const node=(tag,txt='',cls='')=>{const a=document.createElement(tag);a.textContent=txt;if(cls)a.className=cls;return a};
const frame=(label,value,cls='row')=>{const row=node('div','',cls);row.append(node('span',label),node('strong',value));return row};
const goal=t('Соберите 5 документов, найдите место для тихого кабинета и уложитесь в резерв.','Collect 5 records, fit a private study and stay within the reserve.');
const note=t('Строительство по смете «Моего дома»','Construction from My home');
function meter(){
 const n=step+1, spent=sum(n), left=reserve-spent;
 $('wallet').textContent=t('Резерв ','Reserve ')+fmt(reserve);
 $('folder').textContent=t('В истории ','Records ')+count(n)+' / 5';
 $('spent').textContent=t('Расходы ','Spent ')+fmt(spent);
 $('balance').textContent=(left<0?t('Сверх резерва ','Over by '):t('Осталось ','Left '))+fmt(Math.abs(left));
 $('rest').style.width=(reserve?Math.min(100,spent/reserve):spent?100:0)+'%';
 $('ledger').parentElement.classList.toggle('over',left<0);
}
function updateChoice(){
 const item=choice(step),stored=!!papers[step];
 Array.from($('options').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===picks[step])));
 $('effect').textContent=item?item.hint:step===0?goal:t('Выберите решение, чтобы увидеть последствия.','Choose an option to see what changes.');
 $('file').hidden=!item;
 $('file').setAttribute('aria-pressed',String(stored));
 $('collect').textContent=item?(stored?t('В истории · ','Filed · '):t('В историю · ','File · '))+item.document:'';
 $('next').disabled=!item;
 meter();
}
function outcome(){
 const result=$('result'), cost=sum(last),met=[cost<=reserve,picks[3]>0,count(last)===5];
 const feedback=[t('В пределах резерва','Within the reserve'),t('Тихий кабинет','Private study'),t('Пять документов','Five records')];
 result.replaceChildren(node('h3',t('Что получилось','Your outcome')));
 const list=node('ul');
 feedback.forEach((f,i)=>{
  const li=node('li',f,met[i]?'yes':'no');
  li.prepend(node('span',met[i]?'✓':'–'));
  li.append(node('small',met[i]?t('Готово','Done'):t('Не выполнено','Missed')));
  list.append(li);
 });
 result.append(list,frame(t('Строительство','Construction'),fmt(build)),frame(t('Пять событий','Five events'),fmt(cost)),frame(t('Итого в игре','Game total'),fmt(build+cost),'row total'));
 const diary=node('details');diary.append(node('summary',t('Расходы и документы по годам','Costs and records by year')));
 years.forEach((y,i)=>{
  const item=choice(i),entry=node('button','', 'entry');
  entry.append(frame(year(i)+' · '+item.title,fmt(item.cost)),node('span',papers[i]?item.document:t('Без записи','Not filed')));
  entry.onclick=()=>go(i);diary.append(entry);
 });
 result.append(diary,node('p',t('Без регулярных платежей и оценки цены продажи. Игровые записи остаются в этой партии.','Excludes ongoing bills and resale value. Game records stay in this session.')));
 const links=node('div','','links');
 for(const [href,title] of [['./#ownership',t('Стоимость владения','Ownership costs')],['passport.html',t('История дома','Home history')]]){
  const a=node('a',title);a.href=href;links.append(a)
 }
 result.append(links);
 $('sceneTitle').textContent=met.every(Boolean)?t('Дом готов к новой главе','Ready for the next chapter'):t('Дом через 20 лет','Home in 20 years');
 $('prompt').textContent=room()+'. '+(picks[3]===2?t('Площадь гостиной сохранилась. ','You kept the whole living room. '):picks[3]===1?t('В гостиной стало меньше места. ','The living room is smaller. '):t('Для тишины нужна отдельная комната. ','A separate room would give you privacy. '))+(picks[4]===1?t('Документы для покупателя · ','Records for a buyer · '):t('Документы для семьи · ','Family records · '))+count(last)+t(' из 5.',' of 5.');
}
function render(){
 const done=step===last;
 Array.from($('jumps').children).forEach((b,i)=>{
  b.disabled=i>0&&picks[i-1]==null;
  if(i===step)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
  b.classList.toggle('past',i<step);
 });
 document.querySelectorAll('.stills img').forEach((img,i)=>img.classList.toggle('visible',i===step));
 $('home').textContent=(H.exists()&&!plan.scope?t('Мой дом','My home'):t('Пример дома','Example home'))+' · '+plan.area+t(' м²',' m²')+' · '+C.label(C.RATES.kit[plan.kit],lang)+' · '+fmt(build);
 $('date').textContent=done?t('Итоги игры','Your outcome'):year(step)+t(' · Решение ',' · Choice ')+(step+1)+t(' из 5',' of 5');
 $('round').hidden=done;$('result').hidden=!done;$('back').disabled=!step;
 $('action').textContent=done?t('Сыграть ещё раз','Play again'):step===4?t('Узнать итог','See the outcome'):t('К '+years[step+1]+'-му году','Go to year '+years[step+1]);
 if(done){meter();outcome();$('next').disabled=false;return}
 const event=chapter(step);
 $('sceneTitle').textContent=event.title;$('prompt').textContent=event.prompt;$('question').textContent=event.question;
 $('options').replaceChildren();
 event.options.forEach((item,i)=>{
  const b=node('button');
  b.append(node('i'),node('span',item.title),node('b',item.cost?fmt(item.cost):t('Без затрат','No cost')));
  b.onclick=()=>{
   if(picks[step]!==i)papers[step]=false;
   picks[step]=i;updateChoice();
  };
  $('options').append(b);
 });
 updateChoice();
}
function go(to){
 step=to;render();window.scrollTo(0,0);
 $('sceneTitle').focus({preventScroll:true});
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('scene').animate?.([{opacity:.3,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:420});
}
years.forEach((y,i)=>{
 const a=node('button',year(i));
 a.onclick=()=>go(i);$('jumps').append(a);
});
$('file').onclick=()=>{papers[step]=!papers[step];updateChoice()};
$('back').onclick=()=>go(Math.max(0,step-1));
$('next').onclick=()=>{
 if(step===last){picks=[];papers=[];go(0)}
 else if(choice(step))go(step+1);
};
function guide(){
 const body=$('rules');body.replaceChildren();
 const lines=[
  goal,
  t('Нажмите на решение, затем добавьте документ кнопкой «В историю». Можно пропустить запись и вернуться к ней по шкале лет. Смена решения заменяет документ, добавьте его снова.','Choose an option, then press File to collect its record. Revisit a year to change your mind. If you change a decision, file its new record.'),
  note+' · '+fmt(build)+'. '+(H.deliveryNote(plan)?H.deliveryNote(plan)+' ':'')+t('Игровой резерв задаётся отдельно на все пять событий. Итог равен смете строительства плюс расходы по пяти решениям.','Set a separate game reserve for all five events. The total adds those five expenses to your construction estimate.'),
  t('Все суммы событий заданы для сюжета в сегодняшних рублях. Это не тарифы и не сроки реального обслуживания. В игре нет платы за землю, достройку базовой комплектации, коммунальных платежей, налогов, кредита, инфляции и выручки от продажи.','Event costs are fictional, in today’s roubles. These are not quotes or real service intervals. Land, work beyond the starting package, utilities, tax, borrowing, inflation and sale proceeds are excluded.'),
  t('Игра не меняет ваш проект и историю дома. При перезагрузке партия начнётся заново. Изображения иллюстрируют сюжет.','Your draft and log are unchanged. Reloading starts a new game. Images illustrate the story.')
 ];
 lines.forEach(s=>body.append(node('p',s)));
 $('limit').value=reserve;$('guide').showModal();
}
$('edit').onclick=()=>{guide();$('limit').focus();$('limit').select()};
$('help').onclick=$('terms').onclick=guide;
$('close').onclick=()=>$('guide').close();
$('setup').onsubmit=e=>{
 e.preventDefault();if(!$('limit').checkValidity())return;
 reserve=Number($('limit').value);$('guide').close();render();
};
window.addEventListener('kb:change',()=>{
 plan=H.get();build=C.calculate(plan,lang).total;render();
});
render();
})();
