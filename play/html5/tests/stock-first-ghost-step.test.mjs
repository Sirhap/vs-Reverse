import test from "node:test";
import assert from "node:assert/strict";
import {stepFirstGhost,isGroundGhostActive,isFirstGhostActive} from "../core/stock-first-ghost-step.mjs";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";
import {stepJumpPreview} from "../core/jump-preview-state.mjs";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";
import {createBattleCamera} from "../core/game-camera.mjs";

const camera=createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:stage.playerBottom});
const opts={stage,camera,canStart:true,animation:false},held={dash:true,down:true};
const actor=(extra={})=>({...createLocalStockActor("ichigo",{...stage.p1pos,y:stage.playerBottom,facing:1,slot:"p1"}),grounded:true,qi:300,energy:100,energyMax:100,...extra});
const enemy={x:stage.p2pos.x,y:stage.p2pos.y};
test("first ground ghost pays one real source cost, mirrors toward target and releases at the 13th animation",()=>{
  for(const d of [1,-1]){
    const initial=actor({x:d===1?stage.p1pos.x:stage.p2pos.x}),target={x:initial.x+d*200,y:initial.y};
    let a=stepFirstGhost(initial,target,held,opts);
    assert(isGroundGhostActive(a));assert.deepEqual([a.qi,a.energy,a.vecX,a.frame],[240,20,d*8,10]);
    const copy={...a,ghostStep:{...a.ghostStep}};
    assert(!isGroundGhostActive(copy));assert(!isGroundGhostActive({...a,actorSymbol:952}));
    for(let i=0;i<26;i++){
      a=stepFirstGhost(a,target,{}, {...opts,animation:i%2===1});
      if(i<25)assert(isGroundGhostActive(a));
    }
    assert.equal(a.ghostStep.phase,"ended");assert.equal(a.ghostStep.steps,13);
    assert.equal(a.x,initial.x+d*104);assert.equal(a.frame,1);
    assert.equal(a.isCross,false);assert.equal(a.isAllowBeHit,true);
  }
});
test("ghost gates distinguish source one-time overload from repeat rejection; unrelated action types remain untouched",()=>{
  const exact=stepFirstGhost(actor({qi:60,energy:80}),enemy,held,opts);
  assert.deepEqual([exact.qi,exact.energy,!!exact.energyOverLoad],[0,0,false]);
  const overdraft=stepFirstGhost(actor({energy:79}),enemy,held,opts);
  assert.deepEqual([overdraft.energy,overdraft.energyOverLoad],[0,true]);
  for(const extra of [{qi:59},{energy:79,energyOverLoad:true},{grounded:false},{inAir:true},{id:"rukia"},{slot:"p2"},{bankai:{}},{alive:false}]){
    assert.equal(stepFirstGhost(actor(extra),enemy,held,opts),null,JSON.stringify(extra));
  }
  for(const input of [{dash:true},{down:true},{...held,up:true},{...held,attack:true}]){
    assert.equal(stepFirstGhost(actor(),enemy,input,opts),null);
  }
  assert.equal(stepFirstGhost(actor(),enemy,held,{...opts,canStart:false}),null);
});

const upHeld={up:true,dash:true};
test("ground W+L pays earlier ordinary 20 then ghost80, restores floor remembered jump budget, and preserves post-ghost velocity",()=>{
  let a=stepFirstGhost(actor(),enemy,upHeld,opts);
  assert(isFirstGhostActive(a));assert(!isGroundGhostActive(a));
  assert.deepEqual([a.qi,a.energy,a.frame,a.ghostStep.dashCost,a.ghostStep.jumpTimes,a.vecY,a.dampingY],[240,0,59,20,1,-12,.1]);
  for(let i=0;i<26;i++)a=stepFirstGhost(a,enemy,{}, {...opts,animation:i%2===1});
  assert.equal(a.ghostStep.endJumps,2);assert.equal(a.frame,1);
  assert(a.y<stage.playerBottom&&a.vecY<0&&a.inAir&&!a.grounded);
  assert.equal(a.dampingY,-a.vecY/10);
  assert.equal(a.move.jumpState.jumpTimes,2);
  // Ordinary dash can consume the last energy (allowed overdraft); ghost
  // then fails. Caller must keep the original normal dash, not spend Qi.
  assert.equal(stepFirstGhost(actor({energy:19}),enemy,upHeld,opts),null);
  assert.equal(stepFirstGhost(actor({qi:59}),enemy,upHeld,opts),null);
  const once=stepFirstGhost(actor({energy:20}),enemy,upHeld,opts);
  assert.equal(once.energy,0);assert(once.energyOverLoad);
});
function naturalAir(){
  const a=actor();let move=a.move;
  for(let i=1;i<=12;i++){
    move=stepJumpPreview(move,{jump:i<3},{world:i,animation:i%2===0,camera,airJumpEnabled:true});
    if(move.jumpState?.inAir&&move.jumpState.jumpTimes===1&&move.actor.y<stage.playerBottom-12)break;
  }
  assert(move.jumpState?.inAir);assert.equal(move.jumpState.jumpTimes,1);
  return {...a,...move.actor,move,inAir:true,grounded:false};
}
test("actual native K projection: W+L spending final air jump then ghost, S+L bypassing ordinary dash and early bottom release",()=>{
  const a=naturalAir(),j=stepFirstGhost(a,enemy,upHeld,opts);
  assert.deepEqual([j.energy,j.energyOverLoad,j.ghostStep.dashCost,j.ghostStep.jumpTimes,j.frame],[0,true,30,-1,59]);
  let d=stepFirstGhost(a,enemy,held,opts);
  assert.deepEqual([d.energy,d.ghostStep.dashCost,d.ghostStep.jumpTimes,d.frame,d.vecY],[20,0,1,69,15]);
  for(let i=0;i<26&&isFirstGhostActive(d);i++)d=stepFirstGhost(d,enemy,{}, {...opts,animation:i%2===1,world:a.move.evidence.tick});
  assert.equal(d.ghostStep.phase,"ended");assert.equal(d.ghostStep.endReason,"bottom");
  assert(d.ghostStep.steps<13&&d.y>stage.playerBottom);
  assert.equal(d.frame,69);
});
