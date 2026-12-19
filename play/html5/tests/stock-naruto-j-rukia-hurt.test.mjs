import assert from "node:assert/strict";
import test from "node:test";
import {createStockNarutoJRukiaHurt,stepStockNarutoJRukiaHurt,
  isStockNarutoJRukiaHurtReceipt,readStockNarutoJRukiaBody} from "../core/stock-naruto-j-rukia-hurt.mjs";

function run(range){
  let state=createStockNarutoJRukiaHurt({range});
  const rows=[];
  for(let n=0;n<80;n++){
    const next=stepStockNarutoJRukiaHurt(state,{attack:n===0},{animation:n%2===0});
    assert(isStockNarutoJRukiaHurtReceipt(next.receipt));
    state=next.state;rows.push({...next.receipt,body:readStockNarutoJRukiaBody(state)});
  }
  return {rows,state};
}

test("Naruto source F132 hits warm standing Rukia once; ordinary hurt and immunity resolve independently",()=>{
  const {rows,state}=run("near");
  const index=rows.findIndex(r=>r.contact), hit=rows[index];
  assert.equal(rows.filter(r=>r.contact).length,1);
  assert.deepEqual([hit.attackerFrame,hit.targetFrame,hit.targetHp,hit.swingSoundId,hit.freeze],[132,854,980,58,3]);
  assert.equal(hit.contact.hitVO.hurtTime,300);
  assert.deepEqual(hit.contact.hurtVelocity,{x:-2,y:0});
  assert.deepEqual(rows.slice(index,index+4).map(r=>[r.worldRan,r.freeze]),[[true,3],[false,2],[false,1],[true,0]]);
  assert.equal(hit.cachedBodyFrame,null);
  assert.equal(hit.body,null);
  assert.equal(rows[index+3].targetX,hit.targetX-1);
  assert.equal(rows.find(r=>r.targetFrame===855).cachedBodyFrame,855);
  assert.equal(rows.find(r=>r.hurtAge===3).canBeHit,false);
  assert.equal(rows.find(r=>r.hurtAge===4).canBeHit,true);
  assert.equal(rows.find(r=>r.hurtAge===12).targetFrame,861);
  assert.deepEqual(rows.filter(r=>r.hurtAge===13).slice(0,3).map(r=>[r.targetFrame,r.canBeHit]),[[1,false],[1,false],[1,true]]);
  assert.equal(state.target.hp,980);
  assert.equal(state.target.pose,"idle");
});

test("fixed far sample swings but never contacts; cloned states and receipts are rejected",()=>{
  const far=run("far");
  assert.equal(far.state.target.hp,1000);
  assert.equal(far.rows.filter(r=>r.swingSoundId===58).length,1);
  assert(!far.rows.some(r=>r.contact));
  assert.throws(()=>stepStockNarutoJRukiaHurt({...far.state}),TypeError);
  assert(!isStockNarutoJRukiaHurtReceipt({...far.rows[0]}));
});
