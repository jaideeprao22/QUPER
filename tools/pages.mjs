import {icon, button, photo, number} from "./ui.mjs";
import {cover, invite, panel} from "./layout.mjs";
import {route} from "./tour.mjs";

export const options = values=>Object.entries(values).map(([id,label])=>`<option value="${id}">${label}</option>`).join("");

function indexPage(ctx) {
  const {t,url,areas,statuses}=ctx;
  const title=t("Study register","Registre des études");
  return {page:"studies",title,script:"studies",
    description:t("Find quantum computing studies by title, researcher, institution, research area or status. Save records and export your results.",
      "Trouvez des études par titre, chercheur, institut, domaine ou état. Enregistrez les fiches et exportez les résultats."),
    main:`<main id="main">
      ${cover(ctx,"processor",t("Quantum computing","Informatique quantique"),title)}
      <div class="listing page-block">
        <noscript>${t("Enable JavaScript to search the register.","Activez JavaScript pour consulter le registre.")}</noscript>
        <nav class="views" aria-label="${t("Collections","Collections")}">
          <a href="${url("studies")}" data-view="all">${t("All studies","Toutes les études")}</a>
          <a href="${url("studies")}?saved=1" data-view="saved">${t("Saved","Favoris")} <span id="saved-number"></span></a>
          <a href="${url("studies")}?mine=1" data-view="mine">${t("My studies","Mes études")}</a>
        </nav>
        <p class="notice" id="mode" hidden></p>
        <form class="filters" id="filters" role="search">
          <label class="field find"><span>${t("Search","Rechercher")}</span>
             <span class="input-wrap">${icon("search")}<input type="search" name="q" autocomplete="off" placeholder="${t("Title, researcher, institution or ID","Titre, chercheur, institut ou identifiant")}"></span>
          </label>
          <label class="field"><span>${t("Research area","Domaine")}</span><span class="select"><select name="area"><option value="">${t("All areas","Tous les domaines")}</option>${options(areas)}</select>${icon("chevron")}</span></label>
          <label class="field"><span>${t("Status","État")}</span><span class="select"><select name="status"><option value="">${t("All statuses","Tous les états")}</option>${options(statuses)}</select>${icon("chevron")}</span></label>
          <label class="field"><span>${t("Sort by","Trier par")}</span><span class="select"><select name="sort">
            <option value="latest">${t("Newest first","Plus récentes")}</option><option value="earliest">${t("Oldest first","Plus anciennes")}</option>
            <option value="title">${t("Title A–Z","Titre A–Z")}</option>
          </select>${icon("chevron")}</span></label>
        </form>
        <div class="result-info">
          <p role="status" id="results-count">${t("Loading studies…","Chargement des études…")}</p>
          <button id="reset" type="button" hidden>${t("Clear filters","Réinitialiser")}</button>
          <button class="text-link" id="export" type="button" disabled>${icon("download")}${t("Export CSV","Exporter en CSV")}</button>
        </div>
        <div id="results"></div>
        <nav id="pagination" aria-label="Pages"></nav>
        <template id="entry">
          <article class="entry">
            <div class="entry-meta"><span class="study-id"></span><span class="status"></span></div>
            <div class="entry-body"><p class="subject"></p><h2><a class="study-title"></a></h2><p class="byline"></p></div>
            <time></time>
            <button type="button" class="save circle" data-save="">${icon("save")}</button>
          </article>
        </template>
      </div>
    </main>`};
}

