import test from "node:test";
import assert from "node:assert/strict";
import {enterItachiFirstJ,stepItachiFirstJ,readItachiFirstJHitVO} from "../core/stock-itachi-first-j.mjs";
const base={id:"itachi",actorSymbol:566,x:200,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
const go=(a=base,more={})=>enterItachiFirstJ(a,{attack:true},{alive:true,grounded:true,...more});
test("Itachi source delayed movement F139, cue F140, F148 endAct, F152 idle",()=>{
 let a=go();assert.equal(a.frame,136);
 a=stepItachiFirstJ(a,{animation:true});assert.deepEqual([a.frame,a.x,a.vecX],[137,200,0]);
 a=stepItachiFirstJ(a,{animation:true});assert.deepEqual([a.frame,a.x,a.vecX],[138,200,0]);
 a=stepItachiFirstJ(a,{animation:true});assert.deepEqual([a.frame,a.x,a.vecX,a.dampingX],[139,200,7,4]);
 assert.equal(stepItachiFirstJ(a,{animation:true,worldRan:false}),a);
 a=stepItachiFirstJ(a,{animation:true});assert.deepEqual([a.frame,a.x,a.vecX,a.soundFrame],[140,203.5,3,140]);
 a=stepItachiFirstJ(a);assert.deepEqual([a.frame,a.x,a.vecX,a.soundFrame],[140,205,0,null]);
 while(a.frame<148)a=stepItachiFirstJ(a,{animation:true});assert.equal(a.actionState,40);
 for(let i=0;i<4;i++)a=stepItachiFirstJ(a,{animation:true});
 assert.deepEqual([a.pose,a.frame,a.x],["idle",1,205]);assert.equal(readItachiFirstJHitVO({},a),null);
});
test("J2 handoff only at F144, no other form or airborne first J",()=>{
 assert.equal(go({...base,actorSymbol:425}),null);assert.equal(go(base,{grounded:false}),null);
 assert.equal(go({...base,pose:"walk",vecX:10,frame:23},{fromWalk:true}),null);
 let a=go({...base,facing:-1,pose:"walk",vecX:-10,frame:22},{fromWalk:true});
 while(a.frame<144)a=stepItachiFirstJ(a,{animation:true,input:{attack:true}});
 assert.deepEqual([a.frame,a.x],[144,195]);const hand=stepItachiFirstJ(a,{input:{attack:true}});
 assert.deepEqual([hand.frame,hand.pose,hand.actionLabel],[155,"handoff","砍2"]);
});
