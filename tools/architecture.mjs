import { icon, link, mast, photo, cta } from "./layout.mjs";

const directories = [
  ["11", "Roof terrace", "index.html#terrace", 11, 11],
  ["10", "The Summit", "residences.html#summit", 10, 10],
  ["06–09", "The Ridge", "residences.html#ridge", 6, 9],
  ["03–05", "The Larch", "residences.html#larch", 3, 5],
  ["02", "Mineral spa", "index.html#pool", 2, 2],
  ["01", "Fireside library", "index.html#library", 1, 1],
  ["00", "Arrival", "index.html", 0, 0]
];

function floor(i) {
  const level = directories.findIndex(([, , , a, b])=>i>=a && i<=b);
  const x = (i%3)*4 + (i===10 ? 9 : 0);
  const top = 407-i*31;
  const posts = Array.from({length:11},(_,j)=>`<path d="M${j*20+10} 1v30"/>`).join("");
  return `<g class="storey" data-level="${level}" transform="translate(${138+x} ${top})">
    <rect class="glass" x="0" y="0" width="220" height="31"/>
    ${posts}<path d="M24 0v31M112 0v31M197 0v31M-13 17h247v12H-13Z"/>
    <rect x="-18" y="27" width="257" height="5" rx="2.5" fill="currentColor"/>
    <path class="annotation" d="M249 18h30"/><text x="287" y="22">${String(i).padStart(2,"0")}</text>
  </g>`;
}

function elevation() {
  return `<svg viewBox="0 0 510 520" class="elevation-art" role="img" aria-label="QUPER elevation showing the club and spa below the residences and open terrace">
    <defs><g id="fir" stroke-width="1.1"><path d="M0 0v-105L-14-60l9-9-19 37 12-8-19 33h62L13-39l10 7-17-36 8 7L0-105Z" fill="#e3e4f0"/><path d="M-15-40 0-53l13 13M-20-22 0-37l23 17M-10-57 0-72l10 14"/></g></defs>
    <g class="setting"><circle cx="259" cy="220" r="187"/><path d="M14 412 108 269l146 97 156-158 84 115M34 438h442M80 455h352"/>
      <use href="#fir" transform="translate(69 438) scale(1.35)"/><use href="#fir" transform="translate(107 438) scale(.83)"/>
      <use href="#fir" transform="translate(449 438) scale(.76)"/>
    </g>
    ${Array.from({length:11},(_,i)=>floor(i)).join("")}
    <g class="storey" data-level="0" transform="translate(142 66)">
      <rect class="glass" x="0" y="18" width="230" height="12"/>
      <path d="M0 31V18h230v13M44 31V6h140v25M58 6v25m105-25v25M0 23h230"/>
      <rect x="32" y="0" width="164" height="6" rx="3" fill="currentColor"/>
      <path class="annotation" d="M249 18h30"/><text x="287" y="22">11</text>
    </g>
    <path d="M130 93h259v5H130Z" fill="currentColor"/>
    <text class="fig-label" x="255" y="486" text-anchor="middle">SOUTH ELEVATION</text>
  </svg>`;
}

export const architecture = {
  page:"architecture", title:"Architecture",
  description:"Follow the lines of the QUPER tower, from the curved bronze balcony edges to the timber ceilings. Explore the building by level.",
  main: `<main id="main">
    ${mast("facade","The building","<em>Architecture</em>")}
    <section class="essay wrap">
      <h2>Following the <em>contour.</em></h2>
      <div><p>The first line we drew was the edge of the slope. Each terrace follows that curve, extending a little further at the corners to make room for a table or a sheltered seat.</p>
      <p>Viewed from below, the bronze edges catch the light in thin bands. Between them, recessed glass reflects the trees. The uppermost home sits a step back from the roofline.</p></div>
    </section>
    <section class="directory wrap">
      <figure>${elevation()}</figure>
      <div>
        <p class="overline">The vertical plan</p><h2>By level</h2>
        <nav aria-label="Building directory">
          ${directories.map(([num,label,url],i)=>`<a href="${url}" data-level-link="${i}"><span>${num}</span>${label}${icon("diagonal")}</a>`).join("")}
        </nav>
      </div>
    </section>
    <div class="spreads wrap">
      <section class="spread">
        <figure>${photo("dining")}</figure>
        <div class="article-copy">
          <p class="overline">Inside the homes</p>
          <h2>Timber and stone</h2>
          <p>Run a hand along the window seat and you’ll feel the grain of the oak. The same wood lines the ceiling, meeting a wall of split grey stone at the hearth.</p>
          <div class="article-actions">${link("Explore residences", "residences.html")}</div>
        </div>
      </section>
    </div>
    ${cta("tower")}
  </main>`
};
