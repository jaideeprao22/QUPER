import { homes, photos } from "./content.mjs";
import { icon, link, photo, mast, cta } from "./layout.mjs";

function room(h, index) {
  return `<article id="${h.id}" class="spread home-spread">
    <figure>${photo(h.image)}<button type="button" class="save-home circle" aria-label="Save ${h.name}" aria-pressed="false" data-save="${h.id}">${icon("save")}</button><a href="assets/images/${h.image}.webp" class="expand-photo circle" data-caption="${photos[h.image][0]}" aria-haspopup="dialog" data-image="${h.image}" aria-label="Enlarge ${h.name} photograph">${icon("expand")}</a></figure>
    <div class="article-copy">
      <p class="overline">${h.beds} bedrooms &nbsp; / &nbsp; ${h.id === "summit" ? "Level" : "Levels"} ${h.floors}</p>
      <h2>${h.name}</h2>
      <p>${h.copy}</p>
      <dl class="facts">
        <div><dt>Interior</dt><dd>${h.area} m²</dd></div>
        <div><dt>Terrace</dt><dd>${h.terrace} m²</dd></div>
        <div><dt>Outlook</dt><dd>${h.outlook}</dd></div>
        <div><dt>${index === 2 ? 'Guide price' : 'From'}</dt><dd>CHF ${h.price}</dd></div>
      </dl>
      <div class="article-actions">
        <a class="button dark" href="assets/plans/${h.id}.svg" data-plan="${h.id}" aria-haspopup="dialog">${icon("plan")} Floor plan</a>
        <a class="line-link" href="viewing.html?home=${h.id}">Book a viewing ${icon("diagonal")}</a>
      </div>
    </div>
    <dialog class="plan-dialog" id="plan-${h.id}" aria-labelledby="title-${h.id}">
      <div class="plan-head">
        <div><p class="overline">${h.beds} bedrooms · ${h.area} m² interior</p>
        <h3 id="title-${h.id}">${h.name}</h3></div>
        <button class="circle" data-close aria-label="Close floor plan">${icon("close")}</button>
      </div>
      <div class="plan-drawing" role="region" aria-label="Floor plan" tabindex="0"><img loading="lazy" src="assets/plans/${h.id}.svg" alt="${h.name} floor plan with ${h.beds} bedrooms, living room, kitchen, dining area and terrace"></div>
      <button class="zoom-plan" type="button" aria-pressed="false">${icon("expand")} <span>Zoom in</span></button>
      <div class="plan-foot">
        <a class="line-link" href="assets/plans/${h.id}.svg" download="QUPER-${h.id}.svg">Download plan ${icon("download")}</a>
        ${link("Book a viewing","viewing.html?home="+h.id,"dark","diagonal")}
      </div>
    </dialog>
  </article>`;
}

export const residences = {
  page:"residences", title:"Chalets and floor plans",
  description:"Explore two-, three- and four-bedroom homes in Verbier. Compare areas, outlooks, pricing and downloadable floor plans.",
  main: `<main id="main">
    ${mast("suite", "Eighteen homes · Levels 03–10", "The Chalets")}
    <nav id="plans" class="home-list wrap" aria-label="Choose a residence">
      ${homes.map(h=>`<a href="#${h.id}"><span>${h.name}</span><small>${h.beds} bedrooms</small>${icon("down")}</a>`).join("")}
    </nav>
    <div class="spreads wrap">${homes.map(room).join("\n")}</div>
    <section class="fine-print wrap">
      <h2>Good to know</h2>
      <div class="accordion">
        <details><summary>What comes with each home? ${icon("plus")}</summary><p>Each home includes a fitted kitchen, built-in wardrobes, a private ski locker and a parking space. We offer a separate furniture collection for each layout.</p></details>
        <details><summary>Are the shared spaces included? ${icon("plus")}</summary><p>Owners and their guests have access to the library, mineral pool, sauna and roof terrace. Annual service charges cover their care. Visit <a href="amenities.html">Amenities</a> for opening times.</p></details>
        <details><summary>Can I see a home remotely? ${icon("plus")}</summary><p>Yes. Choose “Video tour” when you <a href="viewing.html?format=video">request a viewing</a> and let us know which of the three plans interests you.</p></details>
        <details><summary>How are areas and prices shown? ${icon("plus")}</summary><p>Interior areas exclude terraces. All sizes, prices in Swiss francs and floor plans on this concept site are illustrative.</p></details>
      </div>
    </section>
    ${cta()}
  </main>`
};
