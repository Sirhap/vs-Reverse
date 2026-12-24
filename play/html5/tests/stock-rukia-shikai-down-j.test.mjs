import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {pollStockRukiaWanKai,stepStockRukiaWanKai} from "../core/stock-rukia-wankai.mjs";
import {acceptStockRukiaShikaiHandoff,stepStockRukiaShikaiHost,acceptStockRukiaShikaiDownJReturn} from "../core/stock-rukia-shikai-host.mjs";
import {pollStockRukiaShikaiUpU} from "../core/stock-rukia-shikai-up-u.mjs";
import {pollStockRukiaShikaiUpperBisha} from "../core/stock-rukia-shikai-upper-bisha.mjs";
import {enterStockRukiaShikaiDash} from "../core/stock-rukia-dash.mjs";
import {pollStockRukiaShikaiDownJ,stepStockRukiaShikaiDownJ,resolveStockRukiaShikaiDownJContact,stockShikaiDownJNarutoHurt} from "../core/stock-rukia-shikai-down-j.mjs";
function host(facing){
 const old=createStockRukiaWalk({x:400,y:570,facing});let w=pollStockRukiaWanKai(old,{attack:true,jump:true},{qi:300}).motion.state;
 while(w.frame!==1097)w=stepStockRukiaWanKai(w,{animation:true}).state;
 let s=acceptStockRukiaShikaiHandoff(w).state;while(s.phase==="opening")s=stepStockRukiaShikaiHost(s,{animation:true}).state;return s;
}
test("original transformed S+J source persistent magic hitbox, real hurt gap and ICE launch remain distinct",()=>{
 for(const facing of [-1,1]){
  const h=host(facing);assert(!pollStockRukiaShikaiDownJ({...h},{down:true,attack:true}));
  let a=pollStockRukiaShikaiDownJ(h,{down:true,attack:true}).state,events=[];
  function at(frame){while(a.frame<frame){const q=stepStockRukiaShikaiDownJ(a,{animation:true});a=q.state;events.push(...q.receipt.events);}return a;}
  let target={fighterId:"naruto",actorSymbol:737,x:400+30*facing,y:570,facing:-facing,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",hp:1000,hpMax:1000,
   alive:true,grounded:true,inAir:false,canBeHit:true,hitGap:0,allowLoseHP:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0};
  const resolve=(a,v)=>resolveStockRukiaShikaiDownJContact({attacker:a,victim:v,animationTick:true,opposingPair:true,counterContact:false});
  assert(!resolve(at(295),target));const first=resolve(at(296),target);assert.equal(first.hitVO.id,"kj11");assert.equal(first.hpAfter,985);assert.equal(first.effect.symbolId,690);
  let hurt=stockShikaiDownJNarutoHurt[1].begin(target,first).state;
  for(let i=0;i<3;i++){hurt=stockShikaiDownJNarutoHurt[1].step(hurt,{animation:true}).state;assert(!resolve(at(297+i),hurt));}
  hurt=stockShikaiDownJNarutoHurt[1].step(hurt,{animation:true}).state;const repeat=resolve(at(300),hurt);assert(repeat&&repeat.hpAfter===970);
  assert(!resolve(at(308),hurt));
  const end=at(314);target={...target,x:end.x+35*facing,hp:970};const ice=resolve(end,target);
  assert(ice&&ice.hitVO.id==="kj1"&&ice.hpAfter===900&&ice.hurtVelocity.y===-11&&ice.effect.symbolId===765);
  assert(!resolve(at(316),target));at(335);assert.equal(acceptStockRukiaShikaiDownJReturn(a).state.frame,1);
  assert.deepEqual(events.map(e=>[e.type,e.frame]),[["shikai-down-j-qi",293],["shikai-down-j-swing",293],["shikai-down-j-light-start",296],["shikai-down-j-swing",297],["shikai-down-j-light-end",308],["shikai-down-j-end",335]]);
 }
});

test("only source F317–323 W+I/W+U and F324–334 dash cancellation, rejecting clones and insufficient qi",()=>{
 for(const facing of [1,-1]){
  let a=pollStockRukiaShikaiDownJ(host(facing),{down:true,attack:true}).state;
  const polls=[[pollStockRukiaShikaiUpperBisha,{up:true,super:true},{qi:100},682],[pollStockRukiaShikaiUpU,{up:true,skill:true},{},492],[enterStockRukiaShikaiDash,{dash:true},{energy:100},33]];
  while(a.phase==="shikai-down-j"){
   for(const [poll,held,opts,target] of polls){
    const admissible=target===33?a.frame>=324:a.frame>=317&&a.frame<324;
    const q=poll(a,held,opts);assert.equal(!!q,admissible);assert(!poll({...a},held,opts));
    if(q){assert.equal(q.state.frame,target);assert.equal((q.events??q.receipt.events)[0].grantFrame,a.frame);assert.equal(q.state.facing,facing);}
   }
   assert(!pollStockRukiaShikaiUpperBisha(a,{up:true,super:true},{qi:99}));
   a=stepStockRukiaShikaiDownJ(a,{animation:true}).state;
  }
 }
});
