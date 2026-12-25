import test from "node:test";import assert from "node:assert/strict";
import {enterObitoFirstJ as enter,stepObitoFirstJ as step} from "../core/stock-obito-first-j.mjs";
const a={id:"obito",actorSymbol:449,pose:"idle",frame:1,x:100,y:300,facing:-1,vecX:0,vecY:0},o={alive:true,grounded:true},input={attack:true};
test("Obito raw movement6/damping1.2 at F134, F135 swing, F140 handoff, F145 endAct and F148 idle",()=>{
 let s=enter(a,input,o);assert.deepEqual([s.frame,s.vecX,s.dampingX],[134,-6,1.2]);assert.equal(step(s,{worldRan:false}),s);
 s=step(s,{animation:false});assert.equal(s.x,100);s=step(s,{animation:true});assert.equal(s.x,97);assert.equal(s.soundFrame,135);
 while(s.frame<140)s=step(s,{animation:true,input});assert.equal(step(s,{input}).frame,153);
 while(s.frame<145)s=step(s,{animation:true});assert.equal(s.actionState,40);assert.notEqual(step(s,{input}).pose,"handoff");
 while(s.pose!=="idle")s=step(s,{animation:true});assert.equal(s.frame,1);assert.equal(s.vecX,0);
});
test("Obito rejects alternate symbols, diagonal J and invalid walk callbacks",()=>{
 assert.equal(enter({...a,actorSymbol:1097},input,o),null);assert.equal(enter(a,{...input,up:true},o),null);assert.equal(enter({...a,pose:"walk",frame:30,vecX:-12},input,{...o,fromWalk:true}),null);assert(enter({...a,pose:"walk",frame:29,vecX:-12},input,{...o,fromWalk:true}));
});
