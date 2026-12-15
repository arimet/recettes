import { filterRecipes } from '../lib/search.js'
import { CATEGORIES } from '../lib/vocabulary.js'
import { formatDuration } from '../lib/time.js'
import { portionsLabel } from '../lib/quantity.js'
import { esc } from '../lib/html.js'
import { dish } from '../illus/index.js'
import { ICONS } from '../icons.js'

// Kept between visits so coming back from a recipe keeps the search.
let query = ''
let carnetOnly = false

export const totalMinutes = r => (r.times ?? []).reduce((sum, t) => sum + t.min, 0)

// Time and portions, as shown under a recipe's title.
export function recipeMeta(r) {
  const total = totalMinutes(r)
  return [total && formatDuration(total), r.portionsNote ?? (r.portions && portionsLabel(r.portions.count, r.portions.unit))].filter(Boolean).join(' · ')
}

const addButton = (r, on) => `<button class="add" data-add="${r.id}" aria-pressed="${on}" aria-label="${on ? 'Retirer des courses' : 'Ajouter aux courses'} : ${esc(r.title)}">${on ? ICONS.check : ICONS.plus}</button>`

export function renderHome(root, ctx) {
  document.title = 'Recettes'
  const count = c => ctx.recipes.filter(r => r.category === c).length
  root.innerHTML = `
    <header class="wrap top">
      <div class="plaque"><h1>Recettes</h1></div>
      <p class="lede">Le carnet de cuisine de la famille, rangé sur l'étagère.</p>
      <label class="search">${ICONS.search}<span class="sr-only">Chercher une recette ou un ingrédient</span>
        <input type="search" id="q" enterkeyhint="search" autocomplete="off" placeholder="Plat ou ingrédient : poireaux…" value="${esc(query)}"></label>
      <div class="shelves-nav" role="group" aria-label="Aller à une étagère">
        ${CATEGORIES.map(c => `<button data-jump="${c.id}" style="--c:var(--${c.id})">${c.plural} <small>${count(c.id)}</small></button>`).join('')}
        <button class="carnet-filter" data-carnet aria-pressed="${carnetOnly}">Carnet seulement</button>
      </div>
    </header>
    <div class="wrap" id="shelves"></div>`
  const shelves = root.querySelector('#shelves')

  const update = () => {
    const found = filterRecipes(ctx.recipes, { query, filter: carnetOnly ? 'carnet' : 'tout' })
    const groups = CATEGORIES.map(c => [c, found.filter(r => r.category === c.id)]).filter(([, list]) => list.length)
    shelves.innerHTML = groups.length ? groups.map(([c, list]) => `
      <section class="shelf" id="shelf-${c.id}" style="--c:var(--${c.id})" aria-labelledby="h-${c.id}">
        <h2 id="h-${c.id}">${c.plural} <small>${list.length} recette${list.length > 1 ? 's' : ''}</small></h2>
        <ul class="planks">${list.map(r => `<li>
          <a class="label" href="#/r/${r.id}">
            <span class="dish">${dish(r.id)}</span>
            <span class="card"><h3>${esc(r.title)}</h3><span class="m">${esc(recipeMeta(r))}</span></span>
          </a>
          ${r.carnet ? '<span class="stamp" aria-label="Recette du carnet">Carnet</span>' : ''}
          ${addButton(r, ctx.store.isSelected(r.id))}
        </li>`).join('')}</ul>
      </section>`).join('') : '<p class="empty">Aucune recette ne correspond.</p>'
  }

  root.oninput = e => {
    if (e.target.id !== 'q') return
    query = e.target.value
    update()
  }
  root.onclick = e => {
    const jump = e.target.closest('[data-jump]')
    if (jump) {
      const shelf = root.querySelector(`#shelf-${jump.dataset.jump}`)
      if (shelf) shelf.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    }
    const carnet = e.target.closest('[data-carnet]')
    if (carnet) {
      carnetOnly = !carnetOnly
      carnet.setAttribute('aria-pressed', carnetOnly)
      update()
    }
    const add = e.target.closest('[data-add]')
    if (add) {
      ctx.store.toggleSelected(add.dataset.add)
      const on = ctx.store.isSelected(add.dataset.add)
      const r = ctx.byId.get(add.dataset.add)
      add.outerHTML = addButton(r, on)
      root.querySelector(`[data-add="${r.id}"]`).focus()
      ctx.refreshNav()
    }
  }
  update()
}
