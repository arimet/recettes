// Line icons, one stroke weight. Each is an inline <svg class="ico">.
const icon = d => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${d}</svg>`

export const ICONS = {
  plate: icon('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/>'),
  basket: icon('<path d="M4 9h16l-1.6 9.2a2 2 0 0 1-2 1.8H7.6a2 2 0 0 1-2-1.8z"/><path d="M8 9l4-5 4 5"/><path d="M9 13v3M15 13v3"/>'),
  search: icon('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
  plus: icon('<path d="M12 5v14M5 12h14"/>'),
  minus: icon('<path d="M5 12h14"/>'),
  check: icon('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  back: icon('<path d="M15 5l-7 7 7 7"/>'),
  clock: icon('<circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.5 1.5M10 2.5h4"/>'),
  print: icon('<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>'),
  share: icon('<path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>'),
  down: icon('<path d="M12 5v14M6 13l6 6 6-6"/>'),
  close: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
  thermo: icon('<path d="M10 14.3V5a2 2 0 0 1 4 0v9.3a3.5 3.5 0 1 1-4 0z"/><path d="M12 9v8"/>'),
  sun: icon('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  reset: icon('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/>'),
}
