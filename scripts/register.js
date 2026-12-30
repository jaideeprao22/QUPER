import {$,$$,t,url,fr,registry,modify,shortDate,areas,statuses,methods,readLocal,writeLocal} from "./data.js";
import {fields,checkStudy} from "./catalog.js";

const form=$("#submission"), steps=$$(".form-step"), controls=form.elements;
const id=new URLSearchParams(location.search).get("edit");
const draftKey="quper.studies.draft", transferKey="quper.transfer."+(id||"new");
const item=key=>controls.namedItem(key);
const error=$("#form-error"), next=$("#continue"), saved=$("#draft-saved");
let index=0, original=null, busy=false, browserOnly=false, dirty=false;
const values=()=>Object.fromEntries(Object.keys(fields).map(name=>[name,item(name).value]));
const fill=data=>Object.keys(fields).forEach(name=>{item(name).value=typeof data?.[name]==="string"?data[name]:""});
const check=()=>checkStudy(values(),fr);
const focus=el=>{
  el.focus({preventScroll:true});
  if (el.getBoundingClientRect().top<5 || el.getBoundingClientRect().bottom>innerHeight) el.scrollIntoView({block:"center"});
};
const clearDraft=()=>{try {localStorage.removeItem(draftKey)} catch { /* Storage disabled. */ }};
const draft=()=>readLocal(draftKey,null);
const message=(target,copy)=>{target.textContent=copy;target.hidden=!copy};
function invalid(field,reason) {
  const input=item(field);
  if (reason) input.setAttribute("aria-invalid","true");
  else input.removeAttribute("aria-invalid");
  message($("#error-"+field),reason||"");
}
function valid(n) {
  const {errors}=check();
  let first;
  for (const input of steps[n].querySelectorAll("[name]")) {
    invalid(input.name,errors[input.name]);
    if (errors[input.name]&&!first) first=input;
  }
  if (first) {focus(first);return false}
  return true;
}
function review() {
  const {clean}=check();
  const labels={...clean,area:areas[clean.area],status:statuses[clean.status],method:methods[clean.method],started:shortDate(clean.started)};
  for (const dd of $$("[data-detail]")) {
    const value=labels[dd.dataset.detail];
    dd.textContent=value||"";
    dd.parentElement.hidden=!value;
  }
}
function stage(n,shouldFocus=true) {
  index=n;
  if (n===2) review();
  steps.forEach((s,i)=>s.hidden=i!==n);
  $$(".steps li").forEach((s,i)=>{
    if (i===n) s.setAttribute("aria-current","step");
    else s.removeAttribute("aria-current");
    s.classList.toggle("done",i<n);
  });
  $("#back").hidden=n===0;
  $("#save-draft").hidden=!!original||n===2;
  next.querySelector("span").textContent=n!==2?t("Continue","Continuer"):original
     ?t("Save changes","Mettre à jour"):t("Register study","Inscrire l’étude");
  saved.textContent="";
  message(error,"");
  if (shouldFocus) focus(steps[n].querySelector("h2"));
}

let loadedDraft=null;
function begin(data={},move=false) {
  $("#draft-prompt").hidden=true;
  form.hidden=false;
  fill(data.fields);
  let n=Number.isInteger(data.step)?Math.min(2,Math.max(0,data.step)):0;
  const {errors}=check();
  for (const name of Object.keys(errors)) n=Math.min(n,+item(name).closest("[data-step]").dataset.step);
  stage(n,move);
}

function blocked(heading,text) {
  $("#broken h2").textContent=heading;
  $("#broken p").textContent=text;
  $("#broken").hidden=false;
}

async function init() {
  const {studies,localOnly,unavailable}=await registry();
  browserOnly=localOnly;
  $("#loading").hidden=true;
  if (unavailable) return blocked(t("Register unavailable","Registre indisponible"),
    t("We couldn’t reach the register. Reload the page to reconnect.","Impossible de joindre le registre. Rechargez la page pour réessayer."));
  if (id) {
    original=studies.find(s=>s.id===id);
    if (!original?.owned) return blocked(t("Editing unavailable","Modification indisponible"),
      t("Only the browser used to list a study can change its details. Check that the listing and its cookie still exist.",
        "Seul le navigateur utilisé pour l’inscription peut modifier une fiche. Vérifiez que la fiche et le cookie existent toujours."));
    $(".registration-photo h1").textContent=t("Edit study","Modifier l’étude");
  }
  if (browserOnly) {
    $('[data-step="0"] .intro').textContent=t("Browser-only demo. New studies will stay in this browser. Use sample details only.",
      "Démonstration locale. Les études resteront dans ce navigateur. Utilisez des données fictives.");
    $(".confirmation span").textContent=t("I have permission to save these sample details in this browser.",
      "Je suis autorisé à enregistrer ces données fictives dans ce navigateur.");
  }
  let transfer;
  try {
    transfer=JSON.parse(sessionStorage.getItem(transferKey));
    sessionStorage.removeItem(transferKey);
  } catch { /* Cross-language transfer is optional. */ }
  if (transfer && transfer.version===original?.version && Date.now()-transfer.time<120000) {
    loadedDraft=transfer.draftTime??null;
    return begin(transfer);
  }
  if (original) return begin({fields:original});
  const existing=draft();
  if (!existing?.fields) return begin();
  $("#draft-prompt").hidden=false;
  $("#draft-prompt p").textContent=(existing.fields.title||t("Untitled study","Étude sans titre"))+" · "+shortDate(existing.time);
  $("#resume").onclick=()=>{loadedDraft=existing.time;begin(existing,true)};
  $("#fresh").onclick=()=>begin({},true);
  $("#discard").onclick=()=>{
    clearDraft();
    if (draft()) $("#draft-note").textContent=t("Unable to remove the draft.","Suppression impossible.");
    else begin({},true);
  };
}

