import { buildShoppingList, shoppingText } from '../lib/shopping.js'
import { portionsLabel, portionStep, clampPortions } from '../lib/quantity.js'
import { esc } from '../lib/html.js'
import { dish } from '../illus/index.js'
import { plate } from '../illus/base.js'
import { ICONS } from '../icons.js'

export function renderShopping(root, ctx) {
  const { store, byId } = ctx
  const canShare = !!(navigator.share || navigator.clipboard)
  document.title = 'Courses · Recettes'
  root.innerHTML = `
    <header class="wrap top">
      <div class="plaque"><h1>Courses</h1></div>
      <div class="shop-head"><p class="lede" id="progress" aria-live="polite"></p>
        ${canShare ? `<button class="btn" data-share hidden>${ICONS.share}Partager la liste</button>` : ''}</div>
    </header>
    <div class="wrap" id="body"></div>`
  const body = root.querySelector('#body')
  const progress = root.querySelector('#progress')
  const shareBtn = root.querySelector('[data-share]')
  let groups = []

  const selection = () => store.getSelection().filter(id => byId.has(id)).map(id => {
    const r = byId.get(id)
    return { id, portions: r.portions ? store.getPortions(id) ?? r.portions.count : null }
  })
  const drawProgress = () => {
    const keys = groups.flatMap(g => g.items.map(i => i.key))
    if (shareBtn) shareBtn.hidden = !keys.length
    if (!keys.length) { progress.textContent = 'Choisissez des recettes : leurs ingrédients s\'additionnent ici, rayon par rayon.'; return }
    const checks = store.getChecks()
    progress.innerHTML = `<b>${keys.filter(k => checks.has(k)).length}</b> sur ${keys.length} dans le panier`
  }
  const draw = () => {
    const picked = selection()
    groups = buildShoppingList(picked, byId, ctx.aisles)
    ctx.refreshNav()
    if (!picked.length) {
      body.innerHTML = `<div class="sheet empty-sheet"><svg viewBox="0 0 200 200" aria-hidden="true">${plate()}</svg>
        <p>Aucune recette choisie pour l'instant.</p><a class="btn primary" href="#/">${ICONS.plate}Choisir des recettes</a></div>`
      drawProgress()
      return
    }
    const checks = store.getChecks()
    body.innerHTML = `
      <ul class="picked">${picked.map(({ id, portions }) => {
        const r = byId.get(id)
        return `<li style="--c:var(--${r.category})">
          <a class="mini-dish" href="#/r/${id}" tabindex="-1" aria-hidden="true">${dish(id)}</a>
          <div class="picked-txt"><a class="t" href="#/r/${id}">${esc(r.title)}</a>
          ${r.portions ? `<span class="mini"><button data-portion="-1" data-id="${id}" aria-label="Moins : ${esc(r.title)}">${ICONS.minus}</button>
            <span>${esc(portionsLabel(portions, r.portions.unit))}</span>
            <button data-portion="1" data-id="${id}" aria-label="Plus : ${esc(r.title)}">${ICONS.plus}</button></span>` : ''}</div>
          <button class="x" data-remove="${id}" aria-label="Retirer : ${esc(r.title)}">${ICONS.close}</button></li>`
      }).join('')}</ul>
      <div class="aisles">${groups.map(g => `<section class="sheet aisle"><h2>${g.aisle === 'Placard' ? 'Placard <small>à vérifier</small>' : esc(g.aisle)}</h2>
        <ul class="ing shop">${g.items.map(i => `<li><label><input type="checkbox" data-key="${esc(i.key)}"${checks.has(i.key) ? ' checked' : ''}>
          <span class="n">${i.amounts ? `<b>${esc(i.amounts)}</b> ` : ''}${esc(i.name)}${i.recipes.length > 1 ? `<small class="from">${esc(i.recipes.join(' · '))}</small>` : ''}</span>
        </label></li>`).join('')}</ul></section>`).join('')}</div>
      <div class="shop-actions">
        <a class="btn" href="#/imprimer">${ICONS.print}PDF des recettes</a>
        <button class="btn danger" data-clear>${ICONS.close}Vider la sélection</button>
      </div>`
    drawProgress()
  }

  root.onclick = async e => {
    const t = e.target
    const p = t.closest('[data-portion]')
    if (p) {
      const r = byId.get(p.dataset.id)
      const now = store.getPortions(r.id) ?? r.portions.count
      store.setPortions(r.id, clampPortions(now + Number(p.dataset.portion) * portionStep(r.portions.count), r.portions.count))
      draw()
      root.querySelector(`[data-portion="${p.dataset.portion}"][data-id="${r.id}"]`)?.focus()
    }
    const rm = t.closest('[data-remove]')
    if (rm) { store.toggleSelected(rm.dataset.remove); draw() }
    if (t.closest('[data-clear]') && confirm('Vider la sélection et la liste ?')) { store.clearSelection(); draw() }
    const share = t.closest('[data-share]')
    if (share) {
      const text = shoppingText(groups, store.getChecks())
      if (navigator.share) {
        try { await navigator.share({ title: 'Courses', text }) } catch { /* cancelled */ }
      } else {
        try {
          await navigator.clipboard.writeText(text)
          share.lastChild.textContent = 'Liste copiée'
          setTimeout(() => { share.lastChild.textContent = 'Partager la liste' }, 2000)
        } catch { /* clipboard refused */ }
      }
    }
  }
  root.onchange = e => {
    const box = e.target.closest('[data-key]')
    if (!box) return
    store.toggleCheck(box.dataset.key)
    drawProgress()
  }
  root.oninput = null
  draw()
}
