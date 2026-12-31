import {photo, icon, button, number, esc} from "./ui.mjs";
import {close} from "./layout.mjs";

export function route({t}) {
  return [
    {id:"tower",image:"skyline",title:t("Research tower","Tour de recherche"),floor:0,focus:[73,78]},
    {id:"entrance",image:"entrance",title:t("Main entrance","Entrée principale"),floor:0,focus:[50,60],
      tag:t("Enter the lab","Entrer dans la salle"),pin:[50,64]},
    {id:"quantum",image:"quantum-hall",floor:1,title:t("Quantum computer room","Salle de calcul quantique"),focus:[50,52],
      tag:t("Dilution refrigerator","Réfrigérateur à dilution"),pin:[56,48],area:"systems",detail:"cryostat",
      note:t("The gold plates are the stages of a dilution refrigerator. Each one intercepts heat from the wiring. The superconducting processor sits at the coldest stage, near the bottom.",
        "Les plateaux dorés sont les étages du réfrigérateur à dilution. Chacun intercepte la chaleur des câbles. Le processeur supraconducteur se trouve sur l’étage le plus froid, en bas.")},
    {id:"processor",image:"processors",floor:12,title:t("Processor room","Salle des processeurs"),focus:[47.5,50],
      tag:t("Processor die","Puce quantique"),pin:[47.5,50],area:"processors",detail:"processor",
      note:t("The patterned metal on a chip forms the circuit. Fine wire bonds connect its edges to the package, carrying control signals in and measurement signals back out.",
        "Le métal déposé sur la puce forme le circuit. Des fils très fins relient ses bords au boîtier pour transmettre les signaux de commande et de mesure.")},
    {id:"cooling",image:"cooling",floor:24,title:t("Cooling room","Salle de refroidissement"),focus:[48,54],
      tag:t("Helium circuit","Circuit d’hélium"),pin:[37,54],area:"cooling",detail:"cooling",
      note:t("Cryogenic systems remove heat in stages. In the refrigerator, a mixture of two helium isotopes cools the processor to a fraction of a degree above absolute zero.",
        "Le système cryogénique extrait la chaleur par étapes. Dans le réfrigérateur, le mélange de deux isotopes de l’hélium refroidit le processeur à une fraction de degré au-dessus du zéro absolu.")},
    {id:"photonics",image:"optics",floor:36,title:t("Photonics lab","Laboratoire de photonique"),focus:[51,56],
      tag:t("Optical bench","Banc optique"),pin:[52.5,54],area:"photonics",detail:"photons",
      note:t("The optical bench holds lenses, mirrors and beam splitters in alignment. Researchers vary the path that light takes and measure how often photons arrive together.",
        "Le banc optique maintient les lentilles, miroirs et lames séparatrices alignés. Les chercheurs modifient les trajets lumineux et mesurent la fréquence des arrivées simultanées de photons.")},
    {id:"control",image:"operations",floor:48,title:t("Control room","Salle de contrôle"),focus:[42,52],
      tag:t("Pulse monitoring","Suivi des impulsions"),pin:[36,48],area:"control",detail:"operations",
      note:t("Control software translates circuit operations into timed pulses. The team looks for drift in the response and checks whether a fresh calibration is needed.",
        "Les logiciels de commande traduisent les opérations en impulsions synchronisées. L’équipe surveille les dérives de la réponse pour déterminer si un nouvel étalonnage est nécessaire.")},
    {id:"crown",image:"night",title:t("Tower crown","Sommet de la tour"),floor:60,focus:[70,46]}
  ];
}

