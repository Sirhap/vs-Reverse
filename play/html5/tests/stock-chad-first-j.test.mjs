import test from "node:test";
import assert from "node:assert/strict";
import {enterChadFirstJ,stepChadFirstJ,readChadFirstJHitVO} from "../core/stock-chad-first-j.mjs";
const base={id:"chad",actorSymbol:541,x:200,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
const go=(a=base,more={})=>enterChadFirstJ(a,{attack:true},{alive:true,grounded:true,...more});
const near=(a,b)=>assert(Math.abs(a-b)<1e-8);
test("Chad F162, F164 source move6/damping.6, F165 original sound, end F174, idle F176",()=>{
 let a=go();assert.equal(a.frame,162);
 a=stepChadFirstJ(a,{animation:true});assert.deepEqual([a.frame,a.x,a.vecX],[163,200,0]);
 a=stepChadFirstJ(a,{animation:true});assert.deepEqual([a.frame,a.x,a.vecX],[164,200,6]);near(a.dampingX,.6);
 assert.equal(stepChadFirstJ(a,{animation:true,worldRan:false}),a);
 a=stepChadFirstJ(a,{animation:true});assert.equal(a.soundFrame,165);near(a.x,203);near(a.vecX,5.4);
 a=stepChadFirstJ(a);assert.equal(a.soundFrame,null);near(a.x,205.7);near(a.vecX,4.8);
 while(a.frame<174)a=stepChadFirstJ(a,{animation:true});assert.equal(a.actionState,40);
 a=stepChadFirstJ(stepChadFirstJ(a,{animation:true}),{animation:true});
 assert.deepEqual([a.pose,a.frame,a.vecX,a.actionState],["idle",1,0,0]);near(a.x,216.5);assert.equal(readChadFirstJHitVO({},a),null);
});
test("Chad J2 handoff at F169 only; neutral source input and legal walk F26",()=>{
 assert.equal(go({...base,actorSymbol:906}),null);assert.equal(go(base,{grounded:false}),null);
 assert.equal(go({...base,pose:"walk",vecX:6,frame:27},{fromWalk:true}),null);
 let a=go({...base,facing:-1,pose:"walk",vecX:-6,frame:26},{fromWalk:true});
 while(a.frame<169)a=stepChadFirstJ(a,{animation:true,input:{attack:true}});
 const hand=stepChadFirstJ(a,{input:{attack:true}});assert.deepEqual([hand.frame,hand.pose,hand.actionLabel],[179,"handoff","砍2"]);
 assert.equal(enterChadFirstJ(base,{attack:true,up:true},{alive:true,grounded:true}),null);
});
