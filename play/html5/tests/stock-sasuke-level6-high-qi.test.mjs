import test from "node:test";
import assert from "node:assert/strict";
import {traceStockLevel6Neutral} from "../core/stock-level6-neutral.mjs";
import {readArcadeCandidateNeutralGrant} from "../core/stock-arcade-candidate-ai.mjs";

const cpu={id:"sasuke",pose:"idle",state:0,alive:true,inAir:false,x:600,y:570,facing:-1,energy:100,qi:100};
const target={id:"lee",pose:"idle",state:0,alive:true,inAir:false,x:420,y:570,facing:1};
const keys=["attack","skill1","skill2","zhao1","zhao2","zhao3","bisha","bishaUp","bishaSuper"];
const fixture={level:6,otherTargets:0,defenseWasHeld:false,targetCanBeHit:true,exactAuthoredGeometry:true,ordinarySasukeHighQi:true,
 inRange:Object.fromEntries(keys.map(k=>[k,["bisha","bishaUp","bishaSuper"].includes(k)])),
 breaksDefense:Object.fromEntries(keys.map(k=>[k,readArcadeCandidateNeutralGrant("sasuke",k).breaks]))};
const trace=(n,opts={})=>traceStockLevel6Neutral({cpu,target,fixture,moveFrame:0,tape:Array(n).fill(.8),...opts});
test("original Sasuke authored super ranges are independent, and Level6 consumes their exact eligible draws before catches",()=>{
 for(const [k,frame] of [["bisha",538],["bishaUp",611],["bishaSuper",653]])assert.equal(readArcadeCandidateNeutralGrant("sasuke",k).frame,frame);
 const r=trace(16);
 assert.deepEqual(r.draws.slice(7,11).map(x=>[x.id,x.threshold]),[["bisha",2],["bishaUp",2],["catch1",0],["catch2",0]]);
 assert.equal(trace(14),null);assert.equal(trace(16,{cpu:{...cpu,qi:99.999}}),null);
 assert.equal(trace(14,{cpu:{...cpu,qi:99.999}}).draws.some(d=>d.id==="bisha"),false);
 assert.equal(trace(16,{cpu:{...cpu,qi:299.999}}).draws.some(d=>d.id==="bishaSuper"),false);
 assert.deepEqual(trace(17,{cpu:{...cpu,qi:300}}).draws.slice(7,10).map(x=>x.id),["bisha","bishaUp","bishaSuper"]);
 assert.deepEqual(trace(14,{cpu:{...cpu,pose:"walk",qi:300}}).draws.slice(5,7).map(x=>x.id),["bisha","bishaUp"]);
});
test("exact .2 rejection; earlier source SUPER/UP beats I/ordinary-J, no unconnected command",()=>{
 const tape=Array(17).fill(.8);
 tape[7]=.2;
 let r=trace(17,{cpu:{...cpu,qi:300},tape});
 assert.equal(r.draws[7].passed,false);assert.equal(r.boundary,null);
 tape[7]=.199999;r=trace(17,{cpu:{...cpu,qi:300},tape});
 assert.equal(r.boundary,"bisha");assert.equal(r.commands,null);
 tape[8]=.01;r=trace(17,{cpu:{...cpu,qi:300},tape});
 assert.equal(r.boundary,"bishaUp");assert.equal(r.commands,null);
 tape[9]=.01;
 r=trace(17,{cpu:{...cpu,qi:300},tape,fixture:{...fixture,inRange:{...fixture.inRange,attack:true}}});
 assert.equal(r.boundary,"bishaSuper");assert.equal(r.commands,null);
 const outOfRange=trace(17,{cpu:{...cpu,qi:300},tape,fixture:{...fixture,inRange:{...fixture.inRange,bisha:false,bishaUp:false,bishaSuper:false}}});
 assert.equal(outOfRange.boundary,null);assert(outOfRange.draws.slice(7,10).every(r=>r.passed));
});
test("unsigned or out-of-scope high energy retains the rejection gate",()=>{
 for(const args of [{cpu:{...cpu,id:"naruto"}},{cpu:{...cpu,qi:301}},{fixture:{...fixture,ordinarySasukeHighQi:false}},
  {target:{...target,state:20,pose:"guard"}},{fixture:{...fixture,breaksDefense:{...fixture.breaksDefense,bisha:false}}},{fixture:{...fixture,inRange:{...fixture.inRange,bishaUp:null}}}])
  assert.equal(trace(16,args),null);
 const tape=Array(16).fill(.8);tape[7]=0;tape[9]=0;
 const close={...target,x:560};
 const caught=trace(16,{target:close,tape});
 assert.equal(caught.boundary,"catch1");assert.equal(caught.commands,null);
});
