import test from "node:test";
import assert from "node:assert/strict";
import {enterKarinFirstJ,stepKarinFirstJ,readKarinFirstJHitVO} from "../core/stock-karin-first-j.mjs";
const base={id:"karin",actorSymbol:425,x:200,y:570,facing:1,pose:"idle",frame:1,vecX:0,vecY:0};
const go=(a=base,more={})=>enterKarinFirstJ(a,{attack:true},{alive:true,grounded:true,...more});
test("Karin uses own frame-165 speed 10 then damping 1, click release reaches original idle",()=>{
 let a=go();assert.equal(a.frame,165);a=stepKarinFirstJ(a,{animation:false});assert.equal(a.x,200);
 a=stepKarinFirstJ(a,{animation:true});assert.equal(a.x,205);assert.equal(a.frame,166);assert.equal(a.vecX,9);
 const pause=stepKarinFirstJ(a,{animation:true,worldRan:false});assert.equal(pause,a);
 a=stepKarinFirstJ(a,{animation:true});assert.equal(a.soundFrame,167);assert.equal(a.x,209.5);
 a=stepKarinFirstJ(a);assert.equal(a.soundFrame,null);assert.equal(a.frame,167);
 while(a.frame<176)a=stepKarinFirstJ(a,{animation:true});
 assert.equal(a.actionState,40);for(let i=0;i<3;i++)a=stepKarinFirstJ(a,{animation:true});
 assert.equal(a.pose,"idle");assert.equal(a.frame,1);assert.equal(a.x,227.5);assert.equal(readKarinFirstJHitVO({},a),null);
});
test("actual original J2 handoff requires a granted frame and real first-form actor",()=>{
 assert.equal(go({...base,actorSymbol:505}),null);assert.equal(go(base,{grounded:false}),null);
 assert.equal(go({...base,pose:"walk",vecX:10,frame:19},{fromWalk:true}),null);
 let a=go({...base,facing:-1,pose:"walk",vecX:-10,frame:18},{fromWalk:true});
 while(a.frame<171)a=stepKarinFirstJ(a,{animation:true,input:{attack:true}});
 assert.equal(a.pose,"attack");const next=stepKarinFirstJ(a,{input:{attack:true}});
 assert.deepEqual([next.pose,next.frame,next.actionLabel],["handoff",188,"砍2"]);assert(a.x<200);
});

test("Original FighterKeyCtrl neutral J outranks U and held dash before the granted chain",()=>{
 const a=enterKarinFirstJ(base,{attack:true,skill:true,dash:true},{alive:true,grounded:true});assert(a);let s=a;
 while(s.frame<171)s=stepKarinFirstJ(s,{animation:true});
 assert.equal(stepKarinFirstJ(s,{input:{attack:true,skill:true,dash:true}}).actionLabel,"砍2");
});
