import assert from "node:assert/strict";
import test from "node:test";
import {
  createStockLoadingToBattle,advanceStockLoadingToBattleTransition,completeStockLoadingToBattleBuild,
  createStockFirstRoundIntroController,completeStockFirstRoundIntroTransition,advanceStockFirstRoundIntroController,
  advanceStockFirstRoundIntroUi,requestStockFirstRoundIntroSkip,readStockFirstRoundIntro,
} from "../core/stock-first-round-intro.mjs";

const actors=[{id:"ichigo",actionState:0},{id:"naruto",actionState:0}];
const intro=(seat,sourceFrame)=>({type:"intro-idle",seat,id:actors[seat-1].id,sourceFrame,drained:true});
function run(){
  let s=createStockFirstRoundIntroController();
  return {read:()=>readStockFirstRoundIntro(s),
    out:()=>{const r=completeStockFirstRoundIntroTransition(s);s=r.state;return r.events;},
    world:(props={})=>{const r=advanceStockFirstRoundIntroController(s,{worldRan:true,actors,...props});s=r.state;return r.events;},
    ui:callback=>{const r=advanceStockFirstRoundIntroUi(s,{callback});s=r.state;return r.events;},
    skip:userRequested=>{const r=requestStockFirstRoundIntroSkip(s,{userRequested});s=r.state;return r.events;},
  };
}
function tick(run,times,props){
  for(let i=0;i<times;i++)assert.deepEqual(run.world(props),[]);
}
function first(r,seat){
  return [{type:"actor-intro",seat,id:actors[seat-1].id,label:"开场",startFrame:seat===1?861:1118,
    idleFrame:seat===1?922:1179,actionState:60}];
}

test("real outgoing callback gates camera and exact 30 following world callbacks before Ichigo F861",()=>{
  const r=run();
  tick(r,300);
  assert.equal(r.read().step,-1);
  r.out();
  assert.deepEqual(r.world({worldRan:false}),[]);
  assert.equal(r.read().step,0);
  assert.deepEqual(r.world(),[{type:"camera-focus-intro",seat:1,zoom:3.5}]);
  assert.equal(r.read().hold,30);
  tick(r,30);
  assert.deepEqual(r.world(),first(r,1));
  assert.deepEqual([r.read().hold,r.read().waitingSeat,r.read().focusSeat],[18,1,1]);
  assert.equal(r.read().actionEnabled,false);
});

test("real state-60 idle/drain F922 turns to P2 only after exactly 18 post-intro callbacks",()=>{
  const r=run();r.out();r.world();tick(r,30);r.world();
  tick(r,90,{actors:[{id:"ichigo",actionState:60},actors[1]]});
  tick(r,3,{introIdle:intro(2,1179)});
  tick(r,3,{introIdle:intro(1,921)});
  tick(r,3,{introIdle:{...intro(1,922),drained:false}});
  assert.equal(r.read().hold,18);
  assert.deepEqual(r.world({introIdle:intro(1,922)}),[]);
  assert.equal(r.read().hold,17);
  tick(r,17);
  assert.deepEqual(r.world(),[{type:"camera-focus-intro",seat:2,zoom:3.5}]);
  tick(r,30);
  assert.deepEqual(r.world(),first(r,2));
});

test("Naruto F1179 comes before 18 callback hold and then camera resume six callbacks before original F10",()=>{
  const r=run();r.out();r.world();tick(r,30);r.world();
  r.world({introIdle:intro(1,922)});tick(r,17);r.world();tick(r,30);r.world();
  assert.equal(r.read().waitingSeat,2);
  tick(r,90,{actors:[actors[0],{id:"naruto",actionState:60}]});
  assert.equal(r.read().hold,18);
  assert.deepEqual(r.world({introIdle:intro(2,1179)}),[]);
  tick(r,17);
  assert.deepEqual(r.world(),[{type:"camera-resume-intro"}]);
  assert.equal(r.read().focusSeat,null);
  tick(r,6);
  assert.deepEqual(r.world(),[{type:"show-start",round:1,sourceFrame:10}]);
  assert.equal(r.read().opening.rootFrame,10);
});

