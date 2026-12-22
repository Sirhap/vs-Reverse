import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createStockTitleMenu,stepStockTitleMenu} from "../core/stock-title-menu.mjs";
import {stockCreditLines} from "../core/stock-credits.mjs";
const archive="net/play5d/game/bvn/";
const src=path=>readFileSync(new URL("../../../decompiled/main/scripts/"+archive+path,import.meta.url),"utf8");
test("the web release appends its two publisher rows to the six authored contributor credits",()=>{
  const base=/return "(.*?)";/.exec(src("state/CreditsState.as"))[1];
  const appended=[...src("web/GameInterfaceManager.as").matchAll(/param1 \+= "(.*?)";/g)].map(r=>r[1]).join("");
  assert.deepEqual(stockCreditLines,(base+appended).split("<br/>").filter(Boolean));assert.equal(stockCreditLines.length,8);
  assert.match(src("state/CreditsState.as"),/MainGame.I.goMenu\(\)/);assert.match(src("MainGame.as"),/new MenuState\(\)/);
});
test("the actual credits entry waits for its confirmation timeline; a failed optional pack returns to the same menu",()=>{
  let s=createStockTitleMenu({now:0,touch:true,allowCredits:true});
  const step=(now,command)=>{const r=stepStockTitleMenu(s,{now,command});s=r.state;return r.events;};
  step(500,{type:"open"});step(901,{type:"tap",index:5});step(902,{type:"tap",index:5});
  assert.equal(s.phase,"confirm");assert.equal(step(1901,null).length,0);
  assert.equal(step(1902,null)[0].type,"open-credits");assert.equal(s.phase,"credits");
  step(1910,{type:"credits-unavailable"});assert.equal(s.phase,"ready");assert.equal(s.focus,5);
});
