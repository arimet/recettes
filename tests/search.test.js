import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalize, filterRecipes } from '../js/lib/search.js'

const r = (title, category, items = [], extra = {}) =>
  ({ id: normalize(title).replace(/ /g, '-'), title, category, sections: [{ items }], steps: ['x'], ...extra })
const recipes = [
  r('Tarte aux pommes flambée', 'dessert', [{ qty: 750, unit: 'g', name: 'pommes' }, { name: 'crème' }], { carnet: true }),
  r('Flan', 'dessert', [{ qty: 4, name: 'œuf', plural: 'œufs' }]),
  r('Éclair', 'dessert'),
  r('Flamiche', 'plat', [{ qty: 3, name: 'poireau', plural: 'poireaux' }], { carnet: true }),
  r('Cocktail', 'boisson', [], { tags: ['Saint-Valentin'] }),
]
const titles = (query, filter = 'tout') => filterRecipes(recipes, { query, filter }).map(x => x.title)

test('normalize', () => assert.equal(normalize('Œufs à la Crème'), 'oeufs a la creme'))
test('matches singular or plural', () => {
  assert.deepEqual(titles('poireaux'), ['Flamiche'])
  assert.deepEqual(titles('poireau'), ['Flamiche'])
})
test('ignores accents and ligatures', () => {
  assert.deepEqual(titles('oeuf'), ['Flan'])
  assert.deepEqual(titles('creme'), ['Tarte aux pommes flambée'])
})
test('every word must match', () => {
  assert.deepEqual(titles('tarte pommes'), ['Tarte aux pommes flambée'])
  assert.deepEqual(titles('tarte poires'), [])
})
test('matches tags', () => assert.deepEqual(titles('saint valentin'), ['Cocktail']))
test('filters', () => {
  assert.deepEqual(titles('', 'carnet'), ['Flamiche', 'Tarte aux pommes flambée'])
  assert.deepEqual(titles('', 'plat'), ['Flamiche'])
})
test('sorts by title, accents ignored', () => assert.deepEqual(titles('', 'dessert'), ['Éclair', 'Flan', 'Tarte aux pommes flambée']))