test("authored ROUND/FIGHT consume their old native UI/number clocks and F88 unlocks only next eligible world",()=>{
  const r=run();r.out();r.world();tick(r,30);r.world();
  r.world({introIdle:intro(1,922)});tick(r,17);r.world();tick(r,30);r.world();
  r.world({introIdle:intro(2,1179)});tick(r,17);r.world();tick(r,6);r.world();
  const sounds=[];
  for(let f=11;f<=88;f++){
    sounds.push(...r.ui("round-ui").filter(e=>e.type==="sound"));
    sounds.push(...r.ui("round-number").filter(e=>e.type==="sound"));
    if(f<88)assert.deepEqual(r.world(),[]);
  }
  assert.deepEqual(sounds.map(x=>[x.track,x.sourceFrame,x.soundId]),[["root",12,143],["number",16,150],["root",58,165]]);
  assert.equal(r.read().opening.rootFrame,88);
  assert.equal(r.read().actionEnabled,false);
  assert.deepEqual(r.world({worldRan:false}),[]);
  assert.deepEqual(r.world(),[{type:"round-open",rootFrame:88,appliesToNextWall:true}]);
  assert.deepEqual([r.read().actionEnabled,r.read().timerEnabled,r.read().allowLoseHP],[true,true,true]);
  assert.deepEqual(r.world(),[]);
});

test("explicit pre-UI user skip is separate and its 30 callback wait does not invent ROUND/FIGHT",()=>{
  const r=run();r.out();r.world();
  assert.deepEqual(r.skip(false),[]);
  assert.deepEqual(r.skip(true).map(e=>e.type),["intro-quick-transition","camera-resume-intro","intro-hud-fad-in",
    "actor-forced-idle","actor-forced-idle"]);
  assert.equal(r.read().skipped,true);
  assert.deepEqual(r.skip(true),[]);
  tick(r,30);
  assert.deepEqual(r.world(),[{type:"round-open",skipped:true,appliesToNextWall:true}]);
  assert.equal(r.read().opening,null);
  const early=run();
  assert.deepEqual(early.skip(true).map(e=>e.type).slice(0,1),["intro-quick-transition"]);
  tick(early,2);
  early.out();
  assert.deepEqual([early.read().step,early.read().hold,early.read().skipped],[0,28,false]); // regular F61 callback still happens
  tick(early,28);
  assert.deepEqual(early.world(),[{type:"camera-focus-intro",seat:1,zoom:3.5}]);
});

test("fake six-job timer ready or fake stage build cannot create a transfer",()=>{
  const phase={mode:21,phase:"ready-boundary",completed:6,total:6,activeJob:null,panelY:80,panelProgress:1,
    panelStarted:1000,lastNow:4000,events:[{type:"loading-ready-boundary",at:4000}],
    fighters:["ichigo","naruto"],assists:["kon","garra"],mapId:"xianshi"};
  assert.throws(()=>createStockLoadingToBattle({loadingState:phase,receipts:Array(6).fill({state:"verified"})}),TypeError);
  assert.throws(()=>advanceStockLoadingToBattleTransition({phase:"incoming"},{stageCallback:true,stageFps:30}),TypeError);
  assert.throws(()=>completeStockLoadingToBattleBuild({phase:"awaiting-game-build"},{},{gameBuilt:true}),TypeError);
});

test("a later team seat intro requires an actual signed candidate pack, not a copied actor descriptor",()=>{
  for(const teamIntroSeat of [1,2])assert.throws(()=>createStockFirstRoundIntroController({
    candidate:{id:"chad",start:941,idle:965},teamIntroSeat,round:2}),TypeError);
  assert.throws(()=>createStockFirstRoundIntroController({teamIntroSeat:1,round:2}),TypeError);
});

test("two-seat team intro cannot be created from copied roster or actor descriptors",()=>{
 const teamPair=[{id:"chad",pack:{stageTwo:{id:"chad",start:944,idle:968}}},{id:"sasuke",pack:{candidate:{id:"sasuke",start:889,idle:950}}}];
 assert.throws(()=>createStockFirstRoundIntroController({teamPair,teamResources:{mode:12,receipt:{completed:10},teams:[[teamPair[0]],[teamPair[1]]]},round:2}),TypeError);
 assert.throws(()=>createStockFirstRoundIntroController({teamPair,round:1}),TypeError);
});
