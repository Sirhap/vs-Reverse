import test from "node:test";
import assert from "node:assert/strict";
import {createStockWalk} from "../core/stock-walk.mjs";
import {enterKakashiFirstJ,stepKakashiFirstJ,sampleKakashiFirstJContact} from "../core/stock-kakashi-first-j.mjs";
const env={grounded:true,alive:true},walk=(f=1)=>createStockWalk("kakashi",{x:0,y:0,facing:f});
const start=f=>enterKakashiFirstJ(walk(f),{attack:true},env);
function run(f=1){
 const rows=[start(f)];while(rows.at(-1).pose==="attack")rows.push(stepKakashiFirstJ(stepKakashiFirstJ(rows.at(-1)),{animation:true}));return rows;
}
test("neutral base actor only, old velocity before F143, F153 clears action, F157 idles",()=>{
 assert.equal(enterKakashiFirstJ({...walk(),actorSymbol:1102},{attack:true},env),null);
 for(const key of ["up","jump","dash","right"])assert.equal(enterKakashiFirstJ(walk(),{attack:true,[key]:true},env),null);
 assert.equal(enterKakashiFirstJ(walk(),{attack:true},{...env,alive:false}),null);
 const rows=run(),mirror=run(-1);
 assert.deepEqual(rows.map(s=>s.frame),[...Array.from({length:17},(_,i)=>140+i),1]);
 assert.deepEqual(rows.filter(s=>s.soundFrame).map(s=>s.soundFrame),[144]);
 assert.deepEqual(rows.filter(s=>s.actionState===40).map(s=>s.frame),[153,154,155,156]);
 assert.equal(rows[3].vecX,17);assert.equal(rows[3].x,0);assert.equal(rows[3].dampingX,7);
 assert.equal(stepKakashiFirstJ(rows[3]).x,8.5);assert.equal(rows.at(-1).x,15);
 assert.equal(mirror.at(-1).x,-15);assert.equal(stepKakashiFirstJ(rows[1],{worldRan:false,animation:true}),rows[1]);
 assert.throws(()=>stepKakashiFirstJ({...rows[3]}),/live/);assert.equal(sampleKakashiFirstJContact({},rows[3],{},{}),null);
});
test("F148–152 grants I/J/U; J is blocked by a held direction/jump; entering that window does not sample retroactively",()=>{
 for(const s of run().filter(s=>s.pose==="attack")){
  const t=stepKakashiFirstJ(s,{input:{attack:true}}),grant=s.frame>=148&&s.frame<153;
  assert.equal(t.pose==="handoff",grant);if(grant){assert.equal(t.frame,166);assert.throws(()=>stepKakashiFirstJ(t),/live/);}
  for(const key of ["up","down","jump"])assert.equal(stepKakashiFirstJ(s,{input:{attack:true,[key]:true}}).pose,"attack");
 }
});

test("native dispatcher priority: affordable I before J before U, no new move executed by this lane",()=>{
 const state=run().find(s=>s.frame===148),cmd={attack:true,super:true,skill:true};
 assert.equal(stepKakashiFirstJ(state,{input:cmd,qi:100}).frame,782);
 assert.equal(stepKakashiFirstJ(state,{input:cmd,qi:99}).frame,166);
 assert.equal(stepKakashiFirstJ(state,{input:{...cmd,jump:true},qi:99}).frame,393);
 assert.equal(stepKakashiFirstJ(state,{input:{...cmd,up:true},qi:100}).frame,148);
});
