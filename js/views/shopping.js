import { buildShoppingList, shoppingText } from '../lib/shopping.js'
import { portionsLabel, portionStep, clampPortions } from '../lib/quantity.js'
import { esc } from '../lib/html.js'

export function renderShopping(root, ctx) {
  const { store, byId } = ctx
  const canShare = !!(navigator.share || navigator.clipboard)
  document.title = 'Courses · Recettes'
  root.innerHTML = `
    <header class="hero"><div class="wrap">
      <p class="cap"><a href="#/">‹ Recettes</a></p>
      <h1>Courses</h1>
    </div></header>
    <div class="wrap" id="body"></div>
    <div id="bar"></div>`
  const body = root.querySelector('#body')
  const bar = root.querySelector('#bar')
  let groups = []

  const selection = () => store.getSelection().filter(id => byId.has(id)).map(id => {
    const r = byId.get(id)
    return { id, portions: r.portions ? store.getPortions(id) ?? r.portions.count : null }
  })
  const drawBar = () => {
    const keys = groups.flatMap(g => g.items.map(i => i.key))
    if (!keys.length) { bar.innerHTML = ''; return }
    const checks = store.getChecks()
    bar.innerHTML = `<div class="bar"><span class="grow"><b>${keys.filter(k => checks.has(k)).length}</b> / ${keys.length} dans le panier</span>
      ${canShare ? '<button class="b" data-share>Partager</button>' : ''}</div>`
  }
  const draw = () => {
    const picked = selection()
    groups = buildShoppingList(picked, byId, ctx.aisles)
    if (!picked.length) {
      body.innerHTML = `<p class="empty">Aucune recette choisie pour l'instant.</p><p><a href="#/">Voir les recettes</a></p>`
      drawBar()
      return
    }
    const checks = store.getChecks()
    body.innerHTML = `
      <ul class="picked">${picked.map(({ id, portions }) => {
        const r = byId.get(id)
        return `<li><a href="#/r/${id}">${esc(r.title)}</a>
          ${r.portions ? `<span class="mini"><button data-portion="-1" data-id="${id}" aria-label="Moins : ${esc(r.title)}">−</button>
            <span>${esc(portionsLabel(portions, r.portions.unit))}</span>
            <button data-portion="1" data-id="${id}" aria-label="Plus : ${esc(r.title)}">+</button></span>` : ''}
          <button class="x" data-remove="${id}" aria-label="Retirer : ${esc(r.title)}">✕</button></li>`
      }).join('')}</ul>
      ${groups.map(g => `<h2 class="cap sec">${g.aisle === 'Placard' ? 'Placard (à vérifier)' : esc(g.aisle)}</h2>
        <ul class="ing shop">${g.items.map(i => `<li><label><input type="checkbox" data-key="${esc(i.key)}"${checks.has(i.key) ? ' checked' : ''}>
          <span>${i.amounts ? `<b>${esc(i.amounts)}</b> ` : ''}${esc(i.name)}${i.recipes.length > 1 ? `<small class="from">${esc(i.recipes.join(' · '))}</small>` : ''}</span>
        </label></li>`).join('')}</ul>`).join('')}
      <div class="actions"><button data-clear>Vider la sélection</button></div>`
    drawBar()
  }

  root.onclick = async e => {
    const t = e.target
    const p = t.closest('[data-portion]')
    if (p) {
      const r = byId.get(p.dataset.id)
      const now = store.getPortions(r.id) ?? r.portions.count
      store.setPortions(r.id, clampPortions(now + Number(p.dataset.portion) * portionStep(r.portions.count), r.portions.count))
      draw()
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
          share.textContent = 'Liste copiée'
          setTimeout(() => { share.textContent = 'Partager' }, 2000)
        } catch { /* clipboard refused */ }
      }
    }
  }
  root.onchange = e => {
    const box = e.target.closest('[data-key]')
    if (!box) return
    store.toggleCheck(box.dataset.key)
    drawBar()
  }
  draw()
}
