// Source motion oracle, not a claim of signed Mode20 admission.
import assert from "node:assert/strict";
import test from "node:test";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {createStockJump} from "../core/stock-jump.mjs";
import {stepIchigoAirDashMotion,stepArcadeIchigoAirDash,ownsArcadeIchigoAirDash} from "../core/stock-ground-dash.mjs";
import {MUYECUN_MANIFEST_SHA256} from "../core/original-mode40-muyecun-resources.mjs";
const bytes=readFileSync(new URL("../assets/muyecun/stage.json",import.meta.url));
assert.equal(createHash("sha256").update(bytes).digest("hex"),MUYECUN_MANIFEST_SHA256);
const stage=JSON.parse(bytes).geometry;
const ctx={mode:20,stage,animation:false,tick:1,actionEnabled:true,camera:{zoom:1,targetRect:{x:0,y:0,width:1000,height:600}}};
const seed=(facing=1,extra={})=>{
 const jump=createStockJump("ichigo",{x:500,y:500,facing,inAir:true,controllerOnFloor:false,phase:"rise",frame:59,vecY:-11,dampingY:.5,
    horizontalAirGrant:true,jumping:true,jumpTimes:1,jumpGranted:false,...extra});
 return {...jump,id:"ichigo",actorSymbol:642,slot:"p1",alive:true,active:"move",pose:"jump",grounded:false,move:{jumpState:jump},energy:100,energyOverLoad:false,energyCooldown:0,airJSpent:false};
};
test("original AIR L uses the actual village floor, not Sword Tomb geometry",()=>{
 const near=seed(1,{x:350,y:411,vecY:2,dampingY:0,gravity:4,phase:"descent",frame:64});
 assert.equal(stepIchigoAirDashMotion(near,{dash:true},ctx),null,"actual village F412 catches before AIR L");
 const outside=seed(1,{x:450,y:411,vecY:2,dampingY:0,gravity:4,phase:"descent",frame:64});
 assert(stepIchigoAirDashMotion(outside,{dash:true},ctx),"same altitude outside authored platform remains airborne");
});
test("original K→L takes remaining jump, one #642 F35 launch, F46 brake then real fall",()=>{
 for(const facing of [-1,1]){
  const a=seed(facing);
  let n=stepIchigoAirDashMotion(a,{dash:true,left:facing===1,right:facing===-1},ctx);assert(n);
  assert.deepEqual([n.actor.frame,n.actor.energy,n.actor.move.jumpState.jumpTimes,n.actor.vecY,n.actor.facing,n.actor.isAllowBeHit],[34,70,0,0,facing,false]);
  assert.equal(n.actor.y,494.5);assert.equal(n.dash.events[0].airborne,true);
  const fixedY=n.actor.y,events=[...n.dash.events],states=[];
  for(let i=0;i<40&&n.actor.active==="dash";i++){n=stepIchigoAirDashMotion(n.actor,{dash:true},{...ctx,tick:i+2,animation:i%2===0});assert(n);events.push(...n.dash.events);states.push(n.actor);}
  assert.deepEqual(events.map(e=>[e.type,e.frame]),[["dash-enter",34],["dash-launch",35],["dash-stop",46],["dash-idle",49]]);
  assert(states.filter(s=>s.active==="dash").every(s=>s.y===fixedY&&s.vecY===0&&!s.isApplyG));
  assert.deepEqual([states.find(s=>s.frame===35).vecX,states.find(s=>s.frame===46).dampingX,states.find(s=>s.frame===46).isAllowBeHit],[15*facing,7.5,true]);
  assert.deepEqual([n.actor.frame,n.actor.inAir,n.actor.move.jumpState.jumpTimes,n.actor.airJSpent],[69,true,0,false]);
  assert.equal(stepIchigoAirDashMotion(n.actor,{dash:true},ctx),null);
  assert.equal(stepIchigoAirDashMotion(seed(facing,{jumpGranted:true}),{jump:true,dash:true},ctx),null,"K grant wins before L");
  assert.equal(stepIchigoAirDashMotion({...a,energy:20,energyOverLoad:true},{dash:true},ctx),null,"overload cannot spend remaining jump");
  const overdraft=stepIchigoAirDashMotion({...a,energy:20},{dash:true},ctx);assert(overdraft);assert.deepEqual([overdraft.actor.energy,overdraft.actor.energyOverLoad],[0,true]);
  assert.equal(stepIchigoAirDashMotion(a,{dash:true,skill:true},ctx),null,"U precedes L");
 }
});

test("source dash motion never confers Arcade receipt or authentic jump grant",()=>{
 const a=seed(),r=stepIchigoAirDashMotion(a,{dash:true},ctx);assert(r);
 const resources={mode:20,map:{stage},mission:{p1:{fighter:"ichigo"}},p1:{}},t={...ctx,arcadeMission:resources.mission};
 assert.equal(ownsArcadeIchigoAirDash({...r.actor,arcadeIchigoDash:r.dash},resources),false);
 assert.equal(stepArcadeIchigoAirDash({...a,active:"jump",jumpTrack:a.move},{dash:true},t,{resources,receipts:[]}),null);
});
test("AIR L horizontal crossing of authored village platform stays in the genuine dash clock",()=>{
 const origin=seed(-1,{x:450,y:412,vecY:0,dampingY:0,gravity:0,isApplyG:false,phase:"midair",frame:64});
 let r=stepIchigoAirDashMotion(origin,{dash:true},ctx);assert(r);let platform=null;
 for(let i=0;i<40&&r.actor.active==="dash";i++){
  r=stepIchigoAirDashMotion(r.actor,{},{...ctx,animation:i%2===0,tick:i+3});assert(r);
  if(r.actor.platformContact&&!r.actor.inAir)platform=r.actor.platformContact;
 }
 assert.equal(platform,stage.floors[1]);assert.equal(r.actor.active,"move");
 // At F49 the original controller resumes physical landing/fall; never
 // manufacture the bottom position from the prior air-only entry.
 assert.equal(r.actor.y,412);assert([69,74].includes(r.actor.frame));
});
