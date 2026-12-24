import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {pollStockRukiaWanKai,stepStockRukiaWanKai} from "../core/stock-rukia-wankai.mjs";
import {acceptStockRukiaShikaiHandoff,stepStockRukiaShikaiHost,acceptStockRukiaShikaiGroundBishaReturn} from "../core/stock-rukia-shikai-host.mjs";
import {pollStockRukiaShikaiGroundBisha,stepStockRukiaShikaiGroundBisha,readStockRukiaShikaiGroundBishaBody,resolveStockRukiaShikaiGroundBishaHit} from "../core/stock-rukia-shikai-ground-bisha.mjs";
import {beginStockNarutoShikaiGroundBishaFly} from "../core/stock-naruto-ground-u-fly.mjs";
function host(facing){
 const old=createStockRukiaWalk({x:400,y:570,facing});let w=pollStockRukiaWanKai(old,{attack:true,jump:true},{qi:300}).motion.state;
 while(w.frame!==1097)w=stepStockRukiaWanKai(w,{animation:true}).state;
 let s=acceptStockRukiaShikaiHandoff(w).state;while(s.phase==="opening")s=stepStockRukiaShikaiHost(s,{animation:true}).state;return s;
}
test("transformed original I spends 100, holds world, expands exact three markers, signs ordinary fly only",()=>{
 for(const facing of [-1,1]){
  const h=host(facing);assert(!pollStockRukiaShikaiGroundBisha(h,{super:true},{qi:99}));assert(!pollStockRukiaShikaiGroundBisha({...h},{super:true},{qi:300}));
  assert(!pollStockRukiaShikaiGroundBisha(h,{super:true,up:true},{qi:300}));
  let a=pollStockRukiaShikaiGroundBisha(h,{super:true},{qi:100}).state,events=[],widths=[];
  assert.equal(a.qi,0);function at(f){while(a.frame<f){const q=stepStockRukiaShikaiGroundBisha(a,{animation:true,worldRan:!a.casterOnly});a=q.state;events.push(...q.receipt.events);}return a;}
  const resolve=(a,v)=>resolveStockRukiaShikaiGroundBishaHit({attacker:a,victim:v,animationTick:true,opposingPair:true,counterContact:false});
  assert(readStockRukiaShikaiGroundBishaBody(at(595)));assert(!readStockRukiaShikaiGroundBishaBody(at(596)));
  const caster=at(597);assert(caster.casterOnly);assert.equal(stepStockRukiaShikaiGroundBisha(caster,{worldRan:false,animation:false}).state.x,caster.x);
  assert(at(640).casterOnly);assert(!at(641).casterOnly);assert.equal(a.x,caster.x);assert.equal(at(642).vecX,-9*facing);
  assert(!readStockRukiaShikaiGroundBishaBody(at(644)));assert(readStockRukiaShikaiGroundBishaBody(at(645)));assert.equal(a.dampingX,.45);
  const target={fighterId:"naruto",actorSymbol:737,x:a.x+50*facing,y:570,facing:-facing,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",hp:1000,hpMax:1000,
   alive:true,grounded:true,inAir:false,canBeHit:true,hitGap:0,allowLoseHP:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0};
  assert(!resolve(at(646),target));
  for(const frame of [647,649,651]){
   const victim={...target,x:at(frame).x+70*facing},c=resolve(a,victim);assert(c&&c.hpAfter===720&&c.hitVO.hitx===15&&c.effect.symbolId===679);
   widths.push(c.attackRect.right-c.attackRect.left);if(frame===651){const rx=beginStockNarutoShikaiGroundBishaFly(victim,c);assert(rx&&rx.state.frame===1033&&rx.state.vecX===15*facing);assert(!beginStockNarutoShikaiGroundBishaFly(victim,c));}
  }
  assert(widths[0]<widths[1]&&widths[1]<widths[2]);assert(!resolve(at(653),target));at(673);assert.equal(acceptStockRukiaShikaiGroundBishaReturn(a).state.frame,1);
  assert.deepEqual(events.map(e=>[e.type,e.frame]),[["bisha-start",597],["swing",604],["bisha-end",641],["swing",646],["shine",646],["swing",647],["shikai-bisha-end",673]]);
 }
});
