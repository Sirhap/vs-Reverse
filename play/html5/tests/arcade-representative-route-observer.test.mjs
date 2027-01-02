import test from "node:test";
import assert from "node:assert/strict";
import {representativeFixtureConfig,installArcadeRepresentativeObserver} from "./helpers/arcade-representative-route-observer.mjs";
function setup(comicType){
 const config=representativeFixtureConfig(comicType),window={};
 new Function("window","config","("+installArcadeRepresentativeObserver.toString()+")(config)")(window,config);
 function mission(index,score=0){
  const s=config.stages[index];const series={winner:1,p1Wins:2,p2Wins:0,cause:"ko"};
  return {profile:{kind:"representative",comicType},mission:{index,p1:{fighter:config.hero,assister:"kon"},p2:{fighter:s.fighter,assister:s.assist},map:s.map,enemyPool:s.pool,score},
   series,seriesClock:{sourceIndex:index-1,receipt:series},winner:{score:score-4000}};
 }
 return {window,mission};
}
test("observer counts only distinct real route-shaped stage evidence, never repeated renders or native random calls",()=>{
 for(const c of [0,1]){
  const {window,mission}=setup(c);assert.equal(window.missionDraws,0);
  for(let index=0;index<8;index++){window.bvnStockArcadeEvidence=mission(index,index*4000);assert.equal(window.missionDraws,index+1);assert.equal(window.missionDraws,index+1);}
  const a=window.bvnStockArcadeEvidence;a.phase="congratulations";a.seriesClock.sourceIndex=7;a.finalResult={score:a.mission.score,presentation:"project-owned"};assert.equal(window.missionDraws,8);
  assert.equal(window.__bvnRepresentativeRoute.read().terminal.score,28000);
  delete window.bvnStockArcadeEvidence;assert.equal(window.missionDraws,8);
 }
});
test("observer refuses unselected profile, wrong pool, skipped stage, absent previous winning receipt, and false terminal",()=>{
 for(const bad of [a=>delete a.profile,a=>a.mission.enemyPool=[],a=>a.mission.p2.fighter="wrong"]){
  const {window,mission}=setup(0);window.bvnStockArcadeEvidence=mission(0);bad(window.bvnStockArcadeEvidence);assert.throws(()=>window.missionDraws,/Representative route/);
 }
 const {window,mission}=setup(1);window.bvnStockArcadeEvidence=mission(0);assert.equal(window.missionDraws,1);
 window.bvnStockArcadeEvidence=mission(2,4000);assert.throws(()=>window.missionDraws,/skipped/);
 window.bvnStockArcadeEvidence=mission(1,4000);window.bvnStockArcadeEvidence.series.winner=2;assert.throws(()=>window.missionDraws,/genuine original prior/);
 window.bvnStockArcadeEvidence=mission(1,4000);assert.equal(window.missionDraws,2);
 window.bvnStockArcadeEvidence.phase="congratulations";assert.throws(()=>window.missionDraws,/terminal/);
});

test("a native mission RNG attempt is explicitly rejected and never counted as a representative selection",()=>{
 const {window}=setup(0);
 assert.throws(()=>window.__bvnRepresentativeRoute.nativeMissionRoll(),/native RNG/);
 assert.equal(window.missionDraws,0);assert.equal(window.__bvnRepresentativeRoute.read().nativeMissionRolls,1);
});
