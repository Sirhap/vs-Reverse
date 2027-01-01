// Original data-only R4 draw. No R3 result fixture or runtime authorization.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import * as mission from "../core/stock-arcade-mission.mjs";
import * as winner from "../core/stock-arcade-winner-flow.mjs";
import {readStockArcadeStageClockOrigin} from "../core/stock-arcade-stage-clock.mjs";
import {createStockInitialLoading} from "../core/stock-initial-loading-state.mjs";
import {createStockLoadingFighterExecutor,ownsStockBattleLoadingReceipts} from "../core/stock-loading-fighter-executor.mjs";
import {loadOriginalArcadeBleachThirdResource,ownsOriginalArcadeBleachThirdResource} from "../core/original-arcade-bleach-third-resources.mjs";
import {loadOriginalMode21FighterPacks} from "../core/original-mode21-fighter-resources.mjs";
const catalog=await mission.decodeOriginalArcadeMission(await readFile(new URL("../assets/stock-arcade/mission.json",import.meta.url)));
const loading=JSON.parse(await readFile(new URL("../assets/loading-model/catalog.json",import.meta.url),"utf8"));
const pick={comicType:1,p1:"naruto",assist:"kon",aiLevel:1,keyMode:1};
const open=()=>mission.createStockSingleArcade(catalog,pick,()=>0);
const advance=(m,random=()=>0)=>mission.advanceStockArcadeStage(mission.noteStockArcadeResult(m,{winner:1}),{},random);
test("R4 exact original corridor pool, assistance, rate, selected order and initial six jobs",()=>{
 for(const [draw,id,rate] of [[0,"kenpachi",.8],[.5,"ikkaku",.7],[.99,"toushirou",.7]]){
  const r3=advance(advance(open()));let draws=0;
  const r4=advance(r3,()=>{draws++;return draw;});
  assert.deepEqual([r4.index,r4.p2.fighter,r4.p2.assister,r4.map,r4.score,r4.attackRate,r4.hpRate,draws],[3,id,"yachiru","zoulang",12000,1,1,1]);
  assert.deepEqual(r4.enemyPool,["kenpachi","ikkaku","toushirou"]);
  assert.strictEqual(mission.readStockArcadeBleachStage(r4),mission.originalArcadeDesign(catalog,1,1).stages[3]);
  const s=createStockInitialLoading({fighters:["naruto",id],assists:["kon","yachiru"],mapId:"zoulang",fighterModel:loading.fighterModel,mapModel:loading.mapModel},{mode:20});
  assert.deepEqual([s.completed,s.total,s.activeJob],[0,6,null]);
  assert.deepEqual(s.queue.map(j=>[j.kind,j.id]),[["fighter","naruto"],["fighter",id],["assist","kon"],["assist","yachiru"],["map","zoulang"],["fight-bgm",null]]);
  assert.deepEqual(s.bgmTracks.map(x=>[x.id,x.url,x.rate]),[["naruto","assets/bgm/minren.mp3",1],[id,"assets/bgm/bleach.mp3",rate]]);
  assert.equal(s.mapBgm,"assets/bgm/village.mp3");
  assert.equal(mission.readStockArcadeBleachStage({...r4}),null);
  assert.equal(mission.readStockArcadeBleachStage({...r4,p2:{fighter:"kenpachi",assister:"kon"}}),null);
  advance(r4);
  assert.equal(mission.readStockArcadeBleachStage(r4),null,"retired source stage is not live");
 }
});
test("legitimate raw R4 original source data is not a real R3 result, clock, or signed loader admission",async()=>{
 const r4=advance(advance(advance(open())));let effects=0;
 assert(mission.readStockArcadeBleachStage(r4));
 const opts={mode:20,loadFighterPacks:()=>{effects++;},onCallback:()=>{effects++;},onBoundary:()=>{effects++;}};
 for(const bad of [r4,{...r4},null]){
  assert.equal(winner.isStockArcadeWinnerFourthStage(bad),false);
  assert.equal(winner.isStockArcadeOppositeWinnerThirdStage(bad),false);
  assert.equal(winner.isStockArcadeOppositeWinnerFourthStage(bad),false);
  assert.equal(winner.readStockArcadeWinnerOrigin(bad),null);
  assert.equal(readStockArcadeStageClockOrigin(bad),null);
  assert.throws(()=>createStockLoadingFighterExecutor({...opts,mission:bad}),/Original executor mode required/);
  assert.equal(await loadOriginalMode21FighterPacks({id:"naruto",seat:1,mission:bad}),null);
  for(const job of [{kind:"fighter",seat:2,id:"kenpachi"},{kind:"assist",seat:2,id:"yachiru"},{kind:"map",seat:null,id:"zoulang"},{kind:"fight-bgm",seat:null,id:null}]){
   assert.equal(await loadOriginalArcadeBleachThirdResource({mission:bad,job}),null);
   assert.equal(ownsOriginalArcadeBleachThirdResource({...job,pack:{}},bad,job),false);
  }
 }
 const fake={id:"yachiru",seat:2,scope:"stock-opposite-r4-assist"};
 assert.equal(ownsStockBattleLoadingReceipts({mode:20,mission:r4,enemyYachiru:{}},[fake]),false);
 assert.equal(effects,0);
});
