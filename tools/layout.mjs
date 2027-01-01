import {icon, mark, esc, photo, button} from "./ui.mjs";
import {areas, stages} from "../scripts/catalog.js";

export function context() {
  const url=(page="index")=>page+".html";
  const navigation = {
    index:"Tower tour", studies:"Studies", areas:"Research areas",
    guide:"Guidelines", about:"About", register:"Suggest a study"
  };
  const name="Quantum Computer Studies Register";
  const brand=`<a class="brand" href="${url()}" aria-label="QUPER home">${mark}QUPER</a>`;
  return {areas, stages, url, navigation, name, brand};
}

export function close() {
  return `<button type="button" class="close" data-close aria-label="Close">${icon("close")}</button>`;
}

export function panel(id,title,content) {
  return `<dialog class="panel" id="${id}" aria-labelledby="${id}-title">
    <div class="panel-head"><h2 id="${id}-title">${title}</h2>${close()}</div>
    ${content}
  </dialog>`;
}

function chrome(ctx,page) {
  const {url, brand, navigation:nav}=ctx;
  const link=(key)=>`<a href="${url(key)}"${(page==="study"?"studies":page)===key?' aria-current="page"':''}>${nav[key]}</a>`;
  const links = ["index","studies","areas","guide","about"].map(link).join("");
  const controls = `<button type="button" data-open="lookup" aria-label="Search studies" aria-haspopup="dialog">${icon("search")}</button>
    <a href="${url("studies")}?saved=1" aria-label="Saved studies" class="saved-link">${icon("save")}</a>`;
  const header=`<header class="site-header">
    ${brand}
    <nav class="desktop-nav" aria-label="Main">${links}</nav>
    <div class="utility">${controls}</div>
    ${button(url("register"),nav.register,"register-cta","diagonal")}
    <button type="button" class="menu-toggle" aria-label="Menu" data-open="menu" aria-controls="menu" aria-haspopup="dialog"><i></i><i></i><i></i></button>
  </header>`;
  const menu=`<dialog id="menu" class="menu" aria-label="Menu">
     <div class="menu-top">${brand}${close()}</div>
     <nav class="menu-nav" aria-label="Menu">${links}
       <a href="${url("studies")}?saved=1">Saved studies ${icon("save")}</a>
       <a class="emphasis" href="${url("register")}">${nav.register}${icon("diagonal")}</a>
     </nav>
     <div class="menu-tools">${controls}</div>
  </dialog>`;
  const search=panel("lookup","Search studies",`<form class="search-line" action="${url("studies")}">
    ${icon("search")}<input type="search" name="q" placeholder="Title, author, journal or ID" aria-label="Search studies" autocomplete="off" autofocus>
    <button aria-label="Search">${icon("arrow")}</button>
    </form>
    <div class="quick-results" aria-live="polite"></div>
    <a class="line-link" id="all-matches" href="${url("studies")}">Browse all studies ${icon("arrow")}</a>`);
  const footer=`<footer class="footer">
    <div class="footer-start">${brand}<nav aria-label="Footer">${links}${link("register")}</nav>
      <a href="#top" class="circle" aria-label="Back to top">${icon("up")}</a>
    </div>
    <div class="footer-end"><span>© QUPER 2026</span><span>For information only. Go on with the tests and treatment your own doctor advises.</span><a href="${url("about")}#privacy">Data & privacy</a></div>
  </footer>`;
  return {header,panels:menu+search,footer,links};
}

export function shell(ctx, {page,title,description,main,script}) {
  const tour = page==="index";
  const {header,panels,footer,links}=chrome(ctx,page);
  return `<!doctype html>
<html lang="en" class="${tour?"tour":"inside"} page-${page}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#0a163c">
  <meta name="description" content="${esc(description)}">
  <title>${esc(title)} — QUPER</title>
  <link rel="icon" type="image/svg+xml" href="assets/mark.svg">
  <link rel="preload" href="assets/fonts/montserrat.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="assets/fonts/playfair.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="styles/base.css">
  <link rel="stylesheet" href="styles/${tour?"tour":"inside"}.css?health">
  <script type="module" src="scripts/common.js?health"></script>
  <script defer src="scripts/visits.js"></script>
  ${script?'<'+'script type="module" src="scripts/'+script+'.js?health"></'+'script>':""}
</head>
<body id="top">
  <a class="skip" href="#main">Skip to content</a>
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
export function invite({url,navigation}) {
  return `<aside class="invite">${photo("night")}
    <div><p class="eyebrow">Study suggestions</p>
    <h2>Suggest a study.</h2>${button(url("register"),navigation.register,"lavender","diagonal")}</div>
  </aside>`;
}
