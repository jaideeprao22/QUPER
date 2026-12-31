import {photo, icon, button, number, esc} from "./ui.mjs";
import {close} from "./layout.mjs";

export function route() {
  return [
    {id:"tower",image:"skyline",title:"Research tower",floor:0,focus:[73,78]},
    {id:"entrance",image:"entrance",title:"Main entrance",floor:0,focus:[50,60],
      tag:"Enter the lab",pin:[50,64]},
    {id:"quantum",image:"quantum-hall",floor:1,title:"Quantum computer room",focus:[50,52],
      tag:"Dilution refrigerator",pin:[56,48],area:"systems",detail:"cryostat",
      note:"The gold plates are the stages of a dilution refrigerator. Each one intercepts heat from the wiring. The superconducting processor sits at the coldest stage, near the bottom."},
    {id:"processor",image:"processors",floor:12,title:"Processor room",focus:[47.5,50],
      tag:"Processor die",pin:[47.5,50],area:"processors",detail:"processor",
      note:"The patterned metal on a chip forms the circuit. Fine wire bonds connect its edges to the package, carrying control signals in and measurement signals back out."},
    {id:"cooling",image:"cooling",floor:24,title:"Cooling room",focus:[48,54],
      tag:"Helium circuit",pin:[37,54],area:"cooling",detail:"cooling",
      note:"Cryogenic systems remove heat in stages. In the refrigerator, a mixture of two helium isotopes cools the processor to a fraction of a degree above absolute zero."},
    {id:"photonics",image:"optics",floor:36,title:"Photonics lab",focus:[51,56],
      tag:"Optical bench",pin:[52.5,54],area:"photonics",detail:"photons",
      note:"The optical bench holds lenses, mirrors and beam splitters in alignment. Researchers vary the path that light takes and measure how often photons arrive together."},
    {id:"control",image:"operations",floor:48,title:"Control room",focus:[42,52],
      tag:"Pulse monitoring",pin:[36,48],area:"control",detail:"operations",
      note:"Control software translates circuit operations into timed pulses. The team looks for drift in the response and checks whether a fresh calibration is needed."},
    {id:"crown",image:"night",title:"Tower crown",floor:60,focus:[70,46]}
  ];
}

