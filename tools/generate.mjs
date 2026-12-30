import { writeFile, mkdir } from "node:fs/promises";
import { mark, pageShell } from "./layout.mjs";
import { homePage } from "./tour.mjs";
import { residences } from "./residences.mjs";
import { amenities } from "./amenities.mjs";
import { architecture } from "./architecture.mjs";
import { location } from "./location.mjs";
import { gallery } from "./gallery.mjs";
import { viewing } from "./viewing.mjs";
import { homes } from "./content.mjs";
import { floorPlan } from "./plans.mjs";

import { french } from "./fr.mjs";

const pages = [homePage, residences, amenities, architecture, location, gallery, viewing];
const output = (name, data) => writeFile(new URL("../" + name, import.meta.url), data);
await mkdir(new URL("../assets/plans/", import.meta.url), {recursive:true});
await output("assets/mark.svg", mark.replace('aria-hidden="true"', 'xmlns="http://www.w3.org/2000/svg"').replace('currentColor','#475787') + '\n');
for (const home of homes) {
  const plan = floorPlan(home);
  await output("assets/plans/" + home.id + ".svg", plan);
  await output("assets/plans/" + home.id + "-fr.svg", french(plan));
}
for (const page of pages) {
  const html = pageShell(page);
  await output(page.page + ".html", html);
  await output(page.page + "-fr.html", french(html));
}
console.log(`Built ${pages.length} pages and ${homes.length} floor plans in English and French.`);
