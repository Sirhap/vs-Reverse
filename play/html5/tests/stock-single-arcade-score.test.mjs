import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {readStockFirstJHitVO} from "../core/stock-first-j.mjs";
import {addStockSingleArcadeHitScore,addStockSingleArcadeRoundEndScore,addStockSingleArcadeLegacyScore} from "../core/stock-single-arcade-score.mjs";

import {applyStockKonPowerBuff,stepStockKonPowerBuff} from "../core/stock-kon-assist-state.mjs";
import {createBattleClock} from "../core/battle-clock.mjs";

const pins={
 "naruto-ground-bisha":"b823494961beed7c1ded488ad7ddb2cd4ef14dd322dd0d826db31933997cda18",
 "naruto-throw1":"be1fab1d0aafec6000e07198d55ac7c9db6c3418534c34d6010689dfd6fdda47",
 "naruto-throw2":"558bd7e289186848089fe25e2e44b6851e708de42e3c6daed6ea315449756cdf",
 "naruto-zhao3":"4e362b821bd62bbf5b9fdd4cb5b436bd484b9d27d9e667142ebb14546ba21378",
 "naruto-up-bisha":"357ce3d9fce87cc34e627ae1e4e61f0c7697a8517a8eb0cbc2405892c9cdf8d7",
};
const manifests={};
for(const [name,pin] of Object.entries(pins)){
 const bytes=await readFile(new URL("../assets/"+name+"/manifest.json",import.meta.url));
 assert.equal(createHash("sha256").update(bytes).digest("hex"),pin,"source HitVO manifest changed");
 manifests[name]=JSON.parse(bytes).hits;
}
const hit=(manifest,id)=>({id,...manifests[manifest][id]});
const j=readStockFirstJHitVO("naruto"),i=readStockFirstJHitVO("ichigo");
const event=(hitVO,extra={})=>({mode:20,keyMode:1,ownerTeam:1,ownerIsFighter:true,targetIsFighter:true,targetActionState:21,hitVO,...extra});
const die=(extra={})=>({mode:20,keyMode:1,winnerTeam:1,loserHp:0,p1Hp:500,p1HpMax:500,lastMainHitIdAtDie:null,...extra});

test("original ordinary hit score remains 16/32 in classic mode, no invented combo count from actor UUIDs",()=>{
 assert.equal(addStockSingleArcadeHitScore(0,event(j)),16);
 assert.equal(addStockSingleArcadeHitScore(16,event(i)),48);
 assert.equal(addStockSingleArcadeHitScore(48,event(j,{comboHits:8})),64);
 assert.equal(addStockSingleArcadeHitScore(0,event(i,{keyMode:0})),40);
});

test("signed original Bisha and blow-away/BreakDef bonuses are based on HitVO, not net HP lost",()=>{
 // Source Naruto #737 bs1 10, bs3 30, bs 100 + Bisha double + hurtType 1 + isBreakDef.
 assert.equal(addStockSingleArcadeHitScore(0,event(hit("naruto-ground-bisha","bs1"))),16);
 assert.equal(addStockSingleArcadeHitScore(16,event(hit("naruto-ground-bisha","bs3"))),64);
 const real=hit("naruto-ground-bisha","bs");
 assert.deepEqual([real.power,real.hurtType,real.isBreakDef],[100,1,true]);
 assert.equal(addStockSingleArcadeHitScore(64,event(real,{targetActionState:22})),544);
 assert.equal(addStockSingleArcadeHitScore(0,event({...real,powerRate:.1},{targetActionState:22,hpLost:0})),480);
 assert.equal(addStockSingleArcadeHitScore(0,event(hit("naruto-up-bisha","sbs2"),{targetActionState:22})),208);
});

test("original throw initiation sh1/sh2 and ordinary heavy/BreakDef are distinct signed score events",()=>{
 // Formula only: when source GameLogic.hitTarget actually dispatches at hurt state 21/22.
 const sh1=hit("naruto-throw1","sh1"),sh12=hit("naruto-throw1","sh12");
 assert.deepEqual([sh1.power,sh1.hitType,sh1.isBreakDef],[0,11,true]);
 assert.equal(addStockSingleArcadeHitScore(0,event(sh1)),560);
 assert.equal(addStockSingleArcadeHitScore(560,event(sh12)),600);
 assert.equal(addStockSingleArcadeHitScore(0,event(hit("naruto-throw2","sh2"))),560);
 assert.equal(addStockSingleArcadeHitScore(0,event(hit("naruto-throw2","sh21"))),16);
 assert.equal(addStockSingleArcadeHitScore(0,event(hit("naruto-throw2","sh22"),{targetActionState:22})),176);
 const zh3=hit("naruto-zhao3","zh3"),zh32=hit("naruto-zhao3","zh32");
 assert.equal(addStockSingleArcadeHitScore(0,event(zh3)),24);
 assert.equal(addStockSingleArcadeHitScore(24,event(zh32,{targetActionState:22})),232);
});

