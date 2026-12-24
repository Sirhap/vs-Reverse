import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {pollStockRukiaWanKai,stepStockRukiaWanKai} from "../core/stock-rukia-wankai.mjs";
import {acceptStockRukiaShikaiHandoff,stepStockRukiaShikaiHost,acceptStockRukiaShikaiUpperBishaReturn} from "../core/stock-rukia-shikai-host.mjs";
import {pollStockRukiaShikaiUpperBisha,stepStockRukiaShikaiUpperBisha,readStockRukiaShikaiUpperBishaBody,resolveStockRukiaShikaiUpperBishaHit} from "../core/stock-rukia-shikai-upper-bisha.mjs";
import {beginStockNarutoShikaiUpperBishaFly} from "../core/stock-naruto-ground-u-fly.mjs";
function host(facing){
 const old=createStockRukiaWalk({x:400,y:570,facing});let w=pollStockRukiaWanKai(old,{attack:true,jump:true},{qi:300}).motion.state;
 while(w.frame!==1097)w=stepStockRukiaWanKai(w,{animation:true}).state;
 let s=acceptStockRukiaShikaiHandoff(w).state;while(s.phase==="opening")s=stepStockRukiaShikaiHost(s,{animation:true}).state;return s;
}
test("transformed upper I costs 100, holds world, source steel boundaries and signed exact ice column",()=>{
 for(const facing of [-1,1]){
  const h=host(facing);assert(!pollStockRukiaShikaiUpperBisha(h,{up:true,super:true},{qi:99}));assert(!pollStockRukiaShikaiUpperBisha({...h},{up:true,super:true},{qi:300}));assert(!pollStockRukiaShikaiUpperBisha(h,{super:true},{qi:300}));
  let a=pollStockRukiaShikaiUpperBisha(h,{up:true,super:true},{qi:100}).state,events=[];
  assert.equal(a.qi,0);function at(f){while(a.frame<f){const q=stepStockRukiaShikaiUpperBisha(a,{animation:true,worldRan:!a.casterOnly});a=q.state;events.push(...q.receipt.events);}return a;}
  assert(!readStockRukiaShikaiUpperBishaBody(at(683)));
  const caster=at(684);assert(caster.casterOnly);assert.equal(stepStockRukiaShikaiUpperBisha(caster,{worldRan:false,animation:false}).state.x,caster.x);
  assert(at(730).casterOnly&&!a.bodyWarm);assert(!at(731).casterOnly&&a.bodyWarm&&a.steel&&a.superSteel);
  assert(readStockRukiaShikaiUpperBishaBody(a));assert(at(738).superSteel);
  const t={fighterId:"naruto",actorSymbol:737,x:a.x+35*facing,y:570,facing:-facing,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",hp:1000,hpMax:1000,
   alive:true,grounded:true,inAir:false,canBeHit:true,hitGap:0,allowLoseHP:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0};
  const resolve=(a,v)=>resolveStockRukiaShikaiUpperBishaHit({attacker:a,victim:v,animationTick:true,opposingPair:true,counterContact:false});
  assert(!resolve(a,t));const c=resolve(at(739),t);assert(c&&c.hitVO.id==="sbs"&&c.hpAfter===700&&c.effect.symbolId===765&&c.hurtVelocity.y===-16&&c.hurtVelocity.x===10*facing);
  assert(Math.abs(c.attackRect.bottom-c.attackRect.top-810*497124/65536/20)<1e-9);
  const rx=beginStockNarutoShikaiUpperBishaFly(t,c);assert(rx&&rx.state.frame===1033&&rx.state.vecY===-16);assert(!beginStockNarutoShikaiUpperBishaFly(t,c));
  assert(resolve(at(741),t));assert(!resolve(at(742),t));assert(at(755).superSteel);assert(!at(756).superSteel&&a.actionState===40);
  at(772);assert.equal(acceptStockRukiaShikaiUpperBishaReturn(a).state.frame,1);
  assert.deepEqual(events.map(e=>[e.type,e.frame]),[["upper-bisha-voice",684],["bisha-start",684],["bisha-end",731],["steel",731],["upper-bisha-voice",739],["shine",739],["steel",756],["shikai-upper-bisha-end",772]]);
 }
});
