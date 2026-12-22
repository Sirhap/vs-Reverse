import test from "node:test";
import assert from "node:assert/strict";
import {createRukiaDownJClock} from "../core/stock-rukia-down-j-clock.mjs";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {enterStockRukiaDownJ,stepStockRukiaDownJ,resolveStockRukiaDownJContact,isStockRukiaDownJContact,
  beginStockNarutoDownJHurt,stepStockNarutoDownJHurt,readStockRukiaDownJBody,applyStockRukiaDownJWallRecoil} from "../core/stock-rukia-down-j.mjs";
import {createStockRukiaNarutoPractice,stepStockRukiaNarutoPractice} from "../core/stock-rukia-naruto-practice.mjs";
const SJ={down:true,attack:true},J={attack:true},y=570;
const target=(x=637.1)=>({id:"naruto",fighterId:"naruto",actorSymbol:737,hp:1000,hpMax:1000,x,y,facing:-1,
  frame:1,cachedBodyFrame:1,pose:"idle",actionState:0,actionLabel:"站立",grounded:true,alive:true,inAir:false,
  hitGap:0,canBeHit:true,allowLoseHP:true,defending:false,steel:false,hurtOverride:false,defenseRate:1,flatDefense:0});
const walk=(facing=1)=>createStockRukiaWalk({x:374.1,y,facing});
function move(v=target(),facing=1){
  const rows=new Map(),e=enterStockRukiaDownJ(walk(facing),SJ,{qi:4});
  rows.set(251,e);
  for(let prior=e;prior.state.frame<280;){
    prior=stepStockRukiaDownJ(prior.state,{animation:true,target:v});
    rows.set(prior.state.frame,prior);
  }
  return rows;
}
const resolve=(attacker,victim,more={})=>resolveStockRukiaDownJContact({attacker,victim,opposingPair:true,counterContact:false,animationTick:true,...more});
test("signed aim, exact hidden bodies and source grants, not a moving attack box at F257",()=>{
  assert.equal(enterStockRukiaDownJ({...walk()},SJ),null);
  for(const h of [J,{down:true},{...SJ,up:true}])assert.equal(enterStockRukiaDownJ(walk(),h),null);
  const rows=move(),events=[...rows.values()].flatMap(p=>p.receipt.events);
  assert.deepEqual(events.filter(e=>e.type==="swing").map(e=>[e.frame,e.soundId]),[[254,152],[262,82]]);
  assert.deepEqual(events.filter(e=>e.type==="qi").map(e=>[e.frame,e.before,e.after]),[[252,4,14]]);
  assert.deepEqual(events.filter(e=>e.type==="down-j-slow").map(e=>[e.ratio,e.durationMs]),[[1.5,500]]);
  assert.equal(events.find(e=>e.type==="down-j-shine").color,2679032);
  for(const [f,p] of rows)assert.equal(Boolean(readStockRukiaDownJBody(p.state)),!(f>=257&&f<=261));
  assert.deepEqual([rows.get(260).state.x,rows.get(261).state.x,rows.get(261).state.facing],[374.1,667.1,-1]);
  assert.deepEqual(rows.get(270).state.actionGrants,{zhao3:"招3",bisha:"必杀"});
  assert.deepEqual(rows.get(276).state.actionGrants,{});
  assert.equal(stepStockRukiaDownJ(rows.get(280).state,{animation:true}).state.frame,1);
});
test("moveToTarget reflects only strictly inside the two edge bands and turns toward the live opponent",()=>{
  for(const [x,face,expected,f] of [[29,-1,59,-1],[30,-1,0,1],[970,1,1000,-1],[971,1,941,1],[400,-1,370,1]]){
    const p=move(target(x),face).get(261).state;
    assert.deepEqual([p.x,p.y,p.facing],[expected,y,f]);
  }
});
test("real 266–267 kj1: nonlethal clean hit only; 60 damage, raw -5 versus actual ground -11; ordinary airborne recovery",()=>{
  const v=target(),moves=move(v),a=moves.get(266).state,h=resolve(a,v);
  assert(isStockRukiaDownJContact(h));assert(!isStockRukiaDownJContact({...h}));
  assert.deepEqual([h.sourceFrame,h.hitVO.id,h.hitVO.hitType,h.hitVO.hurtType,h.hitVO.hity,h.hpAfter,h.targetQiDelta],
    [266,"kj1",5,0,-5,940,4.8]);
  assert(Math.abs(h.ownerQiDelta-10.2)<1e-12);
  assert.deepEqual(h.hurtVelocity,{x:-4,y:-11});
  assert.deepEqual([h.effect.symbolId,h.effect.soundId,h.effect.defaultFreezeCounter],[679,6,24]);
  for(const f of [265,268])assert.equal(resolve(moves.get(f).state,v),null);
  assert(resolve(moves.get(267).state,v));
  for(const bad of [{hp:60},{hitGap:1},{cachedBodyFrame:null},{defending:true},{inAir:true},{x:250}])assert.equal(resolve(a,{...v,...bad}),null);
  assert.equal(resolve({...a},v),null);assert.equal(resolve(a,v,{counterContact:true}),null);
  assert.equal(beginStockNarutoDownJHurt({...v,x:v.x+1},h),null);
  let w=beginStockNarutoDownJHurt(v,h);assert.equal(beginStockNarutoDownJHurt(v,h),null);
  assert.equal(w.state.actionState,21);assert.deepEqual(w.receipt.events.map(e=>[e.type,e.soundId,e.probability]),[["hurt-voice",1,.5]]);
  assert.equal(stepStockNarutoDownJHurt(w.state,{worldRan:false,animation:true}).state,w.state);
  let minY=y,rows=[];
  for(let i=0;i<130&&w.state.phase!=="idle";i++){
    w=stepStockNarutoDownJHurt(w.state,{animation:i%2===0});rows.push(w);minY=Math.min(minY,w.state.y);
  }
  assert.deepEqual([rows[0].state.x,rows[0].state.y,rows[0].state.frame,rows[0].state.hitGap],[635.1,564.5,1034,3]);
  assert.deepEqual([rows[36].state.frame,rows[36].state.actionState,rows[36].state.childFrame],[69,0,2]);
  assert(rows.slice(0,36).every(r=>r.state.phase==="hurt"));assert(minY<510);assert.equal(w.state.y,y);
  assert(rows.some(r=>r.receipt.events.some(e=>e.type==="land"&&e.effectId===196&&e.soundId===17)));
  assert(!rows.some(r=>[1046,1051,1061,1070].includes(r.state.frame)));
  assert.deepEqual([w.state.frame,w.state.hp],[1,940]);
});
test("normal match accepts standing or existing guard and genuine J3 F216; does not spend its grant in J1/J2",()=>{
  for(const start of ["stand","guard","chain"]){
    let s=createStockRukiaNarutoPractice({training:true,allowGuard:true,allowDownJ:true,allowChain:true,allowFinisher:true}),rows=[];
    function go(p1){const n=stepStockRukiaNarutoPractice(s,{p1},{animation:s.tick%2===0});s=n.state;rows.push(n.receipt);}
    if(start==="guard"){for(let i=0;i<12;i++)go({down:true});assert.equal(s.p1Mode,"guard");}
    if(start==="chain"){go(J);while(s.tick<180&&s.p1Mode!=="j3")go(J);assert.equal(s.p1Mode,"j3");}
    for(let n=0;n<80&&s.p1Mode!=="down-j";n++)go(SJ);
    assert.equal(s.p1Mode,"down-j");
    const e=rows.at(-1).events.find(e=>e.type==="down-j-request");
    if(start==="chain")assert.equal(e.grantFrame,216);
    for(let n=0;n<250&&(s.p1Mode!=="walk"||s.p2Mode!=="idle");n++)go({});
    const hit=rows.find(r=>r.downJContact);assert(hit);
    assert.deepEqual([hit.p1.mode,hit.p2.mode,hit.p2.hp,hit.freeze],["down-j","down-j-hurt",940,24]);
    assert.equal(rows.filter(r=>r.downJContact).length,1);
    assert.equal(s.p2Mode,"idle");
  }
});

