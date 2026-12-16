const test = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
const vm = require('node:vm')

const source = file => readFileSync(join(__dirname, '../public/dom', file), 'utf8')
// Compare with chapter one directly so edits to its labels or order can't silently break a saved plan.
const book = source('purpose/book.js')
const {wishes, questions, key} = vm.runInNewContext(
  book.slice(book.indexOf('const wishes'), book.indexOf('let state')) + '\n;({wishes, questions, key})')
const time = source('purpose/time.js')
const day = vm.runInNewContext(time.slice(time.indexOf('const day'), time.indexOf('const answers')) + '\n;day')
const plain = data => JSON.parse(JSON.stringify(data))

function plan(storage) {
  const window = {localStorage: storage}
  vm.runInNewContext(source('plan/answers.js'), {window, localStorage: storage})
  return window.PlanAnswers
}

test('The planner reads all wishes, questions and 18 time choices stored by chapter one', () => {
  const data = {note: 'Мой дом'}
  const api = plan({getItem: k => k === key ? JSON.stringify(data) : null})
  assert.deepEqual(plain(api.wishes), plain(wishes.map(w => w[0])))
  assert.deepEqual(plain(api.questions), plain(questions))
  assert.deepEqual(plain(api.day), plain(day.map(([time, , title, , options]) => ({time, title, options}))))
  for (let i = 0; i < 3; i++) {
    wishes.forEach((_, j) => { data['w' + j] = j % 3 === i })
    questions.forEach((_, j) => { data['q' + j] = j % 3 === i })
    day.forEach((scene, j) => { data['t' + j] = scene[4][i] })
    const expected = {w: Array.from({length: 6}, (_, j) => j % 3 === i),
      t: Array(6).fill(i), q: Array.from({length: 7}, (_, j) => j % 3 === i), note: data.note}
    assert.deepEqual(plain(api.read()), expected)
    assert.deepEqual(plain(api.load(data)), expected)
  }
})

test('Saving merges selections with current answers and removes cleared fields', () => {
  let data = {w2: true, t3: day[3][4][0], q5: true, note: 'Было', extra: {a: 1}}
  let writes = 0
  const api = plan({getItem: () => JSON.stringify(data), setItem(k, value) {
    assert.equal(k, key)
    writes++
    data = JSON.parse(value)
  }})
  const edits = api.read()
  assert.equal(writes, 0)
  data.note = 'Новая запись'
  data.q3 = true
  edits.w[2] = false
  edits.w[0] = true
  edits.t = [2, 1, 0, -1, -1, 2]
  assert.equal(api.save(edits), true)
  assert.equal(writes, 1)
  assert.deepEqual(data, {q5: true, q3: true, note: 'Новая запись', extra: {a: 1}, w0: true,
    t0: day[0][4][2], t1: day[1][4][1], t2: day[2][4][0], t5: day[5][4][2]})
})

test('Missing, corrupt or blocked storage leaves the planner usable', () => {
  const empty = {w: Array(6).fill(false), t: Array(6).fill(-1), q: Array(7).fill(false), note: ''}
  for (const store of [undefined, {getItem() { throw Error('blocked') }}, {getItem: () => '{'},
    {getItem: () => null, setItem() { throw Error('full') }}]) {
    const api = plan(store)
    assert.deepEqual(plain(api.read()), empty)
    assert.deepEqual(plain(api.load({t0: 'unknown', note: 42})), empty)
    assert.equal(api.save(empty), false)
  }
})
