/*
 * Новицкий — скрипты сайта.
 * Без фреймворков: каждая функция ищет на странице «свои» элементы
 * по data-атрибутам и ничего не делает, если их нет. Поэтому один файл
 * подключён на всех страницах.
 */
(function () {
  'use strict';

  const Calc = window.LadnyCalc;
  // Язык страницы и путь к корню сайта (английские страницы лежат в /en/)
  const LANG = document.documentElement.lang === 'en' ? 'en' : 'ru';
  const ROOT = document.body.dataset.root || '';
  const TXT = {
    ru: {
      loadFail: 'Не удалось загрузить библиотеку идей. Обновите страницу.',
      none: 'Нет подходящих примеров. Измените фильтры или <button class="text-link" style="background:none;border:0;padding:0;font:inherit;cursor:pointer" data-open-lead data-lead-source="Библиотека идей без совпадений">обсудите свою идею с Александром</button>.',
      found: (n) => `${n} ${R.plural(n, 'идея', 'идеи', 'идей')}`,
      perM2: '₽/м²',
      perM2Total: (v) => `≈ ${v} за м² вместе с фундаментом`,
      defaultSource: 'Кнопка на сайте', siteSource: 'Сайт',
      badPhone: 'Проверьте номер: нужно 10 цифр после +7.',
      sending: 'Отправляем…', sent: 'Заявка отправлена. Перезвоним в течение рабочего дня.', send: 'Отправить заявку',
      noServer: 'Не удалось связаться с сервером. Проверьте соединение или позвоните Александру.',
      failed: (phone) => `Не удалось отправить заявку. Позвоните нам: ${phone}`,
      cookieText: 'Мы используем cookie и Яндекс Метрику, чтобы понять, какие страницы полезны посетителям. Метрика включится, только если вы согласитесь.',
      cookieMore: 'Подробнее', cookieYes: 'Согласен', cookieNo: 'Отказаться',
      added: 'Добавлено в корзину.', toCart: 'Оформить заказ', remove: 'Убрать', less: 'Меньше', more: 'Больше',
      pay: (sum) => `Оплатить ${sum}`, placeOrder: 'Оформить заказ', paying: 'Создаём платёж…',
      fillAll: 'Заполните все поля и отметьте обе галочки.', badEmail: 'Проверьте адрес почты: на него придёт чек.',
      orderFailed: (phone) => `Не удалось оформить заказ. Позвоните нам: ${phone}`,
      tooManyFiles: 'Можно прикрепить не больше 3 файлов.', bigFile: (n) => `Файл «${n}» больше 10 МБ. Уменьшите его или пришлите в Telegram.`,
      badFile: (n) => `Файл «${n}» не подходит: нужен JPG, PNG, HEIC или PDF.`, preparing: 'Готовим файлы…',
    },
    en: {
      loadFail: 'Could not load the idea library. Please reload the page.',
      none: 'No ideas match these filters. Change the filters or <button class="text-link" style="background:none;border:0;padding:0;font:inherit;cursor:pointer" data-open-lead data-lead-source="EN idea library, no match">discuss your idea with Alexander</button>.',
      found: (n) => `${n} ${n === 1 ? 'idea' : 'ideas'}`,
      perM2: '₽/m²',
      perM2Total: (v) => `≈ ${v} per m² including the foundation`,
      defaultSource: 'EN: site button', siteSource: 'EN: site',
      badPhone: 'Please check the number: a Russian number needs 10 digits after +7, an international one starts with + and the country code.',
      sending: 'Sending…', sent: 'Request sent. We will call you back within a working day.', send: 'Send request',
      noServer: 'The site is open without its server, so the request was not sent.',
      failed: (phone) => `Could not send the request. Please call us: ${phone}`,
      cookieText: 'We use cookies and Yandex Metrica to understand which pages help visitors. Metrica turns on only if you agree.',
      cookieMore: 'Details', cookieYes: 'Accept', cookieNo: 'Decline',
      added: 'Added to the cart.', toCart: 'Check out', remove: 'Remove', less: 'Fewer', more: 'More',
      pay: (sum) => `Pay ${sum}`, placeOrder: 'Place order', paying: 'Creating the payment…',
      fillAll: 'Please fill in all fields and tick both boxes.', badEmail: 'Please check your email address: the receipt is sent there.',
      orderFailed: (phone) => `Could not place the order. Please call us: ${phone}`,
      tooManyFiles: 'You can attach up to 3 files.', bigFile: (n) => `“${n}” is over 10 MB. Make it smaller or send it on Telegram.`,
      badFile: (n) => `“${n}” is not supported: use JPG, PNG, HEIC or PDF.`, preparing: 'Preparing files…',
    },
  }[LANG];
  const nf = new Intl.NumberFormat(LANG === 'en' ? 'en-US' : 'ru-RU');
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  
  /* ---------- Данные проектов ----------
     Сначала спрашиваем API сервера. Если сервера нет (например, сайт открыт
     как статика), берём тот же JSON-файл напрямую. */
  let projectsCache = null;
  async function getProjects() {
    if (projectsCache) return projectsCache;
    for (const url of [ROOT + 'assets/data/projects.json']) {
      try {
        const res = await fetch(url, { headers: { Accept: 'application/json' } });
        if (res.ok) return (projectsCache = await res.json());
      } catch (e) { /* пробуем следующий источник */ }
    }
    throw new Error('Не удалось загрузить библиотеку идей');
  }

  const R = window.LadnyRender;
  const { escapeHtml, projectCard, sortProjects } = R;

  /* ---------- Списки проектов (главная и каталог) ---------- */
  async function initProjectLists() {
    const grids = $$('[data-projects]');
    if (!grids.length) return;
    let projects;
    try { projects = $('#kbModels') ? JSON.parse($('#kbModels').textContent) : await getProjects(); }
    catch (e) { grids.forEach((g) => { g.innerHTML = `<p>${TXT.loadFail}</p>`; }); return; }

    grids.forEach((grid) => {
      if (grid.hasAttribute('data-filterable')) return initFilters(grid, projects);
      if (grid.hasAttribute('data-prerendered')) return; // карточки уже вставлены при сборке
      const limit = Number(grid.dataset.limit) || projects.length;
      grid.innerHTML = projects.slice(0, limit).map((p) => projectCard(p, LANG)).join('');
    });
  }

  function initFilters(grid, projects) {
    const form = $('[data-filters]');
    const count = $('[data-count]');
    const params = new URLSearchParams(location.search);
    // восстанавливаем фильтр из адреса — ссылкой на отфильтрованный каталог можно поделиться
    ['type', 'area', 'sort'].forEach((k) => {
      const v = params.get(k); if (v == null) return;
      const el = form.elements[k];
      if (el instanceof RadioNodeList) $$(`input[name="${k}"]`, form).forEach((r) => { r.checked = r.value === v; });
      else if (el) el.value = v;
    });

    function render() {
      const fd = new FormData(form);
      const type = fd.get('type');
      const [min, max] = (fd.get('area') || '0-9999').split('-').map(Number);
      const sort = fd.get('sort');
      const list = sortProjects(projects.filter((p) => (!type || p.type === type) && p.area >= min && p.area <= max), sort);
      grid.innerHTML = list.length
        ? list.map((p) => projectCard(p, LANG)).join('')
        : `<p>${TXT.none}</p>`;
      count.textContent = TXT.found(list.length);
      const q = new URLSearchParams();
      for (const [k, v] of fd) if (v && !(k === 'sort' && v === 'area')) q.set(k, v);
      history.replaceState(null, '', q.toString() ? `?${q}` : location.pathname);
    }
    form.addEventListener('change', render);
    render();
  }

  /* ---------- Цены за м² из калькулятора ---------- */
  function initRates() {
    $$('[data-rate]').forEach((el) => {
      const kit = Calc.RATES.kit[el.dataset.rate];
      if (kit) el.textContent = LANG === 'en' ? `$${Calc.usdPerM2(kit.perM2)}/m²` : `${nf.format(kit.perM2)} ${TXT.perM2}`;
    });
  }

  /* ---------- Разрез стены ---------- */
  function initWall() {
    const root = $('[data-wall]');
    if (!root) return;
    const svg = $('.wall-svg', root);
    const buttons = $$('[data-layer]', root);
    const text = $('[data-wall-text]', root);
    // границы слоёв на фото (в пикселях исходника 928×928) лежат в data-x кнопок
    svg.innerHTML = buttons.map((b, i) => {
      const [x0, x1] = b.dataset.x.split(',').map(Number);
      return `<rect data-i="${i}" x="${x0}" y="0" width="${x1 - x0}" height="928"/>`;
    }).join('');

    function select(i) {
      buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
      svg.classList.add('has-active');
      $$('rect[data-i]', svg).forEach((r) => r.classList.toggle('is-active', Number(r.dataset.i) === i));
      text.textContent = buttons[i].dataset.t;
    }
    buttons.forEach((b, i) => b.addEventListener('click', () => select(i)));
    svg.addEventListener('click', (e) => { const r = e.target.closest('rect[data-i]'); if (r) select(Number(r.dataset.i)); });
    select(4);
  }

  /* ---------- Калькулятор ---------- */
  let lastCalc = null;
  function initCalculator() {
    const form = $('[data-calc-form]');
    if (!form) return;
    // параметры можно передать в адресе: ceny.html?area=120&floors=2
    const q = new URLSearchParams(location.search);
    for (const [k, v] of q) {
      const el = form.elements[k];
      if (el instanceof RadioNodeList) $$(`input[name="${k}"]`, form).forEach((r) => { r.checked = r.value === v; });
      else if (el) el.value = v;
    }
    function update() {
      const data = Object.fromEntries(new FormData(form));
      form.elements.areaOut.value = data.area;
      form.elements.terraceOut.value = data.terrace;
      lastCalc = Calc.calculate(data, LANG);
      if (LANG === 'en') {
        // в долларах: каждую строку округляем, итог — сумма округлённых строк, чтобы цифры сходились
        const usd = lastCalc.lines.map((l) => Calc.toUsd(l.sum));
        const total = usd.reduce((a, b) => a + b, 0);
        $('[data-calc-lines]').innerHTML = lastCalc.lines.map((l, i) => `<li><span>${escapeHtml(l.label)}</span><span>${Calc.formatUsd(usd[i])}</span></li>`).join('');
        $('[data-calc-total]').textContent = Calc.formatUsd(total);
        $('[data-calc-perm2]').textContent = TXT.perM2Total(Calc.formatUsd(Math.round(total / lastCalc.params.area)));
      } else {
        $('[data-calc-lines]').innerHTML = lastCalc.lines.map((l) => `<li><span>${escapeHtml(l.label)}</span><span>${Calc.formatRub(l.sum)}</span></li>`).join('');
        $('[data-calc-total]').textContent = Calc.formatRub(lastCalc.total);
        $('[data-calc-perm2]').textContent = TXT.perM2Total(Calc.formatRub(lastCalc.perM2));
      }
    }
    form.addEventListener('input', update);
    update();
  }

  /* ---------- Модальное окно заявки ---------- */
  function initDialog() {
    const dialog = $('#lead-dialog');
    if (!dialog) return;
    const form = $('form', dialog);
    const notes = new Map();
    let previous = null;
    form.addEventListener('reset', () => {
      if (previous) notes.delete(previous.key);
      previous = null;
    });
    document.addEventListener('click', (e) => {
      const opener = e.target.closest('[data-open-lead]');
      if (opener) {
        e.preventDefault();
        const lead = {
          opener,
          title: opener.dataset.leadTitle,
          source: opener.dataset.leadSource || TXT.defaultSource,
          message: opener.dataset.leadMessage || '',
          calc: opener.dataset.leadCalc || ''
        };
        // Read the final selection after the button's own click handler has run.
        form.dispatchEvent(new CustomEvent('kb:lead-open', { detail: lead }));
        form.dataset.source = lead.source;
        form.dataset.attachCalc = opener.hasAttribute('data-attach-calc') ? '1' : '';
        form.dataset.calc = lead.calc;
        const field = form.elements.message;
        if (field) {
          if (previous) {
            if (field.value === previous.initial) notes.delete(previous.key);
            else notes.set(previous.key, field.value);
          }
          const key = lead.draftKey || JSON.stringify([lead.source, lead.message]);
          previous = {key, initial: lead.message};
          field.value = notes.get(key) ?? lead.message;
          field.setCustomValidity('');
        }
        form.querySelector('.form-status').textContent='';
        // заголовок окна можно задать у кнопки (например, на странице мерча), иначе стандартный
        const title = $('#lead-dialog-title', dialog);
        if (!title.dataset.default) title.dataset.default = title.textContent;
        title.textContent = lead.title || title.dataset.default;
        dialog.showModal();
        $('input[name="name"]', dialog).focus();
      }
      if (e.target.closest('[data-close-lead]') || e.target === dialog) dialog.close();
    });
  }

  /* ---------- Отправка заявок ---------- */
  function normalizePhone(raw) {
    let d = String(raw).replace(/\D/g, '');
    if (d.length === 11 && d[0] === '8') d = '7' + d.slice(1);
    if (d.length === 10) d = '7' + d;
    if (/^7\d{10}$/.test(d)) return '+' + d;
    // международный номер: + и от 10 до 15 цифр
    if (/^\s*\+/.test(String(raw)) && /^\d{10,15}$/.test(d)) return '+' + d;
    return null;
  }

  // Use a user-confirmed mail draft when there is no durable application server.
  const localized = (ru, en) => LANG === 'en' ? en : ru;
  function draft(status, subject, lines) {
    const email = 'i@nowitsky.ru';
    const title = localized('Новицкий · ', 'Nowitsky · ') + subject.replace(/[\r\n]/g,' ').slice(0,120);
    const body = lines.filter(Boolean).join('\r\n');
    const url = 'mailto:' + email + '?subject=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(body);
    status.replaceChildren();
    const contact = document.createElement('a');
    contact.href = 'mailto:' + email;
    contact.textContent = email;
    status.append(localized('Отправьте письмо в почтовом приложении. Если оно не открылось, напишите на ',
      'Send the draft from your email app. If it did not open, write to '), contact, '.');
    location.href = url;
  }

  function initLeadForms() {
    $$('[data-lead-form]').forEach((form) => {
      const status = $('.form-status', form);
      const phoneInput = form.elements.phone;
      const submit = $('button[type="submit"]', form);
      submit.textContent = localized('Открыть письмо', 'Open email draft');
      const hint = document.createElement('p');
      hint.className = 'muted';
      hint.textContent = localized('Проверьте и отправьте письмо на i@nowitsky.ru. Фото и планы можно приложить в почте.',
        'Review the draft and send it to i@nowitsky.ru. Attach photos or drawings in your mail app.');
      submit.before(hint);
      // Retain the file field in the DOM for the local cladding editor.
      const field = form.elements.files?.closest('label');
      if (field) field.style.display = 'none';
      phoneInput.addEventListener('input', () => phoneInput.removeAttribute('aria-invalid'));

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = $('button[type="submit"]', form);
        if (btn.disabled) return;
        status.className = 'form-status';
        const phone = normalizePhone(phoneInput.value);
        if (!phone) {
          phoneInput.setAttribute('aria-invalid', 'true');
          status.classList.add('is-error');
          status.textContent = TXT.badPhone;
          phoneInput.focus();
          return;
        }
        const payload = Object.fromEntries(new FormData(form));
        // The generated summary and the comment share the API's message limit.
        const message = form.elements.message;
        if (message && message.maxLength > 0 && payload.message?.length > message.maxLength) {
          const count = payload.message.length - message.maxLength;
          message.setCustomValidity(LANG === 'en'
            ? `Shorten your comment by ${count} characters to include your project details.`
            : `Чтобы приложить параметры проекта, сократите комментарий на ${count} зн.`);
          message.reportValidity();
          form.addEventListener('input', () => message.setCustomValidity(''), {once: true});
          return;
        }
        if (payload.website) return;
        const subject = form.dataset.source || payload.source || TXT.siteSource;
        const lines = [payload.name, phone, payload.project, payload.message];
        if (form.dataset.attachCalc && lastCalc && !payload.message) {
          lines.push(localized('Площадь дома, м² — ', 'Home size, m² — ') + lastCalc.params.area);
        }
        draft(status, subject, lines);
      });
    });
  }

  /* ---------- Меню на мобильных ---------- */
  function initNav() {
    const btn = $('.nav-toggle');
    const nav = $('#site-nav');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', String(open));
    });
  }

  function initHero() {
    const hero = $('.hero');
    if (hero) requestAnimationFrame(() => setTimeout(() => hero.classList.add('is-in'), 60));
  }

  /* Метрика получает только публичный путь и фиксированные имена целей.
     Первая рекламная кампания остаётся в этой вкладке и уходит лишь с заявкой. */
  const consentKey = 'cookie-consent', campaignKey = 'kb:utm:v1';
  const counted = new Set();
  let activeId = null, campaign = null;
  function canMeasure() {
    return activeId && navigator.onLine !== false && !location.hash.startsWith('#family=');
  }
  function goal(name, once = true) {
    if (!canMeasure() || (once && counted.has(name))) return;
    if (once) counted.add(name);
    try { window.ym(activeId, 'reachGoal', name); } catch { /* блокировка Метрики не влияет на форму */ }
  }
  function validCampaign(params) {
    const tags = {};
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term']) {
      const value = params.get(key);
      if (value && /^[\p{L}\p{N} ._~-]{1,72}$/u.test(value) && !/(?:\d[ ._-]*){7}|^[a-f\d-]{24,}$/i.test(value)) tags[key] = value;
    }
    return Object.keys(tags).length ? tags : null;
  }
  function watchJourney() {
    const actions = [
      ['#newHome6,a[href$="#quote12"],a[href$="#brief"]', 'new_home'],
      ['#details12[aria-expanded="false"]', 'estimate_details'],
      ['#quoteAsk12', 'estimate_contact'],
      ['a[href$="#renovate"]', 'existing_home'],
      ['a[href$="#capital"],a[href$="#about"],a[href$="about.html"]', 'meet_builder'],
      ['.service9 a[href],button[data-choose],a[data-service6]:not([data-service6="0"])', 'service_select'],
      ['#briefChoices button', 'brief_choice'],
      ['#briefNext', 'brief_result'],
      ['a[href$="years.html"],a[href$="years-life.html"],a[href$="game.html"],a[href$="postroy-dom.html"]', 'game_open'],
    ];
    document.addEventListener('click', (event) => {
      if (!canMeasure()) return;
      for (const [selector, name] of actions) if (event.target.closest(selector)) goal(name);
    }, true);
    document.addEventListener('focusin', (event) => {
      if (event.target.closest('[data-lead-form]') && event.target.name !== 'website') goal('lead_start');
    });
    const quote = $('#quote12');
    if (quote) {
      quote.addEventListener('input', e => {
        if(e.isTrusted && e.target.matches('input:valid,select')) goal('estimate_change');
      });
      quote.addEventListener('click', e => {
        if(e.isTrusted && e.target.closest('button[data-add]')) goal('estimate_change');
      });
    }
    // Встроенный расчёт и отдельная смета — одно событие при появлении суммы на экране.
    function watchTotal() {
      const total = $('#amount12, #bTotal, #sborka [data-g="total"]');
      if (!total || !window.IntersectionObserver) return;
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting && canMeasure()) {
          goal('estimate_view');
          observer.disconnect();
        }
      });
      observer.observe(total);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchTotal, { once: true });
    else watchTotal();
  }
  async function initCookies() {
    if (window.KBRead || location.protocol !== 'https:' || navigator.onLine === false ||
        /(^|\.)(localhost|local|test)$|^127\.|^\[::1\]$/.test(location.hostname) ||
        !document.body.dataset.page || /^(account|passport|admin|zakaz|404)$/.test(document.body.dataset.page) ||
        location.hash.startsWith('#family=')) return;
    // Фильтры каталога могут заменить строку запроса до ответа сервера.
    const landing = location.search;
    let id;
    try {
      const res = await fetch('/api/analytics-config', { credentials: 'omit', mode: 'same-origin', redirect: 'error', referrerPolicy: 'no-referrer' });
      if (!res.ok) return;
      id = (await res.json()).id;
    } catch { return; }
    if (!Number.isSafeInteger(id) || id <= 0) return;
    let started = false;
    function choose(value) {
      if (value !== 'yes') {
        campaign = null;
        try { sessionStorage.removeItem(campaignKey); } catch { /* нет хранилища */ }
        if (activeId) {
          activeId = null;
          try { window.ym(id, 'destruct'); } catch { /* счётчик недоступен */ }
        }
        return;
      }
      if (activeId || navigator.onLine === false || location.hash.startsWith('#family=')) return;
      activeId = id;
      try { campaign = validCampaign(new URLSearchParams(sessionStorage.getItem(campaignKey) || '')); } catch { /* нет хранилища */ }
      if (!campaign) {
        campaign = validCampaign(new URLSearchParams(landing));
        try { if (campaign) sessionStorage.setItem(campaignKey, new URLSearchParams(campaign).toString()); } catch { /* только эта страница */ }
      }
      if (!started) {
        started = true;
        watchJourney();
        if (!window.ym) {
          window.ym = function () { (window.ym.a ||= []).push(arguments); };
          window.ym.l = Date.now();
          const script = document.createElement('script');
          script.async = true;
          script.referrerPolicy = 'no-referrer';
          script.src = 'https://mc.yandex.ru/metrika/tag.js';
          document.head.appendChild(script);
        }
      }
      try {
        window.ym(id, 'init', { defer: true, webvisor: false, clickmap: false, trackLinks: false, trackHash: false, accurateTrackBounce: false, sendTitle: false, disableYtm: true });
        window.ym(id, 'hit', location.origin + location.pathname, { referer: location.origin + '/' });
      } catch { /* аналитика необязательна */ }
    }
    const bar = document.createElement('div');
    bar.className = 'cookie-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Cookie');
    bar.innerHTML = `<p>${TXT.cookieText} <a href="${ROOT}${LANG === 'en' ? 'en/' : ''}privacy.html#cookie">${TXT.cookieMore}</a></p>
      <div class="cookie-actions"><button type="button" class="btn" data-cookie="yes">${TXT.cookieYes}</button><button type="button" class="btn btn-ghost" data-cookie="no">${TXT.cookieNo}</button></div>`;
    bar.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-cookie]');
      if (!b) return;
      try { localStorage.setItem(consentKey, b.dataset.cookie); } catch { /* без запоминания */ }
      bar.remove();
      choose(b.dataset.cookie);
    });
    function showBar() {
      document.body.appendChild(bar);
    }
    const section = $('#cookie');
    if (section) {
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'btn';
      edit.textContent = LANG === 'en' ? 'Change cookie settings' : 'Изменить выбор';
      edit.onclick = () => { showBar(); $('button', bar).focus(); };
      section.after(edit);
    }
    function syncConsent() {
      let value;
      try { value = localStorage.getItem(consentKey); } catch { /* спросим ещё раз */ }
      choose(value);
      if (value === 'yes' || value === 'no') bar.remove();
      else showBar();
    }
    window.addEventListener('storage', (event) => {
      if (event.key === consentKey || event.key === null) syncConsent();
    });
    window.addEventListener('pageshow', (event) => { if (event.persisted) syncConsent(); });
    syncConsent();
  }

  /* ---------- Корзина мерча ----------
     Хранится только в этом браузере (localStorage). Цены и суммы сервер всё равно пересчитывает сам. */
  const CART_KEY = 'merch-cart';
  const Cart = {
    get() {
      try { const v = JSON.parse(localStorage.getItem(CART_KEY) || '[]'); return Array.isArray(v) ? v : []; }
      catch (e) { return []; }
    },
    set(items) {
      try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch (e) { /* браузер не даёт сохранить */ }
      updateCartLink();
    },
    add(id, size) {
      const items = Cart.get();
      const max = Calc.RATES.merch.maxQty;
      const same = items.find((x) => x.id === id && (x.size || '') === (size || ''));
      if (same) same.qty = Math.min(max, same.qty + 1); else items.push({ id, size: size || '', qty: 1 });
      Cart.set(items);
    },
  };
  // Цена для показа: на русском рубли, на английском доллары и в скобках рубли (платят в рублях)
  const merchPrice = (rub) => (LANG === 'en' ? `${Calc.formatPrice(rub, 'en')} (${Calc.formatRub(rub, 'en')})` : Calc.formatRub(rub));

  function updateCartLink() {
    const count = Cart.get().reduce((n, x) => n + (Number(x.qty) || 0), 0);
    $$('[data-cart-link]').forEach((a) => {
      a.hidden = count === 0;
      const c = $('[data-cart-count]', a);
      if (c) c.textContent = count;
    });
  }

  function initAddToCart() {
    $$('[data-add-to-cart]').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        Cart.add(form.dataset.addToCart, form.elements.size ? form.elements.size.value : '');
        const status = $('.form-status', form);
        status.className = 'form-status is-ok';
        status.innerHTML = `${TXT.added} <a href="cart.html">${TXT.toCart}</a>`;
      });
    });
  }

  function initCart() {
    const root = $('[data-cart]');
    if (!root) return;
    const list = $('[data-cart-list]', root);
    const form = $('[data-order-form]', root);
    const submit = $('[data-order-submit]', form);
    const status = $('.form-status', form);

    function render() {
      const res = Calc.merchCart(Cart.get(), LANG);
      const items = res.error ? [] : res.lines;
      if (res.error && Cart.get().length) Cart.set([]); // в корзине мусор или вещь пропала из каталога
      $('[data-cart-empty]', root).hidden = items.length > 0;
      $('[data-cart-total-row]', root).hidden = !items.length;
      form.hidden = !items.length;
      list.innerHTML = items.map((l, i) => `<li class="cart-line">
          <span class="cart-name">${escapeHtml(l.name)}<small>${merchPrice(l.price)}</small></span>
          <span class="cart-qty">
            <button type="button" data-qty="-1" data-i="${i}" aria-label="${TXT.less}">−</button>
            <output aria-live="polite">${l.qty}</output>
            <button type="button" data-qty="1" data-i="${i}" aria-label="${TXT.more}">+</button>
          </span>
          <strong class="cart-sum">${merchPrice(l.sum)}</strong>
          <button type="button" class="text-link cart-remove" data-remove="${i}">${TXT.remove}</button>
        </li>`).join('');
      if (items.length) {
        $('[data-cart-total]', root).textContent = merchPrice(res.total);
        submit.textContent = localized('Запросить счёт по почте', 'Request an invoice by email');
      }
    }

    list.addEventListener('click', (e) => {
      const items = Cart.get();
      const q = e.target.closest('[data-qty]');
      const r = e.target.closest('[data-remove]');
      if (q) {
        const it = items[Number(q.dataset.i)];
        it.qty = Math.max(1, Math.min(Calc.RATES.merch.maxQty, it.qty + Number(q.dataset.qty)));
      } else if (r) items.splice(Number(r.dataset.remove), 1);
      else return;
      Cart.set(items);
      render();
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (submit.disabled) return;
      status.className = 'form-status';
      const cart = Calc.merchCart(Cart.get(), LANG);
      if (cart.error || !cart.lines.length) return;
      draft(status, localized('Заказ мерча', 'Merch order'), [
        localized('Хочу уточнить наличие и получить счёт.', 'Please confirm availability and send an invoice.'),
        ...cart.lines.map(item => item.name + ' × ' + item.qty),
        localized('Итого без доставки — ', 'Subtotal before delivery — ') + Calc.formatRub(cart.total, LANG)
      ]);
    });
    render();
  }

  function initOrderResult() {
    const root = $('[data-order-result]');
    if (!root) return;
    const q = new URLSearchParams(location.search);
    const status = ['success', 'fail', 'manual'].includes(q.get('status')) ? q.get('status') : 'manual';
    // варианты лежат в <template>, на странице остаётся один заголовок
    $('[data-order-slot]', root).append($(`template[data-result="${status}"]`, root).content.cloneNode(true));
    $$('[data-order-id]', root).forEach((el) => { el.textContent = q.get('order') || '—'; });
    // A query string alone is not proof of payment.
  }

  // Конструктор: если его скрипт не загрузился или упал, показываем причину в окне сцены
  const nogl = $('[data-builder-nogl]');
  if (nogl) {
    window.addEventListener('error', (e) => {
      if (!nogl.hidden) return;
      nogl.hidden = false;
      nogl.textContent = (LANG === 'en' ? 'The 3D view could not start: ' : 'Не удалось запустить 3D: ') + (e.message || (e.target && e.target.src) || 'unknown');
    }, true);
  }

  initNav();
  initHero();
  initAddToCart();
  initCart();
  initOrderResult();
  updateCartLink();
  initCookies();
  initRates();
  initWall();
  initCalculator();
  initDialog();
  initLeadForms();
  initProjectLists();
})();
