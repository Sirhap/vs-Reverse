import test from "node:test";import assert from "node:assert/strict";
import {readArcadeCandidateNeutralGrant as grant,sampleArcadeCandidateNeutral as sample} from "../core/stock-arcade-candidate-ai.mjs";
const common={y:570,alive:true,inAir:false,actionState:0,pose:"idle",frame:1};
function fixture(id,x,tape={}){
  const cpu={...common,id,actorSymbol:id==="sakura"?629:548,x,facing:-1,energy:100,qi:0,isTouchBottom:true};
  const target={...common,id:"ichigo",actorSymbol:642,x:0,facing:1,hitGap:0,isAllowBeHit:true};
  let n=0;return {cpu,target,level:1,moveFrame:0,otherTargets:0,defenseWasHeld:false,rng:()=>tape[n++]??.99};
}
test("base Sakura 砍1 reaches less far than Sasuke; mirrors and exact thresholds",()=>{
  for(const facing of [-1,1])for(const id of ["sakura","sasuke"]){
    const data=fixture(id,55*(facing===-1?1:-1),{1:.04999});data.cpu.facing=facing;data.target.facing=-facing;
    const r=sample(data),sasuke=id==="sasuke";assert.equal(r.inRange.attack,sasuke);assert.equal(r.action,sasuke?"attack":"walk");assert.equal(r.frame,sasuke?161:null);
    assert.equal(r.draws.length,14);assert(r.draws[1].pass);
    const exact=sample(fixture(id,30,{1:.05}));assert(exact.inRange.attack);assert(!exact.draws[1].pass);
  }
});
test("source independent attack grant, transformed 4-corner geometry and nonconting break-flag tables",()=>{
  assert.equal(grant("sakura","attack").body.x,2.85);assert.equal(grant("sasuke","attack").body.x,-9.3);
  assert(Math.abs(grant("sasuke","zhao3").body.width-207.433740234375)<1e-10);
  for(const [id,which] of [["sakura","skill1"],["sasuke","zhao2"]]){
    const r=sample(fixture(id,22));const sk=r.draws.filter(s=>["skill1","skill2","zhao1","zhao2","zhao3"].includes(s.key));
    assert.deepEqual(sk.filter(s=>s.threshold===0).map(s=>s.key),[which]);
    assert.deepEqual(sk.filter(s=>s.threshold===.1).length,4);
    assert.equal(grant(id,"skill1").breaks,which==="skill1");
  }
  assert(Object.isFrozen(grant("sakura","attack").body));assert.equal(grant("naruto","attack"),null);
});
test("earlier different skill wins over J and later 招1 cannot swallow a valid J",()=>{
  const f=fixture("sasuke",30,{1:0,2:0});assert.equal(sample(f).action,"skill1");
  const s=sample(fixture("sakura",30,{1:0,2:0,4:0}));assert.equal(s.action,"attack");
  assert.equal(s.frame,158);assert(!s.draws.find(d=>d.key==="skill1").pass);
});
test("walking grants, stage-bottom and unsupported inputs: no RNG is consumed outside the admitted cohort",()=>{
  const a=fixture("sakura",220,{0:0});Object.assign(a.cpu,{pose:"walk",frame:23});a.moveFrame=60;
  const r=sample(a);assert.equal(r.action,"dash");assert.equal(r.draws.length,13);assert.equal(r.nextMoveFrame,60);
  assert.deepEqual(r.draws.map(d=>d.key),["dash","attack","skill2","zhao1","zhao3","catch1","catch2","assist","move","jump","jumpDown","downJump","defense"]);
  for(const edit of [f=>f.level=2,f=>f.otherTargets=1,f=>f.cpu.qi=301,f=>f.target.pose="hurt",f=>f.cpu.isTouchBottom=false,
    f=>Object.assign(f.cpu,{id:"sasuke",actorSymbol:629}),f=>Object.assign(f.cpu,{pose:"walk",frame:24})]){
    const f=fixture("sakura",50);f.rng=()=>assert.fail("must not consume RNG");edit(f);assert.equal(sample(f),null);
  }
});

