import test from "node:test";
import assert from "node:assert/strict";
import {stepFirstGroundGhost,isGroundGhostActive} from "../core/stock-first-ghost-step.mjs";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";
import {createBattleCamera} from "../core/game-camera.mjs";

const camera=createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:stage.playerBottom});
const opts={stage,camera,canStart:true,animation:false},held={dash:true,down:true};
const actor=(extra={})=>({...createLocalStockActor("ichigo",{...stage.p1pos,y:stage.playerBottom,facing:1,slot:"p1"}),grounded:true,qi:300,energy:100,energyMax:100,...extra});
const enemy={x:stage.p2pos.x,y:stage.p2pos.y};
test("first ground ghost pays one real source cost, mirrors toward target and releases at the 13th animation",()=>{
  for(const d of [1,-1]){
    const initial=actor({x:d===1?stage.p1pos.x:stage.p2pos.x}),target={x:initial.x+d*200,y:initial.y};
    let a=stepFirstGroundGhost(initial,target,held,opts);
    assert(isGroundGhostActive(a));assert.deepEqual([a.qi,a.energy,a.vecX,a.frame],[240,20,d*8,10]);
    const copy={...a,ghostStep:{...a.ghostStep}};
    assert(!isGroundGhostActive(copy));
    for(let i=0;i<26;i++){
      a=stepFirstGroundGhost(a,target,{}, {...opts,animation:i%2===1});
      if(i<25)assert(isGroundGhostActive(a));
    }
    assert.equal(a.ghostStep.phase,"ended");assert.equal(a.ghostStep.steps,13);
    assert.equal(a.x,initial.x+d*104);assert.equal(a.frame,1);
    assert.equal(a.isCross,false);assert.equal(a.isAllowBeHit,true);
  }
});
test("ghost gates distinguish source one-time overload from repeat rejection; unrelated action types remain untouched",()=>{
  const exact=stepFirstGroundGhost(actor({qi:60,energy:80}),enemy,held,opts);
  assert.deepEqual([exact.qi,exact.energy,!!exact.energyOverLoad],[0,0,false]);
  const overdraft=stepFirstGroundGhost(actor({energy:79}),enemy,held,opts);
  assert.deepEqual([overdraft.energy,overdraft.energyOverLoad],[0,true]);
  for(const extra of [{qi:59},{energy:79,energyOverLoad:true},{grounded:false},{inAir:true},{id:"rukia"},{slot:"p2"},{bankai:{}},{alive:false}]){
    assert.equal(stepFirstGroundGhost(actor(extra),enemy,held,opts),null,JSON.stringify(extra));
  }
  for(const input of [{dash:true},{down:true},{...held,up:true},{...held,attack:true}]){
    assert.equal(stepFirstGroundGhost(actor(),enemy,input,opts),null);
  }
  assert.equal(stepFirstGroundGhost(actor(),enemy,held,{...opts,canStart:false}),null);
});
