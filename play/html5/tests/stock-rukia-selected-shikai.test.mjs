import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaSelectedShikai} from "../core/stock-rukia-shikai-host.mjs";
import {createStockRukiaNarutoPractice} from "../core/stock-rukia-naruto-practice.mjs";
test("direct Shikai is not an ordinary spawn argument or a forged old-Gigai portrait",()=>{
 const portrait={fighterId:"rukia_shijie",actorSymbol:952,startFrame:2,manifest:"6779eb854ec4c7fc4f374d3ca464a6a24b8b9a577239cc639416340af04e96ad"};
 const definition={outerFrame:3,actor:952};
 assert.equal(createStockRukiaSelectedShikai({portrait,definition,x:374.1,y:570,facing:1}),null);
 assert.throws(()=>createStockRukiaNarutoPractice({training:true,allowWanKai:true,initialPortrait:portrait,initialDefinition:definition}),/Signed Mode40/);
 assert.equal(createStockRukiaNarutoPractice({training:true,allowWanKai:true}).p1Mode,"walk");
});
