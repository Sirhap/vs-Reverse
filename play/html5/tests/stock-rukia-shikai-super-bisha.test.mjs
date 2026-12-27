import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {pollStockRukiaWanKai,stepStockRukiaWanKai} from "../core/stock-rukia-wankai.mjs";
import {acceptStockRukiaShikaiHandoff,stepStockRukiaShikaiHost,acceptStockRukiaShikaiSuperBishaReturn} from "../core/stock-rukia-shikai-host.mjs";
import {pollStockRukiaShikaiSuperBisha,stepStockRukiaShikaiSuperBisha,readStockRukiaShikaiSuperBishaBody,resolveStockRukiaShikaiSuperBishaHit,stockShikaiSuperBishaNarutoHurt} from "../core/stock-rukia-shikai-super-bisha.mjs";
import {beginStockNarutoShikaiSuperBishaFly} from "../core/stock-naruto-ground-u-fly.mjs";
import {enterStockRukiaShikaiGuard,stepStockRukiaShikaiGuard} from "../core/stock-rukia-shikai-guard.mjs";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";
function host(facing,x=400,y=570){
 const old=createStockRukiaWalk({x,y,facing});let w=pollStockRukiaWanKai(old,{attack:true,jump:true},{qi:300}).motion.state;
 while(w.frame!==1097)w=stepStockRukiaWanKai(w,{animation:true}).state;
 let s=acceptStockRukiaShikaiHandoff(w).state;while(s.phase==="opening")s=stepStockRukiaShikaiHost(s,{animation:true}).state;return s;
}
test("transformed S+I original 300 qi, steel, three independent signed reactions and exact rotated beam geometry",()=>{
 for(const facing of [-1,1]){
  const h=host(facing);assert(!pollStockRukiaShikaiSuperBisha(h,{down:true,super:true},{qi:299}));assert(!pollStockRukiaShikaiSuperBisha({...h},{down:true,super:true},{qi:300}));assert(!pollStockRukiaShikaiSuperBisha(h,{super:true},{qi:300}));
  let a=pollStockRukiaShikaiSuperBisha(h,{down:true,super:true},{qi:300}).state,events=[],widths=[];
  assert.equal(a.qi,0);function at(f){while(a.frame<f){const q=stepStockRukiaShikaiSuperBisha(a,{animation:true,worldRan:!a.casterOnly});a=q.state;events.push(...q.receipt.events);}return a;}
  assert(readStockRukiaShikaiSuperBishaBody(at(799)));assert(!readStockRukiaShikaiSuperBishaBody(at(800)));
  const caster=at(801);assert(caster.casterOnly);assert.equal(stepStockRukiaShikaiSuperBisha(caster,{worldRan:false,animation:false}).state.x,caster.x);
  assert(at(867).casterOnly);assert(!at(868).casterOnly&&a.steel&&!a.superSteel&&!a.bodyWarm);assert(readStockRukiaShikaiSuperBishaBody(at(869)));
  const v={fighterId:"naruto",actorSymbol:737,x:a.x+40*facing,y:570,facing:-facing,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",hp:1000,hpMax:1000,
   alive:true,grounded:true,inAir:false,canBeHit:true,hitGap:0,allowLoseHP:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0};
  const resolve=(a,v)=>resolveStockRukiaShikaiSuperBishaHit({attacker:a,victim:v,animationTick:true,opposingPair:true,counterContact:false});
  assert(!resolve(at(875),v));const first=resolve(at(876),v);assert(first&&first.hitVO.id==="cbs1"&&first.hpAfter===850&&first.effect.symbolId===765);
  let target=stockShikaiSuperBishaNarutoHurt[1].begin(v,first).state;
  for(let i=0;i<3;i++){target=stockShikaiSuperBishaNarutoHurt[1].step(target,{animation:true}).state;assert(!resolve(at(877+i),target));}
  target=stockShikaiSuperBishaNarutoHurt[1].step(target,{animation:true}).state;const second=resolve(at(880),target);assert(second&&second.hitVO.id==="cbs"&&second.hpAfter===750&&second.effect.symbolId===690);widths.push(second.attackRect.right-second.attackRect.left);
  target=stockShikaiSuperBishaNarutoHurt[2].begin(target,second).state;
  for(let i=0;i<4;i++)target=stockShikaiSuperBishaNarutoHurt[2].step(target,{animation:true}).state;
  const third=resolve(at(884),target);assert(third&&third.hpAfter===650);widths.push(third.attackRect.right-third.attackRect.left);
  target=stockShikaiSuperBishaNarutoHurt[2].begin(target,third).state;
  for(let i=0;i<4;i++)target=stockShikaiSuperBishaNarutoHurt[2].step(target,{animation:true}).state;
  const final=resolve(at(888),target);assert(final&&final.hitVO.id==="cbs2"&&final.hpAfter===550&&final.hitVO.hurtType===1);widths.push(final.attackRect.right-final.attackRect.left);
  const fly=beginStockNarutoShikaiSuperBishaFly(target,final);assert(fly&&fly.state.frame===1033&&fly.state.vecX===10*facing);assert(!beginStockNarutoShikaiSuperBishaFly(target,final));
  assert(widths[0]<widths[1]&&widths[1]<widths[2]);assert(!resolve(at(892),target));assert(at(894).steel);assert(!at(895).steel&&a.actionState===40);
  at(911);assert.equal(acceptStockRukiaShikaiSuperBishaReturn(a).state.frame,1);
  assert.deepEqual(events.map(e=>[e.type,e.frame]),[["super-bisha-start",801],["super-bisha-end",868],["steel",868],["shikai-super-swing",870],["super-swing",870],["super-shine",876],["super-shine",877],["steel",895],["shikai-super-bisha-end",911]]);
 }
});

test("owned warm roof guard may cast original S+I and return to that exact supported floor",()=>{
 for(const [floor,facing] of [[stage.floors[0],1],[stage.floors[1],-1]]){
  const x=(floor.xFrom+floor.xTo)/2, h=host(facing,x,floor.y),k={down:true,super:true};
  let g=enterStockRukiaShikaiGuard(h,{hp:1000,energy:100,qi:300});
  for(let i=0;i<6;i++)g=stepStockRukiaShikaiGuard(g,{down:true},{animation:true}).state;
  assert.equal(g.frame,929);assert(g.defenseActive);assert.equal(g.y,floor.y);
  assert(!pollStockRukiaShikaiSuperBisha({...g},k,{qi:300}));assert(!pollStockRukiaShikaiSuperBisha(g,k,{qi:299}));
  const cast=pollStockRukiaShikaiSuperBisha(g,k,{qi:300});assert(cast);assert.equal(cast.receipt.events[0].grantFrame,929);
  let a=cast.state;assert.equal(a.qi,0);
  const victim={fighterId:"naruto",actorSymbol:737,x:a.x+40*facing,y:570,facing:-facing,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",hp:1000,hpMax:1000,alive:true,grounded:true,inAir:false,canBeHit:true,hitGap:0,allowLoseHP:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0};
  while(a.frame<911){a=stepStockRukiaShikaiSuperBisha(a,{animation:true,worldRan:!a.casterOnly}).state;assert.equal(a.x,x);assert.equal(a.y,floor.y);assert(!resolveStockRukiaShikaiSuperBishaHit({attacker:a,victim,animationTick:true,opposingPair:true,counterContact:false}));}
  const back=acceptStockRukiaShikaiSuperBishaReturn(a).state;assert.deepEqual([back.frame,back.x,back.y],[1,x,floor.y]);
 }
});
