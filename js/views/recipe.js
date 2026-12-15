import { formatAmount, scaleQty, portionsLabel, portionStep, clampPortions } from '../lib/quantity.js'
import { parseStep } from '../lib/steps.js'
import { splitTerms } from '../lib/glossary.js'
import { formatDuration } from '../lib/time.js'
import { CATEGORIES } from '../lib/vocabulary.js'
import { esc } from '../lib/html.js'
import { startTimer } from '../timers.js'
import { dish } from '../illus/index.js'
import { ICONS } from '../icons.js'

const factorOf = (recipe, portions) => (portions && recipe.portions ? portions / recipe.portions.count : 1)

function ingredientName(ing, factor) {
  if (ing.unit || ing.qty == null || !ing.plural) return ing.name
  return scaleQty(ing.qtyMax ?? ing.qty, factor, null) > 1 ? ing.plural : ing.name
}

const termsHtml = (text, seen) => splitTerms(text, seen).map(p => p.def
  ? `<span class="term" tabindex="0">${esc(p.text)}<span class="def">${esc(p.def)}</span></span>`
  : esc(p.text)).join('')

function stepHtml(text, factor, interactive, seen) {
  return parseStep(text).map(s => {
    if (s.type === 'text') return interactive ? termsHtml(s.text, seen) : esc(s.text)
    if (s.type === 'temp') return `<b class="temp">${ICONS.thermo}${interactive ? termsHtml(s.text, seen) : esc(s.text)}</b>`
    if (s.type === 'qty') return factor === 1 ? esc(s.text) : `<b class="qs">${formatAmount({ qty: s.qty, qtyMax: s.qtyMax ?? undefined, unit: s.unit }, factor)}</b>`
    return interactive
      ? `<button class="timer-chip" data-timer="${s.minutes}" data-label="${esc(s.label)}" aria-label="Lancer un minuteur : ${esc(s.label)}">${ICONS.clock}${esc(s.label)}</button>`
      : esc(s.label)
  }).join('')
}

// Ingredients, steps and notes as separate blocks, for the cooking screen and the print view.
export function recipeParts(recipe, portions, { interactive, cooking = { checked: [], step: null } }) {
  const factor = factorOf(recipe, portions)
  const ingredients = recipe.sections.map((sec, si) => `
    ${sec.name ? `<h3 class="sub">${esc(sec.name)}</h3>` : ''}
    <ul class="ing">${sec.items.map((ing, ii) => {
      const key = `${si}-${ii}`
      const name = ingredientName(ing, factor)
      const note = [ing.note, ing.optional && 'facultatif'].filter(Boolean).join(', ')
      const amount = formatAmount(ing, factor)
      const inner = `<span class="n">${amount ? `<b class="q">${esc(amount)}</b> ` : ''}${ing.recipe ? `<a href="#/r/${ing.recipe}">${esc(name)}</a>` : esc(name)}${note ? ` <small>${esc(note)}</small>` : ''}</span>`
      return interactive
        ? `<li><label><input type="checkbox" data-check="${key}"${cooking.checked.includes(key) ? ' checked' : ''}>${inner}</label></li>`
        : `<li>${inner}</li>`
    }).join('')}</ul>`).join('')
  const seen = new Set()
  const steps = recipe.steps.map((text, i) => {
    const state = cooking.step == null ? '' : i === cooking.step ? ' cur' : i < cooking.step ? ' past' : ''
    return `<li class="step${state}" data-step="${i}"${i === cooking.step ? ' aria-current="step"' : ''}><span class="n">${i + 1}</span><div>${stepHtml(text, factor, interactive, seen)}</div></li>`
  }).join('')
  const notes = (recipe.notes?.length ? `<ul class="notes">${recipe.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul>` : '') +
    (recipe.source ? `<p class="source">Source : ${esc(recipe.source)}</p>` : '')
  return { ingredients, steps, notes }
}

// The whole body in one block, for the print view.
export function recipeBodyHtml(recipe, portions, opts) {
  const { ingredients, steps, notes } = recipeParts(recipe, portions, opts)
  return `<section class="sheet"><h2>Ingrédients</h2>${ingredients}</section>
    <section class="sheet"><h2>Préparation</h2><ol class="steps">${steps}</ol></section>
    ${notes ? `<section class="sheet"><h2>Notes</h2>${notes}</section>` : ''}`
}

