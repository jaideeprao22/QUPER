import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtemp, rm, readFile, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { chromium } from "playwright";
import { app } from "../server.mjs";
import { playTour } from "./tour.mjs";

const dataDir=await mkdtemp(join(tmpdir(),"quper-browser-"));
const server=app({dataDir}).listen(0,"127.0.0.1");
await once(server,"listening");
const origin="http://127.0.0.1:"+server.address().port;
const failures=[];
let browser;

async function tab(width,height,reduce=false) {
  const page=await browser.newPage({baseURL:origin,viewport:{width,height},hasTouch:width<640,
    isMobile:width<640,reducedMotion:reduce?"reduce":"no-preference"});
  page.setDefaultTimeout(9000);
  page.on("pageerror",e=>failures.push(e.message));
  page.on("response",r=>{if(r.status()>=400) failures.push(r.status()+" "+r.url())});
  return page;
}
const see=(page,selector)=>page.locator(selector).waitFor({state:"visible"});
const text=(page,selector)=>page.locator(selector).innerText();
async function download(page,selector) {
  const [item]=await Promise.all([page.waitForEvent("download"),page.click(selector)]);
  return {name:item.suggestedFilename(),data:await readFile(await item.path(),"utf8")};
}

async function explore() {
  const p=await tab(1366,768);
  await p.goto("/");
  await p.evaluate(async()=>{
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll(".scene img")].map(img=>img.decode()));
  });
  assert.equal(await p.locator(".scene").count(),8);
  await p.mouse.wheel(0,755);
  await see(p,'.tag[data-index="1"]');
  await p.click('.tag[data-index="1"] span');
  await see(p,'.tag[data-index="2"]');
  await p.click('.tag[data-index="2"] span');
  await see(p,"#detail-quantum");
  await p.click("#detail-quantum .detail-text a");
  await p.waitForURL("**/studies.html?area=systems");
  await see(p,".entry:first-child");
  assert.equal(await text(p,"#results-count"),"3 studies");
  await p.goto("/index.html#processor");
  await see(p,'[data-room="3"]');
  await p.keyboard.press("ArrowDown");
  await see(p,'.tag[data-index="4"]');
  await p.click('.travel [data-move="-1"]');
  await see(p,'.tag[data-index="3"]');
  await p.click(".directory-trigger");
  await p.click('#directory [data-go="5"]');
  await see(p,'.tag[data-index="5"]');
  await p.keyboard.press("Home");
  await see(p,".opener .hero-actions");
  await p.click(".utility [data-open=lookup]");
  await p.fill("#lookup input","Mira Sen");
  await see(p,".quick-results a:first-of-type");
  await p.press("#lookup input","Enter");
  await p.waitForURL("**/studies.html?q=Mira+Sen");
  await see(p,".entry:first-child");
  assert.match(await text(p,".entry:first-child .byline"),/Mira Sen/);
  await p.close();
  console.log("Scroll, room markers, research links, keyboard and quick search passed.");
}

