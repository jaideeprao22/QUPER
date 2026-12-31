import {writeFile} from "node:fs/promises";
import {mark} from "./ui.mjs";
import {context, shell} from "./layout.mjs";
import {tour} from "./tour.mjs";
import {pages} from "./pages.mjs";
import {register} from "./register.mjs";

const output=(name,data)=>writeFile(new URL("../"+name,import.meta.url),data);
await output("assets/mark.svg",mark.replace("<svg ",'<svg xmlns="http://www.w3.org/2000/svg" ').replaceAll("currentColor","#8272ce")+"\n");
let count=0;
for (const fr of [false,true]) {
  const ctx=context(fr);
  for (const item of [tour(ctx),...pages(ctx),register(ctx)]) {
    await output(ctx.url(item.page),shell(ctx,item));
    count++;
  }
}
console.log("Built "+count+" pages in English and French.");
