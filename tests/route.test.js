import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseRoute } from '../js/lib/route.js'
import { esc } from '../js/lib/html.js'

test('parseRoute', () => {
  assert.deepEqual(parseRoute(''), { view: 'home' })
  assert.deepEqual(parseRoute('#/'), { view: 'home' })
  assert.deepEqual(parseRoute('#/r/quiche-lorraine'), { view: 'recipe', id: 'quiche-lorraine' })
  assert.deepEqual(parseRoute('#/courses'), { view: 'shopping' })
  assert.deepEqual(parseRoute('#/imprimer'), { view: 'print', ids: null })
  assert.deepEqual(parseRoute('#/imprimer?ids=a,b'), { view: 'print', ids: ['a', 'b'] })
  assert.deepEqual(parseRoute('#/xyz'), { view: 'home' })
})

test('esc', () => assert.equal(esc(`<a href="x">l'œuf & co</a>`), '&lt;a href=&quot;x&quot;&gt;l&#39;œuf &amp; co&lt;/a&gt;'))
