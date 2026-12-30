import { photos } from "./content.mjs";
import { icon, photo, cta } from "./layout.mjs";

const entries = Object.entries(photos);
const filters = ["All", ...new Set(entries.map(([,details])=>details[2]))];
export const gallery = {
  page:"gallery", title:"Gallery", description:"Explore the architecture, interiors and shared spaces of QUPER, from the village of Verbier to the roof terrace.",
  main: `<main id="main">
    <div class="gallery-intro wrap">
      <p class="overline">Verbier, Switzerland</p>
      <h1>The <em>Gallery</em></h1>
      <div class="filters" role="group" aria-label="Filter photographs">
        ${filters.map((label,i)=>`<button type="button" data-filter="${label}" aria-pressed="${i===0}">${label}</button>`).join("")}
        <span id="gallery-count" role="status">${entries.length} images</span>
      </div>
    </div>
    <div class="photo-grid wrap">
      ${entries.map(([id, [caption,,group]],i)=>`<figure data-group="${group}">
        <a href="assets/images/${id}.webp" data-image="${id}" data-caption="${caption}" aria-label="Enlarge ${caption.toLowerCase()}" aria-haspopup="dialog">
          ${photo(id,{eager:i<2})}<span class="circle">${icon("expand")}</span>
        </a>
        <figcaption><span>${caption}</span><small>${group}</small></figcaption>
      </figure>`).join("")}
    </div>
    ${cta("library")}
  </main>`
};
