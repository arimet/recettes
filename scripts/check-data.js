import { readFileSync } from 'node:fs'
import { validate } from '../js/lib/validate.js'

const read = f => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'))
const recipes = read('recipes.json')
const errors = validate(recipes, read('aisles.json'))
if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`OK: ${recipes.length} recipes`)
