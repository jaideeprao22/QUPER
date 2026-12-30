import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import { extname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { homes } from "./tools/content.mjs";
import { times, dateRange, dateInVerbier } from "./tools/schedule.mjs";

const root = fileURLToPath(new URL(".", import.meta.url));
const defaultData = resolve(root,".data","viewings");
const maxBytes = 10 * 1024;
const types = {
  ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8",
  ".css":"text/css; charset=utf-8", ".svg":"image/svg+xml",
  ".woff2":"font/woff2", ".webp":"image/webp", ".txt":"text/plain; charset=utf-8"
};
const pages = new Set(["index","residences","gallery","location","architecture","amenities","viewing"].flatMap(p=>[p+".html",p+"-fr.html"]));
const publicFile = /^(?:assets\/(?:mark\.svg|fonts\/[a-z-]+\.(?:woff2|txt)|images\/[a-z-]+\.webp|plans\/[a-z-]+\.svg)|styles\/[a-z-]+\.css|scripts\/[a-z-]+\.js)$/;
const allowedHomes = new Set(["all", ...homes.map(home=>home.id)]);

export function validate(data, now) {
  if (!data || typeof data !== "object" || Array.isArray(data)) return {error:"A request object is required."};
  const keys = ["name","email","home","format","date","time","message"];
  const clean = Object.fromEntries(keys.map(k => [k, typeof data[k] === "string" ? data[k].trim() : ""]));
  if (!clean.name || clean.name.length > 100 || /[\x00-\x1F]/.test(clean.name))
    return {error:"Enter a name of up to 100 characters."};
  if (clean.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(clean.email))
    return {error:"Enter a valid email address."};
  if (!["person","video"].includes(clean.format) || !allowedHomes.has(clean.home))
    return {error:"Choose an available residence and type of visit."};
  if (!times.includes(clean.time)) return {error:"Choose an available time."};
  if (!/^\d{4}-\d{2}-\d{2}$/.test(clean.date)) return {error:"Choose a date from the calendar."};
  const day = Date.parse(clean.date);
  const distance = (day - Date.parse(dateInVerbier(now))) / 86400000;
  if (!Number.isFinite(day) || new Date(day).toISOString().slice(0,10) !== clean.date ||
      distance < 1 || distance > dateRange)
    return {error:"Choose a new date within the next " + dateRange + " days."};
  if (clean.message.length > 1200) return {error:"Keep the message under 1,200 characters."};
  return {clean};
}

function sendJson(res, status, value) {
  res.writeHead(status, {"Content-Type":"application/json; charset=utf-8", "Cache-Control":"no-store"});
  res.end(JSON.stringify(value));
}

async function acceptViewing(req, res, dataDir) {
  if (req.method !== "POST") {
    res.setHeader("Allow","POST");
    return sendJson(res,405,{error:"Use POST."});
  }
  if (req.headers["sec-fetch-site"] === "cross-site") return sendJson(res,403,{error:"Use the viewing form on this site."});
  if (req.headers["content-type"]?.split(";")[0].trim().toLowerCase() !== "application/json")
    return sendJson(res,415,{error:"Send JSON data."});
  if (Number(req.headers["content-length"]) > maxBytes) return sendJson(res,413,{error:"Request too large."});
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > maxBytes) return sendJson(res,413,{error:"Request too large."});
    chunks.push(chunk);
  }
  let data;
  try { data = JSON.parse(Buffer.concat(chunks).toString("utf8")); }
  catch { return sendJson(res,400,{error:"Invalid JSON."}); }
  const now = new Date();
  const {error,clean} = validate(data,now);
  if (error) return sendJson(res,422,{error});
  const id = randomUUID();
  const reference = "QP-" + id.slice(0,8).toUpperCase();
  await mkdir(dataDir,{recursive:true,mode:0o700});
  const record = {reference, created:now.toISOString(), zone:"Europe/Zurich", ...clean};
  await writeFile(resolve(dataDir,id+".json"), JSON.stringify(record,null,2)+"\n", {flag:"wx",mode:0o600});
  sendJson(res,201,{reference});
}

async function serve(req, res, dataDir) {
  res.setHeader("X-Content-Type-Options","nosniff");
  res.setHeader("Referrer-Policy","strict-origin-when-cross-origin");
  res.setHeader("Content-Security-Policy", "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'");
  const path = req.url.split("?")[0];
  if (path === "/api/viewings") return acceptViewing(req,res,dataDir);
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, {Allow:"GET, HEAD"}).end();
    return;
  }
  const name = path === "/" ? "index.html" : path.slice(1);
  if (!pages.has(name) && !publicFile.test(name)) {
    res.writeHead(404, {"Content-Type":"text/plain; charset=utf-8"}).end("Page not found");
    return;
  }
  const data = await readFile(resolve(root,name));
  res.writeHead(200, {
    "Content-Type":types[extname(name)],
    "Content-Length":data.byteLength,
    "Cache-Control":name.startsWith("assets/") ? "public, max-age=3600" : "no-cache"
  });
  res.end(req.method === "HEAD" ? undefined : data);
}

export function app({dataDir = defaultData} = {}) {
  return createServer((req,res) => {
    serve(req,res,dataDir).catch(error => {
      if (res.headersSent || res.destroyed) return res.end();
      if (req.url.startsWith("/api/")) sendJson(res,500,{error:"The request could not be saved. Please try again."});
      else res.writeHead(error.code === "ENOENT" ? 404 : 500).end("Unable to load this file");
    });
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const {values} = parseArgs({options:{
    port:{type:"string",default:process.env.PORT || "3000"},
    host:{type:"string",default:process.env.HOST || "127.0.0.1"}
  }});
  const port = Number(values.port);
  const server = app({dataDir: process.env.QUPER_DATA_DIR || defaultData});
  server.listen(port, values.host, () => {
    console.log(`QUPER is running on http://${values.host}:${server.address().port}/`);
  });
}
