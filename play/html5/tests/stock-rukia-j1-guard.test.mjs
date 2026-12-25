import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
import {isStockRukiaJ1GuardContact,isStockRukiaJ2GuardContact} from "../core/stock-rukia-j1-guard.mjs";
const J={attack:true},G={down:true};
function lab(parity=1,opt=true){
  let s=create({training:true,allowChain:true,allowDownU:true,allowJ1Guard:opt}),rows=[];
  return {rows,go(p1={},p2={}){const n=step(s,{p1,p2},{animation:s.tick%2===parity});s=n.state;rows.push(n.receipt);return n.receipt},get s(){return s}};
}
test("regular input: front-ready Naruto takes 1.5 chip, 6 energy, 3-wall stop and damped +3 recoil; turning away takes 30",()=>{
  for(const [held,reason] of [[G,"front"],[{...G,right:true},"rear"]]){
    const l=lab();for(let i=0;i<82;i++)l.go({right:true},held);
    l.go({},held);l.go(J,held);
    for(let i=0;i<55;i++)l.go({},held);
    const rows=l.rows.filter(r=>r.j1GuardContact);
    assert.equal(rows.length,1);const r=rows[0],c=r.j1GuardContact,block=reason==="front";
    assert.ok(isStockRukiaJ1GuardContact(c));assert.ok(!isStockRukiaJ1GuardContact({...c}));
    assert.deepEqual([c.kind,c.reason,c.hitType,c.hitVO.id,c.sourceFrame,c.victimFrame,r.p2.hp,r.p2.energy,r.freeze],
      [block?"block":"hit",reason,2,"k1",151,1018,block?998.5:970,block?94:100,3]);
    assert.deepEqual([c.effect.symbolId,c.effect.soundId,c.effectFacing,r.p2.mode,r.p2.vecX],
      [block?571:662,block?14:3,1,block?"guard":"hurt",3]);
    const follow=l.rows.slice(l.rows.indexOf(r)+1);
    assert.deepEqual(follow.slice(0,3).map(x=>x.worldRan),[false,false,true]);
    assert.equal(follow[2].p2.x,r.p2.x+1.5);
    assert.equal(follow[2].p2.vecX,block?2:2.9);
    if(block){assert.equal(c.energyCost,6);assert.equal(c.holdAnimation,5);assert.equal(c.hitGap,4);}
  }
});
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {enterStockRukiaJ1,stepStockRukiaJ1,applyStockRukiaJ1GuardWallRecoil} from "../core/stock-rukia-j1.mjs";
import {createStockWalk} from "../core/stock-walk.mjs";
import {stepStockNarutoPracticeGuard as guard,resolveStockRukiaJ1GuardContact as hit,
  applyStockRukiaJ1GuardContact as apply} from "../core/stock-rukia-j1-guard.mjs";
