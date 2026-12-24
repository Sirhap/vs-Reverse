import test from "node:test";
import assert from "node:assert/strict";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts} from "../core/local-duel-contact.mjs";
import * as narutoJ from "../core/stock-naruto-j.mjs";
const caps={p1:["walk","ground-j1","ichigo-ground-u"],p2:["walk","ground-j1"]};
function fixture(){
 let b=createLocalDuel({mode:40,fightTime:-1,createActor:createLocalStockActor});
 const hooks={stepActor:makeLocalStockStep({capabilities:caps,narutoJ}),pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts,trackQi:true};
 return {get b(){return b;},go(a={},c={}){return b=stepLocalDuel(b,[a,c],hooks);}};
}
test("grounded trained walking U spends actual old vector, then uses original U before walk input",()=>{
 for(const controls of [{skill:true},{right:true,skill:true},{left:true,skill:true}]){
  const f=fixture();for(let i=0;i<8;i++)f.go({right:true});let a=f.b.p1;
  f.go(controls);
  assert.equal(f.b.p1.x,a.x+3);assert.equal(f.b.p1.facing,a.facing);
  assert.equal(f.b.p1.active,"ground-u");assert.equal(f.b.p1.vecX,0);
  assert.equal(f.b.p1.trainingCatchU,controls.right||controls.left?"failed":undefined);
 }
 const f=fixture();f.go({right:true,skill:true,attack:true});
 assert.equal(f.b.p1.active,"attack");assert.equal(f.b.p1.actionLabel,"砍1");
});
test("valid original catch2 unsupported press retains priority while P2 moves away; release returns U",()=>{
 const f=fixture();for(let i=0;i<65&&f.b.p2.x-f.b.p1.x>27.5;i++)f.go({right:true},{left:true});
 f.go({right:true,skill:true},{left:true});assert.equal(f.b.p1.trainingCatchU,"eligible");
 for(let i=0;i<15;i++){f.go({right:true,skill:true},{right:true});assert.equal(f.b.p1.active,"move");assert.equal(f.b.p1.trainingCatchU,"eligible");}
 assert(f.b.p2.x-f.b.p1.x>40);f.go();
 assert.equal(f.b.p1.trainingCatchU,undefined);
 f.go({right:true,skill:true});assert.equal(f.b.p1.active,"ground-u");
});
