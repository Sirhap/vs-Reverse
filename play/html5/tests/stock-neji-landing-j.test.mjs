import test from "node:test";
import assert from "node:assert/strict";
import {createStockWalk} from "../core/stock-walk.mjs";
import {createJumpPreviewState,hasJumpLandingAttack,stepJumpPreview} from "../core/jump-preview-state.mjs";
import {enterNejiFirstJ,stepNejiFirstJ} from "../core/stock-neji-first-j.mjs";
function path(facing,fighter="neji"){
 let m=createJumpPreviewState(createStockWalk(fighter,{x:640,y:570,facing}));const all=[];
 for(let world=1;world<=100;world++){
  m=stepJumpPreview(m,{jump:world===2},{world,animation:world%2===0});
  all.push(m);if(m.evidence.event==="idle")break;
 }
 return all;
}
const start=(m,keys={},actor={},opts={})=>enterNejiFirstJ({...m.actor,move:m,actorSymbol:539,...actor},
 {attack:true,...keys},{alive:true,grounded:true,jumpMove:m,...opts});
test("本形态普通跳：touchFloor 的延后授权才可启动双向砍1",()=>{
 for(const face of [-1,1]){
  const trail=path(face),pre=trail[trail.findIndex(m=>m.evidence.event==="land")-1];
  const land=stepJumpPreview(pre,{},{animation:false});
  assert.equal(land.actor.frame,65);assert.equal(start(land),null);
  assert.deepEqual(trail.filter(hasJumpLandingAttack).map(m=>m.actor.frame),[67,67,68,68,69,69]);
  assert.equal(trail.at(-1).actor.pose,"idle");assert.equal(trail.at(-1).actor.frame,1);
  for(const m of trail.filter(m=>m.jumpState)){
   const j=start(m);if(m.actor.frame<67)assert.equal(j,null);
   else {assert.deepEqual([j.frame,j.facing,j.y,j.vecX],[122,face,570,0]);assert.equal(stepNejiFirstJ(j,{animation:true}).frame,123);}
  }
 }
});
test("必须为本人匹配的授权；上下或K压住时不得早入/旁路",()=>{
 const m=path(1).find(hasJumpLandingAttack);
 for(const altered of [{...m},path(1,"gaara").find(hasJumpLandingAttack)])assert.equal(start(altered,{}, {id:"neji"}),null);
 for(const override of [{move:{...m}},{actorSymbol:500},{frame:69},{facing:-1},{x:100},{y:569},{vecX:1},{vecY:1},{inAir:true}])assert.equal(start(m,{},override),null);
 for(const opts of [{alive:false},{grounded:false},{preempted:true},{enabled:false},{jumpMove:{...m}}])assert.equal(start(m,{}, {},opts),null);
 for(const keys of [{attack:false},{up:true},{down:true},{jump:true}])assert.equal(start(m,keys),null);
 for(const keys of [{left:true},{right:true},{skill:true}])assert.equal(start(m,keys)?.frame,122);
});
