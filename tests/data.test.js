import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { validate } from '../js/lib/validate.js'

const read = f => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'))

test('recipe data is valid', () => assert.deepEqual(validate(read('recipes.json'), read('aisles.json')), []))
