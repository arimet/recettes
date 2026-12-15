import { f, rng, ring, scatter, PAL, plate, crust, ramekin, bowl } from './base.js'

export default {
  'tarte-aux-pommes': () => plate() + crust() + `<circle cx="100" cy="100" r="72" fill="#f0cf86"/>` +
    [[64, 22], [48, 17], [32, 12], [16, 6]].map(([r, n]) => ring(n, r, (i, a) =>
      `<g transform="rotate(${f(a)} 100 100) translate(100 ${100 - r}) rotate(-12)"><ellipse rx="15" ry="5.5" fill="${PAL.apple}" stroke="#c4552f" stroke-width="1.6"/><path d="M -12 -2 Q 0 -6 12 -2" stroke="#fff3c9" stroke-width="1.4" fill="none"/></g>`)).join('') +
    `<circle cx="100" cy="100" r="6" fill="#e9b85a"/>`,

  'quiche-lorraine': () => {
    const r = rng(7)
    const spots = scatter(7, 34, 64).map(([x, y, s]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(3 + s * 8)}" fill="#c9782c" opacity="${f(.25 + s * .35)}"/>`).join('')
    const bits = scatter(8, 16, 58).map(([x, y]) => `<rect x="${f(x - 6)}" y="${f(y - 3.5)}" width="12" height="7" rx="2.5" fill="#d9767a" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})"/>`).join('')
    return plate() + crust() + `<circle cx="100" cy="100" r="72" fill="${PAL.custard}"/>` + spots + bits +
      `<ellipse cx="78" cy="72" rx="20" ry="9" fill="#fff5c8" opacity=".55" transform="rotate(-35 78 72)"/>`
  },

  'mousse-au-chocolat-pimentee': () => {
    let spiral = ''
    for (let t = 0; t < 6.283 * 3.2; t += .15) { const rr = 4 + t * 3; spiral += `${t ? 'L' : 'M'}${f(100 + rr * Math.cos(t))},${f(100 + rr * Math.sin(t))}` }
    const dust = scatter(3, 40, 60).map(([x, y, s]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(.8 + s * 1.4)}" fill="${PAL.red}"/>`).join('')
    return ramekin() + `<circle cx="100" cy="100" r="68" fill="${PAL.chocolate}"/><path d="${spiral}" stroke="${PAL.chocolateLight}" stroke-width="7" fill="none" stroke-linecap="round"/>` + dust +
      `<path d="M 60 66 A 52 52 0 0 1 92 50" stroke="#8a5536" stroke-width="5" fill="none" stroke-linecap="round"/>`
  },

  ramen: () => {
    let noodles = ''
    for (let k = 0; k < 7; k++) { let d = ''; for (let x = 0; x <= 70; x += 3) d += `${x ? 'L' : 'M'}${f(50 + x)},${f(112 + k * 7 + 3.5 * Math.sin(x / 5 + k))}`; noodles += `<path d="${d}" stroke="#f6e3a1" stroke-width="5" fill="none" stroke-linecap="round"/>` }
    const egg = (x, y) => `<g transform="translate(${x} ${y})"><ellipse rx="19" ry="15" fill="#fbf6ea"/><circle r="9" fill="#f08a1c"/><circle r="5" fill="#f7a640"/></g>`
    return bowl('#23262e') + `<circle cx="100" cy="100" r="92" fill="none" stroke="${PAL.red}" stroke-width="5" stroke-dasharray="6 9"/><circle cx="100" cy="100" r="78" fill="#d79b4e"/>` +
      ring(9, 50, (i, a) => `<circle cx="${f(100 + (30 + (i % 3) * 14) * Math.cos(a))}" cy="${f(100 + (30 + (i % 3) * 14) * Math.sin(a))}" r="${3 + (i % 2) * 2}" fill="#f0c27a" opacity=".7"/>`) + noodles +
      `<rect x="118" y="38" width="30" height="58" rx="3" fill="#1d3527" transform="rotate(14 133 67)"/>` + egg(70, 70) + egg(96, 62) +
      `<g transform="translate(140 122)"><circle r="20" fill="#e8a6a0"/><circle r="20" fill="none" stroke="#b5543f" stroke-width="4"/><path d="M -8 -4 Q 0 6 9 -2" stroke="#f6d6cf" stroke-width="3" fill="none"/></g>` +
      ring(10, 0, i => `<circle cx="${60 + (i * 13) % 80}" cy="${86 + (i * 17) % 46}" r="3.4" fill="none" stroke="${PAL.herb}" stroke-width="2.2"/>`)
  },

  'lunes-a-la-vanille': () => {
    const moon = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})"><path d="M -20 0 A 20.5 20.5 0 0 1 20 0 A 34 34 0 0 0 -20 0 Z" fill="#ecd09a"/><path d="M -20 0 A 20.5 20.5 0 0 1 20 0" fill="none" stroke="#d2a866" stroke-width="2"/>` +
      [[-14, -4], [-9, -10], [-2, -13], [5, -12], [12, -8], [15, -3], [-4, -9], [8, -10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#fffaf0"/>`).join('') + '</g>'
    return plate() + moon(72, 70, -20) + moon(122, 64, 25) + moon(140, 112, 80) + moon(98, 108, 5) + moon(62, 126, -60) + moon(106, 148, 170) + moon(150, 146, 120)
  },

  'gateau-au-chocolat': () => {
    const wedge = a => { const r = 70, s = (a - 20) * Math.PI / 180, e = (a + 20) * Math.PI / 180; return `M100,100 L${f(100 + r * Math.cos(s))},${f(100 + r * Math.sin(s))} A70 70 0 0 1 ${f(100 + r * Math.cos(e))},${f(100 + r * Math.sin(e))} Z` }
    const sugar = scatter(11, 40, 64).filter(([x, y]) => !(x > 130 && y > 85 && y < 135)).slice(0, 26).map(([x, y, s]) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(.8 + s * 1.6)}" fill="#f4ece2"/>`).join('')
    return plate() + `<circle cx="100" cy="100" r="70" fill="#3e2016"/><circle cx="100" cy="100" r="70" fill="none" stroke="#2b140d" stroke-width="3"/>` +
      `<path d="M 52 84 q 14 -8 26 2 t 24 -4 M 60 124 q 16 6 30 -4 t 22 6 M 70 60 q 10 10 22 4" stroke="#6b3a25" stroke-width="3" fill="none" stroke-linecap="round"/>` +
      `<path d="${wedge(15)}" fill="${PAL.plate}"/>` + sugar +
      `<g transform="translate(20 6)"><path d="${wedge(15)}" fill="#5a2f1f"/><path d="${wedge(15)}" fill="none" stroke="#2b140d" stroke-width="2"/></g>`
  },
}
