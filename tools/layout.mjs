import {icon, mark, esc, photo, button} from "./ui.mjs";
import {vocabulary} from "../scripts/catalog.js";

export function context(fr) {
  const vocab=vocabulary(fr);
  const {t}=vocab;
  const url = (page="index")=>page+(fr?"-fr":"")+".html";
  const navigation = {
    index:t("Tower tour","Visite"), studies:t("Studies","Études"), areas:t("Research areas","Domaines"),
    guide:t("Guidelines","Guide"), about:t("About","À propos"), register:t("Register a study","Inscrire une étude")
  };
  const name=t("Quantum Computer Studies Register","Registre des études en informatique quantique");
  const brand=`<a class="brand" href="${url()}" aria-label="${t("QUPER home","Accueil QUPER")}">${mark}QUPER</a>`;
  return {...vocab, fr, url, navigation, name, brand};
}

export function close(t) {
  return `<button type="button" class="close" data-close aria-label="${t("Close","Fermer")}">${icon("close")}</button>`;
}

export function panel(id,title,content,t) {
  return `<dialog class="panel" id="${id}" aria-labelledby="${id}-title">
    <div class="panel-head"><h2 id="${id}-title">${title}</h2>${close(t)}</div>
    ${content}
  </dialog>`;
}

function chrome(ctx,page) {
  const {t, url, fr, brand, navigation:nav}=ctx;
  const link=(key)=>`<a href="${url(key)}"${(page==="study"?"studies":page)===key?' aria-current="page"':''}>${nav[key]}</a>`;
  const links = ["index","studies","areas","guide","about"].map(link).join("");
  const controls = `<button type="button" data-open="lookup" aria-label="${t("Search studies","Rechercher des études")}" aria-haspopup="dialog">${icon("search")}</button>
    <a href="${url("studies")}?saved=1" aria-label="${t("Saved studies","Études enregistrées")}" class="saved-link">${icon("save")}</a>
    <button type="button" data-open="languages" aria-label="${t("EN · Language","FR · Langue")}" class="language" aria-haspopup="dialog">${fr?"FR":"EN"}${icon("chevron")}</button>`;
  const header=`<header class="site-header">
    ${brand}
    <nav class="desktop-nav" aria-label="${t("Main","Navigation principale")}">${links}</nav>
    <div class="utility">${controls}</div>
    ${button(url("register"),nav.register,"register-cta","diagonal")}
    <button type="button" class="menu-toggle" aria-label="Menu" data-open="menu" aria-controls="menu" aria-haspopup="dialog"><i></i><i></i><i></i></button>
  </header>`;
  const menu=`<dialog id="menu" class="menu" aria-label="Menu">
     <div class="menu-top">${brand}${close(t)}</div>
     <nav class="menu-nav" aria-label="Menu">${links}
       <a href="${url("studies")}?saved=1">${t("Saved studies","Études enregistrées")} ${icon("save")}</a>
       <a class="emphasis" href="${url("register")}">${nav.register}${icon("diagonal")}</a>
     </nav>
     <div class="menu-tools">${controls}</div>
  </dialog>`;
  const language=panel("languages",t("Language","Langue"),`<div class="options">
    <a lang="en" data-lang="en" href="${page}.html"${fr?"":' aria-current="true"'}>English</a>
    <a lang="fr" data-lang="fr" href="${page}-fr.html"${fr?' aria-current="true"':""}>Français</a>
  </div>`,t);
  const search=panel("lookup",t("Search studies","Rechercher des études"),`<form class="search-line" action="${url("studies")}">
    ${icon("search")}<input type="search" name="q" placeholder="${t("Title, author, institution or ID","Titre, auteur, institut ou identifiant")}" aria-label="${t("Search studies","Rechercher des études")}" autocomplete="off" autofocus>
    <button aria-label="${t("Search","Rechercher")}">${icon("arrow")}</button>
    </form>
    <div class="quick-results" aria-live="polite"></div>
    <a class="line-link" id="all-matches" href="${url("studies")}">${t("Browse all studies","Voir toutes les études")} ${icon("arrow")}</a>`,t);
  const footer=`<footer class="footer">
    <div class="footer-start">${brand}<nav aria-label="${t("Footer","Pied de page")}">${links}${link("register")}</nav>
      <a href="#top" class="circle" aria-label="${t("Back to top","Haut de page")}">${icon("up")}</a>
    </div>
    <div class="footer-end"><span>© QUPER 2026</span><span>${t("Demo register · Sample studies and an illustrated research tower","Registre de démonstration · Études fictives et tour illustrée")}</span><a href="${url("about")}#privacy">${t("Data & privacy","Données et confidentialité")}</a></div>
  </footer>`;
  return {header,panels:menu+search+language,footer,links};
}

export function shell(ctx, {page,title,description,main,script}) {
  const {t,fr}=ctx;
  const tour = page==="index";
  const {header,panels,footer,links}=chrome(ctx,page);
  return `<!doctype html>
<html lang="${fr?"fr":"en"}" class="${tour?"tour":"inside"} page-${page}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#0a163c">
  <meta name="description" content="${esc(description)}">
  <title>${esc(title)} — QUPER</title>
  <link rel="icon" type="image/svg+xml" href="assets/mark.svg">
  <link rel="alternate" hreflang="en" href="${page}.html">
  <link rel="alternate" hreflang="fr" href="${page}-fr.html">
  <link rel="preload" href="assets/fonts/montserrat.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="assets/fonts/playfair.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="styles/base.css">
  <link rel="stylesheet" href="styles/${tour?"tour":"inside"}.css">
  <script type="module" src="scripts/common.js"></script>
  ${script?'<'+'script type="module" src="scripts/'+script+'.js"></'+'script>':""}
</head>
<body id="top">
  <a class="skip" href="#main">${t("Skip to content","Aller au contenu")}</a>
  ${header}
  ${main}
  ${panels}
  ${tour?'<noscript><nav class="fallback">'+links+'</nav></noscript>':footer}
</body>
</html>
`.replace(/[ \t]+$/gm,"");
}

export function cover(ctx,photoId,kicker,heading) {
  return `<div class="cover cover-${photoId}">${photo(photoId,"",true)}
    <div class="cover-copy"><p class="eyebrow">${kicker}</p><h1>${heading}</h1></div></div>`;
}
export function invite({url,t,navigation}) {
  return `<aside class="invite">${photo("night")}
    <div><p class="eyebrow">${t("For researchers","Pour les chercheurs")}</p>
    <h2>${t("Add your study.","Inscrivez votre étude.")}</h2>${button(url("register"),navigation.register,"lavender","diagonal")}</div>
  </aside>`;
}
