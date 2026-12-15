import { createStore } from './lib/store.js'
import { parseRoute } from './lib/route.js'
import { renderHome } from './views/home.js'
import { renderRecipe } from './views/recipe.js'
import { renderShopping } from './views/shopping.js'
import { renderPrint } from './views/print.js'
import { initTimers } from './timers.js'
import { ICONS } from './icons.js'

const memoryStorage = { getItem: () => null, setItem() {}, removeItem() {} }
let storage
try { storage = window.localStorage } catch { storage = memoryStorage }

const root = document.getElementById('app')
const views = { home: renderHome, recipe: renderRecipe, shopping: renderShopping, print: renderPrint }

async function start() {
  let recipes, aisles
  try {
    [recipes, aisles] = await Promise.all(['data/recipes.json', 'data/aisles.json'].map(u =>
      fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.json() })))
  } catch {
    root.innerHTML = '<p class="wrap empty">Impossible de charger les recettes. Vérifiez la connexion, puis rechargez la page.</p>'
    return
  }
  const store = createStore(storage ?? memoryStorage)
  const nav = document.getElementById('nav')
  const ctx = { recipes, byId: new Map(recipes.map(r => [r.id, r])), aisles, store, rerender: render, refreshNav }
  // Recettes / Courses: tabs at the bottom of a phone, a pill at the top right of a computer.
  function refreshNav() {
    const view = parseRoute(location.hash).view
    const n = store.getSelection().filter(id => ctx.byId.has(id)).length
    const cur = v => (view === v ? ' aria-current="page"' : '')
    nav.innerHTML = `<a href="#/"${cur('home')}>${ICONS.plate}Recettes</a>
      <a href="#/courses"${cur('shopping')}>${ICONS.basket}Courses${n ? ` <span class="count" aria-label="${n} recette${n > 1 ? 's' : ''}">${n}</span>` : ''}</a>`
  }
  initTimers(document.getElementById('timers'), store)
  let cleanup = null
  let lastHash = null

  function render() {
    cleanup?.()
    const route = parseRoute(location.hash)
    root.className = route.view
    document.body.dataset.view = route.view
    refreshNav()
    cleanup = (views[route.view] ?? views.home)(root, ctx, route) ?? null
    if (location.hash !== lastHash) scrollTo(0, 0)
    lastHash = location.hash
  }
  addEventListener('hashchange', render)
  render()
}
start()

// Not on localhost: a cached copy would hide the edit being checked.
if ('serviceWorker' in navigator && location.hostname !== 'localhost') navigator.serviceWorker.register('sw.js').catch(() => {})
