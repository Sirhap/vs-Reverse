import test from "node:test";import assert from "node:assert/strict";
import {enterToushirouFirstJ as enter,stepToushirouFirstJ as step} from "../core/stock-toushirou-first-j.mjs";
const a={id:"toushirou",actorSymbol:612,pose:"idle",frame:1,x:100,y:300,facing:-1,vecX:0,vecY:0},o={alive:true,grounded:true},input={attack:true};
test("Toushirou delays source movement until F150, grants J2 only from F156, and idles at F165",()=>{
 let s=enter(a,input,o);assert.equal(s.frame,148);assert.equal(s.vecX,0);
 while(s.frame<150)s=step(s,{animation:true});assert.equal(s.x,100);assert.equal(s.vecX,-2.4);assert.equal(s.dampingX,.24);
 assert.equal(step(s,{worldRan:false,animation:true}),s);while(s.frame<152)s=step(s,{animation:true});
 assert.equal(s.soundFrame,152);assert(s.x<100);while(s.frame<156)s=step(s,{animation:true,input});assert.equal(step(s,{input}).frame,168);
 while(s.frame<161)s=step(s,{animation:true});assert.equal(s.actionState,40);assert.notEqual(step(s,{input}).pose,"handoff");
 while(s.pose!=="idle")s=step(s,{animation:true});assert.equal(s.frame,1);assert.equal(s.vecX,0);
});
test("Toushirou rejects wrong symbol and diagonal J; last walk frame and mirror direction gate are strict",()=>{
 assert.equal(enter({...a,actorSymbol:0},input,o),null);assert.equal(enter(a,{...input,up:true},o),null);
 assert.equal(enter({...a,pose:"walk",frame:27,vecX:-8},input,{...o,fromWalk:true}),null);
 assert(enter({...a,pose:"walk",frame:27-1,vecX:-8},input,{...o,fromWalk:true}));
});
