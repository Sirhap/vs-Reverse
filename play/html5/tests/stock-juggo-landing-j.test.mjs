import test from "node:test";
import assert from "node:assert/strict";
import {createStockWalk} from "../core/stock-walk.mjs";
import {createJumpPreviewState,stepJumpPreview,hasJumpLandingAttack} from "../core/jump-preview-state.mjs";
import {enterJuggoFirstJ} from "../core/stock-juggo-first-j.mjs";

function trajectory(id,facing) {
 const samples=[];
 let move=createJumpPreviewState(createStockWalk(id,{x:640,y:570,facing}));
 for(let world=1;world<=90;world++){
  move=stepJumpPreview(move,{jump:world===1},{world,animation:world%2===0,targetX:640+100*facing});
  samples.push(move);
  if(move.evidence.event==="idle")break;
 }
 return samples;
}
function start(move,patch={},input={},options={}) {
 return enterJuggoFirstJ({...move.actor,actorSymbol:505,...patch},{attack:true,...input},
  {alive:true,grounded:true,fromLanding:true,actorSnapshot:{move},...options});
}

test("Juggo touchFloor delays J1 through F65, grants F66–70 and releases to idle on F71",()=>{
 for(const facing of [-1,1]){
  const path=trajectory("juggo",facing),jump=path.filter(m=>m.jumpState);
  assert.equal(path.at(-1).actor.pose,"idle");
  const before=jump[jump.findIndex(m=>m.evidence.event==="land")-1];
  const first=stepJumpPreview(before,{},{animation:false});
  assert.equal(first.actor.frame,64);assert.equal(start(first),null);
  assert(jump.some(m=>m.actor.frame===65));
  assert.deepEqual([...new Set(jump.filter(hasJumpLandingAttack).map(m=>m.actor.frame))],[66,67,68,69,70]);
  for(const m of jump){
   const j=start(m);
   if(m.actor.frame<66)assert.equal(j,null);
   else {
    assert.equal(j?.frame,120);
    assert.equal(j.vecX,7*facing);
    assert.equal(j.y,m.actor.y);
   }
  }
 }
});

test("Juggo needs the live matching landing and original attack input",()=>{
 const m=trajectory("juggo",-1).find(hasJumpLandingAttack);
 assert.equal(start({...m}),null);
 for(const patch of [{actorSymbol:566},{frame:65},{frame:70},{x:641},{y:493.2},{facing:1},{vecX:7},{vecY:-1},{inAir:true}])
  assert.equal(start(m,patch),null);
 const other=trajectory("itachi",-1).find(hasJumpLandingAttack);
 assert.equal(start(other,{id:"juggo"}),null);
 for(const options of [{alive:false},{grounded:false},{enabled:false},{preempted:true},{fromLanding:false}])
  assert.equal(start(m,{},{},options),null);
 for(const input of [{up:true},{down:true},{jump:true},{attack:false}])assert.equal(start(m,{},input),null);
 for(const input of [{left:true},{right:true},{skill:true}])assert.equal(start(m,{},input)?.frame,120);
});
