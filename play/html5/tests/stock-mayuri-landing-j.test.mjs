import test from "node:test";
import assert from "node:assert/strict";
import {createStockWalk} from "../core/stock-walk.mjs";
import {createJumpPreviewState,stepJumpPreview,hasJumpLandingAttack} from "../core/jump-preview-state.mjs";
import {enterMayuriFirstJ} from "../core/stock-mayuri-first-j.mjs";

function jump(facing,id="mayuri"){
 const path=[];
 let move=createJumpPreviewState(createStockWalk(id,{x:640,y:570,facing}));
 for(let world=1;world<=90;world++){
  move=stepJumpPreview(move,{jump:world===2},{world,animation:world%2===0});
  path.push(move);
  if(move.evidence.event==="idle")break;
 }
 return path;
}

function enter(move,actor={},keys={},options={}){
 return enterMayuriFirstJ({...move.actor,actorSymbol:474,...actor},{attack:true,...keys},
  {alive:true,grounded:true,fromLanding:true,actorSnapshot:{move},...options});
}

test("Mayuri touchFloor grants only after two animation callbacks, until F78 idle",()=>{
 for(const facing of [-1,1]){
  const path=jump(facing);
  const before=path[path.findIndex(m=>m.evidence.event==="land")-1];
  const land=stepJumpPreview(before,{},{animation:false});
  assert.equal(land.actor.frame,73);
  assert.equal(enter(land),null);
  assert.deepEqual(path.filter(hasJumpLandingAttack).map(m=>m.actor.frame),[75,75,76,76,77,77]);
  assert.equal(path.at(-1).actor.pose,"idle");
  assert(path.some(m=>m.actor.frame===74));
  for(const m of path.filter(m=>m.jumpState)){
   const j=enter(m);
   if(m.actor.frame<75)assert.equal(j,null);
   else assert.deepEqual([j?.frame,j?.vecX,j?.facing,j?.y],[145,0,facing,570]);
  }
 }
});

test("Mayuri needs a matching live landing, and FighterKeyCtrl.attack excludes up/down/jump",()=>{
 const m=jump(-1).find(hasJumpLandingAttack);
 assert.equal(enter({...m}),null);
 assert.equal(enter(jump(-1,"itachi").find(hasJumpLandingAttack),{id:"mayuri"}),null);
 for(const patch of [{id:"itachi"},{actorSymbol:503},{frame:74},{frame:77},{x:641},{y:490},{vecX:6},{vecY:1},{inAir:true},{facing:1}])
  assert.equal(enter(m,patch),null);
 for(const options of [{grounded:false},{alive:false},{preempted:true},{enabled:false},{fromLanding:false}])
  assert.equal(enter(m,{},{},options),null);
 for(const keys of [{attack:false},{jump:true},{down:true},{up:true}])assert.equal(enter(m,{},keys),null);
 for(const keys of [{left:true},{right:true},{skill:true}])assert.equal(enter(m,{},keys)?.frame,145);
});
