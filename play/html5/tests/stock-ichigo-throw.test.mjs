import test from "node:test";
import assert from "node:assert/strict";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts} from "../core/local-duel-contact.mjs";
import * as narutoJ from "../core/stock-naruto-j.mjs";
const capabilities={p1:["walk","ground-j1"],p2:["walk","ground-j1"]};
function run({mirror=false,missing=false,hp=1000}={}){
  const hooks={stepActor:makeLocalStockStep({capabilities,narutoJ}),pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts,trackQi:true,ichigoThrow:!missing};
  let b=createLocalDuel({mode:40,fightTime:-1,createActor:createLocalStockActor});
  if(mirror)b={...b,p1:{...createLocalStockActor("ichigo",{x:550,y:570,facing:-1,slot:"p1"})},p2:{...createLocalStockActor("naruto",{x:320,y:570,facing:1,slot:"p2"})}};
  b={...b,p2:{...b.p2,hp}};
  const ticks=[],go=(a={},c={})=>{b=stepLocalDuel(b,[a,c],hooks);ticks.push(b);return b};
  const a=mirror?{left:true}:{right:true},c=mirror?{right:true}:{left:true};
  for(let i=0;i<65&&Math.abs(b.p2.x-b.p1.x)>27.5;i++)go(a,c);
  go({...a,attack:true},c);for(let i=0;i<150;i++)go();
  return {b,ticks,hits:ticks.flatMap(t=>t.contacts)};
}
test("actual approach gives F406 type11 then independent F411 50-power source contact, mirrors and survives zero HP",()=>{
  for(const mirror of [false,true])for(const hp of [1000,20,0]){
    const {b,ticks,hits}=run({mirror,hp});
    assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hitType,h.hpBefore,h.hpAfter]),[["sh1",406,11,hp,hp],["sh12",411,3,hp,Math.max(0,hp-50)]]);
    const held=ticks.find(t=>t.contacts[0]?.id==="sh1"),finish=ticks.find(t=>t.contacts[0]?.id==="sh12");
    assert.deepEqual([held.p2.frame,held.freeze,held.p2.hitGap,held.p1.qi],[1033,24,4,10]);
    assert.deepEqual([finish.p1.vecX,finish.p1.dampingX,finish.p2.vecX,finish.freeze],[mirror?-6:6,1.2,mirror?-5:5,24]);
    const after=ticks.find(t=>t.tick>finish.tick&&t.p1.frame===411);
    assert(Math.abs(Math.abs(after.p1.vecX)-4.8)<1e-9);
    assert.equal(b.p1.frame,1);assert.equal(b.p2.frame,1);assert.equal(b.p2.alive,true);
    const gap=ticks.filter(t=>t.outerTick>held.outerTick&&t.outerTick<finish.outerTick);
    assert.equal(gap.filter(t=>t.tick===held.tick).length,23);
  }
});
test("missing authenticated throw pack retains real catch priority, not a slash or fake hurt",()=>{
  const {hits,ticks}=run({missing:true});
  assert.equal(hits.length,0);assert(ticks.some(t=>t.p1.trainingCatch==="eligible"&&t.p1.active==="move"));
});
test("simultaneous sampled Naruto J interrupts Ichigo after the zero-damage catch, preserving both contacts and last freeze",()=>{
  const hooks={stepActor:makeLocalStockStep({capabilities,narutoJ}),pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts,trackQi:true,ichigoThrow:true};
  let b=createLocalDuel({mode:40,fightTime:-1,createActor:createLocalStockActor});
  const go=(a={},c={})=>b=stepLocalDuel(b,[a,c],hooks);
  while(b.p2.x-b.p1.x>27.5)go({right:true},{left:true});
  go({},{attack:true});for(let i=0;i<4;i++)go();
  go({right:true,attack:true});let hit=b.contacts.length?b:null;
  for(let i=0;i<3&&!hit;i++){go();if(b.contacts.length)hit=b;}
  assert(hit);assert.deepEqual(hit.contacts.map(c=>[c.id,c.attacker,c.sourceFrame,c.hpAfter]),[["sh1","p1",406,1000],["k1","p2",132,980]]);
  assert.equal(hit.freeze,3);assert.equal(hit.p1.frame,777);assert.equal(hit.p2.frame,1033);
  for(let i=0;i<70;i++){go();assert(b.contacts.every(c=>c.id!=="sh12"));}
});
