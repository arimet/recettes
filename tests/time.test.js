import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatDuration, formatRemaining } from '../js/lib/time.js'

test('formatDuration', () => {
  assert.equal(formatDuration(45), '45 min')
  assert.equal(formatDuration(60), '1 h')
  assert.equal(formatDuration(90), '1 h 30')
  assert.equal(formatDuration(65), '1 h 05')
})

test('formatRemaining', () => {
  assert.equal(formatRemaining(0), '0:00')
  assert.equal(formatRemaining(-5), '0:00')
  assert.equal(formatRemaining(61_000), '1:01')
  assert.equal(formatRemaining(3_723_000), '1:02:03')
})
