;(function () {
  'use strict'
  const key = 'nowitsky.purpose.1'
  const wishes = [
    'Больше свободы', 'Детство во дворе', 'Своё место', 'Все за одним столом', 'Тишина', 'Свои корни'
  ]
  const questions = [
    'Сколько времени мы готовы тратить на дорогу каждый день?',
    'Кто отвезёт детей в школу и на занятия? Как они вернутся домой?',
    'Что нам хочется делать на участке своими руками, а что мы поручим другим?',
    'Кто будет обслуживать дом и его инженерные системы?',
    'Кто зимой расчистит выезд со двора и дорогу до трассы?',
    'До каких магазинов, врачей и служб нам важно добираться быстро?',
    'Сколько в год мы готовы тратить на содержание дома?'
  ]
  const day = [
    {time: '07:00', title: 'Где вы пьёте первый кофе?',
      options: ['За кухонной стойкой', 'В кресле у печи', 'На крытой террасе']},
    {time: '08:00', title: 'Что поможет всем собраться без суеты?',
      options: ['Большой стол на кухне', 'Вторая раковина в ванной', 'Отдельный шкаф для каждого']},
    {time: '09:00', title: 'Где вам удобнее работать за ноутбуком?',
      options: ['В отдельном кабинете', 'В нише под лестницей', 'В тихом углу гостиной']},
    {time: '15:00', title: 'Куртка мокрая, на ботинках грязь. Что пригодится у входа?',
      options: ['Сушильный шкаф', 'Скамья с полкой для обуви', 'Мойка для сапог']},
    {time: '19:00', title: 'Ужин закончился. Где вы ещё посидите вместе?',
      options: ['За круглым столом', 'На диване у камина', 'В мастерской за общим верстаком']},
    {time: '22:00', title: 'Ребёнок уже спит. Что поможет сохранить тишину?',
      options: ['Спальни в отдельном крыле', 'Детская на втором этаже', 'Дверь между кухней и коридором']}
  ]

  // Chapter one stores the selected text. The plan uses its position or -1.
  function load(raw) {
    const data = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}
    return {
      w: wishes.map((_, i) => !!data['w' + i]),
      t: day.map(({options}, i) => options.indexOf(data['t' + i])),
      q: questions.map((_, i) => !!data['q' + i]),
      note: typeof data.note === 'string' ? data.note : ''
    }
  }

  function stored() {
    return JSON.parse(localStorage.getItem(key) ?? '{}')
  }

  function read() {
    try { return load(stored()) }
    catch { return load() }
  }

  function save({w, t} = {}) {
    try {
      // Merge with the latest state to keep notes, questions and unrelated fields.
      const data = stored()
      if (!data || typeof data !== 'object' || Array.isArray(data)) return false
      wishes.forEach((_, i) => {
        if (w?.[i] === true) data['w' + i] = true
        else if (w?.[i] === false) delete data['w' + i]
      })
      day.forEach(({options}, i) => {
        const n = t?.[i]
        if (n === -1) delete data['t' + i]
        else if (Number.isInteger(n) && n >= 0 && n < options.length) data['t' + i] = options[n]
      })
      localStorage.setItem(key, JSON.stringify(data))
      return true
    } catch { return false }
  }

  window.PlanAnswers = {read, save, wishes, questions, day, load}
})()
