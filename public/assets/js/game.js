/* The estimate uses the same rate table and rounding rules as the quote API. */
(() => {
  'use strict';
  const root = document.querySelector('[data-game]');
  const calc = window.LadnyCalc;
  if (!root || !calc) return;
  const form = root.querySelector('[data-game-form]');
  const slots = root.querySelector('[data-game-slots]');
  const field = key => form.elements.namedItem(key);
  const part = key => root.querySelector('[data-g="'+key+'"]');
  const en = document.documentElement.lang === 'en';
  const lang = en ? 'en' : 'ru';
  const t = (ru, eng) => en ? eng : ru;
  const label = item => calc.label(item, lang);
  const rates = calc.RATES;
  const types = rates.game.map(s => ({...s, options:{...s.options}}));
  const names = types.map(s => s.slot);
  const price = n => calc.formatPrice(n,lang);
  const perMeter = n => en ? calc.formatUsd(calc.usdPerM2(n)) : price(n);
  const format = n => n.toLocaleString(en ? 'en-US' : 'ru-RU');
  const fromUSD = n => Math.round(n*rates.usd.rate);
  const displayBudget = n => format(en ? Math.round(n/rates.usd.rate) : n);
  const state = () => window.KBHome?.get() || {};
  const urlParams = new URLSearchParams(location.search);
  const fromLink = [...names,'area','region','distance','floors'].some(k => urlParams.has(k));
  const route = field('distance');
  const region = field('region');
  const invalidRoute = value => !Number.isInteger(Number(value)) || +value < 0 || +value > calc.LIMITS.distanceMax;
  let previousRegion;
  const deck = types.find(s => s.slot==='terrace');
  const safe = (obj,k) => Object.prototype.hasOwnProperty.call(obj,k);
  let budget = 0;
  let groups;

  function addSize(n) {
    if (!Number.isInteger(n) || n < 1 || n > calc.LIMITS.terraceMax || deck.options[n]) return;
    const note = n === 15 ? t('Место для обеденного стола.','Room for an outdoor dining table.')
      : n === 21 ? t('Стол и отдельная зона отдыха.','Dining and a separate lounge.')
      : t('По выбранной площади.','Based on your selected area.');
    deck.options[n]={label:'Терраса '+n+' м²',en:n+' m² terrace',note,noteEn:note};
  }
  addSize(15);
  addSize(21);

  function optionName(s,id) {
    const opt = s.options[id];
    return label(opt.label ? opt : rates[s.from][id]);
  }
  function note(s,id) {
    const opt=s.options[id];
    if(s.from==='foundation') return t('Цена за м² основания','Price per m² of footprint')+' · '+perMeter(rates.foundation[id].perM2);
    if(s.from==='kit') return {
      shell: t('Каркас, утепление, базовая кровля, окна и фасад. Внутренние работы остаются вам.','Insulation, roof, windows and cladding. You arrange the interior work.'),
      finish:t('Добавим инженерные системы и подготовим стены и пол под отделку.','Adds utilities and prepares floors and walls for finishing.'),
      turnkey:t('Также входят чистовая отделка, межкомнатные двери и сантехника.','Also includes finishes, doors and plumbing fixtures.')
    }[id];
    return en ? opt.noteEn : opt.note;
  }

  function build() {
    const order = ['kit','terrace','foundation',...names.filter(n=>!['kit','terrace','foundation'].includes(n))];
    slots.innerHTML=order.map(key=>{
      const s=types.find(a=>a.slot===key);
      const rows=Object.keys(s.options).map((id,i)=>
        '<label class="g-item"><input type="radio" name="'+key+'" value="'+id+'"'+(!i?' checked':'')+'>'+
          '<span class="g-item-body"><b>'+optionName(s,id)+'</b><span class="g-note">'+note(s,id)+'</span>'+
          '<strong class="g-price" data-price></strong></span></label>').join('');
      let hint='';
      if(key==='foundation')hint=t('Считаем отдельно от цены дома за м². Тип основания подтвердим на участке.','Separate from the house rate per m². We confirm the type after a site visit.');
      if(key==='terrace')hint=t('Цена действует при строительстве вместе с домом.','Applies when the terrace is built with the house.');
      return '<details class="est-group" data-slot="'+key+'"'+(key==='kit'?' open':'')+'>'+
        '<summary><span>'+label(s)+'</span><small data-choice></small></summary>'+
        (hint?'<p class="est-hint">'+hint+'</p>':'')+
        '<fieldset class="g-slot"><legend>'+label(s)+'</legend><div class="g-cards">'+rows+'</div></fieldset></details>';
    }).join('')+'<p class="est-disabled" hidden>'+t('В тёплый контур не входят отопление, вентиляция и электрика. Чтобы выбрать их, измените комплектацию.','Heating, ventilation and wiring are available with Ready for finishing or Turnkey.')+'</p>';
    groups = types.map(s=>{
      const box=slots.querySelector('[data-slot="'+s.slot+'"]');
      return {s,box,chosen:box.querySelector('[data-choice]'),cards:[...box.querySelectorAll('input')].map(input=>({input,el:input.parentNode.querySelector('[data-price]')}))};
    });
  }
  const popups = [root.querySelector('[data-game-lead]'), ...(document.querySelectorAll?.('.kb-call[data-open-lead]') || [])];
  const languages = document.querySelectorAll?.('a.language[hreflang]') || [];
  const dock = document.createElement('div');
  dock.className='est-dock';dock.hidden=true;
  dock.innerHTML='<div><b data-g="compact"></b><small data-g="balance"></small></div><a href="#g-card">'+t('Итог','Summary')+'</a>';
  root.querySelector('.game-grid').prepend(dock);

  function restore(useQuery) {
    const old=state();
    const q=useQuery?urlParams:new URLSearchParams();
    const src={area:71,kit:'finish',distance:0,...old,upgrades:{...old.upgrades}};
    if(q.has('region')){
      src.region=q.get('region');
      if(src.region!==old.region)src.distance=0;
    }
    for(const k of ['area','distance','floors','terrace','kit','foundation','roofing','sauna']) {
      if(q.get(k)) src[k]=q.get(k);
    }
    for(const s of types)if(!s.from&&q.has(s.slot))src.upgrades[s.slot]=q.get(s.slot);
    const data=calc.normalize(src);
    addSize(data.terrace);
    build();
    for(const key of ['area','floors'])field(key).value=data[key];
    previousRegion=region.value=data.region;
    route.value=data.region!=='msk' && invalidRoute(src.distance) ? src.distance : data.distance||'';
    for(const s of types){
      const key=s.slot, value=s.from?data[key]:data.upgrades[key];
      const id=String(key==='sauna'?Number(value):value);
      if(safe(s.options,id))field(key).value=id;
    }
    budget=Number.isFinite(old.limit)?old.limit:5000000;
    field('limit').value=budget?displayBudget(budget):'';
    update(false);
  }

  function update(persist) {
    const moscow=region.value==='msk';
    if(moscow || (previousRegion && previousRegion!==region.value))route.value='';
    previousRegion=region.value;
    part('route').hidden=route.disabled=moscow;
    const invalid=!moscow && (route.validity?.badInput || invalidRoute(route.value));
    route.setAttribute?.('aria-invalid',String(invalid));
    root.classList.toggle('est-invalid',invalid);
    for(const popup of popups)popup.disabled=invalid;
    if(invalid){
      part('delivery').hidden=false;
      part('delivery').textContent=part('routeInfo').textContent=t('Введите целое число от 0 до ','Enter a whole number from 0 to ')+format(calc.LIMITS.distanceMax)+t(' км.',' km.');
      part('balance').textContent=t('Проверьте расстояние','Check the distance');
      part('total').textContent=part('compact').textContent='—';
      return;
    }
    const raw={area:field('area').value,region:region.value,distance:route.value,floors:field('floors').value,upgrades:{}};
    for(const s of types) (s.from?raw:raw.upgrades)[s.slot]=field(s.slot).value;
    const current=calc.calculate(raw,lang), p=current.params;
    field('areaOut').value=p.area;
    const chosen=[];
    for(const {s,box,chosen:summary,cards} of groups) {
      const disabled=Boolean(s.needs&&p.kit==='shell');
      box.hidden=disabled;
      const id=String(s.from?raw[s.slot]:raw.upgrades[s.slot]);
      summary.textContent=optionName(s,id);
      if(!disabled)chosen.push(label(s)+' · '+summary.textContent);
      for(const {input,el} of cards){
        input.disabled=disabled;
        if(disabled)continue;
        if(input.checked){el.textContent=t('Выбрано','Selected');continue}
        const change=s.from?{...raw,[s.slot]:input.value}:{...raw,upgrades:{...raw.upgrades,[s.slot]:input.value}};
        const amount=calc.calculate(change,lang).total-current.total;
        el.textContent=amount?(s.options[input.value].estimate?'≈ ':'')+(amount>0?'+':'−')+price(Math.abs(amount)):t('Без доплаты','Same price');
      }
    }
    slots.querySelector('.est-disabled').hidden=p.kit!=='shell';
    const diff=budget-current.total;
    const diffAmount=en?calc.formatUsd(Math.abs(Math.round(budget/rates.usd.rate)-calc.toUsd(current.total))):price(Math.abs(diff));
    const comparison=budget? (en? Math.round(budget/rates.usd.rate)-calc.toUsd(current.total):diff):0;
    const diffText=budget>0 ? (comparison===0?t('Ровно по бюджету','On budget') :
      (comparison>0?t('Ниже бюджета на ','Under budget by '):t('Выше бюджета на ','Over budget by '))+diffAmount)
      :t('Укажите бюджет для сравнения','Enter a budget to compare');
    root.classList.toggle('est-over',comparison<0);
    part('spec').textContent=[label(rates.kit[p.kit]),p.area+t(' м²',' m²'),calc.regionLabel(p.region,lang)].filter(Boolean).join(' · ');
    part('total').textContent=part('compact').textContent=price(current.total);
    part('perm2').textContent='≈ '+perMeter(current.perM2)+t(' за м² вместе с фундаментом и опциями',' per m² including foundation and extras');
    part('fill').style.width=(budget?Math.min(100,100*current.total/budget):0)+'%';
    const note=current.deliveryNote;
    part('delivery').textContent=note;
    part('delivery').hidden=!note;
    part('routeInfo').textContent=moscow?note
      :p.distance>calc.LIMITS.deliveryKmMax?t('Маршрут длиннее 500 км. ','The route is over 500 km. ')+note
      :p.region==='other'&&!p.distance?t('Если знаете расстояние, укажите его для расчёта доставки.','Enter the distance if you know it so we can estimate transport.')
      :t('Первые 30 км входят в цену. До 500 км считаем доплату за каждый километр сверх 30.','The first 30 km are included. For routes up to 500 km, we charge for every kilometre beyond 30.');
    part('delta').textContent=diffText;
    part('balance').textContent=note?t('Без логистики и проживания','Excludes transport and accommodation'):diffText;
    part('lines').replaceChildren(...current.lines.map(l=>{
      const li=document.createElement('li');
      for(const name of [l.label,price(l.sum)]){const span=document.createElement('span');span.textContent=name;li.appendChild(span)}
      return li;
    }));
    part('estimate').hidden=!current.lines.some(l=>l.estimate);
    const place=calc.deliverySummary(p,lang);
    for(const popup of popups){
      popup.dataset.leadCalc=JSON.stringify(p);
      popup.dataset.leadSource=[t('Расчёт дома','Home estimate'),calc.regionLabel(p.region,lang),note].filter(Boolean).join(' · ');
      popup.dataset.leadMessage=[t('Предварительная смета','Initial estimate')+' · '+price(current.total),
        p.area+t(' м²',' m²'),label(rates.floors[p.floors]),...chosen,place].filter(Boolean).join('. ');
    }
    // Price permalinks contain the configuration, never a personal budget.
    const q=new URLSearchParams({area:p.area,floors:p.floors,region:p.region,distance:p.distance});
    for(const s of types)q.set(s.slot,field(s.slot).value);
    for(const a of languages){
      a.href=(en?'/':'/en/')+'ceny.html?'+q+'#sborka';
    }
    if(!persist)return;
    window.KBHome?.update({...p,floors:Number(p.floors),limit:budget,scope:0});
    try {history.replaceState(history.state,'',location.pathname+'?'+q+'#sborka')} catch {}
  }

  const limit=field('limit');
  limit.addEventListener('focus',()=>{limit.select()});
  limit.addEventListener('blur',()=>{limit.value=budget?displayBudget(budget):''});
  form.addEventListener('input',e=>{
    if(e.target===limit){
      const digits=limit.value.replace(/\D/g,'').slice(0,en?8:9);
      limit.value=digits;
      budget=Math.min(999999999,en?fromUSD(+digits):+digits);
    }
    update(true);
  });
  form.addEventListener('submit',e=>e.preventDefault());
  if(fromLink)document.querySelectorAll?.('a[href$="/#my-home"],a[href$="/#ownership"]').forEach(link=>link.addEventListener('click',()=>update(true)));
  window.addEventListener('kb:refresh',()=>restore(false));
  if('IntersectionObserver' in window){
    new IntersectionObserver(([e])=>{dock.hidden=!e.isIntersecting}).observe(form);
  }
  restore(true);
  if(fromLink||location.hash==='#sborka')root.scrollIntoView();
  window.addEventListener('pageshow',e=>{if(e.persisted)restore(false)});
})();
