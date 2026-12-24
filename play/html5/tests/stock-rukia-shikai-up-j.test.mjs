import {pollStockRukiaShikaiDownJ} from "../core/stock-rukia-shikai-down-j.mjs";
import {pollStockRukiaShikaiUpU} from "../core/stock-rukia-shikai-up-u.mjs";
import {pollStockRukiaShikaiGroundU} from "../core/stock-rukia-shikai-ground-u.mjs";
import {pollStockRukiaShikaiUpperBisha} from "../core/stock-rukia-shikai-upper-bisha.mjs";
import {pollStockRukiaShikaiSuperBisha} from "../core/stock-rukia-shikai-super-bisha.mjs";
import test from "node:test";import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {pollStockRukiaWanKai,stepStockRukiaWanKai} from "../core/stock-rukia-wankai.mjs";
import {acceptStockRukiaShikaiHandoff,stepStockRukiaShikaiHost,acceptStockRukiaShikaiUpJReturn} from "../core/stock-rukia-shikai-host.mjs";
import {pollStockRukiaShikaiUpJ,stepStockRukiaShikaiUpJ,readStockRukiaShikaiUpJBody,resolveStockRukiaShikaiUpJContact,stockShikaiUpJNarutoHurt} from "../core/stock-rukia-shikai-up-j.mjs";
import {createRukiaDownJClock} from "../core/stock-rukia-down-j-clock.mjs";
import {XIANSHI_STAGE as stage} from "../core/xianshi-stage.mjs";
function host(facing){
 const old=createStockRukiaWalk({x:400,y:570,facing});let w=pollStockRukiaWanKai(old,{attack:true,jump:true},{qi:300}).motion.state;
 while(w.frame!==1097)w=stepStockRukiaWanKai(w,{animation:true}).state;
 let s=acceptStockRukiaShikaiHandoff(w).state;while(s.phase==="opening")s=stepStockRukiaShikaiHost(s,{animation:true}).state;return s;
}
test("original transformed W+J teleports across the target before signed slash/ICE",()=>{
 for(const facing of [-1,1]){
  const h=host(facing),target={fighterId:"naruto",actorSymbol:737,x:400+150*facing,y:570,facing:-facing,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",hp:1000,hpMax:1000,
   alive:true,grounded:true,inAir:false,canBeHit:true,hitGap:0,allowLoseHP:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0};
  assert(!pollStockRukiaShikaiUpJ({...h},{up:true,attack:true},{target}));
  let a=pollStockRukiaShikaiUpJ(h,{up:true,attack:true},{target}).state,events=[];
  function at(frame){while(a.frame<frame){const q=stepStockRukiaShikaiUpJ(a,{animation:true,target});a=q.state;events.push(...q.receipt.events);}return a;}
  const resolve=(a,v)=>resolveStockRukiaShikaiUpJContact({attacker:a,victim:v,animationTick:true,opposingPair:true,counterContact:false});
  assert(readStockRukiaShikaiUpJBody(at(355)));
  for(let f=356;f<=364;f++)assert(!readStockRukiaShikaiUpJBody(at(f)));
  assert.equal(a.x,target.x+50*facing);assert.equal(a.facing,-facing);
  assert(readStockRukiaShikaiUpJBody(at(365)));assert(!resolve(a,target));
  const first=resolve(at(366),target);assert(first&&first.hitVO.id==="kj2"&&first.hpAfter===980&&first.effect.symbolId===519);
  let hurt=stockShikaiUpJNarutoHurt[1].begin(target,first).state;
  assert(!resolve(at(367),hurt));
  for(let i=0;i<7;i++)hurt=stockShikaiUpJNarutoHurt[1].step(hurt,{animation:true}).state;
  assert(!resolve(at(372),hurt));const ice=resolve(at(373),hurt);assert(ice&&ice.hitVO.id==="kj21"&&ice.hpAfter===920&&ice.hurtVelocity.y===-10&&ice.effect.symbolId===765);
  assert(!resolve(at(375),hurt));at(390);assert.equal(acceptStockRukiaShikaiUpJReturn(a).state.frame,1);
  assert.deepEqual(events.map(e=>[e.type,e.frame]),[["shikai-up-j-qi",354],["shikai-up-j-dash",356],["shikai-up-j-swing",357],["shikai-up-j-teleport",361],["shikai-up-j-slow",361],["shikai-up-j-swing",366],["shikai-up-j-swing",366],["shikai-up-j-end",390]]);
 }
});
test("F361 source wall override and 300ms world slow clock",()=>{
 for(const [facing,x,expected] of [[-1,25,75],[1,stage.right-25,stage.right-75]]){
  const target={x,y:570};let a=pollStockRukiaShikaiUpJ(host(facing),{up:true,attack:true},{target}).state;
  while(a.frame<361)a=stepStockRukiaShikaiUpJ(a,{animation:true,target}).state;
  assert.equal(a.x,expected);assert.equal(a.facing,Math.sign(x-expected));
 }
 const c=createRukiaDownJClock();c.trigger(300);
 const seq=Array.from({length:18},()=>c.step(true));
 assert.deepEqual(seq.map(x=>x.slowLeft),Array.from({length:18},(_,i)=>17-i));
 assert(seq.slice(0,17).every(x=>x.speedPlus===.5/1.5&&x.cameraTween===3));assert.equal(seq[17].speedPlus,.5);assert.equal(seq[17].cameraTween,2);
 assert.throws(()=>c.trigger(123));
});

test("original W+J source F375–382 admits five signed cancels, F383 revokes all and low qi never spends",()=>{
 for(const facing of [-1,1]){
  const target={x:400+150*facing,y:570};let a=pollStockRukiaShikaiUpJ(host(facing),{up:true,attack:true},{target}).state;
  const polls=[[pollStockRukiaShikaiSuperBisha,{down:true,super:true},{qi:300},798],[pollStockRukiaShikaiUpperBisha,{up:true,super:true},{qi:100},682],[pollStockRukiaShikaiUpU,{up:true,skill:true},{},492],[pollStockRukiaShikaiGroundU,{skill:true},{},399],[pollStockRukiaShikaiDownJ,{down:true,attack:true},{},292]];
  while(a.phase==="shikai-up-j"){
   for(const [poll,keys,opts,start] of polls){
    const admissible=a.frame>=375&&a.frame<383,q=poll(a,keys,opts);assert.equal(!!q,admissible);assert(!poll({...a},keys,opts));
    if(q){assert.equal(q.state.frame,start);assert.equal(q.receipt.events[0].from,"shikai-up-j");assert.equal(q.receipt.events[0].grantFrame,a.frame);assert.equal(q.state.facing,-facing);}
   }
   assert(!pollStockRukiaShikaiUpperBisha(a,{up:true,super:true},{qi:99}));assert(!pollStockRukiaShikaiSuperBisha(a,{down:true,super:true},{qi:299}));
   a=stepStockRukiaShikaiUpJ(a,{animation:true,target}).state;
  }
 }
});
