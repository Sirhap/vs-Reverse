import assert from "node:assert/strict";
import test from "node:test";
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
