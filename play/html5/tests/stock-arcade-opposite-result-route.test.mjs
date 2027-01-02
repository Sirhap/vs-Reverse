// Original R3 mission data and rejection of raw/generic route lookalikes.
// A genuine R2 result must be delivered by the live signed combat owner;
// this component MUST NOT fabricate a positive R2 series receipt.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import * as mission from "../core/stock-arcade-mission.mjs";
import * as winner from "../core/stock-arcade-winner-flow.mjs";
import * as continued from "../core/stock-arcade-continue-host.mjs";
import {readStockArcadeStageClockOrigin} from "../core/stock-arcade-stage-clock.mjs";
import {createStockInitialLoading} from "../core/stock-initial-loading-state.mjs";
import {createStockSelectionLoadingTransfer,beginStockArcadeLoadingTransfer} from "../core/stock-selection-loading-transfer.mjs";

const bytes=new Uint8Array(await readFile(new URL("../assets/stock-arcade/mission.json",import.meta.url)));
const catalog=await mission.decodeOriginalArcadeMission(bytes);
const loadingBytes=await readFile(new URL("../assets/loading-model/catalog.json",import.meta.url));
assert.equal(createHash("sha256").update(loadingBytes).digest("hex"),"f1cb81a354b18f1c2bbe7749f211e29e181277e2b79751ad537e5158ba320b78");
const loadingCatalog=JSON.parse(loadingBytes);
const selection={comicType:1,p1:"naruto",assist:"kon",aiLevel:1,keyMode:1};
const first=()=>mission.createStockSingleArcade(catalog,selection,()=>.1);
function rawSecond(){
 const m=first();return mission.advanceStockArcadeStage(mission.noteStockArcadeResult(m,{winner:1,score:32800}),{},()=>.9);
}

test("original nonfinal Naruto result lane is distinct from generic same-shaped R2 Renji, forged result never draws",()=>{
 assert.equal(winner.isStockArcadeNarutoResultStage(first()),true);
 const raw=rawSecond();
 assert.deepEqual([raw.index,raw.p2.fighter,raw.p2.assister,raw.map,raw.score],[1,"renji","kon","xianshi",36800]);
 assert(mission.readStockArcadeBleachStage(raw),"original data alone is valid");
 for(const value of [raw,{...raw}]){
  assert.equal(winner.isStockArcadeOppositeWinnerSecondStage(value),false);
  assert.equal(winner.isStockArcadeNarutoResultStage(value),false);
  assert.equal(winner.readStockArcadeWinnerOrigin(value),null);
  assert.equal(readStockArcadeStageClockOrigin(value),null);
 }
 const receipt={winner:1,completedRound:2,cause:"ko",p1Wins:2,p2Wins:0};
 let draws=0;assert.equal(winner.createArcadeWinnerFlow({mission:raw,receipt,score:36800,quotes:["source"],random:()=>{draws++;return .1;}}),null);
 assert.equal(draws,0);
});

