import { filterRecipes } from '../lib/search.js'
import { CATEGORIES } from '../lib/vocabulary.js'
import { formatDuration } from '../lib/time.js'
import { portionsLabel } from '../lib/quantity.js'
import { esc } from '../lib/html.js'

const FILTERS = [{ id: 'tout', label: 'Tout' }, ...CATEGORIES.map(c => ({ id: c.id, label: c.plural })), { id: 'carnet', label: 'Carnet' }]

// Kept between visits so coming back from a recipe keeps the search.
let query = ''
let filter = 'tout'

export const totalMinutes = r => (r.times ?? []).reduce((sum, t) => sum + t.min, 0)

export function recipeMeta(r) {
  const parts = [CATEGORIES.find(c => c.id === r.category)?.label]
  const total = totalMinutes(r)
  if (total) parts.push(formatDuration(total))
  if (r.portionsNote) parts.push(r.portionsNote)
  else if (r.portions) parts.push(portionsLabel(r.portions.count, r.portions.unit))
  return parts.filter(Boolean).join(' · ')
}

export const choiceLabel = n => `<b>${n}</b> recette${n > 1 ? 's' : ''} choisie${n > 1 ? 's' : ''}`

export function renderHome(root, ctx) {
  document.title = 'Recettes'
  root.innerHTML = `
    <header class="hero"><div class="wrap">
      <p class="cap">Recettes</p>
      <h1>Qu'est-ce qu'on mange ?</h1>
      <label class="search"><span class="sr-only">Chercher une recette ou un ingrédient</span>
        <input type="search" id="q" enterkeyhint="search" autocomplete="off" placeholder="Une recette, ou un ingrédient : « poireaux »" value="${esc(query)}"></label>
    </div></header>
    <nav class="chips" aria-label="Catégories">${FILTERS.map(f =>
      `<button class="chip" data-filter="${f.id}" aria-pressed="${f.id === filter}">${f.label}</button>`).join('')}</nav>
    <ul class="list" id="list"></ul>
    <div id="bar"></div>`
  const list = root.querySelector('#list')
  const bar = root.querySelector('#bar')

  const update = () => {
    const found = filterRecipes(ctx.recipes, { query, filter })
    list.innerHTML = found.length ? found.map(r => {
      const on = ctx.store.isSelected(r.id)
      return `<li class="item">
        <a href="#/r/${r.id}"><span class="t">${esc(r.title)}${r.carnet ? ' <span class="tag">Carnet</span>' : ''}</span>
          <span class="m">${esc(recipeMeta(r))}</span></a>
        <button class="add" data-add="${r.id}" aria-pressed="${on}" aria-label="${on ? 'Retirer des courses' : 'Ajouter aux courses'} : ${esc(r.title)}">${on ? '✓' : '+'}</button>
      </li>`
    }).join('') : '<li class="empty">Aucune recette ne correspond.</li>'
    const n = ctx.store.getSelection().filter(id => ctx.byId.has(id)).length
    bar.innerHTML = n ? `<div class="bar"><span class="grow">${choiceLabel(n)}</span>
      <a class="b2" href="#/imprimer">PDF</a><a class="b" href="#/courses">Courses →</a></div>` : ''
  }

  root.oninput = e => {
    if (e.target.id !== 'q') return
    query = e.target.value
    update()
  }
  root.onclick = e => {
    const chip = e.target.closest('[data-filter]')
    if (chip) {
      filter = chip.dataset.filter
      root.querySelectorAll('[data-filter]').forEach(c => c.setAttribute('aria-pressed', c === chip))
      update()
    }
    const add = e.target.closest('[data-add]')
    if (add) {
      ctx.store.toggleSelected(add.dataset.add)
      update()
    }
  }
  update()
}
