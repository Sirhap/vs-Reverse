import test from "node:test";
import assert from "node:assert/strict";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts} from "../core/local-duel-contact.mjs";
import * as narutoJ from "../core/stock-naruto-j.mjs";
const caps={p1:["walk","ground-j1","ichigo-ground-u"],p2:["walk","ground-j1"]};
function run({mirror=false,hp=1000,press={skill:true}}={}){
 const hooks={stepActor:makeLocalStockStep({capabilities:caps,narutoJ}),pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts,trackQi:true,ichigoThrow:true,ichigoThrow2:true};
 let b=createLocalDuel({mode:40,fightTime:-1,createActor:createLocalStockActor});
 if(mirror)b={...b,p1:createLocalStockActor("ichigo",{x:550,y:570,facing:-1,slot:"p1"}),p2:createLocalStockActor("naruto",{x:320,y:570,facing:1,slot:"p2"})};
 b={...b,p2:{...b.p2,hp}};const ticks=[];
 const go=(a={},c={})=>{b=stepLocalDuel(b,[a,c],hooks);ticks.push(b);};
 const a=mirror?{left:true}:{right:true},c=mirror?{right:true}:{left:true};
 for(let i=0;i<60&&Math.abs(b.p2.x-b.p1.x)>27.5;i++)go(a,c);
 go({...a,...press},c);for(let i=0;i<300;i++)go();
 return {b,ticks,hits:ticks.flatMap(t=>t.contacts)};
}
test("true mirrored 摔2 zero-power opening then 150-power Type6 launches from independent F453 marker",()=>{
 for(const mirror of [false,true])for(const hp of [1000,90,0]){
  const {b,ticks,hits}=run({mirror,hp});
  assert.deepEqual(hits.map(h=>[h.id,h.sourceFrame,h.hitType,h.hpBefore,h.hpAfter]),[["sh2",448,11,hp,hp],["sh22",453,6,hp,Math.max(0,hp-150)]]);
  const opening=ticks.find(t=>t.contacts[0]?.id==="sh2"),finish=ticks.find(t=>t.contacts[0]?.id==="sh22");
  assert.deepEqual([opening.p2.frame,opening.p1.qi,opening.freeze],[1033,20,24]);
  assert.deepEqual([finish.p2.frame,finish.p1.vecX,finish.p2.vecX,finish.p2.vecY,finish.freeze],[1033,mirror?-6:6,mirror?-10:10,-16,24]);
  assert(Math.min(...ticks.map(t=>t.p2.y))<480);
  for(const frame of [1046,1051,1061,1070,1079])assert(ticks.some(t=>t.p2.frame===frame),"original reaction F"+frame);
  assert.equal(b.p1.frame,1);assert.equal(b.p2.frame,1);assert.equal(b.p2.alive,true);
 }
});
test("true eligible simultaneous direction J+U consumes earlier 摔1, not 摔2",()=>{
 const {hits}=run({press:{attack:true,skill:true}});
 assert.deepEqual(hits.map(h=>h.id),["sh1","sh12"]);
});
