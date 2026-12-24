import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {decodeOriginalArcadeMission,originalArcadeDesign,createStockSingleArcade,noteStockArcadeResult,advanceStockArcadeStage,chooseStockArcadeContinue,resumeStockArcadeSelection} from '../core/stock-arcade-mission.mjs';
import {beginStockArcadeLoadingTransfer,createStockSelectionLoadingTransfer,beginStockSelectionLoadingTransfer} from '../core/stock-selection-loading-transfer.mjs';
const bytes=await readFile(new URL('../assets/stock-arcade/mission.json',import.meta.url)),catalog=await decodeOriginalArcadeMission(bytes);
assert(catalog);
const first={comicType:0,p1:'ichigo',assist:'kon',aiLevel:1,keyMode:1};
test('all four original designs and 32 stages are pinned; corrupted data and copied catalogs are rejected',async()=>{
 assert.deepEqual(catalog.designs.map(d=>[d.comicType,d.gameMode,d.stages.length]),[[0,0,8],[0,1,8],[1,0,8],[1,1,8]]);
 assert.deepEqual(originalArcadeDesign(catalog,0,1).stages[0],{fighters:['naruto','sakura','sasuke'],assister:'sai',map:'muyecun',hpRate:1,attackRate:1});
 assert.deepEqual(originalArcadeDesign(catalog,1,1).stages[0],{fighters:['uryuu','chad','ichigo_zero'],assister:'orihime',map:'jianchang',hpRate:1,attackRate:1});
 assert.equal(originalArcadeDesign({...catalog},0,1),null);
 assert.equal(await decodeOriginalArcadeMission(Buffer.from(bytes.toString().replace('muyecun','xianshi'))),null);
});
test('Single Arcade stage draws from the whole first-stage source pool; no asset-availability reroll',()=>{
 for(const [roll,fighter] of [[0,'naruto'],[.5,'sakura'],[.999,'sasuke']]){
  const s=createStockSingleArcade(catalog,first,()=>roll);
  assert.deepEqual([s.mode,s.index,s.p2.fighter,s.p2.assister,s.map,s.aiLevel,s.score],[20,0,fighter,'sai','muyecun',1,0]);
  assert.deepEqual(s.enemyPool,['naruto','sakura','sasuke']);
 }
 assert.throws(()=>createStockSingleArcade(catalog,first,()=>1));
});
test('intermediate winner waits for goNext; stages reroll and update the mission level, only last win is congratulations',()=>{
 let s=createStockSingleArcade(catalog,first,()=>0),draws=0;
 s=noteStockArcadeResult(s,{winner:1,score:200});assert.equal(s.phase,'winner');assert.equal(s.index,0);
 s=advanceStockArcadeStage(s,{aiLevel:6,keyMode:1},()=>{draws++;return .6;});
 assert.deepEqual([s.index,s.p2.fighter,s.p2.assister,s.map,s.aiLevel,s.score,draws],[1,'lee','tenten','senlin',6,4200,1]);
 while(s.index<7)s=advanceStockArcadeStage(noteStockArcadeResult(s,{winner:1}),{},()=>0);
 const score=s.score; s=noteStockArcadeResult(s,{winner:1});assert.equal(s.phase,'congratulations');assert.equal(s.score,score);
 assert.throws(()=>advanceStockArcadeStage(s,{},()=>0));
});
test('continue penalty is clamped; accepting reselects at the same index with actual new faction and level',()=>{
 let s=createStockSingleArcade(catalog,first,()=>0);s=advanceStockArcadeStage(noteStockArcadeResult(s,{winner:1}),{},()=>0);
 s=noteStockArcadeResult(s,{winner:2,score:12000});assert.equal(s.phase,'continue');
 const no=chooseStockArcadeContinue(s,false);assert.equal(no.phase,'game-over');assert.equal(no.score,12000);
 const yes=chooseStockArcadeContinue(s,true);assert.equal(yes.phase,'reselect');assert.equal(yes.score,2000);
 const continued=resumeStockArcadeSelection(yes,{comicType:1,p1:'naruto',assist:'garra',aiLevel:2,keyMode:0},()=>.9);
 assert.deepEqual([continued.index,continued.p2.fighter,continued.p2.assister,continued.map,continued.score,continued.aiLevel],[1,'renji','kon','xianshi',2000,2]);
 const zero=chooseStockArcadeContinue(noteStockArcadeResult(continued,{winner:2,score:2000}),true);assert.equal(zero.score,0);
});

test('only an actual original first-stage village draw can enter the arcade loader, never a map-confirm or copied mission',()=>{
 const start=createStockSelectionLoadingTransfer(20),vs=createStockSelectionLoadingTransfer(22);
 const naruto=createStockSingleArcade(catalog,first,()=>0);
 for(const run of [{...naruto},
     createStockSingleArcade(catalog,{...first,assist:'garra'},()=>0),noteStockArcadeResult(naruto,{winner:1})])
   assert.equal(beginStockArcadeLoadingTransfer(start,run).state,start);
 for(const r of [.5,.99]){const run=createStockSingleArcade(catalog,first,()=>r),t=beginStockArcadeLoadingTransfer(start,run).state;
  assert.equal(t.choice.mission,run);assert.equal(t.choice.fighters[1],run.p2.fighter);}
 const correct=beginStockArcadeLoadingTransfer(start,naruto).state;
 assert.equal(correct.choice.mission,naruto);assert.equal(correct.phase,'to-loading');assert.equal(beginStockArcadeLoadingTransfer(vs,naruto).state,vs);
 assert.equal(beginStockSelectionLoadingTransfer(start,{type:'map-confirm',mode:20,...correct.choice}).state,start);
});

test('original TEAM-only boss multipliers never enter Single Arcade',()=>{
 const t0=originalArcadeDesign(catalog,0,0),t1=originalArcadeDesign(catalog,1,0);
 assert.deepEqual([t0.stages[4].attackRate,t0.stages[4].hpRate,t1.stages[4].attackRate,t1.stages[4].hpRate],[2,2,1.5,1.5]);
 for(const comicType of [0,1]){
   const s=originalArcadeDesign(catalog,comicType,1);
   assert(s.stages.every(v=>v.attackRate===1&&v.hpRate===1));
   let run=createStockSingleArcade(catalog,{...first,comicType},()=>0);
   while(run.index<4)run=advanceStockArcadeStage(noteStockArcadeResult(run,{winner:1}),{},()=>0);
   assert.deepEqual([run.index,run.attackRate,run.hpRate],[4,1,1]);
   if(comicType===0)assert.deepEqual([run.p2.fighter,run.p2.assister,run.map],["itachi","itachi","yuzhibocun"]);
 }
});
