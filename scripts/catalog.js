// Values are language neutral. Sample text is localized, submitted text stays
// in its original language. This module runs in the build, server and browser.
export function vocabulary(fr = false) {
  const t = (en, french) => fr ? french : en;
  const topics = [
    ["systems", "quantum-hall", "quantum", t("Quantum systems","Systèmes quantiques"),
      t("How do we keep many qubits working together? Follow experiments on coherence, readout and the way a qubit interacts with its neighbours.",
        "Comment faire fonctionner de nombreux qubits ensemble ? Suivez les expériences sur la cohérence, la lecture et les interactions entre qubits voisins.")],
    ["processors", "processor", "processor", t("Quantum processors","Processeurs quantiques"),
      t("Look inside the chip. These studies compare materials, chip layouts and the electrical connections between individual devices.",
        "Au cœur de la puce, ces études comparent les matériaux, les circuits et les connexions électriques entre les composants.")],
    ["cooling", "cooling", "cooling", t("Cryogenics","Cryogénie"),
      t("Explore how researchers cool superconducting devices, measure heat leaks and keep sensitive equipment isolated from vibration.",
        "Découvrez comment les équipes refroidissent les composants supraconducteurs, mesurent les fuites thermiques et réduisent les vibrations.")],
    ["photonics", "photons", "photonics", t("Quantum photonics","Photonique quantique"),
      t("Trace single photons from source to detector. The studies here examine optical circuits, interference and light collection.",
        "Suivez les photons de la source au détecteur. Ces travaux examinent les circuits optiques, les interférences et la collecte de lumière.")],
    ["control", "operations", "control", t("Control & software","Pilotage et logiciels"),
      t("See how researchers schedule operations, calibrate hardware and build software for running repeatable quantum experiments.",
        "Découvrez comment les équipes planifient les opérations, étalonnent les appareils et conçoivent des logiciels pour reproduire les expériences.")]
  ].map(([id, image, scene, name, description]) => ({id, image, scene, name, description}));
  const areas = Object.fromEntries(topics.map(t => [t.id, t.name]));
  const statuses = {
    planned:t("Planned","Prévue"), active:t("In progress","En cours"), completed:t("Completed","Terminée")
  };
  const methods = {
    experiment:t("Experimental","Expérimentale"), theory:t("Theoretical","Théorique"),
    computation:t("Computational","Numérique"), review:t("Literature review","Revue de littérature")
  };
  return {t, topics, areas, statuses, methods};
}

export const fields = {title:180, area:30, status:30, method:30, summary:3000,
  lead:100, institution:150, started:10, keywords:180, doi:180};

