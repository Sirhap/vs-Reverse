import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {enterStockRukiaGroundBisha as cast,stepStockRukiaGroundBisha as step} from "../core/stock-rukia-ground-bisha.mjs";
import {resolveStockRukiaGroundBishaHit as hit,isStockRukiaGroundBishaHit as owns,readStockRukiaBishaWallKick as kick} from "../core/stock-rukia-ground-bisha-hit.mjs";
import {beginStockNarutoGroundBishaFly as react,stepStockNarutoGroundUFly as fly} from "../core/stock-naruto-ground-u-fly.mjs";
function fire(dir=1,f=593){let {state:a}=cast(createStockRukiaWalk({x:475,y:570,facing:dir}),{super:true},{qi:100});while(a.frame<f)a=step(a,{animation:true}).state;return a;}
const target=x=>({fighterId:"naruto",actorSymbol:737,x,y:570,frame:1,facing:-1,grounded:true,alive:true,canBeHit:true,hitGap:0,cachedBodyFrame:1,
  hp:1000,hpMax:1000,actionState:0,actionLabel:"站立",defending:false,steel:false,hurtOverride:false,allowLoseHP:true,defenseRate:1,flatDefense:0});
const args=(a,v)=>({attacker:a,victim:v,animationTick:true,opposingPair:true,counterContact:false});
test("ordinary source-frame overlap: bs damage, qi branches, both directions and unique target fly receipt",()=>{
  for(const dir of [1,-1])for(const f of [593,594,595,596]){
    const a=fire(dir,f),v={...target(475+55*dir),facing:-dir,isTouchSide:true},c=hit(args(a,v));
    assert(owns(c,v));assert(!owns(c,{...v}));assert.equal(kick(c,a),-20*dir);assert.equal(kick(c,{...a}),null);
    assert.deepEqual([c.sourceFrame,c.hitVO.id,c.hpBefore,c.hpAfter,c.hpLost,c.ownerQiDelta,c.targetQiDelta,c.effect.symbolId,c.effect.soundId],[f,"bs",1000,720,280,0,20,679,6]);
    assert.equal(react({...v},c),null);let reaction=react(v,c);assert.equal(react(v,c),null);
    assert.deepEqual([reaction.state.frame,reaction.state.vecX,reaction.state.vecY,reaction.state.actionState,reaction.receipt.events[0].soundId],[1033,20*dir,0,22,1]);
    const ev=[];for(let i=0;i<300&&reaction.state.phase!=="idle";i++){reaction=fly(reaction.state,{animation:i%2===1});ev.push(...reaction.receipt.events.map(e=>e.type));}
    assert.deepEqual(ev,["fly","fly-land","normal-bounce","normal-floor","normal-down","low-floor","get-up","idle"]);assert.equal(reaction.state.hp,720);
  }
});
test("out-of-range, cold, guarded, wrong seat, actor copy, low-HP outside training and repeated contact refused",()=>{
 const a=fire(),v=target(525);for(const patch of [{x:900},{frame:1018},{defending:true},{steel:true},{canBeHit:false},{hitGap:1},{inAir:true},{hp:280},{hp:0},{actorSymbol:736},{cachedBodyFrame:null}])
   assert.equal(hit(args(a,{...v,...patch})),null);
 for(const f of [547,592,597])assert.equal(hit(args(fire(1,f),v)),null);
 for(const patch of [{attacker:{...a}},{animationTick:false},{opposingPair:false},{counterContact:true}])assert.equal(hit({...args(a,v),...patch}),null);
 const c=hit(args(a,{...v,hp:281}));assert.equal(c.hpAfter,1);assert.equal(react(v,c),null);
});
