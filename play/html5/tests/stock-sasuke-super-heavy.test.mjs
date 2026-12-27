import test from "node:test";
import assert from "node:assert/strict";
import {createLocalStockActor} from "../core/local-duel-actors.mjs";
import {beginNarutoZhao3Victim,stepNarutoZhao3Victim} from "../core/stock-naruto-zhao3-victim.mjs";
// Native FighterMC.playHurtFly has two distinct landing branches. An upward
// fighter hit cannot inherit the falling fire child's knockdown duration.
for(const [symbol,y,heavy] of [[401,20,true],[401,-7,false],[166,-7,false]]){
 test("child "+symbol+" vertical "+y+" selects its actual landing and getup",()=>{
  const a={...createLocalStockActor("ichigo",{x:470,y:485,facing:1,slot:"p1"}),inAir:true,grounded:false,alive:true};
  let n=beginNarutoZhao3Victim(a,{id:symbol===401?"cbs":"zh32",kind:"hit",detachedSymbol:symbol,hpAfter:720,hitVO:{power:280,hurtType:1},hurtVelocity:{x:12,y}});
  const phases=[],frames=new Set(),events=[],downAges=new Set();
  for(let w=0;w<400&&n.active!=="move";w++){
   phases.push(n.zhao3Victim.phase);frames.add(n.frame);
   if(n.zhao3Victim.phase==="down")downAges.add(n.zhao3Victim.age);
   events.push(...n.zhao3Events);n=stepNarutoZhao3Victim(n,{animation:w%2===1});
  }
  assert.equal(n.frame,1);assert.equal(n.hp,720);assert(!n.inAir);
  assert(phases.includes("fly-land")&&phases.includes("getup"));
  assert.equal(frames.has(805),!heavy);assert.equal(downAges.size,heavy?30:15);
  assert.deepEqual(events.filter(e=>e.type.endsWith("floor")).filter((e,i,l)=>i===0||e!==l[i-1]).map(e=>e.soundId),heavy?[19]:[16,22]);
 });
}
