import test from "node:test";import assert from "node:assert/strict";
import {enterToushirouWanjieFirstJ as enter,stepToushirouWanjieFirstJ as step} from "../core/stock-toushirou-wanjie-first-j.mjs";
const a={id:"toushirou_wanjie",actorSymbol:894,pose:"idle",frame:1,x:100,y:300,facing:-1,vecX:0,vecY:0},o={alive:true,grounded:true},input={attack:true};
test("ToushirouWanjie delays source movement until F152, grants J2 only from F158, and idles at F167",()=>{
 let s=enter(a,input,o);assert.equal(s.frame,150);assert.equal(s.vecX,0);
 while(s.frame<152)s=step(s,{animation:true});assert.equal(s.x,100);assert.equal(s.vecX,-5);assert.equal(s.dampingX,.3);
 assert.equal(step(s,{worldRan:false,animation:true}),s);while(s.frame<154)s=step(s,{animation:true});
 assert.equal(s.soundFrame,154);assert(s.x<100);while(s.frame<158)s=step(s,{animation:true,input});assert.equal(step(s,{input}).frame,170);
 while(s.frame<163)s=step(s,{animation:true});assert.equal(s.actionState,40);assert.notEqual(step(s,{input}).pose,"handoff");
 while(s.pose!=="idle")s=step(s,{animation:true});assert.equal(s.frame,1);assert.equal(s.vecX,0);
});
test("ToushirouWanjie rejects wrong symbol and diagonal J; last walk frame and mirror direction gate are strict",()=>{
 assert.equal(enter({...a,actorSymbol:0},input,o),null);assert.equal(enter(a,{...input,up:true},o),null);
 assert.equal(enter({...a,pose:"walk",frame:15,vecX:-10},input,{...o,fromWalk:true}),null);
 assert(enter({...a,pose:"walk",frame:15-1,vecX:-10},input,{...o,fromWalk:true}));
});
