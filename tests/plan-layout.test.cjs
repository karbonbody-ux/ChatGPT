const test = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const vm = require('node:vm')

const window = {}
for (const file of ['answers.js', 'layout.js']) {
  vm.runInNewContext(readFileSync(join(__dirname, '../public/dom/plan', file), 'utf8'), {window})
}
const {day, wishes, load} = window.PlanAnswers
const {compute, variants} = window.Planner

function checkRooms(plan) {
  const sums = [0, 0]
  const rooms = {}
  for (const r of plan.rooms) {
    assert.ok(!rooms[r.id], 'duplicate room ' + r.id)
    assert.ok(r.floor === 0 || r.floor === 1)
    const {x, y, width, height} = r
    assert.ok(width > 0 && height > 0 && x >= 0 && y >= 0 && x + width <= 600 && y + height <= 450)
    if (r.floor === 1) assert.ok(x >= 300 && y + height <= 225)
    assert.equal(r.area, width * height / 2500)
    sums[r.floor] += width * height
    for (const s of Object.values(rooms)) {
      if (r.floor !== s.floor) continue
      assert.ok(x + width <= s.x || s.x + s.width <= x || y + height <= s.y || s.y + s.height <= y,
        r.id + ' overlaps ' + s.id)
    }
    rooms[r.id] = r
  }
  assert.equal(sums[0] / 2500, 108)
  assert.equal(sums[1] / 2500, plan.loft ? 27 : 0)
  assert.equal(plan.total, (sums[0] + sums[1]) / 2500)
  assert.equal(plan.common, rooms.common.area)
  assert.equal(plan.privateArea, rooms.main.area + rooms.second.area)
  assert.equal(plan.flexArea, rooms.flex.area)
  for (const {room} of plan.decisions) assert.ok(room === 'yard' || rooms[room], 'missing ' + room)
  return rooms
}

test('All 64 wish combinations, three plans, 0–2 child beds and each daily choice', () => {
  // Exercise each answer alone, then combine priorities including office + workshop + upstairs.
  const days = [0, 1, 2, -1].map(i => day.map(() => i))
  day.forEach(({options}, i) => options.forEach((_, n) => days.push(day.map((_, j) => i === j ? n : -1))))
  days.push([2, 1, 0, 2, 2, 0], [0, 2, 0, 1, 2, 1], [1, 0, 1, 0, 0, 2])
  for (let mask = 0; mask < 64; mask++) {
    const w = wishes.map((_, i) => Boolean(mask & (1 << i)))
    for (const t of days) for (const {id: variant} of variants) for (const beds of [0, 1, 2]) {
      try {
        const p = compute({w, t}, {variant, beds})
        const rooms = checkRooms(p)
        assert.equal(p.v.id, variant)
        assert.equal(p.loft, t[5] === 1 || t[2] === 1)
        assert.equal(rooms.second.floor, Number(p.loft))
        assert.equal(rooms.landing?.floor, p.loft ? 0 : undefined)
        assert.equal(rooms.upper?.floor, p.loft ? 1 : undefined)
        if (p.loft) assert.equal(rooms.second.x + rooms.second.width, rooms.upper.x)
        assert.equal(p.children, beds || Number(t[5] === 1))
        assert.equal(rooms.second.name, p.children ? 'Детская' : 'Гостевая')
        assert.equal(p.decisions.length, w.filter(Boolean).length + t.filter(n => n !== -1).length)
        assert.equal(p.shop, w[2] || t[4] === 2 || variant === 'studio')
        assert.equal(rooms.flex.name === 'Мастерская', p.shop)
        assert.equal(p.office, t[2] === 0)
        assert.equal(p.split, p.office && p.shop && !p.loft)
        assert.equal(Boolean(rooms.office), p.split)
        if (p.split) {
          assert.equal(rooms.office.y + rooms.office.height, rooms.flex.y)
          assert.equal(rooms.office.x + rooms.office.width, rooms.hall.x)
          assert.equal(rooms.office.y, rooms.hall.y)
        }
        if (p.office) {
          const id = p.loft ? 'landing' : p.split ? 'office' : 'flex'
          assert.ok(rooms[id].name.startsWith('Кабинет'))
          assert.equal(p.decisions.find(d => d.tag.startsWith('09:00')).room, id)
        }
      } catch (error) {
        error.message += ' ' + JSON.stringify({mask, t, variant, beds})
        throw error
      }
    }
  }
})

test('Chapter one answers select a default plan without overriding a manual choice', () => {
  for (const [raw, id] of [[{}, 'together'], [{w4: true}, 'calm'], [{w2: true}, 'studio']]) {
    const answers = load(raw)
    assert.equal(compute(answers).v.id, id)
    assert.equal(compute(answers, {variant: 'together'}).v.id, 'together')
  }
})

test('Remote work alone does not add a workshop. A second wish creates a separate room.', () => {
  const raw = {t2: day[2].options[0]}
  const office = compute(load(raw))
  assert.equal(office.flex, 'Кабинет')
  assert.equal(office.shop, false)
  const both = compute(load({...raw, w2: true}))
  assert.equal(both.v.id, 'studio')
  assert.deepEqual(Array.from(both.rooms.slice(-2), r => r.name), ['Кабинет', 'Мастерская'])
  const upstairs = compute(load({...raw, w2: true, t5: day[5].options[1]}))
  assert.equal(upstairs.rooms.find(r => r.id === 'landing').name, 'Кабинет и лестница')
  assert.equal(upstairs.total, 135)
})
