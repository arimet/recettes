import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createStore } from '../js/lib/store.js'

const fakeStorage = (init = {}) => {
  const m = new Map(Object.entries(init))
  return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }
}
const H = 3600_000

test('selection toggles and portions persist', () => {
  const storage = fakeStorage()
  const s = createStore(storage)
  s.toggleSelected('a'); s.toggleSelected('a')
  assert.equal(s.isSelected('a'), false)
  s.setPortions('a', 4)
  assert.equal(createStore(storage).getPortions('a'), 4)
  assert.equal(createStore(storage).getPortions('b'), null)
})

test('cooking state expires after 12 h', () => {
  const storage = fakeStorage()
  let t = 1_000_000
  createStore(storage, () => t).setCooking('a', { checked: ['0-1'], step: 2 })
  t += 11 * H
  assert.deepEqual(createStore(storage, () => t).getCooking('a'), { checked: ['0-1'], step: 2 })
  t += H + 1
  assert.deepEqual(createStore(storage, () => t).getCooking('a'), { checked: [], step: null })
})

test('resetCooking forgets the state', () => {
  const s = createStore(fakeStorage())
  s.setCooking('a', { checked: ['0-1'], step: 1 })
  s.resetCooking('a')
  assert.deepEqual(s.getCooking('a'), { checked: [], step: null })
})

test('clearSelection also clears the checks', () => {
  const s = createStore(fakeStorage())
  s.toggleSelected('a'); s.toggleCheck('œufs')
  s.clearSelection()
  assert.deepEqual(s.getSelection(), [])
  assert.equal(s.getChecks().size, 0)
})

test('corrupted values read as defaults', () => {
  const s = createStore(fakeStorage({ 'recettes.selection': '{oops', 'recettes.checks': '42' }))
  assert.deepEqual(s.getSelection(), [])
  assert.equal(s.getChecks().size, 0)
})

test('survives a storage that throws', () => {
  const storage = { getItem: () => { throw new Error('denied') }, setItem: () => { throw new Error('quota') }, removeItem: () => { throw new Error('denied') } }
  const s = createStore(storage)
  s.toggleSelected('a')
  assert.equal(s.isSelected('a'), true)
  s.setTimers([{ id: 't' }])
  assert.deepEqual(s.getTimers(), [{ id: 't' }])
})

test('shopping ticks expire after 12 h', () => {
  const storage = fakeStorage()
  let t = 1_000_000
  createStore(storage, () => t).toggleCheck('œufs')
  t += 11 * H
  assert.equal(createStore(storage, () => t).getChecks().has('œufs'), true)
  t += H + 1
  assert.equal(createStore(storage, () => t).getChecks().size, 0)
})

test('badly shaped stored values read as defaults', () => {
  const s = createStore(fakeStorage({
    'recettes.timers': '[null, {"id": "t"}]',
    'recettes.portions': '{"a": "6", "b": 0, "c": -2, "d": 4}',
  }))
  assert.deepEqual(s.getTimers(), [])
  assert.equal(s.getPortions('a'), null)
  assert.equal(s.getPortions('b'), null)
  assert.equal(s.getPortions('c'), null)
  assert.equal(s.getPortions('d'), 4)
})
