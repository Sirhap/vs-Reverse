// Source-only oracle. No signed live Arcade mission or host is claimed here.
import test from "node:test";
import assert from "node:assert/strict";
import {enterIchigoAirU,enterIchigoAirUMotion,advanceIchigoAirU,createIchigoAirUProjectile,
 advanceIchigoAirUProjectile,sampleIchigoAirUProjectileBody,stopIchigoAirUProjectile,
 STOCK_ICHIGO_AIR_U_PROJECTILE,STOCK_ICHIGO_AIR_U_SHINE} from "../core/stock-ichigo-air-u.mjs";
import {createStockJump} from "../core/stock-jump.mjs";
import {stockSecondJWorldRect} from "../core/stock-second-j.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
const ctx={mode:20,animation:false,actionEnabled:true,tick:5,stage:XIANSHI_STAGE,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
const seed=facing=>{const s=createStockJump("ichigo",{x:500,y:480,facing,inAir:true,phase:"rise",frame:59,vecY:-11,dampingY:.5,controllerOnFloor:false,jumping:true});return {...s,id:"ichigo",actorSymbol:642,slot:"p1",alive:true,active:"move",pose:"jump",move:{jumpState:s},grounded:false,qi:0};};
test("shared #642 clock enters original AIR U without a forged Mode40 context",()=>{
 for(const facing of [-1,1]){
  const a=seed(facing);
  assert.equal(enterIchigoAirU(a,{skill:true},ctx),null,"old Mode40 capability boundary remains intact");
  const n=enterIchigoAirUMotion(a,{skill:true},ctx);
  assert(n);assert.deepEqual([n.frame,n.vecY,n.dampingY,n.qi,n.jumpTimes,n.airHitTimes],[103,-5,.5,5,0,0]);
  assert.equal(enterIchigoAirUMotion({...a,airJSpent:true},{skill:true},ctx),null);
  assert.equal(enterIchigoAirUMotion(a,{skill:true,attack:true},ctx),null);
  assert.equal(enterIchigoAirUMotion(a,{skill:true},{...ctx,actionEnabled:false}),null);
  const chain={...a,active:"ichigo-air-j",frame:94,airJSkill:true,airJSpent:true,vecX:0,vecY:0};
  assert.equal(enterIchigoAirUMotion(chain,{skill:true,attack:true},ctx)?.frame,103);
  assert.equal(enterIchigoAirUMotion({...chain,frame:93},{skill:true},ctx),null);
  assert.equal(enterIchigoAirUMotion({...chain,frame:98},{skill:true},ctx),null);
  let s=n,shot,cues=[],shine=[];
  for(let i=0;i<16;i++){s=advanceIchigoAirU(s,{...ctx,animation:true,tick:i+6});if(s.airUCue)cues.push([s.frame,s.airUCue]);if(s.airUShine)shine.push([s.frame,s.airUShine]);if(s.airUFire)shot=createIchigoAirUProjectile(s,i+6);}
  assert.deepEqual(cues,[[104,84],[106,87]]);assert.deepEqual(shine,[[110,STOCK_ICHIGO_AIR_U_SHINE]]);
  assert(shot&&shot.phase==="flight");assert.equal(s.active,"move");assert(s.airJSpent);assert.equal(s.move.jumpState.jumpTimes,0,"air action cannot acquire a new jump before touchFloor");
  // A spawned source shot does not depend on the caster's later F119 idle.
  const moved=advanceIchigoAirUProjectile(shot,{stage:ctx.stage,animation:true});
  assert.equal(moved.frame,2);assert.equal(moved.x,shot.x+2.5*facing);assert.equal(moved.y,shot.y+2.5);
  assert.deepEqual([moved.vx,moved.vy,moved.ttl],[6*facing,6,3599]);
  const rect=stockSecondJWorldRect(STOCK_ICHIGO_AIR_U_PROJECTILE.rect,moved);
  assert(sampleIchigoAirUProjectileBody(moved,rect,{animation:true}));
  assert.equal(sampleIchigoAirUProjectileBody(moved,rect,{animation:false}),null);
  assert.equal(sampleIchigoAirUProjectileBody({...moved},rect,{animation:true}),null);
  assert.equal(sampleIchigoAirUProjectileBody(moved,{left:rect.right+1,right:rect.right+5,top:rect.top,bottom:rect.bottom},{animation:true}),null);
  const stopped=stopIchigoAirUProjectile(moved);assert.equal(stopped.phase,"hit");assert.equal(stopped.frame,5);
  assert.equal(sampleIchigoAirUProjectileBody(stopped,rect,{animation:true}),null);
  assert.equal(stopIchigoAirUProjectile(stopped),null);
  const later=advanceIchigoAirUProjectile(stopped,{stage:ctx.stage,animation:true});assert.deepEqual([later.x,later.y,later.frame],[stopped.x,stopped.y,6]);
  let p=shot,floorHits=0;
  for(let k=0;k<150&&p;k++){p=advanceIchigoAirUProjectile(p,{stage:ctx.stage,animation:k%2===0});if(p?.floorImpact){floorHits++;assert(p.y>ctx.stage.playerBottom);assert.equal(p.phase,"hit");}}
  assert.equal(floorHits,1);assert.equal(p,null);
 }
});

import {startArcadeIchigoAirUFly,advanceArcadeGroundUFly} from "../core/stock-arcade-ground-u-fly.mjs";
test("#642 tz positive +5 remains ordinary 15-animation fly, not heavy-down",()=>{
 const vo=STOCK_ICHIGO_AIR_U_PROJECTILE.hitVO;
 for(const direction of [-1,1]){
  const v={id:"sakura",actorSymbol:629,slot:"p2",alive:true,isAlive:true,active:"move",pose:"idle",frame:1,facing:-direction,x:500,y:XIANSHI_STAGE.playerBottom,grounded:true,inAir:false,isTouchSide:false,hp:1000,qi:0,hitGap:0,isAllowBeHit:true,canBeHit:true};
  const contact={sourceAction:"ichigo-air-u",attacker:"p1",target:"p2",hitVO:vo,hpBefore:1000,hpAfter:920,hurtVelocity:{x:5*direction,y:5}};
  let n=startArcadeIchigoAirUFly(v,contact);assert(n);
  assert.deepEqual([n.hp,n.qi,n.facing,n.frame,n.flyLeft,n.vecX,n.vecY,n.dampingY],[920,6.4,-direction,932,15,5*direction,5,.5]);
  assert.equal(startArcadeIchigoAirUFly({...v,hp:80},contact),null);
  assert.equal(startArcadeIchigoAirUFly({...v,inAir:true},contact),null);
  assert.equal(startArcadeIchigoAirUFly({...v,hitGap:1},contact),null);
  assert.equal(startArcadeIchigoAirUFly(v,{...contact,hurtVelocity:{x:5*direction,y:10}}),null);
  assert.equal(startArcadeIchigoAirUFly(v,{...contact,hitVO:{...vo}}),null);
  const effects=[],phases=new Set();
  for(let i=0;i<400&&n.flyPhase;i++){phases.add(n.flyPhase);n=advanceArcadeGroundUFly(n,{...ctx,animation:i%2===0},ctx.stage,(sym,_a,variant)=>effects.push([sym,variant]));}
  assert.deepEqual([...phases],["beaten","fly","land","bounce","down","get-up"]);
  assert.deepEqual(effects,[[543,16],[261,22]]);
  assert.deepEqual([n.frame,n.pose,n.active,n.hp],[1,"idle","move",920]);
 }
});

import {ownsArcadeIchigoAirU,stepArcadeIchigoAirU,ownsArcadeIchigoAirUShot,createArcadeIchigoAirUShot,
 advanceArcadeIchigoAirUShot,resolveArcadeIchigoAirUContact,ownsArcadeIchigoAirUHurt} from "../core/stock-arcade-ichigo-air-u.mjs";
test("Arcade owner cannot be obtained through the shared source motion or fake signed resources",()=>{
 const source=enterIchigoAirUMotion(seed(1),{skill:true},ctx);
 const r={mode:20,mission:{p2:{fighter:"sakura"}},map:{stage:XIANSHI_STAGE},p1:{arcadeAirU:{}},p2:{candidate:{}}},t={...ctx,arcadeMission:r.mission,outerTick:13};
 assert.equal(ownsArcadeIchigoAirU({...source,arcadeAirU:{}},r),false);
 assert.equal(stepArcadeIchigoAirU(source,{skill:true},t,{resources:r,receipts:[]}),null);
 let a=source;for(let i=0;i<7;i++)a=advanceIchigoAirU(a,{...ctx,animation:true});
 assert.equal(a.frame,110);const p=createIchigoAirUProjectile(a,13);assert(p);
 assert.equal(createArcadeIchigoAirUShot(a,t,r),null);
 assert.equal(ownsArcadeIchigoAirUShot(p,r),false);
 assert.equal(advanceArcadeIchigoAirUShot(p,t,r),null);
 assert.equal(resolveArcadeIchigoAirUContact(p,{alive:true,hitGap:0,isAllowBeHit:true},{x:p.x-40,y:p.y-40,width:80,height:80},t,r),null);
 assert.equal(ownsArcadeIchigoAirUHurt({id:"sakura",arcadeAirUHurt:{},active:"ground-u-fly",flyPhase:"beaten"},r),false);
});

import {addStockSingleArcadeHitScore} from "../core/stock-single-arcade-score.mjs";
test("original GameLogic hurtType1 score adds 200 before key-mode scaling",()=>{
 const h={mode:20,ownerTeam:1,ownerIsFighter:true,targetIsFighter:true,targetActionState:22,hitVO:STOCK_ICHIGO_AIR_U_PROJECTILE.hitVO};
 assert.equal(addStockSingleArcadeHitScore(0,{...h,keyMode:0}),280);
 assert.equal(addStockSingleArcadeHitScore(0,{...h,keyMode:1}),224);
 assert.equal(addStockSingleArcadeHitScore(0,{...h,keyMode:1,targetActionState:0}),0);
});
