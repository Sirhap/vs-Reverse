import {test} from "node:test";
import assert from "node:assert/strict";
import {arcadeSourceDifficultyThreshold as threshold} from "../core/stock-arcade-difficulty-thresholds.mjs";
const p=(key,level,state,extra={})=>threshold(key,{level,state,...extra});
test("source normal and continuing attack differ by actual level and target state",()=>{
 assert.deepEqual([1,2,3,4,5,6].map(n=>p("attack",n,0)),[.5,1,4,6,8,10]);
 assert.equal(p("attack",6,0,{cont:true}),10);
 assert.equal(p("attack",6,10),0);assert.equal(p("attack",6,20),1);assert.equal(p("attack",6,11),0);
 assert.equal(p("attack",0,0),null);
});
test("Level6 high AI still respects original range, facing and resource thresholds",()=>{
 assert.equal(p("dash",6,0,{dist:201,energy:40,opposite:true}),9);
 assert.equal(p("dash",6,0,{dist:200,energy:40,opposite:true}),0);
 assert.equal(p("dash",6,0,{dist:201,energy:39.999,opposite:true}),0);
 assert.equal(p("dash",6,10,{dist:201,energy:100,opposite:true}),0);
 assert.equal(p("defense",6,10,{dist:99.999}),9);
 assert.equal(p("defense",6,10,{dist:100}),0);
 assert.equal(p("defense",6,11,{dist:100}),10);
 assert.equal(p("heldDefense",6,40),1);
 assert.equal(p("heldDefense",6,21),0);
 assert.equal(p("bulletDefense",6,0,{bulletDx:199.99,bulletDy:149.99}),10);
 assert.equal(p("bulletDefense",6,0,{bulletDx:200,bulletDy:149.99}),1);
});
test("source skill, super and secondary movement tables are not ordinary J replacements",()=>{
 assert.equal(p("skill",6,0,{breaks:false}),.2);
 assert.equal(p("skill",6,0,{breaks:true}),0);
 assert.equal(p("skill",6,20,{breaks:true}),2);
 assert.equal(p("skill",6,20,{breaks:true,cont:true}),9);
 assert.equal(p("super",6,0,{breaks:true}),2);
 assert.equal(p("super",6,21,{breaks:false}),6);
 assert.equal(p("catch",6,0,{dist:49.999}),1);
 assert.equal(p("catch",6,0,{dist:50}),0);
 assert.equal(p("assist",6,20),.5);
 assert.equal(p("assist",1,20),0);
 assert.equal(p("jumpDown",6,0,{deltaY:-50.001}),6);
 assert.equal(p("jumpDown",6,0,{deltaY:-50}),0);
 assert.equal(p("ghostStep",6,21),.2);
});
