import { recipeBodyHtml } from './recipe.js'
import { portionsLabel } from '../lib/quantity.js'
import { formatDuration } from '../lib/time.js'
import { CATEGORIES } from '../lib/vocabulary.js'
import { esc } from '../lib/html.js'

export function renderPrint(root, ctx, route) {
  const { store, byId } = ctx
  const items = (route.ids ?? store.getSelection()).filter(id => byId.has(id)).map(id => {
    const recipe = byId.get(id)
    return { recipe, portions: recipe.portions ? store.getPortions(id) ?? recipe.portions.count : null }
  })
  const multi = items.length > 1
  document.title = items.length === 1 ? `${items[0].recipe.title} · Recettes` : 'Recettes'
  const toolbar = `<div class="toolbar no-print"><a href="#/">‹ Retour</a>
    ${items.length ? '<button data-print>Imprimer ou enregistrer en PDF</button>' : ''}</div>`
  if (!items.length) {
    root.innerHTML = `<div class="wrap">${toolbar}<p class="empty">Aucune recette choisie pour l'instant.</p><p><a href="#/">Voir les recettes</a></p></div>`
    return
  }
  root.innerHTML = `<div class="wrap print-view">${toolbar}
    ${multi ? `<section class="cover"><h1>Recettes</h1><p>${items.length} recettes</p></section>
      <section class="toc"><h2>Sommaire</h2><ol>${items.map(i => `<li>${esc(i.recipe.title)}</li>`).join('')}</ol></section>` : ''}
    ${items.map(({ recipe, portions }, n) => {
      const meta = [CATEGORIES.find(c => c.id === recipe.category)?.label,
        ...(recipe.times ?? []).map(t => `${t.label} ${formatDuration(t.min)}`),
        portions && `Pour ${portionsLabel(portions, recipe.portions.unit)}`].filter(Boolean).join(' · ')
      return `<article class="print-recipe">
        <h1>${multi ? `${n + 1}. ` : ''}${esc(recipe.title)}</h1>
        <p class="meta">${esc(meta)}</p>
        ${recipeBodyHtml(recipe, portions, { interactive: false })}
      </article>`
    }).join('')}</div>`
  root.onclick = e => { if (e.target.closest('[data-print]')) print() }
}
