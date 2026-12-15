import { scaleQty, formatAmount, toBase } from './quantity.js'
import { AISLES } from './vocabulary.js'
import { ingredientKey } from './validate.js'

const add = (bucket, lo, hi, ranged) => {
  bucket.lo += lo
  bucket.hi += hi
  bucket.ranged ||= ranged
}
const amount = (b, unit) => formatAmount({ qty: b.lo, qtyMax: b.ranged ? b.hi : undefined, unit }, 1)
const newBucket = () => ({ lo: 0, hi: 0, ranged: false })

// Sums the ingredients of the selected recipes, grouped by aisle.
export function buildShoppingList(selection, byId, aisles) {
  const entries = new Map()
  for (const { id, portions } of selection) {
    const recipe = byId.get(id)
    if (!recipe) continue
    const factor = portions && recipe.portions ? portions / recipe.portions.count : 1
    for (const ing of recipe.sections.flatMap(s => s.items)) {
      const key = ingredientKey(ing)
      if (ing.optional || ing.made || aisles[key] === null) continue
      let e = entries.get(key)
      if (!e) {
        e = { key, name: ing.name, plural: null, aisle: AISLES.includes(aisles[key]) ? aisles[key] : 'Divers',
          mass: null, vol: null, volCl: false, count: null, units: new Map(), texts: new Set(), recipes: [] }
        entries.set(key, e)
      }
      if (ing.plural) { e.plural = ing.plural; e.name = ing.name }
      if (!e.recipes.includes(recipe.title)) e.recipes.push(recipe.title)
      if (ing.qty == null) {
        if (ing.qtyText) e.texts.add(ing.qtyText)
        continue
      }
      const unit = ing.unit ?? null
      const lo = scaleQty(ing.qty, factor, unit)
      const hi = ing.qtyMax != null ? scaleQty(ing.qtyMax, factor, unit) : lo
      const ranged = ing.qtyMax != null
      const base = toBase(lo, unit)
      if (base?.family === 'g') add(e.mass ??= newBucket(), base.value, toBase(hi, unit).value, ranged)
      else if (base) {
        add(e.vol ??= newBucket(), base.value, toBase(hi, unit).value, ranged)
        e.volCl ||= unit !== 'ml'
      } else if (!unit) add(e.count ??= newBucket(), lo, hi, ranged)
      else {
        if (!e.units.has(unit)) e.units.set(unit, newBucket())
        add(e.units.get(unit), lo, hi, ranged)
      }
    }
  }
  const items = [...entries.values()].map(e => {
    const parts = []
    if (e.mass) parts.push(amount(e.mass, 'g'))
    if (e.vol) parts.push(e.volCl ? amount({ ...e.vol, lo: e.vol.lo / 10, hi: e.vol.hi / 10 }, 'cl') : amount(e.vol, 'ml'))
    if (e.count) parts.push(amount({ ...e.count, lo: Math.ceil(e.count.lo - 1e-9), hi: Math.ceil(e.count.hi - 1e-9) }, null))
    for (const [unit, b] of e.units) parts.push(amount(b, unit))
    parts.push(...e.texts)
    const plural = e.plural && ((e.count && e.count.lo > 1) || e.mass || e.vol)
    return { key: e.key, aisle: e.aisle, name: plural ? e.plural : e.name, amounts: parts.join(' + '), recipes: e.recipes }
  })
  return AISLES.map(aisle => ({
    aisle,
    items: items.filter(i => i.aisle === aisle)
      .sort((a, b) => a.name.localeCompare(b.name, 'fr'))
      .map(({ aisle: _, ...item }) => item),
  })).filter(g => g.items.length)
}

export function shoppingText(groups, checked) {
  const blocks = groups.map(g => {
    const lines = g.items.filter(i => !checked.has(i.key)).map(i => `- ${i.amounts ? i.amounts + ' ' : ''}${i.name}`)
    return lines.length ? `${g.aisle.toUpperCase()}\n${lines.join('\n')}` : null
  }).filter(Boolean)
  return ['Courses', ...blocks].join('\n\n') + '\n'
}
