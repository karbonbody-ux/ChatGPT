/*
 * Калькулятор стоимости дома.
 *
 * Этот файл используется В ДВУХ местах:
 *   1) в браузере — чтобы посетитель сразу видел цену, пока двигает ползунки;
 *   2) на сервере (server/server.js) — чтобы пересчитать цену заново, когда
 *      приходит заявка. Браузеру нельзя доверять: любой может отправить
 *      в форму «total: 1 рубль». Поэтому сервер всегда считает сам.
 *
 * Все цены — в одном объекте RATES. Поменяли цену здесь — она поменялась
 * и на сайте, и в заявках.
 */
(function (root) {
  /* Цены декабря 2026 года. Расчёт себестоимости по материалам — в smeta/README.
     Материалы: доска 12% строганая АВ, Rockwool Лайт Баттс Скандик 200 мм,
     OSB-3 по всему каркасу, мембраны и пароизоляция Tyvek, ленты Siga/Tectis/Tyvek,
     сетки Tectis, фальцевая кровля Кликфальц Pro 0,5. Наценка компании 30%. */
  const RATES = {
    // Цена за м² площади дома (без фундамента) в зависимости от комплектации
    kit: {
      shell:    { label: 'Тёплый контур',  en: 'Weather-tight shell', perM2: 47500 },
      finish:   { label: 'Под чистовую',   en: 'Ready for finishing', perM2: 64500 },
      turnkey:  { label: 'Под ключ',       en: 'Turnkey',            perM2: 94500 },
    },
    // Фундамент считаем от площади пятна застройки (первого этажа)
    foundation: {
      screw: { label: 'Винтовые сваи',          en: 'Screw piles',                perM2: 3000 },
      tape:  { label: 'Мелкозаглублённая лента', en: 'Shallow strip foundation',   perM2: 8500 },
      slab:  { label: 'Утеплённая плита (УШП)', en: 'Insulated slab (Swedish slab)', perM2: 10500 },
    },
    // Фальц входит в базовую цену; доплата за двойной стоячий фальц — от площади кровли
    roofing: {
      seam:   { label: 'Кликфальц Pro', en: 'Click-lock standing seam', perM2: 0 },
      double: { label: 'Двойной стоячий фальц', en: 'Double-lock standing seam', perM2: 1500 },
    },
    // Сколько м² дома приходится на 1 м² пятна застройки
    floors: {
      1:   { label: 'Один этаж',      en: 'One storey',  footprintDivider: 1,   discount: 1 },
      1.5: { label: 'С мансардой',    en: 'With attic',  footprintDivider: 1.6, discount: 0.96 },
      2:   { label: 'Два этажа',      en: 'Two storeys', footprintDivider: 2,   discount: 0.93 },
    },
    terracePerM2: 12000,
    sauna: 70000,           // парная 2×2 с печкой в доме
    roofAreaFactor: 1.55,    // площадь кровли ≈ пятно × 1.55 (свесы и уклон 30°)
    freeDeliveryKm: 30,
    deliveryPerKm: 180,
    // Курс для английской версии сайта: цены там показываются в долларах.
    // Обновляйте вручную по курсу ЦБ РФ (cbr.ru). Договор всё равно заключается в рублях.
    usd: { rate: 82.79, date: '12 December 2026' },
    /* Игровой расчёт на странице «Цены»: дом собирается из компонентов разной редкости.
       Слоты kit, foundation, roofing, terrace, sauna берут цены из объектов выше.
       Слоты с options — улучшения со своими ценами. estimate: true — цена примерная, Александр её ещё не подтвердил.
       price: perM2 — за м² дома, fixed — за всё. stats — очки к шкалам «Тепло», «Надёжность», «Комфорт».
       needs: 'finish' — слот открывается только с комплектацией «Под чистовую» или «Под ключ». */
    tiers: {
      common:    { label: 'Простой',     en: 'Common' },
      rare:      { label: 'Редкий',      en: 'Rare' },
      epic:      { label: 'Эпический',   en: 'Epic' },
      legendary: { label: 'Легендарный', en: 'Legendary' },
    },
    game: [
      { slot: 'kit', label: 'Комплектация', en: 'Specification', from: 'kit', options: {
        shell:   { tier: 'common', stats: [1, 2, 0], note: 'Коробка с утеплением, окнами и фасадом. Внутри — работа для вас.', noteEn: 'An insulated shell with windows and facade. The inside is yours to do.' },
        finish:  { tier: 'rare',   stats: [3, 2, 3], note: 'Электрика, вода, отопление и черновая отделка. Остаётся выбрать обои.', noteEn: 'Electrics, water, heating and rough finishing. Choose the wallpaper and move in.' },
        turnkey: { tier: 'epic',   stats: [3, 2, 6], note: 'Чистовая отделка, двери и сантехника. Заезжаете с чемоданом.', noteEn: 'Final finishing, doors and plumbing. Move in with a suitcase.' },
      } },
      { slot: 'foundation', label: 'Фундамент', en: 'Foundation', from: 'foundation', options: {
        screw: { tier: 'common', stats: [0, 3, 0], note: 'Ставится за день, подходит для большинства участков.', noteEn: 'Installed in a day, suits most plots.' },
        tape:  { tier: 'rare',   stats: [1, 4, 0], note: 'Для участков с перепадом и тяжёлой отделки.', noteEn: 'For sloping plots and heavy finishes.' },
        slab:  { tier: 'epic',   stats: [3, 5, 2], note: 'Утеплённая плита: тёплый пол прямо в фундаменте.', noteEn: 'Insulated slab with underfloor heating built in.' },
      } },
      { slot: 'insulation', label: 'Утепление стен', en: 'Wall insulation', options: {
        w200: { label: 'Каменная вата 200 мм', en: 'Stone wool 200 mm', tier: 'common', price: { perM2: 0 }, stats: [3, 0, 1], note: 'Норма для Поволжья. Входит в цену.', noteEn: 'The standard for the Volga region. Included.' },
        w250: { label: '250 мм с перекрёстным слоем', en: '250 mm with a cross layer', tier: 'rare', price: { perM2: 1800 }, estimate: true, stats: [5, 0, 1], note: 'Перекрёстный слой закрывает мостики холода по стойкам.', noteEn: 'The cross layer closes cold bridges along the studs.' },
        w300: { label: '300 мм, тёплый контур без мостиков', en: '300 mm, no thermal bridges', tier: 'epic', price: { perM2: 3900 }, estimate: true, stats: [7, 0, 2], note: 'Счёт за отопление заметно меньше. Близко к пассивному дому.', noteEn: 'Much lower heating bills. Close to a passive house.' },
      } },
      { slot: 'windows', label: 'Окна', en: 'Windows', options: {
        pvc70:  { label: 'ПВХ 70 мм, двухкамерный', en: 'PVC 70 mm, double glazed', tier: 'common', price: { perM2: 0 }, stats: [1, 1, 1], note: 'Входят в цену.', noteEn: 'Included.' },
        pvc82:  { label: 'ПВХ 82 мм, энергосберегающие', en: 'PVC 82 mm, energy saving', tier: 'rare', price: { perM2: 1400 }, estimate: true, stats: [2, 1, 2], note: 'Тише и теплее, стекло с напылением.', noteEn: 'Quieter and warmer, coated glass.' },
        wood:   { label: 'Деревянные евроокна', en: 'Timber windows', tier: 'epic', price: { perM2: 4200 }, estimate: true, stats: [2, 1, 4], note: 'Клеёный брус, дерево снаружи и внутри.', noteEn: 'Laminated timber, wood inside and out.' },
        panorama: { label: 'Панорамное остекление гостиной', en: 'Panoramic living room glazing', tier: 'legendary', price: { fixed: 380000 }, estimate: true, stats: [1, 1, 7], note: 'Стена из стекла в пол на участок.', noteEn: 'A floor-to-ceiling glass wall facing the plot.' },
      } },
      { slot: 'facade', label: 'Фасад', en: 'Facade', options: {
        pine:   { label: 'Имитация бруса, сосна', en: 'Pine log-look boards', tier: 'common', price: { perM2: 0 }, stats: [0, 1, 1], note: 'Входит в цену. Красится в любой цвет.', noteEn: 'Included. Can be painted any colour.' },
        larch:  { label: 'Планкен из лиственницы', en: 'Larch cladding', tier: 'rare', price: { perM2: 2600 }, estimate: true, stats: [0, 3, 2], note: 'Не боится влаги, стареет красиво.', noteEn: 'Resists moisture and ages beautifully.' },
        thermo: { label: 'Термодоска', en: 'Thermo-treated boards', tier: 'epic', price: { perM2: 4300 }, estimate: true, stats: [0, 4, 3], note: 'Обожжённая паром доска: не гниёт и не ведёт.', noteEn: 'Steam-treated boards that do not rot or warp.' },
        charred: { label: 'Обожжённая доска (яки-суги)', en: 'Charred timber (yakisugi)', tier: 'legendary', price: { perM2: 5600 }, estimate: true, stats: [0, 5, 4], note: 'Японская техника: обжиг защищает дерево десятилетиями.', noteEn: 'A Japanese technique: charring protects the wood for decades.' },
      } },
      { slot: 'roofing', label: 'Кровля', en: 'Roof', from: 'roofing', options: {
        seam:   { tier: 'common', stats: [0, 3, 1], note: 'Фальцевая кровля. Входит в цену.', noteEn: 'Standing seam roof. Included.' },
        double: { tier: 'rare',   stats: [0, 5, 1], note: 'Двойной замок: для пологих крыш и снежных зим.', noteEn: 'A double lock for low pitches and snowy winters.' },
      } },
      { slot: 'heating', label: 'Отопление', en: 'Heating', needs: 'finish', options: {
        radiators: { label: 'Котёл и радиаторы', en: 'Boiler and radiators', tier: 'common', price: { perM2: 0 }, stats: [2, 0, 1], note: 'Входит в комплектацию.', noteEn: 'Included in the specification.' },
        floor:     { label: 'Тёплый пол во всём доме', en: 'Underfloor heating throughout', tier: 'rare', price: { perM2: 1600 }, estimate: true, stats: [3, 0, 3], note: 'Ровное тепло, никаких батарей под окнами.', noteEn: 'Even warmth, no radiators under the windows.' },
        heatpump:  { label: 'Тепловой насос воздух–вода', en: 'Air-to-water heat pump', tier: 'epic', price: { fixed: 690000 }, estimate: true, stats: [4, 0, 3], note: 'Отопление в 3–4 раза дешевле, чем от электрокотла.', noteEn: 'Heating 3–4 times cheaper than an electric boiler.' },
        ground:    { label: 'Геотермальный насос', en: 'Ground source heat pump', tier: 'legendary', price: { fixed: 1450000 }, estimate: true, stats: [5, 1, 4], note: 'Тепло из-под земли, работает в любой мороз.', noteEn: 'Heat from the ground, works in any frost.' },
      } },
      { slot: 'air', label: 'Вентиляция', en: 'Ventilation', needs: 'finish', options: {
        natural: { label: 'Естественная', en: 'Natural', tier: 'common', price: { fixed: 0 }, stats: [0, 0, 1], note: 'Каналы и приточные клапаны. Входит в цену.', noteEn: 'Ducts and supply vents. Included.' },
        exhaust: { label: 'Вытяжка в санузлах и на кухне', en: 'Extraction in bathrooms and kitchen', tier: 'rare', price: { fixed: 60000 }, estimate: true, stats: [0, 1, 2], note: 'Влага не копится, окна не потеют.', noteEn: 'No damp build-up, no misted windows.' },
        recovery: { label: 'Приточно-вытяжная с рекуперацией', en: 'Heat recovery ventilation', tier: 'epic', price: { fixed: 310000 }, estimate: true, stats: [2, 1, 4], note: 'Свежий воздух без потери тепла.', noteEn: 'Fresh air without losing heat.' },
      } },
      { slot: 'smart', label: 'Электрика и энергия', en: 'Electrics and energy', needs: 'finish', options: {
        basic: { label: 'Щит и проводка по схеме', en: 'Panel and wiring to plan', tier: 'common', price: { fixed: 0 }, stats: [0, 2, 1], note: 'Делает сам Александр. Входит в цену.', noteEn: 'Done by Alexander himself. Included.' },
        smart: { label: 'Умный дом: свет и тепло с телефона', en: 'Smart home: lights and heat from your phone', tier: 'rare', price: { fixed: 120000 }, estimate: true, stats: [1, 0, 3], note: 'Управление и датчики протечки.', noteEn: 'Remote control and leak sensors.' },
        solar: { label: 'Солнечные панели 5 кВт', en: 'Solar panels, 5 kW', tier: 'legendary', price: { fixed: 520000 }, estimate: true, stats: [2, 1, 3], note: 'Часть электричества дом делает сам.', noteEn: 'The house makes part of its own power.' },
      } },
      { slot: 'terrace', label: 'Терраса', en: 'Terrace', from: 'terrace', options: {
        0:  { tier: 'common', stats: [0, 0, 0], label: 'Без террасы', en: 'No terrace', note: 'Можно пристроить позже.', noteEn: 'Can be added later.' },
        12: { tier: 'rare',   stats: [0, 0, 2], label: 'Терраса 12 м²', en: 'Terrace 12 m²', note: 'Стол на шестерых и мангал.', noteEn: 'A table for six and a grill.' },
        24: { tier: 'epic',   stats: [0, 0, 4], label: 'Терраса 24 м²', en: 'Terrace 24 m²', note: 'Летняя гостиная вдоль фасада.', noteEn: 'A summer living room along the facade.' },
        36: { tier: 'legendary', stats: [0, 0, 5], label: 'Терраса 36 м² вокруг дома', en: 'Terrace 36 m² around the house', note: 'Обходная терраса с двух сторон.', noteEn: 'A wraparound terrace on two sides.' },
      } },
      { slot: 'sauna', label: 'Парная', en: 'Steam room', from: 'sauna', options: {
        0: { tier: 'common', stats: [0, 0, 0], label: 'Без парной', en: 'No steam room', note: 'Баню можно поставить отдельно.', noteEn: 'A separate bathhouse is possible.' },
        1: { tier: 'epic', stats: [1, 0, 4], label: 'Парная 2×2 с печкой', en: 'Steam room 2×2 with stove', note: 'Прямо в доме, рядом с санузлом.', noteEn: 'Inside the house, next to the bathroom.' },
      } },
    ],
    // Мерч: цены в рублях за штуку. Оплата всегда в рублях, на английской версии доллары показываются только для справки.
    merch: {
      sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'],
      maxQty: 10,
      items: {
        tshirt: { label: 'Футболка',              en: 'T-shirt', price: 2500, sized: true },
        hoodie: { label: 'Толстовка с капюшоном', en: 'Hoodie',  price: 5500, sized: true },
        cap:    { label: 'Бейсболка',             en: 'Cap',     price: 2500, sized: false },
      },
    },
  };

  // The route can be longer than the range covered by the kilometre rate.
  const LIMITS = { areaMin: 30, areaMax: 300, terraceMax: 60, deliveryKmMax: 500, distanceMax: 15000 };
  const regions = {
    ul: {label:'Ульяновск и область', en:'Ulyanovsk and region'},
    msk: {label:'Москва и Подмосковье', en:'Moscow and region'},
    other: {label:'Другой регион', en:'Another region'}
  };

  function clamp(n, min, max) {
    n = Number(n);
    if (!Number.isFinite(n)) return min;
    return Math.min(max, Math.max(min, n));
  }

  /** Приводит произвольный ввод к допустимым значениям. */
  function normalize(input) {
    input = input || {};
    const pick = (obj, key, fallback) => (Object.prototype.hasOwnProperty.call(obj, key) ? key : fallback);
    const region = ['ul','msk','other'].includes(input.region) ? input.region : '';
    return {
      area:       Math.round(clamp(input.area, LIMITS.areaMin, LIMITS.areaMax)),
      floors:     pick(RATES.floors, String(input.floors), '1'),
      kit:        pick(RATES.kit, input.kit, 'finish'),
      foundation: pick(RATES.foundation, input.foundation, 'screw'),
      roofing:    pick(RATES.roofing, input.roofing, 'seam'),
      terrace:    Math.round(clamp(input.terrace || 0, 0, LIMITS.terraceMax)),
      region,
      distance:   region === 'msk' ? 0 : Math.round(clamp(input.distance || 0, 0, LIMITS.distanceMax)),
      sauna:      input.sauna === true || input.sauna === 1 || input.sauna === '1' || input.sauna === 'on',
      upgrades:   normalizeUpgrades(input.upgrades, input.kit),
    };
  }

  /** Улучшения игрового расчёта: только известные слоты и варианты; закрытые слоты сбрасываются. */
  function normalizeUpgrades(raw, kit) {
    const out = {};
    if (!raw || typeof raw !== 'object') return out;
    const open = Object.prototype.hasOwnProperty.call(RATES.kit, kit) && kit !== 'shell';
    for (const s of RATES.game) {
      if (s.from || !Object.prototype.hasOwnProperty.call(raw, s.slot)) continue;
      if (s.needs && !open) continue;
      const id = String(raw[s.slot]);
      if (Object.prototype.hasOwnProperty.call(s.options, id)) out[s.slot] = id;
    }
    return out;
  }

  /** Цена варианта улучшения для дома площадью area. */
  function upgradePrice(opt, area) {
    if (!opt.price) return 0;
    return (opt.price.perM2 || 0) * area + (opt.price.fixed || 0);
  }

  // Подпись на нужном языке: русская в label, английская в en
  const L = (item, lang) => (lang === 'en' && item.en ? item.en : item.label);

  function regionLabel(region, lang) {
    return Object.prototype.hasOwnProperty.call(regions, region) ? L(regions[region], lang) : '';
  }

  function deliveryNote(p, lang) {
    const individual = p.region === 'msk' || p.distance > LIMITS.deliveryKmMax || (p.region === 'other' && !Number(p.distance));
    if (!individual) return '';
    return lang === 'en'
      ? 'We quote transport and crew accommodation separately for your site.'
      : 'Логистику и проживание бригады рассчитаем отдельно для вашего участка.';
  }

  function deliverySummary(p, lang) {
    const km = p.region !== 'msk' && p.distance > 0
      ? (lang === 'en' ? p.distance + ' km from Ulyanovsk' : p.distance + ' км от Ульяновска') : '';
    return [regionLabel(p.region, lang), km, deliveryNote(p, lang)].filter(Boolean).join(' · ');
  }

  /** Главная функция: параметры → смета по строкам и итог. lang: 'ru' (по умолчанию) или 'en'. */
  function calculate(rawInput, lang) {
    const en = lang === 'en';
    const p = normalize(rawInput);
    const fl = RATES.floors[p.floors];
    const kit = RATES.kit[p.kit];
    const footprint = p.area / fl.footprintDivider;
    const roofArea = footprint * RATES.roofAreaFactor;
    const fnd = RATES.foundation[p.foundation];
    const roof = RATES.roofing[p.roofing];

    const lines = [
      { label: en ? `House, “${L(kit, lang)}”, ${p.area} m²` : `Дом, «${kit.label}», ${p.area} м²`, sum: p.area * kit.perM2 * fl.discount },
      { label: en ? `Foundation: ${L(fnd, lang).toLowerCase()}` : `Фундамент: ${fnd.label.toLowerCase()}`, sum: footprint * fnd.perM2 },
    ];
    const roofExtra = roofArea * roof.perM2;
    if (roofExtra > 0) lines.push({ label: en ? `Roofing: ${L(roof, lang).toLowerCase()}` : `Кровля: ${roof.label.toLowerCase()}`, sum: roofExtra });
    if (p.terrace > 0) lines.push({ label: en ? `Terrace ${p.terrace} m²` : `Терраса ${p.terrace} м²`, sum: p.terrace * RATES.terracePerM2 });
    if (p.sauna) lines.push({ label: en ? 'Steam room 2×2 m with stove' : 'Парная 2×2 с печкой', sum: RATES.sauna });
    for (const s of RATES.game) {
      if (s.from || !p.upgrades[s.slot]) continue;
      const opt = s.options[p.upgrades[s.slot]];
      const sum = upgradePrice(opt, p.area);
      if (sum > 0) lines.push({ label: `${L(s, lang)}: ${L(opt, lang).toLowerCase()}${opt.estimate ? (en ? ' (approx.)' : ' (примерно)') : ''}`, sum, estimate: !!opt.estimate });
    }
    const note = deliveryNote(p, lang);
    const km = note ? 0 : Math.max(0, p.distance - RATES.freeDeliveryKm);
    if (km > 0) lines.push({ label: en ? `Crew and materials delivery, +${km} km` : `Доставка бригады и материалов, +${km} км`, sum: km * RATES.deliveryPerKm });

    lines.forEach((l) => { l.sum = Math.round(l.sum / 1000) * 1000; });
    const total = lines.reduce((s, l) => s + l.sum, 0);
    return { params: p, lines, total, perM2: Math.round(total / p.area), deliveryNote: note };
  }

  /** Цена «от» для карточки проекта (тёплый контур, сваи). */
  function priceFrom(project) {
    return calculate({ area: project.area, floors: project.floors, kit: 'shell', foundation: 'screw', terrace: project.terrace }).total;
  }

  function formatRub(n, lang) {
    return new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'ru-RU').format(n) + ' ₽';
  }

  // Доллары для английской версии: суммы округляем до $10, цену за м² — до $1
  const toUsd = (rub) => Math.round(rub / RATES.usd.rate / 10) * 10;
  const usdPerM2 = (rub) => Math.round(rub / RATES.usd.rate);
  const formatUsd = (usd) => '$' + new Intl.NumberFormat('en-US').format(usd);
  /** Цена для показа: на русском — рубли, на английском — доллары по курсу из RATES.usd */
  const formatPrice = (rub, lang) => (lang === 'en' ? formatUsd(toUsd(rub)) : formatRub(rub));
  const usdNote = () => `Prices are in US dollars at the Bank of Russia rate of ${RATES.usd.rate} ₽ per $1 on ${RATES.usd.date}. The contract is signed in roubles.`;

  /**
   * Проверяет корзину мерча и считает сумму по ценам из RATES, а не по тому, что прислал браузер.
   * На входе [{ id, size, qty }], на выходе { lines, total } или { error }.
   */
  function merchCart(items, lang) {
    const M = RATES.merch;
    if (!Array.isArray(items) || !items.length) return { error: 'empty' };
    const lines = [];
    for (const raw of items.slice(0, 20)) {
      const item = M.items[raw && raw.id];
      if (!item) return { error: 'item' };
      const size = item.sized ? String(raw.size || '') : '';
      if (item.sized && !M.sizes.includes(size)) return { error: 'size' };
      const qty = Math.floor(Number(raw.qty));
      if (!(qty >= 1 && qty <= M.maxQty)) return { error: 'qty' };
      const name = L(item, lang) + (size ? `, ${size}` : '');
      lines.push({ id: raw.id, size, qty, name, price: item.price, sum: item.price * qty });
    }
    return { lines, total: lines.reduce((s, l) => s + l.sum, 0) };
  }

  const api = { RATES, merchCart, upgradePrice, LIMITS, normalize, calculate, regionLabel, deliveryNote, deliverySummary, priceFrom, formatRub, formatPrice, formatUsd, toUsd, usdPerM2, usdNote, label: L };

  // Работает и в Node.js (require), и в браузере (window.LadnyCalc)
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LadnyCalc = api;
})(typeof window !== 'undefined' ? window : globalThis);