export function renderRecipe(root, ctx, route) {
  const recipe = ctx.byId.get(route.id)
  if (!recipe) {
    document.title = 'Recettes'
    root.innerHTML = `<div class="wrap missing"><div class="sheet"><h1>Recette introuvable</h1><p><a href="#/">Voir toutes les recettes</a></p></div></div>`
    return
  }
  const { store } = ctx
  const id = recipe.id
  const category = CATEGORIES.find(c => c.id === recipe.category)?.label ?? ''
  const canShare = !!(navigator.share || navigator.clipboard)
  let portions = recipe.portions ? store.getPortions(id) ?? recipe.portions.count : null
  let cooking = store.getCooking(id)
  document.title = `${recipe.title} · Recettes`
  const notes = recipeParts(recipe, portions, { interactive: false }).notes

  const total = (recipe.times ?? []).reduce((sum, t) => sum + t.min, 0)
  const times = (recipe.times ?? []).length > 1
    ? recipe.times.map(t => `<span>${esc(t.label)} <b>${formatDuration(t.min)}</b></span>`).join('') : ''

  root.innerHTML = `<div class="r" style="--c:var(--${recipe.category})">
    <div class="wrap">
      <header class="r-head">
        <a class="back" href="#/">${ICONS.back}Recettes</a>
        <div class="r-tools">
          <button class="btn icon-only" data-print aria-label="Imprimer ou enregistrer en PDF">${ICONS.print}</button>
          ${canShare ? `<button class="btn icon-only" data-share aria-label="Partager">${ICONS.share}</button>` : ''}
        </div>
        <div class="r-dish">${dish(id)}${recipe.carnet ? '<span class="stamp" aria-label="Recette du carnet">Carnet</span>' : ''}</div>
        <div class="r-title">
          <h1>${esc(recipe.title)}</h1>
          <p class="r-meta"><span>${esc(category)}</span>${total ? `<span>${ICONS.clock}${formatDuration(total)}</span>` : ''}<span class="awake" hidden>${ICONS.sun}écran allumé</span></p>
        </div>
      </header>
      <div class="r-plank"></div>
      <section class="sheet ings-sheet" aria-labelledby="h-ings">
        <div class="sheet-head"><h2 id="h-ings">Ingrédients</h2>
          ${recipe.portions ? `<div class="portions"><button data-portion="-1" aria-label="Moins">${ICONS.minus}</button><b id="pl" aria-live="polite"></b><button data-portion="1" aria-label="Plus">${ICONS.plus}</button></div>` : ''}
        </div>
        ${recipe.portionsNote ? `<p class="hint">La recette indique ${esc(recipe.portionsNote)}.</p>` : ''}
        <p class="hint warn" id="warn" hidden>Étapes écrites pour ${recipe.portions ? esc(portionsLabel(recipe.portions.count, recipe.portions.unit)) : ''} : les nombres de pièces n'y sont pas recalculés.</p>
        <div id="ings"${recipe.sections.reduce((n, sec) => n + sec.items.length + (sec.name ? 1 : 0), 0) > 9 ? ' class="long"' : ''}></div>
        <button class="btn primary" id="sel"></button>
      </section>
      <div class="r-body${notes ? ' has-notes' : ''}">
        <section class="sheet">
          <div class="sheet-head"><h2>Préparation</h2><button class="link" data-reset>${ICONS.reset}Recommencer</button></div>
          ${times ? `<p class="r-times">${times}</p>` : ''}
          <ol class="steps" id="steps"></ol>
        </section>
        ${notes ? `<aside class="sheet r-notes"><h2>Notes</h2>${notes}</aside>` : ''}
      </div>
    </div>
    <div id="bar"></div>
  </div>`
  const ings = root.querySelector('#ings')
  const stepsEl = root.querySelector('#steps')
  const bar = root.querySelector('#bar')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

  const drawBody = () => {
    if (recipe.portions) {
      root.querySelector('#pl').textContent = portionsLabel(portions, recipe.portions.unit)
      root.querySelector('#warn').hidden = portions === recipe.portions.count
    }
    const parts = recipeParts(recipe, portions, { interactive: true, cooking })
    ings.innerHTML = parts.ingredients
    stepsEl.innerHTML = parts.steps
  }
  const drawSelect = () => {
    const on = store.isSelected(id)
    const sel = root.querySelector('#sel')
    sel.innerHTML = on ? `${ICONS.check}Dans la liste de courses` : `${ICONS.basket}Ajouter aux courses`
    sel.setAttribute('aria-pressed', on)
  }
  const drawBar = () => {
    const n = recipe.steps.length
    const s = cooking.step
    // A small pill at the bottom right, so the page stays readable.
    bar.innerHTML = `<div class="cookbar">${s == null
      ? `<button class="btn" data-next>Commencer${ICONS.down}</button>`
      : `<span class="step-n" aria-label="Étape ${s + 1} sur ${n}">${s + 1}/${n}</span>${s < n - 1
        ? `<button class="btn" data-next>Suivante${ICONS.down}</button>` : '<span class="btn done">Bon appétit !</span>'}`}</div>`
  }
  const goTo = i => {
    cooking = { ...cooking, step: i }
    store.setCooking(id, cooking)
    stepsEl.querySelectorAll('.step').forEach((el, j) => {
      el.className = 'step' + (j === i ? ' cur' : j < i ? ' past' : '')
      if (j === i) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current')
    })
    drawBar()
  }

  root.onclick = async e => {
    const t = e.target
    if (t.closest('[data-portion]')) {
      const step = portionStep(recipe.portions.count)
      portions = clampPortions(portions + Number(t.closest('[data-portion]').dataset.portion) * step, recipe.portions.count)
      store.setPortions(id, portions)
      drawBody()
      return
    }
    const timer = t.closest('[data-timer]')
    if (timer) startTimer({ minutes: Number(timer.dataset.timer), label: timer.dataset.label, recipeTitle: recipe.title })
    const step = t.closest('[data-step]')
    if (step && !t.closest('a, .term')) goTo(Number(step.dataset.step))
    if (t.closest('[data-next]')) {
      const next = cooking.step == null ? 0 : cooking.step + 1
      goTo(next)
      stepsEl.querySelector(`[data-step="${next}"]`).scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })
    }
    if (t.closest('#sel')) { store.toggleSelected(id); drawSelect(); ctx.refreshNav() }
    if (t.closest('[data-print]')) print()
    if (t.closest('[data-reset]')) {
      store.resetCooking(id)
      cooking = store.getCooking(id)
      drawBody()
      drawBar()
    }
    const share = t.closest('[data-share]')
    if (share) {
      if (navigator.share) {
        try { await navigator.share({ title: recipe.title, url: location.href }) } catch { /* cancelled */ }
      } else {
        try {
          await navigator.clipboard.writeText(location.href)
          share.setAttribute('aria-label', 'Lien copié')
          share.classList.add('copied')
          setTimeout(() => { share.setAttribute('aria-label', 'Partager'); share.classList.remove('copied') }, 2000)
        } catch { /* clipboard refused */ }
      }
    }
  }
  root.onchange = e => {
    const box = e.target.closest('[data-check]')
    if (!box) return
    const checked = cooking.checked.filter(k => k !== box.dataset.check)
    if (box.checked) checked.push(box.dataset.check)
    cooking = { ...cooking, checked }
    store.setCooking(id, cooking)
  }
  root.oninput = null

  drawBody()
  drawSelect()
  drawBar()

  // Keep the screen on while the recipe is open.
  let lock = null
  let alive = true
  const awake = root.querySelector('.awake')
  const requestLock = async () => {
    try {
      const l = await navigator.wakeLock?.request('screen')
      if (!l) return
      if (!alive) { l.release().catch(() => {}); return }
      lock = l
      awake.hidden = false
      l.addEventListener?.('release', () => { awake.hidden = true })
    } catch { /* refused or unsupported */ }
  }
  const onVisible = () => { if (document.visibilityState === 'visible') requestLock() }
  document.addEventListener('visibilitychange', onVisible)
  requestLock()
  return () => {
    alive = false
    document.removeEventListener('visibilitychange', onVisible)
    lock?.release().catch(() => {})
  }
}
