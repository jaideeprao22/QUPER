import {$,$$,t,fr,url,match,registry,bookmarks,showBookmarks,shortDate,areas,statuses,methods} from "./data.js";

const filter=$("#filters"), {q,area,status,sort}=filter.elements;
const results=$("#results"), count=$("#results-count"), pagination=$("#pagination");
const pageSize=6;
let records=[], view="all", currentPage=1, filtered=[], message="", offline=false;
const views=$$("[data-view]");
const collator=new Intl.Collator(fr?"fr":"en",{sensitivity:"base"});
const selected=(el,value)=>[...el.options].some(o=>o.value===value)?value:el.options[0].value;

function loadQuery() {
  const query=new URLSearchParams(location.search);
  q.value=query.get("q")||"";
  area.value=selected(area,query.get("area"));
  status.value=selected(status,query.get("status"));
  sort.value=selected(sort,query.get("sort"));
  view=query.get("saved")==="1"?"saved":query.get("mine")==="1"?"mine":"all";
  currentPage=Math.max(1,parseInt(query.get("page"),10)||1);
}
function syncQuery(push=false) {
  const values={};
  if (view!=="all") values[view]="1";
  if (q.value.trim()) values.q=q.value.trim();
  if (area.value) values.area=area.value;
  if (status.value) values.status=status.value;
  if (sort.value!=="latest") values.sort=sort.value;
  if (currentPage>1) values.page=currentPage;
  const query=new URLSearchParams(values).toString();
  const target=location.pathname+(query?"?"+query:"");
  if (target!==location.pathname+location.search) history[push?"pushState":"replaceState"]({},"",target);
}
function pageButton(label,value,current=false) {
  const button=document.createElement("button");
  button.type="button";
  button.textContent=label;
  if (current) button.setAttribute("aria-current","page");
  if (value<1 || value>Math.ceil(filtered.length/pageSize)) button.disabled=true;
  button.onclick=()=>{
    currentPage=value;
    paint(true);
    count.tabIndex=-1;
    count.focus({preventScroll:true});
    $(".result-info").scrollIntoView({block:"start"});
  };
  pagination.append(button);
}
function empty(active) {
  const el=document.createElement("div");
  el.className="empty";
  const heading=document.createElement("h2"), explanation=document.createElement("p"), action=document.createElement("a");
  if (active) {
    heading.textContent=t("No matching studies","Aucune étude correspondante");
    explanation.textContent=t("Try a broader search or change the filters.","Élargissez la recherche ou modifiez les filtres.");
    action.textContent=t("Clear all filters","Effacer tous les filtres");
    action.href=url("studies",view==="all"?null:{[view]:1});
  } else if (view==="saved") {
    heading.textContent=t("Your reading list is empty","Aucune étude enregistrée");
    explanation.textContent=t("Select a bookmark next to a study to keep it here on this device.","Utilisez le signet d’une fiche pour la retrouver ici sur cet appareil.");
    action.textContent=t("Browse studies","Voir les études");
    action.href=url("studies");
  } else {
    heading.textContent=t("No studies listed from this browser","Aucune étude inscrite dans ce navigateur");
    explanation.textContent=t("Studies you register here will be available to manage in this browser.","Vous pourrez gérer ici les études inscrites dans ce navigateur.");
    action.textContent=t("Register a study","Inscrire une étude");
    action.href=url("register");
  }
  action.className="button dark";
  el.append(heading,explanation,action);
  results.append(el);
}

