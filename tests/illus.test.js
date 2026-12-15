import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { ILLUS, dish } from '../js/illus/index.js'

const recipes = JSON.parse(readFileSync(new URL('../data/recipes.json', import.meta.url)))

test('every recipe has its drawing', () => {
  const missing = recipes.filter(r => !ILLUS[r.id]).map(r => r.id)
  assert.deepEqual(missing, [])
})

test('a drawing is an svg whose ids are its own', () => {
  for (const r of recipes) {
    const s = dish(r.id)
    assert.match(s, /^<svg /, r.id)
    for (const [, id] of s.matchAll(/id="([^"]+)"/g)) assert.ok(id.startsWith(`${r.id}-`), `${r.id}: id ${id}`)
  }
})

test('there are no drawings for unknown recipes', () => {
  const ids = new Set(recipes.map(r => r.id))
  assert.deepEqual(Object.keys(ILLUS).filter(k => !ids.has(k)), [])
})
