import assert from "node:assert/strict";
import test from "node:test";
import {isStockRukiaJ3Contact} from "../core/stock-rukia-j3.mjs";
import {createStockRukiaNarutoPractice,stepStockRukiaNarutoPractice,isStockRukiaNarutoPracticeReceipt}
  from "../core/stock-rukia-naruto-practice.mjs";

const setup=(options)=>{
  let s=createStockRukiaNarutoPractice(options);const rows=[];
  return {state:()=>s,rows,step(a={},b={}){
    const next=stepStockRukiaNarutoPractice(s,{p1:a,p2:b},{animation:s.tick%2===0});
    assert(isStockRukiaNarutoPracticeReceipt(next.receipt));s=next.state;rows.push(next.receipt);return next.receipt;
  }};
};
test("native births, P1 approaches and hits then P2 returns an independent hit without reset",()=>{
  const {state,step,rows}=setup();
  assert.deepEqual([state().p1.x,state().p2.x,state().p1Hp,state().p2Hp],[374.1,637.1,1000,1000]);
  while(state().p1.x<602)step({right:true});
  const before=state().p1.x;
  assert.equal(step({attack:true}).p1.x,before+3);
  for(let i=0;i<70;i++)step();
  assert.deepEqual([state().p1Hp,state().p2Hp],[1000,970]);
  assert(state().p2.x>637.1);
  while(state().p2.x-state().p1.x>43)step({right:true});
  step();step({},{attack:true});
  for(let i=0;i<75;i++)step();
  assert.deepEqual([state().p1Hp,state().p2Hp],[980,970]);
  assert(state().p1.x>590);
  assert.deepEqual(rows.filter(r=>r.contact).map(r=>[r.contact.attackerSeat,r.contact.sourceFrame,r.contact.hpAfter]),[[1,151,970],[2,132,980]]);
  const hit=rows.findIndex(r=>r.contact?.attackerSeat===2);
  assert.deepEqual(rows.slice(hit,hit+4).map(r=>[r.p1.frame,r.freeze]),[[854,3],[854,2],[854,1],[854,0]]);
  assert(rows.some(r=>r.events.some(e=>e.type==="hurt-resume"&&e.seat===1)));
  assert(!isStockRukiaNarutoPracticeReceipt({...rows[0]}));
});
test("simultaneous and busy J attempts do not queue; player two does not move",()=>{
  const {state,step,rows}=setup();
  step({attack:true},{attack:true});
  assert.deepEqual(rows[0].events.map(e=>[e.type,e.seat,e.reason]),
    [["blocked",1,"simultaneous-j"],["blocked",2,"simultaneous-j"]]);
  step({attack:true},{attack:true});
  step();
  step({jump:true},{left:true});
  step({},{attack:true});
  for(let i=0;i<110;i++)step({},{attack:true});
  assert.equal(state().p2.x,637.1);
  assert(!rows.some(r=>r.events.some(e=>e.seat===2&&e.type==="attack-request")));
  step();step({},{attack:true});
  assert.equal(state().p2Mode,"j1");
});

test("opt-in carries first hit and recoil into physical settled guard, chip and return to idle",()=>{
  const {state,step,rows}=setup({allowGuard:true});
  while(state().p1.x<602)step({right:true});
  step({attack:true});
  for(let i=0;i<70;i++)step();
  assert.equal(state().p2Hp,970);
  const displacedNaruto=state().p2.x;
  while(state().p2.x-state().p1.x>43)step({right:true});
  step(); // Spend the last old walking vector once before settled guard.
  const preGuard=state().p1.x;
  for(let i=0;i<12;i++)step({down:true});
  assert.deepEqual([state().p1Mode,state().p1.frame,state().p1.x],["guard",833,preGuard]);
  step({down:true},{attack:true});
  for(let i=0;i<15;i++)step({down:true});
  const blocks=rows.filter(r=>r.contact?.kind==="block");
  assert.equal(blocks.length,1);
  const block=blocks[0];
  assert.deepEqual([block.p1.hp,block.p1.energy,block.p2.hp,block.p1.frame,block.p2.frame],[999,96,970,833,132]);
  assert.deepEqual([block.contact.guardFx.soundId,block.contact.guardFx.symbolId,block.contact.attackerSeat,block.contact.targetSeat],
    [14,571,2,1]);
  assert(block.contact.hitRect.width>0&&block.contact.hitRect.height>0);
  for(let i=0;i<30;i++)step();
  assert(rows.some(r=>r.events.some(e=>e.type==="guard-recovery"&&e.frame===836)));
  assert(rows.some(r=>r.events.some(e=>e.type==="guard-idle"&&e.frame===1)));
  assert.equal(state().p1Mode,"walk");
  assert.equal(state().p1Hp,999);
  assert.equal(state().p2Hp,970);
  assert(state().p2.x<displacedNaruto); // Actual J1 advance from prior recoil.
  assert(state().p1.x<preGuard); // Actual recoil, not teleport.
});

