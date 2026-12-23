import test from "node:test";
import assert from "node:assert/strict";
import {createArcadeLevelOneFirstContact} from "../core/stock-arcade-level1-neutral.mjs";
const fighter=(x,facing)=>({active:"move",pose:"idle",actionState:0,x,y:570,renderX:x,renderY:570,alive:true,inAir:false,energy:100,qi:0,facing});
const world=(x=637.1)=>({tick:2,outerTick:2,animation:true,contacts:[],stage:{id:"muyecun"},phase:"battle",p1:fighter(374.1,1),p2:fighter(x,-1)});
test("ordinary Level 1 uses its own thresholds in source draw order and never grants Sai",()=>{
 const ai=createArcadeLevelOneFirstContact({rng:()=>.95});ai.afterWorld(world(),{tick:1},true);
 assert.deepEqual(ai.read().decision.draws.map(d=>[d.id,d.threshold]),[
  ["dash",.5],["attack",.5],["skill1",0],["skill2",.1],["zhao1",.1],["zhao2",.1],["zhao3",.1],
  ["catch1",0],["catch2",0],["assist",0],["jump",.01],["jump-down",.01],["down-jump",0],["defense",0]]);
 assert.deepEqual(ai.next({enabled:true}),{left:true,right:false,attack:false});
});
test("strict attack threshold, sight range and dash refusal; never reroll",()=>{
 let calls=0;const sample=(first,j=.95)=>createArcadeLevelOneFirstContact({rng:()=>[first,j][calls++]??.95});
 const edge=sample(.95,.05);edge.afterWorld(world(401),{tick:1},true);assert.equal(edge.read().decision.inAttackRange,true);assert.equal(edge.next({enabled:true}).attack,false);
 calls=0;const pass=sample(.95,.0499);pass.afterWorld(world(401),{tick:1},true);assert.equal(pass.next({enabled:true}).attack,true);
 calls=0;const out=sample(.95,.0499);out.afterWorld(world(),{tick:1},true);assert.equal(out.next({enabled:true}).attack,false);
 calls=0;const dash=sample(.0499);dash.afterWorld(world(),{tick:1},true);assert.equal(dash.read().reason,"dash");
 const before=calls;dash.afterWorld(world(),{tick:1},true);assert.equal(calls,before);
});
