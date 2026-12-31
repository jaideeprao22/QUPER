import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { readFile, readdir, mkdir, writeFile, rename, unlink } from "node:fs/promises";
import { extname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { checkStudy } from "./scripts/catalog.js";

const root = fileURLToPath(new URL(".", import.meta.url));
const defaultData = resolve(root,".data","studies");
const limit = 32 * 1024;
const types = {
  ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8",
  ".css":"text/css; charset=utf-8", ".svg":"image/svg+xml",
  ".woff2":"font/woff2", ".webp":"image/webp", ".txt":"text/plain; charset=utf-8"
};
const pages = new Set(["index","studies","study","areas","guide","about","register"].flatMap(p=>[p+".html",p+"-fr.html"]));
const publicFile = /^(?:assets\/(?:mark\.svg|fonts\/[a-z-]+\.(?:woff2|txt)|images\/[a-z-]+\.webp)|styles\/[a-z-]+\.css|scripts\/[a-z-]+\.js)$/;
const publicId = /^QP-\d{4}-[0-9A-F]{8}$/;

function json(res, status, value) {
  res.writeHead(status, {"Content-Type":"application/json; charset=utf-8", "Cache-Control":"private, no-store"});
  res.end(JSON.stringify(value));
}
function session(req) {
  const match = /(?:^|;\s*)quper_editor=([0-9a-f-]{36})(?:;|$)/.exec(req.headers.cookie || "");
  return match?.[1];
}
function visible({owner, ...study}, token) {
  return {...study, owned:Boolean(owner && token && owner===token)};
}
async function readJson(req,res) {
  const fail = status => json(res,status,{error:"body"});
  if (req.headers["content-type"]?.split(";")[0].trim().toLowerCase()!=="application/json") return fail(415);
  if (Number(req.headers["content-length"])>limit) return fail(413);
  let bytes=0;
  const chunks=[];
  for await (const chunk of req) {
    bytes+=chunk.length;
    if (bytes>limit) return fail(413);
    chunks.push(chunk);
  }
  try {
    const data = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (data && typeof data==="object" && !Array.isArray(data)) return data;
  } catch { /* invalid input */ }
  return fail(400);
}

// Single-process demo register. Serialize modifications and replace a whole
// record at a time so a browser never receives a partially written record.
function registry(dir) {
  let pending = Promise.resolve();
  const pathFor = id => resolve(dir, id+".json");
  async function get(id) {
    try { return JSON.parse(await readFile(pathFor(id),"utf8")); }
    catch (e) { if (e.code!=="ENOENT") throw e; }
  }
  async function list() {
    let files;
    try { files=await readdir(dir); }
    catch (e) { if (e.code==="ENOENT") return []; throw e; }
    const ids=files.filter(name=>name.endsWith(".json") && publicId.test(name.slice(0,-5)));
    return (await Promise.all(ids.map(name=>get(name.slice(0,-5))))).filter(Boolean);
  }
  async function change(req,res,id,data) {
    const method = req.method;
    const previous = id ? await get(id) : null;
    const token = session(req);
    if (id) {
      if (!previous) return json(res,404,{error:"missing"});
      if (!token || previous.owner!==token) return json(res,403,{error:"permission"});
      if (data.version!==previous.version) return json(res,409,{error:"version"});
      if (method==="DELETE") {
        await unlink(pathFor(id));
        return json(res,200,{withdrawn:id});
      }
    }
    const {clean,errors}=checkStudy(data);
    if (data.confirmed!==true || Object.keys(errors).length) return json(res,422,{error:"invalid",fields:Object.keys(errors)});
    const now = new Date().toISOString();
    const owner=token || randomUUID();
    let recordId=id;
    if (!recordId) {
      do {
        recordId="QP-"+now.slice(0,4)+"-"+randomUUID().slice(0,8).toUpperCase();
      } while (await get(recordId));
    }
    const record={
      ...clean, id:recordId, created:previous?.created || now, updated:now,
      version:(previous?.version||0)+1, owner
    };
    // Keep a new file out of directory listings until its contents are ready.
    await mkdir(dir,{recursive:true,mode:0o700});
    const temp=resolve(dir,randomUUID()+".tmp");
    try {
      await writeFile(temp,JSON.stringify(record)+"\n",{flag:"wx",mode:0o600});
      await rename(temp,pathFor(recordId));
    } catch (err) {
      await unlink(temp).catch(()=>{});
      throw err;
    }
    const secure = req.socket.encrypted || req.headers["x-forwarded-proto"]==="https";
    res.setHeader("Set-Cookie","quper_editor="+owner+"; HttpOnly; SameSite=Lax; Path=/api/studies; Max-Age=2592000"+(secure?"; Secure":""));
    return json(res,id?200:201,{study:visible(record,owner)});
  }

  return async (req,res,path)=>{
    const id=path.slice("/api/studies/".length);
    if (id && !publicId.test(id)) return json(res,404,{error:"missing"});
    if (req.method==="GET") {
      const token=session(req);
      if (id) {
        const study=await get(id);
        return study?json(res,200,{study:visible(study,token)}):json(res,404,{error:"missing"});
      }
      return json(res,200,{studies:(await list()).map(row=>visible(row,token))});
    }
    const allowed=id?["PUT","DELETE"]:["POST"];
    if (!allowed.includes(req.method)) {
      res.setHeader("Allow",["GET",...allowed].join(", "));
      return json(res,405,{error:"method"});
    }
    if (req.headers["sec-fetch-site"]==="cross-site") return json(res,403,{error:"permission"});
    const data=await readJson(req,res);
    if (!data) return;
    const result = pending.then(()=>change(req,res,id,data));
    pending = result.catch(()=>{});
    return result;
  };
}

async function serve(req,res,api) {
  res.setHeader("X-Content-Type-Options","nosniff");
  res.setHeader("Referrer-Policy","strict-origin-when-cross-origin");
  res.setHeader("Content-Security-Policy","default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'");
  const path=req.url.split("?")[0];
  if (path==="/api/studies" || path.startsWith("/api/studies/")) return api(req,res,path);
  const name=path==="/"?"index.html":path.slice(1);
  if (!pages.has(name) && !publicFile.test(name)) {
    res.writeHead(404,{"Content-Type":"text/plain; charset=utf-8"}).end("Page not found");
    return;
  }
  if (req.method!=="HEAD" && req.method!=="GET") return res.writeHead(405,{Allow:"GET, HEAD"}).end();
  const data=await readFile(resolve(root,name));
  res.writeHead(200,{
    "Content-Type":types[extname(name)], "Content-Length":data.byteLength,
    "Cache-Control":name.startsWith("assets/") ? "public, max-age=3600" : "no-cache"
  });
  res.end(req.method==="HEAD" ? undefined : data);
}

export function app({dataDir=defaultData}={}) {
  const api=registry(dataDir);
  return createServer((req,res)=>{
    serve(req,res,api).catch(e=>{
      if (res.headersSent || res.destroyed) return res.end();
      if (req.url.startsWith("/api/")) json(res,500,{error:"server"});
      else res.writeHead(e.code==="ENOENT"?404:500).end("Unable to load this file");
    });
  });
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const {values}=parseArgs({options:{
    port:{type:"string",default:process.env.PORT||"3000"},
    host:{type:"string",default:process.env.HOST||"127.0.0.1"}
  }});
  const server=app({dataDir:process.env.QUPER_DATA_DIR||defaultData});
  server.listen(Number(values.port),values.host,()=>{
    console.log("QUPER is running on http://"+values.host+":"+server.address().port+"/");
  });
}
