import {$,url,registry,areas,stages,showBookmarks} from "./data.js?health";

const id=new URLSearchParams(location.search).get("id");
const waiting=$("#waiting"), article=$("#record");
const address=id=>new URL(url("study",{id}),location.href).href;
const set=(selector,text)=>{const el=$(selector);el.textContent=text;return el};

function missing() {
  article.hidden=true;
  waiting.hidden=false;
  set("#waiting h1","Study not found");
  set("#waiting p","Check the study ID or return to the register.");
}

async function copy(text,target) {
  try {
    await navigator.clipboard.writeText(text);
    target.textContent="Copied";
    setTimeout(()=>{target.textContent=""},2400);
  } catch {
    const field=document.createElement("textarea");
    field.readOnly=true;
    field.value=text;
    field.setAttribute("aria-label","Copy this text");
    target.replaceChildren("Select and copy",field);
    field.focus();field.select();
  }
}

function cite(study) {
  const {authors,title,journal,year,id,doi}=study;
  const citation=authors+". "+title+". "+journal+" ("+year+"). https://doi.org/"+doi+" · "+id;
  set("#reference",citation);
  $("#copy-link").onclick=()=>copy(address(id),$("#copy-feedback"));
  $("#copy-citation").onclick=()=>copy(citation,$("#citation-note"));
  const bibValue=value=>String(value).replace(/[\\{}]/g,"").replace(/([#$%&_])/g,"\\$1");
  const fields={author:authors.split(", ").map(a=>a.replace(/ (\S+)$/,", $1")).join(" and "),title,year,journal,doi,url:"https://doi.org/"+doi};
  const bib="@article{"+id+",\n"+Object.entries(fields).map(([k,v])=>"  "+k+" = {"+bibValue(v)+"}").join(",\n")+"\n}\n";
  const output=$("#bib");
  if (output.href) URL.revokeObjectURL(output.href);
  output.href=URL.createObjectURL(new Blob([bib],{type:"application/x-bibtex;charset=utf-8"}));
  output.download=id+".bib";
}
async function load() {
  const {studies}=await registry();
  const r=studies.find(s=>s.id===id);
  if (!r) return missing();
  document.title=r.title+" — QUPER";
  try {
    const source=JSON.parse(sessionStorage.getItem("quper.previous"));
    if (source?.id===id && source.search.startsWith("?")) $("#back-list").href=url("studies")+source.search;
  } catch {}
  set(".study-id",id);
  set(".status",stages[r.stage]);
  set(".origin",r.journal+" · "+r.year);
  waiting.hidden=true;
  set("#record h1",r.title);
  set(".byline",r.authors);
  $("#record .save").dataset.save=id;
  showBookmarks();
  set("#summary",r.summary);
  set("#people",r.data);
  set("#hardware",r.hardware);
  set("#result",r.result);
  set("#published",r.journal+", "+r.year);
  r.checks.forEach((value,i)=>set("#check-"+i,value));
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
  const related=$(".related div");
  related.replaceChildren();
  for (const row of studies.filter(s=>s.id!==id).slice(0,3)) {
    const link=document.createElement("a"),code=document.createElement("span"),title=document.createElement("span");
    code.textContent=row.id;
    title.textContent=row.title;
    link.href=url("study",{id:row.id});
    link.append(code,title);
    related.append(link);
  }
  cite(r);
  article.hidden=false;
}
window.addEventListener("pageshow",e=>{if (e.persisted) load()});
load();
