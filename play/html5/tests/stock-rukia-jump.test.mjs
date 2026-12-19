import assert from "node:assert/strict";
import test from "node:test";
import {createStockRukiaJump,stepStockRukiaJump,isStockRukiaJumpReceipt} from "../core/stock-rukia-jump.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";

for(const firstAnimation of [false,true])test(`Rukia rooted K, request animation=${firstAnimation}: source frames, gravity and settle`,()=>{
  let state=createStockRukiaJump();
  const start=state,rows=[];
  for(let tick=0;tick<140;tick++){
    const animation=tick%2===Number(!firstAnimation);
    const result=stepStockRukiaJump(state,{jump:tick===0},{animation});
    state=result.state;rows.push(result.receipt);
    assert(isStockRukiaJumpReceipt(result.receipt));
    assert.equal(state.x,start.x);
    if(tick&&state.phase==="idle")break;
  }
  assert.equal(rows[0].sourceFrame,48);
  const events=rows.flatMap(row=>row.events.map(event=>[row.tick,event]));
  assert.deepEqual(events.map(([,e])=>e.type),["jump-request","launch","land","idle"]);
  assert.equal(events[1][0],firstAnimation?3:4);
  assert.equal(rows[events[1][0]-1].vecY,-15);
  assert.deepEqual(events.map(([,e])=>e.frame),[48,53,68,1]);
  assert.deepEqual(events.map(([,e])=>e.soundId).filter(Boolean),[7,17]);
  assert.equal(events.at(-1)[1].callbackFrame,76);
  assert.equal(state.apex,XIANSHI_STAGE.playerBottom-116.25);
  assert.equal(state.y,XIANSHI_STAGE.playerBottom);
  assert.equal(state.jumpTimes,2);
  assert.equal(state.actionState,0);
  assert(rows.some(row=>row.phase==="descent"&&row.sourceFrame===58));
  assert(!rows.some(row=>row.sourceFrame===63||row.sourceFrame===76));
  assert(!isStockRukiaJumpReceipt({...rows[0]}));
});

test("unsupported jump combinations and frozen callback fail closed",()=>{
  const s=createStockRukiaJump();
  assert.equal(stepStockRukiaJump(s,{jump:true,down:true}).state.phase,"idle");
  assert.equal(stepStockRukiaJump(s,{jump:true,attack:true}).state.phase,"idle");
  assert.equal(stepStockRukiaJump(s,{jump:true},{enabled:false}).state.phase,"idle");
  const paused=stepStockRukiaJump(s,{jump:true},{worldRan:false,animation:true});
  assert.deepEqual(paused,{state:s,receipt:null});
  assert.throws(()=>stepStockRukiaJump({...s}),TypeError);
  assert.throws(()=>createStockRukiaJump({x:100}),TypeError);
});
