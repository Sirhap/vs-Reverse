import test from "node:test";import assert from "node:assert/strict";
import {enterYinFirstJ as enter,stepYinFirstJ as step} from "../core/stock-yin-first-j.mjs";
const a={id:"yin",actorSymbol:435,pose:"idle",frame:1,x:100,y:300,facing:-1,vecX:0,vecY:0},o={alive:true,grounded:true},input={attack:true};
test("Yin delays source movement until F153, grants J2 only from F156, and idles at F171",()=>{
 let s=enter(a,input,o);assert.equal(s.frame,151);assert.equal(s.vecX,0);
 while(s.frame<153)s=step(s,{animation:true});assert.equal(s.x,100);assert.equal(s.vecX,-10);assert.equal(s.dampingX,1);
 assert.equal(step(s,{worldRan:false,animation:true}),s);while(s.frame<153)s=step(s,{animation:true});
 assert.equal(s.soundFrame,153);s=step(s,{animation:true});assert(s.x<100);while(s.frame<156)s=step(s,{animation:true,input});assert.equal(step(s,{input}).frame,180);
 while(s.frame<162)s=step(s,{animation:true});assert.equal(s.actionState,40);assert.notEqual(step(s,{input}).pose,"handoff");
 while(s.pose!=="idle")s=step(s,{animation:true});assert.equal(s.frame,1);assert.equal(s.vecX,0);
});
test("Yin rejects wrong symbol and diagonal J; last walk frame and mirror direction gate are strict",()=>{
 assert.equal(enter({...a,actorSymbol:0},input,o),null);assert.equal(enter(a,{...input,up:true},o),null);
 assert.equal(enter({...a,pose:"walk",frame:23,vecX:-10},input,{...o,fromWalk:true}),null);
 assert(enter({...a,pose:"walk",frame:23-1,vecX:-10},input,{...o,fromWalk:true}));
});
