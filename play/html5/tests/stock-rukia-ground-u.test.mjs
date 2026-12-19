import assert from "node:assert/strict";
import test from "node:test";
import {createStockRukiaWalk,stepStockRukiaWalk} from "../core/stock-rukia-walk.mjs";
import {enterStockRukiaJ1,enterStockRukiaJ1FromSpawn,isStockRukiaJ1FromSpawn,stepStockRukiaJ1} from "../core/stock-rukia-j1.mjs";
import {enterStockRukiaJ2,isStockRukiaJ2FromSpawn,stepStockRukiaJ2} from "../core/stock-rukia-j2.mjs";
import {enterStockRukiaJ3,isStockRukiaJ3FromSpawn,stepStockRukiaJ3} from "../core/stock-rukia-j3.mjs";
import {XIANSHI_STAGE} from "../core/xianshi-stage.mjs";
import {enterStockRukiaGroundU,enterStockRukiaGroundUFromSpawn,enterStockRukiaGroundUFromJ1,enterStockRukiaGroundUFromSpawnJ1,enterStockRukiaGroundUFromSpawnJ3,stepStockRukiaGroundU,isStockRukiaGroundUState,isStockRukiaGroundUReceipt,
  STOCK_RUKIA_GROUND_U} from "../core/stock-rukia-ground-u.mjs";
const s=XIANSHI_STAGE;
const birth=()=>createStockRukiaWalk({x:s.p1pos.x,y:s.playerBottom,facing:1});
function walkFar(){
  let w=birth();
  for(let i=0;i<20;i++)w=stepStockRukiaWalk(w,{left:true,animate:i%2===0,targetX:s.p2pos.x}).state;
  const moving=w;
  for(let i=0;i<12;i++)w=stepStockRukiaWalk(w,{animate:i%2===0,targetX:s.p2pos.x}).state;
  return {moving,settled:w};
}

test("actual left walk from birth, settling and facing east creates a physically far stationary neutral U",()=>{
  const {moving,settled}=walkFar();
  assert.equal(enterStockRukiaGroundU(moving,{skill:true}),null);
  assert.equal(enterStockRukiaGroundU(birth(),{skill:true}),null,"original births overlap at F345");
  assert.deepEqual([settled.x,settled.facing,settled.vecX],[314.1,1,0]);
  assert.equal(enterStockRukiaGroundU({...settled},{skill:true}),null);
  assert.equal(enterStockRukiaGroundU(settled,{skill:true,attack:true}),null);
  assert.equal(enterStockRukiaGroundU(settled,{skill:true,right:true}),null);
  assert.equal(enterStockRukiaGroundU(settled,{skill:true},{grounded:false}),null);
  assert.equal(enterStockRukiaGroundU(settled,{skill:false}),null);
  let {state,receipt}=enterStockRukiaGroundU(settled,{skill:true},{qi:20});
  assert(isStockRukiaGroundUState(state));assert(isStockRukiaGroundUReceipt(receipt));
  assert.equal(receipt.proof,"far");
  assert(!isStockRukiaGroundUReceipt({...receipt}));
  assert.deepEqual(stepStockRukiaGroundU(state,{worldRan:false}),{state,receipt:null});
  assert.throws(()=>stepStockRukiaGroundU({...state}),TypeError);
  const rows=[receipt];
  for(let i=0;i<80&&state.phase!=="idle";i++){
    ({state,receipt}=stepStockRukiaGroundU(state,{animation:i%2===0}));
    rows.push(receipt);
  }
  assert(rows.every(row=>row.x===settled.x&&row.y===570&&row.vecX===0&&row.vecY===0));
  const events=rows.flatMap(row=>row.events);
  assert.deepEqual(events.filter(e=>e.type==="swing").map(e=>[e.frame,e.soundId,e.inPoint44100]),[[339,77,undefined],[341,82,2800]]);
  assert.deepEqual(events.filter(e=>e.type==="ground-u-shine").map(e=>[e.frame,e.color,e.alpha]),[[341,0x2ab3fb,.2]]);
  assert.deepEqual(rows.filter(r=>r.sourceFrame===348).map(r=>r.actionState),[11,11]);
  assert.deepEqual(rows.filter(r=>r.sourceFrame===349).map(r=>r.actionState),[40,40]);
  assert.equal(events.find(e=>e.type==="idle").callbackFrame,368);
  assert(!rows.some(r=>r.sourceFrame===368));
  assert.deepEqual([state.frame,state.qi,state.actionState],[1,25,0]);
  assert.deepEqual(Object.keys(STOCK_RUKIA_GROUND_U.marker).map(Number),[341,342,343,344,345]);
});


