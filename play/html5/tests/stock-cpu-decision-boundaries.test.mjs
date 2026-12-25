import test from "node:test";
import assert from "node:assert/strict";
import {traceStockLevel6Neutral} from "../core/stock-level6-neutral.mjs";

// CharacterAI Level 6: FighterAILogic.updateJumpAI uses > _jumpKeep (50);
// FighterAILogicBase.getAIResult compares Math.random()*10 < the Level 6 column (6).
// These are isolated source boundary cases, not a default game RNG or browser proof.
const skills=["attack","skill1","skill2","zhao1","zhao2","zhao3"];
const cpu={pose:"idle",state:0,alive:true,inAir:false,x:615,y:570,facing:-1,energy:100,qi:0};
const fixture={level:6,otherTargets:0,defenseWasHeld:false,targetCanBeHit:true,exactAuthoredGeometry:true,
  ordinaryJumpTarget:true,inRange:Object.fromEntries(skills.map(k=>[k,false])),
  breaksDefense:Object.fromEntries(skills.slice(1).map(k=>[k,k==="skill1"]))};
function jump(height,value){
  const target={pose:"jump",state:14,alive:true,inAir:true,x:460,y:570-height,facing:1};
  const tape=Array(14).fill(.95);tape[10]=value;
  return traceStockLevel6Neutral({cpu,target,fixture,moveFrame:0,tape});
}
test("plain airborne opponent: exactly 50 units is not above the jump gate; exactly .6 does not win",()=>{
  for(const [h,value,threshold,granted] of [[50,0,0,false],[50.01,.59999,6,true],[50.01,.6,6,false]]){
    const d=jump(h,value),grant=d.draws.find(x=>x.id==="jump");
    assert.deepEqual([grant.threshold,grant.passed,Boolean(d.commands.jump)],[threshold,granted,granted]);
    assert.equal(d.commands.left,true,"pursuit remains independent of the jump draw");
  }
});
test("ordinary Level6 lower platform target: strict >50 height and strict .6 jumpDown roll, never reuse a higher-target jump",()=>{
 const base={...fixture,ordinaryJumpTarget:false,ordinaryLowerTarget:true};
 for(const [height,value,threshold,granted] of [[50,0,0,false],[50.001,.59999,6,true],[50.001,.6,6,false]]){
  const target={pose:"idle",state:0,alive:true,inAir:false,x:500,y:570,facing:1};
  const tape=Array(14).fill(.95);tape[11]=value;
  const r=traceStockLevel6Neutral({cpu:{...cpu,y:570-height},target,fixture:base,moveFrame:0,tape});
  const d=r.draws.find(d=>d.id==="jumpDown");
  assert.deepEqual([d.threshold,d.passed,r.commands?.jump===true&&r.commands?.down===true],[threshold,granted,granted]);
  assert.equal(r.draws.find(d=>d.id==="jump").threshold,0);
 }
});
test("ordinary hurt state21 skips both catch draws before assist; original neutral retains both",()=>{
 const target={pose:"hurt",state:21,alive:true,inAir:false,x:580,y:570,facing:1},base={...fixture,ordinaryHurtTarget:true,ordinaryJumpTarget:false,inRange:{...fixture.inRange,attack:true}};
 const tape=Array(12).fill(.95);
 const a=traceStockLevel6Neutral({cpu,target,fixture:base,moveFrame:0,tape});
 assert.equal(a.draws.find(v=>v.id==="attack").threshold,10);assert(a.commands.attack);
 assert(!a.draws.some(v=>v.id==="catch1"||v.id==="catch2"));assert.equal(a.draws[7].id,"assist");
 const miss=traceStockLevel6Neutral({cpu,target,fixture:{...base,inRange:{...base.inRange,attack:false}},moveFrame:0,tape});
 assert(miss.draws.find(v=>v.id==="attack").passed);assert.equal(miss.commands.attack,false);
 assert.equal(traceStockLevel6Neutral({cpu,target,fixture:base,moveFrame:0,tape:Array(14).fill(.95)}),null);
 const b=traceStockLevel6Neutral({cpu,target:{...target,pose:"idle",state:0},fixture:base,moveFrame:0,tape:Array(14).fill(.95)});
 assert(b.draws.some(v=>v.id==="catch1")&&b.draws.some(v=>v.id==="catch2"));
});

import {stockLevel6GroundDefenseThreshold} from "../core/stock-cpu-live-neutral.mjs";
test("grounded source J active versus recovery: strict distance 100 for fresh Level6 defense; held recovery threshold only 1",()=>{
 assert.equal(stockLevel6GroundDefenseThreshold(10,99.999),9);
 assert.equal(stockLevel6GroundDefenseThreshold(10,100),0);
 assert.equal(stockLevel6GroundDefenseThreshold(10,100,true),10);
 assert.equal(stockLevel6GroundDefenseThreshold(40,30),0);
 assert.equal(stockLevel6GroundDefenseThreshold(40,30,true),1);
 assert.equal(stockLevel6GroundDefenseThreshold(0,30,true),0);
});
