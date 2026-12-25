import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaWalk,stepStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {enterStockRukiaGroundU,enterStockRukiaGroundUFromSpawn,enterStockRukiaGroundUFromSpawnJ1,
  enterStockRukiaGroundUFromSpawnJ3,enterStockRukiaGroundUAfterAirLinks,stepStockRukiaGroundU}
  from "../core/stock-rukia-ground-u.mjs";
import {enterStockRukiaJ1FromSpawn,stepStockRukiaJ1,resolveStockRukiaJ1Contact} from "../core/stock-rukia-j1.mjs";
import {enterStockRukiaJ2,stepStockRukiaJ2,resolveStockRukiaJ2Contact} from "../core/stock-rukia-j2.mjs";
import {enterStockRukiaJ3,stepStockRukiaJ3,resolveStockRukiaJ3Contact} from "../core/stock-rukia-j3.mjs";
import {readStockRukiaGroundUMarker,readStockRukiaGroundUContact,isStockRukiaGroundUContact}
  from "../core/stock-rukia-ground-u-contact.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
import {createStockRukiaPractice,stepStockRukiaPractice} from "../core/stock-rukia-practice.mjs";
import {isStockNarutoAirUHeavyDownState} from "../core/stock-naruto-air-u-heavy-down.mjs";
import {beginStockNarutoGroundUFly,stepStockNarutoGroundUFly} from "../core/stock-naruto-ground-u-fly.mjs";

const stage=XIANSHI_STAGE;
const atBirth=Object.freeze({fighterId:"naruto",actorSymbol:737,x:stage.p2pos.x,y:stage.playerBottom,
  facing:-1,alive:true,grounded:true,frame:1,cachedBodyFrame:1,actionState:0,actionLabel:"站立",
  hp:1000,hpMax:1000,hitGap:0,canBeHit:true,allowLoseHP:true,defending:false,steel:false,hurtOverride:false,
  defenseRate:1,flatDefense:0});
function motion({x=stage.p1pos.x,far=false}={}){
  const warm=stepStockRukiaWalk(createStockRukiaWalk({x,y:stage.playerBottom,facing:1}),
    {animate:true,targetX:stage.p2pos.x}).state;
  let s=(far?enterStockRukiaGroundU:enterStockRukiaGroundUFromSpawn)(warm,{skill:true});
  assert(s);
  const rows=new Map([[s.state.frame,s]]);
  while(s.state.frame<346){
    s=stepStockRukiaGroundU(s.state,{animation:true});
    rows.set(s.state.frame,s);
  }
  return rows;
}
const run=(entry,patch={})=>readStockRukiaGroundUContact({attacker:entry.state,receipt:entry.receipt,
  victim:atBirth,animationTick:true,opposingPair:true,counterContact:false,...patch});
const near=(a,b)=>assert(Math.abs(a-b)<1e-10,`${a} should match ${b}`);

test("attached marker expands for five source frames and only F345 contacts at real Xianshi births",()=>{
  assert.equal(readStockRukiaGroundUMarker(340),null);
  assert.equal(readStockRukiaGroundUMarker(346),null);
  assert.deepEqual([341,342,343,344,345].map(f=>readStockRukiaGroundUMarker(f).width),
    [72.42565078735352,104.61471710205078,149.7148323059082,180.37228393554688,239.6846160888672]);
  const rows=motion();
  for(const f of [337,338,339,340,341,342,343,344,346])assert.equal(run(rows.get(f)),null);
  const h=run(rows.get(345));
  assert(isStockRukiaGroundUContact(h));
  assert(!isStockRukiaGroundUContact({...h}));
  assert.equal(h.sourceFrame,345);
  assert.deepEqual(h.target,{fighterId:"naruto",actorSymbol:737,x:stage.p2pos.x,y:stage.playerBottom,facing:-1,frame:1});
  for(const [a,b] of [[h.hitRect.x,623.3899559020996],[h.hitRect.y,536.55],
    [h.hitRect.width,18.54466018676754],[h.hitRect.height,10.681182861328125]])near(a,b);
  assert.deepEqual([h.hpBefore,h.hpAfter,h.rawDamage,h.hitType,h.ownerQiDelta,h.targetQiDelta],[1000,900,100,5,15,8]);
  assert.deepEqual(h.hitVO,{id:"zh1",power:100,hitType:5,hitx:10,hity:0,hurtTime:0,hurtType:1,
    isBreakDef:false,checkDirect:true});
  assert.deepEqual(h.hurtVelocity,{x:10,y:0});
  assert.deepEqual([h.effect.symbolId,h.effect.soundId,h.effect.freezeMs,h.effect.defaultFreezeCounter],[679,6,400,24]);
  assert.equal(atBirth.hp,1000);
});
test("cloned, stale and far-owned receipts cannot be used; protected or touched targets fail closed",()=>{
  const rows=motion(),a=rows.get(345);
  assert.equal(run(a,{attacker:{...a.state}}),null);
  assert.equal(run(a,{receipt:{...a.receipt}}),null);
  assert.equal(run(a,{receipt:rows.get(344).receipt}),null);
  assert.equal(run(motion({x:350.1,far:true}).get(345)),null);
  for(const patch of [{animationTick:false},{counterContact:true},{opposingPair:false}]){
    assert.equal(run(a,patch),null);
  }
  for(const bad of [{x:637.2},{y:569.85},{facing:1},{cachedBodyFrame:null},{hp:999},{hpMax:2000},
    {defending:true},{steel:true},{allowLoseHP:false},{hitGap:1},{canBeHit:false},{flatDefense:1},
    {defenseRate:.9},{frame:1034},{grounded:false}]){
    assert.equal(run(a,{victim:{...atBirth,...bad}}),null);
  }
});

