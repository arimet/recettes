import { test } from 'node:test'
import assert from 'node:assert/strict'
import { validate } from '../js/lib/validate.js'

const ok = (over = {}, item = {}) => ({
  id: 'ok', title: 'Omelette', category: 'plat',
  sections: [{ items: [{ qty: 2, name: 'œuf', plural: 'œufs', ...item }] }],
  steps: ['Battre les œufs.'], ...over,
})
const aisles = { 'œufs': 'Crèmerie' }
const one = (errors, text) => assert.ok(errors.length === 1 && errors[0].includes(text), JSON.stringify(errors))

test('accepts a valid recipe', () => assert.deepEqual(validate([ok()], aisles), []))
test('rejects a duplicate id', () => one(validate([ok(), ok()], aisles), 'duplicate id'))
test('rejects an unknown unit', () => one(validate([ok({}, { unit: 'cuillère' })], aisles), 'unknown unit'))
test('rejects a link to a missing recipe', () => one(validate([ok({}, { recipe: 'nope' })], aisles), 'unknown recipe link'))
test('requires an aisle', () => one(validate([ok()], {}), 'no aisle for "œufs"'))
test('made ingredients need no aisle', () => assert.deepEqual(validate([ok({}, { made: true })], {}), []))
test('rejects an unknown category', () => one(validate([ok({ category: 'salé' })], aisles), 'unknown category'))