const yes={animation:true,opposingPair:true,counterContact:false};
function actor(facing=1,frame=151){
  let a=enterStockRukiaJ1(createStockRukiaWalk({x:500,y:570,facing}),J,{alive:true,grounded:true});
  while(a.frame<frame)a=stepStockRukiaJ1(a,{animation:true});return a;
}
function target(x,facing,opts={}){
  let b=createStockWalk("naruto",{x,y:570,facing});
  for(let i=0;i<4;i++)b=guard(b,G,{animation:true,hp:1000,...opts});
  return b;
}
test("strict original checkDefDirect on both sides: same-facing distance 5 is front, 5.01 rear; never classify by facing alone",()=>{
  for(const dir of [-1,1])for(const dist of [4.99,5,5.01]){
    const a=actor(dir),same=target(a.x+dist*dir,dir),facing=target(a.x+dist*dir,-dir);
    assert.equal(hit(a,same,yes)?.reason,dist>5?"rear":"front");
    assert.equal(hit(a,facing,yes)?.kind,"block");
    const r=hit(a,facing,yes),q=apply(facing,r);
    assert.deepEqual([q.vecX,q.energyCooldown,q.defenseHold,q.hitGap,q.canBeHit],[dir*3,24,5,4,false]);
    assert.equal(apply(facing,r),null);assert.equal(hit(a,q,yes),null);
    assert.equal(hit({...a},same,yes),null);assert.equal(hit(a,{...same},yes),null);
  }
});
test("signed positive geometry, active animation and nonlethal energy: insufficient energy isn't a normal block, exact six can pay",()=>{
  const a=actor(),targetAt=(energy,hp=1000)=>target(a.x+16,-1,{energy,energyCooldown:20,hp});
  const b=targetAt(6),c=hit(a,b,yes);assert.equal(c.kind,"block");assert.equal(c.energyAfter,0);
  for(const [energy,hp,reason] of [[5.99,1000,"j1-guard-low-energy-break-outside-slice"],[6,1.5,"j1-guard-lethal-outside-slice"]]){
    let why;assert.equal(hit(a,targetAt(energy,hp),{...yes,onDeferred:r=>why=r}),null);assert.equal(why,reason);
  }
  for(const frame of [150,154])assert.equal(hit(actor(1,frame),b,yes),null);
  for(const flags of [{animation:false},{opposingPair:false},{counterContact:true}])assert.equal(hit(a,b,{...yes,...flags}),null);
  const edge=a.x+(-346/20+1319*45112/65536/20)-((13+295)/20-1319*27927/65536/20);
  assert.equal(hit(a,target(edge+.001,-1),yes),null);assert(hit(a,target(edge-.001,-1),yes));
  const wall=target(a.x+16,-1,{isTouchSide:true}),r=hit(a,wall,yes);
  assert.equal(applyStockRukiaJ1GuardWallRecoil(a,b,r),a);
  const recoiled=applyStockRukiaJ1GuardWallRecoil(a,wall,r);
  assert.equal(recoiled.vec2X,-3*1.4);
  const next=stepStockRukiaJ1(recoiled);
  assert.equal(next.x,a.x+(a.vecX-3*1.4)*.5);
});
test("true late down/startup vs one animation earlier; no duplicate on frozen F151, ordinary hurt warms, gap clears and idle resumes",()=>{
  for(const [offset,kind,vf] of [[1,"hit",1016],[0,"block",1017]]){
    const l=lab();
    for(let t=0;t<135;t++)l.go(t<82?{right:true}:t===83?J:{},t>=83+offset?G:{});
    const rows=l.rows.filter(r=>r.j1GuardContact);assert.equal(rows.length,1);
    const r=rows[0],c=r.j1GuardContact;assert.deepEqual([c.kind,c.reason,c.victimFrame,c.sourceFrame],[kind,kind==="hit"?"startup":"front",vf,151]);
    if(kind==="hit"){
      const follow=l.rows.slice(l.rows.indexOf(r)+1).filter(z=>z.worldRan&&(z.tick-1)%2===1);
      assert.deepEqual(follow.slice(0,4).map(z=>[z.p2.frame,z.p2.hitGap]),[[1034,3],[1035,2],[1036,1],[1037,0]]);
      assert.deepEqual([follow[12].p2.frame,follow[12].p2.mode],[1,"idle"]);
    }
  }
});
test("J1 receipt remains restricted to its own action; real separately signed J2 guard, whiff and off-by-default admission",()=>{
  const whiff=lab();for(let i=0;i<55;i++)whiff.go(i===9?J:{},G);
  assert(!whiff.rows.some(r=>r.contact));assert(whiff.rows.some(r=>r.p1.frame===153));
  const off=lab(1,false);for(let i=0;i<90;i++)off.go(i<82?{right:true}:i===83?J:{},G);
  assert(!off.rows.some(r=>r.j1GuardContact||r.p1.mode==="j1"));
  const held=lab();for(let i=0;i<150;i++)held.go(i<82?{right:true}:i>82?J:{},G);
  assert(held.rows.some(r=>r.p1.mode==="j2"));assert(!held.rows.some(r=>r.events.some(e=>e.reason==="p2-guard-response-outside-j2")));
  const hits=held.rows.filter(r=>r.contact);assert.equal(hits.length,2);
  assert.deepEqual(hits.map(r=>[r.contact.hitVO.id,r.contact.kind,r.contact.hpAfter,r.contact.energyAfter,r.contact.sourceFrame]),[["k1","block",998.5,94,151],["k2","block",997,88,180]]);
  assert(isStockRukiaJ1GuardContact(hits[0].j1GuardContact));assert(isStockRukiaJ2GuardContact(hits[1].j2GuardContact));
  assert(!isStockRukiaJ1GuardContact(hits[1].j2GuardContact)&&!isStockRukiaJ2GuardContact(hits[0].j1GuardContact));
});
test("walking from actual spawn advances through all three authentic active frames, D71 still whiffs",()=>{
  for(const [ticks,frame] of [[71,null],[72,153],[73,152],[75,151]]){
    const l=lab();for(let i=0;i<ticks+40;i++)l.go(i<ticks?{right:true}:i===ticks+1?J:{},G);
    const hits=l.rows.filter(r=>r.j1GuardContact);assert.equal(hits.length,frame?1:0);
    if(frame)assert.equal(hits[0].j1GuardContact.sourceFrame,frame);
  }
});
test("timed release: as authored, the delayed guard idle callback reopens a warm body even before the old four-animation gap expires",()=>{
  for(const [warm,release,next] of [[6,0,152],[0,0,153],[6,1,153],[0,1,null]]){
    const l=lab();
    for(let i=0;i<130;i++)l.go(i<82?{right:true}:i===83?J:{},i>=warm&&i<83+release?G:{});
    const hs=l.rows.filter(r=>r.j1GuardContact).map(r=>r.j1GuardContact);
    const expected=[[release===0?151:152,1021,"front",998.5]];
    if(next)expected.push([next,1,"released",968.5]);
    assert.deepEqual(hs.map(h=>[h.sourceFrame,h.victimFrame,h.reason,h.hpAfter]),expected);
  }
});

