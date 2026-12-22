import assert from "node:assert/strict";
import test from "node:test";
import {createStockRukiaNarutoPractice,stepStockRukiaNarutoPractice} from "../core/stock-rukia-naruto-practice.mjs";

const J={attack:true},U={skill:true},JU={...J,...U};
function match(parity=0){
  let s=createStockRukiaNarutoPractice({training:true,allowChain:true,allowFinisher:true,allowGroundU:true});
  const rows=[],step=(held={},overrides={})=>{
    const next=stepStockRukiaNarutoPractice(s,{p1:held},{animation:s.tick%2===parity,...overrides});
    s=next.state;rows.push(next.receipt);return next.receipt;
  };
  function until(pred,held={}){
    for(let n=0;n<600&&!pred(s);n++)step(held);
    assert(pred(s));return s;
  }
  return {rows,step,until,state:()=>s};
}
const has=(r,type)=>r.events.find(e=>e.type===type);
const ends=(r,mode,frame)=>r.p1Mode===mode&&r.p1.frame===frame;

for(const parity of [0,1])test(`held U before F157 branches on the next poll; signed birth U impact, parity ${parity}`,()=>{
  const m=match(parity);m.step(J);
  m.until(s=>ends(s,"j1",157),U);
  const before=m.state().p1,transition=m.step(U),e=has(transition,"ground-u-request");
  assert(e);
  assert.deepEqual([e.fromChain,e.grantFrame,e.frame],["j1",157,337]);
  assert(Math.abs(transition.p1.x-before.x-before.vecX*.5)<1e-9);
  assert.equal(e.chainEntrySpend,transition.p1.x-before.x);
  m.until(s=>s.p2Hp<1000);
  const hit=m.rows.at(-1);
  assert.deepEqual([hit.groundUContact?.sourceFrame,hit.p2.hp,hit.freeze],[345,900,24]);
  assert.equal(hit.p1.x,transition.p1.x);
});

test("both keys held: J1 and J2 choose the next J, then J3 uses U on F223 because there is no J4 grant",()=>{
  const m=match();m.step(JU);
  m.until(s=>s.p1Mode==="ground-u",JU);
  assert.deepEqual(m.rows.flatMap(r=>r.events).filter(e=>e.type==="attack-request").map(e=>e.frame),[149,178,204]);
  const e=has(m.rows.at(-1),"ground-u-request");
  assert.deepEqual([e.fromChain,e.grantFrame,e.frame],["j3",223,337]);
  m.until(s=>s.p2Hp<1000);
  assert.deepEqual([m.rows.at(-1).groundUContact.sourceFrame,m.state().p2Hp],[344,900]);
});

test("J2 has no neutral U grant: held U starts only after actual F200 recovery, never at F184",()=>{
  const m=match();m.step(J);m.until(s=>s.p1Mode==="j2",J);
  m.until(s=>s.p1Mode==="walk",U);
  assert(m.rows.some(r=>r.p1.mode==="j2"&&r.p1.frame===184));
  assert(!m.rows.some(r=>has(r,"ground-u-request")));
  const r=m.step(U),e=has(r,"ground-u-request");assert(e);
  assert.equal(e.fromChain,undefined);assert.equal(e.grantFrame,undefined);
});

test("a released early tap, missed J1/J3 window, or mixed direction is not queued",()=>{
  for(const [mode,entry,end] of [["j1",157,163],["j3",223,236]]){
    let m=match();m.step(J);m.until(s=>ends(s,mode,entry-3),J);m.step(U);
    m.until(s=>ends(s,mode,end));
    assert(!m.rows.some(r=>has(r,"ground-u-request")));
    m.step(U);assert.equal(m.state().p1Mode,mode);
    m=match();m.step(J);m.until(s=>ends(s,mode,entry),J);
    m.until(s=>ends(s,mode,end),{skill:true,up:true});
    assert(!m.rows.some(r=>has(r,"ground-u-request")));
    m=match();m.step(J);m.until(s=>s.p1Mode===mode,J);m.until(s=>ends(s,mode,end-1));
    assert.equal(has(m.step(U),"ground-u-request")?.grantFrame,end-1);
  }
});

test("cancelling after real near hits uses the still-warm hurt body, before idle, without truncating hitstop",()=>{
  for(const mode of ["j1","j3"]){
    const m=match();for(let i=0;i<75;i++)m.step({right:true});m.step();m.step(J);
    m.until(s=>s.p1Mode===mode,J);m.until(s=>s.p1Mode==="ground-u",U);
    const cancel=m.rows.at(-1),e=has(cancel,"ground-u-request");
    assert.equal(cancel.p2.mode,"hurt");assert.equal(e.fromChain,mode);
    m.until(s=>s.p2Mode==="ground-u-fly");
    const r=m.rows.at(-1),c=r.groundUContact;
    assert.deepEqual([c.sourceFrame,c.victimFrame,c.hpBefore,c.hpAfter,r.p2.frame],
      mode==="j1"?[341,1040,970,870,1033]:[342,1040,860,760,1033]);
    assert.equal(c.target.x,r.p2.x);assert(c.target.x>cancel.p2.x);
    assert.equal(c.target.facing,-1);
    assert.equal(c.bodyRect.left,c.target.x+15.4-1319*27927/65536/20);
    if(mode==="j3"){
      const i=m.rows.findIndex(r=>r.heavyContact),before=m.rows[i];
      assert.equal(before.freeze,24);
      assert(m.rows.slice(i+1,i+24).every(r=>!r.worldRan&&r.p1.frame===211&&r.p2.x===before.p2.x));
      assert(m.rows[i+24].worldRan);
    }
  }
});

test("a live J1 cancel with a nonzero outgoing vector spends it once, even on an animation callback",()=>{
  // Faster animation sampling isolates the vector contract; the tests above
  // cover both native 60/30 parities, where the lunge has already damped.
  const m=match(),anim={animation:true};
  m.step(J,anim);
  for(let i=0;i<30&&!ends(m.state(),"j1",157);i++)m.step({},anim);
  const before=m.state().p1;assert.equal(before.frame,157);assert(before.vecX>0);
  const r=m.step(U,anim),e=has(r,"ground-u-request");assert(e);
  assert.equal(r.p1.x,before.x+before.vecX*.5);assert.equal(r.p1.vecX,0);assert.equal(r.p1.frame,338);
  assert.equal(e.chainEntrySpend,r.p1.x-before.x);assert.equal(r.spend,e.chainEntrySpend);
  assert.equal(m.step({},anim).p1.x,r.p1.x);
});
