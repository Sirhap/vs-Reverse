import assert from "node:assert/strict";
import {createRequire} from "node:module";
const {chromium}=createRequire(import.meta.url)("playwright"),url=new URL(process.env.BVN_PREVIEW_URL);
assert(["localhost","127.0.0.1","[::1]"].includes(url.hostname));
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
 const p=await browser.newPage({serviceWorkers:"block"});let bad;
 await p.route("**/test-shikai",r=>r.fulfill({contentType:"text/html",body:"<!doctype html>"}));
 await p.route("**/stock-rukia-shikai/definition.json",r=>bad===2?r.abort():bad===1?r.fulfill({contentType:"application/json",body:'{"actor":499}'}):r.continue());
 await p.goto(new URL("test-shikai",url).href);
 const v=await p.evaluate(async()=>{
  const m=window.m=await import("./core/original-stock-rukia-shikai-definition.mjs"),d=await m.loadOriginalStockRukiaShikaiDefinition();
  return [m.isOriginalStockRukiaShikaiDefinition(d),m.isOriginalStockRukiaShikaiDefinition({...d}),d.actor,d.rosterId,d.hud,d.idleClip,d.labels["开场"],d.labels["砍1"],Object.keys(d.actions).length,d.actions.k1.hitType,d.actions.bs.power,Object.isFrozen(d.body.matrix)&&Object.isFrozen(d.actions.k1),Object.values(d.stats)];
 });assert.deepEqual(v,[true,false,952,"rukia","assets/face/rukia_m.png",509,1035,151,24,1,280,true,[9,15,2,0]]);
 for(bad of [1,2])assert.equal(await p.evaluate(()=>m.loadOriginalStockRukiaShikaiDefinition()),null);
 console.log(JSON.stringify({sourceActions:24,opening:1035,actor:952,hud:"rukia",corruptAndMissingRejected:true}));
}finally{await browser.close();}
