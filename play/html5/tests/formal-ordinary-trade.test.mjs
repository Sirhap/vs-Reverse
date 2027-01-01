import test from "node:test";
import assert from "node:assert/strict";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {resolveLocalStockContacts,pushLocalStockBodies} from "../core/local-duel-contact.mjs";
import * as narutoJ from "../core/stock-naruto-j.mjs";

function arena(mode){
 const stepActor=makeLocalStockStep({narutoJ,capabilities:{p1:["walk","jump","ground-j1","ground-j2"],p2:["walk","jump","ground-j1","guard"]}});
 const options={stepActor,pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts,allowOrdinaryGroundKo:mode!==40,trackQi:true};
 let s=createLocalDuel({createActor:createLocalStockActor,mode,fightTime:-1});
 const trace=[];
 function act(p1={},p2={}){s=stepLocalDuel(s,[p1,p2],options);trace.push(s);return s;}
 function near(){
  while(s.p2.x-s.p1.x>32&&s.tick<200)act({right:true},{left:true});
  for(let i=0;i<4;i++)act();
  assert(s.p2.x>s.p1.x&&s.p2.x-s.p1.x<=32);
  assert.deepEqual([s.p1.frame,s.p2.frame,s.p1.facing,s.p2.facing,s.p1.hp,s.p2.hp],[1,1,1,-1,1000,1000]);
  if(s.animation)act();
 }
 return {act,near,trace,get s(){return s;}};
}
function trade(mode){
 const a=arena(mode);a.near();
 let n=a.act({attack:true},{attack:true});
 for(let i=0;i<14&&!n.contacts.length;i++){
  if(n.p1.frame===131&&n.p2.frame===132)break;
  n=a.act();
 }
 return n;
}
for(const mode of [40,21,22])test("natural grounded simultaneous J1 pre-sampled both seats, mode "+mode,()=>{
 const s=trade(mode);
 console.log(JSON.stringify({mode,tick:s.tick,gap:s.p2.x-s.p1.x,frames:[s.p1.frame,s.p2.frame],hp:[s.p1.hp,s.p2.hp],contacts:s.contacts.map(h=>[h.attacker,h.target,h.id,h.sourceFrame,h.hpAfter])}));
 assert.deepEqual(s.contacts.map(h=>[h.attacker,h.target,h.id,h.sourceFrame,h.hpAfter]),[["p1","p2","k1",131,960],["p2","p1","k1",132,980]]);
 assert.deepEqual([s.p1.hp,s.p2.hp],[980,960]);assert.equal(s.ko,undefined);
});

// Real source world input repeatedly depletes life from its normal initial
// 1000. No HP override, injected state, fabricated receipt or KO flag.
function repeatedFight({mode=21,soloP2=0,duals=0}){
 const a=arena(mode);
 const aim=()=>{
   for(let i=0;i<160&&(a.s.freeze||a.s.p1.active!=="move"||a.s.p2.active!=="move"||a.s.p1.frame!==1||a.s.p2.frame!==1);i++)a.act();
   assert.equal(a.s.phase,"battle");
   assert.deepEqual([a.s.p1.active,a.s.p2.active,a.s.p1.frame,a.s.p2.frame],["move","move",1,1]);
   for(let i=0;i<200&&a.s.p2.x-a.s.p1.x>32;i++)a.act({right:true},{left:true});
   for(let i=0;i<4;i++)a.act();
   assert(a.s.p2.x>a.s.p1.x&&a.s.p2.x-a.s.p1.x<=32);
   if(a.s.animation)a.act();
 };
 const attack=(both)=>{
   aim();
   let s=a.act(both?{attack:true}:{},{attack:true});
   for(let i=0;i<26&&!s.contacts.length;i++)s=a.act();
   assert.equal(s.contacts.length,both?2:1,JSON.stringify({tick:s.tick,xs:[s.p1.x,s.p2.x],frames:[s.p1.frame,s.p2.frame], hp:[s.p1.hp,s.p2.hp]}));
   assert.deepEqual(s.contacts.map(h=>h.attacker),both?["p1","p2"]:["p2"]);
   return s;
 };
 for(let i=0;i<soloP2;i++)attack(false);
 for(let i=0;i<duals;i++)attack(true);
 return a.s;
}
for(const [name,soloP2,duals,hp,winner,expectedKinds] of [
 ["P1 first fatal, reverse still hurt",0,25,[520,0],1,["ko","hit"]],
 ["both pre-sampled lethal, first DIE wins and locks HP",25,25,[20,0],1,["ko","hit"]],
 ["P2 second fatal, P1 nonfatal receipt remains",49,1,[0,960],2,["hit","ko"]],
])test(name+" via repeated actual world input",()=>{
 const s=repeatedFight({soloP2,duals});
 assert.deepEqual([s.p1.hp,s.p2.hp],hp);
 assert.equal(s.phase,"ko-result");assert.equal(s.ko.result.winner,winner);
 assert.equal(s.ko.reciprocalGroundJ,true);assert.equal(s.ko.allowLoseHP,false);
 assert.deepEqual(s.contacts.map(h=>h.kind),expectedKinds);
 assert.deepEqual([s.p1.frame,s.p2.frame,s.p1.actionState,s.p2.actionState],[777,1033,21,21]);
 assert.deepEqual([s.p1.alive,s.p2.alive],[winner===1,winner===2]);
 assert.equal(s.contacts[1].hpLocked,winner===1?true:undefined);
 if(winner===1)assert.equal(s.contacts[1].hpLost,0);
 console.log(JSON.stringify({name,tick:s.tick,hp,frames:[s.p1.frame,s.p2.frame],qi:[s.p1.qi,s.p2.qi],winner,contacts:s.contacts.map(h=>[h.attacker,h.kind,h.hpBefore,h.hpAfter,h.hpLocked===true])}));
});

