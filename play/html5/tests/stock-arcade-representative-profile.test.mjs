import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {decodeOriginalArcadeMission,originalArcadeDesign,createStockSingleArcade,noteStockArcadeResult,advanceStockArcadeStage,chooseStockArcadeContinue,resumeStockArcadeSelection} from "../core/stock-arcade-mission.mjs";
import {representativeArcadeProfile,createRepresentativeMissionDraw} from "../core/stock-arcade-representative-profile.mjs";
const catalog=await decodeOriginalArcadeMission(await readFile(new URL("../assets/stock-arcade/mission.json",import.meta.url)));
const ichigo={comicType:0,p1:"ichigo",assist:"kon",aiLevel:1,keyMode:1},naruto={...ichigo,comicType:1,p1:"naruto"};
const targets=[["sakura","kakashi","gaara","juggo","itachi","naruto_xianren","pain","madara"],["uryuu","renji","ichigo_wanjie","kenpachi","ichigo_xuhua","toushirou_wanjie","yin","aizen"]];
test("explicit P0 representative configurations use exactly one draw in each signed original pool, no fabricated stage or extra terminal draw",()=>{
 for(const pick of [ichigo,naruto]){
  const c=pick.comicType,profile=representativeArcadeProfile(true,pick),design=originalArcadeDesign(catalog,c,1);
  assert.deepEqual(profile.opponents,targets[c]);assert(Object.isFrozen(profile.opponents));
  let run;
  for(let i=0;i<8;i++){
   const draw=createRepresentativeMissionDraw(catalog,profile,i);
   run=i?advanceStockArcadeStage(noteStockArcadeResult(run,{winner:1,score:run.score+10}),{},draw):createStockSingleArcade(catalog,pick,draw);
   assert.deepEqual([run.index,run.stageCount,run.p2.fighter,run.p2.assister,run.map,run.attackRate,run.hpRate,run.aiLevel],[i,8,targets[c][i],design.stages[i].assister,design.stages[i].map,design.stages[i].attackRate,design.stages[i].hpRate,1]);
   assert.equal(run.enemyPool,design.stages[i].fighters);
   assert.equal(run.score,i*4010);assert.throws(draw,/already selected/);
  }
  assert.equal(noteStockArcadeResult(run,{winner:1,score:run.score+10}).phase,"congratulations");
  assert.throws(()=>createRepresentativeMissionDraw(catalog,profile,8),/original stage/);
 }
});
test("default remains the native random path; explicit unsupported, copied, wrong or TEAM data cannot select a representative draw",()=>{
 assert.equal(representativeArcadeProfile(false,ichigo),null);
 assert.equal(representativeArcadeProfile(true,{...ichigo,assist:"orihime"}),null);
 assert.equal(representativeArcadeProfile(true,{...ichigo,p1:"naruto"}),null);
 assert.equal(representativeArcadeProfile(true,{...naruto,p1:"sasuke"}),null);
 const profile=representativeArcadeProfile(true,ichigo);
 assert.throws(()=>createRepresentativeMissionDraw({...catalog},profile,0),/original stage/);
 assert.throws(()=>createRepresentativeMissionDraw(catalog,{...profile},0),/representative selection/);
 assert.throws(()=>createRepresentativeMissionDraw(catalog,profile,-1),/original stage/);
 const normal=createStockSingleArcade(catalog,ichigo,()=>.99);assert.equal(normal.p2.fighter,"sasuke");
});
test("explicit cross-faction Continue uses new faction's representative at the same original index, with original deduction; opt out or unsupported stays default",()=>{
 const first=createStockSingleArcade(catalog,ichigo,createRepresentativeMissionDraw(catalog,representativeArcadeProfile(true,ichigo),0));
 const second=advanceStockArcadeStage(noteStockArcadeResult(first,{winner:1,score:32800}),{},createRepresentativeMissionDraw(catalog,representativeArcadeProfile(true,ichigo),1));
 const yes=chooseStockArcadeContinue(noteStockArcadeResult(second,{winner:2,score:36800}),true);
 const retry=resumeStockArcadeSelection(yes,naruto,createRepresentativeMissionDraw(catalog,representativeArcadeProfile(true,naruto),yes.index));
 assert.deepEqual([retry.index,retry.p2.fighter,retry.score,retry.comicType],[1,"renji",26800,1]);
 assert.equal(retry.enemyPool,originalArcadeDesign(catalog,1,1).stages[1].fighters);
 assert.equal(chooseStockArcadeContinue(noteStockArcadeResult(first,{winner:2,score:32800}),false).score,32800);
 assert.equal(representativeArcadeProfile(false,naruto),null);
 assert.equal(representativeArcadeProfile(true,{...naruto,assist:"sai"}),null);
});
