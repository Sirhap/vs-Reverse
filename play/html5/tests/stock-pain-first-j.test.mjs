import test from "node:test";
import assert from "node:assert/strict";
import {enterPainFirstJ,stepPainFirstJ,readPainFirstJHitVO} from "../core/stock-pain-first-j.mjs";
const base={id:"pain",actorSymbol:622,x:200,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
const go=(a=base,more={})=>enterPainFirstJ(a,{attack:true},{alive:true,grounded:true,...more});
test("Pain original J1 F169, exact shared movement+voice F172, F181 endAct, F185 idle",()=>{
 let a=go();assert.equal(a.frame,169);
 a=stepPainFirstJ(a,{animation:true});assert.deepEqual([a.frame,a.x,a.vecX],[170,200,0]);
 a=stepPainFirstJ(a,{animation:true});assert.deepEqual([a.frame,a.x,a.vecX],[171,200,0]);
 a=stepPainFirstJ(a,{animation:true});assert.deepEqual([a.frame,a.x,a.vecX,a.dampingX,a.soundFrame],[172,200,12,4,172]);
 assert.equal(stepPainFirstJ(a,{animation:true,worldRan:false}),a);
 a=stepPainFirstJ(a,{animation:true});assert.deepEqual([a.frame,a.x,a.vecX,a.soundFrame],[173,206,8,null]);
 a=stepPainFirstJ(a);assert.deepEqual([a.frame,a.x,a.vecX,a.soundFrame],[173,210,4,null]);
 while(a.frame<181)a=stepPainFirstJ(a,{animation:true});assert.equal(a.actionState,40);
 for(let i=0;i<4;i++)a=stepPainFirstJ(a,{animation:true});
 assert.deepEqual([a.pose,a.frame,a.x],["idle",1,212]);assert.equal(readPainFirstJHitVO({},a),null);
});
test("Pain neutral input: J2 handoff F177 only; no other source or airborne first J",()=>{
 assert.equal(go({...base,actorSymbol:425}),null);assert.equal(go(base,{grounded:false}),null);
 assert.equal(go({...base,pose:"walk",vecX:10,frame:23},{fromWalk:true}),null);
 let a=go({...base,facing:-1,pose:"walk",vecX:-10,frame:22},{fromWalk:true});
 while(a.frame<177)a=stepPainFirstJ(a,{animation:true,input:{attack:true}});
 assert.deepEqual([a.frame,a.x],[177,188]);const hand=stepPainFirstJ(a,{input:{attack:true}});
 assert.deepEqual([hand.frame,hand.pose,hand.actionLabel],[188,"handoff","砍2"]);
});
