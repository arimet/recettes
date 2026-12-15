import { f, rng, ring, scatter, PAL, shadow, plate, board, glass } from './base.js'

const poly = pts => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f(x)},${f(y)}`).join('') + 'Z'

// An irregular round outline (dough, patties): the radius wavers by a few percent, seeded.
function blob(cx, cy, r, wobble, seed, ry = r) {
  const k = rng(seed), waves = [2, 3, 5].map(n => [n, k() * 6.283, wobble * (.4 + k() * .6)])
  return poly(Array.from({ length: 72 }, (_, i) => {
    const t = i / 72 * 6.283, d = 1 + waves.reduce((s, [n, p, a]) => s + a * Math.cos(n * t + p), 0)
    return [cx + r * d * Math.cos(t), cy + ry * d * Math.sin(t)]
  }))
}

// Seeded dots in a disc: flour, crumbs, spices.
const dots = (seed, n, rad, cx, cy, fill, r0 = .8, dr = 1.4) =>
  scatter(seed, n, rad, cx, cy).map(([x, y, s]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r0 + s * dr)}" fill="${fill}"/>`).join('')

// Short strokes in a disc: grated potato, onion strands.
const shreds = (seed, n, rad, cx, cy, colors, len = 6, w = 1.8) => {
  const k = rng(seed + 1)
  return scatter(seed, n, rad, cx, cy).map(([x, y, s], i) => {
    const a = k() * 6.283, l = len * (.6 + s * .6)
    return `<path d="M${f(x)},${f(y)} l${f(l * Math.cos(a))},${f(l * Math.sin(a))}" stroke="${colors[i % colors.length]}" stroke-width="${w}" stroke-linecap="round"/>`
  }).join('')
}

const at = (x, y, a, body) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})">${body}</g>`

