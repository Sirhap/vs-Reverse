import test from "node:test";
import assert from "node:assert/strict";
import {createJumpPreviewState,stepJumpPreview,hasByakuyaAirDashGrant} from "../core/jump-preview-state.mjs";
import {createStockWalk} from "../core/stock-walk.mjs";
function trace(input,last){
 let s=createJumpPreviewState(createStockWalk("byakuya",{x:400,y:570,facing:1}));const rows=[];
 for(let t=1;t<=last;t++){s=stepJumpPreview(s,input(t),{world:t,animation:t%2===0});rows[t]=s;}
 return rows;
}
test("Byakuya source direct walk F10–26, F27→10 loop and F12/21 footfalls",()=>{
 const w=trace(()=>({right:true}),40),shown=[1,2,12,28,32,34,36].map(t=>w[t].actor.frame);
 assert.deepEqual(shown,[10,11,16,24,26,10,11]);
 assert(w.every(s=>s.evidence.childFrame===0));
 assert.deepEqual(w.filter((s,t)=>!(t%2)&&s.actor.footstepFrame!==null).map(s=>s.actor.footstepFrame),[12,21,12]);
});
test("Byakuya source four-cel jump: F46 windup, F51 power15 and F56 retains #44 child phase",()=>{
 const w=trace(t=>({jump:t===2}),72),pick=t=>[w[t].actor.frame,w[t].evidence.childFrame];
 assert.deepEqual([2,4,6,8,10,24,26].map(pick),[[46,0],[51,2],[51,3],[51,4],[51,1],[56,1],[56,2]]);
 assert.equal(w[4].actor.vecY,-15);assert(w.some(s=>s.evidence.event==="land"));assert.equal(w.at(-1).actor.frame,1);
});

test("ordinary #640 held classic K regrants five animations into F56, never grants a third jump",()=>{
 for(const phase of [0,1])for(const airJumpEnabled of [false,true]){
  let m=createJumpPreviewState(createStockWalk("byakuya",{x:500,y:570,facing:-1}));
  const run=[];
  for(let t=1;t<=145;t++){
   m=stepJumpPreview(m,{jump:true},{world:t,animation:t%2===phase,airJumpEnabled});
   run.push(m);
  }
  const launches=run.filter(s=>["launch","air-launch"].includes(s.evidence.event));
  assert.deepEqual(launches.map(s=>[s.actor.frame,s.actor.vecY,s.jumpState.jumpTimes]),
   airJumpEnabled?[[51,-15,1],[51,-15,0]]:[[51,-15,1]]);
  const first=run.findIndex(s=>s.actor.frame===56);
  assert(run.slice(first,first+10).every(s=>!s.jumpState.jumpGranted));
  assert(run[first+10].jumpState.jumpGranted);
  if(airJumpEnabled)assert.equal(launches[1],run[first+12]);
  assert(Math.abs(Math.min(...run.map(s=>s.actor.y))-(airJumpEnabled?338.4:453.75))<1e-7);
  const landing=run.find(s=>s.evidence.event==="land").jumpState;
  assert.deepEqual([landing.jumpTimes,landing.airHitTimes],[2,1]);
  assert.equal(m.actor.frame,1);
 }
});

test("only controller-issued normal Byakuya horizontal air grants may start L",()=>{
 const rows=trace(t=>({jump:t<2}),120);
 const allowed=rows.filter(hasByakuyaAirDashGrant);
 assert(allowed.length>0);
 assert(allowed.every(m=>m.jumpState.inAir&&m.jumpState.jumpTimes===1&&m.jumpState.horizontalAirGrant));
 assert(rows.filter(m=>m&&(!m.jumpState?.inAir||!m.jumpState?.horizontalAirGrant)).every(m=>!hasByakuyaAirDashGrant(m)));
 assert(!hasByakuyaAirDashGrant({...allowed[0]}));
 let m=createJumpPreviewState(createStockWalk("byakuya",{x:500,y:570,facing:-1}));
 for(let t=1;t<=90;t++){
  m=stepJumpPreview(m,{jump:true},{world:t,animation:t%2===0,airJumpEnabled:true});
  if(m.jumpState?.jumpTimes===0)assert(!hasByakuyaAirDashGrant(m));
 }
});
