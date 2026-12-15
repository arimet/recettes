import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { TERMS, splitTerms } from '../js/lib/glossary.js'

const recipes = JSON.parse(readFileSync(new URL('../data/recipes.json', import.meta.url)))
const foncer = TERMS.find(t => t.word === 'foncer')

test('a term in a step carries its definition', () => {
  assert.deepEqual(splitTerms('Foncer la tourtière'), [
    { text: 'Foncer', def: foncer.def },
    { text: ' la ' },
    { text: 'tourtière', def: TERMS.find(t => t.word === 'tourtière').def },
  ])
})

test('a term inside a longer word is left alone', () => {
  assert.deepEqual(splitTerms('Il faut retamiser'), [{ text: 'Il faut retamiser' }])
})

test('each term is explained once per recipe', () => {
  const seen = new Set()
  assert.equal(splitTerms('Foncer le moule.', seen).length, 2)
  assert.deepEqual(splitTerms('Foncer le second.', seen), [{ text: 'Foncer le second.' }])
})

test('every term appears in at least one recipe step', () => {
  const steps = recipes.flatMap(r => r.steps)
  for (const t of TERMS) assert.ok(steps.some(s => splitTerms(s).some(p => p.def === t.def)), t.word)
})
