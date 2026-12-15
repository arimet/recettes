import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const read = f => readFileSync(new URL(f, root), 'utf8')
export const jsFiles = readdirSync(new URL('js/', root), { recursive: true }).filter(f => f.endsWith('.js')).map(f => `js/${f}`)

// A single unsupported construct stops every module from loading: a blank page on iOS before 16.4.
test('no syntax older Safari lacks', () => {
  for (const f of jsFiles) {
    const src = read(f)
    assert.doesNotMatch(src, /\(\?<[!=]/, `${f}: regex lookbehind`)
    assert.doesNotMatch(src, /\.at\(/, `${f}: Array.prototype.at`)
  }
})

test('the service worker precaches every app file', () => {
  const listed = [...read('sw.js').matchAll(/'([^']+)'/g)].map(m => m[1])
  const fonts = readdirSync(new URL('fonts/', root)).filter(f => f.endsWith('.woff2')).map(f => `fonts/${f}`)
  for (const f of [...jsFiles, ...fonts, 'index.html', 'css/style.css', 'css/print.css', 'data/recipes.json', 'data/aisles.json', 'manifest.webmanifest']) {
    assert.ok(listed.includes(f), `${f} missing from sw.js`)
  }
})
