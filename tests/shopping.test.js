import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildShoppingList, shoppingText } from '../js/lib/shopping.js'

const r = (id, title, items, count = 6) =>
  ({ id, title, category: 'plat', portions: { count, unit: 'personnes' }, sections: [{ items }], steps: ['x'] })
const aisles = { 'œufs': 'Crèmerie', farine: 'Épicerie', crème: 'Crèmerie', beurre: 'Crèmerie', eau: null, sel: 'Placard', persil: 'Fruits et légumes' }
const build = (recipes, selection = recipes.map(x => ({ id: x.id, portions: null }))) =>
  buildShoppingList(selection, new Map(recipes.map(x => [x.id, x])), aisles)
const only = groups => groups.flatMap(g => g.items)
const egg = { qty: 3, name: 'œuf', plural: 'œufs' }

test('sums the same ingredient across recipes', () => {
  const [item] = only(build([r('a', 'A', [egg]), r('b', 'B', [egg])]))
  assert.deepEqual(item, { key: 'œufs', name: 'œufs', amounts: '6', recipes: ['A', 'B'] })
})
test('converts summed mass', () => {
  const items = only(build([r('a', 'A', [{ qty: 200, unit: 'g', name: 'farine' }]), r('b', 'B', [{ qty: 1, unit: 'kg', name: 'farine' }])]))
  assert.equal(items[0].amounts, '1,2 kg')
})
test('sums volumes in cl', () => {
  const items = only(build([r('a', 'A', [{ qty: 25, unit: 'cl', name: 'crème' }]), r('b', 'B', [{ qty: 200, unit: 'ml', name: 'crème' }])]))
  assert.equal(items[0].amounts, '45 cl')
})
test('keeps vague amounts beside numbers', () => {
  const items = only(build([r('a', 'A', [{ qty: 250, unit: 'g', name: 'beurre' }, { qtyText: 'un bon morceau', name: 'beurre' }])]))
  assert.equal(items[0].amounts, '250 g + un bon morceau')
})
test('lists other units after mass', () => {
  const items = only(build([r('a', 'A', [{ qty: 2, unit: 'c. à soupe', name: 'farine' }, { qty: 200, unit: 'g', name: 'farine' }])]))
  assert.equal(items[0].amounts, '200 g + 2 c. à soupe')
})
test('scales to the chosen portions', () => {
  const recipes = [r('a', 'A', [egg])]
  assert.equal(only(build(recipes, [{ id: 'a', portions: 3 }]))[0].amounts, '2')
})
test('leaves out water, optional and made ingredients', () => {
  const items = only(build([r('a', 'A', [{ qty: 1, unit: 'l', name: 'eau' }, { qty: 1, name: 'persil', optional: true }, { qty: 2, unit: 'dl', name: 'crème', made: true }])]))
  assert.deepEqual(items, [])
})
test('unknown aisle goes to Divers, Placard comes last', () => {
  const groups = build([r('a', 'A', [{ name: 'sel' }, { qty: 1, name: 'citron confit' }, egg])])
  assert.deepEqual(groups.map(g => g.aisle), ['Crèmerie', 'Divers', 'Placard'])
})
test('ignores unknown ids', () => {
  assert.deepEqual(build([r('a', 'A', [egg])], [{ id: 'gone', portions: 4 }]), [])
})
test('shoppingText leaves out checked items and empty groups', () => {
  const groups = [
    { aisle: 'Crèmerie', items: [{ key: 'œufs', name: 'œufs', amounts: '6', recipes: [] }] },
    { aisle: 'Épicerie', items: [{ key: 'farine', name: 'farine', amounts: '200 g', recipes: [] }, { key: 'sucre', name: 'sucre', amounts: '100 g', recipes: [] }] },
    { aisle: 'Placard', items: [{ key: 'sel', name: 'sel', amounts: '', recipes: [] }] },
  ]
  assert.equal(shoppingText(groups, new Set(['farine'])), 'Courses\n\nCRÈMERIE\n- 6 œufs\n\nÉPICERIE\n- 100 g sucre\n\nPLACARD\n- sel\n')
  assert.equal(shoppingText(groups, new Set(['œufs', 'farine', 'sucre', 'sel'])), 'Courses\n')
})

test('countable totals are rounded up', () => {
  const onion = qty => ({ qty, name: 'oignon rouge', plural: 'oignons rouges' })
  const items = buildShoppingList([{ id: 'a', portions: null }, { id: 'b', portions: null }],
    new Map([['a', r('a', 'A', [onion(0.2)])], ['b', r('b', 'B', [onion(2)])]]), { 'oignons rouges': 'Fruits et légumes' })
  assert.equal(items[0].items[0].amounts, '3')
})