function paint(push=false) {
  const saved=bookmarks();
  $("#saved-number").textContent=records.filter(r=>saved.has(r.id)).length;
  for (const tab of views) {
    if (view===tab.dataset.view) tab.setAttribute("aria-current","page");
    else tab.removeAttribute("aria-current");
  }
  const active=q.value.trim()||area.value||status.value;
  $("#reset").hidden=!active && sort.value==="latest";
  filtered=records.filter(r=>(view==="saved"?saved.has(r.id):view==="mine"?r.owned:true)
    && (!area.value||area.value===r.area)
    && (!status.value||status.value===r.status) && match(r,q.value));
  if (sort.value==="title") filtered.sort((a,b)=>collator.compare(a.title,b.title));
  if (sort.value==="earliest") filtered.reverse();
  const total=filtered.length;
  const pages=Math.ceil(total/pageSize);
  currentPage=Math.max(1,Math.min(pages,currentPage));
  const start=(currentPage-1)*pageSize;
  count.textContent=total+(total===1?t(" study"," étude"):t(" studies"," études"));
  $("#export").disabled=total===0;
  const mode=$("#mode");
  mode.textContent=message||(view==="mine"&&!offline&&total?t("Manage records created with this browser’s 30-day cookie.","Gérez les fiches liées au cookie de 30 jours de ce navigateur."):"");
  mode.hidden=!mode.textContent;
  syncQuery(push);
  results.replaceChildren();
  pagination.replaceChildren();
  if (!total) return empty(active);
  for (const record of filtered.slice(start,start+pageSize)) {
    const row=$("#entry").content.cloneNode(true);
    const set=(name,value)=>{const el=row.querySelector(name);el.textContent=value;return el};
    set(".study-id",record.id);
    set(".status",statuses[record.status]).dataset.status=record.status;
    set(".subject",areas[record.area]);
    const link=set(".study-title",record.title);
    link.href=url("study",{id:record.id});
    link.addEventListener("click",()=>{
      try {sessionStorage.setItem("quper.previous",JSON.stringify({id:record.id,search:location.search}))} catch {}
    });
    set(".byline",record.lead+" · "+record.institution);
    set("time",shortDate(record.created)).dateTime=record.created;
    row.querySelector(".save").dataset.save=record.id;
    results.append(row);
  }
  showBookmarks();
  if (pages>1) {
    pageButton(t("Previous","Retour"),currentPage-1);
    for (let n=1;n<=pages;n++) {
      if (n===1||n===pages||Math.abs(n-currentPage)<=1) pageButton(n,n,n===currentPage);
      else if (Math.abs(n-currentPage)===2) pagination.append(document.createTextNode("…"));
    }
    pageButton(t("Next","Suite"),currentPage+1);
  }
}

async function refresh() {
  const {studies,unavailable,localOnly}=await registry();
  records=studies;
  offline=localOnly;
  message=unavailable?t("The register is offline. Only example studies are shown.","Registre indisponible. Seules les études fictives sont affichées."):
    localOnly?t("Browser-only demo. New studies are visible on this device only.","Démonstration locale. Les nouvelles études restent sur cet appareil."):"";
  paint();
}

function update() {currentPage=1;paint()}
q.addEventListener("input",update);
for (const select of [area,status,sort]) select.addEventListener("change",update);
$("#reset").onclick=()=>{filter.reset();update();q.focus()};
filter.onsubmit=e=>{e.preventDefault();update()};
for (const tab of views) {
  tab.addEventListener("click",e=>{
    if (e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
    e.preventDefault();
    view=tab.dataset.view;
    currentPage=1;
    filter.reset();
    paint(true);
  });
}

function csvCell(value) {
  let text=String(value??"");
  // Spreadsheet applications may treat user-entered text as formulas.
  if (/^[\s]*[=+\-@]/.test(text)) text="'"+text;
  return '"'+text.replaceAll('"','""')+'"';
}
$("#export").onclick=()=>{
  if (!filtered.length) return;
  const rows=[["ID",t("Title","Titre"),t("Area","Domaine"),t("Status","État"),t("Method","Méthode"),
    t("Researcher","Responsable"),t("Institution","Établissement"),t("Start date","Début"),t("Registered","Inscription"),
    t("Keywords","Mots-clés"),"DOI",t("Summary","Résumé")]];
  for (const r of filtered) rows.push([r.id,r.title,areas[r.area],statuses[r.status],methods[r.method],
    r.lead,r.institution,r.started,r.created.slice(0,10),r.keywords,r.doi,r.summary]);
  const content="\ufeff"+rows.map(row=>row.map(csvCell).join(",")).join("\r\n");
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([content],{type:"text/csv;charset=utf-8"}));
  a.download=fr?"QUPER-etudes.csv":"QUPER-studies.csv";
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
};
window.addEventListener("popstate",()=>{loadQuery();paint()});
window.addEventListener("pageshow",e=>{if (e.persisted) {loadQuery();refresh()}});
window.addEventListener("bookmarks",()=>{
  const focused=document.activeElement?.dataset.save;
  if (view==="saved") {
    paint();
    (results.querySelector(".save")||$(".views [aria-current]")).focus({preventScroll:true});
  } else {
    $("#saved-number").textContent=records.filter(r=>bookmarks().has(r.id)).length;
    if (focused) showBookmarks();
  }
});
window.addEventListener("storage",refresh);
loadQuery();
refresh();
