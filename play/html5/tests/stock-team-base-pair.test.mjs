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
