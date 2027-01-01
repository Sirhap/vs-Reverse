import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {createStockRukiaJump,stepStockRukiaJump,acceptStockRukiaGhostFall} from "../core/stock-rukia-jump.mjs";
import {stepRukiaGhost} from "../core/stock-rukia-ghost.mjs";
import {createBattleCamera} from "../core/game-camera.mjs";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";
const camera=createBattleCamera({stageWidth:stage.stageWidth,stageHeight:stage.stageHeight,mapBottom:stage.bottom,playerBottom:stage.playerBottom});
const enemy={x:stage.p2pos.x,y:stage.p2pos.y};
const options={qi:300,energy:100,energyCooldown:0,overload:false,fzqi:10,camera,animation:false,canStart:true};
const walk=()=>createStockRukiaWalk({x:stage.p1pos.x,y:stage.playerBottom,facing:1});
test("Rukia common gate rejects insufficient Qi, simultaneous opposite and unavailable ghost after the original dash spends overload",()=>{
 const up={dash:true,up:true};
 assert.equal(stepRukiaGhost(walk(),enemy,"walk",up,{...options,qi:59}),null);
 assert.equal(stepRukiaGhost(walk(),enemy,"walk",{...up,down:true},options),null);
 assert.equal(stepRukiaGhost(walk(),enemy,"walk",{...up,attack:true},options),null);
 assert.equal(stepRukiaGhost(walk(),enemy,"walk",up,{...options,energy:19}),null);
 const exact=stepRukiaGhost(walk(),enemy,"walk",up,options);
 assert.deepEqual([exact.ghost.energy,exact.ghost.qi,exact.ghost.ghostStep.dashCost,exact.ghost.frame],[0,240,20,53]);
});
test("actual #499 jump -> ghost-down crossing physical main floor still delivers native land callback next world",()=>{
 let a=createStockRukiaJump({x:stage.p1pos.x,y:stage.playerBottom,facing:1,stageTraining:true});
 for(let i=0;i<100&&a.y>=495;i++)a=stepStockRukiaJump(a,{jump:i===0},{animation:i%2===0,camera}).state;
 assert(a.y<495&&a.inAir);
 let g=stepRukiaGhost(a,enemy,"jump",{down:true,dash:true},options);
 assert(g&&g.ghost.ghostStep.type==="down");
 for(let i=0;i<26&&g.ghost.ghostStep.phase==="active";i++){
   const old=g.ghost;
   g=stepRukiaGhost(g.state,enemy,g.mode,{}, {...options,qi:old.qi,energy:old.energy,energyCooldown:old.energyCooldown,overload:old.energyOverLoad,fzqi:old.fzqi,animation:i%2===1});
 }
 assert.deepEqual([g.ghost.ghostStep.endReason,g.state.frame,g.state.jumpTimes,g.ghost.qi],["bottom",63,1,240]);
 assert(g.state.y>stage.playerBottom);
 assert(!acceptStockRukiaGhostFall({...g.ghost,actorSymbol:952}));
 const land=stepStockRukiaJump(g.state,{}, {animation:false,camera});
 assert.deepEqual([land.state.phase,land.state.frame,land.state.jumpTimes],["landing",68,2]);
 assert(land.receipt.events.some(e=>e.type==="land"&&e.soundId===17));
});
