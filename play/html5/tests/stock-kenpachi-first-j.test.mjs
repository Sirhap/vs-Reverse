import test from "node:test";
import assert from "node:assert/strict";
import {enterKenpachiFirstJ,stepKenpachiFirstJ,readKenpachiFirstJHitVO} from "../core/stock-kenpachi-first-j.mjs";
const base={id:"kenpachi",actorSymbol:503,x:200,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
const go=(a=base,more={})=>enterKenpachiFirstJ(a,{attack:true},{alive:true,grounded:true,...more});
const near=(a,b)=>assert(Math.abs(a-b)<1e-8);
test("Kenpachi source F137 move5/damp.5 and F138 cue, F147 endAct and F149 idle",()=>{
 let a=go();assert.deepEqual([a.frame,a.vecX,a.dampingX],[136,0,0]);
 a=stepKenpachiFirstJ(a,{animation:true});assert.deepEqual([a.frame,a.x,a.vecX,a.dampingX],[137,200,5,.5]);
 assert.equal(stepKenpachiFirstJ(a,{animation:true,worldRan:false}),a);
 a=stepKenpachiFirstJ(a,{animation:true});assert.equal(a.soundFrame,138);near(a.x,202.5);near(a.vecX,4.5);
 a=stepKenpachiFirstJ(a);assert.equal(a.soundFrame,null);near(a.x,204.75);
 while(a.frame<147)a=stepKenpachiFirstJ(a,{animation:true});assert.equal(a.actionState,40);
 a=stepKenpachiFirstJ(a,{animation:true});a=stepKenpachiFirstJ(a,{animation:true});
 assert.deepEqual([a.pose,a.frame,a.actionState],["idle",1,0]);near(a.x,213.75);assert.equal(readKenpachiFirstJHitVO({},a),null);
});
test("Kenpachi F142 grant only and source walk 10–18, no F19 walk",()=>{
 assert.equal(go({...base,actorSymbol:640}),null);assert.equal(go(base,{grounded:false}),null);
 assert.equal(go({...base,pose:"walk",vecX:10,frame:19},{fromWalk:true}),null);
 let a=go({...base,facing:-1,pose:"walk",vecX:-10,frame:18},{fromWalk:true});
 while(a.frame<142)a=stepKenpachiFirstJ(a,{animation:true,input:{attack:true}});
 const hand=stepKenpachiFirstJ(a,{input:{attack:true}});assert.deepEqual([hand.frame,hand.pose,hand.actionLabel],[153,"handoff","砍2"]);
 assert.equal(enterKenpachiFirstJ(base,{attack:true,up:true},{alive:true,grounded:true}),null);
});