import {enterStockRukiaJ2,stepStockRukiaJ2} from "../core/stock-rukia-j2.mjs";
import {resolveStockRukiaJ2GuardContact,applyStockRukiaJ2GuardContact} from "../core/stock-rukia-j1-guard.mjs";
test("second-strike independently contacts warm rear guard after genuine initial whiff",()=>{
 const l=lab();for(let i=0;i<155;i++)l.go(i<69?{right:true}:i>69?J:{},{...G,right:true});
 const hs=l.rows.filter(r=>r.contact);assert.equal(hs.length,1);
 const c=hs[0].j2GuardContact;assert(isStockRukiaJ2GuardContact(c));
 assert.deepEqual([c.sourceFrame,c.kind,c.reason,c.hpAfter,c.effect.symbolId,hs[0].p2.frame,hs[0].p2.energy],[180,"hit","rear",970,662,1033,100]);
});
test("second-strike true signed 6 cost, ordinary 15-hold or42-break, wrong signatures refuse",()=>{
 let a=actor(1,157);let b=enterStockRukiaJ2(a,J);while(b.frame<180)b=stepStockRukiaJ2(b,{animation:true});
 const base=createStockWalk("naruto",{x:b.x+18,y:570,facing:-1});
 for(const [energy,kind,hp,hold] of [[6,"block",998.5,5],[5.999,"break",995.5,42]]){
  let v=base;for(let i=0;i<4;i++)v=guard(v,G,{animation:true,hp:1000,energy,energyCooldown:24});
  const c=resolveStockRukiaJ2GuardContact(b,v,{...yes,allowBreak:true});assert(isStockRukiaJ2GuardContact(c,v));
  assert.deepEqual([c.kind,c.hpAfter,c.holdAnimation,c.energyAfter],[kind,hp,hold,0]);assert(!isStockRukiaJ1GuardContact(c));
  assert.equal(resolveStockRukiaJ2GuardContact({...b},v,{...yes,allowBreak:true}),null);
  assert.equal(apply(v,c),null);
  assert(applyStockRukiaJ2GuardContact(v,c));assert.equal(applyStockRukiaJ2GuardContact(v,c),null);
 }
});

