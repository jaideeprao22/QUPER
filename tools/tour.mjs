import { stops, homes, photos } from "./content.mjs";
import { icon, photo } from "./layout.mjs";

const alternates = [
  ["verbier","Val de Bagnes","THE VILLAGE BELOW.","Explore Verbier","location.html"],
  ["sky","Upper Valley","AT HOME IN THE ALPS.","Explore the chalets","residences.html"],
  ["dining","The Collection","NATURAL INTERIORS.","View the gallery","gallery.html"]
];

function scene(stop,i) {
  const [x,y] = stop.focus;
  const attr = `data-title="${stop.name}" data-floor="${stop.level}" data-note="${stop.note||""}" data-caption="${stop.caption||""}"`;
  return `<figure class="scene scene-${stop.image}" id="${stop.id}" ${attr} data-x="${x}" data-y="${y}" aria-hidden="true">
      ${photo(stop.image,{eager:i===0})}
    </figure>`;
}

function planSelector() {
  return `<dialog class="panel" id="plan-list" aria-labelledby="plans-label">
    <div class="panel-heading"><h2 id="plans-label">Floor plans</h2>
      <button data-close aria-label="Close">${icon("close")}</button>
    </div>
    <div class="options">
      ${homes.map(h=>`<a href="residences.html?plan=${h.id}#${h.id}">${h.name}<small>${h.beds} bedrooms · ${h.area} m²</small>${icon("plan")}</a>`).join("")}
    </div>
  </dialog>`;
}

export const homePage = {
  page:"index", title:"Alpine Chalets in Verbier",
  description:"Travel through QUPER in Verbier, from the fireside lounge to the roof terrace. Explore the chalets, compare floor plans and request a private viewing.",
  main: `<main id="main" class="journey" tabindex="-1">
    <div class="stage">
      <div class="scenery">
        ${stops.map(scene).join("\n")}
        <img id="alternate" alt="" hidden>
        <div class="light-beam"></div>
      </div>
      <div class="stage-shade"></div>
      <div class="opener">
        <div class="hero-copy">
          <p class="kicker">Upper Valley</p>
          <h1>AT HOME IN THE ALPS.</h1>
        </div>
        <div class="hero-dots" role="group" aria-label="Featured views">
          ${alternates.map(([image,kicker,headline,action,url],i)=>`<button type="button" data-cover="${image}" data-kicker="${kicker}" data-headline="${headline}" data-action="${action}" data-url="${url}" aria-label="${photos[image][0]}" aria-pressed="${i===1}"></button>`).join("")}
        </div>
        <a href="residences.html" class="explore">Explore the chalets</a>
      </div>
      <div class="callouts">
        ${stops.map(({tags=[]},i)=>tags.map(([x,y,label,url])=>`<a class="pin" data-stop="${i}" data-x="${x}" data-y="${y}" href="${url}" hidden><span>${label}</span></a>`).join("")).join("")}
      </div>
      <div class="altitude">
        <span class="rail-cap">02</span>
        <span class="rail-track"></span>
        <span class="rail-name">Altitude</span>
        <span class="rail-marker"></span>
        <span class="rail-current">01</span>
        <span class="rail-fact" hidden>194 m²<small>Interior</small></span>
        <input type="range" id="altitude" min="0" max="${stops.length-1}" step="1" value="0" aria-label="Altitude" aria-valuetext="The valley">
      </div>
      <div class="floor">
        <p class="zone">Valley level</p>
        <p class="level"><span></span><b></b></p>
      </div>
      <div class="note" hidden>${icon("chevron")}<span></span></div>
      <nav class="story-nav" aria-label="Tour stops" hidden>
        ${stops.slice(1,-1).map(({name},i)=>`<button type="button" data-jump="${i+1}" aria-label="${name}"></button>`).join("")}
      </nav>
      <div class="clock" hidden>
        <p class="clock-caption"></p>
        <div class="clock-scale">
          <span>16:00</span><span>17:30</span><span>19:00</span><span>20:30</span>
          <i></i><div class="clock-time"></div>
          <input type="range" id="hours" aria-label="Time of day" min="0" max="270" value="0">
        </div>
      </div>
      <div class="finale" hidden>
        <div class="hero-copy">
          <p class="kicker">Summit Level</p>
          <h2>YOUR PLACE<br>ON THE RIDGE.</h2>
          <p class="closing-copy">Eighteen private chalets overlooking the Val de Bagnes.</p>
          <a class="private" href="viewing.html">Book a private viewing</a>
        </div>
        <div class="finish-actions"><a href="residences.html">Explore the chalets</a><button type="button" id="replay">Virtual tour</button></div>
      </div>
      <button type="button" class="plans-button" aria-label="Floor plans" aria-haspopup="dialog" data-open="plan-list"><i></i><i></i><i></i></button>
      <button type="button" class="playback pause" hidden aria-label="Pause tour">${icon("pause")}</button>
      <button type="button" class="playback resume" hidden aria-label="Resume tour">${icon("play")}</button>
      <p role="status" class="visually-hidden" id="tour-status"></p>
    </div>
    ${planSelector()}
  </main>`
};
