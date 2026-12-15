import { recipeBodyHtml } from './recipe.js'
import { portionsLabel } from '../lib/quantity.js'
import { formatDuration } from '../lib/time.js'
import { CATEGORIES } from '../lib/vocabulary.js'
import { esc } from '../lib/html.js'
import { dish } from '../illus/index.js'
import { ICONS } from '../icons.js'

export function renderPrint(root, ctx, route) {
  const { store, byId } = ctx
  const items = (route.ids ?? store.getSelection()).filter(id => byId.has(id)).map(id => {
    const recipe = byId.get(id)
    return { recipe, portions: recipe.portions ? store.getPortions(id) ?? recipe.portions.count : null }
  })
  const multi = items.length > 1
  document.title = items.length === 1 ? `${items[0].recipe.title} · Recettes` : 'Recettes'
  const toolbar = `<div class="toolbar no-print"><a class="back" href="${route.ids ? `#/r/${route.ids[0]}` : '#/courses'}">${ICONS.back}Retour</a>
    ${items.length ? `<button class="btn primary" data-print>${ICONS.print}Imprimer ou enregistrer en PDF</button>` : ''}</div>`
  if (!items.length) {
    root.innerHTML = `<div class="wrap">${toolbar}<div class="sheet"><p>Aucune recette choisie pour l'instant.</p><p><a href="#/">Voir les recettes</a></p></div></div>`
    return
  }
  root.innerHTML = `<div class="wrap print-view">${toolbar}
    ${multi ? `<section class="cover"><div class="cover-dishes">${items.slice(0, 9).map(i => dish(i.recipe.id)).join('')}</div><h1>Recettes</h1><p>${items.length} recettes</p></section>
      <section class="toc"><h2>Sommaire</h2><ol>${items.map(i => `<li>${esc(i.recipe.title)}</li>`).join('')}</ol></section>` : ''}
    ${items.map(({ recipe, portions }, n) => {
      const meta = [CATEGORIES.find(c => c.id === recipe.category)?.label,
        ...(recipe.times ?? []).map(t => `${t.label} ${formatDuration(t.min)}`),
        portions && `Pour ${portionsLabel(portions, recipe.portions.unit)}`].filter(Boolean).join(' · ')
      return `<article class="print-recipe" style="--c:var(--${recipe.category})">
        <div class="print-dish">${dish(recipe.id)}</div>
        <h1>${multi ? `${n + 1}. ` : ''}${esc(recipe.title)}</h1>
        <p class="meta">${esc(meta)}</p>
        ${recipeBodyHtml(recipe, portions, { interactive: false })}
      </article>`
    }).join('')}</div>`
  root.onclick = e => { if (e.target.closest('[data-print]')) print() }
}
