import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { app, validate } from "../server.mjs";
import { dateInVerbier } from "../tools/schedule.mjs";
import { homes, stops } from "../tools/content.mjs";
import { floorPlan } from "../tools/plans.mjs";
import { french } from "../tools/fr.mjs";

const dataDir = await mkdtemp(join(tmpdir(),"quper-"));
const server = app({dataDir});
let url;
before(async()=>{
  server.listen(0,"127.0.0.1");
  await once(server,"listening");
  url = "http://127.0.0.1:"+server.address().port+"/";
});
after(async()=>{
  await new Promise(resolve => server.close(resolve));
  await rm(dataDir,{recursive:true,force:true});
});

const day = (date, offset) => new Date(Date.parse(date)+offset*86400000).toISOString().slice(0,10);
const sample = {
  name:"Alex Sample",email:"alex@example.com",home:"ridge",date:day(dateInVerbier(),2),
  time:"13:00",format:"video", message:"Could we see the floor plans?"
};

test("All English and French pages link to existing public files and valid fragments",async()=>{
  const pages = (await readdir(".")).filter(name=>name.endsWith(".html"));
  assert.equal(pages.length,14);
  const found = new Map();
  const destinations = new Set();
  for (const page of pages) {
    const response = await fetch(url+page);
    assert.equal(response.status,200,page);
    const html = await response.text();
    assert.equal((html.match(/<h1[> ]/g)||[]).length,1,page);
    assert.ok(!html.includes('href="#"'));
    assert.ok(!/(?:src|srcset)="https?:/i.test(html));
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(ids.length,new Set(ids).size,"Duplicate ID in "+page);
    found.set(page,new Set(ids));
    if (page.endsWith("-fr.html")) {
      assert.match(html,/<html lang="fr"/);
      assert.equal(html, french(await readFile(page.replace("-fr.html",".html"),"utf8")));
    }
    for (const [,href] of html.matchAll(/(?:href|src|srcset|data-url)="([^"]+)"/g)) {
      if (href.startsWith("mailto:")) continue;
      destinations.add(new URL(href,url+page).href);
    }
  }
  const assets = new Set();
  for (const address of destinations) {
    const dest = new URL(address);
    assert.equal(dest.origin, new URL(url).origin);
    const page = dest.pathname.slice(1);
    if (!found.has(page)) assets.add(page);
    if (dest.hash && dest.hash!=="#tour") assert.ok(found.get(page)?.has(dest.hash.slice(1)),address);
  }
  for (const file of assets) {
    const result = await fetch(url+file,{method:"HEAD"});
    assert.equal(result.status,200,file);
    assert.ok(Number(result.headers.get("content-length"))>0,file);
  }
});

test("Tour photography, chalet data and plan drawings stay in sync",async()=>{
  assert.ok(stops.length>6);
  for (const stop of stops) {
    const image = await readFile("assets/images/"+stop.image+".webp");
    assert.equal(image.subarray(8,12).toString(),"WEBP");
  }
  for (const home of homes) {
    const svg = await readFile("assets/plans/"+home.id+".svg","utf8");
    assert.equal(svg,floorPlan(home));
    assert.equal((svg.match(/>Bedroom \d</g)||[]).length,home.beds);
    assert.equal(french(svg),await readFile("assets/plans/"+home.id+"-fr.svg","utf8"));
  }
});

test("Only the intended site files are served",async()=>{
  const home=await fetch(url);
  assert.match(await home.text(),/Alpine Chalets in Verbier/);
  for (const file of [".git/config","server.mjs","tools/content.mjs",".data/viewings/", "portrait.png","sculpture.js","style.css","site.js","assets/","tests/site.test.mjs"]) {
    assert.equal((await fetch(url+file)).status,404,file);
  }
});

test("Local date and request validation cover Swiss midnight and seasonal changes",()=>{
  const winter=new Date("2026-12-31T23:08Z");
  assert.equal(dateInVerbier(winter),"2027-01-01");
  assert.equal(dateInVerbier(new Date("2027-07-02T22:20Z")),"2027-07-03");
  const record={...sample,date:"2027-01-02"};
  assert.deepEqual(validate(record,winter).clean,record);
  for (const bad of [{email:"123"}, {name:"  "}, {date:"2027-01-01"}, {date:"2027-02-29"},
    {date:"2028-01-02"},{date:"2027-03-03"}, {home:"x"},{format:"unknown"},{time:"11:00"},{message:"x".repeat(1201)}]) {
    assert.ok(validate({...record,...bad},winter).error,JSON.stringify(bad).slice(0,50));
  }
  assert.ok(validate({...record,date:"2027-03-02"},winter).clean);
});

test("The viewing API keeps clean requests private and rejects incomplete data",async()=>{
  const address=url+"api/viewings";
  const post=(data,headers={})=>fetch(address,{method:"POST",headers:{"Content-Type":"application/json",...headers},body:data});
  assert.equal((await fetch(address)).status,405);
  assert.equal((await post("x")).status,400);
  assert.equal((await post(JSON.stringify({name:"Alex"}))).status,422);
  assert.equal((await post("{}",{"Content-Type":"text/plain"})).status,415);
  assert.equal((await post("x".repeat(11000))).status,413);
  assert.deepEqual(await readdir(dataDir),[]);
  const saved = await post(JSON.stringify({...sample,ignored:"unneeded"}));
  assert.equal(saved.status,201);
  const {reference}=await saved.json();
  assert.match(reference,/^QP-[0-9A-F]{8}$/);
  const files=await readdir(dataDir);
  assert.equal(files.length,1);
  const record=JSON.parse(await readFile(join(dataDir,files[0]),"utf8"));
  assert.equal(record.reference,reference);
  assert.equal(record.zone,"Europe/Zurich");
  assert.equal(record.ignored,undefined);
  for (const [key,value] of Object.entries(sample)) assert.equal(record[key],value);
  assert.equal((await fetch(url+".data/viewings/"+files[0])).status,404);
});
