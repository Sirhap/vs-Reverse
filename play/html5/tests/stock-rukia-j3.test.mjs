import assert from "node:assert/strict";
import test from "node:test";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {enterStockRukiaJ1,stepStockRukiaJ1} from "../core/stock-rukia-j1.mjs";
import {enterStockRukiaJ2,stepStockRukiaJ2} from "../core/stock-rukia-j2.mjs";
import {enterStockRukiaJ3,stepStockRukiaJ3,isStockRukiaJ3Action} from "../core/stock-rukia-j3.mjs";

const held={attack:true},anim={animation:true};
const step=(x,n,fn)=>{while(n-->0)x=fn(x,anim);return x;};
function j2(facing=1){
  const begin=enterStockRukiaJ1(createStockRukiaWalk({x:374.1,y:570,facing}),held,{grounded:true,alive:true});
  return enterStockRukiaJ2(step(begin,8,stepStockRukiaJ1),held);
}
test("J3 demands current held neutral and genuine F184 grant, not early, copied or expired",()=>{
  const early=step(j2(),5,stepStockRukiaJ2), ready=stepStockRukiaJ2(early,anim);
  assert.equal(early.frame,183);
  assert.equal(ready.frame,184);
  assert.equal(enterStockRukiaJ3(early,held),null);
  assert.equal(enterStockRukiaJ3(ready,{attack:false}),null);
  assert.equal(enterStockRukiaJ3(ready,{attack:true,jump:true}),null);
  assert.equal(enterStockRukiaJ3({...ready},held),null);
  assert.equal(enterStockRukiaJ3(ready,held,{preempted:true}),null);
  assert.equal(enterStockRukiaJ3(step(ready,10,stepStockRukiaJ2),held),null);
  const chain=enterStockRukiaJ3(ready,held,{constrainedX:400});
  assert(isStockRukiaJ3Action(chain));
  assert(!isStockRukiaJ3Action({...chain}));
  assert.equal(chain.x,400+ready.vecX*.5);
  assert.equal(chain.chainEntrySpend,ready.vecX*.5);
  assert.equal(stepStockRukiaJ3(chain).x,chain.x);
});
test("J3 motion preserves signed direction and two authored cue IDs exactly once, with no J4 grant",()=>{
  for(const facing of [-1,1]){
    let j3=enterStockRukiaJ3(step(j2(facing),6,stepStockRukiaJ2),held);
    assert.equal(j3.frame,204);
    assert.equal(stepStockRukiaJ3(j3,{animation:true,worldRan:false}),j3);
    const rows=[];
    for(let i=205;i<=240;i++){
      j3=stepStockRukiaJ3(j3,anim);rows.push(j3);
      assert(!j3.actionGrants.attack);
    }
    const at=frame=>rows.find(row=>row.frame===frame);
    assert.deepEqual(rows.filter(r=>r.swingSoundIds.length).map(r=>[r.frame,...r.swingSoundIds]),[[211,142,143]]);
    assert.deepEqual(rows.filter(r=>r.attackMarker).map(r=>r.frame),[211,212,213]);
    assert.equal(at(211).vecX,facing*12);
    assert(Math.abs(at(212).x-at(211).x-facing*6)<1e-10);
    assert.equal(at(216).actionGrants.skill1,"砍技1");
    assert.equal(at(223).actionGrants.zhao1,"招1");
    assert.deepEqual([at(236).actionState,Object.keys(at(236).actionGrants).length],[40,0]);
    assert.deepEqual([j3.pose,j3.frame,j3.actionState,j3.vecX],["idle",1,0,0]);
  }
});

import {resolveStockRukiaJ1Contact} from "../core/stock-rukia-j1.mjs";
import {resolveStockRukiaJ2Contact} from "../core/stock-rukia-j2.mjs";
import {resolveStockRukiaJ3Contact,isStockRukiaJ3Contact} from "../core/stock-rukia-j3.mjs";
import {stepStockNarutoJ1Hurt} from "../core/first-j-preview-state.mjs";