test("real spawn J1 grant keeps its paid position; chained U inherits only the late authenticated contact",()=>{
  const walk=stepStockRukiaWalk(createStockRukiaWalk({x:stage.p1pos.x,y:stage.playerBottom,facing:1}),
    {animate:true,targetX:stage.p2pos.x}).state;
  let j=enterStockRukiaJ1FromSpawn(walk,{attack:true},{grounded:true,alive:true});
  assert(j);
  for(let wall=0;j.frame<157;wall++){
    const animation=wall%2===0;
    j=stepStockRukiaJ1(j,{animation});
    assert.equal(resolveStockRukiaJ1Contact({attacker:j,victim:atBirth,animationTick:animation,
      opposingPair:true,counterContact:false}),null,"the authentic J1 must miss at default births");
  }
  let u=enterStockRukiaGroundUFromSpawnJ1(j,{skill:true});
  assert(u);
  assert.deepEqual([u.state.frame,u.state.proof,u.state.grantFrame],[337,"from-spawn-j1",157]);
  assert.equal(u.state.chainOrigin,u.receipt.chainOrigin);
  near(u.state.x,387.3);
  assert.equal(u.state.chainOrigin.postSpendX,u.state.x);
  assert.equal(u.state.chainOrigin.priorX,j.x);
  while(u.state.frame<345){
    assert.equal(run(u),null,"only F345 can contact in this bounded chain");
    u=stepStockRukiaGroundU(u.state,{animation:true});
  }
  assert.equal(run(u,{receipt:motion().get(345).receipt}),null);
  assert.equal(run(u,{attacker:{...u.state,chainOrigin:{...u.state.chainOrigin}}}),null);
  assert.equal(run(u,{victim:{...atBirth,hp:970}}),null);
  const hit=run(u);
  assert(isStockRukiaGroundUContact(hit));
  assert.deepEqual([hit.proof,hit.sourceFrame,hit.hpBefore,hit.hpAfter],["from-spawn-j1",345,1000,900]);
  assert.equal(hit.chainOrigin,u.state.chainOrigin);
  near(hit.hitRect.x,623.3899559020996);
  near(hit.hitRect.width,26.610044097900392);
  near(hit.hitRect.height,10.681182861328125);
});

test("both native 60/30 phases of real spawn J1→J2→J3 miss, then owned U contacts F344 only",()=>{
  for(const parity of [0,1]){
    const walk=stepStockRukiaWalk(createStockRukiaWalk({x:stage.p1pos.x,y:stage.playerBottom,facing:1}),
      {animate:true,targetX:stage.p2pos.x}).state;
    let actor=enterStockRukiaJ1FromSpawn(walk,{attack:true},{grounded:true,alive:true});
    let wall=0;
    function advanceThrough(grant,step,contact){
      while(actor.frame<grant){
        const animation=wall++%2===parity;
        actor=step(actor,{animation});
        assert.equal(contact({attacker:actor,victim:atBirth,animationTick:animation,
          opposingPair:true,counterContact:false}),null);
      }
    }
    advanceThrough(157,stepStockRukiaJ1,resolveStockRukiaJ1Contact);
    near(actor.x,387.3);
    actor=enterStockRukiaJ2(actor,{attack:true});
    assert(actor);
    advanceThrough(184,stepStockRukiaJ2,resolveStockRukiaJ2Contact);
    near(actor.x,406.5);
    actor=enterStockRukiaJ3(actor,{attack:true});
    assert(actor);
    advanceThrough(223,stepStockRukiaJ3,resolveStockRukiaJ3Contact);
    near(actor.x,439.5);
    let u=enterStockRukiaGroundUFromSpawnJ3(actor,{skill:true},{animation:wall++%2===parity});
    assert(u);
    assert.equal(u.state.chainOrigin.firstOverlapFrame,344);
    assert.equal(u.state.chainOrigin,u.receipt.chainOrigin);
    while(u.state.frame<344){
      assert.equal(run(u),null);
      u=stepStockRukiaGroundU(u.state,{animation:wall++%2===parity});
    }
    const h=run(u);
    assert(isStockRukiaGroundUContact(h));
    assert.equal(h.chainOrigin,u.state.chainOrigin);
    assert.deepEqual([h.proof,h.sourceFrame,h.hpBefore,h.hpAfter],["from-spawn-j3",344,1000,900]);
    near(h.hitRect.x,623.3899559020996);
    near(h.hitRect.width,24.082328033447425);
    near(h.hitRect.height,10.681182861328125);
    assert.equal(run(u,{receipt:motion().get(344).receipt}),null);
    const following=stepStockRukiaGroundU(u.state,{animation:true});
    assert.equal(run(following),null,"later overlapping F345 is outside the first-contact proof");
  }
});

