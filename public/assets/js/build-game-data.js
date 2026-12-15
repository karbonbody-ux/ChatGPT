/*
 * Игра «Построй дом»: этапы, варианты и подсчёт итога.
 *
 * Работает и в браузере (window.BuildGame), и в Node.js (тесты).
 * Как править: у каждого этапа ровно один вариант с ok: true — так строим мы.
 * У ошибок effect — штрафы к итогу (heat — тепло в %, years — срок службы, leaks — протечки),
 * harm — что скажет Александр в конце, от первого лица.
 * Шаг стоек 590 мм, утепление стен 150 мм плюс перекрёстное 50 мм (Александр, 13.12.2026).
 */
(function (root) {
  const OK = { heat: 0, years: 0, leaks: 0 };
  const ok = (text, textEn) => ({ text, textEn, ok: true, effect: OK, harm: '', harmEn: '' });
  const bad = (text, textEn, effect, harm, harmEn) => ({ text, textEn, ok: false, effect: Object.assign({ heat: 0, years: 0, leaks: 0 }, effect), harm, harmEn });

  const STAGES = [
    {
      id: 'piles', title: 'Сваи', titleEn: 'Piles',
      question: 'На чём будет стоять дом?', questionEn: 'What will the house stand on?',
      say: 'Начнём с опоры. Если ошибёмся здесь, дом это припомнит.', sayEn: 'We start with the support. A mistake here is one the house will remember.',
      hint: 'Зимой земля промерзает и вспучивается. Сваям надо уйти глубже.', hintEn: 'In winter the ground freezes and heaves. Piles need to go deeper than that.',
      options: [
        ok('Винтовые сваи ниже промерзания, оголовки в один уровень', 'Screw piles below the frost line, all heads at one level'),
        bad('Сваи ставим на глаз, уровень потом поправим', 'Set the piles by eye and level it later', { years: -25 },
          'Сваи стоят на глаз, и дом повело. Я всегда выставляю оголовки нивелиром в один уровень.', 'The piles were set by eye and the house tilted. I always level every pile head with a laser.'),
        bad('Сваи покороче, так быстрее и дешевле', 'Shorter piles, faster and cheaper', { years: -30, leaks: 1 },
          'Короткие сваи весной выдавило морозом. Я закручиваю их ниже глубины промерзания.', 'Frost pushed the short piles up in spring. I screw them in below the frost line.'),
      ],
    },
    {
      id: 'sill', title: 'Обвязка', titleEn: 'Sill beam',
      question: 'Как положить нижнюю обвязку на сваи?', questionEn: 'How do we lay the sill beam on the piles?',
      say: 'Обвязка связывает сваи в одно целое. На ней стоит весь дом.', sayEn: 'The sill ties the piles together. The whole house sits on it.',
      hint: 'Металл холодный, на нём собирается влага. Дерево её не любит.', hintEn: 'Metal is cold and collects moisture. Wood does not like that.',
      options: [
        ok('Сухой брус с антисептиком на гидроизоляции', 'Dry treated beam on a damp-proof layer'),
        bad('Брус прямо на металл оголовков', 'Beam straight onto the metal pile heads', { years: -20 },
          'Брус лежал прямо на металле и сгнил снизу. Я всегда кладу гидроизоляцию между сваей и деревом.', 'The beam sat right on the metal and rotted from below. I always put a damp-proof layer between pile and wood.'),
        bad('Сырой брус с пилорамы, он дешевле', 'Green beam from the sawmill, it is cheaper', { heat: -5, years: -15 },
          'Сырой брус высох и скрутился, появились щели. Я беру только сухой.', 'The green beam dried, twisted and opened gaps. I only use dry timber.'),
      ],
    },
    {
      id: 'frame', title: 'Каркас', titleEn: 'Frame',
      question: 'Из чего и как собрать стены?', questionEn: 'What do we build the walls from?',
      say: 'Каркас — это скелет дома. Доска и шаг стоек решают почти всё.', sayEn: 'The frame is the skeleton of the house. Timber and stud spacing decide almost everything.',
      hint: 'Мокрая доска сохнет уже в стене. А утеплитель любит точный размер.', hintEn: 'Wet timber keeps drying inside the wall. Insulation likes an exact gap.',
      options: [
        ok('Доска камерной сушки, стойки с шагом 590 мм', 'Kiln-dried timber, studs at 590 mm'),
        bad('Доска естественной влажности, она же дерево', 'Air-dried timber, wood is wood', { heat: -10, years: -15 },
          'Сырая доска высохла в стене, и стены повело. Я беру доску камерной сушки и проверяю влагомером.', 'The wet timber dried inside the wall and warped it. I use kiln-dried timber and check it with a moisture meter.'),
        bad('Шаг стоек как получится', 'Stud spacing, whatever works out', { heat: -15 },
          'Стойки стоят как попало, и утеплитель лёг со щелями. У меня шаг 590 мм, чтобы плиты вставали плотно.', 'The studs were random and the insulation left gaps. I space them at 590 mm so the batts fit tight.'),
      ],
    },
    {
      id: 'insulation', title: 'Утеплитель', titleEn: 'Insulation',
      question: 'Чем утеплить стены?', questionEn: 'How do we insulate the walls?',
      say: 'Тепло уходит не только через вату, но и через сами стойки.', sayEn: 'Heat escapes not only through the wool but through the studs themselves.',
      hint: 'Стойка из дерева проводит холод. Её стоит чем-то перекрыть.', hintEn: 'A timber stud carries the cold through. It is worth covering it.',
      options: [
        ok('Минвата 150 мм между стойками и перекрёстный слой 50 мм', '150 mm mineral wool between studs plus a 50 mm cross layer'),
        bad('Пенопласт в каркас, он же тёплый', 'Foam boards in the frame, foam is warm', { heat: -15, years: -15 },
          'Пенопласт не пропускает пар, и в стене собрался конденсат. Я кладу минвату, стена должна дышать.', 'Foam traps vapour and the wall filled with condensation. I use mineral wool so the wall can breathe.'),
        bad('Минвата 150 мм и хватит', 'Just 150 mm of wool', { heat: -12 },
          'Стойки остались голыми, и по ним пошли мостики холода. Я перекрываю их слоем 50 мм поперёк.', 'The studs stayed bare and became cold bridges. I cover them with a 50 mm cross layer.'),
      ],
    },
    {
      id: 'vapour', title: 'Пароизоляция', titleEn: 'Vapour barrier',
      question: 'Что делаем с паром из дома?', questionEn: 'What about the vapour from inside the house?',
      say: 'Самый важный слой, хотя его никто не видит. Пар из дома не должен попасть в вату.', sayEn: 'The most important layer, though nobody sees it. Vapour from inside must not reach the wool.',
      hint: 'Пар проходит в любую щель. Даже в стык плёнки.', hintEn: 'Vapour finds any gap. Even a seam in the film.',
      options: [
        ok('Tyvek AirGuard SD5 изнутри, стыки проклеены', 'Tyvek AirGuard SD5 inside, joints sealed'),
        bad('Без пароизоляции, стена и так тёплая', 'No vapour barrier, the wall is warm anyway', { heat: -25, years: -20 },
          'Пар из дома за зиму намочил утеплитель. Я ставлю пароизоляцию и проклеиваю каждый стык.', 'Vapour from the house soaked the insulation over winter. I fit a vapour barrier and tape every seam.'),
        bad('Плёнка внахлёст, без ленты', 'Overlapped film, no tape', { heat: -12, years: -10 },
          'Пар прошёл по стыкам, и вокруг них вата намокла. Я проклеиваю стыки и проверяю их перед зашивкой.', 'Vapour got through the seams and the wool around them got wet. I tape the seams and check them before closing up.'),
      ],
    },
    {
      id: 'wind', title: 'Ветрозащита', titleEn: 'Wind barrier',
      question: 'Чем закрыть утеплитель снаружи?', questionEn: 'What covers the insulation outside?',
      say: 'Снаружи вату надо защитить от ветра, но дать ей выдохнуть влагу.', sayEn: 'Outside the wool needs shelter from wind, but it must still let moisture out.',
      hint: 'Ветер не пускаем, а пар выпускаем. Плёнка нужна особая.', hintEn: 'Keep wind out, let vapour out. That takes a special membrane.',
      options: [
        ok('Tyvek HouseWrap поверх ОСБ', 'Tyvek HouseWrap over OSB'),
        bad('Обычная плёнка, она же не пропускает воду', 'Ordinary plastic film, it keeps water out', { heat: -15, years: -15 },
          'Плёнка заперла пар в стене, и вата отсырела. Я ставлю мембрану, которая выпускает пар наружу.', 'The film trapped vapour in the wall and the wool got damp. I use a membrane that lets vapour out.'),
        bad('Без ветрозащиты, обшивка закроет', 'No wind barrier, the cladding will cover it', { heat: -20 },
          'Утеплитель продуло, и дом потерял почти треть тепла. Без мембраны я стены не закрываю.', 'Wind blew through the insulation and the house lost nearly a third of its heat. I never close a wall without a membrane.'),
      ],
    },
    {
      id: 'cladding', title: 'Обшивка', titleEn: 'Cladding',
      question: 'Как прибить внешнюю обшивку?', questionEn: 'How do we fix the outer cladding?',
      say: 'Фасад красивый, но под ним должен гулять воздух.', sayEn: 'The facade looks good, but air must move behind it.',
      hint: 'Влага, вышедшая из стены, должна куда-то уйти.', hintEn: 'Moisture leaving the wall needs somewhere to go.',
      options: [
        ok('На обрешётку 90 × 20 мм по вертикальным брускам', 'On 90 × 20 mm boards over vertical battens'),
        bad('Прямо на мембрану, без зазора', 'Straight onto the membrane, no gap', { years: -20, leaks: 1 },
          'Влаге было некуда уйти, и обшивка начала гнить изнутри. Я оставляю вентзазор на контррейке.', 'Moisture had nowhere to go and the cladding rotted from behind. I leave a ventilated gap on battens.'),
        bad('Доски встык, щели потом закрасим', 'Boards butted together, paint over the gaps later', { years: -10, leaks: 1 },
          'Через щели в обшивку натекла вода. Я крою фасад с нахлёстом или в шпунт.', 'Rain got in through the gaps in the cladding. I lay the facade overlapped or tongue-and-groove.'),
      ],
    },
    {
      id: 'roof', title: 'Кровля', titleEn: 'Roof',
      question: 'Как сделать крышу?', questionEn: 'How do we build the roof?',
      say: 'Последний шаг. Крыша должна держать снег и не плакать сосульками.', sayEn: 'Last step. The roof has to carry snow and not cry icicles.',
      hint: 'Под кровлей тоже нужен воздух. И про трубу не забудьте.', hintEn: 'The roof needs air underneath too. And do not forget the chimney.',
      options: [
        ok('Фальц с вентиляцией под кровлей и проклеенными примыканиями', 'Standing seam with roof ventilation and sealed flashings'),
        bad('Фальц прямо на утеплитель, без продыха', 'Seam roof right on the insulation, no airflow', { heat: -10, years: -10, leaks: 1 },
          'Под кровлей не было вентиляции: снег таял, и выросли сосульки. Я оставляю продух от карниза до конька.', 'With no airflow under the roof the snow melted into icicles. I leave a vent path from eaves to ridge.'),
        bad('Примыкание у трубы замажем герметиком', 'Seal around the chimney with mastic', { leaks: 2 },
          'Герметик у трубы треснул, и крыша потекла. Я делаю примыкание из металла с лентой.', 'The mastic around the chimney cracked and the roof leaked. I make a proper metal flashing with tape.'),
      ],
    },
  ];

  const RANKS = [
    { min: 8, label: 'Мастер каркаса', labelEn: 'Frame master' },
    { min: 6, label: 'Крепкий плотник', labelEn: 'Solid carpenter' },
    { min: 3, label: 'Подмастерье', labelEn: 'Apprentice' },
    { min: 0, label: 'Шабашник', labelEn: 'Cowboy builder' },
  ];

  function score(choices) {
    let heat = 100, years = 100, leaks = 0, correct = 0;
    const mistakes = [];
    STAGES.forEach((st, i) => {
      const o = st.options[choices[i]];
      if (!o) return;
      if (o.ok) { correct++; return; }
      heat += o.effect.heat; years += o.effect.years; leaks += o.effect.leaks;
      mistakes.push({ stage: i, option: choices[i] });
    });
    const r = RANKS.find((x) => correct >= x.min);
    return { heat: Math.max(0, heat), years: Math.max(5, years), leaks, correct, rank: { label: r.label, labelEn: r.labelEn }, mistakes };
  }

  const encode = (choices) => choices.join('');
  function decode(str) {
    if (typeof str !== 'string' || !new RegExp(`^[0-2]{${STAGES.length}}$`).test(str)) return null;
    return str.split('').map(Number);
  }

  const api = { STAGES, RANKS, score, encode, decode };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BuildGame = api;
})(typeof window !== 'undefined' ? window : globalThis);
