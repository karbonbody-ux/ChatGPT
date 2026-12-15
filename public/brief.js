(() => {
  'use strict';
  const q = id => document.getElementById(id);
  const section = q('brief');
  if (!section) return;
  const en = document.documentElement.lang === 'en';
  const t = (ru, english) => en ? english : ru;
  const mobile = matchMedia('(max-width: 780px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const choices = q('briefChoices'), photo = q('briefImage'), title = q('briefTitle');
  const back = q('briefBack'), next = q('briefNext'), send = q('sendBrief'), reset = q('briefReset');
  const tip = q('briefTip'), result = q('briefResult');
  const option = (id, name, asset, advice, summary = name) => ({ id, name, asset, advice, summary });

  const groups = [
    {
      key: 'wishes', label: t('Мой день', 'My day'),
      title: t('Как пройдёт ваш день?', 'What makes a good day?'),
      hint: t('Выберите всё, для чего хочется найти место.', 'Pick everything you want to make room for.'),
      intro: t('Начнём с привычек. Даже то, где вы пьёте утренний кофе, подскажет, куда лучше вывести окна кухни.', 'Even where you like to have your morning coffee can tell us which way the kitchen windows should face.'),
      options: [
        option('terrace', t('Завтрак на террасе', 'Breakfast outside'), 'workshop/terrace', t('Проверим, куда падает утреннее солнце. Оставим прямой выход из кухни, чтобы по пути с подносом не обходить диван.', 'Let’s see where the morning sun falls. I’d plan a short, clear route from the kitchen to the outdoor table.'), t('Выход из кухни на террасу', 'Direct access from the kitchen to the terrace')),
        option('study', t('Работа в тишине', 'Quiet work'), 'media/detail', t('Если дома часто созваниваются по работе, лучше отделить кабинет от гостиной коридором или шкафом.', 'For frequent video calls, I’d put a hallway or a wall of cupboards between the study and the living room.'), t('Тихий кабинет', 'A quiet study')),
        option('view', t('Ужин всей семьёй', 'Family dinners'), 'media/room', t('Наметим на участке большой стол и место для дивана. Сядем и посмотрим, какой вид откроется из окна.', 'We can mark out the table and sofa on site, sit down and see exactly what the window would frame.'), t('Кухня-гостиная с видом и большим столом', 'An open kitchen and living room with a view and a large table')),
        option('storage', t('После прогулки', 'Coming home'), 'workshop/entry', t('После прогулки хочется оставить мокрую обувь и куртку у двери. Обсудим, где хранить велосипеды и лыжи.', 'A spot for wet boots and coats will help on rainy days. Let’s decide where to keep bikes and skis, too.'), t('Место для хранения вещей у входа', 'Storage by the front door'))
      ]
    },
    {
      key: 'purpose', label: t('Ритм', 'Use'),
      title: t('Как часто вы здесь?', 'How will you use your home?'),
      hint: t('Выберите основной сценарий.', 'Pick the way you’ll use it most.'),
      intro: t('В доме для выходных и в доме на каждый день по-разному устроены даже прихожая и хранение.', 'An everyday home and a weekend retreat call for different kinds of storage, right down to the entryway.'),
      options: [
        option('live', t('Живём круглый год', 'All year round'), 'ideas/framework-model5', t('Начну с пути от машины до кухни. Зимой особенно важно, где оставить обувь и поставить пакеты с продуктами.', 'I’d start with the route from the car to the kitchen. In winter it helps to have somewhere to put down bags and take off boots.'), t('Дом для постоянной жизни', 'Year-round home')),
        option('weekends', t('На выходных', 'Weekend escapes'), 'ideas/framework-model3', t('С какой стороны участка закат? Посмотрим, где лучше ужинать вечером и как выйти в сад прямо из кухни.', 'Which way is sunset? I’ll look for a spot for outdoor dinners with a direct path from the kitchen.'), t('Дом для выходных', 'Weekend home')),
        option('rent', t('Сдаём гостям', 'Holiday rentals'), 'ideas/framework-model1', t('Хозяйский шкаф для белья отделим от вещей гостей. С террасы проверим, насколько хорошо виден соседний дом.', 'I’d separate linen storage from guest wardrobes and check the sightlines from the terrace.'), t('Дом для аренды', 'Holiday rental'))
      ]
    },
    {
      key: 'bedrooms', label: t('Спальни', 'Rooms'),
      title: t('Кто останется на ночь?', 'Who’s staying over?'),
      hint: t('Сколько отдельных спален вам пригодится?', 'How many separate bedrooms would you like?'),
      intro: t('Вспомните, сколько человек остаётся у вас на праздники и кому из них нужна своя комната.', 'Think about how many guests stay over for the holidays and who might need a room of their own.'),
      options: [
        option(1, t('Одна спальня', 'One bedroom'), 'ideas/framework-model1', t('Проверим, можно ли пройти из спальни в ванную, минуя гостиную.', 'Can you reach the bathroom from the bedroom without crossing the living room?')),
        option(2, t('Две спальни', 'Two bedrooms'), 'ideas/framework-model4', t('Спальни рядом удобны с малышом. По разным сторонам гостиной будет больше уединения.', 'Adjacent rooms work well with a baby. Bedrooms on opposite sides of the living area give more privacy.')),
        option(3, t('Три и больше', 'Three or more'), 'ideas/framework-model7', t('Кто встаёт раньше всех? От этого зависит, где лучше расположить санузлы и двери спален.', 'Who wakes up first? It helps me place the bathrooms and bedroom doors.'), t('От трёх спален', 'Three or more bedrooms')),
        option(0, t('Решим вместе', 'Let’s decide together'), 'ideas/framework-model9', t('Для редких гостей может подойти кабинет с раскладным диваном. Уточним, как часто он будет нужен.', 'A study with a sofa bed can work for occasional guests. Let’s talk about how often it will be needed.'), t('Число спален обсудим', 'Bedroom count to discuss'))
      ]
    },
    {
      key: 'style', label: t('Стиль', 'Style'),
      title: t('Как выглядит ваш дом?', 'What feels like home?'),
      hint: t('Выберите близкий вам образ.', 'Select a look that feels right.'),
      intro: t('Подберём форму дома и расположение окон с учётом солнца, соседей и вида на сад.', 'We’ll work out the shape of the house and position its windows around sunlight, neighbours and garden views.'),
      options: [
        option('scandi', t('Скандинавский', 'Scandinavian'), 'ideas/framework-modelu3', t('Светлое дерево, простая крыша и защищённое крыльцо. Посмотрим, в какие окна будет попадать утреннее солнце.', 'Pale timber, a simple roof and a sheltered entrance. Let’s check which windows get the morning sun.'), t('Скандинавский стиль', 'Scandinavian style')),
        option('barn', t('Барнхаус', 'Barn house'), 'media/graphite', t('Высокий торец с окнами обрамляет вид. Сначала выберем, что хочется видеть из гостиной.', 'A tall glazed gable frames the view. First we’ll choose what you’d like to see from the living room.')),
        option('minimal', t('Минимализм', 'Minimalist'), 'ideas/framework-modelu2', t('Два крыла дома могут укрыть террасу от ветра. Проверим, как такая посадка работает на вашем участке.', 'Two wings can shelter a terrace from wind. We’ll test the layout against the shape of your land.')),
        option('own', t('Своя идея', 'My own idea'), 'ideas/model-t', t('Покажите даже набросок от руки. К заявке можно приложить план участка или фото дома, который вам нравится.', 'Even a sketch works. You can attach a site plan or a picture of a home you like to your enquiry.'))
      ]
    }
  ];

  const tabs = document.createElement('div');
  tabs.className = 'life-tabs';
  tabs.setAttribute('role', 'group');
  tabs.setAttribute('aria-label', t('Пожелания к дому', 'Home preferences'));
  section.querySelector('.brief-top').after(tabs);
  const step = document.createElement('button');
  step.id = 'briefAdvance';
  step.type = 'button';
  step.className = 'btn white';
  step.setAttribute('aria-controls', 'briefChoices');
  next.before(step);
  const home = document.createElement('a');
  home.href = '#my-home';
  home.id = 'lifeHome';
  home.textContent = t('Мой дом', 'My home');
  home.className = 'btn white';
  section.querySelector('.brief-nav').append(home);
  back.textContent = t('Изменить', 'Edit choices');
  next.textContent = t('Итог выбора', 'Review choices');
  reset.textContent = t('Сбросить пожелания', 'Clear preferences');
  send.textContent = t('Обсудить с Александром', 'Ask Alexander');
  section.querySelector('.brief-top .kicker').textContent = t('Пожелания к дому', 'Home preferences');

  let state = {}, index = 0, review = false;
  let currentKey = '', selecting = false;
  const read = () => {
    const data = window.KBHome?.get() || {};
    const preferences = Array.isArray(data.wishes) ? data.wishes : [];
    return {
      wishes: [...new Set(preferences.filter(key => groups[0].options.some(o => key === o.id)))],
      purpose: data.purpose || '', style: data.style || '',
      bedrooms: data.bedrooms === 0 && !data.brief?.unsure ? null : data.bedrooms
    };
  };
  const selected = (group, item) => group.key === 'wishes' ?
    state.wishes.includes(item.id) : item.id === state[group.key];
  const selection = group => group.options.filter(item => selected(group, item));
  const path = item => '/' + item.asset + '.webp';
  const press = (el, on) => el.setAttribute('aria-pressed', String(on));

  const H = window.KBHome, calc = window.LadnyCalc, lang = en ? 'en' : 'ru';
  const m2 = t(' м²', ' m²');
  const estimate = document.createElement('div');
  estimate.className = 'brief-estimate';
  const specification = document.createElement('div');
  const dimensions = document.createElement('span');
  const amount = document.createElement('strong');
  amount.setAttribute('aria-live', 'polite');
  const terraceOption = document.createElement('label');
  const terraceInput = document.createElement('input'), terraceText = document.createElement('span');
  terraceInput.type = 'checkbox';
  terraceInput.id = 'briefDeck';
  terraceOption.append(terraceInput, terraceText);
  const delivery = document.createElement('p');
  const apply = document.createElement('button'), undo = document.createElement('button');
  apply.type = undo.type = 'button';
  apply.id = 'briefApply';
  undo.id = 'briefUndo';
  apply.className = 'btn white';
  apply.textContent = t('Применить к смете', 'Apply to estimate');
  undo.textContent = t('Вернуть прежнюю смету', 'Restore previous estimate');
  specification.append(dimensions, terraceOption);
  estimate.append(specification, amount, apply, undo, delivery);
  q('briefAdvice').after(estimate);
  let previous = null, includeDeck = null;
  terraceInput.onchange = () => {
    includeDeck = terraceInput.checked;
    updateSummary();
  };

  // Illustrative floor areas for an initial discussion. Outdoor space is priced separately.
  function proposal(plan) {
    const rooms = state.bedrooms || 2;
    const wants = key => state.wishes.includes(key);
    const base = [0, 45, 65, 90][rooms];
    const use = { live: 10, weekends: 0, rent: 5 }[state.purpose] ?? 5;
    const area = base + use + (wants('study') ? 10 : 0) + (wants('view') ? 5 : 0) + (wants('storage') ? 5 : 0);
    const margin = rooms === 1 ? 5 : 10;
    const range = (area - margin) + '–' + (area + margin) + m2;
    const later = plan.later === 'deck' || plan.future === 'deck';
    // Keep a terrace already designed in the game or scheduled for a later stage.
    const fixed = !!(later || plan.layout || plan.game);
    const deckSize = plan.terrace || (rooms === 3 || wants('view') ? 21 : 15);
    const deckWanted = includeDeck ?? (wants('terrace') || plan.terrace > 0);
    const terrace = fixed ? plan.terrace : deckWanted ? deckSize : 0;
    const assumption = !state.bedrooms ? t('Для примера взяли две спальни.', 'This example assumes two bedrooms.') :
      rooms === 3 ? t('Пример для трёх спален. Для четвёртой уточним площадь.', 'This example assumes three bedrooms. A fourth would change the area.') : '';
    const advice = {
      live: t('Для жизни круглый год оставим место под постирочную и сезонные вещи.', 'For year-round living we’d allow for laundry and seasonal storage.'),
      weekends: t('Для выходных объединим кухню и гостиную, чтобы сэкономить на проходах.', 'For weekends, an open kitchen and living room can save space on hallways.'),
      rent: t('Для аренды выделим место под запас белья и хозяйский шкаф.', 'For rentals, we’d set aside space for spare linen and a lockable owner’s cupboard.')
    }[state.purpose];
    const example = t('Пример для обсуждения.', 'A starting point for discussion.');
    const study = wants('study') ? t('Включили 10 м² под кабинет.', 'Includes 10 m² for a study.') : '';
    return {area, terrace, range, later, fixed, deckSize, reason: [assumption || example, advice, study].filter(Boolean).join(' ')};
  }

  function showEstimate() {
    estimate.hidden = !H || !calc;
    if (estimate.hidden) return '';
    const plan = H.get();
    const {area, terrace, range, later, fixed, deckSize, reason} = proposal(plan);
    const same = plan.area === area && plan.terrace === terrace && !plan.scope;
    const preview = {...plan, area, terrace, scope: 0};
    const calculation = calc.calculate(preview, lang);
    const price = H.money(calculation.total);
    delivery.hidden = !calculation.deliveryNote;
    delivery.textContent = calculation.deliveryNote || '';
    const kit = calc.label(calc.RATES.kit[plan.kit], lang);
    const deck = later ? t('Терраса позже', 'Terrace later') :
      terrace ? t('Терраса ', 'Terrace ') + terrace + m2 : t('Без террасы', 'No terrace');
    const size = t('Дом ', 'House ') + area + m2;
    title.textContent = t('Предлагаем ', 'We suggest ') + range;
    q('briefAdvice').textContent = reason;
    const changed = plan.area !== area;
    const locked = fixed || !!previous;
    dimensions.textContent = [
      changed ? t('Дом ', 'House ') + plan.area + ' → ' + area + m2 : size, locked && deck
    ].filter(Boolean).join(' · ');
    terraceOption.hidden = locked;
    terraceInput.checked = terrace > 0;
    terraceText.textContent = t('Терраса ', 'Terrace ') + deckSize + m2;
    amount.textContent = kit + ' ≈ ' + price;
    apply.hidden = same;
    undo.hidden = !previous;
    home.classList.toggle('brief-secondary', !same);
    const status = same ? t('В моей смете', 'In my estimate') : t('Пример расчёта', 'Example estimate');
    if (same) q('briefFeedback').textContent = t('Этот вариант уже в разделе «Мой дом».', 'This estimate is in My home.');
    return [t('Ориентир по площади ', 'Suggested floor area ') + range,
      [status, size, deck, amount.textContent].join(' · '), calc.deliverySummary?.(preview, lang)].filter(Boolean).join('\n');
  }

  function changeEstimate(restore) {
    const plan = H.get();
    if (restore && (!previous || JSON.stringify(plan) !== previous.after)) return;
    selecting = true;
    try {
      if (restore) {
        H.restore(previous.before);
        previous = null;
      } else {
        const {area, terrace} = proposal(plan);
        H.update({area, terrace, scope: 0});
        previous = {before: plan, after: JSON.stringify(H.get())};
      }
    } finally { selecting = false; }
    updateSummary();
    q('briefFeedback').textContent = restore ?
      t('Вернули прежнюю смету.', 'Previous estimate restored.') :
      t('Смета обновлена в разделе «Мой дом».', 'Estimate updated in My home.');
    (restore ? apply : undo).focus({preventScroll: true});
  }
  apply.onclick = () => changeEstimate(false);
  undo.onclick = () => changeEstimate(true);

  function updateSummary() {
    const list = groups.flatMap(selection);
    const details = groups.slice(1).flatMap(selection).map(i => i.summary).join(' · ');
    const wishes = selection(groups[0]).map(i => i.summary).join(', ');
    const summary = details || wishes;
    q('briefCount').textContent = list.length ? t('Выбрано ', 'Selected ') + list.length : '';
    q('briefSummary').textContent = summary;
    q('briefPriorities').hidden = !details || !wishes;
    q('briefPriorities').textContent = wishes;
    q('briefFeedback').textContent = '';
    q('briefManual').hidden = true;
    if (previous && previous.after !== JSON.stringify(H.get())) previous = null;
    home.classList.remove('brief-secondary');
    if (list.length) {
      const example = review ? showEstimate() : '';
      send.dataset.briefMessage = send.dataset.leadMessage = [
        t('Александр, хочу обсудить дом.', 'Alexander, I’d like to discuss a home.'), details, wishes, example
      ].filter(Boolean).join('\n');
    } else {
      delete send.dataset.briefMessage;
      delete send.dataset.leadMessage;
    }
    const current = groups[index];
    const recent = selection(current).find(item => item.id === currentKey) || selection(current)[0];
    const focus = review ? selection(groups[3])[0] || selection(groups[1])[0] || recent || list[0] : recent;
    const source = path(focus || current.options[0]);
    if (photo.getAttribute('src') !== source) {
      photo.onload = () => {
        if (!reduce.matches) photo.animate?.([{opacity: .55}, {opacity: 1}], {duration: 350});
      };
      photo.src = source;
    }
    const note = focus?.advice || current.intro;
    if (tip.textContent !== note) tip.textContent = note;
    step.hidden = review || index === groups.length - 1;
    step.textContent = t('Дальше', 'Continue');
    home.hidden = !review;
    next.hidden = review || !list.length;
    if (!review && !list.length && step.hidden) {
      step.hidden = false;
      step.textContent = t('К началу', 'Start again');
    }
    next.classList.toggle('primary9', step.hidden && !review);
    Array.from(tabs.children).forEach((b,i) => {
      press(b, !review && index === i);
      const set = selection(groups[i]);
      b.classList.toggle('filled', !!set.length);
      b.setAttribute('aria-label', [groups[i].label, ...set.map(item => item.name)].join(', '));
    });
    Array.from(choices.children).forEach((b,i) => press(b, selected(current, current.options[i])));
  }

  function persist(patch) {
    selecting = true;
    try {
      window.KBHome?.update({...patch, brief: {unsure: state.bedrooms === 0}});
    } finally { selecting = false; }
    updateSummary();
  }

  function pick(group, item) {
    includeDeck = null;
    const on = selected(group, item);
    if (group.key === 'wishes') {
      state.wishes = on ? state.wishes.filter(id => id !== item.id) : [...state.wishes, item.id];
      currentKey = state.wishes.at(-1);
    } else {
      state[group.key] = item.id;
      currentKey = item.id;
    }
    persist({[group.key]: state[group.key], scope: 0});
  }
  function paint(move = false) {
    const group = groups[index];
    choices.hidden = review;
    result.hidden = !review;
    back.hidden = reset.hidden = !review;
    title.textContent = review ? t('Ваши пожелания', 'Your home brief') : group.title;
    q('briefHint').textContent = review ? '' : group.hint;
    q('briefHint').hidden = review;
    choices.replaceChildren();
    if (!review) {
      choices.dataset.life = group.key;
      group.options.forEach(item => {
        const b = document.createElement('button');
        b.type = 'button';
        const art = document.createElement('img');
        art.src = path(item); art.alt = ''; art.loading = 'lazy'; art.decoding = 'async';
        const name = document.createElement('b');
        name.textContent = item.name;
        const tick = document.createElement('span');
        tick.setAttribute('aria-hidden', 'true');
        b.append(art,name,tick);
        b.onclick = () => pick(group, item);
        choices.append(b);
      });
    }
    updateSummary();
    if (move) {
      title.focus({preventScroll: true});
      const anchor = mobile.matches ? tabs : section;
      const box = anchor.getBoundingClientRect();
      if (box.top < 58 || box.top > innerHeight * .34) anchor.scrollIntoView({block: 'start', behavior: reduce.matches ? 'instant' : 'smooth'});
    }
  }

  groups.forEach((group, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = group.label;
    b.setAttribute('aria-controls', 'briefChoices');
    b.onclick = () => {
      index = i; review = false; currentKey = '';
      paint();
    };
    tabs.append(b);
  });
  step.onclick = () => {
    index = (index + 1) % groups.length;
    currentKey = ''; review = false; paint(true);
  };
  next.onclick = () => { review = true; paint(true); };
  back.onclick = () => { review = false; paint(true); };
  reset.onclick = () => {
    includeDeck = null;
    state = {purpose:'', bedrooms:null, style:'', wishes:[]};
    currentKey = ''; index = 0; review = false;
    persist({...state, bedrooms:0}); paint(true);
  };
  q('copyBrief').onclick = async () => {
    const draft = send.dataset.briefMessage;
    try {
      await navigator.clipboard.writeText(draft);
      q('briefFeedback').textContent = t('Скопировано', 'Copied');
    } catch {
      const input = q('briefManual');
      input.value = draft; input.hidden = false; input.focus(); input.select();
      q('briefFeedback').textContent = t('Скопируйте выделенный текст', 'Copy the selected text');
    }
  };
  function sync(refresh) {
    if (selecting) return;
    const incoming = read();
    if (refresh || previous && previous.after !== JSON.stringify(H.get())) includeDeck = null;
    if (!refresh && JSON.stringify(incoming) === JSON.stringify(state)) {
      if (review) updateSummary();
      return;
    }
    if (refresh) previous = null;
    state = incoming;
    if (refresh) {
      review = false;
      index = 0;
      currentKey = '';
    }
    if (!groups.some(group => selection(group).length)) review = false;
    paint();
  }
  window.addEventListener('kb:refresh', () => sync(true));
  window.addEventListener('kb:change', () => sync(false));
  sync(true);
})();
