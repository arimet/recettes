import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { validate, ingredientKey } from '../js/lib/validate.js'

const read = f => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'))

test('recipe data is valid', () => assert.deepEqual(validate(read('recipes.json'), read('aisles.json')), []))

// Same product under two names would be listed twice in the shopping list.
test('one name per product', () => {
  const keys = new Set(read('recipes.json').flatMap(r => r.sections.flatMap(s => s.items)).map(ingredientKey))
  const groups = [['biscuits à la cuiller', 'biscuits cuillers'], ['crème liquide', 'crème fraîche liquide'],
    ['chocolat pâtissier', 'chocolat à cuire', 'chocolat noir à cuire'], ['fécule de pomme de terre', 'fécule'],
    ['huile', 'huile de friture'], ['rhum', 'rhum brun'], ['crème fraîche', 'crème fraîche épaisse']]
  for (const g of groups) assert.ok(g.filter(k => keys.has(k)).length <= 1, g.join(' / '))
  assert.deepEqual(Object.keys(read('aisles.json')).filter(k => !keys.has(k) && k !== 'glaçons'), [])
})