async function browse(){
  const p=await tab(1400,850,true);
  await p.goto("/studies.html");
  await see(p,".entry:first-child");
  assert.equal(await text(p,"#results-count"),"15 studies");
  assert.equal(await p.locator(".entry").count(),6);
  await p.click("#pagination button:last-child");
  assert.match(p.url(),/page=2/);
  await p.selectOption("#filters [name=area]","cooling");
  assert.equal(await text(p,"#results-count"),"3 studies");
  await p.selectOption("#filters [name=status]","planned");
  assert.ok(await p.locator(".entry").count()>=1);
  await p.fill("#filters [name=q]","impossible keyword xyz");
  await see(p,".empty");
  assert.equal(await p.isDisabled("#export"),true);
  await p.click("#reset");
  await p.selectOption("#filters [name=sort]","earliest");
  assert.equal(await text(p,".entry:first-child .study-id"),"QP-2026-0001");
  await p.selectOption("#filters [name=sort]","latest");
  const full=await download(p,"#export");
  assert.match(full.name,/\.csv$/);
  assert.equal(full.data.trim().split("\r\n").length,16);
  await p.click(".entry:first-child [data-save]");
  await p.reload();
  await p.click("[data-view=saved]");
  await see(p,".entry:first-child");
  assert.equal(await text(p,"#results-count"),"1 study");
  await p.click(".entry .study-title");
  await see(p,"#record");
  assert.equal(await text(p,"#record .study-id"),"QP-2026-0015");
  assert.equal(await p.isVisible("#edit-study"),false);
  await p.click('[data-open="citation"]');
  const ref=await download(p,"#bib");
  assert.equal(ref.name,"QP-2026-0015.bib");
  assert.match(ref.data,/@misc\{QP-2026-0015,/);
  await p.keyboard.press("Escape");
  await p.click("#back-list");
  await p.waitForURL("**/studies.html?saved=1");
  await p.click(".entry [data-save]");
  await see(p,".empty");
  await p.goto("/study.html?id=unknown");
  await p.waitForFunction(()=>document.querySelector("#waiting h1")?.textContent==="Study not found");
  await p.close();
  console.log("Search, filtering, sorting, pagination, saved records, CSV and BibTeX passed.");
}

async function fillStart(p,title) {
  await p.fill("#entry-title",title);
  await p.selectOption("#entry-area","processors");
  await p.selectOption("#entry-method","experiment");
  await p.selectOption("#entry-status","active");
  await p.fill("#entry-started","2026-01-21");
  await p.fill("#entry-keywords","oxide, resonator");
  await p.click("#continue");
}
async function fillTeam(p) {
  await p.fill("#entry-lead","Reva Sample");
  await p.fill("#entry-institution","Example Lab");
  await p.fill("#entry-summary","We compare two preparations of a chip surface and measure the lifetime of the qubits.");
}
async function submit(p) {
  await p.check("[name=confirmed]");
  await p.click("#continue");
  await see(p,"#success");
  return text(p,"#success .eyebrow");
}

async function publish() {
  const p=await tab(390,844,true);
  await p.goto("/register.html");
  await p.tap("#continue");
  await see(p,"#error-title");
  assert.equal(await p.getAttribute("#entry-title","aria-invalid"),"true");
  const title="= A study of <chip surfaces> & defects";
  await fillStart(p,title);
  await fillTeam(p);
  await p.fill("#entry-doi","invalid");
  await p.click("#continue");
  await see(p,"#error-doi");
  await p.fill("#entry-doi","https://doi.org/10.1234/paper.1");
  await p.click("#save-draft");
  await p.reload();
  await p.tap("#resume");
  assert.equal(await p.inputValue("#entry-lead"),"Reva Sample");
  await p.tap(".menu-toggle");
  await p.tap("#menu [data-open=languages]");
  await p.tap('[data-lang=fr]');
  await p.waitForURL("**/register-fr.html");
  await see(p,"#entry-lead");
  assert.equal(await p.inputValue("#entry-title"),title);
  await p.click("#continue");
  await see(p,'[data-detail="title"]');
  assert.equal(await p.textContent('[data-detail="title"]'),title);
  assert.equal(await p.textContent('[data-detail="doi"]'),"10.1234/paper.1");
  await p.click('[data-edit="0"]');
  await p.click("#continue");
  await p.click("#continue");
  await p.click("#continue");
  await see(p,"#permission-error");
  const id=await submit(p);
  assert.match(id,/^QP-\d{4}-[A-F0-9]{8}$/);
  assert.equal(await p.evaluate(()=>localStorage.getItem("quper.studies.draft")),null);
  await p.click("#view-study");
  await see(p,"#edit-study");
  assert.equal(await p.textContent("#record h1"),title);
  const visitor=await tab(1280,800,true);
  await visitor.goto("/studies.html?q="+id);
  await see(visitor,".entry:first-child");
  const csv=await download(visitor,"#export");
  assert.ok(csv.data.includes("\"'"+title+"\""));
  await visitor.click(".study-title");
  await see(visitor,"#record");
  assert.equal(await visitor.isVisible("#edit-study"),false);
  assert.equal(await visitor.isVisible("#withdraw"),false);
  await p.click("#edit-study");
  await p.fill("#entry-title","Defect measurements on chip surfaces");
  await p.click("#continue");
  await p.click("#continue");
  assert.equal(await submit(p),id);
  await p.click("#view-study");
  await see(p,"#edit-study");
  assert.equal(await text(p,"#meta-version"),"2");
  await visitor.reload();
  await see(visitor,"#record");
  assert.equal(await text(visitor,"#record h1"),"Defect measurements on chip surfaces");
  await p.click("#withdraw");
  await p.click("#cancel");
  await p.click("#withdraw");
  await p.click("#remove");
  await p.waitForURL("**/studies-fr.html?mine=1");
  await see(p,".empty");
  assert.deepEqual(await readdir(dataDir),[]);
  await visitor.reload();
  await visitor.waitForFunction(()=>document.querySelector("#waiting h1")?.textContent==="Study not found");
  await p.close();await visitor.close();
  console.log("Phone validation, drafts, French handoff, submission, second reader, editing and withdrawal passed.");
}

async function staticHosting() {
  const p=await tab(360,740,true);
  await p.route("**/api/studies",r=>r.fulfill({contentType:"text/html",body:"<!doctype html>"}));
  await p.goto("/register.html");
  await see(p,"#submission");
  assert.match(await text(p,".intro:visible"),/Browser-only/);
  await fillStart(p,"Local chip study");
  await fillTeam(p);
  await p.click("#continue");
  const id=await submit(p);
  await p.goto("/studies.html?mine=1");
  await see(p,".entry");
  assert.equal(await text(p,".study-id"),id);
  await p.click(".study-title");
  await p.click("#withdraw");
  await p.click("#remove");
  await see(p,".empty");
  await p.close();
  console.log("Browser-only fallback passed.");
}

try {
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined});
  await explore();
  await browse();
  await publish();
  await staticHosting();
  const p=await tab(1280,800);
  await playTour(p);
  await p.close();
  assert.deepEqual(failures,[]);
} finally {
  await browser?.close();
  server.close();
  await rm(dataDir,{force:true,recursive:true});
}
