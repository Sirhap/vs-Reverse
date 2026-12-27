import test from "node:test";
import assert from "node:assert/strict";
import {isStockTeamExtraBasePair,createStockTeamBasePairContacts} from "../core/stock-team-ichigo-mirror.mjs";
import {createStockTeamBasePairCpu} from "../core/stock-team-candidate-neutral.mjs";
test("extra base-pair admission does not replace the original default team CPU or accept transformations",()=>{
 for (const a of ["ichigo","naruto","naruto_yw","ichigo_zero"])for(const b of ["ichigo","naruto","naruto_xianren","ichigo_neixu"]){
  const allowed=["ichigo:ichigo","naruto:ichigo","naruto:naruto"].includes(a+":"+b);
  assert.equal(isStockTeamExtraBasePair(a,b),allowed);
 }
 const one={id:"naruto",cacheKey:"p1_naruto",pack:{}},two={id:"naruto",cacheKey:"p2_naruto",pack:{}};
 const fake={receipt:{},teams:[[one],[two]]};
 assert.equal(createStockTeamBasePairContacts(fake,one,two,Symbol(),Symbol()),null);
 assert.equal(createStockTeamBasePairCpu(fake,two),null);
});

test("the reverse Naruto fatal requires the exact one-use original strike and ordered role identities",async()=>{
 const {claimStockTeamReversedBaseJ}=await import("../core/stock-team-ichigo-mirror.mjs");
 const {beginStockNormalJKo}=await import("../core/stock-normal-j-ko.mjs");
 const a={id:"naruto",fighterId:"naruto",actorSymbol:737,seat:1,facing:1,actionState:10,actionLabel:"砍1",frame:132,grounded:true,alive:true,x:390,y:570,qi:81.6};
 const v={id:"ichigo",fighterId:"ichigo",actorSymbol:642,seat:2,facing:-1,frame:1,grounded:true,alive:true,hp:20,x:422,y:570,qi:38.4};
 const resources={teams:[[{id:a.id}],[{id:v.id}]],receipt:{}};
 const hit={hitVO:{id:"k1",power:20,hitType:2,hitx:2,hity:0,hurtTime:300,hurtType:0,isBreakDef:false},hpBefore:20,hpAfter:0,rawDamage:20,hurtVelocity:{x:2,y:0}};
 assert.equal(claimStockTeamReversedBaseJ(hit,resources,a,v),false);
 assert.equal(beginStockNormalJKo({mode:12,teamResources:resources,dieDispatched:true,endLocked:false,autoEndRoundAble:true,singleOpposingNormalContact:true,isTimerOver:false,allowLoseHPBefore:true,attacker:a,victim:v,hit}),null);
});

test("a copied native CPU reject receipt cannot settle a real player's Naruto defeat",async()=>{
 const {claimStockTeamReversedBaseJ}=await import("../core/stock-team-ichigo-mirror.mjs");
 const {beginStockNormalJKo}=await import("../core/stock-normal-j-ko.mjs");
 const a={id:"ichigo",fighterId:"ichigo",actorSymbol:642,seat:2,facing:-1,actionState:10,actionLabel:"砍1",frame:131,grounded:true,alive:true,x:425,y:570,qi:81.6};
 const v={id:"naruto",fighterId:"naruto",actorSymbol:737,seat:1,facing:1,frame:1,grounded:true,alive:true,hp:20,x:392,y:570,qi:38.4};
 const hit={hitVO:{id:"k1",power:40,hitType:1,hitx:3,hity:0,hurtTime:300,hurtType:0,isBreakDef:false},hpBefore:20,hpAfter:0,rawDamage:40,hurtVelocity:{x:-3,y:0}};
 const resources={teams:[[{id:v.id}],[{id:a.id}]],receipt:{}};
 assert.equal(claimStockTeamReversedBaseJ(hit,resources,a,v),false);
 assert.equal(beginStockNormalJKo({mode:12,teamResources:resources,dieDispatched:true,endLocked:false,autoEndRoundAble:true,singleOpposingNormalContact:true,isTimerOver:false,allowLoseHPBefore:true,attacker:a,victim:v,hit}),null);
});

