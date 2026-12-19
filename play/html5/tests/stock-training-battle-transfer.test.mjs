import assert from "node:assert/strict";
import test from "node:test";
import {createStockInitialLoading,isStockMode40LoadingReady,updateStockInitialLoading} from "../core/stock-initial-loading-state.mjs";
import {advanceStockTrainingBattleTransfer,beginStockTrainingBattleTransfer,completeStockTrainingBattleBuild,
  createStockTrainingCover,isStockTrainingBattleBuildRequest,openStockTrainingCover,stepStockTrainingCover}
  from "../core/stock-training-battle-transfer.mjs";

test("original 30Hz loading cover retains drawn F26 until the following UI callback",()=>{
  let overlay=createStockTrainingCover();
  assert.deepEqual([overlay.fps,overlay.frame,overlay.attached],[30,10,true]);
  assert.equal(stepStockTrainingCover(overlay,{battleOuter:true}).state,overlay);
  assert.throws(()=>openStockTrainingCover(overlay),TypeError);
  for(let frame=11;frame<=26;frame++){
    const next=stepStockTrainingCover(overlay,{uiAnimation:true});
    overlay=next.state;
    assert.equal(overlay.frame,frame);
    assert.deepEqual(next.events,[]);
  }
  assert(overlay.callbackPending);
  assert.throws(()=>openStockTrainingCover(overlay),TypeError);
  const terminal=stepStockTrainingCover(overlay,{uiAnimation:true});
  assert.deepEqual(terminal.events,[{type:"transition-complete"}]);
  assert.deepEqual([terminal.state.frame,terminal.state.attached,terminal.state.callbackPending],[26,true,false]);
});

test("original Training builds action under F45; outbound has pre-FPS-switch divider and detaches on callback after F61",()=>{
  let cover=createStockTrainingCover();
  for(let i=0;i<17;i++)cover=stepStockTrainingCover(cover,{uiAnimation:true}).state;
  let overlay=openStockTrainingCover(cover);
  assert.deepEqual([overlay.fps,overlay.frame,overlay.attached],[30,45,true]);
  assert.equal(stepStockTrainingCover(overlay,{uiAnimation:true}).state,overlay);
  for(let frame=46;frame<=61;frame++){
    const next=stepStockTrainingCover(overlay,{battleOuter:true});
    overlay=next.state;
    assert.equal(overlay.frame,frame);
    assert.deepEqual(next.events,[]);
    assert(overlay.attached);
  }
  const detached=stepStockTrainingCover(overlay,{battleOuter:true});
  assert.deepEqual(detached.events,[{type:"detach-transition"}]);
  assert.deepEqual([detached.state.frame,detached.state.attached],[61,false]);
  const stopped=stepStockTrainingCover(detached.state,{battleOuter:true});
  assert.deepEqual(stopped.events,[]);assert(!stopped.state.running);
});

test("lookalike packets and a real timer boundary without six signed resource receipts cannot request a build",()=>{
  let ready=createStockInitialLoading({fighters:["ichigo","naruto"],assists:["kon","garra"],mapId:"xianshi",
    fighterModel:{ichigo:{bgm:"ichigo"},naruto:{bgm:"naruto"}},mapModel:{xianshi:{bgm:"map"}}},{mode:40});
  const initial=ready;
  ready=updateStockInitialLoading(ready,{now:1000});
  const receipts=[];
  for(let i=0;i<6;i++){
    const receipt=Object.freeze({kind:ready.activeJob.kind});receipts.push(receipt);
    ready=updateStockInitialLoading(ready,{now:1001+i,callback:{type:"complete",job:ready.activeJob,receipt}});
  }
  ready=updateStockInitialLoading(ready,{now:4006});
  assert(isStockMode40LoadingReady(ready));
  const forgedResources=Object.freeze({mode:40,receipts:Object.freeze(receipts)});
  for(const packet of [initial,{...ready},ready])
    assert.equal(beginStockTrainingBattleTransfer(packet,forgedResources),null);
  const fabricated=frozenState("awaiting-build");
  const fakeRequest=Object.freeze({type:"build-training",mode:40});
  assert(!isStockTrainingBattleBuildRequest(fakeRequest));
  assert.equal(advanceStockTrainingBattleTransfer(fabricated,{uiAnimation:true}).state,fabricated);
  const rejected=completeStockTrainingBattleBuild(fabricated,fakeRequest);
  assert.equal(rejected.state,fabricated);assert.deepEqual(rejected.events,[]);
});

function frozenState(phase){
  return Object.freeze({mode:40,phase,overlay:createStockTrainingCover(),actionEnabled:false});
}
