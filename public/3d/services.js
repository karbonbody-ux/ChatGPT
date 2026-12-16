const pics={"01-wagner.webp": "media/01-wagner.webp", "02-fit.webp": "media/02-fit.webp", "03-rafter.webp": "media/03-rafter.webp", "04-batch.webp": "media/04-batch.webp", "05-power.webp": "media/05-power.webp", "06-cut.webp": "media/06-cut.webp", "07-toua.webp": "media/07-toua.webp", "08-spark.webp": "media/08-spark.webp", "09-simpson.webp": "media/09-simpson.webp", "10-housewrap.webp": "media/10-housewrap.webp", "11-rockwool.webp": "media/11-rockwool.webp", "12-seal.webp": "media/12-seal.webp", "13-dewalt.webp": "media/13-dewalt.webp", "14-safety.webp": "media/14-safety.webp", "15-journal.webp": "media/15-journal.webp", "home.webp": "media/home.webp", "sunset.webp": "media/sunset.webp"};
(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const glyphs={
 pause:'M8 5v14M16 5v14',
 heart:'M20.8 5.9a5.45 5.45 0 0 0-7.7 0L12 7l-1.1-1.1a5.45 5.45 0 0 0-7.7 7.7L12 22l8.8-8.4a5.45 5.45 0 0 0 0-7.7Z',
 message:'M20.8 11.5a9 9 0 0 1-9.1 9 10 10 0 0 1-4.1-.9l-5 1.6 1.5-5.1A9.1 9.1 0 1 1 20.8 11.5ZM8.4 10.2h6.9M8.4 14h4.3',
 calc:'M6.8 2.2h10.4A2.3 2.3 0 0 1 19.5 4.5v15a2.3 2.3 0 0 1-2.3 2.3H6.8a2.3 2.3 0 0 1-2.3-2.3v-15a2.3 2.3 0 0 1 2.3-2.3ZM8 6.7h8M8.4 11h.1m3.45 0h.1m3.5 0h.1M8.4 14.4h.1m3.45 0h.1m3.5 0h.1M8.4 17.8h.1m3.45 0h.1m3.5 0h.1',
 map:'M19.9 10c0 5.3-7.9 12-7.9 12S4.1 15.3 4.1 10a7.9 7.9 0 1 1 15.8 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
 right:'M9 5l7 7-7 7',left:'M15 5l-7 7 7 7',diag:'M5 19 19 5M6 5h13v13',plus:'M5 12h14M12 5v14',minus:'M5 12h14',close:'m5 5 14 14M5 19 19 5',menu:'M3 7.5h18M3 16h18',
 home:'M3 9.8 12 2l9 7.8v10A1.2 1.2 0 0 1 19.8 21H15v-7H9v7H4.2A1.2 1.2 0 0 1 3 19.8Z',
 ideas:'M3 3h7v10H3zm11 0h7v6h-7zM3 17h7v4H3zm11-4h7v8h-7z',
 layers:'m2 7 10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5',
 calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 2v6m10-6v6M3 11h18m-12 5 2 2 4-4',
 play:'M7 4v16l13-8z',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',plant:'M4 19 16 7M9 20C-1 17 5 4 21 3c0 10-2 18-12 17Z',plan:'M3 3H21V21H3ZM10 3v7m0 6v5m0-10h4m4 0h3',
 check:'m4 12 5 5 11-11',camera:'M3 7h4l1.8-3h6.4L17 7h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0Z',
 copy:'M9 8h10a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1ZM4 16V3h11',
 archive:'m5 4 14 0 0 17-7-4-7 4Z',save:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 sequence:'M2 7h8v11H2zm12 0h8v11h-8zm-8-4h12m-6 15v4',
 phone:'M8 3H4c-2 1-2 6 3 12s12 8 14 5v-4l-5-2-2 2c-2-1-5-4-6-6l2-2Z',
 mail:'M3 5h18v14H3ZM3 6l9 7 9-7',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1'
};
const icon=i=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="'+glyphs[i]+'"/></svg>';
$$('i[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i));
const esc=v=>String(v).replace(/[<>&"']/g,k=>'&#'+k.charCodeAt(0)+';');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const store=(k,v)=>{try{localStorage.setItem('novitskiy.18.'+k,JSON.stringify(v));return true}catch{return false}};
const load=(k,v)=>{try{return JSON.parse(localStorage.getItem('novitskiy.18.'+k))??v}catch{return v}};
const go=(id,label,style='dark',s='')=>'<button class="pill '+style+'" data-go="'+id+'">'+label+(s?icon(s):'')+'</button>';
const round=(k,props,title,cl='light')=>'<button class="round '+cl+'" '+props+' aria-label="'+title+'">'+icon(k)+'</button>';
const jobs=[
 ['Дом с нуля','Предварительный расчёт','Дом'],
 ['Терраса','Открытая или под крышей','Терраса','Открытая площадка|Под крышей|Остеклённая веранда','Покажите на фото выход в сад и место, где терраса будет примыкать к дому.'],
 ['Пристройка','Комната, кабинет или тамбур','Пристройка','Тёплая комната|Кабинет|Тамбур','Для первой оценки пригодятся вид стены снаружи и фото места будущего прохода.'],
 ['Навес','Для машины или зоны отдыха','Навес','Для одной машины|Для двух машин|Для зоны отдыха','Покажите въезд, площадку и ближайшие постройки.'],
 ['Фасад','Новая облицовка дома','Фасад','Деревянная обшивка|Обновление отделки|Комбинированный фасад','Добавьте общий вид фасада и крупный план отделки у окна или цоколя.'],
 ['Крыльцо','Ступени, площадка или вход с крышей','Крыльцо','Ступени и площадка|Вход с крышей|Закрытый вход','Чтобы оценить число ступеней, укажите в комментарии высоту порога над землёй.']];
const mini=i=>'<span aria-hidden="true" class="mini c'+i+'"></span>';
const jobGrid=$('#jobs');
if(jobGrid)jobGrid.innerHTML=jobs.map((j,i)=>'<button class="job" data-go="job'+i+'">'+mini(i)+j[0]+'</button>').join('');
function swipe(el,action){
 let point=null;
 el.addEventListener('touchstart',e=>{point=e.touches.length===1?e.touches[0]:null},{passive:true});
 el.addEventListener('touchend',e=>{
  if(!point)return;
  const end=e.changedTouches[0],dx=point.clientX-end.clientX,dy=point.clientY-end.clientY;
  if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.7)action(Math.sign(dx));
  point=null;
 },{passive:true});
}
const sections=[
 ['cover','Главная'],['craft','Как строим'],['construction','Рентген стены'],['tech','Почему каркас'],
 ['value','Пример с террасой'],['ideas','Идеи для дома'],['master','О мастере']
];
window.readTerrace17=()=>house.terrace;
window.applyTerrace17=area=>{
 if(![15,21].includes(area))return;
 house.terrace=area;
 store('house',house);
 openScreen('house');
};
const showOnScroll=new IntersectionObserver(entries=>entries.forEach(entry=>{
 if(entry.isIntersecting){entry.target.classList.remove('sleep');showOnScroll.unobserve(entry.target)}
}),{rootMargin:'100px'});
$$('.reveal').forEach(block=>{if(!reduce.matches)block.classList.add('sleep');showOnScroll.observe(block)});
const benefitData=[
 ['layers','Тепло в доме','Каменная вата заполняет пространство между стойками. Изнутри укладываем второй слой поперёк стоек, чтобы уменьшить потери тепла через древесину. Толщину подбираем под климат и режим проживания.','11-rockwool.webp','Посмотреть перекрёстное утепление',8],
 ['clock','Сборка без долгих пауз','Стойки, балки и обшивку соединяем механически. При сборке деревянного каркаса не приходится ждать, пока затвердеет кладочный раствор. Сроки фундамента и отделки считаем отдельно.',1,'Из чего состоит каркас',6],
 ['plan','Планировка под семью','Расположение несущих стен и балок продумываем до стройки. Можно заранее заложить широкий проём в гостиной, тихий кабинет или выход на будущую террасу. Пролёты и нагрузки проверяем в проекте.',3,'Обсудить планировку',0],
 ['camera','Всё видно до отделки','Пока каркас открыт, можно проверить укладку утеплителя, проклейку стыков, трассы труб и кабелей. Фотографии с привязкой к углам комнаты пригодятся при ремонте.','15-journal.webp','Посмотреть пароизоляцию',7]
];
function photo(src,title){
 const label=esc(title);
 return typeof src==='number'?'<span class="art a'+src+'" role="img" aria-label="'+label+'"></span>':'<span class="still16"><img loading="lazy" src="'+pics[src]+'" alt="'+label+'"></span>';
}
$('#benefits').innerHTML=benefitData.map(([ico,title,copy,src,label,n],i)=>'<div class="benefit"><button aria-controls="b'+i+'" aria-expanded="'+(i===1)+'" data-benefit="'+i+'">'+icon(ico)+title+icon('plus')+'</button><div id="b'+i+'" class="answer'+(i===1?' open':'')+'" '+(i===1?'':'inert')+'><div><p>'+copy+'</p><button class="inline" data-go="'+(n?'layer'+n:'plan')+'">'+label+(n?icon('layers'):icon('message'))+'</button></div></div></div>').join('');
$$('[data-benefit]').forEach((b,i)=>b.onclick=()=>{
 const was=b.getAttribute('aria-expanded')==='true';
 $$('[data-benefit]').forEach((other,j)=>{
  const open=j===i&&!was;
  other.setAttribute('aria-expanded',String(open));$('#b'+j).classList.toggle('open',open);$('#b'+j).inert=!open;
 });
 if(!was){const [,t,,s]=benefitData[i];$('.tech-pic').firstElementChild.outerHTML=photo(s,t)}
});
const posts=[
 ['Дом с панорамным фронтоном','Дома',[0,3],'В гостиной с высоким потолком окно повторяет линии крыши. Перед выбором остекления смотрим, откуда приходит солнце, что видно с участка и где понадобится затенение.','Рассчитать дом','house'],
 ['Столовая на террасе','Участок',[2],'Если стол стоит у выхода из кухни, подавать обед легко. На эскизе сначала разместим стол и стулья, затем проверим, остаётся ли свободный проход в сад.','Обсудить террасу','job1'],
 ['Как собирается крыша','Стройка',[1,'03-rafter.webp','04-batch.webp'],'Отметки для стропил переносим с чертежа на доску. До монтажа кровли можно увидеть шаг элементов, проверить геометрию и сверить соединения с проектом.','Смотреть видео','film'],
 ['Гостиная с высоким потолком','Интерьер',[3,0],'Дневной свет проходит через фронтон в глубину комнаты. Чтобы оценить масштаб до стройки, полезно показать на разрезе диван, светильник и линию взгляда сидящего человека.','Обсудить планировку','plan'],
 ['Проверка каждой партии','Стройка',['01-wagner.webp','02-fit.webp','05-power.webp','06-cut.webp'],'До раскроя проверяем влажность и геометрию древесины. Затем размечаем доски и сверяем торцы. В галерее — иллюстрации этих этапов, показания прибора приведены для примера.','Спросить о древесине','wood'],
 ['Два слоя защиты','Детали',['12-seal.webp','10-housewrap.webp','11-rockwool.webp'],'С улицы — ветровлагозащитная мембрана Tyvek HouseWrap. Со стороны комнат — Tyvek AirGuard SD5. Стык внутреннего полотна проклеиваем зелёной лентой Tectis Sitko Flex.','Рассмотреть стык','layer7'],
 ['Дом с двумя выходами','Дома',['sunset.webp'],'Крыльцо со стороны парковки и выход в сад помогают разделить повседневные маршруты. На плане сравним расположение дверей с дорожками и местом для хранения вещей.','Обсудить вход','job5'],
 ['Крепёж крупным планом','Детали',['09-simpson.webp','07-toua.webp','08-spark.webp','13-dewalt.webp','14-safety.webp'],'Уголок Simpson Strong-Tie, реечные гвозди TOUA, конструкционные саморезы SPARK. Для каждого узла сверяем с проектом тип крепежа и его расположение.','Обсудить узлы','nodes'],
 ['До того, как закроем стены','Стройка',['15-journal.webp',1],'Общий кадр помогает найти стену. Второй снимок показывает узел крупно. Сохраняем масштаб и привязку к углу, чтобы при ремонте было проще найти скрытые коммуникации.','Разобрать стену','wall'],
 ['Крыльцо со стороны сада','Участок',['home.webp',2],'Широкая ступень может стать местом для посиделок. Важно учесть высоту порога, направление открывания двери и путь от калитки до дома.','Обсудить крыльцо','job5']
];
const filters=['Все','Дома','Участок','Стройка','Интерьер','Детали'];
const liked=new Set([].concat(load('stars',[])).filter(x=>Number.isInteger(x)&&posts[x]));
function heart(id){return '<button class="like" data-love="'+id+'" aria-pressed="'+liked.has(id)+'" aria-label="'+(liked.has(id)?'Убрать из избранного':'В избранное')+' · '+posts[id][0]+'">'+icon('heart')+'</button>'}
function feedCard(id,i){
 const [title,category,images]=posts[id];
 return '<article class="card" style="--idx:'+Math.min(i,4)+'"><button data-go="idea'+id+'" aria-label="'+esc(title)+'"><span class="surface">'+photo(images[0],title)+'</span><span class="cardname">'+title+'</span><span class="category">'+category+(images.length>1?' · '+images.length+' фото':'')+'</span></button>'+heart(id)+'</article>';
}
const feed=$('#feed');
function updateArrows(){
 const max=feed.scrollWidth-feed.clientWidth;
 $('[data-move="-1"]').disabled=feed.scrollLeft<3;
 $('[data-move="1"]').disabled=feed.scrollLeft>max-3;
}
function stars(){
 $$('.notify').forEach(n=>{n.hidden=!liked.size;n.textContent=liked.size});
 $$('[data-love]').forEach(el=>{
   const id=+el.dataset.love;el.setAttribute('aria-pressed',String(liked.has(id)));
   el.setAttribute('aria-label',(liked.has(id)?'Убрать из избранного':'В избранное')+' · '+posts[id][0]);
 });
}
function filterFeed(n){
 $$('#filters button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
 feed.innerHTML=posts.map((p,id)=>!n||p[1]===filters[n]?id:-1).filter(id=>id>=0).map(feedCard).join('');
 feed.scrollLeft=0;requestAnimationFrame(updateArrows);
}
$('#filters').innerHTML=filters.map((v,i)=>'<button class="chip" data-filter="'+i+'">'+v+'</button>').join('');
$$('[data-filter]').forEach((b,i)=>b.onclick=()=>filterFeed(i));
$$('[data-move]').forEach(b=>b.onclick=()=>feed.scrollBy({left:(feed.firstElementChild.offsetWidth+parseFloat(getComputedStyle(feed).columnGap))*Number(b.dataset.move)*Math.max(1,Math.floor(feed.clientWidth/feed.firstElementChild.offsetWidth)-1),behavior:reduce.matches?'instant':'smooth'}));
feed.addEventListener('scroll',updateArrows,{passive:true});addEventListener('resize',updateArrows);
filterFeed(0);stars();
const sheet=$('#sheet'),inside=$('#inside'),firstFocus=()=>$('#modaltitle')?.focus({preventScroll:true});
let path=[],shown='',slideImage=0,storyId=null,toastTimer;
function toast(text){
 const n=$('#toast');
 clearTimeout(toastTimer);n.textContent=text;n.hidden=false;
 toastTimer=setTimeout(()=>n.hidden=true,2300);
}
function render(title,html,cls=''){
 sheet.className=cls;
 inside.innerHTML='<div class="sheethead">'+(path.length?round('left','data-back','Назад'):'')+'<h2 id="modaltitle" tabindex="-1">'+title+'</h2>'+round('close','data-x','Закрыть','light x')+'</div>'+html;
 if(!sheet.open)sheet.showModal();sheet.scrollTop=0;firstFocus();
}
function release(){
 inside.querySelector('video')?.pause();
 if(sheet.open)sheet.close();
 inside.replaceChildren();path=[];shown='';storyId=null;topic='';draft='';
}
function back(){
 if(!path.length)return release();
 const prev=path.pop();openScreen(prev.id,true);sheet.scrollTop=prev.scroll;
}
sheet.addEventListener('cancel',e=>{e.preventDefault();back()});
sheet.addEventListener('click',e=>{if(e.target===sheet)release()});
function saved(){
 const count=liked.size;
 render('Избранное'+(count?' · '+count:''),'<div class="pad">'+(count?'<div class="favgrid">'+Array.from(liked).reverse().map(feedCard).join('')+'</div>':'<div class="nothing">'+icon('heart')+'<h3>Здесь будут ваши идеи</h3><p>Нажмите на сердце в ленте, чтобы вернуться к понравившемуся решению.</p>'+go('feed','К идеям','dark','ideas')+'</div>')+'</div>',count?'wider':'');
}
function picture(step=0){
 const [title,,images]=posts[storyId];
 slideImage=(slideImage+step+images.length)%images.length;
 const el=$('.storypic');
 el.innerHTML=photo(images[slideImage],title)+heart(storyId)+(images.length<2?'':'<div class="slidecircles">'+round('left','data-pic="-1"','Предыдущее фото','')+'<span aria-live="polite">'+(slideImage+1)+' / '+images.length+'</span>'+round('right','data-pic="1"','Следующее фото','')+'</div>');
}
function idea(n){
 storyId=n;slideImage=0;
 const [title,category,,desc,label,act]=posts[n];
 render('Идеи для дома','<article class="storyview"><div class="storypic"></div><div class="storytext"><div class="fade">'+category+' · Визуализация</div><h3>'+title+'</h3><p>'+desc+'</p>'+go(act,label,'dark',act.startsWith('layer')?'layers':act==='film'?'play':'')+'</div></article>','wider');
 picture();swipe($('.storypic'),picture);
}
sheet.addEventListener('keydown',e=>{
 if(!shown.startsWith('idea'))return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();picture(e.key==='ArrowLeft'?-1:1)}
});
// Four checks to take to the site. No customer data is collected.
const detail=[
 ['01-wagner.webp','Древесина','Wagner Meters Orion 950','Как проверить доску до сборки?','Сырая доска при высыхании может изменить форму. Тогда в плотно собранном узле появится щель. До раскроя я измеряю влажность в разных местах партии.','Попросить показать замеры влажности для нескольких досок из партии и сверить их с требованиями проекта.','Проверка досок','idea4'],
 ['09-simpson.webp','Крепёж','Simpson Strong-Tie · TOUA · SPARK','Как выбираем крепёж?','Похожие с виду гвозди и саморезы рассчитаны на разные нагрузки. Я сверяю крепёж с чертежом узла, пока все соединения видны.','Сравнить маркировку крепежа с проектом и сфотографировать соединения до обшивки.','Рассмотреть крепёж','idea7'],
 ['12-seal.webp','Пароизоляция','Tyvek AirGuard SD5 · Tectis Sitko Flex','Что останется за отделкой?','Через зазоры в стыках влажный воздух из комнаты может попасть в стену. До обшивки я проверяю швы, углы и места, где через плёнку проходят трубы.','Осмотреть стыки пароизоляции и проходы труб. Проверить, нет ли отставшей ленты и незакрытых участков.','Найти в стене','layer7'],
 ['11-rockwool.webp','Утепление','ROCKWOOL','Зачем второй слой утеплителя?','Дерево проводит тепло лучше каменной ваты. Поэтому со стороны комнаты я укладываю ещё один слой поперёк стоек. Он перекрывает участки, где тепло уходит быстрее.','Осмотреть, как утеплитель прилегает к стойкам и углам. До отделки сохранить фото поперечного слоя.','Найти в стене','layer8']
];
const checklist=new Set([].concat(load('checklist',[])).filter(i=>Number.isInteger(i)&&detail[i]));
const grid=$('.checks');
grid.innerHTML=detail.map(([img,name],i)=>'<button class="check-card" data-go="check'+i+'">'+photo(img,'')+'<span class="check-line">'+name+'<span class="more">'+icon('plus')+'</span></span></button>').join('');
const takeList=document.createElement('button');
takeList.className='pill soft take-list';
grid.after(takeList);
function listState(){
 takeList.hidden=!checklist.size;
 takeList.innerHTML=icon('save')+'Скачать список проверок ('+checklist.size+')';
 $$('.check-card').forEach((b,i)=>{
  b.classList.toggle('added',checklist.has(i));
  $('.more',b).innerHTML=icon(checklist.has(i)?'check':'plus');
  b.setAttribute('aria-label',detail[i][1]+(checklist.has(i)?' · В списке проверок':''));
 });
}
takeList.onclick=()=>{
 const body=['Новицкий. Интеллектуальная ручная работа.','Что проверить до отделки','',...detail.flatMap((d,i)=>checklist.has(i)?[d[1]+' · '+d[2],'[ ] '+d[5],'']:[]),'Список для разговора с мастером. Состав работ и материалов уточните по проекту.','Александр Новицкий · +7 926 942-50-44'];
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['\uFEFF',body.join('\r\n')],{type:'text/plain;charset=utf-8'}));a.download='Novitskiy-Checklist.txt';a.click();
 setTimeout(()=>URL.revokeObjectURL(a.href),2500);
};
listState();
function checkDetail(i){
 const [img,name,brand,title,why,question,action,key]=detail[i];
 render(name,'<article class="storyview detail"><div class="storypic">'+photo(img,brand+' · визуализация')+'</div><div class="storytext"><div class="fade">'+brand+'</div><h3>'+title+'</h3><p>'+why+'</p><div class="for-visit"><strong>Что проверить на стройке</strong><p>'+question+'</p></div><button class="pill dark" id="pick-check"></button><button class="follow" data-go="'+key+'">'+icon(key.startsWith('layer')?'layers':'camera')+action+'</button></div></article>','wider detail-view');
 const pick=$('#pick-check');
 const update=()=>{
  const added=checklist.has(i);
  pick.innerHTML=icon(added?'check':'plus')+(added?'В списке проверок':'В список проверок');
  pick.setAttribute('aria-pressed',String(added));
 };
 pick.onclick=()=>{
  if(checklist.has(i))checklist.delete(i);else checklist.add(i);
  store('checklist',[...checklist]);listState();update();
 };
 update();
}

function menu(){
 const links=sections.filter(([id])=>document.getElementById(id)).map(([id,label])=>'<a href="#'+id+'">'+label+'</a>');
 render('Меню','<div class="pad site-menu"><div class="menu-pair">'+go('house','Построить дом')+go('upgrade','Улучшить дом','soft')+'</div><nav>'+links.join('')+'</nav><div class="menu-pair">'+go('mine',current==='house'?'Мой расчёт':'Мой запрос','soft','calc')+go('saved','Избранное','soft','heart')+'</div>'+go('talk','Связаться с Александром','dark','message')+'</div>');
}
function improve(){
 const choices=jobs.slice(1).map(([name,hint],index)=>{
  const n=index+1;
  return '<button data-go="job'+n+'">'+mini(n)+'<span>'+name+'<small>'+hint+'</small></span></button>';
 });
 render('Улучшить дом','<div class="pad"><p class="lead">Что хотите добавить или обновить?</p><div class="joblist">'+choices.join('')+'</div><a href="#value" class="compare-link">'+icon('plan')+'Сравнить террасы 15 и 21 м²</a></div>');
}
const money=n=>n.toLocaleString('ru-RU')+' ₽';
const kits=[['Тёплый контур',47500,'Утеплённые стены и перекрытия, крыша, окна и фасад. Инженерные системы и отделку можно выполнить позже.'],['Под чистовую',64500,'Тёплый контур, черновая отделка, электрика, отопление и внутреннее водоснабжение.'],['Под ключ',94500,'Тёплый контур, инженерные системы, чистовая отделка, межкомнатные двери и сантехника.']];
const bases=[['Винтовые сваи',3000],['Мелкозаглублённая лента',8500],['Утеплённая плита',10500]];
const amount=(area,rate)=>Math.round(area*rate/1000)*1000;
const bounds={area:[30,300],terrace:[0,60]};
const house={area:90,terrace:0,kit:1,base:0};
const storedHouse=load('house',{});
for(const [key,[min,max]] of Object.entries({...bounds,kit:[0,kits.length-1],base:[0,bases.length-1]})){
 const value=storedHouse[key];
 if(Number.isInteger(value)&&value>=min&&value<=max)house[key]=value;
}
const chatLink=text=>'https://wa.me/79269425044?text='+encodeURIComponent(text);
const greet='Александр, здравствуйте!';
const houseRequest='Хочу обсудить расчёт дома.';
const quote=()=>{
 const lines=[[kits[house.kit][0]+' · '+house.area+' м²',amount(house.area,kits[house.kit][1])],[bases[house.base][0],amount(house.area,bases[house.base][1])]];
 if(house.terrace)lines.push(['Терраса · '+house.terrace+' м²',house.terrace*12000]);
 return {lines,total:lines.reduce((s,x)=>s+x[1],0)};
};
function row(k,label){
 const [min,max]=bounds[k],value=house[k];
 return '<div><div class="rowline"><label for="qty'+k+'">'+label+', м²</label><div class="stepper">'+round('minus','data-delta="-1" data-key="'+k+'"','Уменьшить · '+label,'')+'<input type="number" inputmode="numeric" min="'+min+'" max="'+max+'" id="qty'+k+'" data-num="'+k+'" value="'+value+'" required>'+round('plus','data-delta="1" data-key="'+k+'"','Увеличить · '+label,'')+'</div></div><input type="range" aria-label="'+label+', м²" data-range="'+k+'" min="'+min+'" max="'+max+'" value="'+value+'"><div class="little"><span>'+min+' м²</span><span>'+max+' м²</span></div></div>';
}
function recalc(){
 const invalid=$$('[data-num]').find(el=>!el.validity.valid);
 const send=$('#quickQuote');
 $('#kitInfo').textContent=kits[house.kit][2];
 $('#houseSubmit').disabled=!!invalid;
 send.hidden=!!invalid;
 $('#warn').hidden=!invalid;
 if(invalid){
  send.removeAttribute('href');
  $('#warn').textContent=(invalid.dataset.num==='area'?'Дом':'Терраса')+' · введите целое число от '+invalid.min+' до '+invalid.max+' м²';
  $('#price').textContent='—';$('#amounts').innerHTML='';return;
 }
 const {total,lines}=quote();
 const totalEl=$('#price'),value=money(total);
 if(!reduce.matches && totalEl.animate && totalEl.textContent && totalEl.textContent!==value){
   totalEl.getAnimations().forEach(a=>a.cancel());
   totalEl.animate([{transform:'translateY(2px)',color:'#1b7554'},{transform:'translateY(0)',color:'#1c211f'}],{duration:210});
 }
 totalEl.textContent=value;
 $('#amounts').innerHTML=lines.map(([label,n])=>'<div class="costline"><span>'+label+'</span><span>'+money(n)+'</span></div>').join('');
 send.href=chatLink([greet,houseRequest,houseSummary()].join('\n'));
 $$('[data-delta]').forEach(b=>{const k=b.dataset.key;b.disabled=house[k]===bounds[k][b.dataset.delta>0?1:0]});
 store('house',house);
}
function setQty(k,n){
 house[k]=Math.min(bounds[k][1],Math.max(bounds[k][0],n));
 $('#qty'+k).value=house[k];$('[data-range="'+k+'"]').value=house[k];recalc();
}
function showHouse(){
 render('Расчёт дома','<form id="houseForm"><div class="pad fields"><div class="fade">Сравните варианты одноэтажного дома. В WhatsApp откроется сообщение Александру с вашим расчётом.</div>'+row('area','Площадь дома')+row('terrace','Терраса')+
 '<fieldset><legend>Комплектация</legend>'+kits.map(([n,p],i)=>'<label class="kit"><input type="radio" name="kit" value="'+i+'" '+(i===house.kit?'checked':'')+'><span>'+n+'</span><span>'+money(p)+'/м²</span></label>').join('')+'<div class="hinttext" id="kitInfo"></div></fieldset>'+
 '<label>Основание для расчёта<select name="base">'+bases.map(([n,p],i)=>'<option value="'+i+'" '+(i===house.base?'selected':'')+'>'+n+' · '+money(p)+'/м²</option>').join('')+'</select></label><div class="breakdown" id="amounts"></div><p class="fade">Тип основания уточним по участку. Земля, наружные сети, доставка и проживание бригады в сумму не входят. Каждая позиция округляется до 1 000 ₽.</p>'+
 '<a class="pill soft full" href="tel:+79269425044">'+icon('phone')+' +7 926 942-50-44</a></div>'+
 '<div class="sum"><div class="rowline"><div class="fade">Ориентир</div><output aria-live="polite" id="price"></output></div>'+
 '<div id="warn" role="alert" class="hinttext" hidden></div><div class="pair">'+
 '<button id="houseSubmit" class="pill soft">Сроки и фото</button>'+
 '<a id="quickQuote" class="pill dark" target="_blank" rel="noopener noreferrer" aria-label="Написать Александру в WhatsApp с расчётом дома">'+icon('message')+'WhatsApp</a></div></div></form>');
 const form=$('#houseForm');
 form.onsubmit=e=>{e.preventDefault();openScreen('inquiry')};
 $$('[data-delta]').forEach(btn=>{btn.type='button';btn.onclick=()=>setQty(btn.dataset.key,house[btn.dataset.key]+Number(btn.dataset.delta))});
 $$('[data-range]').forEach(el=>el.oninput=()=>setQty(el.dataset.range,+el.value));
 $$('[data-num]').forEach(el=>{
   el.onfocus=()=>el.select();
   el.oninput=()=>{if(el.validity.valid)setQty(el.dataset.num,el.valueAsNumber);else recalc()};
   el.onkeydown=e=>{if(e.key==='Escape'&&!el.validity.valid){e.preventDefault();e.stopPropagation();setQty(el.dataset.num,house[el.dataset.num])}};
 });
 form.elements.kit.forEach(el=>el.onchange=()=>{house.kit=+el.value;recalc()});
 form.elements.base.onchange=e=>{house.base=+e.target.value;recalc()};
 recalc();
}
let current=load('active','house'),topic='',draft='',region=load('region',''),startMonth=load('month','');
if(!/^job[1-5]$/.test(current))current='house';
const details={},photos={},revisions={};
const savedWork=load('work',{});
jobs.forEach((_,i)=>{
 const name='job'+i,item=savedWork[name];
 if(i&&item&&typeof item==='object')details[name]={kind:item.kind,size:item.size};
});
function saveJobs(){
 const work={};
 for(const [k,val] of Object.entries(details)){
  if(k.startsWith('job'))work[k]={kind:val.kind,size:val.size};
 }
 store('work',work);
}
window.improveTerrace18=area=>{
 if(![15,21].includes(area))return;
 details.job1??={};details.job1.kind='Открытая площадка';
 details.job1.size='3 × '+(area/3)+' м ('+area+' м²)';
 saveJobs();
 openScreen('job1');
};
const messages={meet:'Хочу договориться о встрече на стройке.',talk:'Хочу обсудить свой проект.',wood:'Хочу обсудить выбор и проверку древесины.',nodes:'У меня вопрос о соединениях каркаса.',askwall:'У меня вопрос об устройстве стены.',plan:'Хочу обсудить планировку дома.'};
function purpose(name){
 topic=name;photos[name]??=[];details[name]??={};
}
function houseSummary(){
  const {lines,total}=quote();
  return 'Одноэтажный дом, '+house.area+' м². Ориентир '+money(total)+'.\n'+lines.map(([s,n])=>s+' — '+money(n)).join('\n')+'\nБез земли, внешних сетей, доставки и проживания бригады.';
}
function getSummary(){
 if(topic==='house')return houseSummary();
 if(topic.startsWith('job')){
  const s=details[topic];return ['Для существующего дома',jobs[+topic.slice(3)][2],s.kind==='Пока выбираю'?'':s.kind,s.size].filter(Boolean).join(' · ');
 }
 return messages[topic];
}
function attachments(){
 const list=photos[topic],out=$('#uploads');
 out.innerHTML=list.map((item,i)=>'<div class="snap"><img src="'+item.url+'" alt="Приложенное фото '+(i+1)+'">'+round('close','data-delete="'+i+'"','Убрать фото '+(i+1),'')+'</div>').join('');
 $$('[data-delete]').forEach(b=>{b.type='button';b.onclick=()=>{
  URL.revokeObjectURL(list[+b.dataset.delete].url);list.splice(+b.dataset.delete,1);attachments();$('#photoAlert').hidden=true;
 }});
}
function opts(items,value){return items.map(s=>'<option '+(s===value?'selected':'')+'>'+esc(s)+'</option>').join('')}
const months=['Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'].map(x=>x+' 2027');
function inquiry(){
 const id=topic,isJob=id.startsWith('job'),job=isJob?jobs[+id.slice(3)]:null;
 const data=details[id],list=photos[id];
 const intro=isJob?'<p class="lead">'+job[4]+'</p>':'<div class="draftNote">'+esc(getSummary()).replaceAll('\n','<br>')+'</div>';
 const options=isJob?'<label>Что планируете<select name="kind">'+opts(['Пока выбираю',...job[3].split('|')],data.kind)+'</select></label><label>Примерные размеры<input type="text" maxlength="80" placeholder="Например, 3 × 5 м" value="'+esc(data.size||'')+'" name="size"></label>':'';
 render(isJob?job[0]:id==='house'?'Обсудить расчёт':'Связаться с Александром',
 '<form id="eq" class="pad fields">'+intro+options+
 '<div class="twoFields"><label>Регион<select name="region"><option value="">Уточню позже</option>'+opts(['Ульяновск и область','Москва и Подмосковье','Другой регион'],region)+'</select></label><label>Начало работ<select name="month"><option value="">Срок гибкий</option>'+opts(months,startMonth)+'</select></label></div>'+
 '<label>Комментарий<textarea maxlength="700" name="note" rows="2" placeholder="Что важно учесть?">'+esc(data.note||'')+'</textarea></label>'+
 '<label class="upload">'+icon('camera')+'<span>Добавить фото или эскиз<small>До трёх фото JPG, PNG или WebP до 10 МБ каждое. В чате их нужно прикрепить вручную.</small></span><input class="offscreen" type="file" id="upload" multiple accept="image/jpeg,image/webp,image/png"></label><div class="photos" id="uploads"></div><p id="photoAlert" class="hinttext" role="alert" hidden></p>'+
 '<div class="fade">Подготовим сообщение для мастера. Сайт не отправляет данные автоматически. Дату начала Александр подтвердит лично.</div><button class="pill dark full">Подготовить сообщение'+'</button>'+
 '<a class="pill soft full" href="tel:+79269425044">'+icon('phone')+' Позвонить Александру</a></form>');
 const form=$('#eq');
 function collect(){
  if(isJob){data.kind=form.elements.kind.value;data.size=form.elements.size.value.trim();saveJobs()}
  data.note=form.elements.note.value;
  region=form.elements.region.value;startMonth=form.elements.month.value;
  store('region',region);store('month',startMonth);
 }
 form.oninput=collect;form.onchange=collect;
 attachments();
 $('#upload').onchange=e=>{
  const warnings=[];
  for(const file of e.target.files){
    if(list.length>=3){warnings.push('Можно добавить до трёх фото.');break}
    if(!['image/jpeg','image/webp','image/png'].includes(file.type)||file.size>10*1024*1024||!file.size){warnings.push('Проверьте формат и размер файла «'+file.name+'».');continue}
    list.push({file,url:URL.createObjectURL(file)});
  }
  e.target.value='';attachments();$('#photoAlert').hidden=!warnings.length;$('#photoAlert').textContent=warnings.join(' ');
 };
 form.onsubmit=e=>{
  e.preventDefault();collect();
  const generated=[greet,isJob?'Нужна предварительная оценка работ.':id==='house'?houseRequest:'',getSummary(),region&&'Регион — '+region+'.',startMonth&&'Желаемое начало — '+startMonth+'.',data.note.trim()].filter(Boolean).join('\n');
  // Keep manual edits when returning from the preview. Regenerate only when the request changes.
  if(revisions[id]?.source!==generated)revisions[id]={source:generated,text:generated};
  draft=revisions[id].text;
  openScreen('draft');
 };
}
function sendPreview(){
 const files=photos[topic].map(x=>x.file),shareable=!!navigator.share&&(!files.length||navigator.canShare?.({files}));
 render('Сообщение мастеру','<div class="pad fields"><p class="hinttext">Это черновик. Проверьте текст и выберите, как передать его Александру.</p>'+
 '<textarea id="draft" class="draft" aria-label="Текст обращения" rows="7" maxlength="2200">'+esc(draft)+'</textarea>'+
 (files.length?'<div class="photos">'+photos[topic].map(({url})=>'<div class="snap"><img src="'+url+'" alt="Фото к сообщению"></div>').join('')+'</div><p class="draftNote">'+(shareable?'«Поделиться» передаёт выбранные фото вместе с текстом в поддерживаемых приложениях. ':'')+'При переходе по ссылке в мессенджер добавьте фото вручную.</p>':'')+
 (shareable?'<button id="share16" class="pill dark full">Поделиться'+(files.length?' с фото':'')+'</button>':'')+
 '<div class="pair"><button id="copy16" class="pill '+(shareable?'soft':'dark')+'">'+icon('copy')+'Скопировать</button><button id="download16" class="pill soft">'+icon('save')+'Скачать TXT</button></div><div class="hinttext" role="status" id="ready" hidden></div><div class="actions">'+
 '<a href="https://t.me/+79269425044" target="_blank" rel="noopener">Написать в Telegram'+'</a><a id="msg16" target="_blank" rel="noopener">WhatsApp с текстом'+'</a><a href="tel:+79269425044">+7 926 942-50-44'+icon('phone')+'</a></div></div>');
 const box=$('#draft');
 function sync(){draft=box.value;revisions[topic].text=draft;$('#msg16').href=chatLink(draft)}
 box.oninput=sync;sync();
 const status=s=>{$('#ready').textContent=s;$('#ready').hidden=false};
 $('#copy16').onclick=async()=>{
   let done=false;
   try{await navigator.clipboard.writeText(box.value);done=true}catch{
     box.focus();box.select();try{done=document.execCommand('copy')}catch{}
   }
   status(done?'Текст скопирован. Вставьте его в чат с Александром.':'Текст выделен. Скопируйте его в чат с Александром.');
 };
 $('#download16').onclick=()=>{
   const link=document.createElement('a');
   link.href=URL.createObjectURL(new Blob(['\uFEFF',draft],{type:'text/plain;charset=utf-8'}));link.download='Novitskiy-request.txt';link.click();
   setTimeout(()=>URL.revokeObjectURL(link.href),5000);
 };
 if(shareable)$('#share16').onclick=async()=>{
   try{await navigator.share({text:box.value,...(files.length?{files}:{})})}catch(e){if(e.name!=='AbortError')status('Поделиться не удалось. Скопируйте сообщение и отправьте его вручную.')}
 };
}
function openScreen(id,returning=false){
 if(id==='mine')id=current;
 if(id==='job0')id='house';
 if(['feed','tech','wall'].includes(id)||id.startsWith('layer')){
  release();
  const targeted=id.startsWith('layer');
  const target=id==='feed'?'ideas':id==='tech'?'tech':'construction';
  if(targeted)$('#wall16').dispatchEvent(new CustomEvent('wall:show',{detail:Number(id.slice(5))}));
  const heading=$('#'+target+' h2');
  if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true})}
  $('#'+target).scrollIntoView({behavior:reduce.matches?'instant':'smooth'});
  return;
 }
 if(!returning&&sheet.open&&shown!==id)path.push({id:shown,scroll:sheet.scrollTop});
 shown=id;
 if(id==='saved')return saved();
 if(id==='menu')return menu();
 if(id==='talk'){
  render('Связаться с Александром','<div class="pad"><p class="lead">Строю в Ульяновске и Подмосковье. Беру заказы с марта 2027 года.</p><div class="actions">'+
   '<a href="tel:+79269425044">'+icon('phone')+'<span>+7 926 942-50-44<small>Позвонить Александру Новицкому</small></span></a>'+
   '<a href="https://t.me/+79269425044" rel="noopener" target="_blank">'+icon('message')+'Написать в Telegram</a>'+
   '<a href="'+chatLink(greet)+'" rel="noopener" target="_blank">'+icon('message')+'Написать в WhatsApp</a>'+
   '<a href="mailto:i@nowitsky.ru">'+icon('mail')+'i@nowitsky.ru</a></div><button class="pill dark full prepare" data-go="describe">Описать задачу и добавить фото</button></div>');
  return;
 }
 if(id.startsWith('check'))return checkDetail(Number(id.slice(5)));
 if(id==='upgrade')return improve();
 if(id==='film'){
   render('Как мы строим','<video preload="metadata" autoplay muted controls playsinline src="media/film.mp4" aria-label="Короткий фильм о работе с деревом"></video>','viewFilm');return;
 }
 if(id.startsWith('idea'))return idea(Number(id.slice(4)));
 if(id==='draft')return sendPreview();
 if(id==='house'||id.startsWith('job')){current=id;store('active',current);refreshTab()}
 if(id==='house')return showHouse();
 purpose(id==='inquiry'?'house':id==='describe'?'talk':id);return inquiry();
}
function refreshTab(){
 const label=current==='house'?'Мой расчёт':'Мой запрос';
 $$('.mine').forEach(btn=>{
  const span=$('span',btn);
  if(span)span.textContent=label;
  btn.setAttribute('aria-label',label);
 });
}
refreshTab();
document.addEventListener('click',e=>{
 const btn=e.target.closest('button,a');
 if(!btn||btn.disabled)return;
 if(btn.hasAttribute('data-x'))return release();
 if(btn.hasAttribute('data-back'))return back();
 if(btn.dataset.pic){const step=+btn.dataset.pic;picture(step);$('[data-pic="'+step+'"]').focus({preventScroll:true});return}
 if(btn.dataset.love){
  const id=Number(btn.dataset.love),added=!liked.has(id);
  if(added)liked.add(id);else liked.delete(id);
  const persisted=store('stars',Array.from(liked));stars();
  if(shown==='saved')saved();
  if(!sheet.open)toast(added?(persisted?'Сохранено в избранном':'Сохранено до закрытия страницы'):'Убрано из избранного');
  return;
 }
 if(btn.dataset.go)return openScreen(btn.dataset.go);
 if(btn.dataset.act==='build')return openScreen('house');
 if(btn.dataset.act==='improve')return openScreen('upgrade');
 if(btn.tagName==='A'&&btn.getAttribute('href')?.startsWith('#')){
   if(sheet.open){
     const destination=btn.hash;
     release();
     if(destination&&destination!=='#top'){
       e.preventDefault();
       const focusTarget=$(destination+' h2');if(focusTarget){focusTarget.tabIndex=-1;focusTarget.focus({preventScroll:true})}
       $(destination)?.scrollIntoView({behavior:reduce.matches?'instant':'smooth'});
       try{history.replaceState(null,'',destination)}catch{}
       return;
     }
   }
   if(btn.hash==='#top'){e.preventDefault();scrollTo({top:0,behavior:reduce.matches?'instant':'smooth'});if(location.hash)try{history.replaceState(null,'',location.href.split('#')[0])}catch{}}
 }
});
})();