export default {
  'pate-brisee': () => board() +
    `<path d="${blob(94, 94, 60, .015, 21, 56)}" fill="#e2c387"/><path d="${blob(93, 93, 57, .015, 21, 53)}" fill="#f4e0b5"/>` +
    `<path d="M 52 74 A 50 50 0 0 1 92 46" stroke="#fdf3dc" stroke-width="5" fill="none" stroke-linecap="round"/>` +
    dots(22, 30, 50, 93, 93, PAL.flour, .7, 1.3) +
    at(112, 142, -16, `<rect x="-54" y="-6" width="108" height="20" rx="8" fill="#2b1508" opacity=".14"/>` +
      `<rect x="-74" y="-4.5" width="24" height="9" rx="4.5" fill="#b9814a"/><rect x="50" y="-4.5" width="24" height="9" rx="4.5" fill="#b9814a"/>` +
      `<rect x="-55" y="-10" width="110" height="20" rx="7" fill="#d6a668"/><rect x="-55" y="-10" width="110" height="11" rx="6" fill="#e8c088"/>` +
      `<path d="M -48 -5.5 H 48" stroke="#f6dfb6" stroke-width="2.5" stroke-linecap="round"/>`),

  'pate-feuilletee': () => {
    const layers = [6, 5, 4, 3, 2, 1].map(i => `<rect x="${f(52 + i * 1.7)}" y="${f(56 + i * 1.7)}" width="92" height="90" rx="5" fill="${i % 2 ? '#f5d86e' : '#e3c286'}"/>`).join('')
    const crease = y => `<path d="M 55 ${y} H 141" stroke="#d8b77c" stroke-width="2"/><path d="M 55 ${y + 2.2} H 141" stroke="#fdf2d8" stroke-width="1.4"/>`
    return board() + `<g transform="rotate(-9 98 101)">` + layers +
      `<rect x="52" y="56" width="92" height="90" rx="5" fill="#f2deb1"/>` + crease(117) +
      `<rect x="53.5" y="56" width="91" height="32" rx="4" fill="#f7e7c3" stroke="#d6b479" stroke-width="1.6"/>` +
      `<path d="M 58 62 H 110" stroke="#fffaea" stroke-width="3" stroke-linecap="round"/>` +
      dots(23, 16, 40, 98, 104, PAL.flour, .7, 1.2) + '</g>' +
      `<rect x="150" y="42" width="25" height="25" rx="3" fill="#dcb43c"/><rect x="150" y="42" width="22" height="22" rx="3" fill="#f6dc6e"/><path d="M 154 47 H 166" stroke="#fdf0b0" stroke-width="2.4" stroke-linecap="round"/>`
  },

  'pate-a-pain': () => {
    const check = [-34, -22, -10, 2, 14, 26].map(x => `<rect x="${x}" y="-17" width="6" height="34" fill="${PAL.red}" opacity=".45"/>`).join('') +
      [-13, 1].map(y => `<rect x="-40" y="${y}" width="80" height="6" fill="${PAL.red}" opacity=".45"/>`).join('')
    return shadow(100, 100, 90) + `<circle cx="100" cy="100" r="90" fill="#bd6739"/><circle cx="100" cy="100" r="86" fill="none" stroke="#d17f4f" stroke-width="3"/><circle cx="100" cy="100" r="78" fill="#d9c09a"/>` +
      `<path d="M 34 112 A 66 66 0 0 1 112 34" stroke="#c7aa80" stroke-width="7" fill="none" stroke-linecap="round"/>` +
      `<circle cx="106" cy="108" r="58" fill="#b8956a" opacity=".5"/><path d="${blob(100, 100, 56, .03, 31)}" fill="#dfc192"/><path d="${blob(97, 97, 52, .03, 31)}" fill="#f5e7c9"/>` +
      `<path d="M 62 80 A 38 38 0 0 1 82 60" stroke="#fffaf0" stroke-width="7" fill="none" stroke-linecap="round"/>` +
      `<path d="M 78 76 L 118 116 M 118 76 L 78 116" stroke="#d2ad78" stroke-width="9" stroke-linecap="round"/>` +
      `<path d="M 80 78 L 116 114 M 116 78 L 80 114" stroke="#f9eed6" stroke-width="3" stroke-linecap="round"/>` +
      dots(32, 22, 46, 97, 97, '#fffdf7', .6, 1.2) +
      at(147, 153, -40, `<rect x="-40" y="-17" width="80" height="34" rx="3" fill="#f8f4ec"/>` + check + `<path d="M -38 -17 H 38" stroke="#e3dccd" stroke-width="2"/>`)
  },

  'creme-pour-paris-brest': () => {
    const k = rng(33)
    const swirl = Array.from({ length: 9 }, (_, i) => {
      const r = 10 + i * 6, a = k() * 6.283, b = a + 1.4 + k() * 1.6
      return `<path d="M${f(100 + r * Math.cos(a))},${f(100 + r * Math.sin(a))} A${r} ${r} 0 0 1 ${f(100 + r * Math.cos(b))},${f(100 + r * Math.sin(b))}" stroke="${i % 2 ? '#c4935e' : '#ecd0a6'}" stroke-width="${i % 2 ? 2 : 4}" fill="none" stroke-linecap="round"/>`
    }).join('')
    const wire = ry => `<path d="M 26 0 C 8 ${-ry}, -40 ${-ry * 1.4}, -40 0 C -40 ${ry * 1.4}, 8 ${ry}, 26 0" stroke="#7f888f" stroke-width="2.2" fill="none"/>`
    return shadow(100, 100, 90) + `<circle cx="100" cy="100" r="90" fill="#cdd4d9"/><circle cx="100" cy="100" r="86" fill="none" stroke="#f1f4f6" stroke-width="3"/><circle cx="100" cy="100" r="80" fill="#aeb7be"/>` +
      `<path d="M 160 136 A 70 70 0 0 1 136 160" stroke="#e2e7ea" stroke-width="8" fill="none" stroke-linecap="round"/>` +
      `<path d="${blob(100, 100, 66, .03, 34)}" fill="#d6ad7e"/>` + swirl + dots(35, 40, 58, 100, 100, '#8a5428', .6, 1.3) +
      at(112, 108, 40, wire(3) + wire(10) + wire(17) + `<rect x="24" y="-5" width="9" height="10" rx="2" fill="#6f777e"/><rect x="32" y="-6" width="62" height="12" rx="6" fill="#98a1a8"/><path d="M 36 -2.5 H 88" stroke="#d6dce0" stroke-width="2.2" stroke-linecap="round"/>`)
  },

  'roux-de-curry-japonais-maison': () => {
    const block = (x, y, a = 0) => at(x, y, a, `<rect x="-15" y="-15" width="30" height="30" rx="3" fill="#5a3010"/><rect x="-13.5" y="-13.5" width="26" height="26" rx="3" fill="#8a5222"/>` +
      `<path d="M -11 9 V -9 Q -11 -11 -9 -11 H 9" stroke="#b47c40" stroke-width="2.6" fill="none" stroke-linecap="round"/>`)
    const bar = [0, 1, 2].flatMap(j => [0, 1, 2].map(i => i + j < 4 ? block(62 + i * 31, 62 + j * 31) : '')).join('')
    const paper = [[24, 30], [176, 24], [182, 172], [20, 178]]
    return `<path d="${poly(paper.map(([x, y]) => [x + 5, y + 7]))}" fill="#2b1508" opacity=".12"/><path d="${poly(paper)}" fill="#f4ecd8"/><path d="M 30 36 L 170 31" stroke="#fffaf0" stroke-width="3" stroke-linecap="round"/>` +
      `<g transform="rotate(-8 93 93)">${bar}</g>` + block(150, 150, 22) +
      [[156, 54, '#e3a51f', '#f2c94c'], [46, 158, '#c8452a', '#e06a45'], [154, 104, '#9c6b3a', '#b98a55']].map(([x, y, c, l], i) =>
        `<path d="${blob(x, y, 13, .08, 36 + i, 11)}" fill="${c}"/><circle cx="${x - 3}" cy="${y - 3}" r="5" fill="${l}"/>` + dots(37 + i, 12, 20, x + 2, y + 2, c, .5, 1)).join('')
  },

  'riz-a-sushi': () => {
    const k = rng(41)
    const grains = scatter(42, 240, 66).map(([x, y]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="2.8" ry="1.4" transform="rotate(${f(k() * 180)} ${f(x)} ${f(y)})" fill="#fffdf8" stroke="#ddd6c6" stroke-width=".6"/>`).join('')
    const staves = ring(28, 0, (i, a) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return `<path d="M${f(100 + 79 * c)},${f(100 + 79 * s)} L${f(100 + 88 * c)},${f(100 + 88 * s)}" stroke="#bd8a50" stroke-width="1.2"/>` })
    return shadow(100, 100, 92) + `<circle cx="100" cy="100" r="92" fill="#ad5f2a"/><circle cx="100" cy="100" r="88" fill="#dcab6e"/>` + staves +
      `<circle cx="100" cy="100" r="79" fill="#ebc791"/><circle cx="100" cy="100" r="73" fill="#f3efe4"/>` + grains +
      `<path d="M 26 92 A 75 75 0 0 1 72 30" stroke="#f3c48a" stroke-width="3" fill="none" stroke-linecap="round"/>` +
      at(118, 118, 40, `<ellipse cx="-12" cy="2" rx="24" ry="19" fill="#2b1508" opacity=".1"/><rect x="6" y="-6" width="66" height="12" rx="6" fill="#e9cc98"/>` +
        `<ellipse cx="-14" cy="0" rx="24" ry="19" fill="#f0d9ad" stroke="#d2ae76" stroke-width="1.5"/><path d="M -30 -8 A 18 14 0 0 1 -12 -15" stroke="#fbeed2" stroke-width="3" fill="none" stroke-linecap="round"/>` +
        `<ellipse cx="-20" cy="4" rx="2.8" ry="1.4" fill="#fffdf8"/><ellipse cx="-8" cy="-3" rx="2.8" ry="1.4" transform="rotate(50 -8 -3)" fill="#fffdf8"/><ellipse cx="-14" cy="9" rx="2.8" ry="1.4" transform="rotate(-30 -14 9)" fill="#fffdf8"/>`)
  },

  'confit-d-oignons': () => {
    const k = rng(51), colors = ['#7e3330', '#a24c39', '#c0703f', '#5f2427']
    const strands = scatter(52, 60, 40).map(([x, y, s], i) => {
      const a = k() * 6.283, r = 6 + s * 8, b = a + 1.2 + k() * 1.2
      return `<path d="M${f(x + r * Math.cos(a))},${f(y + r * Math.sin(a))} A${f(r)} ${f(r)} 0 0 1 ${f(x + r * Math.cos(b))},${f(y + r * Math.sin(b))}" stroke="${colors[i % 4]}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`
    }).join('')
    return shadow(100, 100, 76) + `<circle cx="100" cy="100" r="76" fill="#dde8ea"/><circle cx="100" cy="100" r="76" fill="none" stroke="#bfd2d5" stroke-width="2.5"/>` +
      `<path d="M 172 90 H 186 V 110 H 172" stroke="#9aa3a9" stroke-width="3" fill="none" stroke-linejoin="round"/>` +
      `<circle cx="100" cy="100" r="67" fill="none" stroke="#e8782a" stroke-width="6"/><circle cx="100" cy="100" r="62" fill="#eef4f5"/><circle cx="100" cy="100" r="56" fill="#4f1b1e"/>` +
      strands + shreds(53, 14, 40, 100, 100, ['#e2a07a'], 4, 1.6) +
      `<path d="M 40 70 A 66 66 0 0 1 70 38" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9"/>`
  },

  'hash-browns-rostis-a-l-americaine': () => {
    const patty = (x, y, seed) => `<path d="${blob(x, y, 25, .07, seed)}" fill="#9c5a1c"/><path d="${blob(x - 1, y - 1, 22.5, .07, seed)}" fill="#d9993f"/>` +
      shreds(seed, 36, 19, x - 1, y - 1, ['#f3cb78', '#a8611d', '#e8b25a']) + dots(seed + 5, 5, 16, x, y, '#c4452a', .6, .8)
    return shadow(94, 94, 76) + at(94, 94, 45, `<rect x="60" y="-8" width="68" height="16" rx="8" fill="#26272b"/><path d="M 72 -3 H 120" stroke="#4b4d53" stroke-width="2" stroke-linecap="round"/>`) +
      `<circle cx="94" cy="94" r="76" fill="#2a2b30"/><path d="M 30 66 A 70 70 0 0 1 66 30" stroke="#595b62" stroke-width="4" fill="none" stroke-linecap="round"/><circle cx="94" cy="94" r="66" fill="#3a3b41"/>` +
      patty(70, 70, 61) + patty(118, 72, 62) + patty(68, 118, 63) + patty(117, 118, 64)
  },

  'carottes-fanes-glacees-au-miel': () => {
    const carrot = (x, y, len, a) => { const h = len / 2
      return at(x, y, a, `<path d="M ${-h - 15} -6 L ${-h} -2 M ${-h - 17} 1 L ${-h} 0 M ${-h - 14} 8 L ${-h} 2" stroke="#4f9a34" stroke-width="3" stroke-linecap="round"/>` +
        `<path d="M ${-h} -8 C ${-h + 22} -9, ${h - 24} -5, ${h} 0 C ${h - 24} 5, ${-h + 22} 9, ${-h} 8 Q ${-h - 3} 0 ${-h} -8 Z" fill="#ee7a22" stroke="#c95a13" stroke-width="1.2"/>` +
        [.15, .4, .62].map(t => `<path d="M ${f(-h + len * t)} ${f(-7 * (1 - t * .8))} q 2 ${f(4 * (1 - t * .8))} 0 ${f(7 * (1 - t * .8))}" stroke="#d2661a" stroke-width="1.2" fill="none"/>`).join('') +
        `<path d="M ${-h + 4} -4.5 C ${-h + 24} -5.5, ${h - 30} -3, ${h - 12} -1" stroke="#fbb767" stroke-width="2.2" fill="none" stroke-linecap="round"/>`)
    }
    return shadow(100, 100, 90, 62) + `<ellipse cx="100" cy="100" rx="90" ry="62" fill="${PAL.plate}"/><ellipse cx="100" cy="100" rx="77" ry="50" fill="none" stroke="${PAL.plateRim}" stroke-width="2"/>` +
      `<path d="M 24 84 A 90 62 0 0 1 84 39" stroke="${PAL.shine}" stroke-width="5" fill="none" stroke-linecap="round"/>` +
      `<path d="${blob(98, 100, 60, .05, 71, 36)}" fill="#efaa36" opacity=".5"/>` +
      [[100, 68, 96], [104, 80, 104], [98, 92, 100], [104, 104, 108], [100, 116, 98], [104, 128, 92]].map(([x, y, l]) => carrot(x, y, l, -10)).join('') +
      dots(72, 14, 50, 104, 100, '#3a2a20', .5, .6) + dots(73, 10, 48, 104, 98, '#fff3d6', .6, .9)
  },

  'cuilleres-de-saint-jacques-a-la-mangue': () => {
    const spoon = (x, y, seed) => { const k = rng(seed)
      const dice = Array.from({ length: 5 }, () => { const dx = -7 + k() * 12, dy = -6 + k() * 10
        return `<g transform="translate(${f(dx)} ${f(dy)}) rotate(${f(k() * 90)})"><rect x="-2.6" y="-2.6" width="5.2" height="5.2" rx="1" fill="#f29c14"/><rect x="-2.6" y="-2.6" width="4" height="4" rx="1" fill="#fcc248"/></g>` }).join('')
      return at(x, y, -8, `<ellipse cx="3" cy="4" rx="21" ry="15" fill="#000" opacity=".25"/><path d="M 14 -6 C 30 -5, 46 -4, 56 -8 Q 63 -9, 62 -3 Q 60 2, 54 2 C 44 3, 30 5, 14 6 Z" fill="#ece7de"/>` +
        `<ellipse rx="21" ry="15" fill="#fbfaf7"/><ellipse cx="1.5" cy="1" rx="17" ry="11.5" fill="#ebe5da"/>` +
        `<circle r="10.5" fill="#f3e4c8"/><circle cx="-.5" cy="-.5" r="8.5" fill="#d79a4f"/><circle cx="-2" cy="-2" r="4" fill="#e9b773"/>` + dice +
        `<path d="M 4 -7 q 3 1 4 4 M -8 4 q 2 2 5 2" stroke="#8c3a6b" stroke-width="1.3" fill="none" stroke-linecap="round"/>` +
        `<circle cx="-6" cy="-5" r="1.8" fill="#3f8f2e"/><circle cx="7" cy="5" r="1.8" fill="#3f8f2e"/><circle cx="1" cy="8" r="1.3" fill="${PAL.red}"/>` +
        `<path d="M -17 -6 A 20 14 0 0 1 -4 -14" stroke="#ffffff" stroke-width="2.2" fill="none" stroke-linecap="round"/>`)
    }
    return shadow(100, 100, 84, 70) + `<rect x="16" y="30" width="168" height="140" rx="8" fill="#363a40"/><path d="M 24 36 H 120" stroke="#4f545c" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M 30 70 L 170 64 M 30 120 L 170 128" stroke="#3f444b" stroke-width="1.5"/>` +
      spoon(72, 54, 81) + spoon(86, 86, 82) + spoon(72, 118, 83) + spoon(86, 150, 84)
  },

  'beignets-de-mozzarella': () => {
    const crumbs = (len, seed) => { const k = rng(seed)
      return Array.from({ length: Math.round(len / 2.5) }, (_, i) => `<circle cx="${f(-len / 2 + 4 + k() * (len - 8))}" cy="${f(-6 + k() * 12)}" r="${f(.7 + k())}" fill="${i % 2 ? '#a5632a' : '#f3c87a'}"/>`).join('') }
    const stick = (x, y, a, seed, len = 66) => at(x, y, a, `<rect x="${-len / 2 + 3}" y="-7" width="${len}" height="20" rx="9" fill="#2b1508" opacity=".16"/>` +
      `<rect x="${-len / 2}" y="-10" width="${len}" height="20" rx="9" fill="#b6732d"/><rect x="${-len / 2 + 1}" y="-10" width="${len - 3}" height="17" rx="8" fill="#dc9d4a"/>` +
      crumbs(len, seed) + `<path d="M ${-len / 2 + 7} -5.5 H ${len / 2 - 12}" stroke="#f5d08a" stroke-width="2" stroke-linecap="round"/>`)
    const half = (x, y, a, seed, flip) => at(x, y, a, (flip ? '<g transform="scale(-1 1)">' : '<g>') + `<rect x="-14" y="-7" width="34" height="20" rx="9" fill="#2b1508" opacity=".16"/><rect x="-17" y="-10" width="34" height="20" rx="9" fill="#b6732d"/><rect x="-16" y="-10" width="31" height="17" rx="8" fill="#dc9d4a"/>` +
      crumbs(30, seed) + `<ellipse cx="15" cy="0" rx="5" ry="9" fill="#c98a3e"/><ellipse cx="15.5" cy="0" rx="3.6" ry="7.5" fill="#f7ecc9"/></g>`)
    return plate() + stick(78, 74, 28, 91) + stick(97, 96, 28, 92) + stick(70, 112, 28, 93) + stick(90, 82, -42, 94) + stick(106, 112, -42, 95) +
      at(136, 142, -14, `<path d="M -12 -7 Q 0 -1 12 -7 L 12 7 Q 0 1 -12 7 Z" fill="#f7ecc9" stroke="#e2cf9c" stroke-width="1.2"/>`) + half(114, 147.5, -14, 96, false) + half(158, 136.5, -14, 97, true)
  },

  'cocktail-sans-alcool': () => {
    const ice = (x, y, a) => at(x, y, a, `<rect x="-14" y="-14" width="28" height="28" rx="6" fill="#ffffff" opacity=".35"/><rect x="-14" y="-14" width="28" height="28" rx="6" fill="none" stroke="#ffffff" stroke-width="1.8" opacity=".85"/><path d="M -8 -8 H 4" stroke="#ffffff" stroke-width="2.6" stroke-linecap="round"/>`)
    const leaf = (x, y, a) => at(x, y, a, `<path d="M 0 0 Q 9 -8 20 0 Q 9 8 0 0 Z" fill="#3f9a3a"/><path d="M 2 0 H 16" stroke="#86c864" stroke-width="1.2"/>`)
    return glass(78) + `<circle cx="100" cy="100" r="70" fill="#d93a55"/><circle cx="100" cy="100" r="66" fill="#e5546a"/>` +
      dots(101, 18, 60, 100, 100, '#f7a3b0', .8, 1.2) +
      ice(80, 88, -14) + ice(110, 118, 20) + ice(72, 124, 38) +
      leaf(108, 70, -30) + leaf(110, 70, 200) +
      at(140, 72, 0, `<circle r="23" fill="#e2b82c"/><circle r="20.5" fill="#fbf3cf"/><circle r="18" fill="#f6da55"/>` + ring(8, 18, (i, a) => `<path d="M 0 0 L ${f(17 * Math.cos(a * Math.PI / 180))} ${f(17 * Math.sin(a * Math.PI / 180))}" stroke="#fbf3cf" stroke-width="1.6"/>`) + `<circle r="2.5" fill="#fbf3cf"/>`) +
      `<path d="M 104 108 L 172 38" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/><path d="M 104 108 L 172 38" stroke="${PAL.raspberry}" stroke-width="8" stroke-dasharray="6 6"/><circle cx="172" cy="38" r="3" fill="#a8243a"/>` +
      `<path d="M 40 74 A 64 64 0 0 1 74 40" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`
  },
}
