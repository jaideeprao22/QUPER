import { chromium } from "playwright";
import assert from "node:assert/strict";
import { once } from "node:events";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { app } from "../server.mjs";
import { stops } from "../tools/content.mjs";

// Run on a throwaway port and a throwaway request directory.
const dataDir = await mkdtemp(join(tmpdir(),"quper-browser-"));
const server=app({dataDir}).listen(0,"127.0.0.1");
await once(server,"listening");
const origin = "http://127.0.0.1:" + server.address().port;
const failures = [];
let browser;

async function page(width, height, reduce=false) {
  const p=await browser.newPage({
    viewport:{width,height},hasTouch:width<640,isMobile:width<640,
    reducedMotion:reduce?"reduce":"no-preference",baseURL:origin
  });
  p.setDefaultTimeout(7500);
  p.on("pageerror",err=>failures.push(err.message));
  p.on("response",res=>{if(res.status()>=400)failures.push(res.status()+" "+res.url());});
  return p;
}

try {
  browser = await chromium.launch({headless:true,executablePath:process.env.CHROME_PATH||undefined});
  const p=await page(1440,900);
  await p.goto("/");
  await p.waitForSelector(".live .stage");
  await p.locator("[data-cover=verbier]").click();
  assert.equal(await p.locator(".explore").getAttribute("href"),"location.html");
  await p.locator("[data-cover=sky]").click();

  await p.mouse.move(415,600);
  await p.mouse.wheel(0,1058);
  await p.waitForSelector('#entrance:not([hidden])');
  await p.waitForSelector(".pin[data-stop='1']:visible");
  await p.keyboard.press("ArrowDown");
  await p.waitForSelector('.pin[data-stop="2"]:visible');
  await p.keyboard.press("End");
  await p.waitForSelector(".finale:not([hidden])");
  await p.click("#replay");
  await p.waitForSelector(".pause:visible");
  await p.click(".pause");
  await p.waitForSelector(".opener:not([hidden])");
  await p.click(".resume");
  await p.waitForSelector('.pin[data-stop="1"]:visible');
  await p.click(".pause");
  await p.click(".resume");
  assert.match(await p.textContent("#tour-status"),/Entrance/);
  await p.keyboard.press("Escape");

  // A second selection has the same URL and must still restart playback.
  for (let visit=0; visit<2; visit++) {
    await p.click(".menu-toggle");
    await p.click('#site-menu a[href$="#tour"]');
    await p.waitForURL("**/index.html#tour");
    await p.waitForSelector(".pause:visible");
    await p.keyboard.press("Escape");
    await p.waitForSelector(".pause",{state:"hidden"});
  }

  await p.click(".plans-button");
  await p.click('#plan-list a[href*="plan=ridge"]');
  await p.waitForSelector('#plan-ridge[open]');
  await p.click("#plan-ridge .zoom-plan");
  assert.equal(await p.locator(".plan-drawing.zoomed").count(),1);
  const [download] = await Promise.all([p.waitForEvent("download"),p.click('#plan-ridge [download]')]);
  assert.equal(download.suggestedFilename(),"QUPER-ridge.svg");
  await p.keyboard.press("Escape");
  await p.click("[data-save=ridge]");
  await p.reload();
  await p.click(".utility [data-open=saved]");
  await p.waitForSelector('#saved [data-saved=ridge]:visible');
  await p.keyboard.press("Escape");
  await p.click('.utility [data-open=search]');
  await p.fill("#search input","gallery");
  await p.keyboard.press("Enter");
  await p.waitForURL("**/gallery.html");
  await p.click("[data-filter=Interiors]");
  assert.equal(await p.locator(".photo-grid figure:visible").count(),3);
  await p.click('[data-image=suite]');
  await p.keyboard.press("ArrowLeft");
  await p.waitForSelector('#viewer[open] img[src$="penthouse.webp"]');
  await p.keyboard.press("Escape");
  await p.click("[data-filter=Landscape]");
  await p.click('[data-image=verbier]');
  assert.equal(await p.locator("#viewer [data-step]:visible").count(),0);
  await p.keyboard.press("Escape");
  console.log("Desktop tour, floor plans, downloads, bookmarks, search and gallery passed.");
  await p.close();

  const mobile=await page(390,844,true);
  await mobile.goto("/index.html");
  for (const stop of stops) {
    await mobile.waitForFunction(id=>!document.getElementById(id).hidden,stop.id);
    assert.equal(await mobile.locator(".scene:not([hidden])").first().getAttribute("id"),stop.id);
    if (stop.tags) {
      const point = mobile.locator(".pin:visible");
      assert.equal(await point.count(),1,stop.id);
      const rect=await point.boundingBox();
      assert.ok(rect.x>=1 && rect.x+rect.width<=340,stop.id+" pin fits");
    }
    await mobile.keyboard.press("ArrowRight");
  }
  await mobile.click(".menu-toggle");
  await mobile.click("#site-menu a[href='location.html']");
  await mobile.waitForURL("**/location.html");
  await mobile.tap("[data-location='2']");
  await mobile.waitForSelector("#place-2[open]");
  await mobile.click(".menu-toggle");
  await mobile.click("#site-menu a[href='residences.html']");
  await mobile.waitForURL("**/residences.html");
  await mobile.tap("[data-plan=summit]");
  await mobile.tap("#plan-summit .button");
  await mobile.waitForURL("**/viewing.html?home=summit");
  assert.equal(await mobile.inputValue("select"),"summit");
  await mobile.check('[value="video"]');
  await mobile.tap("#later");
  await mobile.locator('[name=date]').nth(2).check();
  await mobile.check('[value="16:00"]');
  const selectedDate=await mobile.inputValue("[name=date]:checked");
  await mobile.tap(".menu-toggle");
  await mobile.tap("#site-menu [data-open=languages]");
  await mobile.tap("[data-lang=fr]");
  await mobile.waitForURL("**/viewing-fr.html?*");
  assert.equal(await mobile.inputValue("select"),"summit");
  assert.equal(await mobile.inputValue("[name=date]:checked"),selectedDate);
  assert.equal(await mobile.inputValue("[name=time]:checked"),"16:00");
  assert.equal(await mobile.inputValue("[name=format]:checked"),"video");
  await mobile.tap("#continue");
  await mobile.tap("#edit");
  await mobile.tap("#continue");
  await mobile.tap("#send");
  assert.equal((await readdir(dataDir)).length,0,"Required fields block empty submission");
  await mobile.fill("[name=name]","Camille Test");
  await mobile.fill("[name=email]","camille@example.com");
  await mobile.fill("[name=message]","Une visite vidéo.");
  await mobile.tap("#send");
  await mobile.waitForSelector("#receipt h2");
  assert.match(await mobile.textContent("#receipt h2"),/enregistrée/);
  const files=await readdir(dataDir);
  assert.equal(files.length,1);
  const request=JSON.parse(await readFile(join(dataDir,files[0]),"utf8"));
  assert.equal(request.home,"summit");
  assert.equal(request.date,selectedDate);
  assert.equal(request.format,"video");
  assert.equal(request.time,"16:00");
  assert.ok((await mobile.textContent("#reference")).includes(request.reference));
  await mobile.tap("#another");
  await mobile.waitForSelector("#continue");
  console.log("Mobile stops, map, menu, language switch, form validation and local receipt passed.");
  await mobile.close();

  const compact = await page(320,568,true);
  for (const suffix of [".html","-fr.html"]) {
    for (const slug of ["index","location","residences","architecture","amenities","gallery","viewing"]) {
      await compact.goto("/"+slug+suffix);
      await compact.evaluate(()=>document.fonts.ready);
      const width=await compact.evaluate(()=>document.documentElement.scrollWidth);
      assert.equal(width,320,slug+suffix+" has horizontal overflow");
    }
  }
  assert.deepEqual(failures,[]);
  console.log("Compact layout and resource checks passed in both languages.");
} finally {
  await browser?.close();
  await new Promise(resolve=>server.close(resolve));
  await rm(dataDir,{recursive:true,force:true});
}
