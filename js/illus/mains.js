import { f, rng, ring, scatter, PAL, shadow, plate, crust, gratinDish, board } from './base.js'

const rad = a => a * Math.PI / 180
const at = (r, a, cx = 100, cy = 100) => [cx + r * Math.cos(rad(a)), cy + r * Math.sin(rad(a))]

// Seeded [x, y, s] points inside an ellipse.
const spots = (seed, n, cx, cy, rx, ry = rx) => scatter(seed, n, 1, 0, 0).map(([x, y, s]) => [cx + x * rx, cy + y * ry, s])

// Round dots of one colour on given points, sized r0..r1.
const dots = (pts, fill, r0, r1) => pts.map(([x, y, s]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r0 + s * (r1 - r0))}" fill="${fill}"/>`).join('')

// Irregular closed shape around (cx, cy), smoothed through n jittered points.
function blob(seed, cx, cy, rx, ry, jit = .14, n = 9) {
  const r = rng(seed)
  const p = Array.from({ length: n }, (_, i) => { const k = 1 + (r() - .5) * 2 * jit; return [cx + rx * k * Math.cos(i / n * 6.283), cy + ry * k * Math.sin(i / n * 6.283)] })
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const m = mid(p[n - 1], p[0])
  return `M${f(m[0])},${f(m[1])}` + p.map((q, i) => { const e = mid(q, p[(i + 1) % n]); return `Q${f(q[0])},${f(q[1])} ${f(e[0])},${f(e[1])}` }).join('') + 'Z'
}

// Blobs on given points, sized r0..r1 (seeded from seed + index).
const blobs = (pts, seed, fill, r0, r1, op = 1) => pts.map(([x, y, s], i) => { const r = r0 + s * (r1 - r0); return `<path d="${blob(seed + i, x, y, r, r * .8, .3, 7)}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ''}/>` }).join('')

// Pie wedge from angle a0 to a1 (degrees, clockwise).
const wedge = (r, a0, a1, cx = 100, cy = 100) => { const [x0, y0] = at(r, a0, cx, cy), [x1, y1] = at(r, a1, cx, cy); return `M${f(cx)},${f(cy)}L${f(x0)},${f(y0)}A${r} ${r} 0 0 1 ${f(x1)},${f(y1)}Z` }

// Triangle with rounded corners, pointing up, circumradius R (onigiri).
function triangle(R, k = .22) {
  const v = [-90, 30, 150].map(a => at(R, a, 0, 0)), lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
  return v.map((p, i) => { const a = lerp(v[(i + 2) % 3], p, 1 - k), b = lerp(p, v[(i + 1) % 3], k); return `${i ? 'L' : 'M'}${f(a[0])},${f(a[1])}Q${f(p[0])},${f(p[1])} ${f(b[0])},${f(b[1])}` }).join('') + 'Z'
}

const shine = d => `<path d="${d}" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`

