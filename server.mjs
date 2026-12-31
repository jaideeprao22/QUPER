import {createServer} from "node:http";
import {readFile} from "node:fs/promises";
import {extname, resolve} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
import {parseArgs} from "node:util";

const root = fileURLToPath(new URL(".", import.meta.url));
const types = {
  ".html":"text/html; charset=utf-8", ".js":"text/javascript; charset=utf-8",
  ".css":"text/css; charset=utf-8", ".svg":"image/svg+xml",
  ".woff2":"font/woff2", ".webp":"image/webp", ".txt":"text/plain; charset=utf-8"
};
const pages = new Set(["index","studies","study","areas","guide","about","register"].map(p=>p+".html"));
const publicFile = /^(?:assets\/(?:mark\.svg|fonts\/[a-z-]+\.(?:woff2|txt)|images\/[a-z-]+\.webp)|styles\/[a-z-]+\.css|scripts\/[a-z-]+\.js)$/;
async function serve(req,res) {
  res.setHeader("X-Content-Type-Options","nosniff");
  res.setHeader("Referrer-Policy","strict-origin-when-cross-origin");
  res.setHeader("Content-Security-Policy","default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'");
  const path=req.url.split("?")[0];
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

export function app() {
  return createServer((req,res)=>{
    serve(req,res).catch(e=>{
      if (res.headersSent || res.destroyed) return res.end();
      res.writeHead(e.code==="ENOENT"?404:500).end("Unable to load this file");
    });
  });
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const {values}=parseArgs({options:{
    port:{type:"string",default:process.env.PORT||"3000"},
    host:{type:"string",default:process.env.HOST||"127.0.0.1"}
  }});
  const server=app();
  server.listen(Number(values.port),values.host,()=>{
    console.log("QUPER is running on http://"+values.host+":"+server.address().port+"/");
  });
}
