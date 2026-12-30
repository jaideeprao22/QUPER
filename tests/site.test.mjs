import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdtemp, rm, readFile, readdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { app } from "../server.mjs";
import { checkStudy, examples, fields, vocabulary } from "../scripts/catalog.js";
import { context, shell } from "../tools/layout.mjs";
import { route, tour } from "../tools/tour.mjs";
import { pages } from "../tools/pages.mjs";
import { register } from "../tools/register.mjs";

const sample={title:"Photons in a glass waveguide",area:"photonics",method:"experiment",
  started:"2024-02-29",status:"planned",summary:"We will measure photon collection efficiency across several glass substrates.",
  lead:"Jules Example",institution:"Sample Research Lab",keywords:"optics, glass",doi:"",confirmed:true};

test("Samples are bilingual, internally consistent and cover every research area",()=>{
  const en=examples(),fr=examples(true);
  assert.equal(en.length,15);
  assert.equal(new Set(en.map(row=>row.id)).size,15);
  assert.deepEqual(en.map(row=>row.id),fr.map(row=>row.id));
  for (const [i,row] of en.entries()) {
    assert.notEqual(row.title,fr[i].title);
    assert.equal(row.area,fr[i].area);
    assert.equal(row.example,true);
    assert.deepEqual(checkStudy(row).errors,{});
    assert.deepEqual(checkStudy(fr[i],true).errors,{});
  }
  for (const topic of vocabulary().topics) {
    assert.equal(en.filter(row=>row.area===topic.id).length,3);
    assert.ok(route(context(false)).some(s=>s.id===topic.scene&&s.area===topic.id));
  }
});

test("Study validation accepts real calendar dates and normalizes input",()=>{
  const good=checkStudy({...sample,lead:"  Jules   Example  ",doi:"https://doi.org/10.1234/paper.1",owned:true});
  assert.deepEqual(good.errors,{});
  assert.equal(good.clean.lead,"Jules Example");
  assert.equal(good.clean.doi,"10.1234/paper.1");
  assert.deepEqual(Object.keys(good.clean),Object.keys(fields));
  for (const [key,value] of Object.entries({
    title:"Hi",institution:[],summary:3,started:"2023-02-29",doi:"https://example.org/paper",
    lead:"z".repeat(101),area:"constructor",method:"unknown",status:"",keywords:"a".repeat(181)
  })) {
    const data={...sample,[key]:value};
    assert.ok(checkStudy(data).errors[key],key);
    assert.notEqual(checkStudy(data).errors[key],checkStudy(data,true).errors[key]);
  }
  assert.ok(checkStudy({...sample,status:"completed",started:"2199-12-12"}).errors.started);
});