function studyPage(ctx) {
  const {t,url}=ctx;
  return {page:"study",script:"record",title:t("Study record","Fiche de l’étude"),
    description:t("Read a study summary, look up the team and cite the record.","Consultez le résumé, l’équipe et la référence d’une étude."),
    main:`<main id="main" class="record page-block">
      <a class="text-link" id="back-list" href="${url("studies")}">${icon("back")} ${t("Study register","Registre des études")}</a>
      <div id="waiting" role="status"><h1>${t("Study record","Fiche de l’étude")}</h1><p>${t("Loading…","Chargement…")}</p></div>
      <noscript>${t("Enable JavaScript to load this record.","Activez JavaScript pour charger cette fiche.")}</noscript>
      <article hidden id="record">
        <div class="identity"><span class="study-id"></span><span class="status"></span><span class="origin"></span></div>
        <h1></h1><p class="byline"></p>
        <div class="record-actions">
          <button class="text-link save" data-save="">${icon("save")}<span>${t("Save study","Enregistrer")}</span></button>
          <button class="text-link" id="copy-link">${icon("copy")} ${t("Copy link","Copier le lien")}</button>
          <button class="text-link" data-open="citation" aria-haspopup="dialog">${icon("cite")} ${t("Cite study","Citer")}</button>
          <a class="text-link" id="edit-study" hidden>${icon("diagonal")} ${t("Edit study","Modifier")}</a>
          <button id="withdraw" class="text-link" data-open="withdrawal" aria-haspopup="dialog" hidden>${t("Withdraw","Retirer")}</button>
          <span class="feedback" id="copy-feedback" role="status"></span>
        </div>
        <div class="record-layout">
          <div class="abstract"><h2>${t("Study summary","Résumé de l’étude")}</h2><p id="summary"></p>
            <div id="keywords" hidden><h3>${t("Keywords","Mots-clés")}</h3><div></div></div>
            <a class="line-link" hidden id="doi" target="_blank" rel="noopener noreferrer"><span></span>${icon("diagonal")}</a>
          </div>
          <aside class="metadata">
            <dl>${[
              ["area",t("Research area","Domaine")],["method",t("Method","Méthode")],["started",t("Start date","Date de début")],
              ["created",t("Registered","Inscription")],["updated",t("Last updated","Mise à jour")],["version","Version"]
            ].map(([key,label])=>`<div><dt>${label}</dt><dd id="meta-${key}"></dd></div>`).join("")}</dl>
            <a id="visit-room"><img alt=""><span>${t("Visit the lab","Visiter la salle")} ${icon("diagonal")}</span></a>
          </aside>
        </div>
        <section class="related"><h2>${t("Related studies","Études associées")}</h2><div></div></section>
      </article>
      ${panel("citation",t("Cite this study","Citer cette étude"),`<p id="reference"></p>
        <div class="actions"><button class="button dark" id="copy-citation">${t("Copy citation","Copier")}${icon("copy")}</button>
        <a class="button outline" id="bib" download>BibTeX ${icon("download")}</a></div><p class="feedback" id="citation-note" role="status"></p>`,t)}
      ${panel("withdrawal",t("Withdraw this study?","Retirer cette étude ?"),`<p>${t("The study will be removed from the demo register. Its direct link will stop working. This action cannot be undone.",
        "L’étude sera retirée du registre de démonstration et son lien direct sera désactivé. Cette action est définitive.")}</p>
        <div class="actions"><button class="button dark" id="remove">${t("Withdraw study","Retirer l’étude")}</button><button class="text-link" id="cancel">${t("Cancel","Annuler")}</button></div>
        <p class="error" role="alert" hidden></p>`,t)}
    </main>`};
}

