import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {pollStockRukiaWanKai,stepStockRukiaWanKai} from "../core/stock-rukia-wankai.mjs";
import {acceptStockRukiaShikaiHandoff,stepStockRukiaShikaiHost,acceptStockRukiaShikaiDownUReturn} from "../core/stock-rukia-shikai-host.mjs";
import {pollStockRukiaShikaiDownU,stepStockRukiaShikaiDownU,resolveStockRukiaShikaiDownUContact} from "../core/stock-rukia-shikai-down-u.mjs";
import {beginStockNarutoShikaiDownUHurt,stepStockNarutoDownUHurt} from "../core/stock-rukia-down-u.mjs";
function host(facing){
 const old=createStockRukiaWalk({x:400,y:570,facing});let w=pollStockRukiaWanKai(old,{attack:true,jump:true},{qi:300}).motion.state;
 while(w.frame!==1097)w=stepStockRukiaWanKai(w,{animation:true}).state;
 let s=acceptStockRukiaShikaiHandoff(w).state;while(s.phase==="opening")s=stepStockRukiaShikaiHost(s,{animation:true}).state;return s;
}
test("transformed source S+U movement, blue shadow timing, original 50-power catch and stopped-hurt lifetime",()=>{
 for(const facing of [-1,1]){
  const h=host(facing);assert(!pollStockRukiaShikaiDownU({...h},{down:true,skill:true}));assert(!pollStockRukiaShikaiDownU(h,{skill:true}));
  let a=pollStockRukiaShikaiDownU(h,{down:true,skill:true}).state,events=[];
  const at=f=>{while(a.frame<f){const q=stepStockRukiaShikaiDownU(a,{animation:true});a=q.state;events.push(...q.receipt.events);}return a;};
  at(451);assert.equal(a.vecX,13.5*facing);at(457);assert.equal(a.dampingX,1.8);
  const victim={fighterId:"naruto",actorSymbol:737,x:a.x+35*facing,y:570,facing:-facing,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",
    alive:true,grounded:true,inAir:false,canBeHit:true,hitGap:0,allowLoseHP:true,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,hpMax:1000,hp:1000};
  const opts={animationTick:true,opposingPair:true,counterContact:false};
  assert(!resolveStockRukiaShikaiDownUContact({attacker:at(461),victim,...opts}));
  at(462);victim.x=a.x+35*facing;
  assert(!resolveStockRukiaShikaiDownUContact({attacker:{...a},victim,...opts}));
  assert(!resolveStockRukiaShikaiDownUContact({attacker:a,victim:{...victim,x:victim.x+300*facing},...opts}));
  const hit=resolveStockRukiaShikaiDownUContact({attacker:a,victim,...opts});
  assert.deepEqual([hit.hitType,hit.hpAfter,hit.hurtVelocity.x,hit.hurtVelocity.y,hit.effect.symbolId],[11,950,0,0,397]);
  let hurt=beginStockNarutoShikaiDownUHurt(victim,hit);assert(!beginStockNarutoShikaiDownUHurt(victim,hit));
  for(let i=0;i<33;i++)hurt=stepStockNarutoDownUHurt(hurt,{animation:true});
  assert.equal(hurt.frame,1033);assert.equal(hurt.hp,950);
  assert.equal(stepStockNarutoDownUHurt(hurt,{animation:true}).frame,1);
  at(479);assert.equal(acceptStockRukiaShikaiDownUReturn(a).state.frame,1);
  assert.deepEqual(events.map(e=>[e.type,e.frame]),[["shikai-down-u-qi",443],["shikai-down-u-swing",444],["shikai-down-u-shadow-start",451],["shikai-down-u-shadow-end",457],["shikai-down-u-shine",459],["shikai-down-u-swing",461],["shikai-down-u-end",479]]);
 }
});
