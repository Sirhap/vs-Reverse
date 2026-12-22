import test from "node:test";
import assert from "node:assert/strict";
import {createStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {enterStockRukiaUpJ,stepStockRukiaUpJ,isStockRukiaUpJContact} from "../core/stock-rukia-up-j.mjs";
import {createStockRukiaNarutoPractice,stepStockRukiaNarutoPractice} from "../core/stock-rukia-naruto-practice.mjs";
const wj={up:true,attack:true},j={attack:true},walk=createStockRukiaWalk({x:374.1,y:570,facing:1});
function lab(parity=0){
  let s=createStockRukiaNarutoPractice({training:true,allowUpJ:true,allowDownJ:true,allowChain:true,allowFinisher:true,allowGuard:true});
  const rows=[],go=(p1={},p2={})=>{const n=stepStockRukiaNarutoPractice(s,{p1,p2},{animation:s.tick%2===parity});s=n.state;rows.push(n.receipt);return n.receipt};
  return {rows,go,get s(){return s}};
}
test("no movement modifier needed, genuine grant/authority, source speed and child clock",()=>{
  assert.equal(enterStockRukiaUpJ({...walk},wj),null);
  assert.equal(enterStockRukiaUpJ(walk,j),null);
  let v=enterStockRukiaUpJ(walk,wj,{qi:30}),rows=[v];
  assert.equal(v.state.frame,302);
  for(let n=0;n<230&&v.state.phase!=="idle";n++){
    v=stepStockRukiaUpJ(v.state,{animation:n%2===0});rows.push(v);
  }
  const at=f=>rows.find(p=>p.state.frame===f),events=rows.flatMap(p=>p.receipt.events);
  assert.deepEqual([at(303).state.qi,at(306).state.vecX,at(306).state.vecY,at(306).state.y],[40,9,-12,570]);
  assert.deepEqual([306,307,308,309,310,311].map(f=>at(f).state.childFrame),[2,3,4,5,6,0]);
  assert.deepEqual([at(317).state.x,at(317).state.y,at(317).state.dampingX,at(317).state.dampingY],[473.1,438,1.2,1.2]);
  assert.deepEqual(at(317).state.actionGrants,{skillAIR:"跳招",bishaAIR:"空中必杀",bishaAIRQi:100});
  assert.deepEqual(at(324).state.actionGrants,{});
  assert.deepEqual(events.filter(e=>e.type==="swing").map(e=>[e.frame,e.soundId]),[[306,152],[306,143]]);
  assert.deepEqual(events.filter(e=>e.type.startsWith("up-j-shadow")).map(e=>[e.type,e.frame]),[["up-j-shadow-start",306],["up-j-shadow-end",317]]);
  assert.equal(at(63).state.phase,"fall");
  assert(events.some(e=>e.type==="land"&&e.frame===68&&e.effectId===196&&e.soundId===17));
  assert.deepEqual([v.state.frame,v.state.y],[1,570]);
});
test("dispatch: direct active walk pays its old vector once; skill2 beats skill1; catch is not this move; J2's held grant is not an early latch",()=>{
  const r=lab();
  for(let i=0;i<8;i++)r.go({right:true});
  const before=r.s.p1.x,v=r.go({...wj,down:true,left:true});
  assert.deepEqual([v.p1.mode,v.p1.facing,v.p1.x,v.spend],["up-j",1,before+3,3]);
  assert.equal(r.go().p1.x,before+3);
  for(const held of [true,false]){
    const q=lab();q.go(j);while(q.s.p1Mode!=="j2"&&q.s.tick<70)q.go(j);
    assert.equal(q.s.p1Mode,"j2");
    for(let n=0;n<80&&q.s.p1.frame<184;n++)q.go(wj);
    assert.equal(q.s.p1.frame,184);
    const v=q.go(held?wj:{});
    assert.equal(v.p1.mode,held?"up-j":"j2");
    if(held)assert.equal(v.events.find(e=>e.type==="up-j-request").grantFrame,184);
  }
  const q=lab();for(let i=0;i<82;i++)q.go({right:true});
  assert.equal(q.go({...wj,right:true}).p1.mode,"walk");
  assert.equal(lab().go(wj,j).p1.mode,"walk");
});
test("face away, miss, land on left tile: another W+J is legal there; walk off the exact edge for the native F63→F68→F1 drop",()=>{
  function onPlatform(){
    const q=lab();q.go({left:true});q.go(wj);
    for(let n=0;n<210&&q.s.p1Mode!=="walk";n++)q.go();
    assert(Math.abs(q.s.p1.y-493.2)<1e-8);return q;
  }
  const a=onPlatform();const x=a.s.p1.x;assert.equal(a.go(wj).p1.mode,"up-j");
  while(a.s.p1.frame!==306&&a.s.tick<350)a.go();
  assert(Math.abs(a.s.p1.y-493.2)<1e-8);
  const r=onPlatform();for(let i=0;i<140&&r.s.p1Mode!=="platform-fall";i++)r.go({right:true});
  assert.equal(r.s.p1Mode,"platform-fall");assert.equal(r.s.p1.frame,63);
  assert(r.s.p1.x>x&&r.s.p1.y>493.2);
  const departed=r.rows.at(-1);
  assert(departed.events.some(e=>e.type==="platform-fall"));
  assert(!departed.events.some(e=>e.type==="up-j-request"||e.type==="launch"));
  for(let n=0;n<80&&r.s.p1Mode!=="walk";n++)r.go({right:true});
  assert.deepEqual([r.s.p1Mode,r.s.p1.frame,r.s.p1.y],["walk",1,570]);
  assert(r.rows.some(row=>row.events.some(e=>e.seat===1&&e.type==="land"&&e.y===570)));
  assert.equal(r.go(wj).p1.mode,"up-j");
});
test("source collision window crosses all five markers; F306 can hit again at F310 but not before its four animation callbacks",()=>{
  for(const parity of [0,1])for(const [steps,expected] of [[0,[]],[60,[310]],[62,[309]],[65,[308]],[68,[307]],[72,[306,310]]]){
    const q=lab(parity);for(let i=0;i<steps;i++)q.go({right:true});
    q.go(wj);for(let i=0;i<145;i++)q.go();
    const hits=q.rows.filter(r=>r.upJContact);assert.deepEqual(hits.map(r=>r.upJContact.sourceFrame),expected);
    for(const [i,r] of hits.entries()){
      const c=r.upJContact;
      assert(isStockRukiaUpJContact(c));assert(!isStockRukiaUpJContact({...c}));
      assert.deepEqual([r.freeze,c.hitVO.id,c.hitVO.hurtTime,c.hitType,c.effect.symbolId,c.effect.soundId,c.hpLost],
        [3,"kj2",400,4,690,3,60]);
      assert.deepEqual([r.p2.vecX,r.p2.vecY,r.p2.frame,r.p2.mode,c.hpBefore,c.hpAfter],
        [9,i?-8:-11,1033,"up-j-hurt",1000-i*60,940-i*60]);
      assert(Math.abs(c.ownerQiDelta-10.2)<1e-12);assert.equal(c.targetQiDelta,4.8);
      const t=q.rows.indexOf(r);
      for(const [n,f] of [[1,2],[2,1]])assert.deepEqual([q.rows[t+n].worldRan,q.rows[t+n].freeze,q.rows[t+n].p2.y],[false,f,r.p2.y]);
      assert.equal(q.rows[t+3].worldRan,true);
    }
    if(hits.length===2)assert.deepEqual([hits[1].upJContact.target.frame,hits[1].upJContact.target.y],[1037,533]);
    assert(!q.rows.some(r=>r.events.some(e=>e.type==="hurt-voice"||e.type==="down-j-slow")));
    assert(q.rows.some(r=>r.p1.mode==="up-j"&&r.p1.frame===63));
    if(hits.length){
      const firstFall=q.rows.find(r=>r.p2.mode==="up-j-hurt"&&r.p2.frame===69);
      assert.equal(firstFall.p2.childFrame,2);
      const finalHitIndex=q.rows.indexOf(hits.at(-1));
      const beforeFall=q.rows.slice(finalHitIndex+1,q.rows.indexOf(firstFall)+1);
      assert.equal(beforeFall.filter(r=>r.worldRan&&(r.tick-1)%2===parity).length,16);
      assert(q.rows.some(r=>r.events.some(e=>e.seat===2&&e.type==="land"&&e.soundId===17)));
    }
    assert.deepEqual([q.s.p2Mode,q.s.p2.frame,q.s.p1Mode],["idle",1,"walk"]);
  }
});
test("does not overwrite the preceding J2 reaction: warm grounded #737 is launched, then re-hit as a signed air victim",()=>{
  const q=lab(1);for(let i=0;i<75;i++)q.go({right:true});q.go();
  for(let i=0;i<180&&q.s.p1Mode!=="j2";i++)q.go(j);
  for(let i=0;i<80&&q.s.p1Mode!=="up-j";i++)q.go(wj);
  q.go();for(let i=0;i<100;i++)q.go();
  const hits=q.rows.filter(r=>r.contact).map(r=>[r.contact.sourceFrame,r.contact.hpAfter,r.contact.victimFrame]);
  assert.deepEqual(hits,[[151,970,1],[181,940,1040],[306,880,1040],[310,820,1037]]);
  const enter=q.rows.flatMap(r=>r.events).find(e=>e.type==="up-j-request");
  assert.equal(enter.from,"j2");assert.equal(enter.grantFrame,184);
});

test("ground masks are grant-specific: W alone from guard cannot fake an uppercut, W+S+J uses its only skill1",()=>{
  const q=lab();for(let n=0;n<10;n++)q.go({down:true});
  assert.equal(q.s.p1Mode,"guard");
  assert.equal(q.go(wj).p1.mode,"guard");
  const guard=lab();for(let n=0;n<10;n++)guard.go({down:true});
  const r=guard.go({...wj,down:true});
  assert.equal(r.p1.mode,"down-j");assert.equal(r.events.find(e=>e.type==="down-j-request").from,"guard");
  const s=createStockRukiaNarutoPractice({training:false,allowUpJ:true});
  assert.equal(stepStockRukiaNarutoPractice(s,{p1:wj},{animation:true}).state.p1Mode,"walk");
});
