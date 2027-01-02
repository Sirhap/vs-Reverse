import test from "node:test";
import assert from "node:assert/strict";
import {createStockWalk} from "../core/stock-walk.mjs";
import {createJumpPreviewState,stepJumpPreview} from "../core/jump-preview-state.mjs";

// Exercise the shared jump clock independently of the signed Mode40 host.
function trajectory(facing,keys,airJumpEnabled=true){
 let move=createJumpPreviewState(createStockWalk("kakashi",{x:600,y:570,facing}));
 const rows=[];
 for(let world=1;world<=145;world++){
  move=stepJumpPreview(move,keys(world,move),{world,animation:world%2===0,targetX:600+100*facing,airJumpEnabled});
  rows.push(move);
 }
 return rows;
}
const launches=rows=>rows.filter(m=>["launch","air-launch"].includes(m.evidence.event));

test("Kakashi ordinary K: five animation callbacks after F54, one callback to relaunch, then no third K",()=>{
 for(const facing of [-1,1]){
  const rows=trajectory(facing,t=>({jump:true,[facing===1?"right":"left"]:t>=37&&t<=43}));
  const [first,second,next]=launches(rows);
  assert.deepEqual([first,second,next].map(r=>[r.actor.frame,r.actor.vecY,r.jumpState.jumpTimes]),[[49,-16,1],[49,-16,0],[49,-16,1]]);
  const mid=rows.find(r=>r.actor.frame===54),grant=rows.find(r=>r.evidence.tick>mid.evidence.tick&&r.jumpState.jumpGranted);
  assert.equal(grant.evidence.tick-mid.evidence.tick,10);
  assert.equal(second.evidence.tick-grant.evidence.tick,2);
  assert(Math.abs(second.actor.y-438.9)<1e-6);
  assert.equal(second.actor.x,600);
  assert.equal(rows[42].actor.x,600+25*facing);
  assert(rows.some(r=>r.jumpState?.jumpTimes===0&&r.jumpState.jumpGranted));
  const land=rows.find(r=>r.evidence.event==="land"),idle=rows.find(r=>r.evidence.event==="idle");
  assert.deepEqual([land.actor.y,land.actor.frame,land.jumpState.jumpTimes],[570,64,2]);
  assert(rows.slice(land.evidence.tick-1,idle.evidence.tick-1).every(r=>!r.jumpState.jumpGranted));
  assert(next.evidence.tick>idle.evidence.tick);
 }
});

test("an early K pulse is not buffered, classic J vetoes K, ordinary preview stays single jump",()=>{
 for(const keys of [t=>({jump:t===1||t===35}),t=>({jump:t<=62,attack:t>1})]){
  const rows=trajectory(1,keys);
  assert.equal(launches(rows).length,1);assert.equal(rows.at(-1).actor.frame,1);
 }
 assert.equal(launches(trajectory(-1,()=>({jump:true}),false)).length,1);
});
