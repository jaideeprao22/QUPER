import {$,t,url,registry,modify,shortDate,areas,statuses,methods,topics,showBookmarks,bookmarks,toggleBookmark} from "./data.js";

const id=new URLSearchParams(location.search).get("id");
const waiting=$("#waiting"), article=$("#record");
const address=id=>new URL(url("study",{id}),location.href).href;
const set=(selector,text)=>{const el=$(selector);el.textContent=text;return el};

function missing(offline) {
  article.hidden=true;
  waiting.hidden=false;
  set("#waiting h1",offline?t("Register unavailable","Registre indisponible"):t("Study not found","Étude introuvable"));
  set("#waiting p",offline?t("Please reload the page to try again.","Rechargez la page pour réessayer."):
    t("Check the study ID or return to the register. The listing may have been withdrawn.",
      "Vérifiez l’identifiant ou retournez au registre. La fiche a peut-être été retirée."));
}

async function copy(text,target) {
  try {
    await navigator.clipboard.writeText(text);
    target.textContent=t("Copied","Copié");
    setTimeout(()=>{target.textContent=""},2400);
  } catch {
    const field=document.createElement("textarea");
    field.readOnly=true;
    field.value=text;
    field.setAttribute("aria-label",t("Copy this text","Copiez ce texte"));
    target.replaceChildren(t("Select and copy","Sélectionnez et copiez"),field);
    field.focus();field.select();
  }
}

function cite(study) {
  const {lead,title,institution,created,id,doi}=study;
  const year=created.slice(0,4);
  const citation=lead+" ("+year+"). "+title+". "+institution+". QUPER, "+id+". "+address(id)+(doi?" DOI: "+doi:"");
  set("#reference",citation);
  $("#copy-link").onclick=()=>copy(address(id),$("#copy-feedback"));
  $("#copy-citation").onclick=()=>copy(citation,$("#citation-note"));
  const bibValue=value=>String(value).replace(/[\\{}]/g,"").replace(/([#$%&_])/g,"\\$1");
  const fields={author:lead,title,year,institution,url:address(id),note:"QUPER "+id+(study.example?" (demo)":"")};
  if (doi) fields.doi=doi;
  const bib="@misc{"+id+",\n"+Object.entries(fields).map(([k,v])=>"  "+k+" = {"+bibValue(v)+"}").join(",\n")+"\n}\n";
  const output=$("#bib");
  if (output.href) URL.revokeObjectURL(output.href);
  output.href=URL.createObjectURL(new Blob([bib],{type:"application/x-bibtex;charset=utf-8"}));
  output.download=id+".bib";
}
function ownerActions(study) {
  const link=$("#edit-study"),withdraw=$("#withdraw"),button=$("#remove");
  link.hidden=withdraw.hidden=!study.owned;
  if (!study.owned) return;
  link.href=url("register",{edit:study.id});
  $("#cancel").onclick=()=>$("#withdrawal").close();
  button.onclick=async()=>{
    button.disabled=true;
    try {
      await modify("DELETE",{},study);
      if (bookmarks().has(study.id)) toggleBookmark(study.id);
      location.replace(url("studies",{mine:1}));
    } catch (err) {
      set("#withdrawal .error",err.message).hidden=false;
      button.disabled=false;
    }
  };
}
async function load() {
  const {studies,localOnly,unavailable}=await registry();
  const r=studies.find(s=>s.id===id);
  if (!r) return missing(unavailable);
  document.title=r.title+" — QUPER";
  try {
    const source=JSON.parse(sessionStorage.getItem("quper.previous"));
    if (source?.id===id && source.search.startsWith("?")) $("#back-list").href=url("studies")+source.search;
  } catch {}
  set(".study-id",id);
  set(".status",statuses[r.status]).dataset.status=r.status;
  set(".origin",r.example?t("Sample study","Étude fictive"):localOnly?t("Browser only","Ce navigateur"):t("Demo listing","Fiche de démonstration"));
  waiting.hidden=true;
  set("#record h1",r.title);
  set(".byline",r.lead+" · "+r.institution);
  $("#record .save").dataset.save=id;
  showBookmarks();
  set("#summary",r.summary);
  const tags=$("#keywords div");
  tags.replaceChildren();
  for (const word of r.keywords.split(",").map(s=>s.trim()).filter(Boolean)) {
    const link=document.createElement("a");
    link.href=url("studies",{q:word});
    link.textContent=word;
    tags.append(link);
  }
  $("#keywords").hidden=!tags.childElementCount;
  const doi=$("#doi");
  doi.hidden=!r.doi;
  if (r.doi) {
    doi.href="https://doi.org/"+r.doi.split("/").map(encodeURIComponent).join("/");
    set("#doi span",r.doi);
  }
  const area=document.createElement("a");
  area.href=url("studies",{area:r.area});
  area.textContent=areas[r.area];
  $("#meta-area").replaceChildren(area);
  set("#meta-method",methods[r.method]);
  set("#meta-started",shortDate(r.started));
  set("#meta-created",shortDate(r.created));
  set("#meta-updated",shortDate(r.updated));
  set("#meta-version",r.version);
  const room=topics.find(top=>top.id===r.area);
  $("#visit-room").href=url("index")+"#"+room.scene;
  $("#visit-room img").src="assets/images/"+room.image+".webp";
  const related=$(".related div");
  related.replaceChildren();
  for (const row of studies.filter(s=>s.area===r.area&&s.id!==id).slice(0,3)) {
    const link=document.createElement("a"),code=document.createElement("span"),title=document.createElement("span");
    code.textContent=row.id;
    title.textContent=row.title;
    link.href=url("study",{id:row.id});
    link.append(code,title);
    related.append(link);
  }
  cite(r);
  ownerActions(r);
  article.hidden=false;
}
window.addEventListener("pageshow",e=>{if (e.persisted) load()});
load();