test("default S does not claim guard, and releasing S on guarded startup denies a block",()=>{
  for(const allowGuard of [false,true]){
    const h=setup({allowGuard});
    while(h.state().p1.x<594)h.step({right:true});
    h.step();
    if(allowGuard){
      for(let i=0;i<12;i++)h.step({down:true});
      assert.equal(h.state().p1.frame,833);
    }
    h.step({down:!allowGuard},{attack:true});
    for(let i=0;i<50;i++)h.step({down:!allowGuard});
    assert(!h.rows.some(row=>row.contact?.kind==="block"));
    if(!allowGuard)assert.equal(h.state().p1Hp,980);
  }
});
test("Mode40: Rukia recovers HP after hurt ends and sixty running world callbacks, without replacing the fighter",()=>{
  const {state,step}=setup({training:true});
  assert.equal(state().p1Qi,300);
  while(state().p2.x-state().p1.x>42)step({right:true});
  step();step();step({},{attack:true});
  let ended=false;
  for(let i=0;i<130&&!ended;i++){
    const r=step();
    if(r.events.some(e=>e.type==="hurt-resume"&&e.seat===1))ended=true;
  }
  assert(ended);assert.equal(state().p1Hp,980);
  for(let i=1;i<59;i++)step();
  assert.equal(state().p1Hp,980);step();
  assert.equal(state().p1Hp,1000);
  assert.equal(state().p1.hp,1000);
});

function runGroundChain({far=false,releaseAt,releaseMode="j1",allowChain=true,allowFinisher=false}={}){
  const rig=setup({training:true,allowChain,allowFinisher}),{state,step}=rig;
  if(!far){
    for(let i=0;i<100&&state().p1.x<596;i++)step({right:true});
    step();
    assert(Math.abs(state().p2.x-state().p1.x-38)<1e-6);
  }
  let held=true;
  for(let i=0;i<190;i++){
    if(state().p1Mode===releaseMode&&state().p1.frame===releaseAt)held=false;
    const row=step({attack:held});
    if(row.events.some(e=>e.type==="attack-idle"&&e.seat===1))break;
  }
  return rig;
}
test("Mode40: a held neutral J chains into the real F178 move, with two independent flat hits at gap 38",()=>{
  const {state,rows}=runGroundChain();
  assert.deepEqual(rows.flatMap(r=>r.events).filter(e=>e.type==="attack-request").map(e=>e.frame),[149,178]);
  assert.deepEqual(rows.filter(r=>r.contact).map(r=>[r.contact.hitVO.id,r.contact.sourceFrame,r.p2.hp]),
    [["k1",151,970],["k2",181,940]]);
  assert(rows.some(r=>r.p1.mode==="j2"&&r.p1.frame===180&&!r.contact&&r.events.some(e=>e.type==="swing"&&e.soundId===72)));
  assert.deepEqual([state().p1Mode,state().p1Qi,state().p1Energy],["walk",300,100]);
});
test("Rukia ground chain: release on F157 or opt out keeps just the starter, while far held J2 swings without impact",()=>{
  for(const opts of [{releaseAt:157},{allowChain:false}]){
    const {rows}=runGroundChain(opts);
    assert.deepEqual(rows.filter(r=>r.contact).map(r=>r.contact.hitVO.id),["k1"]);
    assert(!rows.some(r=>r.p1.mode==="j2"));
  }
  const {state,rows}=runGroundChain({far:true});
  assert(rows.some(r=>r.events.some(e=>e.type==="swing"&&e.frame===180&&e.chain==="j2")));
  assert(rows.every(r=>!r.contact));
  assert.deepEqual([state().p2Hp,state().p1Qi,state().p1Energy],[1000,300,100]);
});

test("P2 cannot enter during J2 or queue the held counter; only a fresh P2 press can hit after recovery",()=>{
  const {state,rows,step}=setup({training:true,allowChain:true});
  for(let i=0;i<100&&state().p1.x<596;i++)step({right:true});
  step();
  for(let i=0;i<100&&state().p1Mode!=="j2";i++)step({attack:true});
  assert.equal(state().p1Mode,"j2");
  const blocked=step({attack:true},{attack:true});
  assert(blocked.events.some(e=>e.type==="blocked"&&e.seat===2));
  for(let i=0;i<120;i++)step({},{attack:true});
  assert(!rows.flatMap(r=>r.events).some(e=>e.type==="attack-request"&&e.seat===2));
  for(let i=0;i<100&&state().p2.x-state().p1.x>43;i++)step({right:true});
  step();step({}, {attack:true});
  for(let i=0;i<50;i++)step();
  assert(rows.some(r=>r.contact?.attackerSeat===2&&r.contact.sourceFrame===132&&r.p1.hp===980));
});