export function tour(ctx) {
  const {t,url,fr,navigation,areas,name}=ctx;
  const steps=route(ctx);
  const scenes = steps.map(({id,image,focus,title,floor},i)=>`<figure id="${id}" class="scene" data-title="${title}" data-floor="${floor}" data-x="${focus[0]}" data-y="${focus[1]}" ${i?"hidden":""}>
    ${i===0?'<picture><source media="(max-aspect-ratio: 1/1)" srcset="assets/images/vertical.webp">'+photo(image,"",true)+'</picture>':photo(image)}
  </figure>`).join("\n");
  const pins=steps.map(({tag,id,pin},i)=>pin?`<button type="button" hidden class="tag" data-index="${i}" data-x="${pin[0]}" data-y="${pin[1]}" ${i===1?'data-go="2"':`data-open="detail-${id}" aria-haspopup="dialog"`}>
    <span>${esc(tag)} ${icon(i===1?"arrow":"plus")}</span><i></i>
  </button>`:"").join("\n");
  const details=steps.filter(s=>s.detail).map(s=>`<dialog class="equipment" id="detail-${s.id}" aria-labelledby="label-${s.id}">
      <div class="detail-photo">${photo(s.detail)}${close(t)}</div>
      <div class="detail-text"><p class="eyebrow">${s.title}</p><h2 id="label-${s.id}">${s.tag}</h2>
      <p>${s.note}</p>
      ${button(url("studies")+"?area="+s.area,t("Related studies","Études associées"))}</div>
    </dialog>`).join("\n");
  const floorName = n=>n===0?t("Ground floor","Rez-de-chaussée"):t("Level ","Niveau ")+number(n);
  const guide=`<dialog id="directory" class="directory" aria-labelledby="guide-title">
    <div class="panel-head"><h2 id="guide-title">${t("Tower directory","Les étages")}</h2>${close(t)}</div>
    <div class="levels">${steps.map(({image,title,floor},i)=>`<button type="button" data-go="${i}">${photo(image)}
      <span><small>${i?floorName(floor):t("Outside","Extérieur")}</small>${title}</span>${icon("arrow")}</button>`).join("")}</div>
    <button class="button dark" type="button" data-play>${icon("play")}${t("Play full tour","Visite complète")}</button>
  </dialog>`;
  const cues=steps.map(({area,title,floor},i)=>area||i===1?`<div class="room" data-room="${i}" hidden>
    <div class="room-title"><p class="eyebrow">${floorName(floor)}</p><h2>${title}</h2></div>
    ${area?`<a class="room-link" href="${url("studies")}?area=${area}">${fr && area==="processors"?"Processeurs":areas[area]}${icon("diagonal")}</a>`:`<button type="button" class="room-link" data-go="2">${t("Step inside","Entrer")} ${icon("arrow")}</button>`}</div>`:"").join("\n");
  const rail=`<div class="rail" role="group" aria-label="${t("Tour stops","Étapes de la visite")}">
    <div class="rail-line" aria-hidden="true"><i></i></div>
    ${steps.map(({title},i)=>`<button type="button" data-go="${i}" aria-label="${number(i+1)} · ${title}"${!i?' aria-current="step"':""}>
       <span>${number(i+1)}</span><b></b><small>${title}</small>
    </button>`).join("")}
    <input type="range" id="altitude" value="0" min="0" max="${steps.length-1}" step="1" aria-label="${t("Tower level","Étage")}">
  </div>`;
  return {
    page:"index", script:"tour", title:name,
    description:t("Explore a quantum computing tower from the entrance to the control room. Browse registered studies or list your own research.",
      "Visitez une tour d’informatique quantique, de l’entrée à la salle de contrôle. Parcourez les études ou inscrivez votre recherche."),
    main:`<main id="main" class="journey" tabindex="-1">
    <div class="stage">
      <div class="scenery" aria-hidden="true">
        ${scenes}
        <div class="cut" hidden><div class="slab"><div class="deck"></div><div class="soffit"><i></i><i></i><i></i></div><div class="edge"></div></div></div>
      </div>
      <div class="shade"></div>
      <div class="opener">
        <div class="hero-copy">
          <h1 aria-label="${name}">${fr?"Registre des études<br>en informatique<br><em>quantique</em>":"Quantum Computer<br><em>Studies Register</em>"}</h1>
          <div class="hero-actions">${button(url("studies"), t("Browse studies","Voir les études"),"outline")}
            <button class="watch" type="button" data-play><span>${icon("play")}</span>${t("Play tour","Visite guidée")}</button>
          </div>
        </div>
        <button type="button" class="enter" data-go="1">${icon("down")}<span>${t("Scroll to enter","Défiler pour entrer")}</span></button>
      </div>
      <div class="tags">${pins}</div>
      ${cues}
      <div class="finale" hidden>
        <div class="hero-copy"><p class="eyebrow">${t("For researchers","Pour les chercheurs")}</p>
        <h2>${t("Register<br><em>your study</em>","Inscrivez<br><em>votre étude</em>")}</h2>
        <div class="hero-actions">${button(url("register"),navigation.register,"lavender","diagonal")}
          <button type="button" class="watch" data-play><span>${icon("replay")}</span>${t("Replay tour","Revoir la visite")}</button>
        </div></div>
      </div>
      ${rail}
      <div class="travel" hidden><button type="button" class="circle" data-move="-1" aria-label="${t("Previous stop","Étape précédente")}">${icon("back")}</button>
        <span><b>01</b> / ${number(steps.length)}</span>
        <button type="button" class="circle" data-move="1" aria-label="${t("Next stop","Étape suivante")}">${icon("arrow")}</button>
      </div>
      <button type="button" class="directory-trigger" data-open="directory" aria-haspopup="dialog" aria-label="${t("Floors · Tower directory","Étages de la tour")}">
        <span>${t("Floors","Étages")}</span><i>${icon("layers")}</i>
      </button>
      <button type="button" class="playback pause" hidden aria-label="${t("Pause tour","Suspendre la visite")}">${icon("pause")}</button>
      <button type="button" class="playback resume" hidden aria-label="${t("Resume tour","Reprendre la visite")}">${icon("play")}</button>
      <p id="tour-status" role="status" class="visually-hidden"></p>
    </div>
    ${guide}
    ${details}
  </main>`
  };
}