test("horizontal is not a skill1 veto: idle attacks except at catch range; active walking grants defense before skill1",()=>{
  const chord={...SJ,right:true};
  assert(enterStockRukiaDownJ(walk(),chord,{target:target()}));
  assert.equal(enterStockRukiaDownJ(walk(),chord,{target:target(385)}),null);
  let s=createStockRukiaNarutoPractice({training:true,allowGuard:true,allowDownJ:true});
  function go(p1){const n=stepStockRukiaNarutoPractice(s,{p1},{animation:s.tick%2===0});s=n.state;return n.receipt;}
  for(let n=0;n<9;n++)go({right:true});
  assert.equal(s.p1.pose,"walk");const before=s.p1.x;
  const first=go(chord);assert.equal(first.p1.mode,"guard");assert.equal(first.p1.x,before+3);
  const next=go(chord);assert.equal(next.p1.mode,"down-j");assert.equal(next.p1.x,before+6);
  assert.equal(next.events.find(e=>e.type==="down-j-request").from,"guard");
  assert.equal(go({}).p1.x,before+6);
});

test("through both native clocks a J3-hit target is still recoiling at F261; F266 uses that real F1040 body",()=>{
  for(const parity of [0,1]){
    const clock=createRukiaDownJClock();let s=createStockRukiaNarutoPractice({training:true,allowDownJ:true,allowChain:true,allowFinisher:true});
    let entered=false,warped=false,hit=false,restored=false;
    const receipts=[];
    for(let t=0;t<400;t++){
      const timing=clock.step(t%2===parity,s.freeze<=1),prior=s;
      const keys=t<75?{right:true}:t===75?{}:entered?{}:s.p1Mode==="j3"?{...SJ,left:true}:J;
      const n=stepStockRukiaNarutoPractice(s,{p1:keys},timing);s=n.state;
      receipts.push(n.receipt);
      for(const e of n.receipt.events){
        if(e.type==="down-j-request"){entered=true;assert.equal(e.grantFrame,216);}
        if(e.type==="down-j-slow")clock.trigger();
        if(e.type==="down-j-warp"){
          warped=true;assert.equal(timing.speedPlus,1/3);
          assert.equal(s.p1.x,prior.p2.x+30); // P1 animation runs before P2's physics this wall.
          assert(Math.abs(s.p2.x-prior.p2.x-prior.p2.vecX/3)<1e-9);
          assert(s.p2.hurtAge>0);assert.equal(s.p2.frame,1040);
        }
      }
      if(n.receipt.downJContact){
        hit=true;const c=n.receipt.downJContact;
        assert.deepEqual([c.sourceFrame,c.victimFrame,c.hpBefore,c.hpAfter,c.hurtVelocity.y],[266,1040,860,800,-11]);
        assert.equal(c.target.x,s.p2.x);assert.equal(s.freeze,24);
      }
      if(entered&&hit&&s.p2Mode==="idle"&&s.p2Hp===1000){restored=true;break;}
    }
    const i=receipts.findIndex(r=>r.downJContact);
    assert(receipts.slice(i+1,i+24).every(r=>!r.worldRan&&r.p2.y===y&&r.p2.frame===1033));
    assert(warped&&restored);assert.equal(s.p2.facing,1); // Standing again, facing the opponent now behind him.
  }
});
test("actual wall contact recoils the owner; close buffered horizontal throw is not presented as skill1",()=>{
  const v={...target(990),isTouchSide:true},p=move(v).get(266).state,c=resolve(p,v);
  assert(c);const recoiled=applyStockRukiaDownJWallRecoil(p,c);
  assert.equal(recoiled.vec2X,-5.6);
  assert.equal(stepStockRukiaDownJ(recoiled,{speedPlus:.5}).state.x,p.x-2.8);
  let s=createStockRukiaNarutoPractice({training:true,allowGuard:true,allowDownJ:true});
  const go=(p1)=>{s=stepStockRukiaNarutoPractice(s,{p1},{animation:s.tick%2===0}).state;};
  for(let i=0;i<84;i++)go({right:true});go({});
  assert.equal(s.p2.x-s.p1.x,11);const x=s.p1.x;
  for(let i=0;i<14;i++){go({...SJ,right:true});assert.equal(s.p1Mode,"walk");assert.equal(s.p1.x,x);}
});