test("holding a direction across the J1 grant cannot stand in for the neutral J2",()=>{
  const {state,rows,step}=setup({training:true,allowChain:true});
  step({attack:true});
  for(let i=0;i<100&&state().p1Mode!=="walk";i++)step({attack:true,left:true});
  assert(rows.some(r=>r.p1.frame===157));
  assert(!rows.some(r=>r.p1.mode==="j2"));
});

test("normal held J at gap 38 enters F204 and lands one authentic heavy J3, not a light-hit alias",()=>{
  const {rows,state,step}=runGroundChain({allowFinisher:true});
  const entries=rows.flatMap(r=>r.events).filter(e=>e.type==="attack-request");
  assert.deepEqual(entries.map(e=>e.frame),[149,178,204]);
  assert.deepEqual(rows.filter(r=>r.contact).map(r=>[r.contact.hitVO.id,r.contact.sourceFrame,r.p2.hp]),
    [["k1",151,970],["k2",181,940],["k3",211,860]]);
  const i=rows.findIndex(r=>r.heavyContact),impact=rows[i];
  assert(isStockRukiaJ3Contact(impact.heavyContact));assert(!isStockRukiaJ3Contact({...impact.heavyContact}));
  assert.deepEqual([impact.contact.hitType,impact.contact.effect.symbolId,impact.contact.effect.soundId],[3,651,9]);
  assert.deepEqual(impact.events.filter(e=>e.type==="swing").map(e=>e.soundId),[142,143]);
  assert.equal(impact.freeze,24);
  assert(rows.slice(i+1,i+24).every(r=>!r.worldRan&&r.p1.frame===211&&r.p2.frame===1033&&!r.heavyContact));
  assert.equal(rows[i+24].worldRan,true);
  assert.deepEqual([state().p1Mode,state().p1Energy,state().p1Qi],["walk",100,300]);
  for(let n=0;n<100;n++)step();
  assert.equal(state().p2Hp,1000,"normal training restoration must still follow genuine hurt recovery");
});
test("F184 release declines J3; full held attack at spawn cues twice at F211, but has no heavy contact",()=>{
  const early=runGroundChain({allowFinisher:true,releaseMode:"j2",releaseAt:184});
  assert.deepEqual(early.rows.filter(r=>r.contact).map(r=>r.contact.hitVO.id),["k1","k2"]);
  assert(!early.rows.some(r=>r.p1.mode==="j3"));
  const far=runGroundChain({allowFinisher:true,far:true});
  assert.deepEqual(far.rows.flatMap(r=>r.events).filter(e=>e.type==="swing"&&e.frame===211)
    .map(e=>e.soundId),[142,143]);
  assert(!far.rows.some(r=>r.heavyContact||r.contact));
  assert.deepEqual([far.state().p2Hp,far.state().p1Energy,far.state().p1Qi],[1000,100,300]);
});

test("one more spacing step moves the heavy contact to F212; P2 input during heavy freeze cannot queue",()=>{
  const {state,rows,step}=setup({training:true,allowChain:true,allowFinisher:true});
  for(let i=0;i<74;i++)step({right:true});step();
  assert.equal(state().p2.x-state().p1.x,41);
  let heavy;
  for(let i=0;i<120&&!heavy;i++){
    const r=step({attack:true});if(r.heavyContact)heavy=r;
  }
  assert.equal(heavy?.p1.frame,212);
  assert.deepEqual([heavy.p1.hp,heavy.p2.hp,heavy.freeze],[1000,860,24]);
  const blocked=step({attack:true},{attack:true});
  assert(blocked.events.some(e=>e.type==="blocked"&&e.seat===2&&e.reason==="hitstop"));
  for(let i=0;i<120;i++)step({},{attack:true});
  assert.equal(state().p1Mode,"walk");
  assert(!rows.some(r=>r.events.some(e=>e.type==="attack-request"&&e.seat===2)));
  for(let i=0;i<120&&state().p2.x-state().p1.x>43;i++)step({right:true});
  step();step({}, {attack:true});
  for(let i=0;i<50;i++)step();
  assert(rows.some(r=>r.contact?.attackerSeat===2&&r.contact.sourceFrame===132&&r.p1.hp===980));
});
