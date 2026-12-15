// Cooking words explained on hover or tap. `re` matches the forms the recipes use
// (non-capturing groups only); `word` is the entry's name.
export const TERMS = [
  { word: 'foncer', re: 'fonc(?:er|ez)', def: 'Garnir le fond et les bords du moule avec la pâte étalée.' },
  { word: 'tourtière', re: 'tourtières?', def: 'Moule à tarte.' },
  { word: 'terrine', re: 'terrines?', def: 'Ici, un grand récipient creux pour mélanger, comme un saladier.' },
  { word: 'pétrir', re: 'pétri(?:r|ssez)', def: "Travailler la pâte à la main en l'écrasant et en la repliant, jusqu'à ce qu'elle soit lisse." },
  { word: 'blanchir', re: 'blanchi(?:r|ssent|sse)', def: 'Fouetter les jaunes et le sucre jusqu’à ce que le mélange devienne pâle et mousseux.' },
  { word: 'en neige', re: 'en neige', def: "Fouetter les blancs d'œufs jusqu'à ce qu'ils deviennent blancs et fermes et tiennent au bout du fouet." },
  { word: 'bain-marie', re: 'bain-marie', def: "Chauffer dans un récipient posé sur une casserole d'eau frémissante : la chaleur reste douce et ne brûle pas." },
  { word: 'napper', re: 'napp(?:er|ez)', def: 'Recouvrir entièrement d’une couche de sauce ou de crème.' },
  { word: 'réserver', re: 'réserv(?:er|ez)', def: 'Mettre de côté pour la suite de la recette.' },
  { word: 'détrempe', re: 'détrempe', def: "Premier mélange de farine, d'eau et de sel de la pâte feuilletée, avant d'y enfermer la matière grasse." },
  { word: 'fontaine', re: 'fontaine', def: 'Creux fait au milieu de la farine, où l’on verse les liquides.' },
  { word: 'déglacer', re: 'déglac(?:er|ez)', def: 'Verser un liquide (vin, vinaigre) dans le récipient chaud pour décoller les sucs restés au fond.' },
  { word: 'sucs', re: 'sucs', def: 'Dépôts dorés laissés au fond du récipient par la cuisson. Ils donnent du goût à la sauce.' },
  { word: 'faire revenir', re: 'revenir', def: 'Faire cuire à feu assez vif dans un peu de matière grasse, en remuant, pour dorer légèrement.' },
  { word: 'écaler', re: 'écal(?:er|ez)', def: "Retirer la coquille d'un œuf cuit." },
  { word: 'tamiser', re: 'tamis(?:er|ez|ée|ées)?', def: 'Passer à travers une passoire très fine (le tamis) pour enlever les grumeaux.' },
  { word: 'ruban', re: 'ruban', def: 'La pâte est prête quand elle coule de la cuillère en un ruban lisse qui se replie sans se casser.' },
  { word: 'sable', re: 'sable', def: 'Mélange de farine et de beurre frotté du bout des doigts jusqu’à former des grains fins.' },
  { word: 'piquer', re: 'piqu(?:er|ez)', def: 'Faire de petits trous dans la pâte avec une fourchette, pour qu’elle ne gonfle pas à la cuisson.' },
  { word: 'cuire à blanc', re: 'à blanc', def: 'Cuire le fond de tarte seul, sans garniture.' },
  { word: 'douille', re: 'douille', def: 'Embout en cône fixé au bout d’une poche, pour déposer une pâte ou une crème en forme.' },
  { word: 'pommade', re: 'pommade', def: 'Beurre ramolli puis travaillé jusqu’à être souple et crémeux.' },
  { word: 'imbiber', re: 'imbib(?:er|ez)', def: 'Arroser un biscuit d’un liquide (sirop, alcool, jus) pour qu’il l’absorbe.' },
  { word: 'tapisser', re: 'tapiss(?:er|ez)', def: 'Recouvrir le fond et les parois du moule.' },
  { word: 'macérer', re: 'macér(?:er|ation)', def: 'Laisser tremper des fruits dans du sucre ou de l’alcool pour qu’ils rendent leur jus et prennent du goût.' },
  { word: 'délayer', re: 'délay(?:er|ez)', def: 'Mélanger peu à peu une poudre avec un liquide, pour éviter les grumeaux.' },
  { word: 'émincer', re: 'émin(?:cer|cez)', def: 'Couper en tranches fines.' },
  { word: 'ciseler', re: 'cisel(?:er|ez)', def: 'Couper très finement : en petits dés pour un oignon, en fines lanières pour les herbes.' },
  { word: 'concasser', re: 'concass(?:er|ez)', def: 'Casser ou hacher grossièrement.' },
  { word: 'dessécher', re: 'dessécher', def: 'Remuer sur le feu pour faire évaporer l’eau, jusqu’à ce que la pâte se détache des parois.' },
  { word: 'pocher', re: 'poch(?:er|ez)', def: 'Cuire doucement dans un liquide qui frémit, sans le laisser bouillir.' },
  { word: 'frémir', re: 'frém(?:ir|issant|issante)', def: 'Juste avant l’ébullition : de petites bulles montent, la surface bouge à peine.' },
  { word: 'réduire', re: 'rédui(?:re|t)', def: 'Laisser bouillir sans couvercle pour que le liquide s’évapore et que la sauce épaississe.' },
  { word: 'mouiller', re: 'mouill(?:er|ez)', def: 'Ajouter un liquide. Pour une pâte : humecter le bord avec un peu d’eau pour qu’il colle.' },
  { word: 'souder', re: 'soud(?:er|ez)', def: 'Pincer ensemble les bords de deux pâtes pour qu’ils restent collés à la cuisson.' },
  { word: 'torréfier', re: 'torréfi(?:er|ez)', def: 'Faire griller à sec, sans matière grasse, pour développer les arômes.' },
  { word: 'quadriller', re: 'quadrill(?:er|ez)', def: 'Entailler en croisillons.' },
  { word: 'emporte-pièce', re: 'emporte-pièces?', def: 'Forme en métal sans fond, à bord coupant, qui découpe un motif dans une pâte étalée.' },
  { word: 'moule à manqué', re: 'moule à manqué', def: 'Moule rond à bords assez hauts, pour les gâteaux.' },
  { word: 'maryse', re: 'maryse', def: 'Spatule souple en caoutchouc, pour racler et mélanger délicatement.' },
  { word: 'zeste', re: 'zestes?', def: 'Fine couche colorée de la peau d’un agrume, prélevée sans la partie blanche, qui est amère.' },
  { word: 'incorporer', re: 'incorpor(?:er|ez)', def: 'Ajouter un ingrédient à une préparation en mélangeant.' },
  { word: 'ganache', re: 'ganache', def: 'Chocolat fondu dans de la crème chaude.' },
  { word: 'béchamel', re: 'béchamel', def: 'Sauce blanche : beurre fondu, farine, puis lait versé en remuant.' },
  { word: 'crème pâtissière', re: 'crème pâtissière', def: 'Crème épaisse cuite à base de lait, d’œufs, de sucre et de farine, pour garnir choux et tartes.' },
  { word: 'thermostat', re: '(?:th\\.|thermostat)\\s*\\d+(?:[/-]\\d+)?', def: 'Graduation des anciens fours. Elle varie selon les fours : th. 6 correspond à 180–200 °C.' },
  { word: 'four chaud', re: 'four (?:très )?chaud', def: 'Four bien préchauffé, autour de 210 °C.' },
  { word: 'four moyen', re: 'four moyen', def: 'Autour de 180 °C.' },
  { word: 'four doux', re: 'four doux', def: 'Autour de 150 °C.' },
]

// No lookbehind: Safari before 16.4 refuses it, so the letter before a match is checked by hand.
const RE = new RegExp(TERMS.map(t => `(${t.re})`).join('|') + String.raw`(?![\p{L}])`, 'giu')
const LETTER = /\p{L}/u

// Splits text into plain parts and explained terms. Pass the same `seen` for a whole
// recipe so each term is explained at its first use only.
export function splitTerms(text, seen = new Set()) {
  const out = []
  let last = 0
  for (const m of text.matchAll(RE)) {
    if (m.index > 0 && LETTER.test(text[m.index - 1])) continue
    const i = m.slice(1).findIndex(Boolean)
    if (seen.has(i)) continue
    seen.add(i)
    if (m.index > last) out.push({ text: text.slice(last, m.index) })
    out.push({ text: m[0], def: TERMS[i].def })
    last = m.index + m[0].length
  }
  if (last < text.length) out.push({ text: text.slice(last) })
  return out
}
