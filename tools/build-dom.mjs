// Rebuild the complete static article with Node 22.12+ using node tools/build-dom.mjs.
// Keep the question IDs stable for shared links and local bookmarks.
import fs from 'node:fs'
import {chapters,questions} from '../public/dom/story.js'
const target=new URL('../public/dom.html',import.meta.url)
const siteOrigin=new URL(process.env.NOWITSKY_SITE_URL || 'https://chat-gpt-bice-rho.vercel.app/').origin
const header=`<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Новицкий. Интеллектуальная ручная работа.</title>
<meta name="description" content="Александр Новицкий и его бригада строят индивидуальные каркасные дома. Посмотрите, что скрыто за отделкой, сравните две сметы и подготовьте вопросы к встрече.">
<meta name="theme-color" content="#faf9f6">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${siteOrigin}/">
<link rel="alternate" hreflang="ru" href="${siteOrigin}/">
<link rel="alternate" hreflang="en" href="${siteOrigin}/en/">
<link rel="alternate" hreflang="x-default" href="${siteOrigin}/">
<meta property="og:type" content="website">
<meta property="og:locale" content="ru_RU">
<meta property="og:site_name" content="Новицкий">
<meta property="og:url" content="${siteOrigin}/">
<meta property="og:title" content="Новицкий. Интеллектуальная ручная работа.">
<meta property="og:description" content="Как устроен каркасный дом, как сверить смету и на чём можно сэкономить. Разбираем узлы вместе с Александром Новицким.">
<meta property="og:image" content="${siteOrigin}/dom/art/master-workshop.webp">
<link rel="icon" href="./brand/logo.svg" type="image/svg+xml">
<link rel="preload" href="./dom/art/master-workshop.webp" as="image" fetchpriority="high">
<link rel="preload" href="./dom/art/Lora_400Regular.woff" type="font/woff" crossorigin as="font">
<link rel="stylesheet" href="./dom/style.css">
<link rel="stylesheet" href="./dom/contact.css">
<script type="application/ld+json">
{"@context":"https://schema.org","@type":"HomeAndConstructionBusiness","@id":"${siteOrigin}/#company","name":"Новицкий","alternateName":["Nowitsky"],"slogan":"Интеллектуальная ручная работа.","url":"${siteOrigin}/","logo":"${siteOrigin}/brand/novitskiy-logo-dark.svg","founder":{"@type":"Person","name":"Александр Новицкий"},"telephone":"+78422424537","email":"i@nowitsky.ru","areaServed":["Ульяновск","Ульяновская область","Москва","Московская область"],"description":"Строительство индивидуальных каркасных домов, террас и пристроек."}
</script>
</head>
<body>
<svg class="sprites" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>
<symbol id="i-open" viewBox="0 0 24 24"><path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/></symbol>
<symbol id="i-save" viewBox="0 0 24 24"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z"/></symbol>
<symbol id="i-close" viewBox="0 0 24 24"><path d="M5 5l14 14M5 19 19 5"/></symbol>
<symbol id="i-menu" viewBox="0 0 24 24"><path d="M2 8h20M2 16h17"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="m3 12 6 6L21 6"/></symbol>
<symbol id="i-plus" viewBox="0 0 24 24"><path d="M4 12h16m-8-8v16"/></symbol>
<symbol id="i-edit" viewBox="0 0 24 24"><path d="m4 16 13-13 4 4L8 20l-5 1zM14 6l4 4"/></symbol>
<symbol id="i-copy" viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V3H3v13h2"/></symbol>
<symbol id="i-down" viewBox="0 0 24 24"><path d="M12 3v17m-7-7 7 7 7-7"/></symbol>
<symbol id="i-link" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></symbol>
<symbol id="i-up" viewBox="0 0 24 24"><path d="M12 21V4m-7 7 7-7 7 7"/></symbol>
<symbol id="i-zoom" viewBox="0 0 24 24"><circle cx="10" cy="10" r="7.5"/><path d="m16 16 5 5M10 7v6m-3-3h6"/></symbol>
<symbol id="i-minus" viewBox="0 0 24 24"><path d="M4 12h16"/></symbol>
</defs></svg>`
const references={
 sp:['СП 31-105-2002, рис. 7-1, пп. 7.2.13–15','https://meganorm.ru/Data2/1/4294846/4294846938.htm'],
 air:['DuPont, СТО 13239004–001–2015, разд. 6.3','https://unikma.ru/upload/iblock/c47/cto_tyvek_20171.pdf#page=36'],
 vapour:['СП 31-105-2002, п. 9.3.1.2','https://meganorm.ru/Data2/1/4294846/4294846938.htm'],
 hanger:['Рабочий лист Simpson Strong-Tie SAE300','https://www.simpson.fr/sites/default/files/field_media_file_1/2025/09/10/060306/c-sae300-2d0-np-jtb-fn-fr.pdf'],
 sill:['ТИЗОЛ, разд. 6, лист 4, узел 6','https://tizol.com/storage/3592/albom-texresenii-po-stroitelnoi-izolyacii.pdf#page=169'],
 gost:['ГОСТ 30971-2012, рис. В.9','https://www.sazi-group.ru/pdf/gost_30971-12.pdf#page=33']
}
const sheets=[
 {file:'opening', title:'Каркас оконного проёма',subtitle:'Вид со стороны фасада',alt:'Над проёмом идёт перемычка. По краям она опирается на стойки, под окном видны короткие стойки.',labels:['Перемычка над окном','Стойки по краям проёма','Подоконная доска и короткие стойки','Жёсткая обшивка'],note:'L — ширина проёма между стойками. Сечение перемычки определяют расчётом.',refs:['sp'], heading:'Как сделать окно шире',text:'Представьте, что вместо двух узких окон вы хотите одно широкое. Между окнами больше нет стойки. На чертеже красным показана балка, которая теперь должна перекрыть весь проём.',ids:[2,1,3,4]},
 {file:'wall',title:'Наружная стена',subtitle:'Вертикальный и горизонтальный разрезы',alt:'Слои от отделки комнаты до фасада. Внутренняя пароизоляция за поперечным утеплением. Снаружи по стойкам ОСП, мембрана, обрешётка и облицовка.',labels:['Внутренняя отделка','Поперечное утепление','Tyvek AirGuard SD5','Стойки и вата ROCKWOOL','Плита ОСП по стойкам','Tyvek HouseWrap','Вентиляционный зазор','Обрешётка 90 × 20 мм','Вертикальная облицовка'],note:'Вариант нашей стены. Положение пароизоляции между слоями утепления проверяют расчётом для конкретного дома.',refs:['air','vapour'], heading:'Как стена сохраняет тепло',text:'Поперёк стоек изнутри укладываем ещё один слой каменной ваты. Через дерево тепло уходит быстрее, чем через вату. Второй слой закрывает стойки и уменьшает эти потери. В этой же зоне можно разместить проводку. Отдельного пустого зазора под неё в этой стене нет.',ids:[5,6,7,8,9,10,11]},
 {file:'hanger',title:'Опора балки перекрытия',subtitle:'Пример соединения двух балок',alt:'Торец балки перекрытия опирается на стальной башмак, прикреплённый к боковой грани несущей балки.',labels:['Несущая балка','Балка перекрытия','Стальная опора Simpson SAE300','Крепёж к несущей балке'],note:'Пример из каталога Simpson Strong-Tie. Вид опоры и крепёж подбирают по проекту.',refs:['hanger'],heading:'Что держит конец балки',text:'Посмотрите на стальную деталь под концом балки. Это опора, или «башмак». Её работа зависит от крепежа. По чертежу производителя я проверяю, какие гвозди нужны и где их ставить.',ids:[16,12,13,14,15,17,18,19]},
 {file:'sill',title:'Низ оконного блока',subtitle:'Разрез через раму и подоконник',alt:'Слева показан наружный отлив с уклоном от окна, посередине монтажный шов, справа внутренний подоконник.',labels:['Оконный блок','Наружный отлив','Защита шва снаружи','Монтажная пена','Пароизоляционная лента','Подоконник'],note:'Пример нижнего примыкания. Материалы для шва и способ крепления выбирают с учётом окна и конструкции стены.',refs:['sill','gost'],heading:'Что находится под рамой',text:'Слева на чертеже улица. Под окном виден наклонный отлив. По нему дождевая вода стекает от стены. Под рамой остаётся промежуток между окном и стеной. В этом примере его заполняют пеной и защищают с двух сторон. В смете стоит найти материалы и работу по всем трём слоям шва.',ids:[23,20,21,22,24,25]},
 {file:'plan',title:'Два размера террасы',subtitle:'План с расстановкой мебели',alt:'План террасы шириной пять метров. При глубине три метра остаются стол, четыре стула и проход. Ещё метр двадцать показаны пунктиром.',labels:['Стол и четыре стула','Проход от двери','Дополнительный настил, 6 м²'],note:'Эскиз для сравнения. Размеры в миллиметрах. Расположение опор и ступеней нужно проверить для участка.',refs:[],heading:'Терраса на четыре места',text:'При ширине 5 м и глубине 4,2 м получаем 21 м². Уменьшим глубину до 3 м. Стол и стулья помещаются, а настила нужно на 6 м² меньше. Экономию в рублях узнаем после пересчёта основания и ступеней.',ids:[29,26,27,28,30,31,32]}
]
const icon=id=>`<svg class="icon" aria-hidden="true"><use href="#i-${id}"/></svg>`
const two=n=>String(n).padStart(2,'0')
const logo=tone=>`<a class="brand" href="#nachalo" aria-label="Новицкий. В начало"><img src="./brand/novitskiy-logo-${tone}.svg" alt="Новицкий. Интеллектуальная ручная работа." width="412" height="104"></a>`
const call=(label='Обсудить дом')=>`<button type="button" class="button ink" data-dialog="contact">${label}${icon('link')}</button>`
const close=`<button type="button" class="round" data-close aria-label="Закрыть">${icon('close')}</button>`
const menus=chapters.map((c,i)=>`<a href="#${c.slug}"><span class="num">${two(i+1)}</span><span>${c.short}</span></a>`).join('')
function topic(n,open){
 const q=questions[n-1]
 return `<details id="detal-${n}" class="item" ${open?'open':''}>
  <summary>${q.title}${icon('plus')}</summary>
  <div class="answer"><p>${q.body}</p>
   <div class="ask"><p>${q.ask}</p>
    <button type="button" data-save="${n}" aria-pressed="false">${icon('save')}<span>Сохранить вопрос</span></button>
   </div>
  </div>
 </details>`
}
function sheet(k){
 const s=sheets[k]
 return `<article class="lesson" id="list-${k+1}" aria-labelledby="name-${k}">
  <figure class="sheet">
   <figcaption><div><span class="tag">${k===4?'План':'Узел'} ${two(k+1)}</span><h4>${s.title}</h4></div>
    <button type="button" class="round" data-zoom aria-label="Увеличить чертёж «${s.title}»">${icon('zoom')}</button>
   </figcaption>
   <button type="button" class="plate" data-zoom aria-label="Открыть чертёж «${s.title}» на весь экран"><img src="./dom/art/${s.file}.svg" width="800" height="560" loading="lazy" alt="${s.alt}"></button>
   <ol class="legend">${s.labels.map((txt,i)=>`<li><span>${i+1}</span>${txt}</li>`).join('')}</ol>
   <div class="meta"><p>${s.note}</p>${s.refs.map(ref=>`<a target="_blank" rel="noopener noreferrer" href="${references[ref][1]}">${references[ref][0]} ${icon('link')}</a>`).join('')}</div>
  </figure>
  <div class="lessonText"><h3 id="name-${k}">${s.heading}</h3><p class="summary">${s.text}</p>
   <div class="faq"><div class="row"><span>Вопросы по теме</span><button type="button" data-openall>Раскрыть все</button></div>
   ${s.ids.map((n,i)=>topic(n,i===0)).join('')}</div>
  </div>
 </article>`
}
const calc=`<aside id="okna" class="calc">
 <div><span class="tag">Пример сравнения</span><h3>Какое окно дешевле?</h3><p>У первого подрядчика ниже начальная цена. Второй сразу включил доставку и откосы. Отметьте обе работы, чтобы сравнить одинаковый результат.</p><small>Суммы условные. Это пример расчёта.</small></div>
 <div class="offers">
  <div class="pair"><b>Смета А</b><span>240 000 ₽</span></div>
  <label class="pair"><input type="checkbox" data-extra="10000"><span>Доставка</span><span>+ 10 000 ₽</span></label>
  <label class="pair"><input type="checkbox" data-extra="20000"><span>Отделка откосов</span><span>+ 20 000 ₽</span></label>
  <div class="pair total"><b>Итого по А</b><output id="amount">240 000 ₽</output></div>
  <div class="pair"><b>Смета Б со всеми работами</b><span>265 000 ₽</span></div>
  <p role="status" id="result">Разница 25 000 ₽. В смете А пока нет двух работ.</p>
 </div>
</aside>`
function chapter(c,i){
 const body=[sheet(0)+sheet(1),sheet(2),sheet(3)+calc,sheet(4),''][i]
 return `<section class="chapter" id="${c.slug}">
  <header class="chapterHead">
   <img src="./dom/art/${c.img}.webp" width="1672" height="941" alt="${c.alt}" loading="lazy">
   <div class="wrap coverTitle">
    <span class="tag line">Глава ${two(i+1)} / 05</span>
    <h2>${c.title}</h2>
   </div>
  </header>
  <div class="wrap">
   <div class="chapterIntro"><p>${c.lead}</p>
    ${i===4?`<div class="actions">${call('Написать Александру')}<button type="button" class="link" data-dialog="questions">Список вопросов ${icon('save')}</button></div>`:''}
   </div>
   ${body}
  </div>
 </section>`
}
const ids=sheets.flatMap(s=>s.ids)
if(ids.length!==questions.length || questions.some(q=>!ids.includes(q.id)))throw Error('Check topic coverage')
const html=header+`
<a class="skip" href="#content">К содержанию</a>
<header class="mast"><div class="wrap top">
 ${logo('dark')}
 <nav aria-label="Навигация по странице">
 <button type="button" data-dialog="contents" aria-label="Оглавление">${icon('menu')}<span>Главы</span></button>
 <button type="button" data-dialog="questions" aria-label="Мои вопросы">${icon('save')}<span>Мои вопросы</span><b id="count" hidden>0</b></button>
 ${call()}</nav>
 </div><div id="readbar"></div>
</header>
<main id="nachalo">
 <div id="chertezh">
  <header class="chapterHead">
   <img src="./dom/art/master-workshop.webp" alt="Деревянная фигурка Александра за чертежом дома в мастерской" width="1672" height="941" fetchpriority="high">
   <div class="wrap coverTitle">
    <span class="tag line">Каркасные дома</span>
    <h1>Дом для жизни.<br>С расчётом на&nbsp;годы.</h1>
   </div>
  </header>
  <div class="wrap chapterIntro">
   <p id="alexander">Я Александр Новицкий. Вместе со своей бригадой строю индивидуальные каркасные дома. Покажу, во что стоит вложиться сразу и что можно оставить на потом.</p>
   <div class="actions"><a class="button rust" href="#ustroystvo">Как устроен дом ${icon('down')}</a><a class="link" href="#smeta">Разобрать смету ${icon('link')}</a></div>
  </div>
 </div>
 <nav id="content" class="wrap chapterList" aria-label="Пять глав">${menus}</nav>
 ${chapters.map(chapter).join('')}
</main>
<footer><div class="wrap base">
 ${logo('light')}<div class="places">Ульяновск и область<br>Москва и Подмосковье</div>
 <div class="hotline"><a href="tel:+78422424537">+7 8422 42-45-37</a><a href="mailto:i@nowitsky.ru">i@nowitsky.ru</a></div>
 <a class="round" href="#nachalo" aria-label="Вернуться наверх">${icon('up')}</a>
</div></footer>
<dialog class="drawer" id="contents" aria-labelledby="indexTitle">
 <div class="inner"><div class="dialogTop"><h2 id="indexTitle">Главы</h2>${close}</div>
 <a class="homeGo" href="#nachalo">К началу ${icon('up')}</a>
 ${chapters.map((c,i)=>`<a href="#${c.slug}" class="entry"><img alt="" src="./dom/art/${c.img}.webp" width="86" height="66" loading="lazy"><div><small>Глава ${two(i+1)}</small>${c.title}</div>${icon('down')}</a>`).join('')}
 <button class="link" data-dialog="questions">${icon('save')} Мои вопросы</button>
 </div></dialog>
<dialog class="drawer" id="questions" aria-labelledby="questionsTitle"><div class="inner"><div class="dialogTop"><h2 id="questionsTitle">Мои вопросы</h2>${close}</div><div id="savedList"></div><div class="actions">${call()}<button class="link" id="copyList">${icon('copy')} Скопировать</button></div><p id="copyState" role="status"></p></div></dialog>
<dialog class="drawer" id="contact" aria-label="Обсудить дом с Александром"></dialog>
<dialog id="viewer" aria-labelledby="viewTitle">
 <div class="tools"><h2 id="viewTitle"></h2><button type="button" data-scale="-1" aria-label="Уменьшить">${icon('minus')}</button><button id="actual" aria-label="Показать чертёж целиком">100%</button><button type="button" data-scale="1" aria-label="Увеличить">${icon('plus')}</button>${close}</div>
 <div class="view"><div class="viewStage" tabindex="0" aria-label="Масштабируемый чертёж"><img alt=""></div><div class="info"></div></div>
</dialog>
<div role="status" class="sr" id="announce"></div>
<script type="module" src="./dom/main.js"></script>
</body></html>`
fs.writeFileSync(target,html)
