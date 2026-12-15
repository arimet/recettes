import { formatAmount, scaleQty, portionsLabel, portionStep, clampPortions } from '../lib/quantity.js'
import { parseStep } from '../lib/steps.js'
import { splitTerms } from '../lib/glossary.js'
import { formatDuration } from '../lib/time.js'
import { CATEGORIES } from '../lib/vocabulary.js'
import { esc } from '../lib/html.js'
import { startTimer } from '../timers.js'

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
    if (s.type === 'qty') return factor === 1 ? esc(s.text) : `<b class="qs">${formatAmount({ qty: s.qty, qtyMax: s.qtyMax ?? undefined, unit: s.unit }, factor)}</b>`
    return interactive
      ? `<button class="timer-chip" data-timer="${s.minutes}" data-label="${esc(s.label)}" aria-label="Lancer un minuteur : ${esc(s.label)}"><span class="ico">⏱ </span>${esc(s.label)}</button>`
      : esc(s.label)
  }).join('')
}

// Ingredients, steps, notes and source. Shared by the cooking screen and the print view.
export function recipeBodyHtml(recipe, portions, { interactive, cooking = { checked: [], step: null } }) {
  const factor = factorOf(recipe, portions)
  const sections = recipe.sections.map((sec, si) => `
    ${sec.name ? `<h3 class="sub">${esc(sec.name)}</h3>` : ''}
    <ul class="ing">${sec.items.map((ing, ii) => {
      const key = `${si}-${ii}`
      const name = ingredientName(ing, factor)
      const note = [ing.note, ing.optional && 'facultatif'].filter(Boolean).join(', ')
      const inner = `<span class="q">${esc(formatAmount(ing, factor))}</span>
        <span class="n">${ing.recipe ? `<a href="#/r/${ing.recipe}">${esc(name)}</a>` : esc(name)}${note ? ` <small>${esc(note)}</small>` : ''}</span>`
      return interactive
        ? `<li><label><input type="checkbox" data-check="${key}"${cooking.checked.includes(key) ? ' checked' : ''}>${inner}</label></li>`
        : `<li>${inner}</li>`
    }).join('')}</ul>`).join('')
  const seen = new Set()
  const steps = recipe.steps.map((text, i) => {
    const state = cooking.step == null ? '' : i === cooking.step ? ' cur' : i < cooking.step ? ' past' : ''
    return `<li class="step${state}" data-step="${i}"${i === cooking.step ? ' aria-current="step"' : ''}><span class="n">${i + 1}</span><div>${stepHtml(text, factor, interactive, seen)}</div></li>`
  }).join('')
  return `<div class="cols">
    <section class="ings"><h2 class="cap sec">Ingrédients</h2>${sections}</section>
    <div>
      <section><h2 class="cap sec">Préparation</h2><ol class="steps">${steps}</ol></section>
      ${recipe.notes?.length ? `<section><h2 class="cap sec">Notes</h2><ul class="notes">${recipe.notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></section>` : ''}
      ${recipe.source ? `<p class="source">Source : ${esc(recipe.source)}</p>` : ''}
    </div></div>`
}

export function renderRecipe(root, ctx, route) {
  const recipe = ctx.byId.get(route.id)
  if (!recipe) {
    document.title = 'Recettes'
    root.innerHTML = `<div class="wrap missing"><p>Recette introuvable.</p><p><a href="#/">Voir toutes les recettes</a></p></div>`
    return
  }
  const { store } = ctx
  const id = recipe.id
  const category = CATEGORIES.find(c => c.id === recipe.category)?.label ?? ''
  const tags = [recipe.carnet && 'Carnet', ...(recipe.tags ?? [])].filter(Boolean)
  const canShare = !!(navigator.share || navigator.clipboard)
  let portions = recipe.portions ? store.getPortions(id) ?? recipe.portions.count : null
  let cooking = store.getCooking(id)
  document.title = `${recipe.title} · Recettes`

  root.innerHTML = `
    <header class="hero"><div class="wrap">
      <p class="cap"><a href="#/">‹ Recettes</a> · ${esc(category)}</p>
      <h1>${esc(recipe.title)}</h1>
      <p class="meta">${esc((recipe.times ?? []).map(t => `${t.label} ${formatDuration(t.min)}`).join(' · '))}
        ${tags.map(t => `<span class="tag">${esc(t)}</span>`).join(' ')}</p>
      <p class="awake" hidden>☀︎ L'écran reste allumé</p>
    </div></header>
    <div class="wrap">
      ${recipe.portions ? `<div class="portion"><span aria-live="polite" id="pl"></span><span class="btns">
        <button data-portion="-1" aria-label="Moins">−</button><button data-portion="1" aria-label="Plus">+</button></span></div>` : ''}
      ${recipe.portionsNote ? `<p class="hint">La recette indique ${esc(recipe.portionsNote)}.</p>` : ''}
      <p class="hint warn" id="warn" hidden>Étapes écrites pour ${recipe.portions ? esc(portionsLabel(recipe.portions.count, recipe.portions.unit)) : ''} : les nombres de pièces n'y sont pas recalculés.</p>
      <div id="body"></div>
      <div class="actions">
        <button id="sel"></button>
        <button data-print>Imprimer / PDF</button>
        ${canShare ? '<button data-share>Partager</button>' : ''}
        <button data-reset>Recommencer</button>
      </div>
    </div>
    <div id="bar"></div>`
  const body = root.querySelector('#body')
  const bar = root.querySelector('#bar')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches

  const drawBody = () => {
    if (recipe.portions) {
      root.querySelector('#pl').textContent = portionsLabel(portions, recipe.portions.unit)
      root.querySelector('#warn').hidden = portions === recipe.portions.count
    }
    body.innerHTML = recipeBodyHtml(recipe, portions, { interactive: true, cooking })
  }
  const drawSelect = () => {
    const on = store.isSelected(id)
    const sel = root.querySelector('#sel')
    sel.textContent = on ? '✓ Dans les courses' : '+ Ajouter aux courses'
    sel.setAttribute('aria-pressed', on)
  }
  const drawBar = () => {
    const n = recipe.steps.length
    const s = cooking.step
    bar.innerHTML = `<div class="bar">${s == null
      ? `<span class="grow">${n} étape${n > 1 ? 's' : ''}</span><button class="b" data-next>Commencer ↓</button>`
      : `<span class="grow">Étape <b>${s + 1}</b> / ${n}</span>${s < n - 1
        ? '<button class="b" data-next>Étape suivante ↓</button>' : '<span class="b">Bon appétit !</span>'}`}</div>`
  }
  const goTo = i => {
    cooking = { ...cooking, step: i }
    store.setCooking(id, cooking)
    body.querySelectorAll('.step').forEach((el, j) => {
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
      body.querySelector(`[data-step="${next}"]`).scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })
    }
    if (t.closest('#sel')) { store.toggleSelected(id); drawSelect() }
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
          share.textContent = 'Lien copié'
          setTimeout(() => { share.textContent = 'Partager' }, 2000)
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
