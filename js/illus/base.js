// Shared pieces for the dish drawings. Every dish is seen from above, in a 200 × 200 box,
// lit from the top left, in flat colours. A drawing is a function (key) => SVG elements;
// any id it declares must start with `${key}-`.

export const f = n => n.toFixed(1)

// Seeded random numbers, so a drawing is the same on every visit.
export function rng(seed) {
  let a = seed >>> 0
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

// n copies of draw(i, angleInDegrees, r) around the centre.
export const ring = (n, r, draw) => Array.from({ length: n }, (_, i) => draw(i, (i / n) * 360, r)).join('')

// Points scattered in a disc: [x, y] pairs, seeded.
export function scatter(seed, n, radius, cx = 100, cy = 100) {
  const r = rng(seed)
  return Array.from({ length: n }, () => { const a = r() * 6.283, d = Math.sqrt(r()) * radius; return [cx + d * Math.cos(a), cy + d * Math.sin(a), r()] })
}

export const PAL = {
  plate: '#fbfaf7', plateRim: '#ebe6dc', shine: '#ffffff',
  crust: '#e0aa62', crustEdge: '#c98a43', crustDeep: '#b97a37',
  custard: '#f2c75c', cream: '#fff6e3', chocolate: '#4a2717', chocolateLight: '#6b3a22', cocoa: '#3e2016',
  apple: '#f6dc9c', red: '#c0392b', raspberry: '#d6334f', herb: '#5fa33a', leaf: '#3f7f2e', lemon: '#f3d34a',
  wood: '#d9a86c', woodDark: '#b88449', flour: '#f7f2e8', ink: '#1b1918',
}

// A soft shadow made of stacked discs (no filter: cheap to draw 59 times on one page).
export const shadow = (cx = 100, cy = 100, rx = 92, ry = rx) =>
  [9, 5, 1].map(g => `<ellipse cx="${f(cx + 6)}" cy="${f(cy + 8)}" rx="${f(rx + g)}" ry="${f(ry + g)}" fill="#2b1508" opacity=".07"/>`).join('')

// White plate with rim and a highlight on the top left.
export const plate = (r = 92) => shadow(100, 100, r) +
  `<circle cx="100" cy="100" r="${r}" fill="${PAL.plate}"/><circle cx="100" cy="100" r="${r - 13}" fill="none" stroke="${PAL.plateRim}" stroke-width="2"/>` +
  `<path d="M ${f(100 - r * .7)} ${f(100 - r * .7)} A ${r} ${r} 0 0 1 ${f(100 + r * .2)} ${f(100 - r * .98)}" stroke="${PAL.shine}" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>`

export function fluted(R, amp, n, cx = 100, cy = 100) {
  let d = ''
  for (let i = 0; i <= 360; i += 2) {
    const t = i * Math.PI / 180, r = R + amp * Math.cos(n * t)
    d += `${i ? 'L' : 'M'}${f(cx + r * Math.cos(t))},${f(cy + r * Math.sin(t))}`
  }
  return d + 'Z'
}

// Tart crust with a fluted edge, inner well of radius R - 11.
export const crust = (R = 84) => `<path d="${fluted(R, 3.2, 28)}" fill="${PAL.crustEdge}"/><path d="${fluted(R - 3, 2.6, 28)}" fill="${PAL.crust}"/><circle cx="100" cy="100" r="${R - 11}" fill="${PAL.crustDeep}"/>`

// White fluted ramekin; the filling goes inside radius 68.
export const ramekin = () => shadow(100, 100, 84) + `<circle cx="100" cy="100" r="82" fill="${PAL.plate}"/>` +
  ring(40, 82, (i, a) => `<circle cx="${f(100 + 82 * Math.cos(a * Math.PI / 180))}" cy="${f(100 + 82 * Math.sin(a * Math.PI / 180))}" r="5" fill="#f3efe8"/>`) +
  `<circle cx="100" cy="100" r="72" fill="none" stroke="${PAL.plateRim}" stroke-width="3"/>`

// Bowl of a given colour; the content goes inside radius r - 14.
export const bowl = (color = '#23262e', r = 92) => shadow(100, 100, r) + `<circle cx="100" cy="100" r="${r}" fill="${color}"/>`

// Rectangular baking dish (gratin), seen from above; content goes inside x 34–166, y 44–156.
export const gratinDish = (color = '#f4efe6') => shadow(100, 100, 82, 70) +
  `<rect x="18" y="30" width="164" height="140" rx="26" fill="${color}"/><rect x="30" y="42" width="140" height="116" rx="18" fill="#e6dccb"/>`

// Wooden board with a dusting of flour, for doughs and bases.
export const board = () => shadow(100, 104, 86, 70) +
  `<rect x="14" y="32" width="172" height="140" rx="22" fill="${PAL.wood}"/><rect x="14" y="32" width="172" height="140" rx="22" fill="none" stroke="${PAL.woodDark}" stroke-width="3"/>` +
  `<circle cx="178" cy="102" r="5" fill="${PAL.woodDark}"/>` +
  scatter(99, 50, 70, 96, 102).map(([x, y, s]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(.8 + s * 1.6)}" fill="${PAL.flour}" opacity=".85"/>`).join('')

// Glass seen from above; the drink goes inside radius r - 8.
export const glass = (r = 70) => shadow(100, 100, r) + `<circle cx="100" cy="100" r="${r}" fill="#e9f3f4"/><circle cx="100" cy="100" r="${r}" fill="none" stroke="#c8dadd" stroke-width="3"/>`
