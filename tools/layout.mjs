import { photos } from "./content.mjs";
import { icon } from "./ui.mjs";
import { header, footer, fallback, panels } from "./navigation.mjs";
export { icon, mark } from "./ui.mjs";

export function photo(id, {eager=false, decorative=false, extra=""} = {}) {
  return `<img src="assets/images/${id}.webp" width="1672" height="941" alt="${decorative ? '' : photos[id][1]}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" ${extra}>`;
}
export function link(label, href, kind="dark", arrow="arrow") {
  return `<a class="button ${kind}" href="${href}">${label} ${icon(arrow)}</a>`;
}
export function cta(id="terrace", title="See it for yourself.") {
  return `<aside class="closing">
    ${photo(id, {decorative:true})}
    <div><p class="overline">Private viewings</p><h2>${title}</h2>${link("Book a viewing","viewing.html","ivory","diagonal")}</div>
  </aside>`;
}
export function mast(id, label, title) {
  return `<div class="mast mast-${id}">
    ${photo(id, {eager:true})}
    <div class="mast-copy"><p class="overline">${label}</p><h1>${title}</h1></div>
  </div>`;
}

const lightbox = `<dialog class="viewer" id="viewer" aria-labelledby="viewer-caption">
    <div class="viewer-inner">
      <div class="viewer-top">
        <span class="overline">QUPER · Gallery</span>
        <button type="button" class="circle" data-close aria-label="Close photograph">${icon("close")}</button>
      </div>
      <figure><img alt=""></figure>
      <div class="viewer-foot">
        <p id="viewer-caption" aria-live="polite"></p>
        <span id="viewer-index"></span>
        <button type="button" class="circle" aria-label="Previous photograph" data-step="-1">${icon("back")}</button>
        <button type="button" class="circle" aria-label="Next photograph" data-step="1">${icon("arrow")}</button>
      </div>
    </div>
  </dialog>`;

export function pageShell({page, title, description, main}) {
  const home = page === 'index';
  const type = home ? "tour" : "inside";
  return `<!doctype html>
<html lang="en" class="${type} page-${page}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#1d2f57">
  <meta name="description" content="${description}">
  <title>${title} — QUPER</title>
  <link rel="icon" type="image/svg+xml" href="assets/mark.svg">
  <link rel="preload" href="assets/fonts/montserrat.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="assets/fonts/playfair.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="styles/base.css">
  <link rel="stylesheet" href="styles/${type}.css">
  <script defer src="scripts/common.js"></script>
  <script defer src="scripts/${page==="viewing" ? "viewing" : type}.js"></script>
</head>
<body id="top">
  <a href="#main" class="skip">Skip to content</a>
  ${header(page)}
  ${main}
  ${["gallery","residences"].includes(page) ? lightbox : ""}
  ${panels(page)}
  ${home ? fallback() : ""}
  ${home ? "" : footer(page)}
</body>
</html>
`.replace(/[ \t]+$/gm,"");
}
