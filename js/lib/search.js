import { CATEGORIES } from './vocabulary.js'

export const normalize = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  .replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/['’-]/g, ' ').replace(/\s+/g, ' ').trim()

const haystack = r => normalize([
  r.title,
  ...r.sections.flatMap(s => s.items.flatMap(i => [i.name, i.plural ?? ''])),
  ...(r.tags ?? []),
  CATEGORIES.find(c => c.id === r.category)?.label ?? '',
].join(' '))

// ponytail: haystack rebuilt on every keystroke, fine for ~60 recipes; cache it if the list grows past a few hundred.
export function filterRecipes(recipes, { query, filter }) {
  const words = normalize(query).split(' ').filter(Boolean).map(w => w.replace(/[sx]$/, ''))
  return recipes
    .filter(r => filter === 'tout' || (filter === 'carnet' ? r.carnet : r.category === filter))
    .filter(r => { const h = haystack(r); return words.every(w => h.includes(w)) })
    .sort((a, b) => a.title.localeCompare(b.title, 'fr', { sensitivity: 'base' }))
}
