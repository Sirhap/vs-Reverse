import test from "node:test";import assert from "node:assert/strict";
import {enterNarutoYwFirstJ as enter,enterNarutoYwLandingFirstJ,stepNarutoYwFirstJ as step,takeNarutoYwJ2Grant as take} from "../core/stock-naruto-yw-first-j.mjs";
import {createJumpPreviewState,stepJumpPreview,hasJumpLandingAttack} from "../core/jump-preview-state.mjs";
import {createStockWalk} from "../core/stock-walk.mjs";
const a={id:"naruto_yw",actorSymbol:1302,pose:"idle",frame:1,x:100,y:300,facing:-1,vecX:0,vecY:0},o={alive:true,grounded:true},input={attack:true};
test("One-tail Naruto starts F132, move3/damping.3 at F134, grants J2 at F138 and idles at F146 without endAct",()=>{
 let s=enter(a,input,o);assert.equal(s.frame,132);assert.equal(s.vecX,0);
 while(s.frame<134)s=step(s,{animation:true});assert.equal(s.x,100);assert.equal(s.vecX,-3);assert.equal(s.dampingX,.3);assert.equal(s.soundFrame,134);
 assert.equal(step(s,{worldRan:false}),s);s=step(s,{animation:true});assert(s.x<100);
 while(s.frame<138)s=step(s,{animation:true,input});assert.equal(step(s,{input}).frame,151);
 while(s.frame<145)s=step(s,{animation:true});assert.equal(s.actionState,10);s=step(s,{animation:true});assert.equal(s.frame,1);assert.equal(s.vecX,0);
});
test("Reject ordinary and shipuuden Naruto symbol and non-source walk",()=>{
 assert.equal(enter({...a,id:"naruto",actorSymbol:737},input,o),null);assert.equal(enter({...a,actorSymbol:1858},input,o),null);
 assert.equal(enter(a,{...input,up:true},o),null);assert.equal(enter({...a,pose:"walk",frame:26,vecX:-10},input,{...o,fromWalk:true}),null);
 assert(enter({...a,pose:"walk",frame:25,vecX:-10},input,{...o,fromWalk:true}));
});

test("Only the native F138 chord transfers, and one polling state cannot issue two playable J2 starts",()=>{
 let s=enter(a,input,o);while(s.frame<137)s=step(s,{animation:true});
 assert.equal(take(step(s,{input})),false);s=step(s,{animation:true});
 assert.equal(take(step(s,{input:{attack:true,down:true}})),false);
 const first=step(s,{input}),replayed=step(s,{input});assert.equal(first.frame,151);
 assert.equal(take({...first}),false);assert.equal(take(first),true);assert.equal(take(first),false);assert.equal(take(replayed),false);
});

test("Only the native delayed landing receipt can start #1302 F132",()=>{
 let move=createJumpPreviewState(createStockWalk("naruto_yw",{x:400,y:570,facing:1})),before=null,granted=null;
 for(let t=1;t<=100;t++){move=stepJumpPreview(move,{jump:t===2},{world:t,animation:t%2===0});if(move.jumpState?.phase==="landing"){if(!hasJumpLandingAttack(move))before??=move;else granted??=move;}}
 assert(before&&granted&&before.actor.frame<granted.actor.frame);
 const actor=m=>({...m.actor,id:"naruto",actorSymbol:1302,alive:true,active:"naruto-yw-jump",grounded:true,inAir:false,move:m});
 assert.equal(enterNarutoYwLandingFirstJ(actor(before),input,before.actor.x),null);
 const authentic=actor(granted);
 assert.equal(enterNarutoYwLandingFirstJ({...authentic,move:{...granted}},input,authentic.x),null);
 assert.equal(enterNarutoYwLandingFirstJ({...authentic,actorSymbol:1858},input,authentic.x),null);
 assert.equal(enterNarutoYwLandingFirstJ(authentic,{attack:true,down:true},authentic.x),null);
 const j=enterNarutoYwLandingFirstJ(authentic,input,authentic.x);
 assert(j&&j.frame===132&&j.actorSymbol===1302&&j.x===authentic.x&&j.y===authentic.y);
});
