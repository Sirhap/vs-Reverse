import assert from "node:assert/strict";
import test from "node:test";
import {startStockBishaCutIn as start,advanceStockBishaCutIn as tick,createStockBishaCutInPainter as painter} from "../core/original-stock-bisha-cut-in.mjs";
test("slot is display position, not facing; zoom sampled once",()=>{
  assert.equal(start(1,null,2.5).slot,1);assert.equal(start(4,4,2).slot,1);
  const s=start(5,4,2.5);assert.equal(s.slot,2);assert.equal(s.y,140);
  assert.throws(()=>start(0,1,0));assert.throws(()=>tick({...s}));assert.equal(painter({},{}),null);
});
test("native MovieClip runs on stage beats, not 30Hz actor callbacks; terminal is empty and held",()=>{
  let s=start(1,2,1);for(let i=0;i<69;i++){assert.equal(s.frame,2+i);assert.equal(s.childFrame,i%5+1);s=tick(s);}
  assert.equal(s.frame,71);assert.equal(s.childFrame,null);assert.equal(tick(s),s);
});
