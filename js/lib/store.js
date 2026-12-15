const P = 'recettes.'
const TTL = 12 * 3600_000
const EMPTY_COOKING = () => ({ checked: [], step: null })

// Everything is kept in memory first; the browser storage is a best-effort copy
// (it can throw in private mode or when full).
export function createStore(storage, now = () => Date.now()) {
  const read = (key, isValid, fallback) => {
    try {
      const v = JSON.parse(storage.getItem(P + key))
      return isValid(v) ? v : fallback
    } catch { return fallback }
  }
  const write = (key, value) => {
    try { storage.setItem(P + key, JSON.stringify(value)) } catch { /* memory copy still works */ }
  }
  const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v)

  let selection = read('selection', Array.isArray, [])
  const portions = read('portions', isObject, {})
  let checks = new Set(read('checks', Array.isArray, []))
  let timers = read('timers', Array.isArray, [])
  const cooking = new Map()

  return {
    getSelection: () => [...selection],
    isSelected: id => selection.includes(id),
    toggleSelected(id) {
      selection = selection.includes(id) ? selection.filter(x => x !== id) : [...selection, id]
      write('selection', selection)
    },
    clearSelection() {
      selection = []
      checks = new Set()
      write('selection', selection)
      write('checks', [])
    },
    getPortions: id => portions[id] ?? null,
    setPortions(id, n) {
      portions[id] = n
      write('portions', portions)
    },
    getCooking(id) {
      if (!cooking.has(id)) cooking.set(id, read('cooking.' + id, isObject, null))
      const c = cooking.get(id)
      if (!c || now() - c.savedAt > TTL) return EMPTY_COOKING()
      return { checked: Array.isArray(c.checked) ? c.checked : [], step: c.step ?? null }
    },
    setCooking(id, state) {
      const c = { ...state, savedAt: now() }
      cooking.set(id, c)
      write('cooking.' + id, c)
    },
    resetCooking(id) {
      cooking.set(id, null)
      try { storage.removeItem(P + 'cooking.' + id) } catch { /* ignore */ }
    },
    getChecks: () => new Set(checks),
    toggleCheck(key) {
      if (!checks.delete(key)) checks.add(key)
      write('checks', [...checks])
    },
    getTimers: () => timers,
    setTimers(list) {
      timers = list
      write('timers', timers)
    },
  }
}