import {enterStockRukiaJ3,stepStockRukiaJ3} from "../core/stock-rukia-j3.mjs";
import {resolveStockRukiaJ3GuardContact,applyStockRukiaJ3GuardContact,isStockRukiaJ3GuardContact} from "../core/stock-rukia-j1-guard.mjs";
test("physical third-strike separately resolves heavy original defense, after two lighter signed blocks; rear after both empty swings",()=>{
 for(const rear of [false,true]){
  let s=create({training:true,allowChain:true,allowFinisher:true,allowJ1Guard:true,allowJ1GuardBreak:true,allowMode40J1Hp:true}),hits=[];
  const ticks=rear?60:82;
  for(let i=0;i<ticks+145;i++){
   const r=step(s,{p1:i<ticks?{right:true}:i>ticks?J:{},p2:rear?{...G,right:true}:G},{animation:s.tick%2===1});s=r.state;if(r.receipt.contact)hits.push(r.receipt);
  }
  const r=hits.at(-1),c=r.j3GuardContact;assert(isStockRukiaJ3GuardContact(c));
  assert.equal(hits.length,rear?1:3);assert(!isStockRukiaJ1GuardContact(c)&&!isStockRukiaJ2GuardContact(c));
  assert.deepEqual([c.kind,c.reason,c.hitType,c.hpAfter,c.effect.symbolId,c.effect.soundId,r.freeze],[rear?"hit":"block",rear?"rear":"front",3,rear?920:993,rear?651:554,rear?9:26,24]);
  if(!rear)assert.equal(c.energyAfter,72);
 }
});
test("third-strike exact16 stamina blocks, just below breaks with heavy defense media, distinct signed recoil and reaction",()=>{
 let a=actor(1,157),b=enterStockRukiaJ2(a,J);while(b.frame<184)b=stepStockRukiaJ2(b,{animation:true});
 let c=enterStockRukiaJ3(b,J);while(c.frame<211)c=stepStockRukiaJ3(c,{animation:true});
 const base=createStockWalk("naruto",{x:c.x+20,y:570,facing:-1});
 for(const [energy,kind,hp,fx,hold] of [[16,"block",996,554,5],[15.999,"break",988,554,42]]){
  let v=base;for(let i=0;i<4;i++)v=guard(v,G,{animation:true,hp:1000,energy,energyCooldown:24});
  const h=resolveStockRukiaJ3GuardContact(c,v,{...yes,allowBreak:true});assert(isStockRukiaJ3GuardContact(h,v));
  assert.deepEqual([h.kind,h.hpAfter,h.effect.symbolId,h.holdAnimation,h.energyAfter],[kind,hp,fx,hold,0]);
  assert.equal(resolveStockRukiaJ3GuardContact({...c},v,{...yes,allowBreak:true}),null);
  if(kind==="break")assert.deepEqual([h.breakFx.symbolId,h.breakFx.soundId,h.vectorX],[679,6,8]);
  assert.equal(applyStockRukiaJ2GuardContact(v,h),null);assert(applyStockRukiaJ3GuardContact(v,h));assert.equal(applyStockRukiaJ3GuardContact(v,h),null);
 }
});
test("rear original third-strike has actual ordinary 21-animation hurt hold, not a guard or fly reaction",()=>{
 let a=actor(1,157),b=enterStockRukiaJ2(a,J);while(b.frame<184)b=stepStockRukiaJ2(b,{animation:true});
 let c=enterStockRukiaJ3(b,J);while(c.frame<211)c=stepStockRukiaJ3(c,{animation:true});
 let v=createStockWalk("naruto",{x:c.x+20,y:570,facing:1});
 for(let i=0;i<4;i++)v=guard(v,{...G,right:true},{animation:true,hp:1000,energy:100});
 const h=resolveStockRukiaJ3GuardContact(c,v,{...yes,allowBreak:true});assert.equal(h.reason,"rear");
 const r=applyStockRukiaJ3GuardContact(v,h);assert.deepEqual([r.frame,r.hurtHold,r.actionState,r.hp,r.vecX,r.energy],[1033,21,21,920,8,100]);
});
