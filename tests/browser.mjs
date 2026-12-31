import { chromium } from "playwright";
import assert from "node:assert/strict";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { app } from "../server.mjs";
import { studies,stages } from "../scripts/catalog.js";

const server=process.env.SITE_URL?null:app().listen(0,"127.0.0.1");
if(server) await once(server,"listening");
const baseURL=process.env.SITE_URL||"http://127.0.0.1:"+server.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||undefined});
try {
  const page=await browser.newPage({baseURL,reducedMotion:"reduce"});
  const errors=[];
  page.on("pageerror",e=>{errors.push(e.message);console.error(e.message)});
  page.on("response",r=>{if(r.status()>=400) console.log(r.status(),r.url())});
  page.setDefaultTimeout(8000);
  const clean=text=>assert.doesNotMatch(text,/\b(?:demo|sample)\b|QP-\d{4}-|My studies|Register a study/i);
  async function visit(path) {
    const response=await page.goto(path,{waitUntil:"domcontentloaded"});
    assert.equal(response.status(),200,path);
    await page.waitForSelector(".register-cta");
    assert.equal(await page.innerText(".register-cta").then(t=>t.toLowerCase()),"suggest a study");
    clean(await page.locator("body").textContent());
    console.log(response.url(),await page.title());
  }
  await visit("/");
  await page.waitForSelector(".registry-intro");
  assert.equal(await page.locator(".detail-text a[href='studies.html']").count(),5);
  await page.click(".utility [data-open=lookup]");
  await page.waitForSelector(".quick-results a");
  assert.equal(await page.locator(".quick-results a").count(),studies.length);
  await page.fill("#lookup input","QP-");
  assert.equal(await page.locator(".quick-results a").count(),0);
  await page.fill("#lookup input","Kutílek");
  assert.equal(await page.locator(".quick-results a").count(),1);
  for(const file of ["index","areas","guide","about","register","studies"]) await visit(file+".html");
  await page.waitForSelector(".entry");
  const ids=studies.map(r=>r.id);
  assert.deepEqual((await page.locator(".entry .study-id").allTextContents()).sort(),ids);
  await page.fill("#filters [name=q]","QP-");
  await page.waitForSelector(".empty");
  await page.fill("#filters [name=q]","Moradi");
  assert.equal(await page.textContent(".entry .study-id"),ids[0]);
  await page.click("#reset");
  await page.selectOption("#filters [name=stage]","5");
  await page.waitForSelector(".empty");
  await page.click("#reset");
  const [csv]=await Promise.all([page.waitForEvent("download"),page.click("#export")]);
  const data=await readFile(await csv.path(),"utf8");
  clean(data);
  assert.equal(data.trim().split(/\r?\n/).length,4);
  console.log("Both searches, stage filter and CSV passed");
  for(const r of studies) {
    assert.ok(data.includes(r.id)&&data.includes(r.doi));
    await visit("study.html?id="+r.id);
    await page.waitForSelector("#record");
    const content=await page.textContent("#record");
    clean(content);
    for(const field of [r.title,r.authors,r.hardware,r.data,r.result,r.summary,stages[r.stage]]) assert.ok(content.includes(field),field);
    assert.equal(await page.getAttribute("#doi","href"),"https://doi.org/"+r.doi);
    assert.deepEqual(await page.locator("[id^=check-]").allTextContents(),r.checks);
  }
  assert.deepEqual(errors,[]);
} finally {
  await browser.close();
  server?.close();
}
