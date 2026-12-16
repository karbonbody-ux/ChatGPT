(() => {
  'use strict';
  const section = document.getElementById('value');
  if (!section) return;
  const find = selector => section.querySelector(selector);
  const choices = [...section.querySelectorAll('[data-vsize]')];
  const years = [...section.querySelectorAll('[data-vyear]')];
  const rate = 12_000;
  const cash = n => n.toLocaleString('ru-RU') + '\u00a0₽';
  const examples = {
    15: {
      title: 'Терраса 3 на 5 метров. Стол на шесть человек и место для будущего расширения.',
      caption: 'Стол на шесть человек. Ещё 6 м² можно предусмотреть на будущее.',
      0: 'Хотите добавить зону отдыха позже? Продумайте опоры и примыкание к дому до отделки фасада. Тогда при расширении будет меньше переделок.',
      5: 'Пора добавить два кресла? Перед расширением покажите мастеру план опор и фотографии узлов. Цена дополнительных 6 м² будет зависеть от стоимости работ на тот момент.',
      10: 'Если террасы по-прежнему хватает, вы сэкономили и на уходе. При обновлении покрытия нужно обработать на 6 м² меньше настила.'
    },
    21: {
      title: 'Терраса 3 на 7 метров. Стол на шесть человек и отдельная зона с двумя креслами.',
      caption: 'Стол на шесть человек и отдельное место для двух кресел у сада.',
      0: 'Если хотите и обедать на улице, и отдыхать в креслах, обе зоны можно сделать за один выезд бригады. Сфотографируйте опоры и лаги до укладки настила.',
      5: 'Семья выросла? Переставьте кресла в сад, и на их месте поместится второй стол. Расширять настил ради гостей не придётся.',
      10: 'Перед ремонтом пригодятся снимки скрытых опор и лаг. По ним мастер увидит расположение деталей и подскажет, какие участки настила открыть для осмотра.'
    }
  };
  let size = Number(window.readTerrace17?.()) === 21 ? 21 : 15;
  let year = 0;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  function update(repaint = true, animate = true) {
    if (repaint) {
      const large = size === 21;
      section.classList.toggle('v17-large', large);
      choices.forEach(btn => btn.setAttribute('aria-pressed', String(+btn.dataset.vsize === size)));
      find('#v17-span').textContent = size / 3 + ' м';
      find('#v17-drawing').textContent = examples[size].title;
      find('#v17-caption').textContent = examples[size].caption;
      find('.v17-cost').textContent = cash(size * rate);
      find('.v17-delta').textContent = 'На ' + cash(6 * rate) + (large ? ' больше, чем за 15 м².' : ' меньше, чем за 21 м².');
    }
    years.forEach(btn => btn.setAttribute('aria-pressed', String(+btn.dataset.vyear === year)));
    find('.v17-note').textContent = examples[size][year];
    if (!animate || motion.matches) return;
    for (const target of repaint ? ['.v17-cost','.v17-note'] : ['.v17-note']) {
      const el = find(target);
      el.getAnimations?.().forEach(animation => animation.cancel());
      el.animate?.([{opacity: .4, transform:'translateY(5px)'},{opacity: 1, transform:'none'}],{duration:300,easing:'ease-out'});
    }
  }
  choices.forEach(btn => btn.onclick = () => {
    if (size === +btn.dataset.vsize) return;
    size = +btn.dataset.vsize;
    update();
  });
  years.forEach(btn => btn.onclick = () => {
    if (year === +btn.dataset.vyear) return;
    year = +btn.dataset.vyear;
    update(false);
  });
  find('.v17-apply').onclick = () => window.applyTerrace17(size);
  find(".attach").onclick = () => window.improveTerrace18(size);
  update(true,false);
})();
