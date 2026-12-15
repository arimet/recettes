const N = String.raw`\d+(?:[,/]\d+)?`
const TIME = String.raw`(?<t1>${N})(?:\s*à\s*(?<t2>${N}))?\s*(?:(?<tm>minutes?|min|mn)|(?<th>heures?|h)(?:\s*(?<thm>\d{2})(?!\d))?)`
const QTY = String.raw`(?<q1>${N})(?:\s*à\s*(?<q2>${N}))?\s*(?<u>cuillerées?\s+à\s+soupe|cuillerées?\s+à\s+café|c\.\s*à\s*soupe|c\.\s*à\s*café|pincées?|litres?|kg|cl|ml|dl|g|l)`
const RE = new RegExp(String.raw`(?<![\p{L}\d,/])(?:${TIME}|${QTY})(?![\p{L}'’])`, 'giu')
const MAX_TIMER = 12 * 60

const num = s => {
  if (s == null) return null
  const [a, b] = s.split('/')
  return b ? Number(a) / Number(b) : Number(a.replace(',', '.'))
}

function unitOf(word) {
  const w = word.toLowerCase().replace(/\s+/g, ' ')
  if (w.includes('soupe')) return 'c. à soupe'
  if (w.includes('café')) return 'c. à café'
  if (w.startsWith('pinc')) return 'pincée'
  if (w.startsWith('litre')) return 'l'
  return w
}

// Splits a step into plain text, quantities with a unit, and durations that become timers.
export function parseStep(text) {
  const out = []
  let last = 0
  const pushText = t => {
    if (!t) return
    const prev = out.at(-1)
    if (prev?.type === 'text') prev.text += t
    else out.push({ type: 'text', text: t })
  }
  for (const m of text.matchAll(RE)) {
    pushText(text.slice(last, m.index))
    last = m.index + m[0].length
    const g = m.groups
    if (g.t1) {
      const minutes = g.tm ? num(g.t1) : num(g.t1) * 60 + (g.thm ? Number(g.thm) : 0)
      if (minutes <= MAX_TIMER) out.push({ type: 'timer', minutes, label: m[0] })
      else pushText(m[0])
    } else {
      out.push({ type: 'qty', qty: num(g.q1), qtyMax: num(g.q2), unit: unitOf(g.u), text: m[0] })
    }
  }
  pushText(text.slice(last))
  return out
}
