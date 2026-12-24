import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {pollStockRukiaWanKai,stepStockRukiaWanKai} from "../core/stock-rukia-wankai.mjs";
import {acceptStockRukiaShikaiHandoff,stepStockRukiaShikaiHost,isStockRukiaShikaiHost} from "../core/stock-rukia-shikai-host.mjs";
import {pollStockRukiaShikaiUpU,stepStockRukiaShikaiUpU,readStockRukiaShikaiUpUBody,resolveStockRukiaShikaiUpUContact,stockShikaiUpUNarutoHurt,isStockRukiaShikaiUpUReturn} from "../core/stock-rukia-shikai-up-u.mjs";
import {acceptStockRukiaShikaiUpUFall,stepStockRukiaShikaiJump} from "../core/stock-rukia-shikai-jump.mjs";
import {beginStockNarutoShikaiUpUFly,stepStockNarutoGroundUFly} from "../core/stock-naruto-ground-u-fly.mjs";
function host(facing){
 const old=createStockRukiaWalk({x:400,y:570,facing});let w=pollStockRukiaWanKai(old,{attack:true,jump:true},{qi:300}).motion.state;
 while(w.frame!==1097)w=stepStockRukiaWanKai(w,{animation:true}).state;
 let s=acceptStockRukiaShikaiHandoff(w).state;while(s.phase==="opening")s=stepStockRukiaShikaiHost(s,{animation:true}).state;return s;
}
test("real signed original W+U move uses body absence and two source collision phases, then native airborne recovery",()=>{
 for(const facing of [1,-1]){
  const h=host(facing);assert(!pollStockRukiaShikaiUpU({...h},{up:true,skill:true}));
  let a=pollStockRukiaShikaiUpU(h,{up:true,skill:true}).state;
  let b={fighterId:"naruto",actorSymbol:737,x:400+48*facing,y:570,facing:-facing,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",hp:1000,hpMax:1000,
   alive:true,grounded:true,inAir:false,canBeHit:true,hitGap:0,allowLoseHP:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0};
  const hits=[],events=[];let freeze=0,reaction=null;
  for(let i=0;i<150&&!isStockRukiaShikaiUpUReturn(a);i++){
   if(freeze&&--freeze)continue;
   const animation=i%2===0,step=stepStockRukiaShikaiUpU(a,{animation});a=step.state;events.push(...step.receipt.events);
   if(a.frame>=499&&a.frame<=509)assert.equal(readStockRukiaShikaiUpUBody(a),null);
   if(a.frame===510)assert(readStockRukiaShikaiUpUBody(a));
   if(reaction)b=(reaction===1?stockShikaiUpUNarutoHurt.step:stepStockNarutoGroundUFly)(b,{animation}).state;
   if(reaction===2)continue;
   const c=resolveStockRukiaShikaiUpUContact({attacker:a,victim:b,animationTick:animation,opposingPair:true,counterContact:false});
   if(c){hits.push(c);freeze=c.effect.defaultFreezeCounter;reaction=c.upUCel;
    b=(reaction===1?stockShikaiUpUNarutoHurt.begin:beginStockNarutoShikaiUpUFly)(b,c).state;}
  }
  assert.deepEqual(hits.map(c=>[c.hitVO.id,c.hpBefore,c.hpAfter,c.hurtVelocity]),[["zh3",1000,960,{x:10*facing,y:-18}],["zh31",960,870,{x:-10*facing,y:15}]]);
  assert(events.some(e=>e.type==="shikai-up-u-launch"&&e.frame===499));
  assert.deepEqual(events.filter(e=>e.type==="shikai-up-u-swing").map(e=>[e.frame,e.soundId]),[[497,729],[497,651]]);
  let air=acceptStockRukiaShikaiUpUFall(a).state;assert(!acceptStockRukiaShikaiUpUFall(a));
  for(let i=0;i<200&&!isStockRukiaShikaiHost(air);i++)air=stepStockRukiaShikaiJump(air,{}, {animation:i%2===0}).state;
  assert(isStockRukiaShikaiHost(air)&&air.actorSymbol===952);
 }
});
