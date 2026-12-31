import {areas,stages,studies} from "./catalog.js?health";
export {areas,stages};
export const $=sel=>document.querySelector(sel);
export const $$=sel=>[...document.querySelectorAll(sel)];
export const url=(page,query)=>page+".html"+(query?"?"+new URLSearchParams(query):"");
const normalize=text=>text.toLowerCase().normalize("NFD").replace(/\p{M}/gu,"").trim();
export function match(study,q) {
  const text=normalize([study.id,study.title,study.summary,study.authors,study.journal,study.year,study.doi,study.hardware,study.data,areas[study.area]].join(" "));
  return normalize(q).split(/\s+/).every(term=>text.includes(term));
}
export function readLocal(key,fallback) {
  try {return JSON.parse(localStorage.getItem(key))??fallback} catch {return fallback}
}
export function writeLocal(key,value) {
  try {localStorage.setItem(key,JSON.stringify(value));return true} catch {return false}
}
const saveKey="quper.health.bookmarks";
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
    const label=on?"Remove from saved studies":"Save study";
    btn.setAttribute("aria-label",label);
    btn.title=label;
    const text=btn.querySelector("span");
    if (text) text.textContent=on?"Saved":"Save study";
  });
}

export function registry() { return {studies}; }