test("Generated pages, scene names, asset references and language links are up to date",async()=>{
  const resources=new Set();
  for (const fr of [false,true]) {
    const ctx=context(fr);
    assert.deepEqual(route(ctx).map(s=>s.id),["tower","entrance","quantum","processor","cooling","photonics","control","crown"]);
    const built=[tour(ctx),...pages(ctx),register(ctx)];
    assert.equal(built.length,7);
    for (const item of built) {
      const name=ctx.url(item.page);
      const content=await readFile(new URL("../"+name,import.meta.url),"utf8");
      assert.ok(content===shell(ctx,item),"Run npm run build to refresh "+name);
      assert.ok(content.includes('lang="'+(fr?"fr":"en")+'"'));
      assert.ok(content.includes('href="'+context(!fr).url(item.page)+'"'));
      const ids=[...content.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
      assert.equal(ids.length,new Set(ids).size,name+" has duplicate IDs");
      for (const m of content.matchAll(/\s(?:src|href|srcset)="([^"]+)"/g)) {
        const ref=m[1].split(/[?#]/)[0];
        if(ref) resources.add(ref);
      }
    }
  }
  for(const file of resources) {
    assert.doesNotMatch(file,/^https?:/);
    assert.ok((await readFile(new URL("../"+file,import.meta.url))).length>0);
  }
});

async function host(t) {
  const dataDir=await mkdtemp(join(tmpdir(),"quper-api-"));
  const server=app({dataDir}).listen(0,"127.0.0.1");
  await once(server,"listening");
  t.after(async()=>{
    server.close();
    await rm(dataDir,{recursive:true,force:true});
  });
  const get=(path,options)=>fetch("http://127.0.0.1:"+server.address().port+path,options);
  async function send(body,method="POST",id="",cookie="") {
    const response=await get("/api/studies"+(id?"/"+id:""),{
      method,body:JSON.stringify(body),headers:{"Content-Type":"application/json",cookie}
    });
    return {code:response.status,cookie:response.headers.get("set-cookie"),...await response.json()};
  }
  return {get,send,dataDir};
}

test("Server serves the tower and public assets only",async t=>{
  const {get}=await host(t);
  for (const path of ["/","/index-fr.html","/register.html","/assets/images/vertical.webp","/assets/fonts/playfair-italic.woff2","/scripts/tour.js"]) {
    const r=await get(path,{method:"HEAD"});
    assert.equal(r.status,200,path);
    assert.ok(Number(r.headers.get("content-length"))>0);
    assert.equal(await r.text(),"");
  }
  for (const path of ["/.git/config","/.data/studies/","/server.mjs","/tools/generate.mjs","/tests/browser.mjs","/nonexistent.html","/assets/images/unknown.webp"]) {
    assert.equal((await get(path)).status,404,path);
  }
  assert.equal((await get("/",{method:"POST"})).status,405);
});

test("Invalid or unconfirmed submissions never write a record",async t=>{
  const {get,send,dataDir}=await host(t);
  assert.equal((await send({...sample,confirmed:false})).code,422);
  assert.equal((await send({...sample,area:"other"})).code,422);
  assert.equal((await send({...sample,summary:"y".repeat(34000)})).code,413);
  assert.equal((await send(null)).code,400);
  assert.equal((await get("/api/studies",{method:"POST",body:"nonsense"})).status,415);
  assert.equal((await get("/api/studies",{method:"POST",headers:{"Content-Type":"application/json"},body:"{"})).status,400);
  assert.equal((await get("/api/studies",{method:"PUT"})).status,405);
  assert.deepEqual(await readdir(dataDir),[]);
});

test("Only the registering browser can revise or withdraw a public study",async t=>{
  const {get,send,dataDir}=await host(t);
  const added=await send({...sample,id:"ignored",owner:"ignored",example:true});
  assert.equal(added.code,201);
  assert.match(added.cookie,/HttpOnly/);
  assert.match(added.cookie,/Max-Age=2592000/);
  const {id}=added.study;
  assert.match(id,/^QP-\d{4}-[A-F0-9]{8}$/);
  assert.equal(added.study.owned,true);
  assert.equal(added.study.example,undefined);
  const path="/api/studies/"+id;
  const cookie=added.cookie.split(";")[0];
  const {study}=await (await get(path)).json();
  assert.equal(study.owned,false);
  assert.equal(study.owner,undefined);
  assert.equal(study.version,1);
  assert.equal((await (await get("/api/studies",{headers:{cookie}})).json()).studies[0].owned,true);
  assert.equal((await get("/.data/studies/"+id+".json")).status,404);
  assert.equal((await send({...sample,version:1},"PUT",id)).code,403);
  assert.equal((await send({version:1},"DELETE",id)).code,403);
  const changes=await Promise.all(["Blue","Red"].map(colour=>send({...sample,title:colour+" shift",version:1},"PUT",id,cookie)));
  assert.deepEqual(changes.map(r=>r.code).sort(),[200,409]);
  const latest=changes.find(c=>c.code===200).study;
  assert.equal(latest.version,2);
  assert.equal(latest.created,study.created);
  assert.equal((await send({version:1},"DELETE",id,cookie)).code,409);
  assert.equal((await send({version:2},"DELETE",id,cookie)).withdrawn,id);
  assert.equal((await get(path)).status,404);
  assert.deepEqual(await readdir(dataDir),[]);
});

test("Concurrent submissions are separate records and readers only see complete saves",async t=>{
  const {get,send,dataDir}=await host(t);
  const snapshots=[];
  const submissions=Array.from({length:12},(_,i)=>send({...sample,title:"Independent sample "+i}));
  for (let n=0;n<6;n++) {
    const response=await get("/api/studies");
    assert.equal(response.status,200);
    const {studies}=await response.json();
    snapshots.push(studies);
  }
  const saved=await Promise.all(submissions);
  const ids=new Set(saved.map(r=>r.study.id));
  assert.equal(ids.size,submissions.length);
  for(const studies of snapshots)for(const row of studies) {
    assert.equal(row.owned,false);
    assert.ok(ids.has(row.id));
    assert.equal(row.summary,sample.summary);
  }
  const files=await readdir(dataDir);
  assert.equal(files.length,submissions.length);
  assert.ok(files.every(file=>file.endsWith(".json")));
  const cookie=saved[0].cookie.split(";")[0];
  const mine=await (await get("/api/studies",{headers:{cookie}})).json();
  assert.deepEqual(mine.studies.filter(s=>s.owned).map(s=>s.id),[saved[0].study.id]);
});
