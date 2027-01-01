import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {decodeOriginalArcadeMission,createStockSingleArcade,noteStockArcadeResult,advanceStockArcadeStage} from "../core/stock-arcade-mission.mjs";
import {createStockArcadeFinalResult} from "../core/stock-arcade-final-result.mjs";
import {playWinnerSeries} from "./helpers/arcade-winner-series.mjs";
const base=new URL("../core/",import.meta.url);
const get=p=>readFile(new URL("../assets/"+p,import.meta.url));
const catalog=await decodeOriginalArcadeMission(new Uint8Array(await get("stock-arcade/mission.json")));
const {geometry}=JSON.parse(await get("muyecun/stage.json"));

test("non-final actual Mode20 two-win receipt cannot open the final screen",async()=>{
 const mission=createStockSingleArcade(catalog,{comicType:0,p1:"ichigo",assist:"kon",keyMode:1,aiLevel:1},()=>0);
 const {receipt,score}=await playWinnerSeries(mission,geometry,base);
 assert.equal(receipt.p1Wins,2);
 assert.equal(createStockArcadeFinalResult({mission,receipt,score}),null);
 // An owned first-stage receipt cannot be transferred to an actual later mission
 // or to a structurally forged final mission; never convert this to a final win.
 let final=mission;
 for(let i=0;i<7;i++)final=advanceStockArcadeStage(noteStockArcadeResult(final,{winner:1,score:final.score}),{},()=>0);
 assert.equal(final.index,7);
 for(const [m,r,s] of [[final,receipt,score],[{...final},receipt,score],[final,{...receipt},score],[final,null,score],[final,receipt,NaN],[final,receipt,-1]]){
  assert.equal(createStockArcadeFinalResult({mission:m,receipt:r,score:s}),null);
 }
});
