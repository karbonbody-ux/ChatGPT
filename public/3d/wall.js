/* Новицкий • Разрез стены. All offsets are from the original orthographic Blender camera. */
(() => {
  'use strict';
  const root = document.getElementById('wall16');
  if (!root || root.querySelector('.x16-scene')) return;
  // [title, description, label position in %, displacement at rest in %, ground shadow in %, transparent render, shadow, material, close-up].
  const layers = [
    ['Фасадная обшивка', 'Вертикальные доски формируют рисунок фасада. За ними остаётся пространство, через которое уходит влага.', 12.44, 65.66, 36.117929, -15.569842, -3.81818, 72.35714, 'wall/1.webp', 'wall/contact1.webp'],
    ['Горизонтальная обрешётка', 'Поверх вертикальных брусков крепим доски 90 × 20 мм. На них держится вертикальная обшивка фасада.', 25.97, 69.36, 26.963538, -11.623532, 5.54545, 68.35714, 'wall/2.webp', 'wall/contact2.webp', '90 × 20 мм'],
    ['Вертикальные бруски', 'Бруски создают вентиляционный зазор. Воздух проходит вдоль стены и помогает просушивать пространство за обшивкой.', 35.43, 60.79, 17.861843, -7.699943, 14.95455, 64.28571, 'wall/3.webp', 'wall/contact3.webp'],
    ['Ветровлагозащита', 'С уличной стороны закрываем ОСБ мембраной Tyvek HouseWrap. Она защищает стену от ветра и капель воды, пропуская водяной пар наружу.', 45.01, 56.89, 8.683497, -3.743309, 24.31818, 60.21429, 'wall/4.webp', 'wall/contact4.webp', 'Tyvek HouseWrap', 'wall/housewrap.webp'],
    ['Плита ОСБ', 'Плиту крепим прямо к стойкам снаружи. До укладки мембраны можно проверить стыки листов и расположение крепежа.', 54.57, 52.98, -0.628981, 0.271142, 33.72727, 56.21429, 'wall/5.webp', 'wall/contact5.webp'],
    ['Каркас и утеплитель', 'Деревянные стойки образуют основу стены. Пространство между ними заполняем каменной ватой ROCKWOOL. До обшивки проверяем, как плиты прилегают к дереву.', 63.70, 48.73, -9.242058, 3.984094, 43.09091, 52.14286, 'wall/6.webp', 'wall/contact6.webp', 'ROCKWOOL'],
    ['Пароизоляция', 'Tyvek AirGuard SD5 ограничивает поступление водяного пара из дома в стену. Перед монтажом внутреннего утепления проклеиваем стыки лентой Tectis Sitko Flex.', 73.12, 44.71, -17.893457, 7.713568, 52.5, 48.07143, 'wall/7.webp', 'wall/contact7.webp', 'Tyvek AirGuard SD5', 'wall/airguard.webp'],
    ['Перекрёстное утепление', 'Утеплитель между поперечными брусками перекрывает стойки изнутри. В этом же слое проходят коммуникации. Отдельного монтажного зазора здесь нет.', 82.34, 40.53, -26.975995, 11.628899, 61.86364, 44.07143, 'wall/8.webp', 'wall/contact8.webp'],
    ['Внутренняя отделка', 'Со стороны комнаты закрываем стену листовой обшивкой. До этого фотографируем расположение проводки и труб, чтобы их было проще найти после ремонта.', 91.95, 36.65, -36.065717, 15.547326, 71.27273, 40, 'wall/9.webp', 'wall/contact9.webp']
  ];
  const $ = selector => root.querySelector(selector);
  const svg = path => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + path + '"/></svg>';
  const back = svg('M14.5 5.5 8 12l6.5 6.5'), next = svg('m9.5 5.5 6.5 6.5-6.5 6.5');
  const close = svg('m6 6 12 12M6 18 18 6');
  const expand = svg('M8 4H4v4m12-4h4v4M4 16v4h4m8 0h4v-4');
  const foldIcons = ['M8 6 3 12l5 6m8-12 5 6-5 6M12 4v16','M3 6l5 6-5 6M21 6l-5 6 5 6M12 4v16'];
  const stack = svg('m12 3 10 5-10 5L2 8Zm-10 10 10 5 10-5M2 17l10 5 10-5');
  const nums = i => String(i+1).padStart(2,'0');
  const names = layers.map(([name,,,,,,,,,,brand],i) => (i+1) + '. ' + name + (brand ? ' · ' + brand : ''));
  root.innerHTML = `
    <div class="x16-slot">
      <div class="x16-scene">
        <div class="x16-sides"><span>Улица</span><span>Комната</span></div>
        <div class="x16-model" role="group" aria-label="Слои стены от улицы к комнате"><div class="x16-floor"></div></div>
        <div class="x16-tools">
          <button type="button" class="x16-fold">${svg(foldIcons[0])}<span>Разложить</span></button>
          <input type="range" min="0" max="100" step="1" value="0" aria-label="Расстояние между слоями">
          <button type="button" class="x16-round x16-expand" aria-label="Увеличить разрез стены" aria-haspopup="dialog">${expand}</button>
        </div>
      </div>
    </div>
    <div class="x16-detail">
      <div class="x16-top">
        <span class="x16-counter"></span>
        <label class="x16-menu">${stack}Все слои ${svg('m6 9 6 6 6-6')}
          <select aria-label="Выбрать слой стены">${names.map((name,i) => '<option value="'+i+'">'+name+'</option>').join('')}</select>
        </label>
      </div>
      <div class="x16-bar" aria-hidden="true">${'<i></i>'.repeat(layers.length)}</div>
      <div class="x16-message">
        <div class="x16-summary" aria-live="polite" aria-atomic="true"><h3></h3><p></p></div>
        <button type="button" class="x16-material" aria-haspopup="dialog" hidden><img alt=""><span></span>${expand}</button>
      </div>
      <div class="x16-arrows">
        <button type="button" class="x16-round x16-prev" aria-label="Предыдущий слой">${back}</button>
        <button type="button" class="x16-next">Следующий слой ${next}</button>
      </div>
    </div>
    <dialog class="x16-wide" aria-label="Разрез стены крупным планом">
      <div class="x16-dialogbar"><strong aria-live="polite"></strong><button type="button" class="x16-round" aria-label="Закрыть" autofocus>${close}</button></div>
    </dialog>
    <dialog class="x16-macro" aria-label="Мембраны крупным планом">
      <div class="x16-dialogbar"><strong></strong><button type="button" class="x16-round" aria-label="Закрыть" autofocus>${close}</button></div>
      <button type="button" class="x16-zoom" aria-label="Увеличить фактуру" aria-pressed="false"><img alt=""></button>
      <div class="x16-tabs"><button type="button" data-i="3">HouseWrap</button><button type="button" data-i="6">AirGuard SD5</button></div>
      <p>Нажмите на полотно, чтобы рассмотреть фактуру. Маркировка на модели показана крупнее для наглядности.</p>
    </dialog>`;
  const model = $('.x16-model'), floor = $('.x16-floor'), scene = $('.x16-scene');
  const sheet = [], shadows = [], pins = [];
  // Paint the innermost board first, then work outwards.
  for (let i = layers.length-1; i >= 0; i--) {
    const l = layers[i];
    const place = (parent, src, x, y) => {
      const im = document.createElement('img');
      im.alt = ''; im.draggable = false; im.loading = 'lazy'; im.decoding = 'async';
      if (x != null) { im.style.left = x + '%'; im.style.top = y + '%'; }
      im.src = src;
      parent.append(im);
      return im;
    };
    sheet[i] = place(model,l[8]);
    shadows[i] = place(floor,l[9],l[6],l[7]);
  }
  layers.forEach((l,i) => {
    const pin = document.createElement('button');
    pin.type='button'; pin.className='x16-pin';
    pin.style.left=l[2]+'%'; pin.style.top=l[3]+'%';
    pin.setAttribute('aria-label',names[i]);
    pin.textContent=i+1;
    pin.addEventListener('click', () => select(i));
    model.append(pin); pins.push(pin);
  });
  const range = $('.x16-tools input'), fold = $('.x16-fold'), selector = $('.x16-menu select');
  const wide = $('.x16-wide'), macro = $('.x16-macro'), zoom = $('.x16-zoom');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let current = 3, spread = 0, target = 0, frame = 0, interacted = false;
  function label() {
    $('.x16-wide strong').textContent = spread === 1 ? names[current] : 'Стена в разрезе';
  }
  function draw(value) {
    spread = Math.min(1,Math.max(0,value));
    const assembled = spread === 0, open = spread === 1;
    model.classList.toggle('x16-moving',!open);
    range.value = Math.round(spread*100);
    range.style.setProperty('--x-portion',range.value+'%');
    range.setAttribute('aria-valuetext',assembled ? 'Стена собрана' : open ? 'Все слои раскрыты' : range.value+'%');
    const k = 1-spread;
    floor.style.opacity = .38+.62*Math.min(1,spread*5);
    layers.forEach((l,i) => {
      const dx=k*l[4], dy=k*l[5];
      shadows[i].style.transform='translate('+(dx*2200/740)+'%, '+(dy*1400/504)+'%)';
      sheet[i].style.translate=dx+'% '+dy+'%';
      pins[i].tabIndex = open?0:-1;
    });
    model.style.setProperty('--x-dim',1-.42*spread**7);
    model.style.setProperty('--x-rise',-1.5*spread**7+'%');
    if (wide.open) label();
  }
  function intent(to) {
    target = to;
    $('.x16-fold span').textContent = to ? 'Собрать' : 'Разложить';
    $('.x16-fold path').setAttribute('d',foldIcons[to]);
  }
  function play(to) {
    cancelAnimationFrame(frame);
    intent(to);
    if (reduce.matches || to === spread) { draw(to); frame=0; return; }
    const from = spread, duration = Math.max(320,1750*Math.abs(to-from));
    let start;
    const animate = now => {
      start ??= now;
      const u = Math.min(1,(now-start)/duration);
      draw(u===1 ? to : from+(to-from)*u*u*(3-2*u));
      frame = u===1 ? 0 : requestAnimationFrame(animate);
    };
    frame=requestAnimationFrame(animate);
  }
  function select(i,initial=false) {
    const l=layers[i];
    if (!l) return;
    current=i;
    const material=$('.x16-material');
    pins.forEach((pin,j) => {
      pin.setAttribute('aria-pressed',String(j===i));
      sheet[j].classList.toggle('x16-muted',j<i);
      sheet[j].classList.toggle('x16-raised',j===i);
      $('.x16-bar').children[j].classList.toggle('x16-fill',j<=i);
    });
    $('.x16-counter').textContent='Слой '+nums(i)+' из '+nums(layers.length-1);
    selector.value=String(i);
    $('.x16-summary h3').textContent=l[0];
    $('.x16-summary p').textContent=l[1];
    material.hidden=!l[11];
    if(l[11]){
      $('.x16-material img').src=l[11];
      $('.x16-material span').textContent=l[10];
      material.setAttribute('aria-label','Рассмотреть '+l[10]+' крупным планом');
    }
    label();
    if(!initial) {
      interacted=true;
      if(spread<1 || frame) play(1);
      if(!reduce.matches && !wide.open && !macro.open) {
        $('.x16-message').animate?.([{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease-out'});
      }
    }
  }
  selector.addEventListener('change',()=>select(+selector.value));
  $('.x16-next').onclick=()=>select((current+1)%layers.length);
  $('.x16-prev').onclick=()=>select((current+layers.length-1)%layers.length);
  model.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    select((current+layers.length+(e.key==='ArrowLeft'?-1:1))%layers.length);
    pins[current].focus({preventScroll:true});
  });
  fold.onclick=()=>{interacted=true;play(1-target)};
  range.oninput=()=>{
    interacted=true;
    cancelAnimationFrame(frame); frame=0;
    draw(+range.value/100); intent(spread>=.5?1:0);
  };
  reduce.addEventListener?.('change',e=>{if(e.matches && frame)play(target)});
  $('.x16-expand').onclick=()=>{
    label();
    wide.append(scene);
    wide.showModal();
  };
  wide.addEventListener('close',()=>{if(!wide.open)$('.x16-slot').append(scene)});
  for(const d of [wide,macro]){
    d.querySelector('.x16-dialogbar button').onclick=()=>d.close();
    d.addEventListener('click',e=>{
      if(e.target!==d)return;
      const r=d.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
    });
  }
  function inspect(i) {
    const l=layers[i];
    $('.x16-macro strong').textContent=l[10];
    $('.x16-zoom img').src=l[11];
    $('.x16-zoom img').alt=l[10];
    zoom.setAttribute('aria-pressed','false');
    $('.x16-tabs').querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',String(+btn.dataset.i===i)));
    if(!macro.open)macro.showModal();
  }
  $('.x16-material').onclick=()=>inspect(current);
  $('.x16-tabs').querySelectorAll('button').forEach(btn=>{
    btn.onclick=()=>{select(+btn.dataset.i);inspect(current)};
  });
  function origin(e) {
    const r=zoom.getBoundingClientRect();
    $('.x16-zoom img').style.transformOrigin=(e.detail===0&&e.type==='click')?'center':(100*(e.clientX-r.left)/r.width)+'% '+(100*(e.clientY-r.top)/r.height)+'%';
  }
  zoom.onclick=e=>{origin(e);zoom.setAttribute('aria-pressed',String(zoom.getAttribute('aria-pressed')!=='true'))};
  zoom.onpointermove=e=>{if(zoom.getAttribute('aria-pressed')==='true')origin(e)};
  root.addEventListener('wall:show',e=>{
    const n=Number(e.detail);
    if(Number.isInteger(n)&&n>=1&&n<=layers.length){
     sheet.forEach(im=>im.loading='eager');
     select(n-1);
   }
  });
  select(current,true);
  intent(0);draw(0);

  // Scroll approaches the wall once. A deliberate gesture always gets priority.
  const wrap = root.closest('section');
  let pending=false, was=-1, warm=false;
  function syncSpread(){
    pending=false;
    if(interacted||frame||document.querySelector('dialog[open]'))return;
    const rect=wrap.getBoundingClientRect(), vh=window.innerHeight;
    if(rect.top>vh*1.65)return;
    if(!warm){ warm=true;sheet.forEach(im=>im.loading='eager');shadows.forEach(im=>im.loading='eager'); }
    const t=reduce.matches?1:Math.min(1,Math.max(0,(.79-rect.top/vh)/.61));
    const v=t*t*(3-2*t);
    if(v===was)return;
    was=v;draw(v);intent(v===1?1:0);
  }
  function requestSync(){
    if(interacted||pending)return;
    pending=true;requestAnimationFrame(syncSpread);
  }
  addEventListener('scroll',requestSync,{passive:true});
  addEventListener('resize',requestSync);
  addEventListener('pageshow',requestSync);
  document.addEventListener('close',requestSync,true);
  requestSync();
})();
