import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import * as source from '../core/stock-arcade-mission.mjs';
import {readArcadeBleachThirdStage} from '../core/original-arcade-bleach-third-resources.mjs';
const catalog=await source.decodeOriginalArcadeMission(await readFile(new URL('../assets/stock-arcade/mission.json',import.meta.url)));
const selection={comicType:1,p1:'naruto',assist:'kon',aiLevel:1,keyMode:1};
const next=(s,r=0)=>source.advanceStockArcadeStage(source.noteStockArcadeResult(s,{winner:1}),{},()=>r);
const start=(s=selection)=>source.createStockSingleArcade(catalog,s,()=>0);
test('R3 source descriptor uses the actual original drawn third-stage source only',()=>{
 for(const [roll,id] of [[0,'ichigo_wanjie'],[.5,'rukia_shijie'],[.99,'byakuya']]){
   let draws=0;const r2=next(start());const r3=source.advanceStockArcadeStage(source.noteStockArcadeResult(r2,{winner:1}),{},()=>{draws++;return roll;});
   assert.equal(draws,1);assert.equal(readArcadeBleachThirdStage(r3),source.originalArcadeDesign(catalog,1,1).stages[2]);
   assert.deepEqual(r3.p2,{fighter:id,assister:'uryuu'});assert.equal(r3.map,'liuhunjie');assert.equal(r3.attackRate,1);assert.equal(r3.hpRate,1);
   for(const bad of [null,start(),r2,{...r3},{...r3,p2:{fighter:'renji',assister:'kon'}},{...r3,mode:12},next(next(start({...selection,comicType:0}))),next(next(start({...selection,assist:'garra'})))])assert.equal(readArcadeBleachThirdStage(bad),null);
   assert.equal(readArcadeBleachThirdStage(next(r3)),null);assert.equal(readArcadeBleachThirdStage(r3),null);assert.equal(draws,1);
 }
});

test('source R3 descriptor, even legitimately drawn, cannot admit actual six-job executor without Winner F26 owner',async()=>{
 const {isStockArcadeOppositeWinnerThirdStage}=await import('../core/stock-arcade-winner-flow.mjs');
 const {createStockLoadingFighterExecutor,isVerifiedStockArcadeUryuuLoadingReceipt,isVerifiedStockKonLoadingReceipt,ownsStockBattleLoadingReceipts}=await import('../core/stock-loading-fighter-executor.mjs');
 const {loadOriginalMode21FighterPacks}=await import('../core/original-mode21-fighter-resources.mjs');
 let calls=0;const opts={mode:20,loadFighterPacks:()=>{calls++;},onCallback:()=>{calls++;},onBoundary:()=>{calls++;}};
 for(const roll of [0,.5,.99]){
  const r3=next(next(start()),roll);assert(readArcadeBleachThirdStage(r3));
  for(const bad of [r3,{...r3},next(next(start({...selection,comicType:0}))),null]){
   assert.equal(isStockArcadeOppositeWinnerThirdStage(bad),false);
   assert.throws(()=>createStockLoadingFighterExecutor({...opts,mission:bad}),/Original executor mode required/);
   assert.equal(await loadOriginalMode21FighterPacks({id:'naruto',seat:1,mission:bad}),null);
  }
 }
 const fake={id:'uryuu',seat:2,scope:'stock-opposite-r3-assist'};
 assert.equal(isVerifiedStockArcadeUryuuLoadingReceipt(fake),false);assert.equal(isVerifiedStockKonLoadingReceipt(fake),false);
 assert.equal(ownsStockBattleLoadingReceipts({mode:20,enemyUryuu:{}},[fake]),false);assert.equal(calls,0);
});
