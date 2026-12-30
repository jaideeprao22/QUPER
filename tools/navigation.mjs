import { homes } from "./content.mjs";
import { icon, brand } from "./ui.mjs";

const destinations = [
  ["residences","Chalets"], ["amenities","Amenities"], ["architecture","Architecture"],
  ["location","Location"], ["gallery","Gallery"]
];

function links(page) {
  return destinations.map(([slug, label])=>{
    const current = page === slug ? ' aria-current="page"' : '';
    const active = page === "index" && slug === "residences" ? ' class="active"' : '';
    return `<a href="${slug}.html"${current}${active}>${label}</a>`;
  }).join("");
}
const utility = `<button type="button" data-open="search" aria-label="Search" aria-haspopup="dialog">${icon("search")}</button>
  <button type="button" data-open="saved" aria-label="My chalets" aria-haspopup="dialog">${icon("person")}</button>
  <button type="button" class="language" data-open="languages" aria-label="Language · EN" aria-haspopup="dialog">${icon("globe")}<span>EN</span>${icon("chevron")}</button>`;

function menu(page) {
  return `<dialog class="site-menu" id="site-menu" aria-label="Menu">
    <div class="menu-top">${brand}<button type="button" data-close aria-label="Close menu">${icon("close")}</button></div>
    <nav class="mobile-nav" aria-label="Menu"><a href="index.html#tour">Virtual tour</a>${links(page)}<a href="viewing.html">Book a viewing ${icon("diagonal")}</a></nav>
    <div class="menu-tools">${utility}</div>
  </dialog>`;
}
function panel(id, label, content) {
  return `<dialog class="panel" id="${id}" aria-labelledby="${id}-label">
    <div class="panel-heading"><h2 id="${id}-label">${label}</h2><button data-close aria-label="Close">${icon("close")}</button></div>
    ${content}
  </dialog>`;
}
const index = [
  ["index.html","Tower tour","Virtual tour"],
  ["residences.html","Chalets","Floor plans"],
  ...homes.map(h=>["residences.html#"+h.id,h.name,h.beds+" bedrooms"]),
  ["amenities.html","Amenities","Resident services"],
  ["amenities.html#library","Fireside library","Lounge"],
  ["amenities.html#spa","Mineral spa","Pool &amp; sauna"],
  ["amenities.html#terrace","Roof terrace","Private dining"],
  ["architecture.html","Architecture","Building directory"],
  ["location.html","Location","Verbier"],
  ["location.html#arrival","Getting here","Travel"],
  ["gallery.html","Gallery","Photographs"],
  ["viewing.html","Book a viewing","In person or video tour"]
];
const search = panel("search","Search", `<label class="search-box">${icon("search")}<input type="search" aria-label="Search QUPER" placeholder="Search QUPER" autocomplete="off" autofocus></label>
  <div id="search-results" class="options">${index.map(([url,label,caption])=>`<a href="${url}">${label}<small>${caption}</small></a>`).join("")}</div>
  <p id="empty-search" role="status" hidden>No results. Try a different word.</p>`);
const saved = panel("saved","My chalets",`<p id="no-saved">Save a chalet from the collection to keep its details here on this device.</p>
  <div class="options">${homes.map(h=>`<a href="residences.html#${h.id}" data-saved="${h.id}" hidden>${h.name}<small>${h.beds} bedrooms · ${h.area} m²</small></a>`).join("")}</div>
  <a class="button dark" href="residences.html">Explore the chalets ${icon("arrow")}</a>`);
export function header(page) {
  return `<header class="site-header">
    <div class="utility"><span>Luxury alpine living</span><div>${utility}</div></div>
    <nav class="main-nav" aria-label="Main">
      ${brand}
      <div class="nav-links">${links(page)}</div>
      <a class="head-book" href="viewing.html"${page==="viewing"?' aria-current="page"':''}>Book a viewing</a>
      <button type="button" class="menu-toggle" aria-label="Menu" aria-controls="site-menu" data-open="site-menu" aria-haspopup="dialog"><i></i><i></i><i></i></button>
    </nav>
  </header>`;
}
export function panels(page) {
  return menu(page) + search + saved + panel("languages","Language",`<div class="options">
    <a lang="en" data-lang="en" href="${page}.html">English</a>
    <a lang="fr" data-lang="fr" href="${page}-fr.html">Français</a>
  </div>`);
}
export function footer(page) {
  return `<footer class="site-footer">
    <div class="footer-main">${brand}<nav aria-label="Footer">${links(page)}<a href="viewing.html">Book a viewing</a></nav>
    <a class="circle" href="#top" aria-label="Back to top">${icon("up")}</a></div>
    <div class="footer-end"><span>© QUPER 2026</span><span>Concept property · Illustrative details and imagery</span><a href="mailto:residences@quper.example">residences@quper.example</a></div>
  </footer>`;
}
export function fallback() {
  return `<noscript><nav class="fallback-nav" aria-label="More pages">${links("index")}</nav></noscript>`;
}
