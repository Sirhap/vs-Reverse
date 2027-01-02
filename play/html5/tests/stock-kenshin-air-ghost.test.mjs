import test from "node:test";
import assert from "node:assert/strict";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";
import {stepJumpPreview} from "../core/jump-preview-state.mjs";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";
import {createBattleCamera} from "../core/game-camera.mjs";
import {stepKenshinAirGhost as step} from "../core/stock-kenshin-air.mjs";
const camera=createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:stage.playerBottom});
const opts={stage,camera,canStart:true,animation:false},target={x:100},up={up:true,dash:true},down={down:true,dash:true};
function jumping(twice=false){
 const a=createLocalStockActor("kenshin",{...stage.p2pos,y:stage.playerBottom,facing:-1,slot:"p2"});let move=a.move;
 for(let i=1;i<110;i++){
  move=stepJumpPreview(move,{jump:i===1||twice&&i===42},{world:i,animation:i%2===0,airJumpEnabled:true});
  if(move.jumpState?.jumpTimes===(twice?0:1)&&move.actor.inAir&&move.actor.y<530)
   return {...a,...move.actor,move,actorSymbol:618,grounded:false,qi:300,energy:100};
 }
 throw Error("No authentic jump");
}
test("neutral #618 ghost-up still works with no ordinary dash grant after second jump",()=>{
 const a=jumping(true),g=step(a,target,up,opts);
 assert.deepEqual([g.frame,g.vecY,g.ghostStep.dashCost,g.ghostStep.jumpTimes,g.qi,g.energy],[48,-12,0,-1,240,20]);
 let end=g;
 for(let i=1;i<=26;i++)end=step(end,target,{}, {...opts,world:i,animation:i%2===0});
 assert.deepEqual([end.ghostStep.steps,end.ghostStep.phase,end.ghostStep.endJumps,end.frame,end.active,end.isAllowBeHit],[13,"ended",-1,58,"move",true]);
 assert(end.move.jumpState.fighter==="kenshin"&&end.inAir&&end.y<g.y);
});
test("down spends 80 alone, exact Qi, cannot start from a copied grant, alternate form or locked controller",()=>{
 const a=jumping(),play=(extra,input=down)=>step({...a,...extra},target,input,opts);
 const g=play({qi:60,energy:80});
 assert.deepEqual([g.frame,g.vecY,g.ghostStep.dashCost,g.ghostStep.jumpTimes,g.qi,g.energy],[58,15,0,1,0,0]);
 for(const x of [{qi:59},{energy:79,energyOverLoad:true},{move:{...a.move}},{actorSymbol:1411},{slot:"p1"},{hitGap:1},{alive:false},{grounded:true},{frame:1}])assert.equal(play(x),null);
 assert.equal(play({}, {dash:true}),null);assert.equal(step(a,target,down,{...opts,canStart:false}),null);
});
test("the source floor callback wins the last airborne poll, even with remaining Qi and a real move",()=>{
 const a=createLocalStockActor("kenshin",{...stage.p2pos,y:stage.playerBottom,facing:-1,slot:"p2"});let move=a.move;
 for(let i=1;i<=71;i++)move=stepJumpPreview(move,{jump:i===1},{world:i,animation:i%2===0,airJumpEnabled:true});
 assert.equal(move.actor.y,562.25);assert(move.jumpState.inAir);
 const next=stepJumpPreview(move,{},{world:72,animation:true,airJumpEnabled:true});
 assert.equal(next.actor.y,570);assert.equal(next.jumpState.phase,"landing");
 assert.equal(step({...a,...move.actor,actorSymbol:618,move,grounded:false,qi:300,energy:100},target,down,opts),null);
});
