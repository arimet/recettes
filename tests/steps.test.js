import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseStep } from '../js/lib/steps.js'

const kinds = s => parseStep(s).map(x => x.type).join(',')
const joined = s => parseStep(s).map(x => x.text ?? x.label).join('')

test('parseStep quantities', () => {
  assert.deepEqual(parseStep('Ajouter 150 g de sucre.'), [
    { type: 'text', text: 'Ajouter ' },
    { type: 'qty', qty: 150, qtyMax: null, unit: 'g', text: '150 g' },
    { type: 'text', text: ' de sucre.' }])
  assert.deepEqual(parseStep('1/2 cuillerée à café de cannelle')[0],
    { type: 'qty', qty: 0.5, qtyMax: null, unit: 'c. à café', text: '1/2 cuillerée à café' })
  assert.equal(parseStep('verser 1/2 litre de lait')[1].unit, 'l')
  assert.equal(parseStep('arroser de 5 cl de cognac')[1].qty, 5)
  assert.equal(kinds("chauffer l'huile"), 'text')
  assert.equal(kinds("environ 10 mm d'épaisseur"), 'text')
})

test('parseStep temperatures', () => {
  assert.deepEqual(parseStep("Chauffer l'huile à 180 °C."), [
    { type: 'text', text: "Chauffer l'huile à " },
    { type: 'temp', text: '180 °C' },
    { type: 'text', text: '.' }])
  assert.equal(parseStep('four à 180 °C (th. 6), 20 min')[1].text, '180 °C (th. 6)')
  assert.equal(parseStep('Préchauffer le four th. 7 (220 °C)')[1].text, 'th. 7 (220 °C)')
  assert.equal(parseStep('à four chaud, thermostat 6/7, 30 min')[1].text, 'thermostat 6/7')
  assert.equal(parseStep('à four moyen, th. 5-6')[1].text, 'th. 5-6')
  assert.equal(kinds('Cuire 1 h 30 à 160 °C'), 'text,timer,text,temp')
  assert.equal(kinds('le thé vert'), 'text')
})

test('parseStep timers', () => {
  assert.deepEqual(parseStep('Cuire 15 à 20 minutes.')[1], { type: 'timer', minutes: 15, label: '15 à 20 minutes' })
  assert.deepEqual(parseStep('laisser mijoter 1 h 30')[1], { type: 'timer', minutes: 90, label: '1 h 30' })
  assert.equal(parseStep('Cuire 2 h.')[1].minutes, 120)
  assert.equal(parseStep('au bout de 2 mn environ')[1].minutes, 2)
  assert.equal(parseStep('3 min de chaque côté')[0].minutes, 3)
  assert.equal(kinds('Mettre 24 h au réfrigérateur'), 'text')
})

test('parseStep keeps the whole text', () => {
  const s = 'Cuire 15 à 20 minutes avec 1,5 kg de pommes et 2 cuillerées à soupe de sucre.'
  assert.equal(joined(s), s)
  assert.equal(parseStep('1,5 kg')[0].qty, 1.5)
  assert.deepEqual(parseStep('2 à 3 cuillerées à soupe')[0],
    { type: 'qty', qty: 2, qtyMax: 3, unit: 'c. à soupe', text: '2 à 3 cuillerées à soupe' })
})

test('parseStep review fixes', () => {
  assert.deepEqual(parseStep('Les frire 1 min 30.')[1], { type: 'timer', minutes: 1.5, label: '1 min 30' })
  assert.equal(parseStep("Cuire 3/4 d'heure.")[1].minutes, 45)
  assert.equal(parseStep('1 cuillère à soupe de sucre')[0].unit, 'c. à soupe')
  assert.deepEqual(parseStep('Ajouter 1 cuillerée de farine')[1], { type: 'qty', qty: 1, qtyMax: null, unit: 'c. à soupe', text: '1 cuillerée' })
  assert.equal(kinds('x150 g'), 'text')
})