test("FighterAILogic action order, real super costs and Sakura's unmatched sbsmian",()=>{
 for(const id of ["sasuke","sakura"]){
  const f=fixture(id,25,{7:0,8:0});f.cpu.qi=100;const result=sample(f);
  assert.deepEqual(result.draws.slice(7,9).map(r=>r.key),["bisha","bishaUp"]);
  assert.equal(result.inRange.bishaUp,id==="sasuke");assert.equal(result.action,id==="sasuke"?"bishaUp":"bisha");
  const g=fixture(id,25);g.cpu.qi=99.999;assert(!sample(g).draws.some(r=>r.key.startsWith("bisha")));
  const i=fixture(id,25);i.cpu.qi=300;assert.equal(sample(i).draws.filter(r=>r.key.startsWith("bisha")).length,3);
 }
});
test("authored dash super-only grants end at the real brake; update order remains independent of an attack grant",()=>{
 for(const [id,first,launch,brake] of [["sakura",28,29,40],["sasuke",32,33,44]]){
  const f=fixture(id,25,{1:0});Object.assign(f.cpu,{pose:"dash",frame:launch,actionState:15,qi:100});
  const actual=sample(f);assert.equal(actual.action,"bisha");assert.deepEqual(actual.draws.slice(0,5).map(r=>r.key),["dash","bisha","bishaUp","catch1","catch2"]);
  for(const [frame,actionState] of [[first,15],[brake,0]]){const q=fixture(id,25,{1:0});Object.assign(q.cpu,{pose:"dash",frame,actionState,qi:100});
    const r=sample(q);assert.equal(r.action,"dashing");assert(!r.draws.some(v=>v.key.startsWith("bisha")||v.key==="attack"));}
 }
});

test("original target 招1 state suppresses CPU attacks and adds detached bullet defense roll",async()=>{
 const {STOCK_ICHIGO_GROUND_U,createStockGroundProjectile}=await import("../core/stock-ichigo-ground-u.mjs");
 const f=fixture("sasuke",55,{13:.2,14:.1999});
 Object.assign(f.target,{pose:"ground-u",frame:281,actionLabel:"招1",actionState:11});
 const shot=createStockGroundProjectile(STOCK_ICHIGO_GROUND_U.projectile,{slot:"p1",x:0,y:570,facing:1},"original-bullet");
 f.otherTargets=[shot];
 const r=sample(f);
 assert(r.inRange.attack);assert.deepEqual(r.draws.slice(0,7).map(x=>x.threshold),[0,0,0,0,0,0,0]);
 assert.deepEqual(r.draws.slice(-2).map(x=>[x.key,x.threshold,x.pass]),[["defense",1,false],["bulletDefense",2,true]]);
 assert.equal(r.action,"defense");
 f.otherTargets=[{...shot}];f.rng=()=>assert.fail("No random draws for fabricated projectile");assert.equal(sample(f),null);
});

test("original actionState20 CPU decisions use guard-specific attack, skill and catch odds",async()=>{
 const {ICHIGO_GUARD_PROFILE}=await import("../core/stock-guard.mjs");
 const f=fixture("sasuke",30,{7:.099});
 Object.assign(f.target,{active:"guard",pose:"guard",frame:755,actionState:20,guardProfile:ICHIGO_GUARD_PROFILE});
 const a=sample(f);assert.equal(a.draws.find(d=>d.key==="attack").threshold,.5);
 assert.equal(a.draws.find(d=>d.key==="zhao2").threshold,.1);
 assert(a.draws.filter(d=>["skill1","skill2","zhao1","zhao3"].includes(d.key)).every(d=>d.threshold===0));
 assert.deepEqual(a.draws.filter(d=>d.key.startsWith("catch")).map(x=>[x.threshold,x.pass]),[[1,true],[1,false]]);
 assert.equal(a.action,"catch1");assert.equal(a.afterCatch,"walk");assert(a.left);
 const both=fixture("sasuke",30,{1:.04,7:.04,8:.04});Object.assign(both.target,f.target);const c=sample(both);assert.equal(c.action,"attack");assert.equal(c.afterCatch,undefined);
 const q=fixture("sasuke",30,{7:.1});Object.assign(q.target,f.target);const b=sample(q);
 assert.equal(b.draws.find(d=>d.key==="catch1").pass,false);assert.equal(b.action,"idle");
});
