import test from "node:test";
import assert from "node:assert/strict";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts,localStockCatchKnownFailed} from "../core/local-duel-contact.mjs";
import * as narutoJ from "../core/stock-naruto-j.mjs";

// Use the live world & normal input. Start below the training HUD's full-qi cap
// only at this seam so FighterMain.hit/beHit deltas are observable separately.
function spar({approach=31,late=0,mode=40,health=[1000,1000]}={}){
  const capabilities={p1:["walk","ground-j1"],p2:["walk","ground-j1"]};
  const hooks={stepActor:makeLocalStockStep({capabilities,narutoJ}),pushBodies:pushLocalStockBodies,
    resolveContacts:resolveLocalStockContacts,trackQi:true};
  let b=createLocalDuel({mode,fightTime:-1,createActor:(...args)=>({...createLocalStockActor(...args),hp:health[args[1].slot==="p1"?0:1],qi:0})});
  const trace=[];
  const step=(inputs=[])=>{b=stepLocalDuel(b,inputs,hooks);trace.push(b);};
  for(let i=0;i<approach;i++)step([{right:true},{left:true}]);
  step();
  for(let i=0;i<44;i++)step([{attack:i===Math.max(-late,0)},{attack:i===Math.max(late,0)}]);
  return {hits:trace.flatMap(b=>b.contacts.map(c=>[c.attacker,c.sourceFrame,c.hpLost])),
    hp:[b.p1.hp,b.p2.hp],qi:[b.p1.qi,b.p2.qi].map(n=>+n.toFixed(4)),trace};
}

test("Mode40: both strict J1 overlaps are sampled before either hurt invalidates its swing",()=>{
  const duel=spar(),impact=duel.trace.find(b=>b.contacts.length);
  assert.deepEqual(duel.hits,[["p1",131,40],["p2",132,20]]);
  assert.deepEqual(duel.hp,[980,960]);
  assert.deepEqual(duel.qi,[8.4,6.6]);
  assert.equal(impact.freeze,3);
  assert.deepEqual([impact.p1.frame,impact.p2.frame],[777,1033]);
  assert.deepEqual(duel.trace.filter(b=>b.tick>impact.tick&&[131,132].includes(b.p1.swingFrame)).map(b=>b.tick),[]);
});

test("simultaneous attacks can reach only one body, or neither; staggering by one 30Hz callback interrupts the later swing",()=>{
  for(const [settings,hits,hp,qi] of [
    [{approach:29},[["p1",131,40]],[1000,960],[6.8,3.2]],
    [{approach:24},[],[1000,1000],[0,0]],
    [{late:2},[["p1",131,40]],[1000,960],[6.8,3.2]],
    [{late:-2},[["p2",132,20]],[980,1000],[1.6,3.4]],
    [{mode:21},[],[1000,1000],[0,0]],
  ]){
    const actual=spar(settings);
    assert.deepEqual(actual.hits,hits,JSON.stringify(settings));
    assert.deepEqual(actual.hp,hp);assert.deepEqual(actual.qi,qi);
  }
});

test("normal Mode40 P2 direction+J falls back to source first-J only outside real catch",()=>{
 const capabilities={p1:["walk","ground-j1"],p2:["walk","ground-j1"]};
 const hooks={stepActor:makeLocalStockStep({capabilities,narutoJ}),pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts,trackQi:true};
 let b=createLocalDuel({mode:40,fightTime:-1,createActor:createLocalStockActor});
 const go=(p1={},p2={})=>b=stepLocalDuel(b,[p1,p2],hooks);
 for(let i=0;i<31;i++)go({right:true},{left:true});go();go({},{left:true,attack:true});
 assert.equal(b.p2.actionLabel,"砍1");const contacts=[];
 for(let i=0;i<45;i++){go();contacts.push(...b.contacts);}
 assert.deepEqual(contacts.map(c=>[c.attacker,c.sourceFrame,c.hpAfter]),[["p2",132,980]]);
 b=createLocalDuel({mode:40,fightTime:-1,createActor:createLocalStockActor});
 for(let i=0;i<55&&b.p2.x-b.p1.x>15;i++)go({right:true},{left:true});
 for(let i=0;i<8;i++)go();
 assert(b.p2.x-b.p1.x<25);assert(!localStockCatchKnownFailed(b.p2,b.p1));
 go({},{left:true,attack:true});assert.notEqual(b.p2.active,"attack");
});