export function checkStudy(data, fr=false) {
  const {t, areas, statuses, methods} = vocabulary(fr);
  const clean = {};
  const errors = {};
  for (const [field,max] of Object.entries(fields)) {
    const raw = data?.[field];
    const text = typeof raw==="string" ? raw.trim() : "";
    clean[field] = field==="summary" ? text.replace(/\r\n?/g,"\n") : text.replace(/\s+/gu," ");
    if (clean[field].length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(clean[field])) {
      errors[field] = t("Enter valid text up to "+max+" characters.","Saisissez un texte valide de "+max+" caractères maximum.");
    } else if (!clean[field] && !["keywords","doi"].includes(field)) {
      errors[field] = t("This field is required.","Ce champ est obligatoire.");
    }
  }
  for (const [field, choices] of Object.entries({area:areas, status:statuses, method:methods})) {
    if (!Object.hasOwn(choices, clean[field])) errors[field]=t("Choose an option.","Choisissez une option.");
  }
  if (clean.title.length < 5) errors.title=t("Use at least 5 characters.","Saisissez au moins 5 caractères.");
  if (clean.summary.length < 30) errors.summary=t("Describe your research in at least 30 characters.","Décrivez votre recherche en au moins 30 caractères.");
  const date = new Date(clean.started);
  if (!/^(19|20|21)\d\d-\d\d-\d\d$/.test(clean.started) ||
      !Number.isFinite(+date) || date.toISOString().slice(0,10)!==clean.started) {
    errors.started=t("Enter a valid study start date.","Indiquez une date de début valide.");
  } else if (clean.status==="completed" && clean.started > new Date().toISOString().slice(0,10)) {
    errors.started=t("A completed study must have started by today.","Une étude terminée ne peut pas commencer dans le futur.");
  }
  clean.doi = clean.doi.replace(/^https?:\/\/(?:dx\.)?doi\.org\//i,"").replace(/^doi:\s*/i,"");
  if (clean.doi && !/^10\.\d{4,9}\/[^\s<>"\\]+$/i.test(clean.doi)) {
    errors.doi=t("Check the DOI, for example 10.1234/paper.1.","Vérifiez le DOI, par exemple 10.1234/paper.1.");
  }
  return {clean, errors};
}

export function examples(fr=false) {
  const {t}=vocabulary(fr);
  // Each record and institution is fictional. Keep identifiers stable for
  // bookmarks, exported references and direct links.
  const records=[
    ["0015","systems","active","experiment","Mira Sen","Meridian Quantum Institute","2026-12-08","2026-12-12","readout, resonators, qubits",
      t("Reading multiple qubits through a shared resonator","Lecture de plusieurs qubits dans un résonateur commun"),
      t("How many signals can share one readout line before they become difficult to distinguish? The team varies the spacing between readout frequencies and compares assignment errors for single and simultaneous measurements on the same chip.",
        "Combien de signaux peuvent partager une ligne avant de devenir difficiles à distinguer ? L’équipe fait varier l’écart entre les fréquences et compare les erreurs de lecture lors de mesures individuelles et simultanées sur la même puce.")],
    ["0014","processors","active","experiment","Luca Morel","Aster Microdevices Lab","2026-11-20","2026-12-03","silicon, interfaces, fabrication",
      t("Surface preparation and energy loss in silicon qubit chips","Préparation de surface et pertes d’énergie dans les puces en silicium"),
      t("Two sets of resonators share a wafer layout but use different surface treatments. Measurements across repeated cool-downs will help separate variation between chips from the effect of surface preparation.",
        "Deux séries de résonateurs partagent la même géométrie mais reçoivent des traitements de surface différents. Les mesures répétées à froid permettront de distinguer l’effet de la préparation de la variabilité entre puces.")],
    ["0013","cooling","planned","experiment","Elise Nordin","Northfield Cryogenics Centre","2027-02-15","2026-11-17","cryostat, heat load, wiring",
      t("Heat flow along cryogenic control lines","Flux de chaleur dans les lignes de commande cryogéniques"),
      t("Control wiring also carries heat into a cryostat. This study will compare the heat arriving at each refrigerator stage for three cable assemblies, recording signal loss alongside the thermal measurements.",
        "Les câbles de commande transportent aussi de la chaleur dans le cryostat. Cette étude comparera la chaleur reçue par chaque étage pour trois jeux de câbles et mesurera les pertes de signal en parallèle.")],
    ["0012","photonics","completed","experiment","Noa Varela","Oriole Institute of Optics","2025-09-12","2026-10-24","photons, waveguides, interference",
      t("Photon interference on a glass waveguide array","Interférences de photons dans un réseau de guides en verre"),
      t("The team measured two-photon interference across a set of glass waveguides. The same photon source was connected to each pair of input ports to compare visibility across different optical paths.",
        "L’équipe a mesuré les interférences à deux photons dans des guides en verre. La même source a été reliée à chaque paire d’entrées pour comparer la visibilité selon le trajet optique.")],
    ["0011","control","active","computation","Theo Laurent","Juniper Computing Lab","2026-09-25","2026-10-01","scheduling, calibration, drift",
      t("Scheduling calibration around shared processor time","Planifier l’étalonnage d’un processeur partagé"),
      t("Experiments often compete with recalibration for time on the same machine. Using a common queue of test jobs, this study compares fixed calibration intervals with schedules triggered by measured drift.",
        "Les expériences et les étalonnages partagent le temps d’une même machine. Sur une file de tâches commune, l’étude compare des intervalles fixes à un calendrier déclenché par la dérive mesurée.")],
    ["0010","systems","planned","theory","Ada Chen","Meridian Quantum Institute","2027-01-10","2026-09-08","coupling, coherence, noise",
      t("Coherence in a pair of tunable qubits","Cohérence de deux qubits accordables"),
      t("A model of two neighbouring qubits will track the exchange of energy with a common environment. The analysis will compare independent and shared noise sources as the coupling strength changes.",
        "Un modèle de deux qubits voisins suivra les échanges d’énergie avec un environnement commun. L’analyse comparera les sources de bruit indépendantes et partagées selon l’intensité du couplage.")],
    ["0009","processors","completed","experiment","Kian Patel","Aster Microdevices Lab","2025-05-18","2026-08-22","packaging, interconnects, microwave",
      t("Microwave loss across chip-to-chip connections","Pertes micro-ondes entre deux puces"),
      t("Researchers compared several compact interconnects on otherwise identical test structures. They recorded transmission across a band of microwave frequencies before and after thermal cycling.",
        "Les chercheurs ont comparé plusieurs interconnexions compactes dans des structures d’essai identiques. Ils ont mesuré la transmission sur une bande de fréquences avant et après des cycles thermiques.")],
    ["0008","photonics","active","experiment","Léa Tran","Oriole Institute of Optics","2026-08-01","2026-08-09","photon source, collection, optics",
      t("Collecting light from individual emitters","Collecte de lumière à partir d’émetteurs individuels"),
      t("This project measures how small changes in lens alignment affect the number of photons collected from a single emitter. The team repeats the scan after realignment to quantify day-to-day variation.",
        "Ce projet mesure l’effet de légers décalages de lentilles sur le nombre de photons collectés à partir d’un émetteur unique. L’équipe répète le balayage après réalignement pour quantifier les variations quotidiennes.")],
    ["0007","cooling","completed","review","Mika Rossi","Northfield Cryogenics Centre","2025-11-05","2026-07-05","thermometry, dilution refrigerator",
      t("Comparing millikelvin thermometry across laboratories","Comparaison de la thermométrie au millikelvin entre laboratoires"),
      t("A review of reported temperature measurements in dilution refrigerators tracked where each sensor was mounted. It distinguished temperatures measured at the chip from readings taken at a cooling stage.",
        "Cette revue des températures publiées pour des réfrigérateurs à dilution a examiné la position des capteurs. Elle distingue les mesures sur la puce des relevés effectués sur un étage de refroidissement.")],
    ["0006","control","planned","computation","Imani Bell","Juniper Computing Lab","2027-03-06","2026-06-12","circuits, compilation, gates",
      t("Compiling circuits for different qubit layouts","Compilation de circuits pour différents réseaux de qubits"),
      t("The team will map a fixed set of short circuits onto three device layouts. It will report changes in circuit depth and the number of extra operations needed to move information between distant qubits.",
        "L’équipe adaptera un ensemble de circuits courts à trois architectures. Elle relèvera la profondeur des circuits et les opérations nécessaires pour déplacer l’information entre qubits éloignés.")],
    ["0005","systems","completed","experiment","Jonas West","Tern Research Collective","2025-02-20","2026-05-16","relaxation, stability, qubits",
      t("Day-to-day stability of qubit lifetimes","Stabilité quotidienne de la durée de vie des qubits"),
      t("Repeated measurements followed the relaxation time of a small qubit array for twelve weeks. The team logged interruptions and maintenance intervals to distinguish long-term trends from short changes.",
        "Des mesures répétées ont suivi le temps de relaxation d’un petit réseau de qubits pendant douze semaines. Les interruptions et les opérations de maintenance ont été consignées pour distinguer les tendances durables des variations brèves.")],
    ["0004","processors","planned","computation","Aya Blake","Aster Microdevices Lab","2027-01-24","2026-04-03","resonators, design, geometry",
      t("Spacing resonators on a compact processor","Espacement des résonateurs sur un processeur compact"),
      t("A series of electromagnetic models will compare resonator spacing on chips of a fixed size. The study will examine how much the intended frequencies shift as neighbouring structures move closer together.",
        "Une série de modèles électromagnétiques comparera l’espacement des résonateurs sur des puces de taille fixe. L’étude mesurera le décalage des fréquences lorsque les structures voisines se rapprochent.")],
    ["0003","photonics","planned","theory","Sara Imani","Tern Research Collective","2027-02-02","2026-03-19","optical delay, pulses, photons",
      t("Matching the arrival times of single photons","Synchronisation de l’arrivée de photons uniques"),
      t("A timing model will describe photons travelling through two optical paths of different lengths. The team will estimate how changes in pulse shape affect the overlap at a beam splitter.",
        "Un modèle temporel décrira des photons parcourant deux trajets optiques de longueurs différentes. L’équipe estimera l’effet de la forme des impulsions sur leur recouvrement au niveau d’une lame séparatrice.")],
    ["0002","cooling","active","experiment","Hana Singh","Northfield Cryogenics Centre","2026-02-15","2026-02-18","mechanical isolation, vibration",
      t("Vibration at the coldest stage of a refrigerator","Vibrations à l’étage le plus froid d’un réfrigérateur"),
      t("Motion sensors record the response of a cold plate while the refrigerator runs. This study compares two mounting designs using the same sensor locations and a common measurement schedule.",
        "Des capteurs enregistrent le mouvement d’une plaque froide pendant le fonctionnement du réfrigérateur. L’étude compare deux montages avec les mêmes positions de capteurs et un protocole de mesure commun.")],
    ["0001","control","completed","review","Owen Dale","Juniper Computing Lab","2025-01-09","2026-01-14","reproducibility, metadata, reporting",
      t("What makes a quantum experiment repeatable?","Comment reproduire une expérience quantique ?"),
      t("The review examined how experimental papers describe device settings, calibration dates and software versions. It recorded which details were available in the paper and which required a separate data archive.",
        "Cette revue a examiné la description des appareils, des dates d’étalonnage et des versions logicielles dans les publications. Elle a relevé les précisions disponibles dans le texte ou dans un dépôt de données distinct.")]
  ];
  return records.map(([n,area,status,method,lead,institution,started,day,keywords,title,summary]) =>
    ({id:"QP-2026-"+n, area, status, method, lead, institution, started, keywords, title, summary, doi:"",
      created:day+"T10:00:00.000Z",updated:day+"T10:00:00.000Z",version:1,example:true}));
}
