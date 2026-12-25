import assert from "node:assert/strict";
import test from "node:test";
import {createStockRukiaGuard,stepStockRukiaGuard,isStockRukiaGuardReceipt,enterStockRukiaGuardPose,stepStockRukiaGuardPose,enterStockGuardNarutoJ1,stepStockGuardNarutoJ1,resolveStockRukiaGuardPoseContact} from "../core/stock-rukia-guard.mjs";

function setup(range="near",freshIdle=false){
  let state=createStockRukiaGuard({range,freshIdle});const rows=[];
  return {state:()=>state,rows,step(buttons={}){
    const next=stepStockRukiaGuard(state,buttons,{animation:state.tick%2===0});
    assert(isStockRukiaGuardReceipt(next.receipt));
    state=next.state;rows.push(next.receipt);return next.receipt;
  }};
}
test("warm held F833 front guard blocks authored Naruto F132 once with exact chip, stamina and hitstop",()=>{
  const {state,rows,step}=setup();
  for(let i=0;i<12;i++)step({down:true});
  assert.equal(state().target.frame,833);
  assert.equal(state().target.defenseActive,true);
  step({down:true,attack:true});
  for(let i=0;i<16;i++)step({down:true});
  const index=rows.findIndex(r=>r.contact),r=rows[index];
  assert.equal(rows.filter(r=>r.contact).length,1);
  assert.deepEqual([r.attackerFrame,r.targetFrame,r.targetHp,r.targetEnergy,r.swingSoundId],[132,833,999,96,58]);
  assert(r.contact.hitRect.width>0&&r.contact.hitRect.height>0);
  assert.deepEqual([r.contact.guardFx.soundId,r.contact.guardFx.symbolId,r.contact.recoilX,r.hitGap],[14,571,-2,4]);
  assert.deepEqual(rows.slice(index,index+4).map(q=>[q.worldRan,q.freeze]),[[true,3],[false,2],[false,1],[true,0]]);
  for(let i=0;i<26;i++)step({});
  const release=rows.findIndex(q=>q.events.some(e=>e.type==="guard-recovery"));
  assert.equal(rows[release].targetFrame,836);
  assert.equal(rows[release].defenseActive,true);
  const idle=rows.findIndex((q,i)=>i>release&&q.events.some(e=>e.type==="guard-idle"));
  assert.equal(idle-release,4);
  assert.equal(state().target.frame,1);
  assert.equal(state().target.hp,999);
});

test("normal startup needs second animation; fresh grace is immediate; far and unguarded never get block credit",()=>{
  const steady=setup();steady.step({down:true});
  assert.equal(steady.state().target.frame,831);
  assert.equal(steady.state().target.defenseActive,false);
  steady.step({down:true});steady.step({down:true});
  assert.equal(steady.state().target.frame,832);
  assert.equal(steady.state().target.defenseActive,true);
  const fresh=setup("near",true);fresh.step({down:true});
  assert.equal(fresh.state().target.defenseActive,true);
  for(const [range,down] of [["far",true],["near",false]]){
    const {rows,step}=setup(range);
    for(let i=0;i<12;i++)step({down});
    step({down,attack:true});
    for(let i=0;i<28;i++)step({down});
    assert(rows.some(r=>r.swingSoundId===58));
    assert(!rows.some(r=>r.contact||r.targetHp!==1000||r.targetEnergy!==100));
  }
});

import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {createStockWalk} from "../core/stock-walk.mjs";
test("zero HP guard cannot gain Mode40 admission from a caller's forged boolean",()=>{
  for(const hp of [0,1,2]){
    const walk=createStockRukiaWalk({x:374.1,y:570,facing:1});
    let victim=enterStockRukiaGuardPose(walk,{hp,energy:100});
    for(let i=0;i<12;i++)victim=stepStockRukiaGuardPose(victim,{animation:i%2===0,down:true}).state;
    let attacker=enterStockGuardNarutoJ1({...createStockWalk("naruto",{x:420.1,y:570,facing:-1}),alive:true,inAir:false,actionState:0});
    let hit=null;
    for(let i=0;i<30&&!hit&&attacker.pose==="attack";i++){
      attacker=stepStockGuardNarutoJ1(attacker,{animation:i%2===0});
      hit=resolveStockRukiaGuardPoseContact(attacker,victim,{animation:i%2===0,down:true,training:true});
    }
    if(hp<=1)assert.equal(hit,null);else assert.equal(hit?.hpAfter,1);
  }
});
import {isStockRukiaGuardPoseContact,applyStockRukiaGuardPoseContact} from "../core/stock-rukia-guard.mjs";
function incoming({facing=1,energy=100,x=374.1,attackerX=420.1}={}){
  let victim=enterStockRukiaGuardPose(createStockRukiaWalk({x,y:570,facing}),{hp:1000,energy,energyCooldown:24});
  for(let i=0;i<12;i++)victim=stepStockRukiaGuardPose(victim,{animation:i%2===0,down:true}).state;
  let attacker=enterStockGuardNarutoJ1({...createStockWalk("naruto",{x:attackerX,y:570,facing:-1}),alive:true,inAir:false,actionState:0});
  for(let i=0;i<30&&attacker.frame<132;i++)attacker=stepStockGuardNarutoJ1(attacker,{animation:i%2===0});
  return {victim,attacker};
}
test("signed physical first-form rear hit and stamina threshold: 4 blocks, 3.999 breaks",()=>{
  for(const [facing,energy,kind,hp,velocity] of [[1,4,"block",999,-2],[1,3.999,"break",997,-5],[-1,0,"hit",980,-2]]){
    const {victim,attacker}=incoming({facing,energy});
    const c=resolveStockRukiaGuardPoseContact(attacker,victim,{animation:true});
    assert(isStockRukiaGuardPoseContact(c));assert(!isStockRukiaGuardPoseContact({...c}));
    assert.deepEqual([c.kind,c.hpAfter,c.targetActor,c.hurtVelocity.x],[kind,hp,499,velocity]);
    if(kind==="break")assert.deepEqual([c.energyAfter,c.holdAnimation,c.breakFx.symbolId,c.breakFx.soundId],[0,42,679,6]);
    const result=applyStockRukiaGuardPoseContact(victim,c);
    if(kind==="block"){assert.equal(result.energy,0);assert.equal(result.hp,999);assert.equal(applyStockRukiaGuardPoseContact(victim,c),null);}
    else assert.equal(result,null);
    assert.equal(resolveStockRukiaGuardPoseContact({...attacker},victim,{animation:true}),null);
    assert.equal(resolveStockRukiaGuardPoseContact(attacker,{...victim},{animation:true}),null);
    assert.equal(resolveStockRukiaGuardPoseContact(attacker,victim,{animation:false}),null);
  }
});
test("signed first-form far guard has no phantom rear hit or break",()=>{
 const {victim,attacker}=incoming({energy:0,attackerX:650});
 assert.equal(resolveStockRukiaGuardPoseContact(attacker,victim,{animation:true}),null);
});
