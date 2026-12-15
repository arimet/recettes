import { test } from 'node:test'
import assert from 'node:assert/strict'
import { scaleQty, formatQty, formatAmount, toBase, portionStep, clampPortions, portionsLabel } from '../js/lib/quantity.js'

test('scaleQty', () => {
  assert.equal(scaleQty(0.3333, 1, 'verre'), 0.3333)
  assert.equal(scaleQty(3, 2 / 3, null), 2)
  assert.equal(scaleQty(3, 1 / 6, null), 1)
  assert.equal(scaleQty(0.5, 2, null), 1)
  assert.equal(scaleQty(0.2, 2, null), 0.5)
  assert.equal(scaleQty(200, 2 / 3, 'g'), 130)
  assert.equal(scaleQty(75, 2 / 3, 'g'), 50)
  assert.equal(scaleQty(3, 0.5, 'g'), 2)
  assert.equal(scaleQty(8, 0.5, 'cl'), 4)
  assert.equal(scaleQty(1, 1.5, 'kg'), 1.5)
  assert.equal(scaleQty(2, 0.75, 'c. à soupe'), 1.5)
  assert.equal(scaleQty(1, 0.25, 'pincée'), 0.5)
})

test('formatQty', () => {
  assert.equal(formatQty(1200, 'g'), '1,2 kg')
  assert.equal(formatQty(0.5, 'kg'), '500 g')
  assert.equal(formatQty(1500, 'ml'), '1,5 l')
  assert.equal(formatQty(0.5, 'l'), '50 cl')
  assert.equal(formatQty(1, 'dl'), '10 cl')
  assert.equal(formatQty(150, 'ml'), '150 ml')
  assert.equal(formatQty(0.5, 'c. à café'), '½ c. à café')
  assert.equal(formatQty(1.5, 'c. à soupe'), '1 ½ c. à soupe')
  assert.equal(formatQty(2, 'pincée'), '2 pincées')
  assert.equal(formatQty(2, 'tasse'), '2 tasses')
  assert.equal(formatQty(0.3333, 'verre'), '⅓ verre')
  assert.equal(formatQty(6, null), '6')
  assert.equal(formatQty(0.5, null), '½')
})

test('formatAmount', () => {
  assert.equal(formatAmount({ qty: 5, qtyMax: 10, unit: 'cl' }), '5 à 10 cl')
  assert.equal(formatAmount({ qtyText: 'un bon morceau' }), 'un bon morceau')
  assert.equal(formatAmount({ qty: 3 }, 2 / 3), '2')
  assert.equal(formatAmount({}), '')
})

test('toBase', () => {
  assert.deepEqual(toBase(1.2, 'kg'), { value: 1200, family: 'g' })
  assert.deepEqual(toBase(25, 'cl'), { value: 250, family: 'ml' })
  assert.equal(toBase(2, 'pincée'), null)
})

test('clampPortions', () => {
  assert.equal(portionStep(6), 1)
  assert.equal(portionStep(500), 250)
  assert.equal(clampPortions(0, 6), 1)
  assert.equal(clampPortions(-3, 6), 1)
  assert.equal(clampPortions(100, 500), 250)
  assert.equal(clampPortions(800, 500), 750)
})

test('portionsLabel', () => {
  assert.equal(portionsLabel(6, 'personnes'), '6 personnes')
  assert.equal(portionsLabel(1, 'personnes'), '1 personne')
  assert.equal(portionsLabel(1, 'gros bols'), '1 gros bol')
  assert.equal(portionsLabel(1, 'tartes'), '1 tarte')
  assert.equal(portionsLabel(500, 'g de pâte'), '500 g de pâte')
})
