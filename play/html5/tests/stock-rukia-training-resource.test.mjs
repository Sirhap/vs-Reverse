import test from "node:test";
import assert from "node:assert/strict";
import {createStockLoadingFighterExecutor} from "../core/stock-loading-fighter-executor.mjs";
test("only Mode40 P1 may request Rukia; unsigned substitutes never advance a queue",async()=>{
  for(const mode of [21,22,40]){
    let loaded=0;const boundaries=[],events=[];
    const q=createStockLoadingFighterExecutor({mode,loadFighterPacks(){loaded++;return {rukia:{walk:{}}};},
      onCallback:e=>events.push(e.type),onBoundary:e=>boundaries.push(e.reason)});
    q.dispatch({type:"load-job",number:1,total:6,job:{kind:"fighter",id:"rukia",seat:1}});
    await new Promise(r=>setImmediate(r));
    assert.equal(loaded,Number(mode===40));
    assert.deepEqual(events,mode===40?["fail"]:[]);assert.deepEqual(boundaries,mode===40?[]:["fighter-not-ported"]);
    assert.equal(q.snapshot().receipts.length,0);q.dispose();
  }
});
