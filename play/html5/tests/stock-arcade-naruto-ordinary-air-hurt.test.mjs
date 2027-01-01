import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {decodeOriginalArcadeMission,createStockSingleArcade} from "../core/stock-arcade-mission.mjs";
import * as player from "../core/stock-arcade-naruto-player.mjs";
import * as physics from "../core/stock-naruto-zhao3-counter.mjs";
const assets=new URL("../assets/",import.meta.url);
const catalog=await decodeOriginalArcadeMission(new Uint8Array(await readFile(new URL("stock-arcade/mission.json",assets))));
const mission=createStockSingleArcade(catalog,{comicType:1,p1:"naruto",assist:"kon"},()=>.5);
const stage=JSON.parse(await readFile(new URL("jianchang/stage.json",assets),"utf8")).geometry;
const context={mode:20,stage,camera:{zoom:1,targetRect:{x:0,width:800,y:0,height:600}},actionEnabled:true};
const opponent={id:"chad",x:1000,slot:"p2",y:stage.playerBottom};
const hitVO={id:"tk",power:70,hitType:3,hitx:3,hity:3,hurtTime:800,hurtType:0,isBreakDef:false};
function jumped(hp=1000){
 let a=player.beginArcadeNarutoPlayer(mission,{slot:"p1",x:995,y:stage.playerBottom,facing:1},hp);
 for(let t=1;t<90;t++){
  const r=player.stepArcadeNarutoPlayer(a,mission,opponent,t===1?{jump:true}:{},{...context,tick:t,animation:t%2===0});
  assert(r&&!r.boundary);a=r.actor;
  if(a.inAir&&a.cachedBodyFrame===a.frame&&a.move.jumpState?.jumpTimes===1&&a.y<stage.playerBottom-30)return a;
 }
 throw Error("actual signed Naruto K did not rise");
}
test("ordinary #737 airborne reaction uses exact raw positive Y and original 27-frame hold, then honest floor/resume",()=>{
 const a=jumped();assert(player.isArcadeNarutoPlayerJump(a,mission));
 const begin=physics.startStockNarutoOrdinaryAirHurt?.(a,{hitVO,hurtVelocity:{x:-3,y:3}});
 assert.equal(begin?.active,"naruto-ordinary-air-hurt");assert.equal(begin.actorSymbol,737);
 assert.deepEqual([begin.frame,begin.actionState,begin.hurtHold,begin.hitGap,begin.vecX,begin.vecY,begin.dampingX,begin.dampingY],[1033,21,27,4,-3,3,.1,.5]);
 assert.equal(begin.canBeHit,false);assert.equal(begin.isAllowBeHit,false);
 let n=begin,frames=new Set([n.frame]),seenGap=[];
 for(let t=1;t<=56;t++){
  n=physics.stepStockNarutoOrdinaryAirHurt(n,{...context,tick:t,animation:t%2===0});
  assert(n);frames.add(n.frame);seenGap.push(n.hitGap);
  if(n.active==="move")break;
 }
 assert(frames.has(1040)&&frames.has(1));assert.equal(n.active,"move");assert.equal(n.y,stage.playerBottom);assert.equal(n.canBeHit,false);
 assert.equal(physics.ownsStockNarutoOrdinaryAirHurt(n),false);
});
test("ordinary airborne reaction admits only the exact signed Naruto movement and source HitVO preconditions",()=>{
 const a=jumped();
 for(const invalid of [{...a,actorSymbol:1302},{...a,hp:70},{...a,inAir:false},{...a,steel:true},{...a,cachedBodyFrame:null}])
  assert.equal(physics.startStockNarutoOrdinaryAirHurt?.(invalid,{hitVO,hurtVelocity:{x:3,y:3}}),null);
 assert.equal(physics.startStockNarutoOrdinaryAirHurt?.(a,{hitVO:{...hitVO,power:99},hurtVelocity:{x:3,y:3}}),null);
 assert.equal(physics.startStockNarutoOrdinaryAirHurt?.(a,{hitVO,hurtVelocity:{x:3,y:-3}}),null);
});

// Source boundary fixture: high airborne placement isolates fall-resume from
// ground landing; not a claim of a reachable combat trajectory on Jianchang.
test("hurt expiration above the ground preserves remaining ordinary jump grant and vertical damping",()=>{
 const a=jumped(),high={...a,y:a.y-1000};
 let n=physics.startStockNarutoOrdinaryAirHurt(high,{hitVO,hurtVelocity:{x:3,y:3}});
 for(let t=1;t<=56;t++){n=physics.stepStockNarutoOrdinaryAirHurt(n,{...context,tick:t,animation:t%2===0});if(n.active==="move")break;}
 assert.equal(n.active,"move");assert(n.inAir);assert.equal(n.move.jumpState.jumpTimes,a.move.jumpState.jumpTimes);
 assert.equal(n.move.jumpState.airHitTimes,a.move.jumpState.airHitTimes);assert.equal(n.move.evidence.event,"hurt-resume");
 assert.equal(n.vecX,0);assert.equal(n.dampingY,.5);assert.equal(n.frame,69);
});
