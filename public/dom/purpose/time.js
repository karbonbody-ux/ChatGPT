function setupTime({read, choose}) {
  const byId = id => document.getElementById(id)
  const day = [
    ['07:00', 'Пока все спят', 'Где вы пьёте первый кофе?',
      'На улице ещё темно. Папа заваривает кофе на кухне.',
      ['За кухонной стойкой', 'В кресле у печи', 'На крытой террасе']],
    ['08:00', 'Завтрак', 'Что поможет всем собраться без суеты?',
      'Дочка смеётся за завтраком вместе с родителями.',
      ['Большой стол на кухне', 'Вторая раковина в ванной', 'Отдельный шкаф для каждого']],
    ['09:00', 'Рабочее утро', 'Где вам удобнее работать за ноутбуком?',
      'Мама работает за ноутбуком дома.',
      ['В отдельном кабинете', 'В нише под лестницей', 'В тихом углу гостиной']],
    ['15:00', 'После школы', 'Куртка мокрая, на ботинках грязь. Что пригодится у входа?',
      'Девочка с рюкзаком возвращается из школы.',
      ['Сушильный шкаф', 'Скамья с полкой для обуви', 'Мойка для сапог']],
    ['19:00', 'Все дома', 'Ужин закончился. Где вы ещё посидите вместе?',
      'За ужином дочка рассказывает родителям, как прошёл день.',
      ['За круглым столом', 'На диване у камина', 'В мастерской за общим верстаком']],
    ['22:00', 'Перед сном', 'Ребёнок уже спит. Что поможет сохранить тишину?',
      'Девочка спит, обняв игрушечного лиса.',
      ['Спальни в отдельном крыле', 'Детская на втором этаже', 'Дверь между кухней и коридором']]
  ]
  const answers = day.map(scene => scene[4])
  const hour = byId('hour'), picture = byId('daypic'), step = byId('step')
  const ticks = byId('ticks'), options = byId('answers')
  const button = (parent, label, action) => {
    const item = document.createElement('button')
    item.type = 'button'
    item.textContent = label
    item.addEventListener('click', action)
    parent.append(item)
    return item
  }
  const pressed = (item, on) => item.setAttribute('aria-pressed', String(on))
  let current = Number(hour.value)
  const times = day.map(([time], i) => button(ticks, time, () => showDay(i)))
  const choices = answers[0].map((_, j) => button(options, '', () => choose(current, answers[current][j])))
  options.setAttribute('role', 'group')
  options.setAttribute('aria-labelledby', 'dayq')

  function refresh() {
    times.forEach((item, i) => {
      pressed(item, i === current)
      item.toggleAttribute('data-answered', Boolean(read(i)))
    })
    const selected = read(current)
    choices.forEach((item, j) => pressed(item, answers[current][j] === selected))
  }
  function showDay(i) {
    current = i
    const [time, name, question, alt] = day[i]
    hour.value = i
    hour.setAttribute('aria-valuetext', time + ', ' + name)
    picture.src = '/dom/art/purpose/day-' + (i + 1) + '.webp'
    picture.alt = alt
    byId('clock').textContent = time
    byId('dayname').textContent = name
    byId('dayq').textContent = question
    choices.forEach((item, j) => { item.textContent = answers[i][j] })
    step.textContent = i === day.length - 1 ? 'Как изменится дом?' : 'Дальше'
    refresh()
  }
  hour.addEventListener('input', () => showDay(Number(hour.value)))
  step.addEventListener('click', () => {
    if (current < day.length - 1) {
      showDay(current + 1)
      return
    }
    const heading = byId('ytitle')
    heading.tabIndex = -1
    heading.focus({preventScroll: true})
    byId('years').scrollIntoView({block: 'start'})
  })
  showDay(current)

  const years = [
    [0, 'Сейчас', 'Пятки вместе',
      'Папа прикладывает карандаш к макушке. «Пап, а лиса тоже измерим? Он ведь тоже растёт».',
      'Папа отмечает на косяке рост дочки. Под мышкой у неё лис.'],
    [5, '5 лет', 'Ещё на ладонь выше',
      'Диван отодвинули, чтобы поставить её первый письменный стол. На стене уже висит портрет лиса.',
      'Школьница с рюкзаком и лисом у отметок роста. Слева её стол с жёлтой лампой и рисунки на стене.'],
    [15, '15 лет', 'Чемодан у двери',
      'Дочка уезжает учиться. Книги уже в коробках, на пианино остались раскрытые ноты. А лис, как выяснилось, едет с ней.',
      'Папа провожает взрослую дочь. В одной руке у неё чемодан, в другой лис. У пианино стоят коробки с книгами.'],
    [30, '30 лет', '«Дед, а мама была такая же?»',
      'В этом кресле дедушка каждый вечер читает внучке. Сегодня перед сказкой они нашли на косяке мамину чёрточку. Почти вровень!',
      'Дедушка присел рядом с внучкой. За ними её мама. У книжных полок стоит кожаное кресло, горит торшер.']
  ]
  const track = byId('timeline'), panel = track.querySelector('.yearpanel')
  const agePic = byId('agepic'), controls = byId('agecontrols')
  let active = -1
  const stages = years.map(([, label], i) => button(controls, label, () => {
    const span = stickySpan()
    showYear(i)
    // Land inside the chosen segment rather than on its rounding boundary.
    if (span) window.scrollTo({top: span.start + (i + 0.5) * span.length / years.length, behavior: 'instant'})
  }))

  function showYear(i) {
    if (i === active) return
    active = i
    const [age, , title, narrative, alt] = years[i]
    agePic.src = '/dom/art/purpose/years-' + age + '.webp' + (age ? '?v=2' : '')
    agePic.alt = alt
    byId('yhead').textContent = title
    byId('ytext').textContent = narrative
    stages.forEach((item, j) => pressed(item, i === j))
  }
  function stickySpan() {
    const style = getComputedStyle(panel)
    if (style.position !== 'sticky') return null
    const rect = track.getBoundingClientRect()
    const length = rect.height - panel.getBoundingClientRect().height
    if (length <= 1) return null
    return {start: window.scrollY + rect.top - parseFloat(style.top), length}
  }
  let frame = 0
  function updateYear() {
    frame = 0
    const span = stickySpan()
    if (!span) return
    const i = Math.floor(years.length * (window.scrollY - span.start) / span.length)
    showYear(Math.max(0, Math.min(i, years.length - 1)))
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(updateYear)
  }
  showYear(0)
  window.addEventListener('scroll', schedule, {passive: true})
  window.addEventListener('resize', schedule)
  window.addEventListener('pageshow', schedule)
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(schedule)
    observer.observe(track)
  }
  schedule()
  return {refresh, answers}
}
