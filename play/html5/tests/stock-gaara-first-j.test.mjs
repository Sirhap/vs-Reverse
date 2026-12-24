import assert from "node:assert/strict";
import test from "node:test";
import {createStockWalk,stepStockWalk} from "../core/stock-walk.mjs";
import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";
import {enterGaaraFirstJ,stepGaaraFirstJ,readGaaraFirstJHitVO} from "../core/stock-gaara-first-j.mjs";

const opts={alive:true,grounded:true};
const spawn=(face=1)=>createStockWalk("gaara",{x:500,y:570,facing:face});
test("ordinary source #500 walk timing and natural K root/child handoff",()=>{
 let walk=spawn(),footsteps=[],frames=[];
 for(let i=0;i<14;i++){
  walk=stepStockWalk(walk,{right:true,animate:true,targetX:800});frames.push(walk.frame);
  if(walk.footstepFrame)footsteps.push(walk.footstepFrame);
 }
 assert.equal(walk.vecX,8);assert.deepEqual(footsteps,[12,18]);assert(frames.includes(22)&&frames.includes(10)&&!frames.includes(23));
 let s=createJumpPreviewState(spawn(-1)),rows=[];
 for(let i=1;i<110;i++){
  s=stepJumpPreview(s,{jump:i===1,right:i>=10&&i<=19},{world:i,animation:i%2===0,targetX:700});
  rows.push(s.evidence);if(s.evidence.event==="idle")break;
 }
 assert(rows.some(r=>r.frame===45));assert(rows.some(r=>r.frame===50&&r.childFrame>=1));assert(rows.some(r=>r.frame===55&&r.childFrame===4));
 assert(rows.some(r=>r.frame===65||r.frame===66));assert.equal(s.actor.y,570);assert.equal(s.actor.frame,1);
 assert.equal(570-Math.min(...rows.map(r=>r.y)),116.25);assert(s.actor.x>500);
});
test("Gaara J1 has no invented lunge, original F128 cue, 18-child cycle and true recovery",()=>{
 for(const face of [1,-1]){
  let s=enterGaaraFirstJ(spawn(face),{attack:true},opts),trace=[s];assert(s);
  for(let i=0;i<15;i++){const paused=stepGaaraFirstJ(s,{worldRan:false,animation:true});assert.equal(paused,s);
   s=stepGaaraFirstJ(stepGaaraFirstJ(s),{animation:true});trace.push(s);
  }
  assert.deepEqual(trace.map(r=>r.frame),[...Array.from({length:15},(_,i)=>126+i),1]);
  assert.deepEqual(trace.filter(r=>r.soundFrame!==null).map(r=>r.frame),[128]);
  assert.deepEqual(trace.slice(0,15).map(r=>r.child),Array.from({length:15},(_,i)=>(i+1)%18+1));
  assert.equal(trace.at(-1).child,3);assert(trace.every(r=>r.x===500&&r.vecX===0&&r.facing===face));
  assert.deepEqual(trace.filter(r=>r.actionState===40).map(r=>r.frame),[137,138,139,140]);
  assert.equal(readGaaraFirstJHitVO({},trace[2]),null);assert.throws(()=>stepGaaraFirstJ(s),TypeError);
 }
});
test("F132–136 source only gives an original J2 handoff; invalid actor/input/lock does not mint J1",()=>{
 let s=enterGaaraFirstJ(spawn(),{attack:true},opts);
 for(let f=127;f<=140;f++){s=stepGaaraFirstJ(s,{animation:true});
  const next=stepGaaraFirstJ(s,{input:{attack:true}});
  if(f>=132&&f<137)assert.deepEqual([next.frame,next.pose,next.actionLabel],[144,"handoff","砍2"]);
  else assert.equal(next.frame,f);
 }
 for(const actor of [{...spawn(),id:"naruto"},{...spawn(),actorSymbol:737},{...spawn(),vecY:1}])
  assert.equal(enterGaaraFirstJ(actor,{attack:true},opts),null);
 for(const key of ["left","right","jump","down","skill","dash","assist"])
  assert.equal(enterGaaraFirstJ(spawn(),{attack:true,[key]:true},opts),null);
 assert.equal(enterGaaraFirstJ(spawn(),{attack:true},{...opts,enabled:false}),null);
 assert.equal(enterGaaraFirstJ(spawn(),{attack:true},{...opts,grounded:false}),null);
 const w=stepStockWalk(spawn(),{right:true,animate:true});
 assert(enterGaaraFirstJ(w,{attack:true},{...opts,fromWalk:true}));
});
