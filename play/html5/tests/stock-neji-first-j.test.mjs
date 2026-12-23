import test from "node:test";import assert from "node:assert/strict";
import {createStockWalk} from "../core/stock-walk.mjs";
import {enterNejiFirstJ,stepNejiFirstJ,sampleNejiFirstJContact} from "../core/stock-neji-first-j.mjs";
const entry=(facing=1)=>createStockWalk("neji",{x:0,y:0,facing}),gate={alive:true,grounded:true},attack={attack:true};
function sequence(f=1){
 const states=[enterNejiFirstJ(entry(f),attack,gate)];
 while(states.at(-1).pose==="attack")states.push(stepNejiFirstJ(stepNejiFirstJ(states.at(-1)),{animation:true}));
 return states;
}
test("base grounded neutral only: F123 lunge, F124 native cues, F133 endAct, F137 idle",()=>{
 const rows=sequence();
 for(const unsuitable of [{...entry(),id:"neji_g"},{...entry(),actorSymbol:642},{...entry(),frame:2}])assert.equal(enterNejiFirstJ(unsuitable,attack,gate),null);
 for(const key of ["up","down","right","jump","super","assist","skill","guard","catch"])assert.equal(enterNejiFirstJ(entry(),{...attack,[key]:true},gate),null);
 assert.equal(enterNejiFirstJ(entry(),attack,{...gate,alive:false}),null);
 assert.deepEqual(rows.map(s=>s.frame),[...Array.from({length:15},(_,i)=>122+i),1]);assert.deepEqual(rows.filter(s=>s.soundFrame).map(s=>s.soundFrame),[124]);
 assert.equal(rows[1].vecX,8);assert.equal(rows[1].dampingX,1.6);assert.equal(rows[1].x,0);assert.equal(stepNejiFirstJ(rows[1]).x,4);
 assert.deepEqual(rows.filter(s=>s.actionState===40).map(s=>s.frame),[133,134,135,136]);assert(Math.abs(rows.at(-1).x-12)<1e-12);assert(Math.abs(sequence(-1).at(-1).x+12)<1e-12);
 assert.equal(stepNejiFirstJ(rows[1],{animation:true,worldRan:false}),rows[1]);assert.throws(()=>stepNejiFirstJ({...rows[1]}),/live/);
 assert.equal(sampleNejiFirstJContact({},rows[2],{},{}),null);
});
test("F128–132 priority: down+U → 招2; neutral J before U; only declared next frame, no invented follow-up",()=>{
 for(const s of sequence().filter(s=>s.pose==="attack")){
  for(const [input,f,action] of [[{skill:true,down:true,attack:true},381,11],[{skill:true},342,11],[{attack:true,skill:true},140,10],[{attack:true},140,10]]){
   const next=stepNejiFirstJ(s,{input});if(s.frame>=128&&s.frame<133){
    assert.deepEqual([next.pose,next.frame,next.actionState],["handoff",f,action]);assert.throws(()=>stepNejiFirstJ(next),/live/);
   }else assert.equal(next.pose,"attack");
  }
  for(const input of [{attack:true,up:true},{attack:true,down:true},{attack:true,jump:true},{skill:true,up:true},{}])
   assert.equal(stepNejiFirstJ(s,{input}).pose,"attack");
 }
});