test("same-frame Mode40 first slashes clamp both living fighters to zero without discarding either sampled receipt",()=>{
  for(const health of [[10,30],[0,0]]){
    const duel=spar({health}),impact=duel.trace.find(b=>b.contacts.length);
    assert(impact);
    assert.deepEqual(duel.hits,[["p1",131,health[1]],["p2",132,health[0]]]);
    assert.deepEqual([impact.p1.alive,impact.p2.alive,impact.phase],[true,true,"battle"]);
    assert.deepEqual([impact.p1.frame,impact.p2.frame,impact.freeze],[777,1033,3]);
    assert.deepEqual(duel.hp,[0,0]);
    assert.deepEqual(duel.qi,[8.4,6.6]);
  }
  const one=spar({approach:29,health:[0,0]});
  assert.deepEqual(one.hits,[["p1",131,0]]);
  const neither=spar({approach:24,health:[0,0]});
  assert.deepEqual(neither.hits,[]);
  assert.deepEqual(spar({mode:21,health:[0,0]}).hits,[]);
});

test("Ichigo directional J catcher uses original world-facing rectangles, exact altitude and a warmed cache",async()=>{
 const {ichigoTrainingCatchRelation}=await import("../core/local-duel-contact.mjs");
 const {readStockFirstJFrame}=await import("../core/stock-first-j.mjs");
 const a={...createLocalStockActor("ichigo",{x:100,y:570,facing:1,slot:"p1"})};
 const i=readStockFirstJFrame("ichigo",1).body,n=readStockFirstJFrame("naruto",1).body;
 const threshold=a.x+i.x+i.width+2+n.x+n.width;
 const target=(patch={})=>({...createLocalStockActor("naruto",{x:threshold,y:570,facing:-1,slot:"p2"}),...patch});
 assert.equal(ichigoTrainingCatchRelation(a,target({x:threshold-.001})),"eligible");
 assert.equal(ichigoTrainingCatchRelation(a,target({x:threshold+.001})),"failed");
 assert.equal(ichigoTrainingCatchRelation(a,target({x:threshold-.001,y:571})),"failed");
 assert.equal(ichigoTrainingCatchRelation({...a,facing:-1},target({x:threshold-.001})),"failed");
 const mirror={...a,x:-a.x,facing:-1};
 assert.equal(ichigoTrainingCatchRelation(mirror,target({x:-threshold+.001,facing:1})),"eligible");
 assert.equal(ichigoTrainingCatchRelation(mirror,target({x:-threshold-.001,facing:1})),"failed");
 assert.equal(ichigoTrainingCatchRelation(a,target({cachedBodyFrame:null})),"unknown");
 assert.equal(ichigoTrainingCatchRelation(a,target({actionState:21,cachedBodyFrame:null})),"failed");
});

test("real Mode40 Ichigo held near unsupported catch never borrows a later ordinary J until physical release",async()=>{
 const {createUnverifiedStockTrainingSimulation,stepStockTrainingWorld}=await import("../core/stock-training-world.mjs");
 let {state}=createUnverifiedStockTrainingSimulation();
 const step=(a={},b={})=>{const r=stepStockTrainingWorld(state,[a,b]);state=r.state;return r;};
 for(let i=0;i<60&&state.battle.p2.x-state.battle.p1.x>27.5;i++)step({right:true},{left:true});
 step({right:true,attack:true},{left:true});
 assert.equal(state.battle.p1.trainingCatch,"eligible");
 assert.equal(state.battle.p1.active,"move");
 for(let i=0;i<15;i++){
   const {state:s,receipt}=step({right:true,attack:true},{right:true});
   assert.equal(s.battle.p1.trainingCatch,"eligible");
   assert.equal(s.battle.p1.attackEvent,null);
   assert.equal(receipt.contacts.length,0);
 }
 assert(state.battle.p2.x-state.battle.p1.x>40);
 step();assert.equal(state.battle.p1.trainingCatch,undefined);
 step({right:true,attack:true});assert.equal(state.battle.p1.trainingCatch,"failed");assert.equal(state.battle.p1.active,"attack");
});
