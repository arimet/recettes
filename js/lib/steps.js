const N = String.raw`\d+(?:[,/]\d+)?`
const TIME = String.raw`(?<t1>${N})(?:\s*à\s*(?<t2>${N}))?\s*(?:(?<tm>minutes?|min|mn)(?:\s*(?<tms>\d{2})(?!\d))?|(?<th>heures?|d['’]heure|h)(?:\s*(?<thm>\d{2})(?!\d))?)`
const SPOON = String.raw`(?:cuill(?:erée|ère)s?|c\.)\s*à\s*`
const QTY = String.raw`(?<q1>${N})(?:\s*à\s*(?<q2>${N}))?\s*(?<u>${SPOON}soupe|${SPOON}café|cuill(?:erée|ère)s?|pincées?|litres?|kg|cl|ml|dl|g|l)`
// An oven or oil temperature, with its thermostat in brackets when the recipe gives both.
const DEG = String.raw`\d+\s*°\s*C?`
const THERMO = String.raw`(?:th\.|thermostat)\s*\d+(?:[/-]\d+)?`
const TEMP = String.raw`(?<temp>${DEG}(?:\s*\(${THERMO}\))?|${THERMO}(?:\s*\(${DEG}\))?)`
// No lookbehind: Safari before 16.4 refuses it and the whole app would not load.
const RE = new RegExp(String.raw`(?:${TIME}|${QTY}|${TEMP})(?![\p{L}'’])`, 'giu')
const GLUED = /[\p{L}\d,/]/u
const MAX_TIMER = 12 * 60

const num = s => {
  if (s == null) return null
  const [a, b] = s.split('/')
  return b ? Number(a) / Number(b) : Number(a.replace(',', '.'))
}

function unitOf(word) {
  const w = word.toLowerCase().replace(/\s+/g, ' ')
  if (w.includes('café')) return 'c. à café'
  if (w.includes('soupe') || w.startsWith('cuill')) return 'c. à soupe'
  if (w.startsWith('pinc')) return 'pincée'
  if (w.startsWith('litre')) return 'l'
  return w
}

// Splits a step into plain text, quantities with a unit, temperatures, and durations that become timers.
export function parseStep(text) {
  const out = []
  let last = 0
  const pushText = t => {
    if (!t) return
    const prev = out[out.length - 1]
    if (prev && prev.type === 'text') prev.text += t
    else out.push({ type: 'text', text: t })
  }
  for (const m of text.matchAll(RE)) {
    if (m.index > 0 && GLUED.test(text[m.index - 1])) continue
    pushText(text.slice(last, m.index))
    last = m.index + m[0].length
    const g = m.groups
    if (g.t1) {
      const minutes = g.tm
        ? num(g.t1) + (g.tms ? Number(g.tms) / 60 : 0)
        : num(g.t1) * 60 + (g.thm ? Number(g.thm) : 0)
      if (minutes <= MAX_TIMER) out.push({ type: 'timer', minutes, label: m[0] })
      else pushText(m[0])
    } else if (g.temp) {
      out.push({ type: 'temp', text: m[0] })
    } else {
      out.push({ type: 'qty', qty: num(g.q1), qtyMax: num(g.q2), unit: unitOf(g.u), text: m[0] })
    }
  }
  pushText(text.slice(last))
  return out
}
