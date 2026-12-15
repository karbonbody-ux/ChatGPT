/*
 * Разметка карточек и блоков проектов — общая для браузера и сборщика.
 * Сборщик (build.js) заранее вставляет карточки в HTML, чтобы поисковые роботы
 * видели каталог без выполнения JavaScript. Браузер использует те же функции
 * для фильтров каталога. Одна разметка — никаких расхождений.
 *
 * Два языка: у каждой функции последний параметр lang — 'ru' (по умолчанию) или 'en'.
 * Английские тексты проекта лежат в projects.json в поле "en": { name, summary, features }.
 */
(function (root) {
  const Calc = typeof module !== 'undefined' && module.exports ? require('./calc.js') : root.LadnyCalc;

  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (n, lang) => (lang === 'en' ? String(n) : String(n).replace('.', ','));
  const plural = (n, one, few, many) => (n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? few : many);
  const pluralEn = (n, one, other) => (n === 1 ? one : other);
  const TYPE_ORDER = { house: 0, bath: 1, carport: 2 };
  const TYPE_TEXT = { house: 'дом', bath: 'баня', carport: 'автопорт' };
  const TYPE_TITLE = { house: 'Каркасный дом', bath: 'Каркасная баня', carport: 'Автопорт' };
  const TYPE_TEXT_EN = { house: 'house', bath: 'bathhouse', carport: 'carport' };
  const TYPE_TITLE_EN = { house: 'Timber frame house', bath: 'Timber frame bathhouse', carport: 'Carport' };
  const typeText = (t, lang) => (lang === 'en' ? TYPE_TEXT_EN : TYPE_TEXT)[t];
  const typeTitle = (t, lang) => (lang === 'en' ? TYPE_TITLE_EN : TYPE_TITLE)[t];
  const m2 = (lang) => (lang === 'en' ? 'm²' : 'м²');

  /** Название, описание и состав проекта на нужном языке (если перевода нет — русский). */
  function loc(p, lang) {
    const t = (lang === 'en' && p.en) || {};
    return { name: t.name || p.name, summary: t.summary || p.summary, features: t.features || p.features };
  }

  const pageUrl = (p) => `proekt-${p.id}.html`;

  /* Фото проекта или место под фото. Когда появятся снимки, добавьте проекту
     в projects.json поле "photos": ["assets/img/имя.webp", ...]. */
  function photo(p, i, note, cls = '', lang) {
    const src = 'ideas/' + encodeURIComponent(p.id) + '.webp';
    const alt = `${typeTitle(p.type, lang)} ${loc(p, lang).name}, ${num(p.area, lang)} ${m2(lang)}: ${note.split(',')[0]}`;
    const prefix = (typeof document !== 'undefined' && document.body && document.body.dataset.root) || '';
    return src
      ? `<img class="ph-img ${cls}" src="${escapeHtml(prefix + src)}" alt="${lang === 'en' ? 'Exterior rendering of ' : 'Визуализация фасада «'}${escapeHtml(loc(p,lang).name)}${lang === 'en' ? '' : '»'}" loading="lazy">`
      : `<div class="ph ${i % 2 ? 'ph-birch' : 'ph-oak'} ${cls}" data-note="${escapeHtml(`${lang === 'en' ? 'Photo' : 'Фото'}: ${note}`)}" role="img" aria-label="${escapeHtml(alt)}"></div>`;
  }

  function specsLine(p, lang) {
    if (lang === 'en') {
      if (p.type === 'house') return `${num(p.area, lang)} m², ${p.bedrooms} ${pluralEn(p.bedrooms, 'bedroom', 'bedrooms')}, ${p.bathrooms} ${pluralEn(p.bathrooms, 'bathroom', 'bathrooms')}${p.terrace ? ', terrace' : ''}`;
      return `${num(p.area, lang)} m², ${TYPE_TEXT_EN[p.type] || ''}${p.terrace ? ' with terrace' : ''}`;
    }
    if (p.type === 'house') return `${num(p.area)} м², ${p.bedrooms} ${plural(p.bedrooms, 'спальня', 'спальни', 'спален')}, ${p.bathrooms} ${plural(p.bathrooms, 'санузел', 'санузла', 'санузлов')}${p.terrace ? ', терраса' : ''}`;
    return `${num(p.area)} м², ${TYPE_TEXT[p.type] || ''}${p.terrace ? ' с террасой' : ''}`;
  }
  const priceText = (p, lang) => (lang === 'en'
    ? (p.priceOnRequest ? 'price on request' : `from ${Calc.formatPrice(Calc.priceFrom(p), lang)}`)
    : (p.priceOnRequest ? 'цена по запросу' : `от ${Calc.formatRub(Calc.priceFrom(p))}`));

  function projectCard(p, lang) {
    if (typeof lang !== 'string') lang = 'ru'; // защита от вызова через list.map(projectCard)
    return `<a class="card" href="${pageUrl(p)}">
      ${photo(p, 0, lang === 'en' ? 'front view, 1600×1200' : 'фасад с участка, 1600×1200', 'card-photo', lang)}
      <div class="card-meta"><b>${escapeHtml(loc(p, lang).name)}</b><span>${priceText(p, lang)}</span></div>
      <p class="card-specs">${specsLine(p, lang)}</p>
    </a>`;
  }

  function sortProjects(list, by = 'area') {
    return [...list].sort((a, b) => (by === 'price'
      ? (a.priceOnRequest ? 1e12 : Calc.priceFrom(a)) - (b.priceOnRequest ? 1e12 : Calc.priceFrom(b))
      : (TYPE_ORDER[a.type] - TYPE_ORDER[b.type]) || a.area - b.area));
  }

  function kitPrices(p, lang) {
    return Object.entries(Calc.RATES.kit).map(([key, kit]) => {
      const r = Calc.calculate({ area: p.area, floors: p.floors, kit: key, terrace: p.terrace });
      return `<div><span>${Calc.label(kit, lang)}</span><strong>${Calc.formatPrice(r.total, lang)}</strong></div>`;
    }).join('');
  }

  const api = { escapeHtml, num, plural, pluralEn, TYPE_ORDER, TYPE_TEXT, TYPE_TITLE, TYPE_TEXT_EN, TYPE_TITLE_EN, typeText, typeTitle, loc, pageUrl, photo, specsLine, priceText, projectCard, sortProjects, kitPrices };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.LadnyRender = api;
})(typeof window !== 'undefined' ? window : globalThis);
