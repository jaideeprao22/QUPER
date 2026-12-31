import {$,$$,url,registry,match,showBookmarks,toggleBookmark} from "./data.js?health";

const lookup=$("#lookup"), form=lookup.querySelector("form");
const query=form.elements.q;
const results=$(".quick-results"), all=$("#all-matches");
let choices=[];
function search() {
  const text=query.value.trim();
  const hits=choices.filter(row=>match(row,text));
  results.replaceChildren();
  const note=document.createElement("p");
  note.textContent=!text?"Recent studies":!hits.length
    ?"No studies match. Try another word.":"Matching studies";
  results.append(note);
  for (const study of hits.slice(0,5)) {
    const a=document.createElement("a"),label=document.createElement("span"),info=document.createElement("small");
    a.href=url("study",{id:study.id});
    info.textContent=study.id+" · "+study.authors;
    label.append(info,study.title);
    a.append(label);
    results.append(a);
  }
  all.href=url("studies",text?{q:text}:null);
  all.firstChild.textContent=text?"See results":"Browse all studies";
}
async function show(dialog) {
  document.dispatchEvent(new Event("menuopen"));
  $("dialog[open]")?.close();
  dialog.showModal();
  dialog.scrollTop=0;
  if (dialog===lookup) {
    form.reset();
    query.focus({preventScroll:true});
    results.textContent="Loading studies…";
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
document.addEventListener("click",event=>{
  const button=event.target.closest("[data-save]");
  if (!button) return;
  if (!toggleBookmark(button.dataset.save)) {
    const hint="Enable browser storage to save studies on this device.";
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
