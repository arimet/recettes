import { UNITS } from './quantity.js'
import { CATEGORIES, AISLES } from './vocabulary.js'

export const ingredientKey = ing => (ing.plural ?? ing.name).toLowerCase()

export function validate(recipes, aisles) {
  const errors = []
  const ids = new Set()
  const all = new Set(recipes.map(r => r.id))
  for (const r of recipes) {
    const err = msg => errors.push(`${r.id}: ${msg}`)
    if (!/^[a-z0-9-]+$/.test(r.id ?? '')) err('bad id')
    if (ids.has(r.id)) err('duplicate id')
    ids.add(r.id)
    if (!r.title) err('missing title')
    if (!CATEGORIES.some(c => c.id === r.category)) err(`unknown category "${r.category}"`)
    if (r.portions && !(r.portions.count > 0)) err('portions.count must be > 0')
    if (!r.steps?.length) err('no steps')
    for (const ing of (r.sections ?? []).flatMap(s => s.items)) {
      if (!ing.name) { err('ingredient without name'); continue }
      if (ing.unit != null && !UNITS.includes(ing.unit)) err(`unknown unit "${ing.unit}" (${ing.name})`)
      if (ing.qty != null && !(ing.qty > 0)) err(`qty must be > 0 (${ing.name})`)
      if (ing.recipe && !all.has(ing.recipe)) err(`unknown recipe link "${ing.recipe}"`)
      if (ing.made) continue
      const key = ingredientKey(ing)
      if (!(key in aisles)) err(`no aisle for "${key}"`)
      else if (aisles[key] !== null && !AISLES.includes(aisles[key])) err(`unknown aisle "${aisles[key]}" for "${key}"`)
    }
  }
  return errors
}
