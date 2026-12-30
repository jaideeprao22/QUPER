import { icon, mast, cta } from "./layout.mjs";

const nearby = [
  ["Médran lifts", "4 min", "Take the morning gondola up to Les Ruinettes for the first runs into the valley.", 74, 67],
  ["Place Centrale", "7 min", "Stop for coffee on the square or pick up a loaf at a village bakery on the way home.", 36, 55],
  ["Sports centre", "15 min", "Indoor courts, an ice rink and a climbing wall offer a change of pace on snowy days.", 15, 40],
  ["Le Rouge", "18 min", "Follow the lane uphill to a small ski slope and a terrace in the afternoon sun.", 56, 20]
];

function map() {
  const lines = Array.from({length:26},(_,i)=>
    `<path d="M-20 ${180+15*i} C128 ${318+9*i}, 170 ${26+i*20}, 355 ${132+i*18} S560 ${150+i*14},695 ${-15+i*23}"/>`
    + `<path d="M-32 ${21*i-138}Q144 ${-65+i*14},200 ${-119+18*i}T525 ${-140+15*i}T712 ${i*10-101}"/>`
  ).join("");
  const streets = [
    "M-20 145C140 245 112 155 228 289S430 290 486 344S608 342 683 440",
    "M247 308C269 272 297 186 350 164S514 174 624 9",
    "M62 551C0 428 119 412 146 395S202 273 245 304S300 389 425 388",
    "M337 322C302 275 369 239 438 228S560 227 659 98",
    "M354 163L359 103Q358 54 306-2",
    "M134 204C219 166 75 137 151 79S342 161 382 108S340 13 553 37",
    "M463 335L475 271 528 254M280 224Q175 208 158 115M81 437Q89 458 279 387L370 534",
    "M171 349 92 327Q24 289 113 270T291 207M599 508Q439 413 524 371"
  ].map(d=>`<path d="${d}"/>`).join("");
  return `<div class="map-plate" role="group" aria-label="Illustrated map of nearby places">
    <svg aria-hidden="true" viewBox="0 0 640 520" preserveAspectRatio="none">
      <g class="contours">${lines}</g>
      <g class="streets">${streets}</g>
      <path class="cable" d="M475 347 626-21"/>
      <g class="map-type"><text x="189" y="245" transform="rotate(-28 189 245)">VERBIER</text>
      <text x="446" y="449" transform="rotate(19 446 449)">VAL DE BAGNES</text></g>
    </svg>
    <strong>${icon("pin")} QUPER</strong>
    ${nearby.map(([name,,,x,y],i)=>`<a href="#place-${i}" aria-label="${i+1} · ${name}" data-location="${i}" style="--left:${x}%;--top:${y}%">${i+1}</a>`).join("")}
    <span>Illustrative map · Not to scale</span>
  </div>`;
}

export const location = {
  page:"location", title:"Location",
  description:"Get to know Verbier in Switzerland’s Val de Bagnes. Find nearby lifts, village walks and routes by road, rail and air.",
  main: `<main id="main">
    ${mast("verbier","Valais, Switzerland","<em>Verbier</em>")}
    <section class="essay wrap">
      <h2>On the sunny side <em>of the valley.</em></h2>
      <div><p>Verbier sits on a shelf above the Val de Bagnes, facing the peaks of the Grand Combin. Our front door is just above the village, between the fir trees and the first lift.</p>
      <p>In winter, follow the skiers down to Médran. Come summer, the same gondola takes you to long walks through meadows and a path along the old irrigation channels.</p></div>
    </section>
    <section class="area wrap">
      ${map()}
      <div><p class="overline">Approximate walking times</p><h2>On foot</h2>
        <div class="accordion">
        ${nearby.map(([name,time,text],i)=>`<details id="place-${i}" name="neighbourhood" ${i===0?"open":""}>
          <summary><span class="place-key">${i+1}</span>${name}<span class="walk-time">${time}</span>${icon("plus")}</summary>
          <p>${text}</p>
        </details>`).join("")}
        </div>
      </div>
    </section>
    <section class="travel wrap" id="arrival">
      <h2>Getting here</h2>
      <div>
        <article>${icon("rail")}<h3>By rail</h3><p>Take the train to Martigny and change for Le Châble. The gondola from the station reaches Verbier in about ten minutes.</p></article>
        <article>${icon("car")}<h3>By road</h3><p>Allow about two hours from Geneva via Martigny and Le Châble. Check winter road conditions before driving up to the village.</p></article>
        <article>${icon("plane")}<h3>By air</h3><p>Geneva Airport is the nearest major international hub. Choose a private transfer or board the train at the airport station.</p></article>
      </div>
    </section>
    ${cta("terrace","Visit <em>Verbier.</em>")}
  </main>`
};
