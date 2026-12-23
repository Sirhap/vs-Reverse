import test from "node:test";
import assert from "node:assert/strict";
import {createStockWalk} from "../core/stock-walk.mjs";
import {enterLeeFirstJ,stepLeeFirstJ,sampleLeeFirstJContact} from "../core/stock-lee-first-j.mjs";
const env={grounded:true,alive:true},walk=(f=1)=>createStockWalk("lee",{x:0,y:0,facing:f});
const start=f=>enterLeeFirstJ(walk(f),{attack:true},env);
function run(f=1){
 const rows=[start(f)];while(rows.at(-1).pose==="attack")rows.push(stepLeeFirstJ(stepLeeFirstJ(rows.at(-1)),{animation:true}));return rows;
}
test("neutral base actor only, old velocity before F150, F160 clears action, F163 idles",()=>{
 assert.equal(enterLeeFirstJ({...walk(),actorSymbol:1102},{attack:true},env),null);
 for(const key of ["up","jump","dash","right"])assert.equal(enterLeeFirstJ(walk(),{attack:true,[key]:true},env),null);
 assert.equal(enterLeeFirstJ(walk(),{attack:true},{...env,alive:false}),null);
 const rows=run(),mirror=run(-1);
 assert.deepEqual(rows.map(s=>s.frame),[...Array.from({length:15},(_,i)=>148+i),1]);
 assert.deepEqual(rows.filter(s=>s.soundFrame).map(s=>s.soundFrame),[149,150]);
 assert.deepEqual(rows.filter(s=>s.actionState===40).map(s=>s.frame),[160,161,162]);
 assert.equal(rows[2].vecX,5);assert.equal(rows[2].x,0);assert.equal(rows[2].dampingX,.5);
 assert.equal(stepLeeFirstJ(rows[2]).x,2.5);assert.equal(rows.at(-1).x,13.75);
 assert.equal(mirror.at(-1).x,-13.75);assert.equal(stepLeeFirstJ(rows[1],{worldRan:false,animation:true}),rows[1]);
 assert.throws(()=>stepLeeFirstJ({...rows[2]}),/live/);assert.equal(sampleLeeFirstJContact({},rows[2],{},{}),null);
});
test("only F154–159 grants neutral J2; entering that window does not sample retroactively",()=>{
 for(const s of run().filter(s=>s.pose==="attack")){
  const t=stepLeeFirstJ(s,{input:{attack:true}}),grant=s.frame>=154&&s.frame<160;
  assert.equal(t.pose==="handoff",grant);if(grant){assert.equal(t.frame,172);assert.throws(()=>stepLeeFirstJ(t),/live/);}
  for(const key of ["up","down","jump"])assert.equal(stepLeeFirstJ(s,{input:{attack:true,[key]:true}}).pose,"attack");
 }
});
