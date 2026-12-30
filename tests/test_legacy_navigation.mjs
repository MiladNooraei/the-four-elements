import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { dailyWisdomId, gapId, nearestWheelStop, successionWheel, wisdomBrowse, wrapIndex } from '../frontend/src/legacy/model.ts'

const exportUrl = new URL('../data/public/avatar_legacy.json', import.meta.url)
const legacy = JSON.parse(readFileSync(exportUrl, 'utf8'))

test('the wheel derives order from verified succession and keeps a separate gap', () => {
  const wheel = successionWheel([...legacy.avatars].reverse(), [...legacy.directSuccession].reverse())
  assert.deepEqual(wheel.map(stop => stop.id), ['wan', gapId, 'szeto', 'yangchen', 'kuruk', 'kyoshi', 'roku', 'aang', 'korra'])
  assert.equal(wheel.find(stop => stop.id === gapId).profile, undefined)
  for (const {from, to} of legacy.directSuccession) {
    assert.equal(wheel[wheel.findIndex(stop => stop.id === from) + 1]?.id, to)
  }
})

test('wheel selection chooses the shortest rotation even after repeated turns', () => {
  assert.equal(nearestWheelStop(0, 8, 9), -1)
  assert.equal(nearestWheelStop(8, 0, 9), 9)
  for (let current = -20; current <= 20; current++) {
    for (let target = 0; target < 9; target++) {
      const destination = nearestWheelStop(current, target, 9)
      assert.equal(wrapIndex(destination, 9), target)
      assert.ok(Math.abs(destination - current) <= 4)
    }
  }
})

test('daily wisdom is stable on the same local day and visits every curated entry', () => {
  const order = legacy.dailyWisdomOrder
  const seen = new Set()
  for (let day = 1; day <= order.length; day++) {
    const morning = new Date(2026, 9, day, 1, 5)
    const evening = new Date(2026, 9, day, 23, 59)
    const entry = dailyWisdomId(order, morning)
    assert.equal(entry, dailyWisdomId(order, evening))
    seen.add(entry)
  }
  assert.deepEqual(seen, new Set(order))
  assert.equal(dailyWisdomId([], new Date(2026, 9, 1)), undefined)
})

test('All Themes visits the whole wisdom collection and wraps both ways', () => {
  const collection = legacy.wisdom
  const first = wisdomBrowse(collection, 'all', collection[0].id)
  assert.equal(first.previous.id, collection.at(-1).id)
  assert.equal(first.entries.length, 32)
  const seen = new Set()
  let current = first.current.id
  for (let i = 0; i < collection.length; i++) {
    const state = wisdomBrowse(collection, 'all', current)
    assert.equal(state.index, i)
    seen.add(state.current.id)
    current = state.next.id
  }
  assert.equal(current, first.current.id)
  assert.deepEqual(seen, new Set(collection.map(item => item.id)))
})

test('each theme has an independent filtered sequence and counter', () => {
  for (const theme of Object.keys(legacy.themeLabels)) {
    const state = wisdomBrowse(legacy.wisdom, theme, 'elsewhere')
    assert.equal(state.index, 0)
    assert.equal(state.entries.length, 4)
    assert.ok(state.entries.every(item => item.theme === theme))
    assert.equal(state.previous.id, state.entries.at(-1).id)
    assert.equal(wisdomBrowse(legacy.wisdom, theme, state.next.id).index, 1)
    assert.equal(wisdomBrowse(legacy.wisdom, 'all', state.next.id).current.id, state.next.id)
  }
})
