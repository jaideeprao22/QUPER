import {vocabulary,examples,checkStudy} from "./catalog.js";

export const $=sel=>document.querySelector(sel);
export const $$=sel=>[...document.querySelectorAll(sel)];
export const fr=document.documentElement.lang==="fr";
export const {t,topics,areas,methods,statuses}=vocabulary(fr);
export const url=(page,query)=>page+(fr?"-fr":"")+".html"+(query?"?"+new URLSearchParams(query):"");
export const shortDate=day=>new Date(day).toLocaleDateString(fr?"fr-FR":"en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
export const byDate=(a,b)=>b.created.localeCompare(a.created);
const normalize=text=>text.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").trim();
export function match(study,q) {
  const text=normalize([study.id,study.title,study.summary,study.institution,study.lead,areas[study.area],study.keywords].join(" "));
  return normalize(q).split(/\s+/).every(term=>text.includes(term));
}
export function readLocal(key,fallback) {
  try {return JSON.parse(localStorage.getItem(key))??fallback} catch {return fallback}
}
export function writeLocal(key,value) {
  try {localStorage.setItem(key,JSON.stringify(value));return true} catch {return false}
}
const saveKey="quper.studies.bookmarks";
export function bookmarks() {
  const value=readLocal(saveKey,[]);
  return new Set(Array.isArray(value)?value:[]);
}
export function toggleBookmark(id) {
  const saved=bookmarks();
  if (!saved.delete(id)) saved.add(id);
  if (!writeLocal(saveKey,[...saved])) return false;
  window.dispatchEvent(new Event("bookmarks"));
  return true;
}
export function showBookmarks() {
  const saved=bookmarks();
  $$(".saved-link").forEach(link=>link.classList.toggle("has-saved",!!saved.size));
  $$("[data-save]").forEach(btn=>{
    const on=saved.has(btn.dataset.save);
    btn.setAttribute("aria-pressed",String(on));
    const label=on?t("Remove from saved studies","Retirer des études enregistrées"):t("Save study","Enregistrer l’étude");
    btn.setAttribute("aria-label",label);
    btn.title=label;
    const text=btn.querySelector("span");
    if (text) text.textContent=on?t("Saved","Enregistrée"):t("Save study","Enregistrer");
  });
}

let localOnly=false;
const key="quper.studies.records";
function localStudies() {
  const list=readLocal(key,[]);
  return Array.isArray(list)?list.filter(study=>study && /^QP-\d{4}-[0-9A-F]{8}$/.test(study.id) && !Object.keys(checkStudy(study).errors).length):[];
}
const endpoint="api/studies";
export async function registry() {
  let added,unavailable=false;
  try {
    const response=await fetch(endpoint,{cache:"no-store",signal:AbortSignal.timeout(9000)});
    localOnly=[404,405,501].includes(response.status) ||
      (response.ok && response.headers.get("content-type")?.includes("text/html"));
    if (localOnly) added=localStudies();
    else {
      if (!response.ok) throw new Error();
      added=(await response.json()).studies;
      if (!Array.isArray(added)) throw new Error();
    }
  } catch {unavailable=true;added=[]}
  return {studies:[...added,...examples(fr)].sort(byDate),localOnly,unavailable};
}
function fail(code) {
  const errors={
    version:t("This record changed in another tab. Reload it before editing.","Cette fiche a changé dans un autre onglet. Rechargez-la avant de la modifier."),
    missing:t("This study is no longer listed.","Cette étude ne figure plus au registre."),
    permission:t("Changes require the browser that registered this study and its original cookie.","Utilisez le navigateur et le cookie d’origine pour modifier la fiche."),
    invalid:t("Check the fields and confirm permission to list the study.","Vérifiez les champs et confirmez l’autorisation de publier."),
    storage:t("This device could not save the record. Check your browser’s storage settings.","Impossible d’enregistrer la fiche. Vérifiez le stockage du navigateur.")
  };
  throw new Error(errors[code]||t("We couldn’t confirm the change. Check the register before trying again.","La modification n’a pas pu être confirmée. Vérifiez le registre avant de réessayer."));
}

export async function modify(action,record,original=null) {
  if (localOnly) {
    const rows=localStudies();
    const old=original && rows.find(r=>r.id===original.id);
    if (original && !old) fail("missing");
    if (old && old.version!==original.version) fail("version");
    const now=new Date().toISOString();
    let study=null;
    const rest=rows.filter(r=>r!==old);
    if (action!=="DELETE") {
      const {errors,clean}=checkStudy(record,fr);
      if (Object.keys(errors).length||record.confirmed!==true) fail("invalid");
      const random=crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8,"0").toUpperCase();
      study={...clean,id:old?.id||"QP-"+now.slice(0,4)+"-"+random,created:old?.created||now,updated:now,version:(old?.version||0)+1,owned:true};
      rest.unshift(study);
    }
    if (!writeLocal(key,rest)) fail("storage");
    return study;
  }
  let response,reply;
  try {
    response=await fetch(endpoint+(original?"/"+encodeURIComponent(original.id):""),{
      method:action,headers:{"Content-Type":"application/json","Accept":"application/json"},
      body:JSON.stringify({...record,version:original?.version}),signal:AbortSignal.timeout(12000)
    });
    reply=await response.json();
  } catch {fail("network")}
  if (!response.ok) fail(reply.error);
  if (action==="DELETE"?reply.withdrawn!==original.id:!reply.study?.id) fail("missing");
  return reply.study;
}
