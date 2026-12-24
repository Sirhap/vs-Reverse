import test from "node:test";
import assert from "node:assert/strict";
import {enterUryuuFirstJ,stepUryuuFirstJ,spawnUryuuFirstArrow} from "../core/stock-uryuu-first-j.mjs";
const actor={id:"uryuu",actorSymbol:387,x:400,y:570,facing:-1,frame:1,pose:"idle",vecX:0,vecY:0};
const opts={alive:true,grounded:true};
test("Source F149 one fire cue, F161 end, F167 standing; no actor movement",()=>{
 let a=enterUryuuFirstJ(actor,{attack:true},opts),fires=[];
 assert.equal(a.frame,144);
 for(let i=145;i<=166;i++){
  a=stepUryuuFirstJ(a,{animation:true});
  assert.equal(a.frame,i);assert.equal(a.x,400);assert.equal(a.vecX,0);
  assert.equal(a.actionState,i>=161?40:10);
  if(a.fire)fires.push(i);
  const paused=stepUryuuFirstJ(a,{worldRan:false,animation:true});assert.equal(paused,a);
  a=stepUryuuFirstJ(a);assert.equal(a.fire,false);assert.equal(a.frame,i);
 }
 assert.deepEqual(fires,[149]);assert.equal(stepUryuuFirstJ(a,{animation:true}).frame,1);
});
test("Direction, airborne, wrong form and forged source cannot admit original neutral F144 or arrow",()=>{
 assert.equal(enterUryuuFirstJ(actor,{attack:true,left:true},opts),null);
 assert.equal(enterUryuuFirstJ(actor,{attack:true},{...opts,grounded:false}),null);
 assert.equal(enterUryuuFirstJ({...actor,actorSymbol:561},{attack:true},opts),null);
 assert.equal(spawnUryuuFirstArrow({}, {}, {...actor,frame:149,fire:true}),null);
 const running=enterUryuuFirstJ({...actor,frame:16,pose:"walk",vecX:-10},{attack:true},{...opts,fromWalk:true});
 assert.equal(running.frame,144);assert.equal(running.vecX,0);
});
