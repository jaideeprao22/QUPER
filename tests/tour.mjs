import assert from "node:assert/strict";

export async function playTour(page) {
  await page.goto("/");
  await page.waitForSelector(".live .opener");
  await page.evaluate(()=>{
    const status=document.querySelector("#tour-status");
    const log=()=>status.textContent;
    window.stopsSeen=[log()];
    new MutationObserver(()=>window.stopsSeen.push(log())).observe(status,{childList:true});
  });
  await page.click(".opener [data-play]");
  await page.waitForSelector('.tag[data-index="1"]:visible');
  await page.click(".pause");
  await page.waitForSelector(".resume");
  assert.equal(await page.inputValue("#altitude"),"1");
  await page.click(".resume");
  await page.waitForSelector(".pause",{state:"hidden",timeout:48000});
  await page.waitForSelector(".finale:visible");
  const log=await page.evaluate(()=>window.stopsSeen);
  assert.deepEqual(log.map(l=>l.split(" · ")[0]), await page.locator(".scene").evaluateAll(items=>items.map(item=>item.dataset.title)));
  assert.equal(await page.inputValue("#altitude"),"7");
  await page.click(".finale [data-play]");
  await page.waitForSelector(".pause");
  await page.keyboard.press("Escape");
  await page.waitForSelector(".resume");
  assert.equal(await page.inputValue("#altitude"),"0");
  console.log("Playback, pause, resume, replay and all eight stops passed.");
}