function warmTarget(t){
  const hurt=t.pose==="hurt";
  return {...t,fighterId:"naruto",actorSymbol:737,grounded:true,alive:true,
    cachedBodyFrame:hurt&&t.hurtAge===0?null:t.frame,canBeHit:!hurt||t.hurtAge>=4,
    hitGap:hurt?Math.max(0,4-t.hurtAge):0,allowLoseHP:true,actionState:hurt?21:0,actionLabel:hurt?"被打":"站立",
    defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,hpMax:1000};
}
function run(parity,gap){
  let a=enterStockRukiaJ1(createStockRukiaWalk({x:374.1,y:570,facing:1}),held,{grounded:true,alive:true});
  let t={id:"naruto",x:374.1+gap,y:570,facing:-1,frame:1,pose:"idle",hp:1000};
  let stage=1,freeze=0;
  const hits=[],rows=[];
  const stepper=[null,stepStockRukiaJ1,stepStockRukiaJ2,stepStockRukiaJ3];
  const resolver=[null,resolveStockRukiaJ1Contact,resolveStockRukiaJ2Contact,resolveStockRukiaJ3Contact];
  for(let i=0;i<130;i++){
    if(freeze&&--freeze)continue;
    const animation=i%2===parity;
    t=stepStockNarutoJ1Hurt(t,animation);
    const next=stage===1?enterStockRukiaJ2(a,held):stage===2?enterStockRukiaJ3(a,held):null;
    if(next){a=next;stage++;}
    a=stepper[stage](a,{animation});
    const victim=warmTarget(t);
    const args={attacker:a,victim,animationTick:animation,opposingPair:true,counterContact:false};
    const contact=resolver[stage](args);
    if(stage===3&&animation)rows.push({a,t,victim,args,contact});
    if(contact){
      hits.push(contact);
      t={...t,pose:"hurt",frame:1033,hurtAge:0,hurtHold:contact.hurt?.initialHold??12,
        hp:contact.hpAfter,vecX:contact.hurtVelocity.x};
      freeze=contact.effect.defaultFreezeCounter;
    }
    if(a.pose==="idle")break;
  }
  return {hits,rows};
}

for(const parity of [0,1])test(`fixed near gap40 genuine J3 F212 does 80, parity ${parity}; F211 and far do not`,()=>{
  const near=run(parity,40);
  assert.deepEqual(near.hits.map(h=>[h.hitVO.id,h.hpAfter]),[["k1",970],["k2",940],["k3",860]]);
  const wind=near.rows.find(r=>r.a.frame===211), active=near.rows.find(r=>r.a.frame===212);
  assert.equal(wind.contact,null);
  const {contact,args}=active;
  assert(isStockRukiaJ3Contact(contact));assert(!isStockRukiaJ3Contact({...contact}));
  assert.deepEqual([contact.attackerFrame,contact.victimFrame,active.victim.hurtAge],[212,1040,11]);
  assert(Math.abs(contact.hitRect.width-9.299756622314533)<1e-9);
  assert.deepEqual([contact.hurtVelocity.x,contact.hurt.initialHold,contact.hurt.resumeCallback,contact.hurt.gap],[8,21,22,4]);
  assert.deepEqual([contact.effect.symbolId,contact.effect.soundId,contact.effect.defaultFreezeCounter],[651,9,24]);
  for(const patch of [{hitGap:1},{cachedBodyFrame:null},{frame:1033,cachedBodyFrame:1033},
    {hp:80},{defending:true},{steel:true},{hurtOverride:true}]){
    assert.equal(resolveStockRukiaJ3Contact({...args,victim:{...args.victim,...patch}}),null);
  }
  assert.equal(resolveStockRukiaJ3Contact({...args,attacker:{...args.attacker}}),null);
  assert.equal(resolveStockRukiaJ3Contact({...args,counterContact:true}),null);
  assert.equal(resolveStockRukiaJ3Contact({...args,animationTick:false}),null);
  assert.deepEqual(run(parity,263).hits,[]);
});