export function tour(ctx) {
  const {url,navigation,name}=ctx;
  const steps=route();
  const scenes = steps.map(({id,image,focus,title,floor},i)=>`<figure id="${id}" class="scene" data-title="${title}" data-floor="${floor}" data-x="${focus[0]}" data-y="${focus[1]}" ${i?"hidden":""}>
    ${i===0?'<picture><source media="(max-aspect-ratio: 1/1)" srcset="assets/images/vertical.webp">'+photo(image,"",true)+'</picture>':photo(image)}
  </figure>`).join("\n");
  const pins=steps.map(({tag,id,pin},i)=>pin?`<button type="button" hidden class="tag" data-index="${i}" data-x="${pin[0]}" data-y="${pin[1]}" ${i===1?'data-go="2"':`data-open="detail-${id}" aria-haspopup="dialog"`}>
    <span>${esc(tag)} ${icon(i===1?"arrow":"plus")}</span><i></i>
  </button>`:"").join("\n");
  const details=steps.filter(s=>s.detail).map(s=>`<dialog class="equipment" id="detail-${s.id}" aria-labelledby="label-${s.id}">
      <div class="detail-photo">${photo(s.detail)}${close()}</div>
      <div class="detail-text"><p class="eyebrow">${s.title}</p><h2 id="label-${s.id}">${s.tag}</h2>
      <p>${s.note}</p>
      ${button(url("studies"),"Related studies")}</div>
    </dialog>`).join("\n");
  const floorName = n=>n===0?"Ground floor":"Level "+number(n);
  const guide=`<dialog id="directory" class="directory" aria-labelledby="guide-title">
    <div class="panel-head"><h2 id="guide-title">Tower directory</h2>${close()}</div>
    <div class="levels">${steps.map(({image,title,floor},i)=>`<button type="button" data-go="${i}">${photo(image)}
      <span><small>${i?floorName(floor):"Outside"}</small>${title}</span>${icon("arrow")}</button>`).join("")}</div>
    <button class="button dark" type="button" data-play>${icon("play")}Play full tour</button>
  </dialog>`;
  const cues=steps.map(({area,title,floor},i)=>area||i===1?`<div class="room" data-room="${i}" hidden>
    <div class="room-title"><p class="eyebrow">${floorName(floor)}</p><h2>${title}</h2></div>
    ${area?`<a class="room-link" href="${url("studies")}">Related studies${icon("diagonal")}</a>`:`<button type="button" class="room-link" data-go="2">Step inside ${icon("arrow")}</button>`}</div>`:"").join("\n");
  const rail=`<div class="rail" role="group" aria-label="Tour stops">
    <div class="rail-line" aria-hidden="true"><i></i></div>
    ${steps.map(({title},i)=>`<button type="button" data-go="${i}" aria-label="${number(i+1)} · ${title}"${!i?' aria-current="step"':""}>
       <span>${number(i+1)}</span><b></b><small>${title}</small>
    </button>`).join("")}
    <input type="range" id="altitude" value="0" min="0" max="${steps.length-1}" step="1" aria-label="Tower level">
  </div>`;
  return {
    page:"index", script:"tour", title:name,
    description:"Explore a quantum computing tower from the entrance to the control room. Browse patient-health studies or suggest a paper.",
    main:`<main id="main" class="journey" tabindex="-1">
    <div class="stage">
      <div class="scenery" aria-hidden="true">
        ${scenes}
        <div class="cut" hidden><div class="slab"><div class="deck"></div><div class="soffit"><i></i><i></i><i></i></div><div class="edge"></div></div></div>
      </div>
      <div class="shade"></div>
      <div class="opener">
        <div class="hero-copy">
          <h1 aria-label="${name}">Quantum Computer<br><em>Studies Register</em></h1>
          <p class="registry-intro">Quantum Unified Patient Evidence Registry. A yearly public list of patient-health studies run on real quantum computers.</p>
          <div class="hero-actions">${button(url("studies"), "Browse studies","outline")}
            <button class="watch" type="button" data-play><span>${icon("play")}</span>Play tour</button>
          </div>
        </div>
        <button type="button" class="enter" data-go="1">${icon("down")}<span>Scroll to enter</span></button>
      </div>
      <div class="tags">${pins}</div>
      ${cues}
      <div class="finale" hidden>
        <div class="hero-copy"><p class="eyebrow">Study suggestions</p>
        <h2>Suggest<br><em>a study</em></h2>
        <div class="hero-actions">${button(url("register"),navigation.register,"lavender","diagonal")}
          <button type="button" class="watch" data-play><span>${icon("replay")}</span>Replay tour</button>
        </div></div>
      </div>
      ${rail}
      <div class="travel" hidden><button type="button" class="circle" data-move="-1" aria-label="Previous stop">${icon("back")}</button>
        <span><b>01</b> / ${number(steps.length)}</span>
        <button type="button" class="circle" data-move="1" aria-label="Next stop">${icon("arrow")}</button>
      </div>
      <button type="button" class="directory-trigger" data-open="directory" aria-haspopup="dialog" aria-label="Floors · Tower directory">
        <span>Floors</span><i>${icon("layers")}</i>
      </button>
      <button type="button" class="playback pause" hidden aria-label="Pause tour">${icon("pause")}</button>
      <button type="button" class="playback resume" hidden aria-label="Resume tour">${icon("play")}</button>
      <p id="tour-status" role="status" class="visually-hidden"></p>
    </div>
    ${guide}
    ${details}
  </main>`
  };
}
