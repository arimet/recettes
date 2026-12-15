import { formatRemaining } from './lib/time.js'
import { esc } from './lib/html.js'
import { ICONS } from './icons.js'

let tray, store, status, audio = null, interval = null, shape = ''

export function initTimers(el, s) {
  tray = el
  store = s
  status = document.createElement('p')
  status.className = 'sr-only'
  status.setAttribute('role', 'status')
  document.body.append(status)
  tray.onclick = e => {
    const stop = e.target.closest('[data-stop]')
    if (!stop) return
    store.setTimers(store.getTimers().filter(t => t.id !== stop.dataset.stop))
    tick()
  }
  tick()
}

// Called from a tap, so the browser lets the sound play later.
export function startTimer({ minutes, label, recipeTitle }) {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)()
    audio.resume()
  } catch { audio = null }
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
  store.setTimers([...store.getTimers(), { id, label, recipeTitle, endsAt: Date.now() + minutes * 60_000 }])
  tick()
}

function ring(t) {
  status.textContent = `Minuteur terminé : ${t.recipeTitle}, ${t.label}`
  // Browsers refuse vibration before the first tap (timer ended while the page was closed).
  if (navigator.userActivation?.hasBeenActive ?? true) navigator.vibrate?.([300, 150, 300, 150, 300])
  if (!audio) return
  const t0 = audio.currentTime
  for (let i = 0; i < 3; i++) {
    const osc = audio.createOscillator()
    const gain = audio.createGain()
    osc.frequency.value = 880
    gain.gain.value = 0.3
    osc.connect(gain).connect(audio.destination)
    osc.start(t0 + i * 0.35)
    osc.stop(t0 + i * 0.35 + 0.2)
  }
}

function tick() {
  const now = Date.now()
  let timers = store.getTimers()
  const finished = timers.filter(t => t.endsAt <= now && !t.rung)
  if (finished.length) {
    finished.forEach(ring)
    timers = timers.map(t => (finished.includes(t) ? { ...t, rung: true } : t))
    store.setTimers(timers)
  }
  const left = t => (t.endsAt <= now ? 'Terminé' : formatRemaining(t.endsAt - now))
  // Rebuild rows only when a timer is added, removed or finishes, so a focused ✕ keeps focus.
  const next = timers.map(t => t.id + (t.endsAt <= now)).join()
  if (next !== shape) {
    shape = next
    tray.innerHTML = timers.map(t => `<div class="timer${t.endsAt <= now ? ' done' : ''}">
      ${ICONS.clock}<span class="grow">${esc(t.recipeTitle)} · ${esc(t.label)}</span>
      <b data-left="${t.id}">${left(t)}</b>
      <button data-stop="${t.id}" aria-label="Arrêter le minuteur : ${esc(t.label)}">${ICONS.close}</button></div>`).join('')
    // Keep the page's last buttons reachable above the tray.
    document.body.style.paddingBottom = timers.length ? `calc(${110 + tray.offsetHeight}px + env(safe-area-inset-bottom))` : ''
  } else {
    for (const t of timers) tray.querySelector(`[data-left="${t.id}"]`).textContent = left(t)
  }
  const running = timers.some(t => t.endsAt > now)
  if (running && !interval) interval = setInterval(tick, 1000)
  if (!running && interval) { clearInterval(interval); interval = null }
}
