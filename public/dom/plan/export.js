;(function () {
  'use strict'
  const area = n => window.Planner.area(n)
  const floors = m => m.loft ? [0, 1] : [0]
  const level = floor => floor ? 'Верхний уровень' : 'Первый этаж'
  const rooms = (m, floor) => m.rooms.filter(r => r.floor === floor)
  const summary = m => 'Дом 12 × 9 м  ·  ' + area(m.total) + (m.deck ? '  +  терраса ' + area(m.deckArea) : '')
  const caution = 'Площади условные, по осям перегородок. Толщину стен и размеры помещений нужно уточнить с проектировщиком.'

  // Keep the drawing and its local paint servers, without the interactive hit targets.
  function drawing(m, floor, view) {
    const template = document.createElement('template')
    template.innerHTML = window.drawHouse(m, {uid: 'print' + floor, floor, flip: !!view.flip, furniture: true, labels: true})
    const svg = template.content.firstElementChild
    svg.querySelectorAll('[data-room]').forEach(el => el.remove())
    svg.setAttribute('role', 'img')
    return svg
  }

  function print(m, ans, view = {}) {
    const root = document.getElementById('prints')
    const questions = window.PlanAnswers.questions.filter((_, i) => ans.q?.[i])
    const list = floors(m).map(floor => {
      const entries = rooms(m, floor).map(r => `<div><dt>${r.name}</dt><dd>${area(r.area)}</dd></div>`).join('')
      return `<div><h3>${level(floor)}</h3><dl>${entries}</dl></div>`
    }).join('')
    const choices = m.decisions.map(d => `<div><b>${d.tag}</b><span>${d.body}</span></div>`).join('')
    const note = typeof ans.note === 'string' ? ans.note.trim() : ''
    root.innerHTML = `
      <article class="${m.loft ? 'withLoft' : ''}">
        <div class="printLine"><span>Эскиз для обсуждения</span><span>${summary(m)}</span></div>
        <h2>Планировка «${m.v.name}»</h2>
        <figure></figure>
        <div class="printRooms">
          ${m.loft ? '<figure><figcaption>Верхний уровень</figcaption></figure>' : ''}
          <div>${list}</div>
        </div>
        <p class="printFine">${caution}${m.loft ? ' В площадь холла наверху входит лестничный проём.' : ''}</p>
      </article>
      <article>
        <div class="printLine"><span>Планировка «${m.v.name}»</span><span>${summary(m)}</span></div>
        <h2>Что важно для нашей семьи</h2>
        <p><b>${m.v.short}.</b> ${m.v.trade}</p>
        ${choices ? '<div class="printChoices">' + choices + '</div>' : ''}
        <h3>Что обсудить дома</h3>
        <ul>${(questions.length ? questions : ['Что мы хотим изменить в этой планировке после обсуждения с семьёй?']).map(q => '<li>' + q + '</li>').join('')}</ul>
        <h3>Мои заметки</h3><p class="printNote"></p>
      </article>`
    root.querySelector('.printNote').textContent = note
    root.querySelectorAll('figure').forEach((figure, floor) => figure.append(drawing(m, floor, view)))
    window.print()
  }

  // Export only the computed plan. Free-form answers never enter the SVG.
  function download(m, ans, view = {}) {
    const width = m.loft ? 1120 : 720
    const title = 'Планировка «' + m.v.name + '»'
    const plans = floors(m).map(floor => {
      const svg = drawing(m, floor, view)
      const x = floor ? 720 : 20
      svg.setAttribute('x', x)
      svg.setAttribute('y', floor ? 242 : 127)
      svg.setAttribute('width', floor ? 380 : 680)
      svg.setAttribute('height', floor ? 347 : 669)
      return `<text x="${x + 18}" y="115" font-size="16" font-weight="bold">${level(floor)}</text>` +
        new XMLSerializer().serializeToString(svg)
    }).join('')
    const data = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="852" viewBox="0 0 ${width} 852">
      <title>${title}</title><rect width="100%" height="100%" fill="#faf9f6"/>
      <g font-family="Arial,sans-serif" fill="#302b26">
        <text x="38" y="35" font-size="13" fill="#a43b22" font-weight="bold">ЭСКИЗ ДЛЯ ОБСУЖДЕНИЯ</text>
        <text x="38" y="72" font-size="29" font-family="Georgia,serif">${title}</text>
        <text x="${width - 38}" y="70" font-size="15" text-anchor="end">${summary(m)}</text>
        <path d="M38 88H${width - 38}M38 807H${width - 38}" stroke="#dcd7ce"/>
        ${plans}
        <text x="38" y="832" font-size="11" fill="#645c56">${caution}</text>
      </g></svg>`
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([data], {type: 'image/svg+xml;charset=utf-8'}))
    link.download = 'plan-' + m.v.id + '.svg'
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  }

  window.PlanExport = {print, download}
})()
