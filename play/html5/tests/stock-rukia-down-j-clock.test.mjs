import test from "node:test";
import assert from "node:assert/strict";
import {createRukiaDownJClock} from "../core/stock-rukia-down-j-clock.mjs";

test("F257 changes the next callbacks to 20 Hz for half a second; the actor and effect dividers resume independently",()=>{
  const clock=createRukiaDownJClock();assert.deepEqual(clock.step(true),{animation:true,effectAnimation:true,speedPlus:.5,cameraTween:null,slowLeft:0});
  clock.trigger();const walls=Array.from({length:34},(_,i)=>clock.step(i%2===1));
  const ticks=k=>walls.flatMap((x,i)=>x[k]?[i+1]:[]);
  assert.deepEqual(ticks("animation"),[3,6,9,12,15,18,21,24,27,31,33]);
  assert.deepEqual(ticks("effectAnimation"),[3,6,9,12,15,18,21,24,27,30,32,34]);
  assert(walls.slice(0,29).every(x=>x.speedPlus===1/3&&x.cameraTween===3));
  assert(walls.slice(29).every(x=>x.speedPlus===.5&&x.cameraTween===2));
});
test("hitstop holds the actor divider, not the wall timer or the independently animated effect",()=>{
  const c=createRukiaDownJClock();c.step(true);c.trigger();
  const rows=Array.from({length:54},(_,i)=>c.step(i%2===1,i<27||i>=50));
  assert(rows.slice(27,50).every(r=>!r.animation));assert.equal(rows[29].effectAnimation,true);
  assert.equal(rows[29].slowLeft,0);assert.equal(rows[50].animation,false);assert.equal(rows[51].animation,true);
});
