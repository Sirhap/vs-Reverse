import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {enterStockRukiaUpU,stepStockRukiaUpU,isStockRukiaUpUContact,resolveStockRukiaUpUContact} from "../core/stock-rukia-up-u.mjs";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
import {beginStockNarutoGroundUFly,beginStockNarutoUpUFly} from "../core/stock-naruto-ground-u-fly.mjs";
import {createRukiaDownJClock} from "../core/stock-rukia-down-j-clock.mjs";
const wu={up:true,skill:true},sj={down:true,attack:true},wj={up:true,attack:true};
function lab(parity=0){
  let s=create({training:true,allowGuard:true,allowChain:true,allowFinisher:true,allowDownJ:true,allowUpJ:true,allowUpU:true,allowGroundU:true});
  const rows=[],clock=createRukiaDownJClock();
  const go=(p1={},p2={})=>{const timing=clock.step(s.tick%2===parity,s.freeze<=1);
    const n=step(s,{p1,p2},timing);s=n.state;rows.push(n.receipt);
    if(n.receipt.events.some(e=>e.type==="down-j-slow"))clock.trigger();return n.receipt;};
  return {go,rows,get s(){return s}};
}
test("canonical #499 440→470, F441 earns five with no cost, shadow/launch never substituted",()=>{
  const walk=createStockRukiaWalk({x:374.1,y:570,facing:1});
  assert.equal(enterStockRukiaUpU({...walk},wu),null);
  let move=enterStockRukiaUpU(walk,wu,{qi:0});
  const events=[...move.receipt.events],frames=[move.state.frame];
  for(let i=0;i<35&&move.state.phase!=="idle";i++){
    move=stepStockRukiaUpU(move.state,{animation:true});events.push(...move.receipt.events);frames.push(move.state.frame);
  }
  assert.deepEqual(frames,[...Array.from({length:30},(_,i)=>440+i),1]);
  assert.deepEqual([move.state.x,move.state.y,move.state.qi],[walk.x,570,5]);
  assert.deepEqual(events.filter(e=>e.type==="swing").map(e=>[e.frame,e.soundId]),[[443,77],[445,82]]);
  assert.deepEqual(events.find(e=>e.type==="up-u-shine"),{type:"up-u-shine",frame:445,color:2679032,alpha:.2});
});
test("native default: far whiff, approaching walk requires no stop, granted skill2 preempts simultaneous J+U",()=>{
  let r=lab();r.go(wu);for(let i=0;i<80;i++)r.go();
  assert.equal(r.rows.filter(v=>v.upUContact).length,0);
  r=lab();for(let i=0;i<66;i++)r.go({right:true});
  const x=r.s.p1.x;const entry=r.go({...wu,right:true});
  assert.equal(entry.p1.mode,"up-u");assert.equal(entry.p1.x,x+3);
  for(let i=0;i<200;i++)r.go();
  assert.equal(r.rows.filter(v=>v.upUContact).length,1);
  assert.equal(lab().go({...wu,attack:true}).p1.mode,"up-j");
  assert.notEqual(lab().go(wu,{attack:true}).p1.mode,"up-u");
});
test("native clean single impact, all three distinct authored bounds and just outside, then real platform landing and get-up",()=>{
  for(const [steps,want] of [[35,0],[36,447],[43,447],[44,446],[60,446],[63,445],[82,445]]){
    const q=lab();for(let n=0;n<steps;n++)q.go({right:true});q.go(wu);
    for(let n=0;n<235;n++)q.go();
    const hits=q.rows.filter(r=>r.upUContact);
    assert.deepEqual(hits.map(r=>r.upUContact.sourceFrame),want?[want]:[]);
    if(!want)continue;
    const r=hits[0],h=r.upUContact;
    assert(isStockRukiaUpUContact(h));assert(!isStockRukiaUpUContact({...h}));
    assert.deepEqual([h.hitVO.id,h.hitVO.hurtType,h.hitType,h.rawDamage,h.hpBefore,h.hpAfter,h.ownerQiDelta,h.targetQiDelta],
      ["zh3",1,5,130,1000,870,15,10.4]);
    assert.deepEqual([h.hurtVelocity,h.effect.symbolId,h.effect.soundId,r.freeze,r.p2.mode,r.p2.frame],
      [{x:6,y:-12},679,6,24,"up-u-fly",1033]);
    assert.deepEqual([h.effect.shine.color,h.effect.shake.y],[0xffffff,6]);
    const i=q.rows.indexOf(r);
    assert.equal(q.rows[i+23].worldRan,false);assert.equal(q.rows[i+24].worldRan,true);
    const targetEvents=q.rows.flatMap(row=>row.events).filter(e=>e.seat===2);
    assert.deepEqual(targetEvents.filter(e=>e.type==="hurt-fly-voice").map(e=>[e.frame,e.probability,e.soundId]),[[1033,1,1]]);
    const floors=targetEvents.filter(e=>e.type==="normal-floor"||e.type==="low-floor");
    assert.deepEqual(floors.map(e=>[e.frame,e.effects[0].symbol,e.effects[0].soundId]),[[1061,543,16],[1070,261,22]]);
    assert(floors.every(e=>Math.abs(e.y-492.2)<1e-8));
    assert.deepEqual([q.s.p2Mode,q.s.p2.frame,q.s.p2Hp],["idle",1,1000]);
    if(steps===82)assert(q.rows.some(r=>r.events.some(e=>e.type==="up-u-body-push"&&e.dxA!==0)));
  }
});
test("F270–275 down+J→up+U: transform authentic airborne F1040 to ordinary (not heavy-down) fly; no held-key latch outside grant",()=>{
  for(const parity of [0,1])for(const grant of [269,270,275,276]){
    const q=lab(parity);q.go(sj);
    for(let n=0;n<230&&q.s.p1.frame!==grant;n++)q.go();
    assert.equal(q.s.p1.frame,grant);
    let first=q.go(wu);
    if(grant===269||grant===276){
      assert.equal(first.p1.mode,"down-j");for(let n=0;n<120;n++)q.go();
      assert.equal(q.rows.filter(r=>r.upUContact).length,0);continue;
    }
    const admitted=first.events.find(e=>e.type==="up-u-request");assert.equal(admitted.grantFrame,grant);
    assert.equal(admitted.from,"down-j");for(let n=0;n<235;n++)q.go();
    const hits=q.rows.filter(r=>r.upUContact);assert.equal(hits.length,1);
    const r=hits[0],h=r.upUContact;
    assert.deepEqual([h.sourceFrame,h.target.frame,h.target.inAir,h.hpBefore,h.hpAfter,h.attacker.facing,h.hurtVelocity],
      [445,1040,true,940,810,-1,{x:-6,y:-9}]);
    assert.equal(r.p2.y,h.target.y);assert.equal(r.p2.x,h.target.x);
    assert.equal(q.s.p2Mode,"idle");
    if(grant===270){
      assert.deepEqual([h.target.x,h.target.y],[608.75,509.25]);
      const bounce=q.rows.flatMap(r=>r.events).find(e=>e.type==="normal-bounce");assert(Math.abs(bounce.vecY+4.14)<1e-9);
    }
    const n=q.rows.indexOf(r),after=q.rows.slice(n+1).filter(r=>r.worldRan&&r.p2.mode==="up-u-fly");
    assert.equal(after.find(rr=>rr.p2.frame===1046).p2.childFrame,2);
    assert(!after.some(rr=>rr.p2.frame===1047));
  }
});
test("refuses spoofed airborne/cache, hard counter, lethal and unauthenticated fly; real platform launch preserves its height",()=>{
  const q=lab();q.go({left:true});q.go(wj);for(let i=0;i<170&&q.s.p1Mode!=="walk";i++)q.go();
  assert(Math.abs(q.s.p1.y-493.2)<1e-9);const first=q.go(wu);assert.equal(first.p1.mode,"up-u");
  for(let i=0;i<80;i++)q.go();assert(Math.abs(q.s.p1.y-493.2)<1e-9);assert.equal(q.s.p1Mode,"walk");
  const w=createStockRukiaWalk({x:550,y:570,facing:1}),target={id:"naruto",fighterId:"naruto",actorSymbol:737,alive:true,
    x:607,y:570,facing:-1,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",grounded:true,inAir:false,
    hitGap:0,canBeHit:true,allowLoseHP:true,defending:false,steel:false,hurtOverride:false,flatDefense:0,defenseRate:1,hpMax:1000,hp:1000};
  let m=enterStockRukiaUpU(w,wu);for(let i=0;i<5;i++)m=stepStockRukiaUpU(m.state,{animation:true});
  const res=(v,opts={})=>resolveStockRukiaUpUContact({attacker:m.state,victim:v,opposingPair:true,counterContact:false,animationTick:true,...opts});
  assert.equal(res(target,{animationTick:false}),null);assert.equal(res(target,{counterContact:true}),null);assert.equal(res(target,{attacker:{...m.state}}),null);
  for(const patch of [{hp:130},{frame:1033},{cachedBodyFrame:null},{hitGap:1},{defending:true},{inAir:true,grounded:false,
    frame:1040,cachedBodyFrame:1040,y:532,actionState:21,actionLabel:"被打"}])assert.equal(res({...target,...patch}),null);
  const c=res(target);assert(c);
  assert.equal(beginStockNarutoGroundUFly(target,c),null);assert.equal(beginStockNarutoUpUFly({...target},c),null);
  assert.equal(beginStockNarutoUpUFly(target,{...c}),null);assert(beginStockNarutoUpUFly(target,c));
  assert.equal(beginStockNarutoUpUFly(target,c),null);
});
