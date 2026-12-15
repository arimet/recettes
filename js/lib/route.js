export function parseRoute(hash) {
  const [path, query = ''] = hash.replace(/^#/, '').split('?')
  const recipe = path.match(/^\/r\/([a-z0-9-]+)$/)
  if (recipe) return { view: 'recipe', id: recipe[1] }
  if (path === '/courses') return { view: 'shopping' }
  if (path === '/imprimer') {
    const ids = new URLSearchParams(query).get('ids')
    return { view: 'print', ids: ids ? ids.split(',').filter(Boolean) : null }
  }
  return { view: 'home' }
}
