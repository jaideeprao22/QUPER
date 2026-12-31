import {checks} from "./catalog.js?health";
import {$,$$,url,match,registry,bookmarks,showBookmarks,areas,stages} from "./data.js?health";

const filter=$("#filters"), {q,area,stage,sort}=filter.elements;
const results=$("#results"), count=$("#results-count"), pagination=$("#pagination");
const pageSize=6;
let records=[], view="all", currentPage=1, filtered=[];
const views=$$("[data-view]");
const collator=new Intl.Collator("en",{sensitivity:"base"});
const selected=(el,value)=>[...el.options].some(o=>o.value===value)?value:el.options[0].value;

function loadQuery() {
  const query=new URLSearchParams(location.search);
  q.value=query.get("q")||"";
  area.value=selected(area,query.get("area"));
  stage.value=selected(stage,query.get("stage"));
  sort.value=selected(sort,query.get("sort"));
  view=query.get("saved")==="1"?"saved":"all";
  currentPage=Math.max(1,parseInt(query.get("page"),10)||1);
}
function syncQuery(push=false) {
  const values={};
  if (view!=="all") values[view]="1";
  if (q.value.trim()) values.q=q.value.trim();
  if (area.value) values.area=area.value;
  if (stage.value) values.stage=stage.value;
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
    heading.textContent="No matching studies";
    explanation.textContent="Try a broader search or change the filters.";
    action.textContent="Clear all filters";
    action.href=url("studies",view==="all"?null:{[view]:1});
  } else if (view==="saved") {
    heading.textContent="Your reading list is empty";
    explanation.textContent="Select a bookmark next to a study to keep it here on this device.";
    action.textContent="Browse studies";
    action.href=url("studies");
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
  const active=q.value.trim()||area.value||stage.value;
  $("#reset").hidden=!active && sort.value==="latest";
  filtered=records.filter(r=>(view==="saved"?saved.has(r.id):true)
    && (!area.value||area.value===r.area)
    && (!stage.value||stage.value===r.stage) && match(r,q.value));
  if (sort.value==="title") filtered.sort((a,b)=>collator.compare(a.title,b.title));
  else filtered.sort((a,b)=>(a.year-b.year)*(sort.value==="earliest"?1:-1));
  const total=filtered.length;
  const pages=Math.ceil(total/pageSize);
  currentPage=Math.max(1,Math.min(pages,currentPage));
  const start=(currentPage-1)*pageSize;
  count.textContent=total+(total===1?" study":" studies");
  $("#export").disabled=total===0;
  syncQuery(push);
  results.replaceChildren();
  pagination.replaceChildren();
  if (!total) return empty(active);
  for (const record of filtered.slice(start,start+pageSize)) {
    const row=$("#entry").content.cloneNode(true);
    const set=(name,value)=>{const el=row.querySelector(name);el.textContent=value;return el};
    set(".study-id",record.id);
    set(".status",stages[record.stage]).dataset.stage=record.stage;
    set(".subject",areas[record.area]);
    const link=set(".study-title",record.title);
    link.href=url("study",{id:record.id});
    link.addEventListener("click",()=>{
      try {sessionStorage.setItem("quper.previous",JSON.stringify({id:record.id,search:location.search}))} catch {}
    });
    set(".byline",record.authors);
    set("time",record.year).dateTime=record.year;
    row.querySelector(".save").dataset.save=record.id;
    results.append(row);
  }
  showBookmarks();
  if (pages>1) {
    pageButton("Previous",currentPage-1);
    for (let n=1;n<=pages;n++) {
      if (n===1||n===pages||Math.abs(n-currentPage)<=1) pageButton(n,n,n===currentPage);
      else if (Math.abs(n-currentPage)===2) pagination.append(document.createTextNode("…"));
    }
    pageButton("Next",currentPage+1);
  }
}

function refresh() {
  records=registry().studies;
  paint();
}

function update() {currentPage=1;paint()}
q.addEventListener("input",update);
for (const select of [area,stage,sort]) select.addEventListener("change",update);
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
  const rows=[["ID","Title","Area","Stage","Authors","Journal","Year","DOI","People and data","Quantum computer","Main result (AUC)","In plain words",...checks]];
  for (const r of filtered) rows.push([r.id,r.title,areas[r.area],stages[r.stage],r.authors,r.journal,r.year,"https://doi.org/"+r.doi,r.data,r.hardware,r.result,r.summary,...r.checks]);
  const content="\ufeff"+rows.map(row=>row.map(csvCell).join(",")).join("\r\n");
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([content],{type:"text/csv;charset=utf-8"}));
  a.download="QUPER-studies.csv";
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