test("separate from-spawn proof requires exact signed warm idle; never widens legacy far",()=>{
  const cold=birth(), warm=stepStockRukiaWalk(cold,{animate:true,targetX:s.p2pos.x}).state;
  assert.equal(enterStockRukiaGroundUFromSpawn(cold,{skill:true}),null);
  assert.equal(enterStockRukiaGroundUFromSpawn({...warm},{skill:true}),null);
  assert.equal(enterStockRukiaGroundUFromSpawn(walkFar().settled,{skill:true}),null);
  assert.equal(enterStockRukiaGroundUFromSpawn(warm,{skill:true,attack:true}),null);
  assert.equal(enterStockRukiaGroundU(warm,{skill:true}),null);
  let {state,receipt}=enterStockRukiaGroundUFromSpawn(warm,{skill:true},{animation:true});
  assert(isStockRukiaGroundUState(state));assert(isStockRukiaGroundUReceipt(receipt));
  assert.deepEqual([state.proof,state.x,state.y,state.facing,state.frame,state.qi],["from-spawn",374.1,570,1,338,5]);
  assert.deepEqual(receipt.targetBirth,{fighterId:"naruto",actorSymbol:737,frame:1,x:637.1,y:570,facing:-1});
  assert.deepEqual(receipt.events.map(e=>[e.type,e.frame]),[["ground-u-request",337],["qi",338]]);
  let marker;
  for(let tick=0;tick<40&&state.phase==="ground-u";tick++){
    ({state,receipt}=stepStockRukiaGroundU(state,{animation:true}));
    if(receipt.sourceFrame===345)marker=receipt;
    assert.equal(receipt.proof,"from-spawn");
    assert(!Object.hasOwn(receipt,"contact"));
  }
  assert(isStockRukiaGroundUReceipt(marker));
  assert.equal(state.frame,1);
});

test("owned far J1→U accepts committed 157–162, pays earlier vector once, never queues",()=>{
  const farWalk=walkFar().settled;
  const toFrame=(walk,frame)=>{
    let j=enterStockRukiaJ1(walk,{attack:true},{grounded:true,alive:true});
    while(j.frame<frame)j=stepStockRukiaJ1(j,{animation:true});
    return j;
  };
  for(const f of [157,162]){
    const j=toFrame(farWalk,f);
    const admitted=enterStockRukiaGroundUFromJ1(j,{skill:true},{constrainedX:j.x,animation:true,tick:40});
    assert(admitted);
    assert.equal(admitted.state.x,j.x+j.vecX*.5);
    assert.deepEqual([admitted.state.vecX,admitted.state.frame,admitted.state.qi,admitted.state.proof],[0,338,5,"far-j1"]);
    assert.equal(admitted.receipt.tick,41);
    assert.equal(admitted.receipt.events[0].grantFrame,f);
    assert.equal(stepStockRukiaGroundU(admitted.state,{animation:false}).state.x,admitted.state.x);
  }
  for(const f of [156,163])assert.equal(enterStockRukiaGroundUFromJ1(toFrame(farWalk,f),{skill:true}),null);
  const allowed=toFrame(farWalk,157);
  assert.equal(enterStockRukiaGroundUFromJ1(allowed,{skill:false}),null);
  assert.equal(enterStockRukiaGroundUFromJ1(allowed,{skill:true,attack:true}),null);
  assert.equal(enterStockRukiaGroundUFromJ1({...allowed},{skill:true}),null);
  assert.equal(enterStockRukiaGroundUFromJ1(toFrame(birth(),157),{skill:true}),null);
});