import {createLocalKoRuntime} from "../core/local-duel-ko-runtime.mjs";
for(const [winner,soloP2,duals] of [[1,0,25],[2,49,1]])test("after owned reciprocal KO, living winner advances original hurt once per actor callback: P"+winner,()=>{
 let state=repeatedFight({soloP2,duals});
 const callbacks=[],events=[],slot=winner===1?"p1":"p2",loser=winner===1?"p2":"p1";
 const initialFrame=state[slot].frame,life=[state.p1.hp,state.p2.hp],startX=state[slot].x;
 // Only media output and the captured 500ms callback are controlled. All
 // damage, KO ownership, UI/death and winner hurt controllers are actual.
 const ko=createLocalKoRuntime({
   fx:{layouts:{"ko-impact":{frameCells:Array(100)},"ko-floor-low":{frameCells:Array(100)}}},
   cardArt:{},audio:{play:id=>events.push(id)},schedule:(cb,ms)=>callbacks.push({cb,ms}),random:()=>.95,
 });
 ko.begin(state,{animation:true});
 assert.deepEqual(callbacks.map(x=>x.ms),[500]);
 for(let i=0;i<30;i++){
   const next=ko.advance(state,{animation:i%2===0});state=next.state;
   assert.equal(next.worldRan,false);assert.equal(state[slot].hurtAge,0);
 }
 callbacks.forEach(v=>v.cb());
 const samples=[];
 for(let i=0;i<160;i++){
   const next=ko.advance(state,{animation:i%2===0});state=next.state;
   assert.deepEqual([state.p1.hp,state.p2.hp],life);
   if(next.worldRan)samples.push({frame:state[slot].frame,age:state[slot].hurtAge,active:state[slot].active,x:state[slot].x,action:state[slot].actionState,dead:state[loser].actionState});
 }
 assert(samples.length>=40);
 assert.equal(samples[0].age,0);
 assert.deepEqual(samples.slice(0,4).map(r=>r.frame),[initialFrame,initialFrame+1,initialFrame+1,initialFrame+2]);
 const neutral=samples.findIndex(r=>r.active==="move"&&r.frame===1&&r.action===0);
 assert.equal(neutral,25);
 assert.notEqual(samples[neutral].x,startX);
 assert(samples.slice(neutral).every(r=>r.active==="move"&&r.frame===1));
 assert.equal(state[loser].actionState,30);assert.equal(state[slot].alive,true);
 assert.equal(state.ko.result.winner,winner);
 assert.equal(events.filter(id=>id===2218).length,1);assert.equal(events.filter(id=>id===2216).length,1);
 console.log(JSON.stringify({winner,life,ran:samples.length,initialFrame,first:samples.slice(0,4),neutral,dead:state[loser].frame,events}));
});
