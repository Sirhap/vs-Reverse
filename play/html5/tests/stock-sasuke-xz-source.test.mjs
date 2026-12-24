import test from "node:test";import assert from "node:assert/strict";
import {createStockWalk,STOCK_WALK_PROFILES} from "../core/stock-walk.mjs";
import {STOCK_JUMP_PROFILES} from "../core/stock-jump.mjs";
import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";
import {enterSasukeXzFirstJ,stepSasukeXzFirstJ} from "../core/stock-sasuke-xz-first-j.mjs";
test("Susanoo Sasuke uses #602, raw walk12 and jump17, and the 12-child source loop",()=>{
 const w=STOCK_WALK_PROFILES.sasuke_xz,j=STOCK_JUMP_PROFILES.sasuke_xz;
 assert.deepEqual([w.sprite,w.speed,w.loopFrame,j.symbolId,j.jumpPower,j.frames.windup,j.frames.landIdleCallback],[602,12,14,602,17,35,60]);
 assert.notEqual(w.sprite,STOCK_WALK_PROFILES.sasuke.sprite);
 let s=createJumpPreviewState(createStockWalk("sasuke_xz",{x:400,y:570,facing:1})),rows=[];
 for(let i=1;i<=14;i++){s=stepJumpPreview(s,{right:true},{animation:i%2===0,world:i,targetX:600});if(i===1||i%2===0)rows.push([s.actor.frame,s.evidence.childFrame,s.actor.footstepFrame]);}
 assert.deepEqual(rows,[[10,2,null],[11,3,null],[12,4,12],[13,5,null],[10,7,null],[11,8,null],[12,9,12],[13,10,null]]);
 assert.equal(s.actor.x,478);
});
test("raw first J spends only prior movement, source F180 launches4/.4, F185 grants but J2 not fabricated, F192 idle",()=>{
 for(const facing of [-1,1]){
  const a=enterSasukeXzFirstJ({id:"sasuke_xz",actorSymbol:602,x:410,y:570,frame:12,pose:"walk",facing,vecX:12*facing,vecY:0},{attack:true},{alive:true,grounded:true,fromWalk:true});
  assert(a&&a.frame===179&&a.x===410&&a.vecX===0);
  let n=stepSasukeXzFirstJ(a,{animation:true});assert.deepEqual([n.frame,n.x,n.vecX,n.dampingX,n.soundFrame],[180,410,4*facing,.4,180]);
  n=stepSasukeXzFirstJ(n,{animation:false});assert(Math.abs(n.vecX-3.6*facing)<1e-9);assert.equal(n.x,410+2*facing);assert.equal(n.soundFrame,null);
  for(let f=181;f<=192;f++){n=stepSasukeXzFirstJ(n,{animation:true});if(f<192){assert.equal(n.frame,f);assert.equal(n.actionState,f<188?10:40);}}
  assert.equal(n.frame,1);assert.equal(n.actionState,0);
 }
 const base={id:"sasuke",actorSymbol:548,x:410,y:570,frame:1,pose:"idle",facing:1,vecX:0,vecY:0};
 assert.equal(enterSasukeXzFirstJ(base,{attack:true},{alive:true,grounded:true}),null);
});