test("a copied Lee re-entry receipt cannot skip the retained Ichigo intro",async()=>{
 const {createStockFirstRoundIntroController}=await import("../core/stock-first-round-intro.mjs");
 const pair=[{id:"lee",cacheKey:"p1_lee"},{id:"ichigo",cacheKey:"p2_ichigo"}];
 const resources={receipt:{},teams:pair.map(m=>[m])},swap={round:2,cause:"ko",winner:2,activeKeys:pair.map(m=>m.cacheKey),swaps:[{seat:1,removed:"naruto",added:"lee"}]};
 assert.throws(()=>createStockFirstRoundIntroController({teamIntroSeat:1,teamPair:pair,teamResources:resources,teamSwap:swap,round:2}),/actual signed/i);
});

test("a description or copy of a two-sided reversal cannot start the new Naruto's intro",async()=>{
 const {ownsStockTeamLeeReversal}=await import("../core/stock-team-battle-world.mjs");
 const swap={mode:12,round:3,cause:"time-over",winner:1,actualSwap:true,retainedIdentity:true,active:["lee","naruto"],retiredKeys:["p1_naruto","p2_ichigo"],swaps:[{seat:2,removed:"ichigo",added:"naruto"}]};
 assert.equal(ownsStockTeamLeeReversal(swap,{}),false);
});

test("even matching retired keys cannot authorize a copied last-member entry",async()=>{
 const {ownsStockTeamFinalChad}=await import("../core/stock-team-battle-world.mjs");
 const swap={round:4,winner:1,cause:"ko",activeKeys:["p1_lee","p2_chad"],retiredKeys:["p1_naruto","p2_ichigo","p2_naruto"],swaps:[{seat:2,removed:"naruto",added:"chad"}]};
 assert.equal(ownsStockTeamFinalChad(swap,{}),false);
});

test("copied final Sasuke entry or Lee defeat cannot re-enter Renji",async()=>{
 const {ownsStockTeamFinalSasukeEntry,ownsStockTeamFinalRenji}=await import("../core/stock-team-battle-world.mjs");
 const swap={round:4,winner:1,cause:"ko",activeKeys:["p1_lee","p2_sasuke"],retiredKeys:["p1_naruto","p2_ichigo","p2_naruto"],swaps:[{seat:2,removed:"naruto",added:"sasuke"}]};
 assert.equal(ownsStockTeamFinalSasukeEntry(swap,{}),false);
 assert.equal(ownsStockTeamFinalRenji({round:5,winner:2,cause:"time-over",activeKeys:["p1_renji","p2_sasuke"],retiredKeys:[...swap.retiredKeys,"p1_lee"],swaps:[{seat:1,removed:"lee",added:"renji"}]},{}),false);
});

test("a detached Renji attacker or copied Sasuke/Lee actor cannot acquire a Mode12 remote source",async()=>{
 const {sampleStockTeamRenjiDownUAttacker}=await import("../core/stock-renji-down-u.mjs");
 const {createStockTeamRenjiDownULane}=await import("../core/stock-team-renji-down-u-lane.mjs");
 const {beginStockSasukeRenjiDownUHurt}=await import("../core/stock-sasuke-xz-j4-hurt.mjs");
 const pack={},a={id:"renji",pack:{stageTwo:{renjiDownU:pack}}},b={id:"sasuke",cacheKey:"p2_sasuke"},resources={receipt:{},teams:[[a],[b]]};
 assert.equal(createStockTeamRenjiDownULane(resources,a,b),null);
 assert.equal(sampleStockTeamRenjiDownUAttacker(pack,{symbol:283,frame:5},{id:"sasuke",slot:"p2",teamActorKey:"p2_sasuke"}, {x:1,y:2,width:3,height:4},{animation:true,resources,ownerMember:a,targetMember:b}),null);
 assert.equal(beginStockSasukeRenjiDownUHurt({}, {id:"sasuke",slot:"p2",alive:true,grounded:true,hp:500}, {kind:"hit",attacker:"p1",target:"p2",detachedSymbol:283,hpBefore:500,hpAfter:390,hitVO:{id:"zh2",power:110,hitType:6,hurtType:0,hurtTime:800},hurtVelocity:{x:4,y:-16}}),null);
});
