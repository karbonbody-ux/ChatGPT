const test = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const vm = require('node:vm')

// PlanObjects.item receives the final, already rotated footprint in plan units.
const footprints = []
const window = {PlanObjects: {
  defs: '',
  item(kind, x, y, width, height, turn = 0) {
    // This little plant lives in the dining table's local coordinates.
    if (kind === 'plant' && x === -8 && y === -8 && width === 16 && height === 16) return ''
    footprints.push({kind, x, y, width, height, turn})
    return ''
  }
}}
for (const file of ['answers.js', 'layout.js', 'draw.js']) {
  vm.runInNewContext(readFileSync(join(__dirname, '../public/dom/plan', file), 'utf8'), {window})
}
const {compute, variants} = window.Planner
const {wishes, day} = window.PlanAnswers
const epsilon = 1e-6
const yard = {id: 'yard', x: -6, y: -116, width: 612, height: 116}
function inside(a, r) {
  return a.x >= r.x - epsilon && a.y >= r.y - epsilon &&
    a.x + a.width <= r.x + r.width + epsilon &&
    a.y + a.height <= r.y + r.height + epsilon
}
function overlap(a, b) {
  return Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x) > epsilon &&
    Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y) > epsilon
}

function checkFloor(plan, floor) {
  footprints.length = 0
  // The mini renderer uses identical furniture positions without the interactive overlay.
  window.drawHouse(plan, {floor, mini: true, furniture: true})
  const rooms = plan.rooms.filter(r => r.floor === floor)
  if (!floor) rooms.push(yard)
  const occupied = new Map()
  for (const a of footprints) {
    if (![a.x, a.y, a.width, a.height, a.turn].every(Number.isFinite) || a.width <= 0 || a.height <= 0) {
      assert.fail('Invalid footprint ' + JSON.stringify(a))
    }
    const room = rooms.find(r => inside(a, r))
    if (!room) assert.fail('Footprint crosses a room boundary ' + JSON.stringify(a))
    if (a.kind === 'rug') continue // Rugs can be underneath a sofa or table.
    if (!occupied.has(room.id)) occupied.set(room.id, [])
    const neighbours = occupied.get(room.id)
    for (const b of neighbours) {
      if (room.id === 'yard' && a.kind === 'plant' && b.kind === 'plant') continue
      if (overlap(a, b)) assert.fail('Overlap in ' + room.id + ': ' + JSON.stringify([a, b]))
    }
    neighbours.push(a)
  }
  if (!floor) assert.ok(occupied.get('main')?.some(a => a.kind === 'double'), 'Missing main bed')
  if (floor === Number(plan.loft)) {
    const second = occupied.get('second') || []
    assert.equal(second.filter(a => a.kind === 'single').length, plan.children, 'Child beds on wrong floor or missing')
    if (!plan.children) assert.ok(second.some(a => a.kind === 'sofa'), 'Missing guest sofa')
  }
}

function check(mask, t, variant, beds) {
  const w = wishes.map((_, i) => Boolean(mask & (1 << i)))
  for (const alternate of [true,false]) {
  const plan = compute({w, t}, {variant, beds, alternate})
  for (let floor = 0; floor <= Number(plan.loft); floor++) {
    try {
      checkFloor(plan, floor)
    } catch (error) {
      error.message += ' ' + JSON.stringify({mask, t, variant, beds, floor})
      throw error
    }
  }
  }
}

test('Furniture stays inside each room on both floors for all wishes, variants and bed counts', () => {
  const profiles = [
    day.map(() => -1), [2, 1, 0, 2, 2, 0], [0, 2, 0, 1, 2, 1],
    [1, 0, 1, 0, 0, 2], [0, 1, 2, 2, 0, -1], [2, 0, 2, 0, 1, 1]
  ]
  for (let mask = 0; mask < 2 ** wishes.length; mask++) {
    for (const {id} of variants) for (const beds of [0, 1, 2]) {
      for (const t of profiles) check(mask, t, id, beds)
    }
  }
})

test('Every day-answer combination, including omitted answers, has disjoint furniture', () => {
  // Rotate the other inputs deterministically instead of rendering the entire Cartesian product.
  const counts = day.map(scene => scene.options.length + 1)
  const total = counts.reduce((n, count) => n * count, 1)
  for (let index = 0; index < total; index++) {
    let code = index
    const t = counts.map(count => {
      const pick = code % count
      code = Math.floor(code / count)
      return pick - 1
    })
    const mask = (index ^ (index >>> 6)) % (2 ** wishes.length)
    check(mask, t, variants[index % variants.length].id, Math.floor(index / variants.length) % 3)
  }
})
