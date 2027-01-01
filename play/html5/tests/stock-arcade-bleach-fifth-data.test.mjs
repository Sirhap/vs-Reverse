// Raw R5 original source is not an R4 win or actual R5 battle.
// Single 1:1 is distinct from Team; raw data never gives a loader/clock.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import * as mission from "../core/stock-arcade-mission.mjs";
import * as winner from "../core/stock-arcade-winner-flow.mjs";
import {readStockArcadeStageClockOrigin} from "../core/stock-arcade-stage-clock.mjs";
import {createStockInitialLoading} from "../core/stock-initial-loading-state.mjs";
import {createStockLoadingFighterExecutor} from "../core/stock-loading-fighter-executor.mjs";
import {loadOriginalArcadeBleachThirdResource,ownsOriginalArcadeBleachThirdResource} from "../core/original-arcade-bleach-third-resources.mjs";
import {loadOriginalMode21FighterPacks} from "../core/original-mode21-fighter-resources.mjs";
import {ICHIGO_XUHUA_SOURCE} from "../core/original-stock-ichigo-xuhua.mjs";
import {source as aiSource} from "../core/original-arcade-bleach-fifth-ai-data.mjs";
const catalog=await mission.decodeOriginalArcadeMission(await readFile(new URL("../assets/stock-arcade/mission.json",import.meta.url)));
const loading=JSON.parse(await readFile(new URL("../assets/loading-model/catalog.json",import.meta.url),"utf8"));
function fifth(roll){
 let state=mission.createStockSingleArcade(catalog,{comicType:1,p1:"naruto",assist:"kon"},()=>0);
 for(let i=0;i<4;i++)state=mission.advanceStockArcadeStage(mission.noteStockArcadeResult(state,{winner:1}),{},()=>i===3?roll:0);
 return state;
}
test("R5 exact full-hollow F5 #2310 SINGLE boss stays 1:1; original TEAM alone uses 1.5:1.5",()=>{
 for(const draw of [0,.5,.999]){
  const state=fifth(draw);
  assert.deepEqual([state.index,state.p2.fighter,state.p2.assister,state.map,state.score,state.attackRate,state.hpRate],[4,"ichigo_xuhua","orihime","shihunjietongdao",16000,1,1]);
  assert.deepEqual(state.enemyPool,["ichigo_xuhua"]);
  assert.strictEqual(mission.readStockArcadeBleachStage(state),mission.originalArcadeDesign(catalog,1,1).stages[4]);
  const s=createStockInitialLoading({fighters:["naruto",state.p2.fighter],assists:["kon","orihime"],mapId:state.map,fighterModel:loading.fighterModel,mapModel:loading.mapModel},{mode:20});
  assert.deepEqual(s.queue.map(j=>[j.kind,j.id]),[["fighter","naruto"],["fighter","ichigo_xuhua"],["assist","kon"],["assist","orihime"],["map","shihunjietongdao"],["fight-bgm",null]]);
  assert.deepEqual(s.bgmTracks.map(t=>[t.id,t.url,t.rate]),[["naruto","assets/bgm/minren.mp3",1],["ichigo_xuhua","assets/bgm/ichigo.mp3",1]]);
  assert.equal(s.mapBgm,"assets/bgm/shandong.mp3");
  assert.equal(s.completed,0);
 }
 const team=mission.originalArcadeDesign(catalog,1,0).stages[4],single=mission.originalArcadeDesign(catalog,1,1).stages[4];
 assert.deepEqual([team.attackRate,team.hpRate,single.attackRate,single.hpRate],[1.5,1.5,1,1]);
 assert.deepEqual(team.fighters,single.fighters);
 // Original mission.xml comicType=1, MessionModel.initMession (AS3 lines 63-76):
 // GameMode.isTeamMode() ? 0 : 1. This also matters at R7/R8.
 for(const [index,teamAttack,teamHp] of [[4,1.5,1.5],[5,1,1],[6,1.2,1.2],[7,1.5,2]]){
  const t=mission.originalArcadeDesign(catalog,1,0).stages[index],a=mission.originalArcadeDesign(catalog,1,1).stages[index];
  assert.deepEqual([t.attackRate,t.hpRate,a.attackRate,a.hpRate],[teamAttack,teamHp,1,1]);
  assert.deepEqual([t.fighters,t.assister,t.map],[a.fighters,a.assister,a.map]);
 }
 assert.deepEqual([ICHIGO_XUHUA_SOURCE.id,ICHIGO_XUHUA_SOURCE.actor,ICHIGO_XUHUA_SOURCE.outerFrame,aiSource.ichigo_xuhua.actor,aiSource.ichigo_xuhua.skills.attack.frame],["ichigo_xuhua",2310,5,2310,126]);
});
test("raw R5 data does not own a true progression result, signed loader or battle clock",async()=>{
 const state=fifth(0);let called=0;
 const opts={mode:20,loadFighterPacks:()=>{called++;},onCallback:()=>{called++;},onBoundary:()=>{called++;}};
 for(const m of [state,{...state},null]){
  assert.equal(winner.isStockArcadeWinnerFifthStage(m),false);assert.equal(winner.isStockArcadeOppositeWinnerFifthStage(m),false);assert.equal(winner.readStockArcadeWinnerOrigin(m),null);assert.equal(readStockArcadeStageClockOrigin(m),null);
  assert.throws(()=>createStockLoadingFighterExecutor({...opts,mission:m}),/Original executor mode required/);
  assert.equal(await loadOriginalMode21FighterPacks({id:"naruto",seat:1,mission:m}),null);
  for(const job of [{kind:"fighter",id:"ichigo_xuhua",seat:2},{kind:"assist",id:"orihime",seat:2},{kind:"map",id:"shihunjietongdao",seat:null},{kind:"fight-bgm",id:null,seat:null}]){
   assert.equal(await loadOriginalArcadeBleachThirdResource({mission:m,job}),null);
   assert.equal(ownsOriginalArcadeBleachThirdResource({...job,pack:{}},m,job),false);
  }
 }
 assert.equal(called,0);
});