function areaPage(ctx) {
  const {t,url,topics,navigation}=ctx;
  return {page:"areas",title:navigation.areas,description:t("Explore five areas of quantum computing research, from superconducting processors to photonics.",
    "Découvrez cinq domaines de la recherche quantique, des processeurs supraconducteurs à la photonique."),
    main:`<main id="main">
      ${cover(ctx,"photons",t("Inside the tower","Dans la tour"),navigation.areas)}
      <div class="topics page-block">
        ${topics.map(({id,name,description,scene},i)=>{
          const room=route(ctx).find(stop=>stop.id===scene);
          return `<section class="topic" id="${id}">
            <a href="${url()}#${scene}" class="topic-image" aria-label="${room.title}">${photo(room.image)}<span>${icon("diagonal")}</span></a>
            <div class="topic-copy">
              <p class="eyebrow">${number(i+1)} &nbsp; / &nbsp; ${room.title}</p><h2>${name}</h2>
              <p>${description}</p>
              <div class="actions">${button(url("studies")+"?area="+id,t("View studies","Voir les études"))}
                <a class="line-link" href="${url()}#${scene}">${t("Visit the lab","Visiter la salle")} ${icon("diagonal")}</a></div>
            </div></section>`;
        }).join("\n")}
      </div>
      ${invite(ctx)}
    </main>`};
}
function guidePage(ctx) {
  const {t,url,navigation}=ctx;
  const steps=[
    [t("Describe the study","Décrivez votre étude"),
      t("Choose a title that identifies the device, process or question you’re studying. Select the closest research area, your method and the current status of the project.",
        "Choisissez un titre qui identifie le dispositif, le processus ou la question étudiée. Sélectionnez le domaine le plus proche, la méthode et l’état actuel du projet.")],
    [t("Introduce the team","Présentez l’équipe"),
      t("List the lead researcher, their institution and the actual or planned start date. Write a short summary covering your question, the comparison you will make and what you will measure. Include a DOI only if one already exists.",
        "Indiquez le responsable, son établissement et la date de début réelle ou prévue. Résumez la question, les comparaisons et les mesures envisagées. Ajoutez un DOI uniquement s’il existe déjà.")],
    [t("Review and register","Vérifiez et inscrivez"),
      t("Verify every field before you submit. Your study will appear immediately in this demo register under a new QUPER ID. Save the link or download a citation from the study page.",
        "Vérifiez chaque champ avant l’envoi. Votre étude apparaîtra immédiatement dans ce registre de démonstration avec un nouvel identifiant QUPER. Conservez le lien ou téléchargez une référence sur la fiche.")],
  ];
  const questions=[
    [t("Which studies belong here?","Quels travaux peut-on inscrire ?"),
     t("You can list planned, ongoing or completed work on quantum computers and their supporting technology. The register accepts experiments, theoretical work, computational studies and literature reviews.",
       "Le registre accueille les projets prévus, en cours ou terminés portant sur les ordinateurs quantiques et les technologies associées. Il accepte les expériences, les travaux théoriques et numériques ainsi que les revues de littérature.")],
    [t("What will people see?","Quelles données seront visibles ?"),
      t("Everything you submit is visible to other visitors to this demo. Use fictional names and study descriptions. Leave out personal contact details, sensitive data and unpublished findings.",
        "Toutes les données soumises sont visibles par les visiteurs de cette démonstration. Utilisez des noms et des sujets fictifs. Évitez les coordonnées personnelles, les données sensibles et les résultats non publiés.")],
    [t("Can I finish later?","Puis-je terminer plus tard ?"),
      t("Select Save draft on the form to keep a copy on this device. Open the form in the same browser and choose Resume draft. A draft stays private on the device until you submit it.",
        "Sélectionnez Enregistrer pour conserver une copie sur cet appareil. Rouvrez le formulaire dans le même navigateur et choisissez Reprendre. Le brouillon reste privé sur l’appareil jusqu’à l’envoi.")],
    [t("How do I change or withdraw a record?","Comment modifier ou retirer une fiche ?"),
      t("Select My studies in the register using the browser you submitted from. Open your record and choose Edit study or Withdraw. The demo server uses a 30-day browser cookie to recognize your listings. Clearing the cookie ends your editing access.",
        "Dans le navigateur utilisé pour l’inscription, ouvrez Mes études dans le registre. Choisissez la fiche puis Modifier ou Retirer. Le serveur de démonstration utilise un cookie de 30 jours pour reconnaître vos fiches. L’effacer supprime votre accès aux modifications.")],
    [t("Does registration count as peer review?","L’inscription vaut-elle évaluation par les pairs ?"),
      t("No. The ID identifies the record in this demo only. No research is certified or submitted to an external institution. QUPER does not issue DOIs.",
        "Non. L’identifiant repère la fiche uniquement dans cette démonstration. Aucun travail n’est certifié ni envoyé à un organisme extérieur. QUPER ne délivre pas de DOI.")]
  ];
  return {page:"guide",title:navigation.guide,description:t("How to create, edit and cite a quantum computing study record.","Comment créer, modifier et citer une étude en informatique quantique."),
    main:`<main id="main">${cover(ctx,"cryostat",t("For researchers","Pour les chercheurs"),t("Registration guide","Guide d’inscription"))}
      <div class="guide page-block">
        <section class="guide-start">
          <div><p class="eyebrow">${t("Before you start","Avant de commencer")}</p><h2>${t("Listing a study","Inscrire une étude")}</h2>
            <p>${t("This is a working demo. Please try it with fictional study details only.","Il s’agit d’une démonstration fonctionnelle. Utilisez uniquement des données fictives.")}</p>
            ${button(url("register"),navigation.register,"dark","diagonal")}</div>
          <ol>${steps.map(([a,b],i)=>`<li><span>${number(i+1)}</span><div><h3>${a}</h3><p>${b}</p></div></li>`).join("")}</ol>
        </section>
        <section class="faq" id="questions"><h2>${t("Common questions","Questions fréquentes")}</h2>
          <div>${questions.map(([q,a])=>`<details><summary>${q}${icon("plus")}</summary><p>${a}</p></details>`).join("")}</div>
        </section>
      </div>
    </main>`};
}

