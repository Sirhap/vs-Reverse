import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {STOCK_JUMP_PROFILES} from "../core/stock-jump.mjs";

test("selected Shijie is the same source #952 aerial sheet: no air super or second transformation label",async()=>{
 const base=new URL("../assets/",import.meta.url),definition=JSON.parse(await readFile(new URL("stock-rukia-shikai/definition.json",base),"utf8"));
 const {source}=JSON.parse(await readFile(new URL("stock-rukia-hud-portrait/manifest-shijie.json",base),"utf8"));
 assert.deepEqual([source.fighterId,source.startFrame,source.outerFrame,source.actorId,source.actorSha256],["rukia_shijie",2,3,952,definition.source]);
 assert.deepEqual(Object.fromEntries(["瞬步","起跳","跳","跳中","落","落地","跳砍","跳招"].map(k=>[k,definition.labels[k]])),
  {"瞬步":33,"起跳":53,"跳":58,"跳中":63,"落":68,"落地":73,"跳砍":87,"跳招":111});
 for(const absent of ["空中必杀","万解","万解W","万解S"])assert.equal(Object.hasOwn(definition.labels,absent),false);
 const p=STOCK_JUMP_PROFILES.rukia_shikai;
 assert.deepEqual([p.symbolId,p.speed,p.jumpPower,p.jumpCapacity,p.frames.landIdleCallback],[952,9,15,2,78]);
});
