import {fields} from "../scripts/catalog.js";
import {icon,photo,number} from "./ui.mjs";
import {options} from "./pages.mjs";

export function register(ctx) {
  const {t,url,areas,statuses,methods,navigation}=ctx;
  const labels={
    title:t("Study title","Titre de l’étude"),area:t("Research area","Domaine"),
    status:t("Study status","État de l’étude"),method:t("Research method","Méthode"),
    started:t("Start date","Date de début"),lead:t("Lead researcher","Responsable de recherche"),
    institution:t("Institution","Établissement"),keywords:t("Keywords","Mots-clés"),
    summary:t("Study summary","Résumé de l’étude"),doi:"DOI"
  };
  const field=(name,{list,type="text",hint,placeholder="",optional=false,wide=false}={})=>{
    const attrs=`name="${name}" id="entry-${name}" ${optional?"":"required"} aria-describedby="${hint?"hint-"+name+" ":""}error-${name}"`;
    let control=`<input ${attrs} type="${type}" maxlength="${fields[name]}" placeholder="${placeholder}" ${type==="date"?'min="1900-01-01" max="2199-12-31"':""}>`;
    if (list) control=`<span class="select"><select ${attrs}><option value="">${t("Choose…","Choisir…")}</option>${options(list)}</select>${icon("chevron")}</span>`;
    if (name==="summary") control=`<textarea ${attrs} rows="5" maxlength="${fields.summary}" placeholder="${placeholder}"></textarea>`;
    return `<div class="field${wide?" wide":""}"><label for="entry-${name}">${labels[name]}${optional?` <small>${t("Optional","Facultatif")}</small>`:""}</label>
      ${control}${hint?`<p id="hint-${name}" class="hint">${hint}</p>`:""}
      <p id="error-${name}" class="error" hidden></p></div>`;
  };
  const stages=[t("Study details","Détails de l’étude"),t("Team & summary","Équipe et résumé"),t("Review","Vérification")];
  return {page:"register",title:navigation.register,script:"register",
    description:t("Register a quantum computing study. Add the title, research area, team and summary and check the public record before submitting.",
    "Inscrivez une étude. Saisissez le titre, le domaine, l’équipe et le résumé, puis vérifiez la fiche avant l’envoi."),
    main:`<main id="main" class="registration">
      <div class="registration-photo">
        ${photo("spire","",true)}
        <div><h1>${navigation.register}</h1>
          <a href="${url("guide")}" class="line-link">${t("Registration guide","Guide d’inscription")} ${icon("arrow")}</a>
        </div>
      </div>
      <div class="workspace">
        <noscript>${t("Enable JavaScript to register a study.","Activez JavaScript pour inscrire une étude.")}</noscript>
        <div id="loading" role="status">${t("Opening the form…","Ouverture du formulaire…")}</div>
        <div id="broken" hidden><h2 tabindex="-1"></h2><p></p><a class="line-link" href="${url("studies")}">${t("Back to the register","Retour au registre")}${icon("arrow")}</a></div>
        <div id="draft-prompt" hidden>
          <h2>${t("Continue your draft?","Reprendre le brouillon ?")}</h2>
          <p></p>
          <div class="actions"><button class="button dark" id="resume">${t("Resume draft","Reprendre")}${icon("arrow")}</button>
            <button class="text-link" id="fresh">${t("Start new","Nouvelle étude")}</button></div>
          <button class="line-link" id="discard">${t("Delete saved draft","Effacer le brouillon")}</button>
          <p id="draft-note" role="status"></p>
        </div>
        <form id="submission" novalidate hidden>
          <ol class="steps" aria-label="${t("Progress","Progression")}">
            ${stages.map((name,i)=>`<li><span>${number(i+1)}</span> ${name}</li>`).join("")}
          </ol>
          <div class="form-step" data-step="0">
            <h2 tabindex="-1">${stages[0]}</h2>
            <p class="intro">${t("Demo register. Use fictional details only. Your listing will be visible to other visitors.",
              "Registre de démonstration. Utilisez des données fictives. La fiche sera visible par les autres visiteurs.")}</p>
            <div class="fields">
              ${field("title",{wide:true,placeholder:t("Give your study a descriptive title","Donnez un titre descriptif à l’étude")})}
              ${field("area",{list:areas})}${field("method",{list:methods})}
              ${field("status",{list:statuses})}${field("started",{type:"date",hint:t("Actual or planned","Réelle ou prévue")})}
              ${field("keywords",{optional:true,wide:true,placeholder:t("Readout, coherence, resonators","Lecture, cohérence, résonateurs"),hint:t("Separate with commas.","Séparez par des virgules.")})}
            </div>
          </div>
          <div class="form-step" data-step="1" hidden>
            <h2 tabindex="-1">${stages[1]}</h2>
            <p class="intro">${t("Use a sample name and affiliation. Leave out confidential material and contact details.",
              "Utilisez un nom et un établissement fictifs. Omettez les éléments confidentiels et les coordonnées.")}</p>
            <div class="fields">
              ${field("lead",{placeholder:t("Researcher’s name","Nom du chercheur")})}${field("institution",{placeholder:t("Institute or lab","Institut ou laboratoire")})}
              ${field("summary",{wide:true,hint:t("30–3,000 characters","30 à 3 000 caractères"),placeholder:t("What question are you asking and how will you study it?","Quelle question posez-vous et comment allez-vous l’étudier ?")})}
              ${field("doi",{wide:true,optional:true,hint:t("Include a digital object identifier if one exists.","Ajoutez l’identifiant numérique du document s’il existe."),placeholder:"10.1234/paper.1"})}
            </div>
          </div>
          <div class="form-step" data-step="2" hidden>
            <h2 tabindex="-1">${t("Review your study","Vérifiez votre étude")}</h2>
            <div class="review">${[
              ["title","area","method","status","started","keywords"],["lead","institution","summary","doi"]
            ].map((group,i)=>`<section>
               <div><h3>${stages[i]}</h3><button type="button" class="text-link" data-edit="${i}" aria-label="${t("Edit","Modifier")} · ${stages[i]}">${t("Edit","Modifier")}</button></div>
               <dl>${group.map(key=>`<div><dt>${labels[key]}</dt><dd data-detail="${key}"></dd></div>`).join("")}</dl>
             </section>`).join("")}</div>
            <label class="confirmation"><input type="checkbox" name="confirmed" required aria-describedby="permission-error">
              <span>${t("I have permission to list these sample details in the demo register. They will be visible to visitors.",
                "Je suis autorisé à inscrire ces données fictives dans le registre de démonstration. Elles seront visibles par les visiteurs.")}</span>
            </label>
            <p class="error" id="permission-error" hidden>${t("Please confirm before submitting.","Veuillez confirmer avant l’envoi.")}</p>
          </div>
          <p class="error" id="form-error" role="alert" hidden></p>
          <div class="step-actions">
            <button type="button" class="text-link" id="back" hidden>${icon("back")}${t("Back","Retour")}</button>
            <button type="button" id="save-draft" class="text-link">${icon("save")} ${t("Save draft","Enregistrer")}</button>
            <button type="submit" class="button dark" id="continue"><span>${t("Continue","Continuer")}</span> ${icon("arrow")}</button>
          </div>
          <p id="draft-saved" role="status"></p>
        </form>
        <div id="success" hidden>
          <p class="eyebrow"></p><h2 tabindex="-1"></h2>
          <p class="result-name"></p><p class="result-copy"></p>
          <div class="actions"><a class="button dark" id="view-study">${t("View study","Voir l’étude")} ${icon("arrow")}</a>
          <a class="text-link" href="${url("studies")}">${t("Study register","Registre des études")}</a></div>
        </div>
      </div>
    </main>`};
}
