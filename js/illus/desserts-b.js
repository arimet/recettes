import { f, rng, ring, scatter, shadow, plate, fluted, crust, gratinDish, board } from './base.js'

const at = (cx, cy, r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)]
const circ = (cx, cy, r) => `M${f(cx - r)},${f(cy)}a${r},${r} 0 1,0 ${2 * r},0a${r},${r} 0 1,0 ${-2 * r},0`

// Archimedean spiral from radius r0 to r1.
function spiral(r0, r1, turns, cx = 0, cy = 0) {
  let d = ''
  for (let i = 0, n = turns * 36; i <= n; i++) { const t = i / n, a = t * turns * 6.283, r = r0 + (r1 - r0) * t; d += `${i ? 'L' : 'M'}${f(cx + r * Math.cos(a))},${f(cy + r * Math.sin(a))}` }
  return d
}

const star = R => Array.from({ length: 10 }, (_, i) => { const [x, y] = at(0, 0, i % 2 ? R * .5 : R, i * 36 - 90); return `${i ? 'L' : 'M'}${f(x)},${f(y)}` }).join('') + 'Z'

// A piece lying at (x, y), turned by a degrees: its shadow falls bottom-right, `side` draws its thickness.
const piece = (x, y, a, outline, body, { s = 1, side } = {}) => {
  const t = (dx, dy) => `translate(${f(x + dx)} ${f(y + dy)}) rotate(${f(a)}) scale(${s})`
  return `<path d="${outline}" transform="${t(3, 4)}" fill="#2b1508" opacity=".15"/>` +
    (side ? `<path d="${outline}" transform="${t(1.5, 2.2)}" fill="${side}" stroke="${side}" stroke-width="4" stroke-linejoin="round"/>` : '') +
    `<g transform="${t(0, 0)}">${body}</g>`
}

const SNAIL_BODY = 'M -24 18 Q -28 8 -16 7 L 28 7 Q 35 8 34 14 Q 33 19 26 19 Z'
const SNAIL_HEAD = 'M 16 9 Q 15 -8 24 -11 Q 33 -13 33 -3 L 32 9 Z'
const SPRINKLES = ['#e2473b', '#f4c430', '#3b82d6', '#3fae5a', '#f58fb4', '#fbfaf7']
function snail(x, y, a, s, seed) {
  const r = rng(seed)
  const bits = Array.from({ length: 16 }, () => { const sx = -20 + r() * 50, sy = 9 + r() * 7; return `<rect x="${f(sx)}" y="${f(sy)}" width="4.4" height="1.8" rx=".9" fill="${SPRINKLES[(r() * 6) | 0]}" transform="rotate(${f(r() * 180)} ${f(sx + 2.2)} ${f(sy + .9)})"/>` }).join('')
  return piece(x, y, a, SNAIL_BODY + SNAIL_HEAD + circ(-3, -8, 19),
    `<path d="${SNAIL_HEAD}" fill="#e6bd7c"/><path d="${SNAIL_BODY}" fill="#3e2016"/>` + bits +
    `<circle cx="-3" cy="-8" r="19" fill="#edcb8e" stroke="#c98a43" stroke-width="1.6"/><path d="${spiral(1.5, 16, 2.6, -3, -8)}" stroke="#5a2f1f" stroke-width="4.4" fill="none" stroke-linecap="round"/>` +
    `<circle cx="23" cy="-4" r="3.4" fill="#d5dadd"/><circle cx="29.5" cy="-5" r="3.4" fill="#d5dadd"/><circle cx="22" cy="-5.2" r="1.3" fill="#fff"/><circle cx="28.5" cy="-6.2" r="1.3" fill="#fff"/>`, { s })
}

const FRITTERS = ['M -27 0 L 0 -12 L 27 0 L 0 12 Z', 'M -14 -12 H 14 V 12 H -14 Z', 'M -26 -7 H 26 V 7 H -26 Z']
const fritter = ([x, y, a, k]) => piece(x, y, a, FRITTERS[k],
  `<path d="${FRITTERS[k]}" fill="#c98a3e" stroke="#c98a3e" stroke-width="5" stroke-linejoin="round"/><path d="${FRITTERS[k]}" fill="#e3ad60" stroke="#e3ad60" stroke-width="2" stroke-linejoin="round" transform="scale(.82)"/>` +
  `<path d="M -7 0 H 7" stroke="#a5642a" stroke-width="3.2" stroke-linecap="round"/><ellipse cx="-9" cy="-5" rx="4" ry="2.4" fill="#f0c784"/><ellipse cx="8" cy="5" rx="3" ry="2" fill="#f0c784"/>`)

