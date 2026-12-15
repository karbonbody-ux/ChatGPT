/*
 * Игра «Построй дом»: интерфейс. Данные — build-game-data.js, рисунки — build-game-pixels.js.
 * Восемь этапов, ошибки проявляются после «зимы», итог можно отправить ссылкой или в заявке.
 */
(function () {
  const root = document.querySelector('[data-build-game]');
  const G = window.BuildGame, X = window.BuildGamePixels;
  if (!root || !G || !X) return;

  const en = document.documentElement.lang === 'en';
  const L = (o, k) => (en ? o[k + 'En'] : o[k]);
  const T = en ? {
    hello: 'Hi, I am Alexander. Let us build a frame house together: eight steps, three options each. Pick the way you would do it. Winter will show who was right.',
    start: 'Start building', step: 'Step', of: 'of', hint: 'Hint', next: 'Done. Next up:', last: 'Done. Now let us wait for winter.',
    winter: 'Winter is here…', winterSay: 'Let us see how the house got through the winter.',
    heat: 'Warmth', years: 'Will last', yearsUnit: 'years', leaks: 'Leaks', rank: 'Your rank',
    perfect: 'Not a single mistake. I would take you on my crew.', some: 'Here is what winter found. This is how I would do it:',
    share: 'Share the result', copied: 'Link copied', lead: 'Discuss your house', again: 'Play again',
    friend: 'This is how your friend built it', own: 'Build your own', source: 'EN: game, build a house', leadTitle: 'Discuss your house',
    msg: (r) => `Game "Build a house": ${r.rank.labelEn}. Warmth ${r.heat}%, will last ${yrs(r)} years, leaks ${r.leaks}.`,
    shareText: (r) => `I built a frame house: ${r.rank.labelEn}. Warmth ${r.heat}%, leaks ${r.leaks}. Can you beat it?`,
    sceneLabel: 'Pixel cross-section of the house', alexLabel: 'Alexander in a hi-vis jacket',
  } : {
    hello: 'Привет, я Александр. Давайте вместе построим каркасный дом: восемь шагов, на каждом три варианта. Выбирайте, как сделали бы сами. Кто был прав, покажет зима.',
    start: 'Начать стройку', step: 'Шаг', of: 'из', hint: 'Подсказка', next: 'Готово. Дальше:', last: 'Готово. Теперь ждём зиму.',
    winter: 'Пришла зима…', winterSay: 'Посмотрим, как дом пережил зиму.',
    heat: 'Тепло', years: 'Простоит', yearsUnit: 'лет', leaks: 'Протечек', rank: 'Ваше звание',
    perfect: 'Ни одной ошибки. Взял бы вас в бригаду.', some: 'Вот что нашла зима. А так сделал бы я:',
    share: 'Поделиться результатом', copied: 'Ссылка скопирована', lead: 'Обсудить свой дом', again: 'Сыграть ещё раз',
    friend: 'Так построил ваш друг', own: 'Построить свой', source: 'Игра: построй дом', leadTitle: 'Обсудить свой дом',
    msg: (r) => `Игра «Построй дом»: ${r.rank.label}. Тепло ${r.heat}%, простоит ${yrs(r)} лет, протечек ${r.leaks}.`,
    shareText: (r) => `Я построил каркасный дом: ${r.rank.label}. Тепло ${r.heat}%, протечек ${r.leaks}. Сможете лучше?`,
    sceneLabel: 'Пиксельный разрез дома', alexLabel: 'Александр в сигнальной куртке',
  };
  function yrs(r) { return r.years >= 100 ? '100+' : String(r.years); }

  const calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const N = G.STAGES.length;
  let state;

  root.innerHTML = `
    <ol class="bg-progress" aria-hidden="true">${G.STAGES.map((s) => `<li title="${esc(L(s, 'title'))}"></li>`).join('')}</ol>
    <div class="bg-board">
      <div class="bg-scene" role="img" aria-label="${T.sceneLabel}"></div>
      <div class="bg-side">
        <div class="bg-host">
          <div class="bg-alex" data-f="0">${X.alex(0, T.alexLabel)}${X.alex(1)}</div>
          <p class="bg-bubble" aria-live="polite"></p>
        </div>
        <div class="bg-panel"></div>
      </div>
    </div>`;
  const $ = (s) => root.querySelector(s);
  const scene = $('.bg-scene'), bubble = $('.bg-bubble'), panel = $('.bg-panel'), alexBox = $('.bg-alex');
  const dots = [...root.querySelectorAll('.bg-progress li')];

  // Александр машет рукой и моргает раз в несколько секунд
  if (!calm) setInterval(() => { alexBox.dataset.f = '1'; setTimeout(() => { alexBox.dataset.f = '0'; }, 450); }, 4200);

  const say = (text) => { bubble.textContent = text; };
  function draw(layers, winter, harm) {
    scene.innerHTML = X.scene(layers, winter, harm || []);
    root.classList.toggle('is-winter', !!winter);
  }
  function progress(i) { dots.forEach((d, k) => { d.className = k < i ? 'done' : k === i ? 'now' : ''; }); }

  function shuffle(n) {
    const a = [...Array(n).keys()];
    for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  function intro() {
    state = { step: 0, choices: [], locked: false };
    history.replaceState(null, '', location.pathname + location.search);
    progress(-1); draw(0, false); say(T.hello);
    panel.innerHTML = `<button class="btn bg-go" type="button">${T.start}</button>`;
    panel.querySelector('button').addEventListener('click', () => stage(0));
  }

  function stage(i) {
    state.step = i; state.locked = false;
    const st = G.STAGES[i];
    progress(i); draw(i, false); say(L(st, 'say'));
    const order = shuffle(st.options.length);
    panel.innerHTML = `
      <p class="bg-step">${T.step} ${i + 1} ${T.of} ${N}. ${esc(L(st, 'title'))}</p>
      <h2 class="bg-q" tabindex="-1">${esc(L(st, 'question'))}</h2>
      <div class="bg-options">${order.map((k) => `<button class="bg-opt" type="button" data-k="${k}">${esc(L(st.options[k], 'text'))}</button>`).join('')}</div>
      <button class="bg-hint text-link" type="button">${T.hint}</button>`;
    panel.querySelector('.bg-hint').addEventListener('click', (e) => { say(L(st, 'hint')); e.currentTarget.disabled = true; });
    panel.querySelectorAll('.bg-opt').forEach((b) => b.addEventListener('click', () => pick(i, Number(b.dataset.k), b)));
    if (i > 0) panel.querySelector('.bg-q').focus({ preventScroll: true });
  }

  function pick(i, k, btn) {
    if (state.locked || state.step !== i) return;   // двойное нажатие засчитываем один раз
    state.locked = true;
    state.choices[i] = k;
    panel.querySelectorAll('.bg-opt').forEach((b) => { b.disabled = true; });
    btn.classList.add('is-picked');
    draw(i + 1, false);
    say(i + 1 < N ? `${T.next} ${L(G.STAGES[i + 1], 'title').toLowerCase()}.` : T.last);
    setTimeout(() => (i + 1 < N ? stage(i + 1) : winter()), calm ? 0 : 900);
  }

  function winter() {
    const r = G.score(state.choices);
    progress(N); say(T.winterSay);
    panel.innerHTML = `<p class="bg-step">${T.winter}</p>`;
    draw(N, true, r.mistakes.map((m) => m.stage));
    setTimeout(() => result(state.choices, false), calm ? 0 : 1600);
  }

  function result(choices, friend) {
    const r = G.score(choices);
    draw(N, true, r.mistakes.map((m) => m.stage)); progress(N);
    if (!friend) history.replaceState(null, '', `${location.pathname}${location.search}#r=${G.encode(choices)}`);
    say(friend ? T.friend + '.' : (r.mistakes.length ? T.some : T.perfect));
    const list = r.mistakes.map((m) => {
      const st = G.STAGES[m.stage];
      return `<li><strong>${esc(L(st, 'title'))}.</strong> ${esc(L(st.options[m.option], 'harm'))}</li>`;
    }).join('');
    panel.innerHTML = `
      <p class="bg-step">${friend ? T.friend : T.rank}</p>
      <h2 class="bg-rank" tabindex="-1">${esc(en ? r.rank.labelEn : r.rank.label)}</h2>
      <dl class="bg-stats">
        <div><dt>${T.heat}</dt><dd>${r.heat}%</dd></div>
        <div><dt>${T.years}</dt><dd>${yrs(r)} ${T.yearsUnit}</dd></div>
        <div><dt>${T.leaks}</dt><dd>${r.leaks}</dd></div>
      </dl>
      ${list ? `<ol class="bg-harm">${list}</ol>` : ''}
      <div class="bg-actions">
        ${friend ? `<button class="btn bg-again" type="button">${T.own}</button>` : `
        <button class="btn" type="button" data-open-lead data-lead-source="${esc(T.source)}" data-lead-title="${esc(T.leadTitle)}" data-lead-message="${esc(T.msg(r))}">${T.lead}</button>
        <button class="btn btn-ghost bg-share" type="button">${T.share}</button>
        <button class="text-link bg-again" type="button">${T.again}</button>`}
      </div>`;
    panel.querySelector('.bg-again').addEventListener('click', intro);
    const share = panel.querySelector('.bg-share');
    if (share) share.addEventListener('click', async () => {
      const url = location.href;
      try {
        if (navigator.share) { await navigator.share({ title: document.title, text: T.shareText(r), url }); return; }
        await navigator.clipboard.writeText(url);
        share.textContent = T.copied;
      } catch (e) { /* пользователь закрыл окно «Поделиться» или буфер недоступен */ }
    });
    panel.querySelector('.bg-rank').focus({ preventScroll: true });
  }

  // Открыли ссылку друга: #r=01200120
  const m = location.hash.match(/^#r=(.*)$/);
  const shared = m ? G.decode(m[1]) : null;
  if (shared) { state = { step: N, choices: shared, locked: true }; result(shared, true); }
  else intro();
})();