test("check actual HIT_TARGET eligibility, not every collision/HP change; no P2 or other-mode score",()=>{
 const real=hit("naruto-ground-bisha","bs");
 for(const extra of [{mode:21},{mode:22},{mode:40},{mode:12},{ownerTeam:2},{ownerIsFighter:false},{targetIsFighter:false},
  {targetActionState:0},{targetActionState:20},{targetActionState:23},{targetActionState:30}]){
  assert.equal(addStockSingleArcadeHitScore(123,event(real,extra)),123);
 }
 // Ordinary stamina break entering actual hurt state21 is not HitVO.isBreakDef.
 assert.equal(addStockSingleArcadeHitScore(0,event(j,{contactKind:"guard-break"})),16);
 // An explicit source BreakDef bit is a bonus even when there was no shield.
 assert.equal(addStockSingleArcadeHitScore(0,event(real,{contactKind:"hit",targetActionState:22})),480);
});

test("AS3 GameData.score:int truncates every increment, and source HitVO.power first converts to int",()=>{
 // Synthetic cast boundary, not claimed as a recovered character attack.
 const fractional={...j,power:3.9};
 assert.equal(addStockSingleArcadeHitScore(0,event(fractional)),2);
 assert.equal(addStockSingleArcadeHitScore(2,event(fractional)),4);
 assert.equal(addStockSingleArcadeHitScore(0,event(fractional,{keyMode:0})),3);
 assert.throws(()=>addStockSingleArcadeHitScore(0,event({...j,power:NaN})),TypeError);
 assert.throws(()=>addStockSingleArcadeHitScore(0,event({...j,hurtType:undefined})),TypeError);
 assert.throws(()=>addStockSingleArcadeHitScore(0,event(j,{keyMode:2})),TypeError);
 assert.throws(()=>addStockSingleArcadeHitScore(1.5,event(j)),TypeError);
});

test("KO awards are triggered by original P1 round-end and loser HP; Bisha uses the PREVIOUS main-hit id at synchronous DIE",()=>{
 assert.equal(addStockSingleArcadeRoundEndScore(100,die()),16100);
 assert.equal(addStockSingleArcadeRoundEndScore(100,die({p1Hp:480})),2500);
 assert.equal(addStockSingleArcadeRoundEndScore(100,die({winnerTeam:2})),100);
 assert.equal(addStockSingleArcadeRoundEndScore(100,die({loserHp:1})),100,"a normal TIME win is not a KO");
 assert.equal(addStockSingleArcadeRoundEndScore(100,die({mode:22})),100);
 assert.equal(addStockSingleArcadeRoundEndScore(0,die({keyMode:0,p1Hp:480,lastMainHitIdAtDie:"sbs2"})),5000);
 // GameMainLogicCtrler.checkHit calls victim.beHit (DIE) before attacker.hit (lastHitVO assignment).
 // A lethal Bisha does NOT earn that extra 2000 when the PREVIOUS main hit was ordinary.
 assert.equal(addStockSingleArcadeRoundEndScore(0,die({lastMainHitIdAtDie:"k1",lethalHitVO:hit("naruto-ground-bisha","bs")})),16000);
 assert.equal(addStockSingleArcadeRoundEndScore(0,die({lastMainHitIdAtDie:"bs1",lethalHitVO:j})),17600);
 // Literal original doGameEnd uses loserHp<=0, not a cause string; ordinary TIME has HP above zero.
 // No claim that the unsupported zero-HP TIME branch is physically reachable in this host.
 assert.equal(addStockSingleArcadeRoundEndScore(0,die({cause:"time-over"})),16000);
});


test("legacy boosted damage assignment stays int across the same-stage round boundary before signed zhao3 events",()=>{
 const clock=createBattleClock(), buff=applyStockKonPowerBuff(null,{ownerId:"p1",attackRate:1});
 // Actual signed Naruto J1 raw power and Kon source buff, projected as
 // stock-arcade-bleach-naruto-strike.sample does. This is a component
 // combination, NOT a claimed live transformation/reversion traversal.
 const legacyDamage=Math.trunc(j.power*buff.attackRate);
 assert.deepEqual([j.power,buff.attackRate,legacyDamage],[20,1.3,26]);
 const sourceJScore=addStockSingleArcadeHitScore(0,event(j));
 assert.equal(sourceJScore,16,"raw HitVO score, not boosted damage");
 let score=addStockSingleArcadeLegacyScore(0,legacyDamage,1);
 assert.equal(score,20,"preserve legacy amount, int assignment per award");
 assert.equal(addStockSingleArcadeLegacyScore(score,legacyDamage,1),40,"no accumulated fractional remainder");
 assert.equal(addStockSingleArcadeLegacyScore(score,legacyDamage,0),46);
 assert.throws(()=>addStockSingleArcadeLegacyScore(20.8,legacyDamage,1),TypeError,"do not silently normalize old totals");
 let expired=buff;
 for(let n=0;n<300;n++)expired=stepStockKonPowerBuff(expired,{ownerId:"p1",ownerRendered:true});
 assert.deepEqual([expired.finished,expired.attackRate],[true,1]);
 clock.nextRound();
 assert.equal(clock.snapshot().round,2);
 // Host score is outside its actor/assist round reset, not in the clock.
 assert.equal(score,20);
 score=addStockSingleArcadeHitScore(score,event(hit("naruto-zhao3","zh3")));
 assert.equal(score,44);
 score=addStockSingleArcadeHitScore(score,event(hit("naruto-zhao3","zh32"),{targetActionState:22}));
 assert.equal(score,252);
});