function tartlet(cx, cy, seed) {
  const r = rng(seed)
  const specks = ring(18, 25.5, (i, a) => { const [x, y] = at(cx, cy, 25.5 + (i % 3 - 1), a + i * 5); return `<circle cx="${f(x)}" cy="${f(y)}" r="1.1" fill="#6b3a22"/>` })
  const bump = ([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="7.4" fill="#6f3f27"/><circle cx="${f(x - 2.2)}" cy="${f(y - 2.2)}" r="3" fill="#8f5a3b"/>`
  const flakes = scatter(seed, 6, 14, cx, cy).map(([x, y]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="4.6" ry="2.2" fill="#f3e2bb" stroke="#cf9f5c" stroke-width=".9" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})"/>`).join('')
  return `<circle cx="${cx + 3}" cy="${cy + 4}" r="31" fill="#2b1508" opacity=".14"/><path d="${fluted(30, 1.8, 16, cx, cy)}" fill="#b77d45"/><path d="${fluted(27.5, 1.4, 16, cx, cy)}" fill="#d29a5e"/>` + specks +
    `<circle cx="${cx}" cy="${cy}" r="23" fill="#4e2a1b"/>` + Array.from({ length: 8 }, (_, i) => bump(at(cx, cy, 13, i * 45 + 20))).join('') + bump([cx, cy]) + flakes
}

function verrine(cx, cy, seed) {
  const r = rng(seed)
  const foam = scatter(seed, 16, 30, cx, cy).map(([x, y, s]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(2 + s * 4)}" fill="#fcf2cc"/>`).join('')
  const zest = scatter(seed + 1, 16, 26, cx, cy).map(([x, y, s]) => `<path d="M${f(x)},${f(y)}q3,-3 6,0" stroke="${s < .5 ? '#5d9a2f' : '#8cc152'}" stroke-width="1.9" fill="none" stroke-linecap="round" transform="rotate(${f(r() * 360)} ${f(x)} ${f(y)})"/>`).join('')
  return shadow(cx, cy, 46) + `<circle cx="${cx}" cy="${cy}" r="46" fill="#e9f3f4" stroke="#c8dadd" stroke-width="3"/><circle cx="${cx}" cy="${cy}" r="38" fill="#f5e195"/>` + foam +
    `<path d="M ${cx - 24} ${cy - 8} q 8 -18 30 -16 M ${cx - 4} ${cy + 18} q 14 2 22 -12" stroke="#fdf6da" stroke-width="4" fill="none" stroke-linecap="round"/>` + zest +
    `<path d="M ${cx - 36} ${cy - 18} A 40 40 0 0 1 ${cx - 14} ${cy - 38}" stroke="#ffffff" stroke-width="3.4" fill="none" stroke-linecap="round"/>`
}

// Half a citrus fruit, cut face up.
const citrus = (cx, cy, R, rind, pith, flesh) => `<circle cx="${cx + 2}" cy="${cy + 3}" r="${R}" fill="#2b1508" opacity=".14"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="${rind}"/><circle cx="${cx}" cy="${cy}" r="${R - 2.6}" fill="${pith}"/><circle cx="${cx}" cy="${cy}" r="${R - 4.6}" fill="${flesh}"/>` +
  ring(8, R - 5, (i, a) => { const [x, y] = at(cx, cy, R - 5, a); return `<path d="M${cx},${cy}L${f(x)},${f(y)}" stroke="${pith}" stroke-width="1.5"/>` }) + `<circle cx="${cx}" cy="${cy}" r="2.4" fill="${pith}"/>`

function cookie(x, y, R, seed) {
  const r = rng(seed)
  const chips = scatter(seed, 7, R - 8, 0, 0).map(([cx, cy]) => `<rect x="${f(cx - 3.6)}" y="${f(cy - 3)}" width="7.2" height="6" rx="1.6" fill="#3e2016" transform="rotate(${f(r() * 90)} ${f(cx)} ${f(cy)})"/><circle cx="${f(cx - 1.4)}" cy="${f(cy - 1.2)}" r="1.2" fill="#6b3a22"/>`).join('')
  const edge = fluted(R, 1.4, 7, 0, 0)
  return piece(x, y, r() * 360, edge, `<path d="${edge}" fill="#c48740"/><path d="${fluted(R - 4, 1.2, 7, 0, 0)}" fill="#dcaa62"/><circle r="${R * .5}" fill="#e6bd7a"/>` +
    `<path d="M -9 -11 l 5 4 l -2 5 M 7 8 l 5 -3 M -13 6 l 6 1" stroke="#c48740" stroke-width="1.4" fill="none" stroke-linecap="round"/>` + chips)
}

export default {
  'escargots-au-chocolat': () => plate() +
    [[64, 58, -8, '.9', 1], [136, 60, 10, '-.9 .9', 2], [60, 112, 4, '.9', 3], [134, 112, -6, '.9', 4], [100, 158, 3, '-.9 .9', 5]]
      .map(([x, y, a, s, seed]) => snail(x, y, a, s, seed)).join(''),

  'beignets-de-carnaval': () => `${shadow(100, 100, 92)}<circle cx="100" cy="100" r="92" fill="#2d5c7c"/><circle cx="100" cy="100" r="87" fill="none" stroke="#e9eef2" stroke-width="2" stroke-dasharray="1 7" stroke-linecap="round"/>` +
    `<circle cx="100" cy="100" r="80" fill="#3b7197"/><path d="M 38 46 A 84 84 0 0 1 92 15" stroke="#6d9cbd" stroke-width="4" fill="none" stroke-linecap="round"/>` +
    [[64, 70, -25, 0], [122, 60, 22, 2], [150, 106, 72, 0], [56, 116, 35, 1], [128, 142, -30, 2], [82, 148, 12, 0], [98, 98, -6, 0], [116, 112, 40, 1]].map(fritter).join('') +
    scatter(23, 200, 64).map(([x, y, s]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(.6 + s * 1.2)}" fill="#fffdf8" opacity=".9"/>`).join(''),

  'tartelettes-mousseuses-au-chocolat': () => plate() + tartlet(67, 81, 31) + tartlet(133, 81, 32) + tartlet(100, 138, 33),

  'gratin-amandine': () => {
    const r = rng(41)
    const baked = scatter(41, 22, 48).map(([x, y, s]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(3 + s * 7)}" fill="${s < .5 ? '#5f3522' : '#9c6748'}" opacity=".45"/>`).join('')
    const almonds = scatter(42, 14, 46).map(([x, y]) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r() * 180)})"><ellipse rx="7.4" ry="3.8" fill="#d9a55a"/><ellipse rx="5.4" ry="2.4" fill="#f2d6a0"/></g>`).join('')
    return shadow(100, 100, 84, 72) + `<rect x="8" y="86" width="184" height="28" rx="13" fill="#efe9de"/><path d="M 14 92 H 26 M 174 92 H 186" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>` +
      `<circle cx="100" cy="100" r="72" fill="#fbfaf7"/><circle cx="100" cy="100" r="63" fill="none" stroke="#ebe6dc" stroke-width="3"/><circle cx="100" cy="100" r="60" fill="#7a4a2f"/>` + baked +
      `<path d="M 60 70 A 48 48 0 0 1 94 50" stroke="#a87250" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/>` + almonds +
      `<path d="M 46 54 A 72 72 0 0 1 90 29" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round"/>`
  },

  'gateau-a-la-noix-de-coco': () => {
    const r = rng(51)
    const shreds = scatter(51, 320, 64).map(([x, y, s]) => {
      const c = Math.hypot(x - 100, y - 100) > 50 ? ['#c48740', '#d9a45a', '#f0d9a6'][(s * 3) | 0] : ['#fbf3e0', '#f1dcaa', '#ddaa60'][(s * 3) | 0]
      return `<rect x="${f(x - 3.6)}" y="${f(y - 1.1)}" width="7.2" height="2.2" rx="1.1" fill="${c}" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})"/>`
    }).join('')
    return plate() + `<path d="${fluted(73, 1.6, 30)}" fill="#b9793a"/><circle cx="100" cy="100" r="69" fill="#d9a45a"/><circle cx="100" cy="100" r="54" fill="#ebcd92"/>` + shreds +
      `<path d="M 58 62 A 58 58 0 0 1 96 44" stroke="#fff6e3" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`
  },

  'charlotte-aux-peches': () => {
    const peach = ([x, y]) => `<g transform="translate(${f(x)} ${f(y)})"><circle cx="2.5" cy="3.5" r="15.5" fill="#2b1508" opacity=".14"/><circle r="15" fill="#f5ad78"/>` +
      `<path d="M 14 -5 A 15 15 0 0 1 -6 13.7 A 17 17 0 0 0 14 -5 Z" fill="#e2704f"/><path d="M 0 -15 Q 3 0 -1 15" stroke="#e58b62" stroke-width="1.4" fill="none"/><ellipse cx="-6" cy="-6" rx="5" ry="3.2" fill="#fcd6b0" transform="rotate(-35 -6 -6)"/></g>`
    return plate() + `<circle cx="100" cy="100" r="73" fill="#c48a48"/>` +
      ring(26, 65, (i, a) => { const [x, y] = at(100, 100, 65, a); return `<circle cx="${f(x)}" cy="${f(y)}" r="8.6" fill="#e9bb76"/><circle cx="${f(x - 2.5)}" cy="${f(y - 2.5)}" r="2.6" fill="#f6dcaa"/>` }) +
      `<circle cx="100" cy="100" r="57" fill="#f0dfbf"/>` +
      ring(9, 0, (i, a) => `<rect x="104" y="91" width="50" height="18" rx="9" fill="#ecc47f" stroke="#cf9a55" stroke-width="1.4" transform="rotate(${f(a + 20)} 100 100)"/>`) +
      scatter(61, 90, 70).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r=".9" fill="#fff7e8"/>`).join('') +
      ring(5, 36, (i, a) => peach(at(100, 100, 36, a - 90))) + peach([100, 100])
  },

  'foret-noire': () => {
    const cx = 94, cy = 78, R = 54, s = 25, e = 70, r = rng(71)
    const [sx, sy] = at(cx, cy, R, s), [ex, ey] = at(cx, cy, R, e)
    const cake = `M${cx},${cy}L${f(ex)},${f(ey)}A${R},${R} 0 1,1 ${f(sx)},${f(sy)}Z`
    const curls = scatter(71, 150, R - 4, cx, cy).filter(([x, y]) => { const a = Math.atan2(y - cy, x - cx) * 180 / Math.PI; return a < s - 8 || a > e + 8 })
      .map(([x, y, k]) => `<path d="M${f(x)},${f(y)}a4,3 0 0,1 6,1" transform="rotate(${f(r() * 360)} ${f(x)} ${f(y)})" stroke="${k < .6 ? '#3e2016' : '#6b3a22'}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join('')
    const cherries = [[-24, -3.5], [-10, -3.5], [4, -3.5], [18, -3.5], [-17, 8.5], [-3, 8.5], [11, 8.5], [24, 8.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#a1152c"/>`).join('')
    const slice = `<g transform="translate(100 157) rotate(-6)"><rect x="-30" y="-13" width="66" height="34" rx="3" fill="#2b1508" opacity=".15"/><rect x="-33" y="-17" width="66" height="34" rx="3" fill="#f8f1e4"/>` +
      [[-13, 7], [-1, 7], [11, 6]].map(([y, h]) => `<rect x="-33" y="${y}" width="62" height="${h}" fill="#3e2016"/>`).join('') + cherries +
      [-28, -18, -8, 2, 12, 22].map(x => `<circle cx="${x}" cy="-15" r="1.4" fill="#3e2016"/>`).join('') + '</g>'
    return plate() + `<path d="${cake}" transform="translate(3 4)" fill="#2b1508" opacity=".15"/><path d="${cake}" fill="#f8f1e4"/>` + curls + slice
  },

  'tarte-au-chocolat-et-aux-framboises': () => {
    const berry = ([x, y]) => `<g transform="translate(${f(x)} ${f(y)})"><circle r="6.6" fill="#b81f3a"/>` +
      ring(7, 4, (i, a) => { const [bx, by] = at(0, 0, 4, a); return `<circle cx="${f(bx)}" cy="${f(by)}" r="1.9" fill="#d9435d"/>` }) + `<circle r="1.8" fill="#6e1022"/><circle cx="-2.8" cy="-2.8" r="1.3" fill="#f48a9c"/></g>`
    return plate() + crust() + `<circle cx="100" cy="100" r="72" fill="#2e150e"/>` +
      `<path d="M 56 78 A 48 48 0 0 1 80 54 M 64 126 A 40 40 0 0 1 58 104" stroke="#5c3324" stroke-width="4" fill="none" stroke-linecap="round"/>` +
      ring(24, 61, (i, a) => berry(at(100, 100, 61, a))) + ring(8, 22, (i, a) => berry(at(100, 100, 22, a))) + berry([100, 100])
  },

  'cookies-classiques-de-seb': () => `<rect x="22" y="25" width="156" height="150" rx="3" fill="#2b1508" opacity=".1" transform="rotate(-4 100 100) translate(5 6)"/>` +
    `<rect x="22" y="25" width="156" height="150" rx="3" fill="#f4ecdc" transform="rotate(-4 100 100)"/><path d="M 40 100 L 160 92" stroke="#e7dcc5" stroke-width="2"/>` +
    cookie(58, 60, 26, 91) + cookie(142, 60, 25, 92) + cookie(100, 101, 27, 93) + cookie(58, 142, 25, 94) + cookie(142, 142, 26, 95),

  'bruns-de-bale-brunsli': () => {
    const STAR = star(23)
    const brunsli = ([x, y, a], i) => piece(x, y, a, STAR,
      `<path d="${STAR}" fill="#4f2919" stroke="#4f2919" stroke-width="4" stroke-linejoin="round"/><path d="${STAR}" fill="#64382a" transform="scale(.72)"/>` +
      scatter(90 + i, 8, 8, 0, 0).map(([sx, sy]) => `<rect x="${f(sx)}" y="${f(sy)}" width="1.9" height="1.9" fill="#fbf6ec" transform="rotate(45 ${f(sx)} ${f(sy)})"/>`).join(''), { side: '#2e160c' })
    return board() + [[52, 78, -8], [100, 72, 16], [148, 80, -20], [54, 128, 24], [102, 126, -4], [150, 130, 10]].map(brunsli).join('')
  },

  'fondants-au-chocolat-au-piment-d-espelette': () => {
    const flakes = scatter(81, 30, 34, 86, 84).filter(([x, y]) => !(x > 94 && y > 90)).map(([x, y, s]) =>
      `<rect x="${f(x)}" y="${f(y)}" width="2.8" height="1.6" fill="${s < .5 ? '#c0392b' : '#d9531e'}" transform="rotate(${f(s * 180)} ${f(x)} ${f(y)})"/>`).join('')
    const jag = 'L 97 120 L 94 111 L 101 104 L 106 96 L 114 98 L 120 91 L 126 93'
    return plate() + `<circle cx="91" cy="92" r="42" fill="#2b1508" opacity=".15"/><circle cx="88" cy="88" r="42" fill="#3b1e12"/><circle cx="88" cy="88" r="39" fill="#5e3522"/>` +
      `<path d="M 56 82 A 34 34 0 0 1 80 56" stroke="#7a4a30" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M 66 72 l 10 4 l 6 -6 l 9 5 M 70 98 l 8 -3 l 5 5" stroke="#3b1e12" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
      `<path d="M 129.4 95.3 C 144 99 150 110 156 120 C 164 133 163 150 149 152 C 139 154 135 146 125 150 C 113 156 100 149 93.8 129.6 ${jag} Z" fill="#33170c"/>` +
      `<path d="M 93.8 129.6 ${jag} L 129.4 95.3" stroke="#7d4b31" stroke-width="2.4" fill="none" stroke-linejoin="round"/>` +
      `<path d="M 140 108 q 9 6 13 15 M 104 114 q 6 -4 12 -3" stroke="#b07a55" stroke-width="2.6" fill="none" stroke-linecap="round"/><ellipse cx="131" cy="146" rx="6" ry="2.4" fill="#b07a55"/>` + flakes +
      scatter(82, 22, 7, 152, 54).map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="1.2" fill="#c0392b"/>`).join('')
  },

  'mousse-au-citron': () => verrine(68, 68, 101) + verrine(132, 132, 103) +
    citrus(150, 52, 25, '#f0c419', '#fdf6d6', '#f7df6a') + citrus(52, 148, 19, '#5c9a2e', '#eef5d0', '#b9d86a'),

  tiramisu: () => {
    const r = rng(131)
    const dust = Array.from({ length: 190 }, () => { const x = 36 + r() * 128, y = 47 + r() * 106, k = r(); return x > 110 && y > 86 ? '' : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(.6 + k * 1.3)}" fill="${['#6b4029', '#a87650', '#efe0c4'][k < .45 ? 0 : k < .92 ? 1 : 2]}"/>` }).join('')
    // The cut faces of the next portions show the layers: cocoa, cream, coffee biscuit, cream.
    const layers = (x, y, w, h, vertical) => ['#6b4029', '#f3e7cd', '#8e5530', '#f3e7cd'].map((c, i) => vertical
      ? `<rect x="${x + i * w / 4}" y="${y}" width="${w / 4}" height="${h}" fill="${c}"/>` : `<rect x="${x}" y="${y + i * h / 4}" width="${w}" height="${h / 4}" fill="${c}"/>`).join('')
    return gratinDish() + `<rect x="30" y="42" width="140" height="116" rx="18" fill="#8c5a39"/>` + dust +
      `<path d="M 120 96 H 170 V 140 Q 170 158 152 158 H 120 Z" fill="#e6dccb"/><path d="M 128 112 q 14 -6 26 4 q 6 12 -6 18 q -14 2 -18 -8 Z" fill="#f3e7cd"/><ellipse cx="146" cy="142" rx="12" ry="6" fill="#a87c55" opacity=".4"/>` +
      layers(110, 96, 10, 62, true) + layers(120, 86, 50, 10, false) +
      `<path d="M 40 60 Q 60 48 84 50" stroke="#b07f58" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/>`
  },

  // Cocoa and cinnamon stars, the top dipped in crystal sugar, laid in rows on the baking sheet.
  'biscuits-nostradamus': () => {
    const STAR = star(18)
    const sable = ([x, y, a], i) => piece(x, y, a, STAR,
      `<path d="${STAR}" fill="#7a4127" stroke="#7a4127" stroke-width="5" stroke-linejoin="round"/><path d="${STAR}" fill="#93532f" transform="scale(.76)"/>` +
      scatter(140 + i, 26, 10, 0, 0).map(([sx, sy, k]) => `<rect x="${f(sx - 1)}" y="${f(sy - 1)}" width="${f(1.5 + k)}" height="${f(1.5 + k)}" fill="${k < .6 ? '#fdf9ef' : '#e6d6bd'}" transform="rotate(${f(k * 90)} ${f(sx)} ${f(sy)})"/>`).join(''), { side: '#4a2616' })
    const rows = [56, 100, 144].flatMap((y, r) => [54, 100, 146].map((x, c) => [x, y, ((r * 3 + c) * 23) % 40 - 20]))
    return shadow(100, 102, 88, 76) + `<rect x="12" y="24" width="176" height="152" rx="12" fill="#7b8186"/><rect x="21" y="33" width="158" height="134" rx="7" fill="#62686d"/>` +
      `<path d="M 30 41 H 120" stroke="#9aa0a5" stroke-width="3" stroke-linecap="round" opacity=".7"/>` + rows.map(sable).join('')
  },

  // Small croissants rolled in vanilla sugar, in a Christmas biscuit tin.
  'vanille-hornchen': () => {
    // Bent round a circle of radius 18, thick in the middle, thin at the tips.
    const arc = Array.from({ length: 17 }, (_, i) => { const t = -1 + i / 8; return [(t * 82 - 90) * Math.PI / 180, 1.6 + 5.8 * Math.cos(t * Math.PI / 2)] })
    const P = (a, r) => `${f(r * Math.cos(a))},${f(r * Math.sin(a) + 10)}`
    const HORN = 'M' + arc.map(([a, w]) => P(a, 18 + w)).join('L') + 'L' + [...arc].reverse().map(([a, w]) => P(a, 18 - w)).join('L') + 'Z'
    const horn = ([x, y, a, s], i) => {
      const r = rng(170 + i)
      const grains = Array.from({ length: 22 }, () => { const [g, w] = arc[1 + ((r() * 15) | 0)]; return P(g, 18 + (r() * 2 - 1) * w * .8).split(',') })
        .map(([gx, gy]) => `<circle cx="${gx}" cy="${gy}" r="${f(.7 + r() * .9)}" fill="#fffdf7"/>`).join('')
      return piece(x, y, a, HORN, `<path d="${HORN}" fill="#e0b16a" stroke="#e0b16a" stroke-width="3" stroke-linejoin="round"/>` +
        `<path d="${HORN}" fill="#fbf4e3" opacity=".78" transform="translate(-.6 -.8) scale(.93)"/>` + grains, { s, side: '#b98445' })
    }
    const horns = [[74, 64, -18, 1.1], [128, 62, 22, 1.05], [54, 102, 160, 1.05], [102, 98, 8, 1.15], [148, 104, -160, 1.05], [76, 138, 190, 1.1], [126, 140, -8, 1.1]]
    return shadow(100, 100, 90) + `<circle cx="100" cy="100" r="90" fill="#2d5a87"/>` +
      ring(30, 84, (i, a) => { const [x, y] = at(100, 100, 84, a); return `<circle cx="${f(x)}" cy="${f(y)}" r="1.8" fill="#d8b453"/>` }) +
      `<circle cx="100" cy="100" r="78" fill="#244b72"/><path d="${fluted(74, 2.4, 36)}" fill="#fdfaf3"/>` +
      scatter(171, 40, 68).map(([x, y, k]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(.6 + k)}" fill="#efe3c8"/>`).join('') +
      `<path d="M 48 150 Q 84 168 128 158" stroke="#3a2214" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M 54 152 Q 86 165 122 157" stroke="#6a4630" stroke-width="1.4" fill="none" stroke-linecap="round"/>` +
      horns.map(horn).join('')
  },

  // Squares cut from the tin on baking paper, crackled on top; one is already gone, leaving crumbs.
  brownies: () => {
    const SQ = 'M -19 -19 H 19 V 19 H -19 Z'
    const square = ([x, y, a], i) => {
      const r = rng(180 + i)
      const cracks = Array.from({ length: 5 }, () => { const x0 = -14 + r() * 28, y0 = -14 + r() * 28; return `M${f(x0)},${f(y0)} l${f(r() * 10 - 5)},${f(r() * 6 - 3)} l${f(r() * 8 - 4)},${f(r() * 8 - 4)}` }).join('')
      return piece(x, y, a, SQ, `<path d="${SQ}" fill="#3b1d11" stroke="#3b1d11" stroke-width="3" stroke-linejoin="round"/><rect x="-16" y="-16" width="32" height="32" rx="3" fill="#4e2a19"/>` +
        `<path d="${cracks}" stroke="#734730" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M -13 -11 Q -6 -15 2 -13" stroke="#8a5a3c" stroke-width="2" fill="none" stroke-linecap="round"/>`, { side: '#24100a' })
    }
    const cut = [[56, 58, -2], [101, 57, 1], [146, 59, -3], [55, 102, 2], [100, 101, -1], [146, 104, 3], [57, 146, -1], [101, 145, 2]]
    const crumbs = scatter(189, 9, 12, 146, 146).map(([x, y, k]) => `<rect x="${f(x)}" y="${f(y)}" width="${f(2 + k * 3)}" height="${f(2 + k * 2.4)}" rx="1" fill="#4e2a19" transform="rotate(${f(k * 90)} ${f(x)} ${f(y)})"/>`).join('')
    return board() + `<g transform="rotate(-3 100 100)"><rect x="24" y="22" width="156" height="158" rx="2" fill="#2b1508" opacity=".1" transform="translate(4 5)"/><rect x="24" y="22" width="156" height="158" rx="2" fill="#f5efe2"/>` +
      `<path d="M 24 60 Q 30 64 24 70 M 180 120 Q 174 126 180 132" stroke="#e2d8c4" stroke-width="2" fill="none"/></g>` + crumbs + cut.map(square).join('')
  },
}
