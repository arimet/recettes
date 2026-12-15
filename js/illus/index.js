import originals from './originals.js'
import mains from './mains.js'
import dessertsA from './desserts-a.js'
import dessertsB from './desserts-b.js'
import others from './others.js'

export const ILLUS = { ...originals, ...mains, ...dessertsA, ...dessertsB, ...others }

// The drawing of a recipe as an <svg> string; an empty plate if it has none.
export function dish(id) {
  const draw = ILLUS[id]
  return `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" overflow="visible" aria-hidden="true" focusable="false">${draw ? draw(id) : ''}</svg>`
}
