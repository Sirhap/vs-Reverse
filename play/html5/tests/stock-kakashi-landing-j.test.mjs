import test from "node:test";
import assert from "node:assert/strict";
import {createStockWalk} from "../core/stock-walk.mjs";
import {createJumpPreviewState,stepJumpPreview,hasJumpLandingAttack} from "../core/jump-preview-state.mjs";
import {enterKakashiFirstJ,stepKakashiFirstJ} from "../core/stock-kakashi-first-j.mjs";

function jump(face,id="kakashi"){
 let m=createJumpPreviewState(createStockWalk(id,{x:640,y:570,facing:face}));
 const rows=[];
 for(let world=1;world<=100;world++){
  m=stepJumpPreview(m,{jump:world===1},{world,animation:world%2===0,targetX:640+90*face});
  rows.push(m);if(m.evidence.event==="idle")break;
 }
 return rows;
}
function start(move,{input,patch,snapshot,opts}={}){
 const a={...move.actor,actorSymbol:642,slot:"p2",active:"move",cachedBodyFrame:move.actor.frame,move,...snapshot};
 return enterKakashiFirstJ({...a,...patch},{attack:true,...input},
  {mode:40,actorSnapshot:a,alive:true,grounded:true,fromLanding:true,...opts});
}

test("Kakashi #642 stops on F44, jumps straight to F49, grants only F66–68 before F69 idle",()=>{
 for(const facing of [-1,1]){
  const rows=jump(facing);
  assert.deepEqual([...new Set(rows.map(m=>m.actor.frame))],[44,49,54,64,65,66,67,68,1]);
  assert.deepEqual([...new Set(rows.filter(hasJumpLandingAttack).map(m=>m.actor.frame))],[66,67,68]);
  for(const m of rows){
   const granted=hasJumpLandingAttack(m),j=start(m);
   if(!granted){assert.equal(j,null);continue;}
   assert(j,"F"+m.actor.frame+" native landing J");
   assert.deepEqual([j.actorSymbol,j.frame,j.pose,j.facing,j.x,j.y,j.vecX,j.vecY],[642,140,"attack",facing,640,570,0,0]);
   assert.equal(start(m),null,"no replay of a spent landing");
   let s=j;const sounds=[];
   while(s.pose==="attack"){s=stepKakashiFirstJ(s,{animation:true});if(s.soundFrame)sounds.push(s.soundFrame);}
   assert.deepEqual(sounds,[144]);assert.equal(s.frame,1);
  }
 }
});

test("Kakashi accepts only the current grounded Mode40 P2 grant and original attack() priority",()=>{
 const m=jump(-1).find(hasJumpLandingAttack);
 for(const patch of [{actorSymbol:551},{id:"kakashi_sw"},{frame:65},{frame:68},{x:641},{y:569},{facing:1},{vecX:1},{vecY:-1},{inAir:true},{pose:"idle"}])
  assert.equal(start(m,{patch}),null);
 for(const snapshot of [{move:{...m}},{move:null},{move:jump(-1,"ichigo").find(hasJumpLandingAttack)},{active:"candidate-j"},{slot:"p1"},{cachedBodyFrame:65}])
  assert.equal(start(m,{snapshot}),null);
 for(const opts of [{mode:22},{fromLanding:1},{fromLanding:false},{alive:false},{grounded:false},{enabled:false},{preempted:true}])assert.equal(start(m,{opts}),null);
 for(const input of [{attack:false},{up:true},{down:true},{jump:true}])assert.equal(start(m,{input}),null);
 assert.equal(start(m,{input:{left:true,skill:true,dash:true}})?.frame,140);
});