test("real Air J→Air U recovery authorizes one F342 ground U and the ordinary bounce, both parities",()=>{
  for(const parity of [0,1]){
    let s=createStockRukiaPractice({allowAirJ:true,allowAirJContact:true,
      allowAirU:true,allowAirUContact:true,allowAirLinks:true,allowGroundU:true}),world=0;
    const anim=()=>world++%2===parity;
    const poll=(held={})=>{s=stepStockRukiaPractice(s,held,{animation:anim()}).state;};
    const until=(predicate,held)=>{
      for(let i=0;i<500&&!predicate(s);i++)poll(held);
      assert(predicate(s));
    };
    const jump=y=>{
      poll({jump:true});
      until(s=>s.mode==="jump"&&s.actor.inAir&&s.actor.y<=y);
    };
    jump(465);poll({attack:true});until(s=>s.mode==="walk"&&s.actor.pose==="idle");
    until(s=>s.actor.x>=605.1-1e-9,{right:true});poll();
    jump(548.25);poll({attack:true});
    until(s=>s.target.hp===960);
    until(s=>s.mode==="walk"&&s.actor.pose==="idle"&&s.target.pose==="idle"&&s.target.cachedBodyFrame===1);
    until(s=>s.actor.x<=563.1+1e-9,{left:true});poll();
    until(s=>s.actor.facing===1);
    jump(548.25);poll({skill:true});
    until(s=>s.target.hp===840);
    until(s=>s.mode==="walk"&&s.actor.pose==="idle"&&s.target.phase==="idle"&&!s.target.justHurtResume);
    const {actor,target}=s;
    assert(isStockNarutoAirUHeavyDownState(target));
    assert.deepEqual([actor.x,actor.y,actor.facing,target.x,target.y,target.facing,s.qi,s.targetQi],
      [546.35,570,1,659.35,570,-1,26.8,12.8]);
    let u=enterStockRukiaGroundUAfterAirLinks(actor,{skill:true},{target,qi:s.qi,animation:anim()});
    assert(u);
    assert.equal(u.state.linkOrigin,u.receipt.linkOrigin);
    assert.equal(u.state.linkOrigin.target,target);
    const compatibleTarget={...atBirth,x:target.x,hp:target.hp};
    const inspect=options=>run(u,{victim:compatibleTarget,victimOwner:target,...options});
    while(u.state.frame<342){
      assert.equal(inspect(),null);
      u=stepStockRukiaGroundU(u.state,{animation:anim()});
    }
    assert.equal(inspect({victimOwner:null}),null);
    assert.equal(inspect({victimOwner:{...target}}),null);
    assert.equal(inspect({receipt:motion().get(342).receipt}),null);
    assert.equal(inspect({victim:{...compatibleTarget,x:659.36}}),null);
    const hit=inspect();
    assert(isStockRukiaGroundUContact(hit));
    assert.deepEqual([hit.proof,hit.sourceFrame,hit.hpBefore,hit.hpAfter],["after-air-links",342,840,740]);
    assert.equal(hit.linkOrigin.target,target);
    near(hit.hitRect.x,645.6399559020996);
    near(hit.hitRect.width,26.610044097900413);
    assert.deepEqual(hit.hurtVelocity,{x:10,y:0});
    u=stepStockRukiaGroundU(u.state,{animation:true});
    assert.equal(inspect(),null);

    // Pass the exact same legit contact into the already-covered living fly
    // owner; starting further east does not turn source Y=0 into heavy down.
    let f=beginStockNarutoGroundUFly(compatibleTarget,hit);
    assert(f);
    const cues=[];
    let minY=f.state.y,maxX=f.state.x;
    for(let n=0;n<180&&f.state.phase!=="idle";n++){
      f=stepStockNarutoGroundUFly(f.state,{animation:n%2===parity});
      minY=Math.min(minY,f.state.y);maxX=Math.max(maxX,f.state.x);
      cues.push(...f.receipt.events);
    }
    assert.equal(f.state.phase,"idle");
    assert.equal(f.state.hp,740);
    assert.deepEqual(cues.map(e=>e.type),["fly","fly-land","normal-bounce","normal-floor",
      "normal-down","low-floor","get-up","idle"]);
    assert.equal(cues.find(e=>e.type==="normal-bounce").vecY,-3);
    assert(minY>stage.floors[1].y&&maxX<stage.right-10);
  }
});
import {enterStockRukiaPracticeGroundU} from "../core/stock-rukia-ground-u.mjs";
import {readStockRukiaPracticeGroundUContact} from "../core/stock-rukia-ground-u-contact.mjs";
test("original low-HP neutral U cannot be granted by a fake mode number, living-zero flag or copied receipt",()=>{
 const walk=stepStockRukiaWalk(createStockRukiaWalk({x:500,y:stage.playerBottom,facing:1}),{animate:true,targetX:stage.p2pos.x}).state;
 let r=enterStockRukiaPracticeGroundU(walk,{skill:true});
 while(r.state.frame<343)r=stepStockRukiaGroundU(r.state,{animation:true});
 for(const hp of [0,10,100])assert.equal(readStockRukiaPracticeGroundUContact({attacker:r.state,receipt:r.receipt,victim:{...atBirth,hp},animationTick:true,opposingPair:true,counterContact:false,mode:40,trainingLivingZero:true}),null);
 const high=readStockRukiaPracticeGroundUContact({attacker:r.state,receipt:r.receipt,victim:atBirth,animationTick:true,opposingPair:true,counterContact:false});assert(high);
 assert(!isStockRukiaGroundUContact({...high,trainingLivingZero:true,hpAfter:0}));
});
import {createStockWalk} from "../core/stock-walk.mjs";
import {stepStockNarutoPracticeGuard,applyStockNarutoGroundUGuard} from "../core/stock-rukia-j1-guard.mjs";
import {resolveStockRukiaGroundUGuardContact,isStockRukiaGroundUGuardContact} from "../core/stock-rukia-ground-u-contact.mjs";
test("signed original Type5 U exactly20 stamina guard, just below break, rear true fly and fake receipts refuse",()=>{
 const walk=stepStockRukiaWalk(createStockRukiaWalk({x:500,y:stage.playerBottom,facing:1}),{animate:true,targetX:540}).state;
 let r=enterStockRukiaPracticeGroundU(walk,{skill:true});while(r.state.frame<341)r=stepStockRukiaGroundU(r.state,{animation:true});
 function guarded(energy,rear=false){
  let v=createStockWalk("naruto",{x:540,y:570,facing:rear?1:-1});
  for(let i=0;i<4;i++)v=stepStockNarutoPracticeGuard(v,{down:true,...(rear?{right:true}:{})},{animation:true,hp:1000,energy,energyCooldown:24});return v;
 }
 const args=v=>({attacker:r.state,receipt:r.receipt,victim:v,animationTick:true,opposingPair:true,counterContact:false,allowBreak:true});
 for(const [energy,hp,kind,gap,hold] of [[20,995,"block",8,10],[19.999,985,"break",10,42]]){
  const v=guarded(energy),c=resolveStockRukiaGroundUGuardContact(args(v));assert(isStockRukiaGroundUGuardContact(c,v));
  assert.deepEqual([c.kind,c.hpAfter,c.energyAfter,c.effect.symbolId,c.effect.soundId,c.hitGap,c.holdAnimation],[kind,hp,0,663,26,gap,hold]);
  assert.equal(beginStockNarutoGroundUFly(v,c),null);
  if(kind==="break")assert.deepEqual([c.breakFx.symbolId,c.breakFx.soundId,c.breakFx.freezeMs],[679,6,500]);
  else{assert(applyStockNarutoGroundUGuard(v,c));assert.equal(applyStockNarutoGroundUGuard(v,c),null);}
  assert.equal(resolveStockRukiaGroundUGuardContact(args({...v})),null);
  assert(!isStockRukiaGroundUGuardContact({...c},v));
 }
 const rear=guarded(100,true),hit=resolveStockRukiaGroundUGuardContact(args(rear));assert.deepEqual([hit.kind,hit.reason,hit.hpAfter,hit.effect.symbolId],["hit","rear",900,679]);
 const fly=beginStockNarutoGroundUFly(rear,hit);assert(fly&&fly.state.actionState===22&&fly.state.frame===1033);
 assert.equal(beginStockNarutoGroundUFly(rear,hit),null);
});
