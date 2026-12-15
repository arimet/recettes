import { f, rng, ring, scatter, PAL, shadow, plate, fluted, crust, ramekin, bowl, gratinDish, board, glass } from './base.js'

// Small dots (sugar, cinnamon, specks) scattered in a disc.
const dots = (seed, n, r, fill, cx = 100, cy = 100, size = 1.2, keep = () => true) =>
  scatter(seed, n, r, cx, cy).filter(([x, y]) => keep(x, y)).map(([x, y, s]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(.6 + s * size)}" fill="${fill}"/>`).join('')

// A plate in a colour other than white.
const tinted = (fill, rim, r = 92) => shadow(100, 100, r) +
  `<circle cx="100" cy="100" r="${r}" fill="${fill}"/><circle cx="100" cy="100" r="${r - 13}" fill="none" stroke="${rim}" stroke-width="2"/>` +
  `<path d="M ${f(100 - r * .7)} ${f(100 - r * .7)} A ${r} ${r} 0 0 1 ${f(100 + r * .2)} ${f(100 - r * .98)}" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".35"/>`

// A choux puff seen from above, with a cracked, lumpy top. c = [edge, body, lumps, highlight].
const puff = (x, y, r, c, seed) => {
  const k = rng(seed)
  const lumps = Array.from({ length: 7 }, () => { const a = k() * 6.283, s = Math.sqrt(k()) * r * .5; return `<circle cx="${f(x - r * .1 + s * Math.cos(a))}" cy="${f(y - r * .1 + s * Math.sin(a))}" r="${f(r * (.16 + k() * .12))}" fill="${c[2]}"/>` }).join('')
  const cracks = Array.from({ length: 3 }, () => { const a = k() * 6.283, s = r * (.2 + k() * .35), b = a + 1.2 + k(); return `M${f(x + s * Math.cos(a))},${f(y + s * Math.sin(a))} l${f(r * .3 * Math.cos(b))},${f(r * .3 * Math.sin(b))} l${f(r * .25 * Math.cos(b + 1))},${f(r * .25 * Math.sin(b + 1))}` }).join('')
  return `<circle cx="${f(x + 3)}" cy="${f(y + 4)}" r="${f(r)}" fill="#2b1508" opacity=".14"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c[0]}"/><circle cx="${f(x - r * .1)}" cy="${f(y - r * .12)}" r="${f(r * .84)}" fill="${c[1]}"/>` + lumps +
    `<path d="${cracks}" stroke="${c[0]}" stroke-width="1.6" fill="none" stroke-linecap="round"/><ellipse cx="${f(x - r * .38)}" cy="${f(y - r * .4)}" rx="${f(r * .26)}" ry="${f(r * .14)}" fill="${c[3]}" transform="rotate(-40 ${f(x - r * .38)} ${f(y - r * .4)})"/>`
}

// A sponge finger lying flat, its left end dipped in chocolate if tip.
const finger = (x, y, a, tip) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><rect x="-16" y="-5" width="34" height="11" rx="5.5" fill="#2b1508" opacity=".15"/><rect x="-17" y="-6" width="34" height="11" rx="5.5" fill="#d4a058"/><rect x="-16" y="-5.5" width="32" height="8" rx="4" fill="#eecb8c"/>` +
  `<circle cx="-2" cy="-2" r="1" fill="#fffaf0"/><circle cx="6" cy="-1" r="1" fill="#fffaf0"/><circle cx="12" cy="-3" r="1" fill="#fffaf0"/>` +
  (tip ? `<rect x="-17.5" y="-6.5" width="14" height="12" rx="6" fill="${PAL.chocolate}"/><path d="M -14 -3 h 6" stroke="${PAL.chocolateLight}" stroke-width="1.6" stroke-linecap="round"/>` : '') + '</g>'

// A cut slice of loaf cake lying flat: crust border, crumb, then whatever is inside.
const loafSlice = (x, y, a, w, h, crustC, crumb, inside) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><rect x="${f(-w / 2 + 2)}" y="${f(-h / 2 + 3)}" width="${w}" height="${h}" rx="4" fill="#2b1508" opacity=".15"/>` +
  `<rect x="${f(-w / 2)}" y="${f(-h / 2)}" width="${w}" height="${h}" rx="4" fill="${crustC}"/><rect x="${f(-w / 2 + 3)}" y="${f(-h / 2 + 3)}" width="${w - 6}" height="${h - 5}" rx="2.5" fill="${crumb}"/>${inside}</g>`

export default {
  'tarte-aux-pommes-flambee': () => {
    const eighth = (r, a, s) => `<g transform="rotate(${f(a)} 100 100) translate(${f(100 + r)} 100) scale(${s})"><path d="M -17 5 Q -17 -10 0 -10 Q 17 -10 17 5 Z" fill="#e9ad52"/>` +
      `<path d="M -16 3 Q -16 -8 0 -8 Q 16 -8 16 3" fill="none" stroke="#a9561f" stroke-width="2.4"/><path d="M -9 -3 Q 0 -5 9 -3" stroke="#f9dc98" stroke-width="2" fill="none" stroke-linecap="round"/></g>`
    const flame = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cy="2" rx="17" ry="6" fill="#4f8fe0" opacity=".4"/>` +
      `<path d="M -14 2 C -20 -12 -6 -18 -10 -34 C -2 -26 2 -30 0 -46 C 10 -32 18 -22 12 -10 C 16 -6 14 0 10 2 Q -2 8 -14 2 Z" fill="#f2862a" opacity=".65"/>` +
      `<path d="M -8 2 C -11 -8 -2 -12 -4 -24 C 4 -16 10 -10 7 2 Q 0 5 -8 2 Z" fill="#ffd54a" opacity=".85"/></g>`
    return plate() + crust() + `<circle cx="100" cy="100" r="73" fill="#c27632"/>` +
      ring(11, 50, (i, a, r) => eighth(r, a + (i % 2 ? 5 : -5), 1)) + ring(6, 22, (i, a, r) => eighth(r, a + 30, .8)) +
      dots(31, 46, 66, '#6e3518', 100, 100, .9) + dots(32, 30, 66, '#fff1cf', 100, 100, .8) +
      flame(80, 118, 1) + flame(122, 104, .85) + flame(106, 144, .6)
  },

  'gateau-au-citron': () => {
    const slits = [-36, -12, 12, 36].flatMap(x => [-36, -12, 12, 36].map(y => [100 + x, 100 + y])).filter(([x, y]) => Math.hypot(x - 100, y - 100) < 50)
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#d3953f" opacity=".6"/><path d="M ${x - 5} ${y - 5} l 10 10" stroke="#a96f28" stroke-width="2.4" stroke-linecap="round"/>`).join('')
    const k = rng(22)
    const zest = scatter(23, 22, 52).map(([x, y]) => `<path d="M ${f(x)} ${f(y)} q 3 -3 7 0" stroke="#f9e04a" stroke-width="1.8" fill="none" stroke-linecap="round" transform="rotate(${f(k() * 360)} ${f(x)} ${f(y)})"/>`).join('')
    const lemon = `<g transform="translate(152 158) rotate(20)"><circle cx="2" cy="3" r="13" fill="#2b1508" opacity=".12"/><circle r="13" fill="#eec23a"/><circle r="11" fill="#fbf0bf"/>` +
      Array.from({ length: 8 }, (_, i) => { const s = (i * 45 + 5) * Math.PI / 180, e = (i * 45 + 40) * Math.PI / 180; return `<path d="M0,0 L${f(9.5 * Math.cos(s))},${f(9.5 * Math.sin(s))} A9.5 9.5 0 0 1 ${f(9.5 * Math.cos(e))},${f(9.5 * Math.sin(e))} Z" fill="#f5d84f"/>` }).join('') + '</g>'
    return `<g transform="rotate(10 100 100)"><path d="M 36 33 L 166 37 L 163 168 L 34 164 Z" fill="#f2e9d5" stroke="#ddd0b2" stroke-width="1.5"/><path d="M 38 101 L 162 97 M 101 36 L 98 165" stroke="#e5d9bf" stroke-width="1.2"/></g>` +
      shadow(100, 100, 64) + `<circle cx="100" cy="100" r="64" fill="#cf9440"/><circle cx="98.5" cy="98.5" r="59" fill="#e5ad58"/>` + slits +
      `<ellipse cx="78" cy="74" rx="24" ry="10" fill="#f3cf82" opacity=".6" transform="rotate(-35 78 74)"/>` + dots(24, 50, 56, '#fff7e2', 98, 98, .9) + zest + lemon
  },

  'charlotte-au-chocolat': () => {
    const k = rng(41)
    const curls = scatter(42, 26, 44, 98, 98).map(([x, y, s]) => `<path d="M ${f(x - 5)} ${f(y)} q 3 -4 7 0" stroke="${s > .5 ? '#2f160c' : '#8a5333'}" stroke-width="2.6" fill="none" stroke-linecap="round" transform="rotate(${f(k() * 360)} ${f(x)} ${f(y)})"/>`).join('')
    return plate() + `<circle cx="100" cy="100" r="76" fill="none" stroke="#b8323f" stroke-width="3.5"/>` +
      ring(24, 68, (i, a) => `<g transform="rotate(${f(a)} 100 100) translate(168 100) rotate(90)"><rect x="-9.5" y="-5" width="19" height="10" rx="5" fill="#d4a058"/><rect x="-8" y="-4.5" width="15" height="7" rx="3.5" fill="#efcf92"/><circle cx="-3" cy="-1.5" r=".9" fill="#fffaf0"/><circle cx="3" cy="-.5" r=".9" fill="#fffaf0"/></g>`) +
      `<circle cx="100" cy="100" r="59" fill="#41210f"/><circle cx="98" cy="98" r="55" fill="#5e3220"/>` + curls +
      `<path d="M 60 76 A 46 46 0 0 1 84 56" stroke="#7b4630" stroke-width="4" fill="none" stroke-linecap="round"/>` +
      `<g transform="translate(154 154) rotate(-45)"><path d="M 0 0 l -6 16 M 0 0 l 6 16" stroke="#9e2734" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="-8" rx="8.5" ry="4.5" fill="#c43c4b"/><ellipse cx="8" rx="8.5" ry="4.5" fill="#c43c4b"/><circle r="3.5" fill="#9e2734"/></g>`
  },

  gaufres: () => {
    const waffle = (x, y, a) => {
      let cells = ''
      for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) {
        const cx = -35 + i * 15, cy = -26 + j * 14.25
        cells += `<rect x="${cx}" y="${f(cy)}" width="10" height="9.25" rx="1.5" fill="#b8732f"/><rect x="${cx + 2}" y="${f(cy + 2)}" width="8" height="7.25" rx="1" fill="#d08e43"/>`
      }
      return `<g transform="translate(${x} ${y}) rotate(${a})"><rect x="-38" y="-28" width="80" height="62" rx="7" fill="#2b1508" opacity=".15"/><rect x="-40" y="-31" width="80" height="62" rx="7" fill="#c98a3e"/>` +
        `<rect x="-38" y="-29" width="76" height="58" rx="5" fill="#e6b062"/>${cells}</g>`
    }
    return plate() + waffle(80, 84, -16) + waffle(118, 118, 10) + dots(51, 80, 66, '#fffdf6', 100, 100, 1.1)
  },

  'allumettes-au-chocolat': () => {
    const k = rng(61)
    const stick = (x, y, a, broken) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><rect x="-2.5" y="-24" width="9" height="52" rx="4.5" fill="#2b1508" opacity=".2"/>` +
      (broken ? `<rect x="-4.5" y="-27" width="9" height="24" rx="4.5" fill="${PAL.chocolate}"/><rect x="-4.5" y="3" width="9" height="24" rx="4.5" fill="${PAL.chocolate}"/><rect x="-3" y="-6" width="6" height="3" fill="#ec8a2a"/><rect x="-3" y="3" width="6" height="3" fill="#ec8a2a"/>`
        : `<rect x="-4.5" y="-27" width="9" height="54" rx="4.5" fill="${PAL.chocolate}"/>`) +
      `<path d="M -2 -22 V ${broken ? -8 : 20}" stroke="#7a4a30" stroke-width="1.6" stroke-linecap="round"/></g>`
    const sticks = [-1, 1].flatMap(row => [-40, -24, -8, 8, 24, 40].map(x => [x + (row > 0 ? 4 : 0), row * 31]))
      .map(([x, y], i) => { const t = -28 * Math.PI / 180, j = (k() - .5) * 10; return stick(100 + x * Math.cos(t) - y * Math.sin(t), 100 + x * Math.sin(t) + y * Math.cos(t), -28 + j, i === 4 || i === 9) }).join('')
    const facets = scatter(62, 16, 64).map(([x, y, s]) => `<path d="M ${f(x)} ${f(y)} l ${f(10 + s * 14)} ${f(-6 + s * 10)} l ${f(-4 - s * 8)} ${f(12 + s * 6)} Z" fill="${s > .5 ? '#e9edf0' : '#c4cbd1'}"/>`).join('')
    return shadow(100, 100, 80) + `<path d="M 22 40 L 176 26 L 184 158 L 30 174 Z" fill="#d5dadf"/>` + facets +
      `<path d="M 30 70 L 90 64 L 120 90 M 60 150 L 110 120 L 170 128 M 140 40 L 150 80" stroke="#bfc6cc" stroke-width="1.2" fill="none"/>` + sticks
  },

  'biscuit-roule': () => {
    const slice = (x, y, a) => {
      let d = ''
      for (let t = 0; t < 6.283 * 2.6; t += .2) { const rr = 2 + 15 * t / (6.283 * 2.6); d += `${t ? 'L' : 'M'}${f(rr * 1.15 * Math.cos(t))},${f(rr * Math.sin(t))}` }
      return `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse cx="3" cy="4" rx="24" ry="20" fill="#2b1508" opacity=".15"/><ellipse rx="24" ry="20" fill="#d39550"/><ellipse rx="21.5" ry="17.5" fill="#f5dca6"/>` +
        `<path d="${d}" stroke="#b8263c" stroke-width="3.2" fill="none" stroke-linecap="round"/></g>`
    }
    return shadow(100, 100, 92, 72) + `<ellipse cx="100" cy="100" rx="92" ry="72" fill="${PAL.plate}"/><ellipse cx="100" cy="100" rx="80" ry="60" fill="none" stroke="${PAL.plateRim}" stroke-width="2"/>` +
      `<g transform="translate(80 80) rotate(-14)"><rect x="-52" y="-17" width="108" height="44" rx="18" fill="#2b1508" opacity=".15"/><rect x="-54" y="-21" width="108" height="42" rx="18" fill="#c98f4a"/>` +
      `<rect x="-52" y="-18" width="104" height="33" rx="15" fill="#e3b46c"/><rect x="-44" y="-13" width="88" height="6" rx="3" fill="#f0cb88"/>` +
      `<path d="M -50 9 Q 0 13 50 8" stroke="#c98f4a" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>` +
      dots(71, 40, 48, '#fffaf0', 80, 80, .8, (x, y) => Math.abs((y - 80) + (x - 80) * .25) < 15) + slice(148, 114, -20) + slice(108, 146, 12)
  },

  'oeufs-a-la-neige': () => {
    const island = (x, y, R) => {
      const parts = [[0, 0, .8], [-.5, -.2, .55], [.5, .1, .6], [.1, -.5, .5], [-.1, .5, .5]]
      const blob = (dx, dy, s, fill) => parts.map(([px, py, pr]) => `<circle cx="${f(x + dx + px * R)}" cy="${f(y + dy + py * R)}" r="${f(pr * R * s)}" fill="${fill}"/>`).join('')
      return blob(4, 5, 1, '#d9b04e') + blob(0, 0, 1, '#e8decb') + blob(-1.5, -2, .9, '#fffdf7')
    }
    return shadow() + `<circle cx="100" cy="100" r="92" fill="#f7f3ea"/><circle cx="100" cy="100" r="80" fill="#e8e0d0"/>` +
      `<path d="M 36 36 A 92 92 0 0 1 118 9.8" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>` +
      `<circle cx="100" cy="100" r="76" fill="#f3d36f"/><circle cx="100" cy="100" r="60" fill="none" stroke="#f8e29a" stroke-width="3" opacity=".7"/>` +
      dots(81, 40, 72, '#6a4a2a', 100, 100, .4) + island(74, 76, 22) + island(126, 70, 19) + island(132, 124, 21) + island(80, 130, 18)
  },

  'quatre-quarts-marbre': () => {
    const swirl = m => `<g transform="scale(${m} 1)"><path d="M -14 -7 C -6 -16 0 4 13 -6" stroke="#6b3a22" stroke-width="7" fill="none" stroke-linecap="round"/>` +
      `<path d="M -13 8 C -4 2 4 14 13 7" stroke="#8a5230" stroke-width="4" fill="none" stroke-linecap="round"/></g>`
    return board() + `<rect x="30" y="49" width="120" height="50" rx="9" fill="#2b1508" opacity=".15"/><rect x="26" y="44" width="120" height="50" rx="9" fill="#c4823a"/><rect x="29" y="47" width="114" height="44" rx="7" fill="#dba04e"/>` +
      `<path d="M 40 69 L 52 66 L 64 71 L 78 65 L 92 70 L 106 66 L 120 71 L 132 68 L 120 73 L 106 70 L 92 74 L 78 69 L 64 75 L 52 70 Z" fill="#f2c56d"/>` +
      `<path d="M 46 56 q 10 4 18 -2 M 100 82 q 12 -4 22 2" stroke="#a8692e" stroke-width="3" fill="none" stroke-linecap="round"/>` +
      `<path d="M 34 52 H 96" stroke="#ebbd6a" stroke-width="3" stroke-linecap="round"/>` +
      loafSlice(58, 132, -9, 42, 38, '#c4823a', '#f4d488', swirl(1)) + loafSlice(98, 136, 3, 42, 38, '#c4823a', '#f4d488', swirl(-1)) + loafSlice(140, 130, 13, 42, 38, '#c4823a', '#f4d488', swirl(1))
  },

  clafoutis: () => {
    const k = rng(101)
    const cherries = [42, 64, 86, 108, 130, 152].flatMap((x, i) => [60, 84, 108, 132].map(y => [x + (k() - .5) * 8, y + (i % 2) * 10 - 4 + (k() - .5) * 6]))
      .filter(([x, y]) => y < 146 && k() > .2)
      .map(([x, y]) => `<circle cx="${f(x)}" cy="${f(y)}" r="8.5" fill="#f2c779"/><circle cx="${f(x + 1)}" cy="${f(y + 1)}" r="6.5" fill="#7e1424"/><circle cx="${f(x - 1.8)}" cy="${f(y - 1.8)}" r="2.2" fill="#c0475a"/>`).join('')
    const browned = scatter(102, 18, 56, 100, 100).map(([x, y, s]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(6 + s * 10)}" ry="${f(4 + s * 6)}" fill="#cf8a36" opacity=".45"/>`).join('')
    return gratinDish() + `<rect x="33" y="45" width="134" height="110" rx="16" fill="#c9842f"/><rect x="36" y="48" width="128" height="104" rx="13" fill="#e8b25c"/>` +
      browned + cherries + dots(103, 60, 62, '#fffdf6', 100, 100, 1, (x, y) => y > 50 && y < 150)
  },

  'gateau-au-cafe': () => {
    let drizzle = ''
    for (let i = 0; i <= 10; i++) { const y = -54 + i * 10.8, x = Math.sqrt(58 * 58 - y * y) * (i % 2 ? 1 : -1); drizzle += `${i ? 'L' : 'M'}${f(x)},${f(y)}` }
    const k = rng(111)
    const almonds = scatter(112, 30, 58).filter(([x, y]) => Math.hypot(x - 100, y - 100) > 14).map(([x, y]) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="3.6" ry="2" fill="#f2e3c2" transform="rotate(${f(k() * 180)} ${f(x)} ${f(y)})"/>`).join('')
    return plate() + shadow(100, 100, 70) + `<circle cx="100" cy="100" r="70" fill="#7c4f2e"/><circle cx="99" cy="99" r="65" fill="#c69c6d"/>` +
      `<g transform="translate(100 100) rotate(25)"><path d="${drizzle}" stroke="${PAL.chocolate}" stroke-width="4" fill="none" stroke-linejoin="round"/></g>` + almonds +
      ring(8, 44, (i, a, r) => finger(100 + r * Math.cos(a * Math.PI / 180), 100 + r * Math.sin(a * Math.PI / 180), a + 180, true)) +
      `<path d="${fluted(10, 1.6, 8)}" fill="#dcb98e"/><circle cx="98" cy="98" r="4" fill="#ecd2ad"/>`
  },

  'cake-au-cafe': () => {
    const k = rng(121), bits = ['#c8283a', '#4f9a3a', '#e8a030', '#3d1f1a', '#3d1f1a']
    const fruit = () => Array.from({ length: 9 }, (_, i) => `<rect x="${f((k() - .5) * 22 - 2)}" y="${f((k() - .5) * 34 - 2)}" width="${f(3 + k() * 3)}" height="${f(3 + k() * 2)}" rx="1.2" fill="${bits[i % 5]}"/>`).join('')
    const sh = [9, 5, 1].map(g => `<rect x="${-80 - g}" y="${-36 - g}" width="${160 + 2 * g}" height="${72 + 2 * g}" rx="${12 + g}" fill="#2b1508" opacity=".07"/>`).join('')
    return `<g transform="translate(106 108) rotate(-32)">${sh}</g><g transform="translate(100 100) rotate(-32)">` +
      `<rect x="-80" y="-36" width="160" height="72" rx="12" fill="${PAL.plate}"/><rect x="-71" y="-27" width="142" height="54" rx="7" fill="none" stroke="${PAL.plateRim}" stroke-width="2"/>` +
      `<path d="M -72 -34 H 40" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` +
      `<rect x="-68" y="-20" width="86" height="48" rx="7" fill="#2b1508" opacity=".15"/><rect x="-72" y="-24" width="86" height="48" rx="7" fill="#7d4a28"/><rect x="-69" y="-21" width="80" height="42" rx="5" fill="#a86c3e"/><circle cx="-50" cy="-12" r="2.2" fill="#3d1f1a"/><circle cx="-22" cy="12" r="2.2" fill="#3d1f1a"/><circle cx="-4" cy="-13" r="2" fill="#c8283a"/>` +
      `<path d="M -62 0 L -52 -3 L -40 2 L -28 -3 L -16 2 L -4 -2 L 6 0 L -4 3 L -16 5 L -28 1 L -40 6 L -52 2 Z" fill="#d39a5e"/><path d="M -66 -16 H -10" stroke="#ad7445" stroke-width="3" stroke-linecap="round"/>` +
      loafSlice(32, 2, 5, 32, 46, '#6e3f22', '#b98556', fruit()) + loafSlice(56, -2, -6, 32, 46, '#6e3f22', '#b98556', fruit()) + '</g>'
  },

  'choux-au-cafe': () => {
    const c = ['#7e4826', '#9a5c33', '#b97a4a', '#d29a66']
    const beans = [[34, 128, 30], [150, 52, -40], [162, 138, 70]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse cx="1" cy="1.5" rx="6" ry="4.2" fill="#2b1508" opacity=".2"/><ellipse rx="6" ry="4.2" fill="#4a2a1a"/><path d="M -4.5 0 q 2.5 -1.5 4.5 0 t 4.5 0" stroke="#2a150c" stroke-width="1.2" fill="none"/></g>`).join('')
    return tinted('#b9c8b2', '#a5b69d') + beans + ring(6, 34, (i, a, r) => puff(100 + r * Math.cos(a * Math.PI / 180 - .5), 100 + r * Math.sin(a * Math.PI / 180 - .5), 20, c, 130 + i)) + puff(98, 98, 22, c, 140)
  },

  meringue: () => {
    const kiss = (x, y, r, a) => {
      let d = ''
      for (let t = 0; t < 6.283 * 2.2; t += .25) { const rr = r * .8 * (1 - t / (6.283 * 2.4)); d += `${t ? 'L' : 'M'}${f(rr * Math.cos(t))},${f(rr * Math.sin(t))}` }
      return `<g transform="translate(${x} ${y}) rotate(${a})"><path d="${fluted(r, r * .1, 9, 3, 4)}" fill="#1f3c5c" opacity=".3"/><path d="${fluted(r, r * .1, 9, 0, 0)}" fill="#e6dac3"/>` +
        `<path d="${fluted(r * .9, r * .09, 9, -1.2, -1.6)}" fill="#fdfaf3"/><path d="${d}" stroke="#e3d8c4" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="-1" cy="-1" r="2.2" fill="#fff"/></g>`
    }
    return tinted('#5d86b3', '#4d77a4') + ring(6, 46, (i, a, r) => kiss(100 + r * Math.cos(a * Math.PI / 180 - .3), 100 + r * Math.sin(a * Math.PI / 180 - .3), 20 - (i % 2) * 3, a)) + kiss(100, 100, 22, 40)
  },

  'choux-a-la-creme': () => {
    const c = ['#c47f36', '#dea052', '#efc27a', '#f6da9e']
    const cut = (x, y, i) => `<circle cx="${f(x + 3)}" cy="${f(y + 4)}" r="21" fill="#2b1508" opacity=".14"/><circle cx="${f(x)}" cy="${f(y)}" r="21" fill="${c[0]}"/><circle cx="${f(x)}" cy="${f(y)}" r="18" fill="#f3dcaa"/>` +
      `<path d="${fluted(15, 1.8, 10, x, y)}" fill="#f5cf57"/><circle cx="${f(x - 5)}" cy="${f(y + 2)}" r="5" fill="#fae39a"/>` +
      `<circle cx="${f(x + 12)}" cy="${f(y - 8)}" r="13" fill="#c99a3e" opacity=".45"/>` + puff(x + 10, y - 11, 13, c, 150 + i)
    return plate() + ring(5, 50, (i, a, r) => cut(100 + r * Math.cos(a * Math.PI / 180 + .3), 100 + r * Math.sin(a * Math.PI / 180 + .3), i)) + cut(100, 102, 9)
  },
}
