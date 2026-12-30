const glyphs = {
  search: '<circle cx="10" cy="10" r="7"/><path d="m15.1 15.1 6.1 6.1"/>',
  person: '<circle cx="12" cy="7.6" r="4.1"/><path d="M3.8 21c.9-4.6 4.8-7.1 8.2-7.1s7.3 2.5 8.2 7.1"/>',
  globe: '<circle cx="12" cy="12" r="9.6"/><ellipse cx="12" cy="12" rx="3.4" ry="9.6"/><path d="M2.4 12h19.2"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  save: '<path d="M5.5 3h13v18L12 16l-6.5 5z"/>',
  arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
  back: '<path d="M21 12H4m7-7-7 7 7 7"/>',
  diagonal: '<path d="M5 19 19 5M6 5h13v13"/>',
  down: '<path d="M12 2v19m-7-7 7 7 7-7"/>',
  up: '<path d="M12 22V3m-7 7 7-7 7 7"/>',
  pin: '<path d="M20 10c0 5.2-8 12-8 12S4 15.2 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  play: '<path fill="currentColor" stroke="none" d="M6.6 3.8c0-.72.57-.99 1.2-.6l13.1 8.12c.65.42.65 1.03 0 1.42L7.8 20.8c-.63.39-1.2.12-1.2-.61Z"/>',
  pause: '<path fill="currentColor" stroke="none" d="M5.3 4h4.1v16H5.3zm9.3 0h4.1v16h-4.1z"/>',
  replay: '<path d="M4 10a8.2 8.2 0 1 1 .9 7.1M3.7 4v6.5H10"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  plan: '<path d="M3 3h18v18H3zM3 14h9m5 0h4M12 14V3M7 8h5"/>',
  expand: '<path d="M9 4H4v5M4 15v5h5M15 4h5v5m0 6v5h-5"/>',
  check: '<path d="m3 12 6 6L21 5"/>',
  download: '<path d="M12 2v14M6 10l6 6 6-6M4 16v5h16v-5"/>',
  car: '<path d="M3 17h18v-6l-3-6H6l-3 6zm0-6h18M5 17v3m14-3v3m-13-6h2m8 0h2"/>',
  rail: '<rect x="5" y="2" width="14" height="16" rx="3"/><path d="M5 11h14M5 6h14M8 18l-3 4m11-4 3 4M9 14h.2m5.8 0h.2"/>',
  plane: '<path d="m10 10-8 5v2l8-2v5l-3 2h10l-3-2v-5l8 2v-2l-8-5V5c0-4-4-4-4 0z"/>',
  screen: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-5 0h10"/>',
  compass: '<circle cx="12" cy="12" r="10"/><path d="m16.7 7.3-3.1 6.2-6.3 3.2 3.2-6.3Z"/>'
};
export function icon(name) {
  if (!glyphs[name]) throw new Error("Unknown icon " + name);
  return `<svg class="icon i-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[name]}</svg>`;
}

export const mark = `<svg aria-hidden="true" class="peak" viewBox="0 0 52 34" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="square"><path d="M2 30 19 5l17 25M13 30 32 2.5 50 30M24 30l8-12 8 12"/></svg>`;
export const brand = '<a class="brand" href="index.html" aria-label="QUPER home">QUPER</a>';
