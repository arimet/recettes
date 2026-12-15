export const UNITS = ['g', 'kg', 'ml', 'cl', 'dl', 'l', 'c. à soupe', 'c. à café', 'pincée', 'gousse',
  'botte', 'bouquet', 'branche', 'boîte', 'sachet', 'barquette', 'verre', 'tranche', 'feuille', 'tasse', 'cm']

const MASS = { g: 1, kg: 1000 }
const VOLUME = { ml: 1, cl: 10, dl: 100, l: 1000 }
const WORDS = new Set(['pincée', 'gousse', 'botte', 'bouquet', 'branche', 'boîte', 'sachet', 'barquette',
  'verre', 'tranche', 'feuille', 'tasse'])
const FRACTIONS = [[0.25, '¼'], [0.5, '½'], [0.75, '¾'], [1 / 3, '⅓'], [2 / 3, '⅔']]

const half = n => Math.max(0.5, Math.round(n * 2) / 2)
const clean = n => Math.round(n * 1e6) / 1e6

export function toBase(qty, unit) {
  if (unit in MASS) return { value: clean(qty * MASS[unit]), family: 'g' }
  if (unit in VOLUME) return { value: clean(qty * VOLUME[unit]), family: 'ml' }
  return null
}

export function scaleQty(qty, factor, unit) {
  if (factor === 1) return qty
  const base = toBase(qty, unit)
  if (base) {
    const v = base.value * factor
    const step = v < 10 ? 1 : v < 100 ? 5 : 10
    const rounded = Math.max(1, Math.round(v / step) * step)
    return clean(rounded / (MASS[unit] ?? VOLUME[unit]))
  }
  if (!unit && Number.isInteger(qty)) return Math.max(1, Math.round(qty * factor))
  return half(qty * factor)
}

const decimal = n => String(Math.round(n * 100) / 100).replace('.', ',')

function fraction(n) {
  let whole = Math.floor(n)
  const rest = n - whole
  if (rest > 0.98) return String(whole + 1)
  if (rest < 0.02) return String(whole)
  const f = FRACTIONS.find(([v]) => Math.abs(v - rest) <= 0.02)
  if (!f) return decimal(n)
  return whole ? `${whole} ${f[1]}` : f[1]
}

// Number and unit as displayed, kept apart so a range can share one unit.
function parts(qty, unit) {
  const base = toBase(qty, unit)
  if (base?.family === 'g') {
    return base.value < 1000 ? { num: decimal(base.value), unit: 'g' } : { num: decimal(base.value / 1000), unit: 'kg' }
  }
  if (base) {
    if (base.value >= 1000) return { num: decimal(base.value / 1000), unit: 'l' }
    return unit === 'ml' ? { num: decimal(base.value), unit: 'ml' } : { num: decimal(base.value / 10), unit: 'cl' }
  }
  if (!unit) return { num: fraction(qty), unit: '' }
  return { num: fraction(qty), unit: WORDS.has(unit) && qty > 1 ? unit + 's' : unit }
}

const join = p => (p.unit ? `${p.num} ${p.unit}` : p.num)

export const formatQty = (qty, unit) => join(parts(qty, unit ?? null))

export function formatAmount(ing, factor = 1) {
  if (ing.qty == null) return ing.qtyText ?? ''
  const unit = ing.unit ?? null
  const lo = parts(scaleQty(ing.qty, factor, unit), unit)
  if (ing.qtyMax == null) return join(lo)
  const hi = parts(scaleQty(ing.qtyMax, factor, unit), unit)
  return lo.unit === hi.unit || (WORDS.has(unit) && lo.unit === unit) ? `${lo.num} à ${join(hi)}` : `${join(lo)} à ${join(hi)}`
}

export const portionStep = count => (count <= 12 ? 1 : count / 2)

export function clampPortions(n, count) {
  const step = portionStep(count)
  return Math.max(step, Math.round(n / step) * step)
}

// Portion units are stored in the plural; "1 personne", "1 gros bol".
export function portionsLabel(n, unit) {
  const text = n >= 2 ? unit : unit.split(' ').map(w => (w.length > 3 && w.endsWith('s') && w !== 'gros' ? w.slice(0, -1) : w)).join(' ')
  return `${fraction(n)} ${text}`
}
