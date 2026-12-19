import assert from "node:assert/strict";
import test from "node:test";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {enterStockRukiaJ1,stepStockRukiaJ1,resolveStockRukiaJ1Contact} from "../core/stock-rukia-j1.mjs";
import {enterStockRukiaJ2,stepStockRukiaJ2,resolveStockRukiaJ2Contact,isStockRukiaJ2Action} from "../core/stock-rukia-j2.mjs";
import {stepStockNarutoJ1Hurt} from "../core/first-j-preview-state.mjs";

const make=()=>enterStockRukiaJ1(createStockRukiaWalk({x:374.1,y:570,facing:1}),{attack:true},{grounded:true,alive:true});
const repeat=(init,n,fn)=>{while(n-->0)init=fn(init);return init;};
const anim={animation:true};
test("J2 requires authentic owned post-F157 grant and current held J, and pays exactly one old vector",()=>{
  const early=repeat(make(),7,a=>stepStockRukiaJ1(a,anim));
  assert.equal(early.frame,156);
  assert.equal(enterStockRukiaJ2(early,{attack:true}),null);
  const grant=stepStockRukiaJ1(early,anim);
  assert.equal(grant.frame,157);
  assert.equal(enterStockRukiaJ2(grant,{attack:false}),null);
  assert.equal(enterStockRukiaJ2(grant,{attack:true,down:true}),null);
  assert.equal(enterStockRukiaJ2({...grant},{attack:true}),null);
  const expired=repeat(grant,6,a=>stepStockRukiaJ1(a,anim));
  assert.equal(enterStockRukiaJ2(expired,{attack:true}),null);
  const j2=enterStockRukiaJ2(grant,{attack:true},{constrainedX:390});
  assert(isStockRukiaJ2Action(j2));
  assert(!isStockRukiaJ2Action({...j2}));
  assert.equal(j2.x,390+grant.vecX*.5);
  assert.equal(j2.vecX,0);
  assert.equal(stepStockRukiaJ2(j2).x,j2.x);
  const rows=[];
  let action=j2;
  for(let i=0;i<22;i++){action=stepStockRukiaJ2(action,anim);rows.push(action);}
  assert.deepEqual(rows.filter(r=>r.attackActive).map(r=>r.frame),[180,181,182]);
  assert.deepEqual(rows.filter(r=>r.swingSoundId).map(r=>[r.frame,r.swingSoundId]),[[180,72]]);
  assert.deepEqual(rows.find(r=>r.frame===184).actionGrants,{attack:"砍3",skill2:"砍技2"});
  assert.equal(rows.find(r=>r.frame===194).actionState,40);
  assert.deepEqual([action.frame,action.pose,action.vecX],[1,"idle",0]);
});

function victim(source){
  const hurt=source.pose==="hurt";
  return {...source,actionState:hurt?21:0,actionLabel:hurt?"被打":"站立",
    fighterId:"naruto",actorSymbol:737,grounded:true,alive:true,cachedBodyFrame:hurt&&source.hurtAge===0?null:source.frame,
    hitGap:hurt?Math.max(0,4-source.hurtAge):0,canBeHit:!hurt||source.hurtAge>=4,
    allowLoseHP:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0,hpMax:1000};
}
for(const phase of [0,1])test(`continuous J1→J2, valid geometry and no premature contact, animation parity ${phase}`,()=>{
  let attacker=make(),target={id:"naruto",x:414.1,y:570,facing:-1,pose:"idle",frame:1,hp:1000};
  let j2=false, freeze=0,hit;
  const contacts=[];
  for(let i=0;i<50;i++){
    if(freeze&&--freeze)continue;
    const animation=i%2===phase;
    target=stepStockNarutoJ1Hurt(target,animation);
    if(!j2){
      const continuation=enterStockRukiaJ2(attacker,{attack:true});
      if(continuation){attacker=continuation;j2=true;}
    }
    attacker=j2?stepStockRukiaJ2(attacker,{animation}):stepStockRukiaJ1(attacker,{animation});
    const t=victim(target), args={attacker,victim:t,animationTick:animation,opposingPair:true,counterContact:false};
    hit=j2?resolveStockRukiaJ2Contact(args):resolveStockRukiaJ1Contact(args);
    if(!hit)continue;
    contacts.push(hit);
    if(j2){
      assert.equal(attacker.frame,181);
      assert.equal(t.frame,1040);assert.equal(t.hurtAge,9);
      assert.equal(resolveStockRukiaJ2Contact({...args,victim:{...t,hitGap:1}}),null);
      assert.equal(resolveStockRukiaJ2Contact({...args,victim:{...t,cachedBodyFrame:1039}}),null);
      assert.equal(resolveStockRukiaJ2Contact({...args,victim:{...t,x:t.x+200}}),null);
      break;
    }
    target={...target,pose:"hurt",frame:1033,hurtAge:0,hurtHold:12,hp:hit.hpAfter,vecX:hit.hurtVelocity.x};
    freeze=hit.effect.defaultFreezeCounter;
  }
  assert.deepEqual(contacts.map(h=>[h.hitVO.id,h.hpAfter]),[["k1",970],["k2",940]]);
  assert.equal(hit.hurt.initialHold,15);
  assert.equal(hit.effect.freezeMs,50);
});