function aboutPage(ctx) {
  const {t,url,name,navigation}=ctx;
  return {page:"about",title:t("About QUPER","À propos de QUPER"),description:t("How the Quantum Computer Studies Register works, what the tower represents and how your data is stored.","Le registre, la visite de la tour et la gestion des données."),
    main:`<main id="main">
      ${cover(ctx,"spire",t("The register","Le registre"),t("About QUPER","À propos de QUPER"))}
      <div class="about page-block">
        <section class="about-intro"><h2>${name}</h2>
        <div><p>${t("QUPER brings research questions, methods and study teams together in one searchable register. Researchers can list a project while it is still being planned and update it as their work progresses.",
          "QUPER regroupe les questions, les méthodes et les équipes dans un registre consultable. Les chercheurs peuvent inscrire un projet en préparation puis le mettre à jour au fil des travaux.")}</p>
          <p>${t("Use a study’s ID to find it again, bookmark it for later or download a citation. The initial records and institutions are fictional examples. Listings in this demo have no official or peer-reviewed status.",
          "Utilisez l’identifiant pour retrouver une étude, l’ajouter aux favoris ou la citer. Les premières fiches et les établissements sont fictifs. Ces inscriptions n’ont aucune valeur officielle et ne font pas l’objet d’une évaluation par les pairs.")}</p>
          <a class="line-link" href="${url("studies")}">${t("Browse studies","Voir les études")} ${icon("arrow")}</a></div></section>
        <section class="topic"><a class="topic-image" href="${url()}#tour" aria-label="${navigation.index}">${photo("quantum-hall")}<span>${icon("play")}</span></a>
          <div class="topic-copy"><p class="eyebrow">${t("Eight stops","Huit étapes")}</p><h2>${t("Inside the tower","Dans la tour")}</h2>
            <p>${t("The tower is an illustrated way to explore the register. Each lab represents one research area. Select a marker to learn about a piece of equipment, or follow the room’s research link to find the corresponding studies.",
              "La tour est une visite illustrée du registre. Chaque laboratoire présente un domaine. Sélectionnez un repère pour découvrir un équipement ou suivez le lien de la salle pour consulter les études associées.")}</p>
            ${button(url()+"#tour",t("Play tour","Visite guidée"),"dark","play")}</div>
        </section>
        <section class="about-intro" id="privacy"><h2>${t("Data & privacy","Données et confidentialité")}</h2>
          <div>
           <p>${t("Use sample details only. Submitted fields are listed for other visitors to this demo. The server stores the record locally and uses a private cookie to let the same browser edit or remove it for 30 days. Listed records remain until withdrawn or the demo data is cleared.",
            "Utilisez uniquement des données fictives. Les champs soumis sont visibles par les visiteurs de la démonstration. Le serveur conserve la fiche localement. Un cookie privé permet au même navigateur de la modifier ou de la retirer pendant 30 jours. Les fiches restent visibles jusqu’à leur retrait ou l’effacement des données.")}</p>
           <p>${t("Bookmarks and saved drafts stay in your browser. When the site runs without its server, the form indicates that listings also stay in this browser. Anyone using the same browser profile can access these items.",
            "Les favoris et brouillons restent dans le navigateur. Si le site fonctionne sans serveur, le formulaire indique que les fiches restent aussi dans ce navigateur. Ces données sont accessibles aux autres utilisateurs du même profil.")}</p>
           <a class="line-link" href="${url("guide")}#questions">${t("Managing your records","Gérer vos fiches")} ${icon("arrow")}</a>
          </div>
        </section>
      </div>
    </main>`};
}

export function pages(ctx) {
  return [indexPage(ctx), studyPage(ctx), areaPage(ctx),guidePage(ctx),aboutPage(ctx)];
}
