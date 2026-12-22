import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaNarutoPractice as create,stepStockRukiaNarutoPractice as step} from "../core/stock-rukia-naruto-practice.mjs";
import {isStockRukiaJ1GuardContact} from "../core/stock-rukia-j1-guard.mjs";
const G={down:true},J={attack:true};
function lab(options={}){
  let s=create({training:true,allowChain:true,allowJ1Guard:true,allowJ1GuardBreak:true,...options});
  const hits=[];
  return {get s(){return s},hits,go(p1={},p2=G){
    const n=step(s,{p1,p2},{animation:s.tick%2===1});s=n.state;
    if(n.receipt.j1GuardContact)hits.push(n.receipt);return n.receipt;
  }};
}
function strikeSeventeen(q){
  for(let i=0;i<82;i++)q.go({right:true});
  q.go();for(let i=0;i<850&&q.hits.length<17;i++)q.go(q.s.p1Mode==="walk"&&!q.s.p1J?J:{});
  return q.hits[16];
}
test("100 real starting stamina: sixteen regular front blocks then seventeenth J1 breaks #737, no cheats, passive regen or training restores of stamina",()=>{
  const q=lab(),r=strikeSeventeen(q);assert(r);assert.equal(q.hits.length,17);
  assert.deepEqual(q.hits.slice(0,16).map(r=>r.j1GuardContact.energyAfter),Array.from({length:16},(_,i)=>100-6*(i+1)));
  const c=r.j1GuardContact;assert(isStockRukiaJ1GuardContact(c));assert.equal(isStockRukiaJ1GuardContact({...c}),false);
  assert.deepEqual([c.kind,c.reason,c.hitVO.id,c.hitType,c.sourceFrame,c.victimFrame,c.hpBefore-c.hpAfter,c.chip,c.extraChip,c.energyBefore,c.energyAfter],
    ["break","front","k1",2,151,1018,4.5,1.5,3,4,0]);
  assert.deepEqual([r.p2.mode,r.p2.frame,r.p2.hitGap,r.p2.vecX,r.p2.vecY,q.s.p2.actionState,q.s.p2.energyOverLoad,r.freeze],
    ["hurt",1033,4,5,0,21,false,30]);
  assert.deepEqual([c.effect.symbolId,c.effect.soundId,c.breakFx.symbolId,c.breakFx.soundId,c.breakFx.facing,c.breakFx.shakeX,c.breakFx.shakeMs],
    [571,14,679,6,-1,6,400]);
  const follow=[],stroke=[];for(let t=0;t<134;t++){
    const r=q.go();follow.push(r);stroke.push([q.s.p2.canBeHit,q.s.p2EnergyCooldown]);
  }
  assert(follow.slice(0,29).every(r=>!r.worldRan));assert(follow[29].worldRan);
  assert.equal(follow[29].p2.x,r.p2.x+2.5);assert.equal(follow[29].p2.vecX,4.9);
  const anim=follow.filter(r=>r.worldRan&&(r.tick-1)%2===1);
  assert.deepEqual(anim.slice(0,7).map(r=>[r.p2.frame,r.p2.hitGap]),[[1034,3],[1035,2],[1036,1],[1037,0],[1038,0],[1039,0],[1040,0]]);
  assert.deepEqual([anim[23].p2.energy,anim[24].p2.energy],[0,2]); // cleared overload: never +.6
  assert.deepEqual([anim[41].p2.frame,anim[42].p2.frame,anim[42].p2.mode],[1040,1,"idle"]);
  const idle=follow.indexOf(anim[42]);assert.deepEqual(stroke.slice(idle,idle+3).map(x=>x[0]),[false,false,true]);
});
test("exactly 6 from normal birth (two recovery pauses) pays for a regular block, and true values below 6 break without rounding",()=>{
  for(const [first,thirteenth,equal] of [[12,24,true],[14,22,false]]){
    const q=lab();let wait=0;
    for(let t=0;t<1000&&q.hits.length<19;t++){
      let tap=t>82&&q.s.p1Mode==="walk"&&!q.s.p1J;if(tap&&wait>0){tap=false;wait--;}
      const r=q.go(t<82?{right:true}:tap?J:{});
      if(r.j1GuardContact&&q.hits.length===1)wait=first;
      if(r.j1GuardContact&&q.hits.length===13)wait=thirteenth;
      if(r.j1GuardContact?.kind==="break")break;
    }
    const c=q.hits[17].j1GuardContact;
    if(equal){
      assert.deepEqual([c.energyBefore,c.energyAfter,c.kind,c.chip,c.extraChip,c.holdAnimation,q.hits[17].freeze],[6,0,"block",1.5,undefined,5,3]);
      assert.deepEqual([q.hits[18].j1GuardContact.energyBefore,q.hits[18].j1GuardContact.kind],[0,"break"]);
    }else{
      assert(c.energyBefore<6&&c.energyBefore>5.999);assert.equal(c.kind,"break");
    }
  }
});
test("turned-away low stamina does not break; rear J1 consumes HP but cannot take the last four stamina",()=>{
  const q=lab();for(let i=0;i<82;i++)q.go({right:true});q.go();
  for(let i=0;i<850&&q.hits.length<17;i++)q.go(q.s.p1Mode==="walk"&&!q.s.p1J?J:{},q.hits.length===16?{down:true,right:true}:G);
  const r=q.hits[16],c=r.j1GuardContact;assert.deepEqual([c.reason,c.kind,c.breakFx,c.hpLost,r.p2.energy,r.p2.vecX,r.freeze],["rear","hit",undefined,30,4,3,3]);
});
