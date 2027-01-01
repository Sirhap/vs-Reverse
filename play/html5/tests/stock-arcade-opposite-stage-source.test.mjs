// Data and ownership negatives only. Actual Winner-positive R3/R4 admission
// is verified by the real series/LoadingState browser paths, not fabricated.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import * as m from "../core/stock-arcade-mission.mjs";
import {readStockArcadeOppositeStageSource,readStockArcadeOppositeWinnerSource,isStockArcadeOppositeStageJob,isStockArcadeOppositeWinnerJob} from "../core/stock-arcade-opposite-stage-source.mjs";
import {createStockInitialLoading} from "../core/stock-initial-loading-state.mjs";
const catalog=await m.decodeOriginalArcadeMission(await readFile(new URL("../assets/stock-arcade/mission.json",import.meta.url)));
const loading=JSON.parse(await readFile(new URL("../assets/loading-model/catalog.json",import.meta.url),"utf8"));
const base={comicType:1,p1:"naruto",assist:"kon",aiLevel:1,keyMode:1};
function stage(index,roll=0,selection=base){
 let state=m.createStockSingleArcade(catalog,selection,()=>0);
 for(let i=1;i<=index;i++)state=m.advanceStockArcadeStage(m.noteStockArcadeResult(state,{winner:1}),{},()=>i===index?roll:0);
 return state;
}
test("one dispatch reads all thirteen original late-stage choices and actual six-job roles from the signed source",()=>{
 const mapOwners=new Map(),assistOwners=new Map();let count=0;
 for(let index=2;index<8;index++){
  const original=m.originalArcadeDesign(catalog,1,1).stages[index];
  for(let i=0;i<original.fighters.length;i++){
   const state=stage(index,(i+.25)/original.fighters.length),s=readStockArcadeOppositeStageSource(state);count++;
   assert(Object.isFrozen(s)&&Object.isFrozen(s.enemyAssist)&&Object.isFrozen(s.map));
   assert.strictEqual(s.stage,original);
   assert.strictEqual(s.p1,state.p1);assert.strictEqual(s.p2,state.p2);
   assert.equal(state.p2.fighter,original.fighters[i]);assert.equal(state.attackRate,1);assert.equal(state.hpRate,1);
   assert.equal(s.enemyAssist.sourceSeat,original.assister==="orihime"?2:1);
   if(mapOwners.has(original.map))assert.strictEqual(s.map,mapOwners.get(original.map));else mapOwners.set(original.map,s.map);
   if(assistOwners.has(original.assister))assert.strictEqual(s.enemyAssist,assistOwners.get(original.assister));else assistOwners.set(original.assister,s.enemyAssist);
   if(state.p2.fighter==="rukia_shijie")assert.equal(s.enemyFactory,null,"retain the verified special original #952 media path");
   else assert.equal(s.enemyFactory.sourceSeat,2,"common stage-two native factory, not a new per-stage clone");
   const plan=createStockInitialLoading({fighters:[state.p1.fighter,state.p2.fighter],assists:[state.p1.assister,state.p2.assister],mapId:state.map,
    fighterModel:loading.fighterModel,mapModel:loading.mapModel},{mode:20});
   assert.equal(plan.queue.length,6);
   for(const j of plan.queue){assert.equal(isStockArcadeOppositeStageJob(state,j),true);assert.equal(isStockArcadeOppositeWinnerJob(state,j),false);}
   for(const j of [{kind:"fighter",id:state.p1.fighter,seat:2},{kind:"assist",id:state.p2.assister,seat:1},
    {kind:"map",id:"xianshi",seat:null},{kind:"fight-bgm",id:null,seat:2},{kind:"fake",id:null,seat:null}])
    assert.equal(isStockArcadeOppositeStageJob(state,j),false);
   assert.equal(readStockArcadeOppositeWinnerSource(state),null,"original pool selection is not actual Winner-issued authorization");
   assert.equal(readStockArcadeOppositeStageSource({...state}),null);
   assert.equal(readStockArcadeOppositeWinnerSource({...state}),null);
   m.noteStockArcadeResult(state,{winner:1});
   assert.equal(readStockArcadeOppositeStageSource(state),null,"settled old run cannot dispatch more jobs");
  }
 }
 assert.equal(count,13);assert.equal(mapOwners.size,5);assert.equal(assistOwners.size,6);
});
test("opposite-stage registry is not a mode/selection/earlier-stage substitute and never mints a result",()=>{
 for(const bad of [null,stage(0),stage(1),stage(2,0,{...base,comicType:0,p1:"ichigo"}),stage(3,0,{...base,assist:"garra"}),{...stage(3),mode:12}]){
  assert.equal(readStockArcadeOppositeStageSource(bad),null);
  assert.equal(readStockArcadeOppositeWinnerSource(bad),null);
  assert.equal(isStockArcadeOppositeStageJob(bad,{kind:"assist",id:"yachiru",seat:2}),false);
 }
});