test("near J1→U keeps warm birth provenance across native lunge, not clones or repositioned J1",()=>{
  const cold=birth(),warm=stepStockRukiaWalk(cold,{animate:true,targetX:s.p2pos.x}).state;
  const j={attack:true},opts={grounded:true,alive:true},u={skill:true};
  const enter=enterStockRukiaGroundUFromSpawnJ1;
  for(const walk of [cold,{...warm},walkFar().settled])assert.equal(enterStockRukiaJ1FromSpawn(walk,j,opts),null);
  const at=(start,frame)=>{
    while(start.frame<frame)start=stepStockRukiaJ1(start,{animation:true});
    return start;
  };
  const start=enterStockRukiaJ1FromSpawn(warm,j,opts);
  assert(isStockRukiaJ1FromSpawn(start));
  const early=at(start,157),late=at(start,162);
  for(const invalid of [at(start,156),at(start,163),{...early},at(enterStockRukiaJ1(warm,j,opts),157),
    at(stepStockRukiaJ1(start,{constrainedX:start.x+1}),157)])assert.equal(enter(invalid,u),null);
  assert.equal(enter(early,{...u,...j}),null);
  assert.equal(enter(early,u,{constrainedX:early.x+.01}),null);
  assert.equal(enterStockRukiaGroundUFromJ1(early,u),null);
  for(const prior of [early,late]){
    const x=prior.x+prior.vecX*.5;
    let {state,receipt}=enter(prior,u,{animation:true,constrainedX:prior.x});
    const origin=state.chainOrigin;
    assert(Object.isFrozen(origin));
    assert.equal(origin,receipt.chainOrigin);
    assert.deepEqual(origin,{birthX:374.1,birthY:570,birthFacing:1,grantFrame:prior.frame,
      priorX:prior.x,postSpendX:x,chainEntrySpend:x-prior.x});
    assert.deepEqual([state.proof,state.x,state.frame,state.vecX],["from-spawn-j1",x,338,0]);
    ({state,receipt}=stepStockRukiaGroundU(state,{animation:true}));
    assert.equal(state.x,x);
    assert.equal(receipt.chainOrigin,origin);
  }
});

test("near J1→J2→J3→U only accepts intact owned birth chase and the F223–235 grant",()=>{
  const warm=stepStockRukiaWalk(birth(),{animate:true,targetX:s.p2pos.x}).state;
  const j={attack:true},opts={grounded:true,alive:true},u={skill:true};
  const enter=enterStockRukiaGroundUFromSpawnJ3;
  let world=0;
  const at=(a,f,step)=>{while(a.frame<f)a=step(a,{animation:world++%2===0});return a;};
  const j1=at(enterStockRukiaJ1FromSpawn(warm,j,opts),157,stepStockRukiaJ1);
  const j2=at(enterStockRukiaJ2(j1,j),184,stepStockRukiaJ2);
  const j3=enterStockRukiaJ3(j2,j);
  assert(isStockRukiaJ2FromSpawn(j2));assert(isStockRukiaJ3FromSpawn(j3));
  const early=at(j3,222,stepStockRukiaJ3),allowed=at(early,223,stepStockRukiaJ3);
  const last=at(allowed,235,stepStockRukiaJ3),late=at(last,236,stepStockRukiaJ3);
  for(const rejected of [early,late,{...allowed},at(enterStockRukiaJ3(j2,j,{constrainedX:j2.x+1}),223,stepStockRukiaJ3),
    at(stepStockRukiaJ3(j3,{constrainedX:j3.x+.01}),223,stepStockRukiaJ3)])assert.equal(enter(rejected,u),null);
  assert.equal(enter(allowed,u,{constrainedX:allowed.x+.01}),null);
  assert.equal(enter(allowed,{...u,...j}),null);
  for(const prior of [allowed,last]){
    const accepted=enter(prior,u,{animation:true});
    assert(accepted);assert(isStockRukiaGroundUReceipt(accepted.receipt));
    assert.deepEqual([accepted.state.proof,accepted.state.frame,accepted.receipt.grantFrame],
      ["from-spawn-j3",338,prior.frame]);
    assert(Math.abs(accepted.state.x-439.5)<1e-9);
    assert.equal(accepted.state.chainOrigin.firstOverlapFrame,344);
    assert.equal(accepted.receipt.chainOrigin,accepted.state.chainOrigin);
  }
});
