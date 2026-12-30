import { icon, link, photo, mast, cta } from "./layout.mjs";

const spaces = [
  {
    id: "library", level: "01", name: "The library", hours: "07:00 – 23:00",
    text: "Leave your boots downstairs and head for the fire. The shelves hold local field guides, novels in four languages and a box of maps marked up by our mountain guides."
  },
  {
    id: "spa", level: "02", name: "The spa", hours: "06:30 – 21:00",
    text: "Swim an early length in the 18-metre mineral pool. A fir-lined sauna and a cold plunge sit at the far end, with the valley in view from every bench."
  },
  {
    id: "terrace", level: "11", name: "The roof terrace", hours: "08:00 – 22:00",
    text: "Follow the sun around the roof to a sheltered circle of seats. As the village lights come on, the fire is lit and wool blankets are laid over the benches."
  }
];

function amenity(space) {
  return `<article class="spread" id="${space.id}">
    <figure>${photo(space.id)}</figure>
    <div class="article-copy">
      <p class="overline">Level ${space.level}</p>
      <h2>${space.name}</h2>
      <p>${space.text}</p>
      <p class="hours"><span>Daily</span>${space.hours}</p>
      ${link("See in tour", "index.html#"+(space.id==="spa"?"pool":space.id), "dark", "diagonal")}
    </div>
  </article>`;
}
export const amenities = {
  page:"amenities", title:"Amenities",
  description:"Step inside the residents’ library, mineral spa and roof terrace. Discover the everyday services at QUPER in Verbier.",
  main: `<main id="main">
    ${mast("spa","For residents and their guests","Shared <em>spaces</em>")}
    <div class="spreads wrap">${spaces.map(amenity).join("")}</div>
    <section id="services" class="fine-print wrap"><h2>At your service</h2>
      <div class="accordion">
        <details><summary>Ski room and equipment ${icon("plus")}</summary><p>Dry your boots overnight in your own heated locker. For a tune or wax, leave your skis with the team by 17:00 and collect them before the lifts open.</p></details>
        <details><summary>Housekeeping ${icon("plus")}</summary><p>Choose a weekly service or ask for a single visit before you arrive. We can air the rooms, stock your pantry and arrange fresh linens.</p></details>
        <details><summary>Mountain guides ${icon("plus")}</summary><p>Our concierge can connect you with local guides for private ski days, summer hikes and family walks near the village.</p></details>
        <details><summary>Arrivals and transfers ${icon("plus")}</summary><p>We can arrange a car from Le Châble station or Geneva Airport. See <a href="location.html#arrival">how to get here</a> for other routes.</p></details>
      </div>
    </section>
    ${cta("terrace", "Come up for a visit.")}
  </main>`
};