test("real original R3 source pool/assist/map and one draw per data transition grant no winner, loader or clock authority by themselves",()=>{
 for(const [roll,expected] of [[0,"ichigo_wanjie"],[.5,"rukia_shijie"],[.999,"byakuya"]]){
  const raw=rawSecond(),settled=mission.noteStockArcadeResult(raw,{winner:1,score:69600});let draws=0;
  const three=mission.advanceStockArcadeStage(settled,{},()=>{draws++;return roll;});
  assert.deepEqual([three.index,three.p2.fighter,three.p2.assister,three.map,three.score,three.attackRate,three.hpRate,draws],
   [2,expected,"uryuu","liuhunjie",73600,1,1,1]);
  assert.deepEqual(three.enemyPool,["ichigo_wanjie","rukia_shijie","byakuya"]);
  assert(mission.readStockArcadeBleachStage(three));
  // Same source initial loading state used at an explicit unsupported R3
  // boundary. No job dispatch, no resource receipt, no ready-state fabricated.
  const loading=createStockInitialLoading({fighters:[three.p1.fighter,three.p2.fighter],assists:[three.p1.assister,three.p2.assister],
    mapId:three.map,fighterModel:loadingCatalog.fighterModel,mapModel:loadingCatalog.mapModel},{now:0,mode:20,panelY:0,barScale:1});
  assert.deepEqual([loading.phase,loading.completed,loading.total,loading.activeJob],["delay",0,6,null]);
  assert.deepEqual(loading.queue.map(j=>[j.kind,j.id]),[["fighter","naruto"],["fighter",expected],["assist","kon"],["assist","uryuu"],["map","liuhunjie"],["fight-bgm",null]]);
  assert.equal(winner.isStockArcadeOppositeWinnerThirdStage(three),false);
  assert.equal(winner.isStockArcadeWinnerThirdStage(three),false);
  assert.equal(winner.readStockArcadeWinnerOrigin(three),null);
  assert.equal(readStockArcadeStageClockOrigin(three),null);
 }
});

test("raw YES data keeps source index and penalty, but does not authorize an opposite R2 re-entry or loader",()=>{
 const raw=rawSecond(),pending=mission.chooseStockArcadeContinue(mission.noteStockArcadeResult(raw,{winner:2,score:36800}),true);
 let draws=0;const pick=()=>{draws++;return .9;};
 assert.equal(continued.resumeConfirmedForestChoice(pending,selection,pick),null);assert.equal(draws,0);
 const retry=mission.resumeStockArcadeSelection(pending,selection,pick);
 assert.deepEqual([retry.index,retry.p2.fighter,retry.score,draws],[1,"renji",26800,1]);
 assert.equal(continued.isContinuedStockOppositeSecondStage(retry),false);
 assert.equal(winner.isStockArcadeOppositeWinnerSecondStage(retry),false);
 assert.equal(continued.readStockArcadeContinuedOrigin(retry),null);
 assert.equal(readStockArcadeStageClockOrigin(retry),null);
 const transfer=createStockSelectionLoadingTransfer(20);
 assert.equal(beginStockArcadeLoadingTransfer(transfer,retry).state,transfer);
});

test("raw R3 YES retains original source pool and penalty but cannot mint re-entry/loader/clock authority",()=>{
 const raw=mission.advanceStockArcadeStage(mission.noteStockArcadeResult(rawSecond(),{winner:1,score:69600}),{},()=>0);
 const pending=mission.chooseStockArcadeContinue(mission.noteStockArcadeResult(raw,{winner:2,score:73600}),true);
 assert.deepEqual([pending.index,pending.score,pending.phase],[2,63600,"reselect"]);
 let draws=0;const pick=()=>{draws++;return 0;};
 assert.equal(continued.resumeConfirmedForestChoice(pending,selection,pick),null);assert.equal(draws,0);
 const retry=mission.resumeStockArcadeSelection(pending,selection,pick);
 assert.deepEqual([retry.index,retry.p2.fighter,retry.p2.assister,retry.map,retry.score,draws],[2,"ichigo_wanjie","uryuu","liuhunjie",63600,1]);
 assert.deepEqual(retry.enemyPool,["ichigo_wanjie","rukia_shijie","byakuya"]);
 assert(mission.readStockArcadeBleachStage(retry));
 for(const m of [retry,{...retry}]){
  assert.equal(continued.isContinuedStockOppositeThirdStage(m),false);
  assert.equal(winner.isStockArcadeOppositeWinnerThirdStage(m),false);
  assert.equal(continued.readStockArcadeContinuedOrigin(m),null);
  assert.equal(winner.readStockArcadeWinnerOrigin(m),null);
  assert.equal(readStockArcadeStageClockOrigin(m),null);
  const transfer=createStockSelectionLoadingTransfer(20);assert.equal(beginStockArcadeLoadingTransfer(transfer,m).state,transfer);
 }
});
