(()=>{
'use strict';
const H=window.KBHome,C=window.LadnyCalc, el=id=>document.getElementById(id), root=el('my-home');
if(!H||!C||!root)return;
const en=document.documentElement.lang==='en',lang=en?'en':'ru',t=(a,b)=>en?b:a,m2=t(' м²',' m²'),m=t(' м',' m');
const price=d=>C.calculate(d,lang),money=H.money, label=v=>C.label(v,lang);
const local=t('Только в этом браузере','Only in this browser'),now=t('Сейчас','Now');
const routes=['#brief','terrasy.html','krylco.html','avtonaves.html','fasad.html','pristroyka.html'];
const deckName=n=>n?n+m2:t('Без террасы','No terrace');
const links=t(['Строю дом','Терраса','Крыльцо','Навес','Фасад','Тёплая пристройка'],['New home','Deck','Porch','Carport','Cladding','Extra room']);
const kitOptions=Object.entries(C.RATES.kit).map(([k,v])=>`<option value="${k}">${label(v)}</option>`).join('');
root.innerHTML=`
 <div class="b6site" id="bService" hidden></div>
 <div class="b6head">
  <div><h2>${t('Мой дом','My home')}</h2><p><span id="bWishes"></span> <a href="#brief" class="u6">${t('Пожелания','My preferences')} ↗</a></p></div>
  <div class="b6tools"><button id="bCompare">${t('Мои варианты','My versions')} <span id="bCount"></span></button><a href="projects.html#favorites" id="bLiked"></a><a href="#ownership">${t('Стоимость владения','Ownership costs')}</a><a href="passport.html">${t('История дома','Home history')} ↗</a></div>
 </div>
 <div class="b6work">
  <div class="b6view">
   <div class="b6cap"><div class="kicker">${t('Терраса','Terrace')}</div><span id="bArea"></span></div>
   <div id="bSketch"></div>
   <div class="b6intro"><h3 id="bUse"></h3><p id="bReason"></p>
    <a class="btn white" href="game.html"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="5"/><path d="M5 12h6M8 9v6m7-1h1m1-4h1"/></svg>${t('Расставить мебель','Arrange furniture')} ↗</a>
   </div>
  </div>
  <div class="b6panel">
   <div class="b6fields">
    <label>${t('Дом, м²','House, m²')}<input type="number" inputmode="numeric" min="30" max="300" id="bSize"></label>
    <label>${t('Бюджет, ₽','Budget, ₽')}<input type="text" inputmode="numeric" maxlength="13" id="bLimit"></label>
    <label>${t('Комплектация','Build package')}<select id="bKit">${kitOptions}</select></label>
   </div>
   <div class="b6price"><div>${t('Дом с фундаментом','House with foundation')} · ${t('ориентир','estimate')}</div><strong id="bTotal"></strong><span id="bDelta" aria-live="polite"></span></div>
   <p class="note9" id="bCostNote" hidden></p>
   <div class="b6legend"><b>${t('Терраса','Terrace')}</b><span>${t('Стоимость дома','House total')}</span></div>
   <div id="bChoices"></div>
   <a class="p7shortcut" href="#principles">${t('На чём можно сэкономить?','Where could I save?')}</a><details id="bInfo"><summary>${t('Что входит в сумму','Included costs')}</summary><div id="bLines"></div>
   <p>${t('Цены на декабрь 2026 года. Участок, мебель и будущие пристройки в расчёт не входят. Пожелания к планировке проверим при проектировании.','December 2026 prices. Land, furniture and future extensions are excluded. We’ll check your layout ideas during design.')}</p></details>
   <div class="b6buttons"><button class="btn black" id="bSave">${t('Сохранить вариант','Save version')}</button><a class="u6" href="ceny.html#sborka">${t('Изменить смету','Edit estimate')} ↗</a></div>
   <p class="b6small" id="bState" role="status"></p>
   <a class="id8open" href="account.html"><strong>KARBON ID</strong><span>${t('Открыть личный кабинет','Open my account')}</span></a>
  </div>
 </div>
 <details id="growth11" class="b6time"><summary>${t('План развития дома','Plan future additions')}<span id="bWhen"></span></summary><div>
 <div><span>${now}</span><b id="bBase"></b></div>
 <label>${t('Через год','In a year')}<select id="bLater"></select></label>
 <label>${t('Через пять лет','In five years')}<select id="bFuture"></select></label>
 <p>${t('Отметьте, что хотите достроить. Это поможет заранее обсудить расположение дома и выходов. Стоимость будущих работ в итог не входит.','Note future additions so we can discuss the position of the house and doors. These works are excluded from the total.')}</p></div></details>
 <div class="b6foot"><button class="btn black" id="kbMaster6" data-open-lead>${t('Обсудить с Александром','Ask Alexander')}</button>
 <button class="btn b6outline" id="bFamily">${t('Показать семье','Share with family')}</button>
 <a href="#season" class="u6" id="bMonth"></a><button class="u6" id="bClear">${t('Начать заново','Start over')}</button></div>`;
const popup=document.createElement('dialog');
popup.id='bDialog';popup.setAttribute('aria-labelledby','bHeading');
popup.innerHTML=`<div class="b6top"><h3 id="bHeading"></h3><button aria-label="${t('Закрыть','Close')}" type="button">×</button></div><div id="bBody"></div><p id="bAlert" role="status"></p>`;
document.body.append(popup);
popup.querySelector('button').onclick=()=>popup.close();
popup.addEventListener('click',e=>{if(e.target===popup&&e.clientX&&(e.clientX<popup.getBoundingClientRect().left||e.clientX>popup.getBoundingClientRect().right||e.clientY<popup.getBoundingClientRect().top||e.clientY>popup.getBoundingClientRect().bottom))popup.close()});
function show(title,html){
 el('bHeading').textContent=title;el('bBody').innerHTML=html;el('bAlert').textContent='';
 if(!popup.open)popup.showModal();
}
function sketch(n){
 const off=!n,w=n===15?320:448;
 const table=`<g fill="#edd6ae" stroke="#553925" stroke-width="1.6">
 <rect x="147" y="133" width="131" height="64" rx="8" fill="#c3925f"/>
 ${[107,201].map(y=>[152,196,240].map(x=>`<rect x="${x}" y="${y}" rx="6" width="32" height="27"/><path d="M${x+4} ${y===107?113:222}h24"/>`).join('')).join('')}
 ${[168,212,256].map(x=>`<circle cx="${x}" cy="148" r="10" fill="#fff8e6"/><circle cx="${x}" cy="182" r="10" fill="#fff8e6"/>`).join('')}
 <circle cx="212" cy="165" r="6" fill="#657756"/></g>`;
 const chairs=[106,188].map((y,i)=>`<g transform="translate(445 ${y}) rotate(${i?16:-16} 30 30)"><rect width="60" height="55" rx="8" fill="#674c33"/><rect x="3" y="3" width="54" height="49" rx="8" fill="#e6ceaf"/><path d="M9 8H45V47H9" stroke="#a48260" fill="none" stroke-width="2"/></g>`).join('');
 const plant=(x,y)=>`<g transform="translate(${x} ${y})"><circle r="14" fill="#8d5c3b"/>${Array.from({length:10},(_,i)=>`<ellipse rx="5" ry="12" cy="-9" fill="${['#405444','#87996b','#597254'][i%3]}" transform="rotate(${i*36})"/>`).join('')}</g>`;
 return `<svg viewBox="15 0 590 318" role="img" aria-label="${t('Условная схема, вид сверху','Illustration, plan view')}">
 <defs><pattern id="bOak" width="13.3" height="192" patternUnits="userSpaceOnUse"><rect width="12.6" height="192" rx="1" fill="#c6996a"/><path d="M2 8v90m8 21v65" stroke="#f9ddb7" stroke-width=".55" opacity=".6"/></pattern></defs>
 <g fill="#ecece6" font-family="Onest,Arial" font-size="17" text-anchor="middle"><text x="341" y="27">${t('Выход из кухни','Kitchen door')}</text>
 <path d="M65 43h227m98 0h179" stroke-width="4" stroke="#f1eee7"/><rect x="91" y="70" width="448" height="192" fill="none" stroke="#bac0b7" stroke-dasharray="5 6"/>
 <g opacity="${off?'.16':'1'}"><rect x="91" y="70" width="${w}" height="192" fill="url(#bOak)"/>
 <g style="filter:drop-shadow(4px 5px 3px #4c31165e)">${table+plant(119,98)+plant(119,234)+(n===15?'':chairs+plant(433,161))}</g></g>
 <path d="M341 44v222" stroke="white" stroke-width="2" stroke-dasharray="5 6"/><path d="M333 257l8 9 8-9" stroke="white" stroke-width="2" fill="none"/>
 <path d="M91 274v12m0-6h${w}m0-6v12M70 70h12m-6 0v192m6 0H70" fill="none" stroke="#ded5c7"/><text x="46" y="170">3${m}</text><text x="${91+w/2}" y="307">${w/64}${m}</text>
 ${n===15?'<text x="475" y="171">−6'+m2+'</text>':''}</g></svg>`;
}
function scene(d){
 const n=d.terrace,tag=n+'-'+d.layout+'-'+d.game;
 if(el('bSketch').dataset.tag===tag)return;
 const real=window.kbDeckView?.(d.layout,n,en)||'',custom=![0,15,21].includes(n);
 const pic=real||(custom?'<img loading="lazy" src="/media/forest6.webp" alt="">':sketch(n));
 el('bSketch').innerHTML=pic;el('bSketch').dataset.tag=tag;
 el('bUse').textContent=real?(d.game||t('Ваша расстановка','Your layout')):custom?t('Ваша площадь','Your size'):n===21?t('Ужин и место для отдыха','Dinner and a lounge'):n?t('Стол на шестерых','A table for six'):t('Терраса подождёт','Leave room for later');
 el('bArea').textContent=n?deckName(n):t('В перспективе','For later');
 el('bReason').textContent=real?t('Ваша расстановка из игры. Мебель в смету не входит.','Your winning layout. Furniture is not included.'):custom?t('Пример для вдохновения. В игре можно проверить 15 или 21 м².','For inspiration. Test 15 or 21 m² in the game.'):!n?t('На схеме показано, где можно оставить место для будущей террасы.','The sketch shows where a terrace could be added.'):n===15?t('На схеме остался проход в сад. По сравнению с 21 м² вы экономите ','A clear path to the garden. Compared to 21 m² you save ')+money(6*C.RATES.terracePerM2)+'.':t('Пример для 7 × 3 м. Попробуйте разместить стол и кресла на меньшей площади.','Example for 7 × 3 m. Try fitting the table and seating on a smaller deck.');
}
function reflect(){
 const d=H.get(),calc=price(d),n=d.terrace,diff=d.limit-calc.total;
 document.body.classList.toggle('is-service9',!!d.scope);
 const note=H.deliveryNote(d);
 el('bCostNote').textContent=note;el('bCostNote').hidden=!note;
 const state=el('bService');state.hidden=!d.scope;
 state.innerHTML=d.scope?`<b>${links[d.scope]}</b><a href="${routes[d.scope]}#request-photo">${t('Оценка по фото','Photo estimate')}</a><a href="#season">${t('Выбрать месяц','Pick a month')}</a><a href="account.html">${t('В кабинет','My account')}</a><button id="bNew">${t('Перейти к расчёту дома','Estimate a new home')}</button>`:'';
 if(d.scope)el('bNew').onclick=()=>H.update({scope:0});
 el('bWishes').textContent=H.traits(d)||t('Начните с примера или укажите свои размеры.','Start with this example or enter your own dimensions.');
 el('bState').textContent=H.exists()?(H.stored()?t('Черновик сохранён на этом устройстве','Draft saved on this device'):t('Хранилище недоступно. Скопируйте расчёт перед выходом.','Storage unavailable. Copy your estimate before leaving.')):t('Черновик сохранится в этом браузере.','This browser will save your draft.');
 el('bCount').textContent=H.saves().length;
 let likes=[];try{likes=JSON.parse(localStorage.getItem('kb6likes'))}catch{}
 el('bLiked').textContent=t('Избранное','Favourites')+' '+(Array.isArray(likes)?likes.length:0);
 if(document.activeElement!==el('bSize'))el('bSize').value=d.area;
 if(document.activeElement!==el('bLimit'))el('bLimit').value=d.limit?d.limit.toLocaleString(en?'en-US':'ru-RU'):'';
 el('bKit').value=d.kit;
 el('bTotal').textContent=money(calc.total);
 el('bDelta').textContent=!d.limit?t('Без ограничения бюджета','No budget limit'):diff===0?t('Точно в бюджете','On budget'):diff>0?t('Остаётся ','Remaining ')+money(diff):t('Сверх бюджета ','Over budget ')+money(-diff);
 el('bDelta').classList.toggle('over',!!d.limit&&diff<0);
 const values=[21,15,0];if(!values.includes(n))values.unshift(n);
 const focus=document.activeElement?.dataset?.deck;
 el('bChoices').innerHTML=values.map(v=>`<button aria-pressed="${v===n}" data-deck="${v}"><i></i><b>${deckName(v)}</b><span>${money(price({...d,terrace:v}).total)}</span></button>`).join('');
 if(focus)root.querySelector('[data-deck="'+focus+'"]')?.focus({preventScroll:true});
 el('bLines').innerHTML=calc.lines.map(l=>`<div><span>${l.label}</span><b>${money(l.sum)}</b></div>`).join('');
 const options=(a,b)=>'<option value="">'+t('Пока не знаю','Undecided')+'</option>'+Object.entries(H.names.additions).filter(([k])=>k!==b&&!(k==='deck'&&n)).map(([k,v])=>`<option value="${k}" ${k===a?'selected':''}>${v}</option>`).join('');
 el('bLater').innerHTML=options(d.later,d.future);el('bFuture').innerHTML=options(d.future,d.later);
 el('bWhen').textContent=[H.names.additions[d.later],H.names.additions[d.future]].filter(Boolean).join(' → ')||t('Через год и через пять','In one and five years');
 el('bBase').textContent=d.area+m2+' · '+deckName(n);
 el('bMonth').textContent=(d.month?new Date(d.month+'-01T12:00Z').toLocaleDateString(en?'en-US':'ru-RU',{year:'numeric',month:'long',timeZone:'UTC'}):t('Выбрать месяц','Choose month'))+' ↗';
 scene(d);
}
function smallEdit(k,v){H.update({[k]:v,scope:0})}
el('bChoices').onclick=e=>{const btn=e.target.closest('[data-deck]');if(btn)smallEdit('terrace',+btn.dataset.deck)};
el('bLater').onchange=e=>smallEdit('later',e.target.value);
el('bFuture').onchange=e=>smallEdit('future',e.target.value);
el('bKit').onchange=e=>smallEdit('kit',e.target.value);
const size=el('bSize'),limit=el('bLimit');
size.oninput=()=>{if(size.value&&size.validity.valid)smallEdit('area',+size.value)};
size.onblur=()=>{if(size.value)smallEdit('area',+size.value);size.value=H.get().area};
limit.onfocus=()=>{limit.value=String(H.get().limit||'');limit.select()};
limit.oninput=()=>{limit.value=limit.value.replace(/\D/g,'').slice(0,9);smallEdit('limit',+limit.value)};
limit.placeholder=t('Без лимита','No limit');limit.onblur=()=>{limit.value=H.get().limit?H.get().limit.toLocaleString(en?'en-US':'ru-RU'):''};
for(const e of [limit,size])e.onkeydown=ev=>{if(ev.key==='Enter')e.blur()};
el('bSave').onclick=()=>{
 const state=H.save();reflect();
 el('bState').textContent=state==='full'?t('Уже есть четыре варианта. Удалите один в «Моих вариантах».','Four versions saved. Remove one from My versions.'):state==='saved'?t('Вариант сохранён. Сравните его в «Моих вариантах».','Saved. Compare it in My versions.'):t('Сохранено до закрытия страницы.','Saved until you leave this page.');
};
function compare(){
 const versions=H.saves(),total=price(H.get()).total;
 show(t('Мои варианты','My versions'),`<p>${local} · ${t('до четырёх','up to four')}</p><p>${now} · <b>${money(total)}</b></p><div id="bSaves"></div>`);
 if(!versions.length)el('bSaves').textContent=t('Сохраните вариант, измените дом и сравните суммы здесь.','Save a version and change the house to compare totals here.');
 versions.forEach((d,i)=>{
  const a=document.createElement('div'),p=price(d).total,delta=p-total;
  a.innerHTML=`<strong>${money(p)}</strong> <small>${delta?(delta<0?'−':'+')+money(Math.abs(delta)):t('Та же сумма','Same price')}</small><p></p><div><button class="u6">${t('Применить','Apply')}</button> <button class="u6">${t('Удалить','Delete')}</button></div>`;
  a.querySelector('p').textContent=H.summary(d).split('\n').filter(line=>!line.includes('≈')).join('\n');
  a.querySelector('button').onclick=()=>{H.restore(d);popup.close()};
  a.querySelectorAll('button')[1].onclick=()=>{H.remove(i);reflect();compare()};
  el('bSaves').append(a);
 });
}
el('bCompare').onclick=compare;
el('bClear').onclick=()=>{
 show(t('Начать заново?','Start over?'),`<p>${t('Сбросить текущий расчёт и пожелания? Сохранённые варианты, избранное и история дома останутся.','Reset this estimate and preferences? Saved versions, favourites and the log will stay.')}</p><button id="bReset" class="btn black">${t('Сбросить черновик','Reset draft')}</button>`);
 el('bReset').onclick=()=>{H.reset();popup.close()};
};
el('bFamily').onclick=()=>{
 const d=H.get(),text=H.summary(d,false),url=H.share(d);
 show(t('Показать семье','Share with family'),`<p>${t('Сумма расчёта видна. Лимит бюджета, фотографии, контакты и дата остаются у вас. Ссылка откроется у тех, кому доступен сайт.','The estimate is visible. Your budget limit, pictures, contacts and date stay private. The recipient needs access to the site.')}</p><pre></pre><div class="b6buttons"><button id="bTxt" class="btn black">${t('Скопировать текст','Copy text')}</button><button id="bUrl" class="u6">${t('Копировать ссылку','Copy link')}</button><a id="bCheck" class="u6">${t('Посмотреть по ссылке','Preview shared link')} ↗</a></div><textarea readonly hidden aria-label="${t('Скопируйте вручную','Copy manually')}"></textarea>`);
 el('bBody').querySelector('pre').textContent=text;
 const area=popup.querySelector('textarea');
 const copy=async val=>{
  try{await navigator.clipboard.writeText(val);el('bAlert').textContent=t('Скопировано','Copied');area.hidden=true}
  catch{area.hidden=false;area.value=val;area.focus();area.select();el('bAlert').textContent=t('Скопируйте выделенный текст.','Copy the selected text.')}
 };
 el('bCheck').href=url;
 el('bCheck').onclick=()=>popup.close();
 el('bTxt').onclick=()=>copy(text);el('bUrl').onclick=()=>copy(url);
};
function incoming(){
 const d=H.shared();
 if(!d){if(popup.open&&el('bAccept'))popup.close();return}
 popup.onclose=()=>{popup.onclose=null;if(H.shared()){history.replaceState(null,'','#my-home');dispatchEvent(new Event('hashchange'))}};
 show(t('С вами поделились домом','A home shared with you'),`<pre></pre><div id="bSent"></div><p>${t('Заменить текущий черновик? Ваш лимит бюджета и месяц сохранятся.','Replace your draft? Your budget limit and month will stay.')}</p><div class="b6buttons"><button class="btn black" id="bAccept">${t('Применить','Apply')}</button><button id="bKeep" class="u6">${t('Оставить свой','Keep mine')}</button></div>`);
 el('bBody').querySelector('pre').textContent=H.summary(d,false);
 el('bSent').innerHTML=window.kbDeckView?.(d.layout,d.terrace,en)||'';
 const finish=()=>{popup.close();history.replaceState(null,'','#my-home');root.scrollIntoView();dispatchEvent(new Event('hashchange'))};
 el('bAccept').onclick=()=>{H.restore(d);finish()};el('bKeep').onclick=finish;
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[data-service6]');if(a)H.update({scope:+a.dataset.service6});
 if(e.target.closest('#kbMaster6,#lifeHome,#bMonth'))H.update({scope:0});
},true);
addEventListener('kb:change',reflect);addEventListener('pageshow',reflect);addEventListener('hashchange',incoming);
const visual=document.createElement('a');
visual.href='game.html';visual.className='b6play';visual.setAttribute('aria-label',t('Сыграть в «Место для всех»','Play Room for Everyone'));
visual.innerHTML=window.kbDeckView?.('K1l900010a40600',21,en)||'';
el('game6call').append(visual);
reflect();incoming();
})();
