import test from "node:test";import assert from "node:assert/strict";
import {enterOrihimeFirstJ as enter,stepOrihimeFirstJ as step} from "../core/stock-orihime-first-j.mjs";
const a={id:"orihime",actorSymbol:503,pose:"idle",frame:1,x:100,y:300,facing:-1,vecX:0,vecY:0},o={alive:true,grounded:true},input={attack:true};
test("Orihime raw movement7.8/damping.39 at F367, F371 voice, F374 handoff and F387 idle",()=>{
 let s=enter(a,input,o);assert.deepEqual([s.frame,s.vecX,s.dampingX],[367,-7.8,.39]);assert.equal(step(s,{worldRan:false}),s);
 s=step(s,{animation:false});assert.equal(s.x,100);s=step(s,{animation:true});assert.equal(s.x,96.1);
 while(s.frame<371)s=step(s,{animation:true});assert.equal(s.soundFrame,371);
 while(s.frame<374)s=step(s,{animation:true,input});assert.equal(step(s,{input}).frame,392);
 while(s.frame<377)s=step(s,{animation:true});assert.equal(s.actionState,40);assert.notEqual(step(s,{input}).pose,"handoff");
 while(s.pose!=="idle")s=step(s,{animation:true});assert.equal(s.frame,1);assert.equal(s.vecX,0);
});
test("Orihime rejects substituted fighters even when source symbol collides, diagonal J and invalid walk callbacks",()=>{
 assert.equal(enter({...a,id:"kenpachi"},input,o),null);assert.equal(enter({...a,actorSymbol:0},input,o),null);
 assert.equal(enter(a,{...input,up:true},o),null);assert.equal(enter({...a,pose:"walk",frame:26,vecX:-6.5},input,{...o,fromWalk:true}),null);
 assert(enter({...a,pose:"walk",frame:25,vecX:-6.5},input,{...o,fromWalk:true}));
});
