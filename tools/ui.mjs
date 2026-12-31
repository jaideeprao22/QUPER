const glyphs = {
  layers: '<path d="m2 7 10-5 10 5-10 5L2 7ZM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  copy: '<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16H3V3h13v2"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m15.1 15.1 6.1 6.1"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  save: '<path d="M5.5 3h13v18L12 16l-6.5 5z"/>',
  arrow: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
  back: '<path d="M21 12H4m7-7-7 7 7 7"/>',
  diagonal: '<path d="M5 19 19 5M6 5h13v13"/>',
  down: '<path d="M12 2v19m-7-7 7 7 7-7"/>',
  up: '<path d="M12 22V3m-7 7 7-7 7 7"/>',
  play: '<path fill="currentColor" stroke="none" d="M6.6 3.8c0-.72.57-.99 1.2-.6l13.1 8.12c.65.42.65 1.03 0 1.42L7.8 20.8c-.63.39-1.2.12-1.2-.61Z"/>',
  pause: '<path fill="currentColor" stroke="none" d="M5.3 4h4.1v16H5.3zm9.3 0h4.1v16h-4.1z"/>',
  replay: '<path d="M4 10a8.2 8.2 0 1 1 .9 7.1M3.7 4v6.5H10"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  plus: '<path d="M4 12h16M12 4v16"/>',
  cite: '<path d="M6 17V4h14v16H7a3 3 0 0 1 0-6h13M10 8h6M10 11h4"/>',
  download: '<path d="M12 2v14M6 10l6 6 6-6M4 16v5h16v-5"/>',
};
export function icon(name) {
  if (!glyphs[name]) throw new Error("Unknown icon " + name);
  return `<svg class="icon i-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[name]}</svg>`;
}

export const mark = '<svg class="orbit" aria-hidden="true" viewBox="0 0 42 42" fill="none" stroke="currentColor" stroke-width="1.35"><ellipse cx="21" cy="21" rx="19" ry="9" transform="rotate(-44 21 21)"/><ellipse cx="21" cy="21" rx="19" ry="9" transform="rotate(44 21 21)"/><circle cx="21" cy="21" r="2.1" fill="currentColor" stroke="none"/></svg>';
export const number = n => String(n).padStart(2,"0");
export const esc = s => String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
export const photo = (id, alt="", fast=false) => `<img src="assets/images/${id}.webp" alt="${esc(alt)}" width="1672" height="941" ${fast?'fetchpriority="high"':'loading="lazy"'} decoding="async">`;
export const button = (href,label,style="dark",arrow="arrow") => `<a href="${href}" class="button ${style}">${label}${arrow?icon(arrow):""}</a>`;