for (const link of $$("[data-lang]")) link.addEventListener("click",()=>{
  if (form.hidden || busy) return;
  try {
    sessionStorage.setItem(transferKey,JSON.stringify({time:Date.now(),step:index,fields:values(),
      version:original?.version,draftTime:loadedDraft}));
  } catch { /* Storage disabled. */ }
});

form.addEventListener("input",e=>{
  const name=e.target.name;
  if (name==="confirmed") {
    $("#permission-error").hidden=true;
    e.target.removeAttribute("aria-invalid");
  } else if (Object.hasOwn(fields,name)) {
    dirty=true;
    item("confirmed").checked=false;
    if (e.target.matches('[aria-invalid="true"]')) invalid(name,check().errors[name]);
    saved.textContent="";
  }
  message(error,"");
});
$("#back").onclick=()=>stage(index-1);
for (const b of $$("[data-edit]")) b.onclick=()=>stage(+b.dataset.edit);
let replaceDraft=false;
$("#save-draft").onclick=()=>{
  const existing=draft();
  if (existing?.time && existing.time!==loadedDraft && !replaceDraft) {
    replaceDraft=true;
    saved.textContent=t("This replaces your other draft. Select Save draft again to confirm.",
      "Ceci remplacera l’autre brouillon. Sélectionnez à nouveau Enregistrer pour confirmer.");
    return;
  }
  const time=new Date().toISOString();
  if (writeLocal(draftKey,{time,fields:values(),step:index})) {
    loadedDraft=time;
    dirty=false;
    replaceDraft=false;
    saved.textContent=t("Draft saved on this device.","Brouillon enregistré sur cet appareil.");
  } else {
    saved.textContent=t("Draft unavailable. Enable browser storage to save a draft.","Activez le stockage du navigateur pour conserver un brouillon.");
  }
};

function success(study) {
  form.hidden=true;
  $("#success").hidden=false;
  $("#success .eyebrow").textContent=study.id;
  $("#success h2").textContent=original?t("Changes saved.","Modifications enregistrées."):t("Study registered.","Étude inscrite.");
  $(".result-name").textContent=study.title;
  $(".result-copy").textContent=browserOnly
    ?t("This record is available only in this browser.","Cette fiche est disponible uniquement dans ce navigateur.")
    :t("Your record is visible in this demo register. Use My studies in this browser to edit or withdraw it for 30 days.",
      "Votre fiche est visible dans le registre de démonstration. Ouvrez Mes études dans ce navigateur pour la modifier ou la retirer pendant 30 jours.");
  $("#view-study").href=url("study",{id:study.id});
  focus($("#success h2"));
}

form.addEventListener("submit",async event=>{
  event.preventDefault();
  if (busy) return;
  if (index<2) {if (valid(index)) stage(index+1);return}
  if (!item("confirmed").checked) {
    $("#permission-error").hidden=false;
    item("confirmed").setAttribute("aria-invalid","true");
    focus(item("confirmed"));return;
  }
  const {clean,errors}=check();
  if (Object.keys(errors).length) {
    stage(+item(Object.keys(errors)[0]).closest("[data-step]").dataset.step);
    valid(index);return;
  }
  busy=true;
  form.setAttribute("aria-busy","true");
  for (const b of form.querySelectorAll("button,input")) b.disabled=true;
  try {
    const study=await modify(original?"PUT":"POST",{...clean,confirmed:true},original);
    if (loadedDraft && draft()?.time===loadedDraft) clearDraft();
    dirty=false;
    success(study);
  } catch(e) {
    message(error,e.message);
    error.scrollIntoView({block:"nearest"});
  } finally {
    form.removeAttribute("aria-busy");
    for (const b of form.querySelectorAll("button,input")) b.disabled=false;
    busy=false;
  }
});
window.addEventListener("pageshow",e=>{if (e.persisted&&id&&!dirty) location.reload()});
init();
