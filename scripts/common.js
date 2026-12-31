import {$,$$,t,url,registry,match,showBookmarks,toggleBookmark} from "./data.js";

const lookup=$("#lookup"), form=lookup.querySelector("form");
const query=form.elements.q;
const results=$(".quick-results"), all=$("#all-matches");
let choices=[];
function search() {
  const text=query.value.trim();
  const hits=choices.filter(row=>match(row,text));
  results.replaceChildren();
  const note=document.createElement("p");
  note.textContent=!text?t("Recent studies","Études récentes"):!hits.length
    ?t("No studies match. Try another word.","Aucun résultat. Essayez un autre terme."):t("Matching studies","Résultats");
  results.append(note);
  for (const study of hits.slice(0,5)) {
    const a=document.createElement("a"),label=document.createElement("span"),info=document.createElement("small");
    a.href=url("study",{id:study.id});
    info.textContent=study.id+" · "+study.lead;
    label.append(info,study.title);
    a.append(label);
    results.append(a);
  }
  all.href=url("studies",text?{q:text}:null);
  all.firstChild.textContent=text?t("See results","Voir les résultats"):t("Browse all studies","Voir toutes les études");
}
async function show(dialog) {
  document.dispatchEvent(new Event("menuopen"));
  $("dialog[open]")?.close();
  dialog.showModal();
  dialog.scrollTop=0;
  if (dialog===lookup) {
    form.reset();
    query.focus({preventScroll:true});
    results.textContent=t("Loading studies…","Chargement…");
    const {studies}=await registry();
    choices=studies;
    search();
  }
}
query.addEventListener("input",search);
query.addEventListener("keydown",event=>{
  if (event.key==="ArrowDown") {event.preventDefault();results.querySelector("a")?.focus()}
});
for (const button of $$("[data-open]")) {
  button.addEventListener("click",()=>show(document.getElementById(button.dataset.open)));
}
for (const dialog of $$("dialog")) {
  dialog.querySelector("[data-close]")?.addEventListener("click",()=>dialog.close());
  dialog.addEventListener("click",event=>{
    if (event.target.closest("a[href]")) {dialog.close();return}
    if (event.target!==dialog) return;
    const rect=dialog.getBoundingClientRect();
    if (event.clientX<rect.left || event.clientX>rect.right || event.clientY<rect.top || event.clientY>rect.bottom) dialog.close();
  });
}
for (const link of $$("[data-lang]")) link.addEventListener("click",()=>{
  const next=new URL(link.href);
  next.search=location.search;
  next.hash=location.hash;
  link.href=next;
});
document.addEventListener("click",event=>{
  const button=event.target.closest("[data-save]");
  if (!button) return;
  if (!toggleBookmark(button.dataset.save)) {
    const hint=t("Enable browser storage to save studies on this device.","Activez le stockage de votre navigateur pour enregistrer les études.");
    const note=document.createElement("p");
    note.className="notice";
    note.role="alert";
    note.textContent=hint;
    button.after(note);
    setTimeout(()=>note.remove(),5500);
  }
});
showBookmarks();
window.addEventListener("bookmarks",showBookmarks);
window.addEventListener("storage",showBookmarks);
window.addEventListener("pageshow",showBookmarks);
window.addEventListener("pagehide",()=>$$("dialog[open]").forEach(d=>d.close()));