export default {
  // Cheese tart, whole in its metal tourtière: a puffed, deep golden top.
  'tarte-au-fromage': () => shadow(100, 100, 92) +
    `<circle cx="100" cy="100" r="92" fill="#9da2a7"/><circle cx="100" cy="100" r="88" fill="#bcc1c5"/><path d="M 36.4 36.4 A 90 90 0 0 1 118.7 12" stroke="#e6e9eb" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    crust() + `<circle cx="100" cy="100" r="72" fill="#dc9b40"/>` +
    blobs(spots(22, 18, 100, 100, 56), 60, '#b56a24', 7, 15, .4) + blobs(spots(23, 36, 100, 100, 60), 90, '#efbf5c', 3, 7) +
    dots(spots(24, 26, 100, 100, 62), '#4a3424', .6, 1.2) +
    `<ellipse cx="76" cy="70" rx="22" ry="10" fill="#fbe0a0" opacity=".45" transform="rotate(-38 76 70)"/>`,

  // Leek flamiche: a glazed pastry lid, crimped edge, scored, filled through the hole in the middle.
  'flamiche-aux-poireaux': () => {
    const line = ([x0, y0], [x1, y1]) => `<line x1="${f(x0)}" y1="${f(y0)}" x2="${f(x1)}" y2="${f(y1)}" stroke="#b5753a" stroke-width="2" stroke-linecap="round"/>`
    const scores = ring(12, 0, (i, a) => { const [x0, y0] = at(23, a), [cx, cy] = at(46, a + 10), [x1, y1] = at(64, a + 34); return `<path d="M${f(x0)},${f(y0)}Q${f(cx)},${f(cy)} ${f(x1)},${f(y1)}" stroke="#c27f3b" stroke-width="2.2" fill="none" stroke-linecap="round"/>` })
    const leek = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e3ebbf" stroke="#7fa340" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="${f(r * .45)}" fill="none" stroke="#a6c160" stroke-width="1.1"/>`
    return plate() + `<circle cx="100" cy="100" r="84" fill="#c98a43"/><circle cx="100" cy="100" r="81" fill="#d99b52"/>` + ring(44, 0, (i, a) => line(at(72, a), at(82, a))) +
      `<circle cx="100" cy="100" r="71" fill="#c98a43"/><circle cx="100" cy="100" r="69" fill="#e0a65c"/>` +
      `<path d="M 56.7 75 A 50 50 0 0 1 87.1 51.7" stroke="#f1c983" stroke-width="10" fill="none" stroke-linecap="round" opacity=".75"/>` + scores +
      `<circle cx="100" cy="100" r="19" fill="#b06f34"/><circle cx="100" cy="100" r="16" fill="#f2e8c6"/>` +
      leek(94, 95, 6) + leek(106, 104, 5.5) + leek(95, 108, 4) + leek(107, 92, 4)
  },

  // Elbow macaroni gratin in a white baking dish, browned gruyère, bits of ham on top.
  'pates-au-gratin': () => {
    const r = rng(31), arc = 'M -7 3 Q 0 -7 7 3'
    const elbows = Array.from({ length: 52 }, () => `<g transform="translate(${f(46 + r() * 108)} ${f(56 + r() * 88)}) rotate(${f(r() * 360)})"><path d="${arc}" stroke="#d3a24a" stroke-width="7.5" fill="none" stroke-linecap="round"/><path d="${arc}" stroke="#f5dc96" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="7" cy="3" r="1.6" fill="#c38a3a"/></g>`).join('')
    const ham = spots(34, 12, 100, 100, 54, 42).map(([x, y, s]) => `<g transform="rotate(${f(s * 90)} ${f(x)} ${f(y)})"><rect x="${f(x - 4.5)}" y="${f(y - 3.5)}" width="9" height="7" rx="1.5" fill="#d9767c"/><rect x="${f(x - 3.5)}" y="${f(y - 3)}" width="6" height="4" rx="1" fill="#f0a9ab"/></g>`).join('')
    return gratinDish() + `<rect x="32" y="44" width="136" height="112" rx="16" fill="#e9c272"/>` + elbows +
      blobs(spots(32, 16, 100, 100, 58, 46), 200, '#eab64c', 8, 16, .7) + blobs(spots(33, 20, 100, 100, 60, 48), 300, '#bf7529', 3, 9, .6) + ham +
      shine('M 24 72 V 56 Q 24 36 44 36 H 80')
  },

  // Pizza on a board: tomato, onion and ham, gruyère, a lattice of anchovies and black olives.
  'pizza': () => {
    const cx = 94, cy = 102, r = rng(42), s2 = Math.SQRT1_2
    const pt = (u, v) => [cx + (u - v) * s2, cy + (u + v) * s2]
    const fillet = (p, q) => { const a = `x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}"`; return `<line ${a} stroke="#8a604c" stroke-width="4" stroke-linecap="round"/><line ${a} stroke="#b8927a" stroke-width="1.2" stroke-linecap="round"/>` }
    const fish = [-30, -10, 10, 30].map(d => { const L = Math.sqrt(52 * 52 - d * d) - 3; return fillet(pt(d, -L), pt(d, L)) + fillet(pt(-L, d), pt(L, d)) }).join('')
    const olives = [-20, 0, 20].flatMap(u => [-20, 0, 20].map(v => { const [x, y] = pt(u, v); return `<circle cx="${f(x)}" cy="${f(y)}" r="4.8" fill="#2b2326"/><circle cx="${f(x)}" cy="${f(y)}" r="1.7" fill="#6a5a5e"/>` })).join('')
    const bubbles = ring(20, 62, (i, a) => { const [x, y] = at(62, a + r() * 10, cx, cy); return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(3 + r() * 3)}" ry="2.4" fill="#c27e3c" transform="rotate(${f(a + 90)} ${f(x)} ${f(y)})"/>` })
    const onion = spots(43, 16, cx, cy, 48).map(([x, y, s]) => `<path d="M${f(x - 5)},${f(y)} q5 ${f(-3 - s * 3)} 10 0" stroke="#f3e6c8" stroke-width="2" fill="none" stroke-linecap="round"/>`).join('')
    const ham = spots(45, 9, cx, cy, 46).map(([x, y, s]) => `<rect x="${f(x - 4)}" y="${f(y - 3)}" width="8" height="6" rx="1.5" fill="#e79a9a" transform="rotate(${f(s * 90)} ${f(x)} ${f(y)})"/>`).join('')
    return board() + `<circle cx="${cx}" cy="${cy}" r="66" fill="#d99a52"/>` + bubbles + `<circle cx="${cx}" cy="${cy}" r="57" fill="#c8432b"/>` +
      onion + ham + blobs(spots(44, 15, cx, cy, 46), 400, '#f2d074', 7, 13) + fish + olives +
      `<path d="M 47 72 A 58 58 0 0 1 76 47" stroke="#e8b673" stroke-width="4" fill="none" stroke-linecap="round"/>`
  },

  // Onion tart: melted onion strands in a set custard, one slice pulled out.
  'tarte-a-l-oignon': key => {
    const r = rng(51), tones = ['#fbf0c8', '#d9a85a', '#b97832', '#f0d696']
    const strands = spots(52, 80, 100, 100, 54).map(([x, y, s], i) => {
      const a = r() * 360, rr = 5 + s * 5, [x0, y0] = at(rr, a, x, y), [x1, y1] = at(rr, a + 130 + r() * 50, x, y)
      return `<path d="M${f(x0)},${f(y0)}A${f(rr)} ${f(rr)} 0 0 1 ${f(x1)},${f(y1)}" stroke="${tones[i % 4]}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`
    }).join('')
    const tart = crust(78) + `<circle cx="100" cy="100" r="66" fill="#ecd08e"/>` + strands + blobs(spots(53, 10, 100, 100, 54), 500, '#c2843a', 4, 9, .35) + dots(spots(54, 22, 100, 100, 60), '#4a3424', .5, 1.1)
    return `<clipPath id="${key}-slice"><path d="${wedge(86, 15, 62)}"/></clipPath>` + plate() + tart +
      `<path d="${wedge(84, 15, 62)}" fill="${PAL.plate}"/><path d="${wedge(80, 15, 62, 112, 111)}" fill="#2b1508" opacity=".1"/>` +
      `<g transform="translate(9.4 7.5)"><g clip-path="url(#${key}-slice)">${tart}</g></g>`
  },

  // Cold turkey roast: slices around macerated apple slices on an oval dish, the sauce in a sauceboat.
  'roti-de-dinde-froid-a-la-suedoise': () => {
    const cx = 94, cy = 94
    const slices = ring(10, 0, (i, a) => `<g transform="translate(${f(cx + 52 * Math.cos(rad(a)))} ${f(cy + 34 * Math.sin(rad(a)))}) rotate(${f(a + 90)})"><ellipse rx="19" ry="15" fill="#b06c36"/><ellipse rx="15.5" ry="11.5" fill="#ecd3b6"/><ellipse cx="-2" cy="-1.5" rx="9" ry="5.5" fill="#f5e4cf"/><path d="M -11 4 Q 0 0 11 5" stroke="#dcbd98" stroke-width="1.3" fill="none"/></g>`)
    const apples = ring(8, 0, (i, a) => `<g transform="translate(${cx} ${cy}) rotate(${f(a)}) translate(0 -7)"><path d="M -11 0 A 11 11 0 0 1 11 0 Z" fill="#f6edc9"/><path d="M -11 0 A 11 11 0 0 1 11 0" stroke="${i % 2 ? '#c8463a' : '#8fb84a'}" stroke-width="1.8" fill="none"/></g>`)
    const boat = `<g transform="translate(163 167) rotate(-28)"><ellipse cx="4" cy="6" rx="24" ry="15" fill="#2b1508" opacity=".08"/><path d="M 14 -8 L 27 0 L 14 8 Z" fill="${PAL.plate}"/><ellipse rx="20" ry="13" fill="${PAL.plate}" stroke="#e4ddd0" stroke-width="1.5"/>` +
      `<path d="M -19 -6 Q -29 0 -19 6" stroke="#e4ddd0" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="1" rx="15.5" ry="9" fill="#e9cd76"/><ellipse cx="-4" cy="-3" rx="6" ry="2.5" fill="#f5e3a6"/></g>`
    return shadow(cx, cy, 86, 66) + `<ellipse cx="${cx}" cy="${cy}" rx="86" ry="66" fill="#dbe6ee"/><ellipse cx="${cx}" cy="${cy}" rx="74" ry="54" fill="none" stroke="#b7cad8" stroke-width="2"/>` +
      `<path d="M 26 64 A 86 66 0 0 1 72 32" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>` +
      slices + apples + dots(spots(55, 14, cx, cy, 14), '#9a6a3c', .6, 1.1) + boat
  },

  // Smoked chicken salad in a celadon bowl: rice, chicken strips, celery, green pepper, black olives.
  'poulet-fume-en-salade': () => {
    const r = rng(61)
    const rice = spots(62, 150, 100, 100, 70).map(([x, y, s]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="2.7" ry="1.3" fill="${s < .25 ? '#e3d6b6' : '#fffdf6'}" transform="rotate(${f(s * 720)} ${f(x)} ${f(y)})"/>`).join('')
    const piece = (seed, n, rr, draw) => spots(seed, n, 100, 100, rr).map(([x, y]) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r() * 360)})">${draw}</g>`).join('')
    return shadow(100, 100, 92) + `<circle cx="100" cy="100" r="92" fill="#cfe0d9"/><circle cx="100" cy="100" r="80" fill="#b6cdc4"/><circle cx="100" cy="100" r="72" fill="#efe3c4"/>` +
      `<path d="M 35 35 A 92 92 0 0 1 118 11" stroke="#eef5f2" stroke-width="5" fill="none" stroke-linecap="round"/>` + rice +
      piece(63, 13, 50, '<rect x="-12" y="-3.4" width="24" height="6.8" rx="3.2" fill="#c3825a"/><rect x="-11" y="-2.8" width="22" height="4.6" rx="2.3" fill="#ebc49e"/>') +
      piece(64, 9, 54, '<path d="M -5 2 A 5.5 5.5 0 0 1 5 2" stroke="#b9d47a" stroke-width="3.4" fill="none" stroke-linecap="round"/>') +
      piece(65, 9, 54, '<path d="M -8 0 Q 0 -5 8 0" stroke="#3d8a2c" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M -6 -1 Q 0 -4.5 6 -1" stroke="#6ab04a" stroke-width="1.1" fill="none" stroke-linecap="round"/>') +
      piece(66, 10, 56, '<circle r="4.8" fill="#2e272b"/><circle r="1.8" fill="#6d5c63"/><circle cx="-2" cy="-2.2" r="1" fill="#8f7d84"/>') +
      dots(spots(67, 34, 100, 100, 66), '#4f8f2e', .7, 1.5)
  },

  // Folded omelette in an enamel oval dish, napped with béchamel and gratinated, artichoke at the seam.
  'omelette-farcie-et-gratinee': () => {
    const egg = 'M 30 106 C 38 58, 148 40, 172 92 C 168 142, 62 158, 30 106 Z'
    const choke = [[62, 121], [82, 127], [102, 128], [122, 126], [144, 118]].map(([x, y], i) => `<rect x="${x - 3.5}" y="${y - 3.5}" width="7" height="7" rx="1.5" fill="#c7c68a" stroke="#9c9a55" stroke-width="1" transform="rotate(${i * 23} ${x} ${y})"/>`).join('')
    return shadow(100, 100, 90, 66) + `<ellipse cx="100" cy="100" rx="92" ry="68" fill="#3f7698"/><ellipse cx="100" cy="100" rx="82" ry="58" fill="#eee7da"/>` +
      `<path d="M 24 82 A 88 64 0 0 1 80 36" stroke="#7fadc8" stroke-width="3" fill="none" stroke-linecap="round"/>` +
      `<path d="${egg}" fill="#d99a33"/><path d="${egg}" fill="#f1c34d" transform="translate(-1.5 -2)"/>` +
      `<path d="M 42 114 C 72 136, 132 134, 166 100" stroke="#d99a33" stroke-width="2" fill="none" stroke-linecap="round"/>` + choke +
      `<path d="${blob(71, 102, 96, 54, 25, .16, 10)}" fill="#f6ecd4"/>` +
      blobs(spots(72, 14, 102, 96, 44, 18), 700, '#dea84c', 4, 9, .7) + blobs(spots(73, 12, 102, 96, 46, 19), 800, '#b8752c', 2, 5, .6) +
      `<ellipse cx="80" cy="84" rx="12" ry="4" fill="#fffaf0" opacity=".7" transform="rotate(-14 80 84)"/>`
  },

  // Two breaded escalopes with a lemon slice, parsley butter and chopped parsley.
  'escalopes-viennoises': () => {
    const cutlet = (seed, cx, cy, rx, ry, rot) => `<g transform="rotate(${rot} ${cx} ${cy})"><path d="${blob(seed, cx + 2, cy + 3, rx, ry, .1, 11)}" fill="#a9652a"/><path d="${blob(seed, cx, cy, rx, ry, .1, 11)}" fill="#d0903f"/>` +
      dots(spots(seed, 60, cx, cy, rx * .85, ry * .8), '#e8b462', .7, 1.8) + dots(spots(seed + 1, 30, cx, cy, rx * .85, ry * .8), '#a9652a', .6, 1.3) + '</g>'
    const disc = (r, half) => `M ${-r} 0 A ${r} ${r} 0 0 1 ${r} 0` + (half ? 'Z' : ` A ${r} ${r} 0 0 1 ${-r} 0 Z`)
    const lemon = (x, y, a, half) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="${disc(14, half)}" fill="#e9c22c"/><path d="${disc(11.5, half)}" fill="#fbf0b8"/><path d="${disc(10, half)}" fill="#f4d64e"/>` +
      ring(8, 0, (i, b) => b > 180 || !half ? `<line x2="${f(10 * Math.cos(rad(b)))}" y2="${f(10 * Math.sin(rad(b)))}" stroke="#fbf0b8" stroke-width="1.3"/>` : '') + '</g>'
    return plate() + cutlet(81, 116, 126, 46, 30, 14) + cutlet(83, 84, 88, 52, 34, -18) +
      lemon(100, 80, 0, false) + `<circle cx="66" cy="96" r="9" fill="#f6e3a0"/>` + dots(spots(85, 9, 66, 96, 6.5), '#3f7f2e', .6, 1.1) +
      dots(spots(86, 26, 86, 92, 44, 26), '#4f8f2e', .7, 1.4) + lemon(148, 62, 30, true)
  },

  // Duck breast sliced and fanned, skin and fat along each slice, balsamic and honey sauce with shallots.
  'magret-de-canard-au-miel-et-au-vinaigre-balsamique': () => {
    // Slices pushed over like dominoes along a row; each later one lies on the previous, skin side visible.
    const slice = i => `<g transform="translate(${f(146 - i * 13)} ${f(92 + i * 3.6)}) rotate(-18)"><rect x="-10" y="-26" width="20" height="52" rx="6" fill="#7c4026"/><rect x="-8.4" y="-24" width="13.4" height="48" rx="5" fill="#b44d52"/><rect x="-6.4" y="-20" width="8.6" height="40" rx="4" fill="#d9797c"/><rect x="5.4" y="-24.5" width="2.6" height="49" rx="1.3" fill="#f2e0c2"/></g>`
    return plate() + `<path d="${blob(81, 102, 130, 64, 24, .12, 10)}" fill="#4a1d1b"/>` +
      `<path d="M 54 140 Q 100 154 148 134" stroke="#7d3a30" stroke-width="2.5" fill="none" stroke-linecap="round"/>` +
      Array.from({ length: 8 }, (_, i) => slice(i)).join('') +
      `<path d="M 50 96 C 78 84, 118 110, 152 92" stroke="#4a1d1b" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".95"/>` +
      dots(spots(87, 16, 104, 138, 48, 12), '#d4a6bd', .9, 1.8) + dots(spots(88, 10, 104, 138, 50, 12), '#a8728f', .8, 1.5)
  },

  // Japanese curry rice: a mound of round rice beside a brown curry with carrot, potato and chicken.
  'riz-au-curry-a-la-japonaise': () => {
    const r = rng(91)
    const grains = spots(92, 80, 70, 92, 34, 42).map(([x, y, s]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="2.8" ry="1.4" fill="${s < .3 ? '#e6dfcf' : '#ffffff'}" transform="rotate(${f(s * 720)} ${f(x)} ${f(y)})"/>`).join('')
    const chunk = (x, y, w, h, fill, edge) => `<rect x="${f(x - w / 2)}" y="${f(y - h / 2)}" width="${w}" height="${h}" rx="2.5" fill="${fill}" stroke="${edge}" stroke-width="1.2" transform="rotate(${f(r() * 90)} ${f(x)} ${f(y)})"/>`
    const pieces = spots(93, 16, 126, 112, 34, 38).map(([x, y], i) => [chunk(x, y, 9, 9, '#ea8530', '#c9681e'), chunk(x, y, 13, 11, '#ecd08a', '#c9a75a'), chunk(x, y, 12, 8, '#efd8b6', '#c9a882')][i % 3]).join('')
    return shadow(100, 100, 92) + `<circle cx="100" cy="100" r="92" fill="#2e4372"/><circle cx="100" cy="100" r="86" fill="none" stroke="#6f86b8" stroke-width="1.6" stroke-dasharray="3 4"/><circle cx="100" cy="100" r="80" fill="${PAL.plate}"/>` +
      `<path d="M 40 40 A 85 85 0 0 1 116 16" stroke="#56709f" stroke-width="4" fill="none" stroke-linecap="round"/>` +
      `<path d="${blob(94, 70, 92, 40, 48, .1, 10)}" fill="#f3efe4"/>` + grains +
      `<path d="${blob(95, 124, 108, 48, 52, .1, 10)}" fill="#8f5423"/>` +
      `<path d="M 104 80 q 14 -8 30 0 M 100 132 q 16 8 34 -2" stroke="#a96b33" stroke-width="3" fill="none" stroke-linecap="round"/>` + pieces +
      `<ellipse cx="112" cy="74" rx="9" ry="3" fill="#c48a4e" opacity=".7" transform="rotate(-25 112 74)"/>`
  },

  // Tuna-mayo onigiri on a bamboo mat: two wrapped in nori, one open on its filling.
  'onigiri-thon-mayonnaise': () => {
    const tri = triangle(36), grains = spots(96, 12, 0, -6, 18, 14).map(([x, y, s]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="2.6" ry="1.3" fill="#ece6d6" transform="rotate(${f(s * 360)} ${f(x)} ${f(y)})"/>`).join('')
    const ball = (x, y, a, open) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="${tri}" fill="#2b1508" opacity=".14" transform="translate(2.5 3.5)"/><path d="${tri}" fill="#fdfbf4"/>${grains}` + (open
      ? `<path d="${blob(97, 0, -2, 15, 11, .15, 8)}" fill="#e7caa6"/><path d="M -8 -4 l 5 2 M 2 -7 l 4 3 M -3 3 l 6 -1 M 5 1 l 4 2" stroke="#c4986c" stroke-width="1.4" stroke-linecap="round"/>` + dots(spots(98, 10, 0, -2, 12, 8), '#4c9a36', .7, 1.2)
      : `<rect x="-15" y="1" width="30" height="17.5" rx="1" fill="#1f2c24"/><path d="M -12 5 H 12" stroke="#3b4d40" stroke-width="1.2"/>` + dots(spots(99 + x, 7, 0, -12, 9, 7), '#2b2622', .7, 1)) + '</g>'
    const slats = Array.from({ length: 19 }, (_, i) => `<line x1="16" y1="${f(37 + i * 7.2)}" x2="184" y2="${f(37 + i * 7.2)}" stroke="#c3ab6c" stroke-width="1.3"/>`).join('')
    return shadow(100, 102, 86, 70) + `<rect x="16" y="30" width="168" height="144" rx="6" fill="#dcc68e"/>` + slats +
      `<path d="M 32 30 V 174 M 168 30 V 174" stroke="#8c7548" stroke-width="1.6" stroke-dasharray="4 3.2"/>` +
      ball(62, 74, -8, false) + ball(138, 76, 9, false) + ball(100, 142, 0, true)
  },

  // Red bean burger, top bun pushed back over guacamole, yogurt sauce and red onion, with fries and lettuce.
  'burger-guacamole-aux-steaks-de-haricots-rouges': () => {
    const r = rng(101), cx = 78, cy = 106
    const fries = Array.from({ length: 13 }, () => { const x = 130 + r() * 40, y = 44 + r() * 52; return `<rect x="${f(x - 2.8)}" y="${f(y - 14)}" width="5.6" height="28" rx="1.5" fill="#f2c85c" stroke="#d39a36" stroke-width="1.1" transform="rotate(${f(-50 + r() * 100)} ${f(x)} ${f(y)})"/>` }).join('')
    const leaf = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="${blob(102 + x, 0, 0, 24, 12, .12, 10)}" fill="#8cbc4e"/><path d="${blob(102 + x, -1, -1, 21, 9.5, .12, 10)}" fill="#bcdc84"/><path d="M -18 0 Q 0 -2 20 1" stroke="#e6f2c8" stroke-width="2" fill="none" stroke-linecap="round"/></g>`
    const onion = [[40, 62], [6, 30], [-30, 8]].map(([a, b]) => { const [x0, y0] = at(37, a, cx, cy), [x1, y1] = at(37, b, cx, cy); return `<path d="M${f(x0)},${f(y0)}A37 37 0 0 0 ${f(x1)},${f(y1)}" stroke="#9b3f74" stroke-width="3" fill="none" stroke-linecap="round"/>` }).join('')
    return plate() + fries + leaf(136, 148, -24) + leaf(150, 128, 12) +
      `<path d="${blob(103, cx + 3, cy + 3, 45, 43, .1, 11)}" fill="#7ea53b"/><path d="${blob(104, cx + 2, cy + 2, 42, 40, .12, 11)}" fill="#a6c75a"/>` +
      `<circle cx="${cx + 2}" cy="${cy + 2}" r="39" fill="#5b2a22"/>` + dots(spots(105, 10, cx + 2, cy + 2, 36), '#8a3a2e', 1, 2) +
      blobs([[cx + 30, cy + 24, .6], [cx + 38, cy + 4, .3], [cx + 8, cy + 38, .5]], 106, '#f6f1e6', 4, 8) + onion +
      `<circle cx="${cx - 4}" cy="${cy - 5}" r="39" fill="#b8722f"/><circle cx="${cx - 5}" cy="${cy - 6}" r="36" fill="#d4913f"/>` +
      `<ellipse cx="${cx - 18}" cy="${cy - 20}" rx="15" ry="9" fill="#eab36a" transform="rotate(-40 ${cx - 18} ${cy - 20})"/>`
  },

  // Lasagne in a terracotta dish, golden béchamel and parmesan on top, one portion served.
  'lasagnes': () => {
    // The top, inset by i from the dish walls but not from the two cut edges.
    const top = i => `M 48 ${44 + i} H 152 Q ${168 - i} ${44 + i} ${168 - i} 60 V 104 H 114 V ${156 - i} H 48 Q ${32 + i} ${156 - i} ${32 + i} 140 V 60 Q ${32 + i} ${44 + i} 48 ${44 + i} Z`
    let o = 0
    const cut = [['#e2b866', 2.4], ['#f2d98e', 2.6], ['#a8361f', 3.2], ['#f6ecd2', 2], ['#f2d98e', 2.6], ['#a8361f', 3.2]].map(([c, w]) => { const s = `<rect x="${f(114 + o)}" y="104" width="${w + .3}" height="52" fill="${c}"/>`; o += w; return s }).join('')
    const away = ([x, y]) => x < 98 || y < 88
    const edge = [[46, 48], [78, 47], [112, 48], [146, 47], [36, 76], [37, 118], [64, 152], [98, 153], [164, 80]]
    return gratinDish('#b5582f') + `<rect x="30" y="42" width="140" height="116" rx="18" fill="#c9774a"/>` +
      blobs([[142, 132, .5], [130, 146, .2], [156, 120, .8]], 900, '#a8361f', 4, 8, .6) + `<path d="${top(0)}" fill="#b8412a"/><path d="${top(3.5)}" fill="#efd49a"/>` +
      blobs(edge.map(([x, y], i) => [x, y, (i * .37) % 1]), 920, '#b8412a', 3, 6) +
      blobs([...spots(110, 12, 74, 100, 36, 40), ...spots(113, 6, 140, 72, 20, 20)].filter(away), 950, '#d39a48', 6, 13, .7) +
      blobs([...spots(111, 14, 76, 100, 38, 42), ...spots(114, 6, 140, 72, 22, 22)].filter(away), 980, '#b06b2a', 2, 5, .55) +
      dots(spots(112, 36, 96, 100, 58, 50).filter(([x, y]) => x < 112 || y < 102), '#fbf3dc', .6, 1.2) + cut +
      `<path d="M 114 104 H 168" stroke="#c99a52" stroke-width="1.5"/>` +
      shine('M 24 72 V 56 Q 24 36 44 36 H 80')
  },
}
