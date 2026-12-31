import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {context,shell} from "../tools/layout.mjs";
import {pages} from "../tools/pages.mjs";
import {tour} from "../tools/tour.mjs";
import {register} from "../tools/register.mjs";
import {studies,areas,checks,stages} from "../scripts/catalog.js";

test("Published health evidence",()=>{
  assert.deepEqual(studies.map(s=>s.id),["QUPER-2026-001","QUPER-2026-002","QUPER-2026-003"]);
  assert.deepEqual(studies.map(s=>s.area),Object.keys(areas));
  assert.equal(Object.keys(stages).length,5);
  for(const s of studies){
    assert.equal(s.stage,"1");
    assert.equal(s.checks.length,checks.length);
    assert.match(s.doi,/^10[.]/);
  }
});
test("Generated pages match the templates",()=>{
  const ctx=context();
  for(const item of [tour(ctx),...pages(ctx),register(ctx)]){
    const html=readFileSync(ctx.url(item.page),"utf8");
    assert.ok(html===shell(ctx,item),item.page);
    assert.doesNotMatch(html,/data-lang|data-view="mine"|QP-\d|\bdemo\b|\bsample\b/i);
  }
});
