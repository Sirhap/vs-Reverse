import test from "node:test";
import assert from "node:assert/strict";
import {createLocalDuel,stepLocalDuel} from "../core/local-duel-state.mjs";
import {createLocalStockActor,makeLocalStockStep} from "../core/local-duel-actors.mjs";
import {pushLocalStockBodies,resolveLocalStockContacts} from "../core/local-duel-contact.mjs";
const hooks={continueOrdinaryTimeout:true,stepActor:makeLocalStockStep({
  capabilities:{p1:["walk","jump"],p2:["walk","jump"]}}),pushBodies:pushLocalStockBodies,resolveContacts:resolveLocalStockContacts};
const step=(b,keys=[])=>stepLocalDuel(b,keys,hooks);
function head(tick){
  let b=createLocalDuel({createActor:createLocalStockActor,fightTime:1});
  while(b.outerTick<tick)b=step(b);
  return b;
}
const walk=[{left:true},{right:true}];
const close=(a,b)=>Math.abs(a-b)<1e-8;

test("real zero wall consumes old grounded vectors once, then idles and continues the source divider",()=>{
  let b=head(54);
  while(b.outerTick<61)b=step(b,walk);
  const old=b;
  b=step(b,walk);
  assert.equal(b.phase,"time-over");
  assert(b.ordinaryTimeoutWorld&&b.animation);
  assert.equal(b.clock.snapshot().displayTime,0);
  assert.deepEqual(b.result.outcome,{draw:true,winner:null,loser:null});
  assert(close(b.p1.x,old.p1.x-3)&&close(b.p2.x,old.p2.x+4));
  assert.deepEqual([b.p1.frame,b.p2.frame,b.p1.vecX,b.p2.vecX],[1,1,0,0]);
  let children=[b.p1.idleFrame],second=[b.p2.idleFrame];
  for(let k=0;k<7;k++){
    const p=b;
    b=step(b,walk);
    assert.deepEqual([b.p1.x,b.p2.x,b.result],[p.p1.x,p.p2.x,p.result]);
    children.push(b.p1.idleFrame);second.push(b.p2.idleFrame);
  }
  assert.deepEqual(children,[3,3,4,4,5,5,6,6]);
  assert.deepEqual(second,children);
});

test("new K at zero is not admitted; an already launched living K still lands",()=>{
  const input=[{jump:true}], late=step(head(61),input);
  assert(late.ordinaryTimeoutWorld&&!late.p1.inAir);
  assert.equal(late.p1.frame,1);
  let b=head(52);
  while(b.outerTick<61)b=step(b,input);
  assert(b.p1.inAir);
  const old=b;
  b=step(b,input);
  assert(b.ordinaryTimeoutWorld&&b.p1.inAir&&b.p1.y<old.p1.y);
  const frames=new Set();
  for(let i=0;i<110;i++){
    b=step(b,input);
    frames.add(b.p1.frame);
    assert.deepEqual([b.p1.hp,b.p2.hp,b.contacts.length,b.clock.snapshot().displayTime],[1000,1000,0,0]);
  }
  assert(frames.has(64)&&frames.has(75)&&frames.has(1)&&!frames.has(69),JSON.stringify([...frames]));
  assert.equal(b.p1.y,570);
});

function naturalStandingJ1(pressAfter, hp=1000, ordinaryKo=false){
  const rules={...hooks,continueTimeoutContact:true,allowOrdinaryGroundKo:ordinaryKo,
    stepActor:makeLocalStockStep({capabilities:{p1:["walk","ground-j1"],p2:["walk"]}})};
  let b=createLocalDuel({createActor:createLocalStockActor,fightTime:1});
  if(hp!==1000)b={...b,p2:{...b.p2,hp}}; // Lethal comparison fixture only.
  while(b.p2.x-b.p1.x>43)b=stepLocalDuel(b,[{right:true},{left:true}],rules);
  const rows=[];
  while(b.outerTick<73){
    b=stepLocalDuel(b,b.outerTick===pressAfter?[{attack:true}]:[],rules);
    rows.push(b);
  }
  return rows;
}

test("existing F131 contact on true zero can react and freeze without damage or score",()=>{
  const rows=naturalStandingJ1(55);
  const z=rows.find(r=>r.phase==="time-over");
  assert.equal(z.outerTick,62);
  assert.deepEqual(z.result.outcome,{draw:true,winner:null,loser:null});
  const c=z.contacts[0];
  assert.deepEqual([z.p1.frame,c?.sourceFrame,c?.hpBefore,c?.hpAfter,c?.rawDamage,c?.hpLost,c?.hpLocked],
    [131,131,1000,1000,40,0,true]);
  assert(c.hitRect.width>0&&c.hitRect.height>0);
  assert.deepEqual([z.p2.active,z.p2.frame,z.p2.hp,z.p2.alive,z.freeze],["hurt",1033,1000,true,3]);
  assert.deepEqual([z.p1.qi,z.p2.qi].map(v=>Math.round(v*10)),[68,32]);
  assert.deepEqual(rows.filter(r=>r.outerTick>=63&&r.outerTick<=65).map(r=>r.freeze),[2,1,0]);
  assert.equal(rows.filter(r=>r.contacts.length).length,1);
});

test("the same F131 earlier really damages before zero, or genuinely KOs without TIME OVER",()=>{
  const rows=naturalStandingJ1(53);
  const hit=rows.find(r=>r.contacts.length);
  const z=rows.find(r=>r.phase==="time-over");
  assert.deepEqual([hit.outerTick,hit.contacts[0].sourceFrame,hit.p2.hp,z.outerTick,z.result.outcome.winner],[60,131,960,64,1]);
  const koRows=naturalStandingJ1(53,40,true);
  const ko=koRows.find(r=>r.phase==="ko-result");
  assert.deepEqual([ko.outerTick,ko.p2.hp,ko.p2.alive,ko.clock.snapshot().displayTime,ko.ko.result.cause],[60,0,false,1,"ko"]);
  assert(!koRows.some(r=>r.phase==="time-over"));
});
