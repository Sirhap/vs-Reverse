// Test-only observer of actual production selection and stage lifecycle. The
// compatibility getter missionDraws means observed distinct stage transitions
// for the representative fixture, NOT intercepted Math.random calls.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
const expectedIds=[["sakura","kakashi","gaara","juggo","itachi","naruto_xianren","pain","madara"],["uryuu","renji","ichigo_wanjie","kenpachi","ichigo_xuhua","toushirou_wanjie","yin","aizen"]];
const designs=JSON.parse(readFileSync(new URL("../../assets/stock-arcade/mission.json",import.meta.url))).designs;
export function representativeFixtureConfig(comicType){
 const d=designs.find(d=>d.comicType===comicType&&d.gameMode===1);assert(d);
 return {comicType,hero:comicType===0?"ichigo":"naruto",stages:d.stages.map((s,index)=>({fighter:expectedIds[comicType][index],pool:s.fighters,assist:s.assister,map:s.map}))};
}
export function installArcadeRepresentativeObserver(config){
 const rows=[];let terminal=null,nativeMissionRolls=0;
 const fail=message=>{throw Error("Representative route: "+message);};
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const realPrior=(a,index)=>a.series?.winner===1&&a.series.p1Wins===2&&a.series.cause==="ko"&&a.seriesClock?.sourceIndex===index&&same(a.seriesClock.receipt,a.series);
 function observe(){
  const a=window.bvnStockArcadeEvidence,m=a?.mission;if(!m)return rows.length;
  if(a.profile?.kind!=="representative"||a.profile.comicType!==config.comicType)fail("missing actual profile selection");
  const expected=config.stages[m.index];
  if(!expected||m.p1.fighter!==config.hero||m.p1.assister!=="kon"||m.p2.fighter!==expected.fighter||m.p2.assister!==expected.assist||m.map!==expected.map||!same(m.enemyPool,expected.pool))fail("wrong original stage/actor/pool");
  if(m.index===rows.length){
   if(m.index===0){if(m.score!==0)fail("initial score");}
   else if(!realPrior(a,m.index-1)||m.score!==a.winner?.score+4000)fail("no genuine original prior win/bonus");
   rows.push({index:m.index,opponent:m.p2.fighter,pool:m.enemyPool.slice(),assist:m.p2.assister,map:m.map,score:m.score,prior:m.index===0?null:a.seriesClock});
  }else if(m.index!==rows.length-1)fail("stage skipped or moved backwards");
  if(a.phase==="congratulations"){
   if(m.index!==7||!realPrior(a,7)||a.finalResult?.presentation!=="project-owned"||a.finalResult.score!==m.score)fail("missing genuine terminal receipt");
   terminal={score:m.score,receipt:a.series,clock:a.seriesClock,finalResult:a.finalResult};
  }
  return rows.length;
 }
 Object.defineProperty(window,"missionDraws",{get:observe}); // legacy existing probes only
 Object.defineProperty(window,"__bvnRepresentativeRoute",{value:Object.freeze({observe,nativeMissionRoll(){nativeMissionRolls++;fail("native RNG used instead of explicit original-pool selection");},read(){observe();return {observedStageSelections:rows.slice(),terminal,nativeMissionRolls};}})});
}
export async function selectRepresentativeProfile(page){
 const button=page.getByRole("button",{name:"选择P0固定代表路线"});
 assert.equal(await button.getAttribute("aria-pressed"),"false");
 await button.click();assert.equal(await button.getAttribute("aria-pressed"),"true");
}
export async function assertRepresentativeTerminal(page){
 const proof=await page.evaluate(()=>window.__bvnRepresentativeRoute.read());
 assert.equal(proof.observedStageSelections.length,8);assert(proof.terminal);assert.equal(proof.terminal.clock.sourceIndex,7);assert.equal(proof.nativeMissionRolls,0);
 console.log(JSON.stringify({representativeRouteProof:proof,fixtureAI:"controlled legal source draws, not natural AI"}));
 return proof;
}
