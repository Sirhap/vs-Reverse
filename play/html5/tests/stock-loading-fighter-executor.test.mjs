import assert from "node:assert/strict";
import test from "node:test";
import {createStockInitialLoading,updateStockInitialLoading} from "../core/stock-initial-loading-state.mjs";
import {createStockLoadingFighterExecutor,isVerifiedStockFighterLoadingReceipt,isVerifiedStockKonLoadingReceipt,isVerifiedStockGarraLoadingReceipt,isVerifiedStockMapLoadingReceipt,isVerifiedStockBgmLoadingReceipt} from "../core/stock-loading-fighter-executor.mjs";

const settle=()=>new Promise(resolve=>setImmediate(resolve));
const playable={fighters:["ichigo","naruto"],assists:["kon","garra"],mapId:"xianshi"};
function firstJob(selection={}){
  const s=createStockInitialLoading({...playable,...selection},{barScale:1});
  return updateStockInitialLoading(s,{now:1000});
}
function harness(loadFighterPacks){
  const callbacks=[],boundaries=[];
  return {callbacks,boundaries,executor:createStockLoadingFighterExecutor({
    loadFighterPacks,onCallback:value=>callbacks.push(value),onBoundary:value=>boundaries.push(value),
  })};
}

test("unsupported fighter blocks original job without pretending failure, completion or attempting network",()=>{
  for(const id of ["rukia","naruto"]){
    const state=firstJob({fighters:[id,"naruto"]});
    const {executor,callbacks,boundaries}=harness(()=>assert.fail("unsupported fighter must not fetch"));
    const event=state.events[0];
    assert.equal(executor.dispatch(event),true);
    assert.equal(executor.dispatch(event),false);
    assert.deepEqual(callbacks,[]);
    assert.deepEqual(boundaries,[{type:"loading-resource-boundary",job:state.activeJob,reason:"fighter-not-ported"}]);
    assert.equal(executor.snapshot().dispatched,0);
    assert.deepEqual(executor.snapshot().receipts,[]);
  }
});

test("live supported fighter waits for decode, ignores a duplicate and rejects forged metadata without progress",async()=>{
  const state=firstJob();
  let resolve;
  const {executor,callbacks,boundaries}=harness(({id,seat,signal})=>{
    assert.deepEqual([id,seat,signal.aborted],["ichigo",1,false]);
    return new Promise(y=>{resolve=y;});
  });
  const event=state.events[0];
  assert.equal(executor.dispatch(event),true);
  assert.equal(executor.dispatch(event),false);
  assert.deepEqual(callbacks,[]);
  await settle();
  assert.equal(executor.snapshot().active,state.activeJob);
  const fakeArt={state:"verified",images:{ichigo:{width:97,height:585}}};
  resolve({walk:fakeArt,jump:fakeArt,basic:fakeArt,chain:fakeArt,reciprocal:fakeArt});
  await settle();
  assert.deepEqual(callbacks,[{type:"fail",job:state.activeJob,error:"fighter-packs-unverified"}]);
  assert.deepEqual(boundaries,[]);
  assert.equal(executor.snapshot().stopped.reason,"fighter-packs-unverified");
  assert.deepEqual(executor.snapshot().receipts,[]);
  assert.equal(isVerifiedStockFighterLoadingReceipt({id:"ichigo",seat:1,scope:"stock-native-actor-resources"}),false);
});

test("verify rejection is distinct from unsupported and updates the associated reducer job only",async()=>{
  const state=firstJob();
  let after=state;
  const boundaries=[];
  const executor=createStockLoadingFighterExecutor({
    loadFighterPacks:async()=>{throw new Error("fixture error");},
    onCallback:callback=>{after=updateStockInitialLoading(after,{now:1010,callback});},
    onBoundary:boundary=>boundaries.push(boundary),
  });
  assert.equal(executor.dispatch(state.events[0]),true);
  await settle();
  assert.equal(after.phase,"failed");
  assert.equal(after.completed,0);
  assert.equal(after.barScale,1);
  assert.deepEqual(after.events.map(e=>e.type),["load-failed"]);
  assert.deepEqual(boundaries,[]);
});

test("out-of-order or unrelated events never touch an actor loader",()=>{
  const state=firstJob();
  const {executor,callbacks,boundaries}=harness(()=>assert.fail("unrelated resource"));
  const start=state.events[0];
  assert.equal(executor.dispatch({type:"route",job:start.job,number:1,total:5}),false);
  assert.equal(executor.dispatch({...start,total:4}),false);
  assert.equal(executor.dispatch({...start,job:{...start.job,seat:2}}),false);
  assert.equal(executor.dispatch({...start,job:{kind:"assist",id:"kon",seat:1},number:3}),false);
  assert.equal(executor.dispatch({...start,job:{kind:"map",id:"xianshi",seat:null}}),false);
  assert.deepEqual(callbacks,[]);
  assert.deepEqual(boundaries,[]);
});

test("disposal aborts active in-flight decode and ignores late results",async()=>{
  const state=firstJob();
  let resolve,signal;
  const {executor,callbacks,boundaries}=harness(args=>{
    signal=args.signal;
    return new Promise(y=>{resolve=y;});
  });
  assert.equal(executor.dispatch(state.events[0]),true);
  await settle();
  assert.equal(signal.aborted,false);
  executor.dispose();
  assert.equal(signal.aborted,true);
  resolve({walk:{state:"verified"}});
  await settle();
  assert.deepEqual(callbacks,[]);
  assert.deepEqual(boundaries,[]);
  assert.equal(executor.dispatch(state.events[0]),false);
  assert.equal(executor.snapshot().disposed,true);
});

test("optional Kon mode cannot skip the two native fighter jobs or forge an assist receipt",()=>{
  const state=firstJob();
  const hooks={loadFighterPacks:()=>assert.fail("cannot dispatch before true fighter jobs"),
    onCallback:()=>assert.fail("no callbacks"),onBoundary:()=>assert.fail("no boundary")};
  assert.throws(()=>createStockLoadingFighterExecutor({...hooks,loadKonPacks:true}),TypeError);
  const executor=createStockLoadingFighterExecutor({...hooks,loadKonPacks:()=>assert.fail("cannot jump to Kon")});
  const job=Object.freeze({kind:"assist",id:"kon",seat:1,hasProgress:true});
  assert.equal(executor.dispatch({type:"load-job",job,number:3,total:6}),false);
  assert.equal(executor.dispatch({...state.events[0],job}),false);
  assert.equal(executor.snapshot().assistDispatched,0);
  assert.equal(isVerifiedStockKonLoadingReceipt(Object.freeze({id:"kon",seat:1,scope:"stock-kon-assist-resources"})),false);
});

test("optional Garra and map boundaries cannot bypass the preceding verified jobs",()=>{
  const callbacks={loadFighterPacks:()=>assert.fail("jobs must not be synthesized"),
    onCallback:()=>assert.fail("unexpected callback"),onBoundary:()=>assert.fail("unexpected boundary")};
  assert.throws(()=>createStockLoadingFighterExecutor({...callbacks,loadGarraPacks:true}),TypeError);
  const executor=createStockLoadingFighterExecutor({...callbacks,loadGarraPacks:()=>assert.fail("skipped Garra")});
  const garra=Object.freeze({kind:"assist",id:"garra",seat:2,hasProgress:true});
  const map=Object.freeze({kind:"map",id:"xianshi",seat:null,hasProgress:false});
  assert.equal(executor.dispatch({type:"load-job",job:garra,number:4,total:6}),false);
  assert.equal(executor.dispatch({type:"load-job",job:map,number:5,total:6}),false);
  assert.equal(executor.snapshot().assistDispatched,0);
  assert.equal(isVerifiedStockGarraLoadingReceipt(Object.freeze({id:"garra",seat:2,scope:"stock-garra-assist-resources"})),false);
});

test("map and BGM loader options cannot skip the selected resource queue or mint fake receipts",()=>{
  const hooks={loadFighterPacks:()=>assert.fail("skipped native job"),
    onCallback:()=>assert.fail("unexpected callback"),onBoundary:()=>assert.fail("unexpected boundary")};
  assert.throws(()=>createStockLoadingFighterExecutor({...hooks,loadMapPack:1}),TypeError);
  assert.throws(()=>createStockLoadingFighterExecutor({...hooks,loadBgmTrack:1}),TypeError);
  const executor=createStockLoadingFighterExecutor({...hooks,loadMapPack:()=>assert.fail("skipped map"),
    loadBgmTrack:()=>assert.fail("skipped BGM")});
  const map=Object.freeze({kind:"map",id:"xianshi",seat:null,hasProgress:false});
  const tracks=Object.freeze([{id:"ichigo",url:"assets/bgm/ichigo.mp3",rate:1},
    {id:"naruto",url:"assets/bgm/minren.mp3",rate:1},{id:"map",url:"assets/bgm/city.mp3",rate:1}]);
  const bgm=Object.freeze({kind:"fight-bgm",id:null,seat:null,tracks,hasProgress:true});
  assert.equal(executor.dispatch({type:"load-job",job:map,number:5,total:6}),false);
  assert.equal(executor.dispatch({type:"load-job",job:bgm,number:6,total:6}),false);
  assert.equal(executor.snapshot().bgmTracksDispatched,0);
  assert.equal(isVerifiedStockMapLoadingReceipt(Object.freeze({id:"xianshi",scope:"stock-xianshi-stage-resources"})),false);
  assert.equal(isVerifiedStockBgmLoadingReceipt(Object.freeze({id:null,scope:"stock-original-fight-bgm",tracks})),false);
});

test("Mode40 selected Shikai uses its own exact loader and fails closed for unverified role packs",async()=>{
  const callbacks=[],boundaries=[],requests=[];
  const runtime=createStockLoadingFighterExecutor({mode:40,
    loadFighterPacks:({id,seat})=>{requests.push([id,seat]);return {rukia:{id:"rukia"}};},
    onCallback:callback=>callbacks.push(callback),onBoundary:boundary=>boundaries.push(boundary),
  });
  const job=Object.freeze({kind:"fighter",id:"rukia_shijie",seat:1,hasProgress:true});
  assert.equal(runtime.dispatch({type:"load-job",job,number:1,total:6}),true);
  await settle();
  assert.deepEqual(requests,[["rukia_shijie",1]]);
  assert.deepEqual(boundaries,[]);
  assert.deepEqual(callbacks,[{type:"fail",job,error:"fighter-packs-unverified"}]);
  assert.deepEqual(runtime.snapshot().receipts,[]);
  assert.equal(runtime.takeReady({phase:"ready-boundary",mode:40,total:6,completed:6,activeJob:null,
    ...playable,completedJobs:[job,job,job,job,job,job]}),null);
  runtime.dispose();
});

test("Mode40 training only admits the full six-job queue, unlike the generic legacy loader",()=>{
  const old=firstJob().events[0],callbacks=[],boundaries=[];
  const runtime=createStockLoadingFighterExecutor({mode:40,
    loadFighterPacks:()=>assert.fail("partial training queue must not fetch"),
    onCallback:callback=>callbacks.push(callback),onBoundary:boundary=>boundaries.push(boundary),
  });
  assert.equal(old.total,5);
  assert.equal(runtime.dispatch(old),true);
  assert.deepEqual(boundaries,[{type:"loading-resource-boundary",job:old.job,reason:"training-queue-not-ported"}]);
  assert.deepEqual(callbacks,[]);
  assert.equal(runtime.snapshot().dispatched,0);
  runtime.dispose();
});

test("Mode40 schedules real fighter packs once, does not transfer early, and aborts late decode",async()=>{
  let resolve,signal;
  const callbacks=[];
  const runtime=createStockLoadingFighterExecutor({mode:40,loadFighterPacks:args=>{
    assert.deepEqual([args.id,args.seat],["ichigo",1]);
    signal=args.signal;
    return new Promise(value=>{resolve=value;});
  },onCallback:callback=>callbacks.push(callback),onBoundary:()=>assert.fail("fixed seats are supported")});
  const state=firstJob({fighterModel:{ichigo:{bgm:"assets/bgm/ichigo.mp3",bgmRate:1}}});
  const event=state.events[0];
  assert.equal(event.total,6);
  assert.equal(runtime.dispatch(event),true);
  assert.equal(runtime.dispatch(event),false);
  await settle();
  assert.equal(runtime.takeReady(state),null);
  assert.equal(runtime.snapshot().active,event.job);
  runtime.dispose();
  assert(signal.aborted);
  resolve({walk:{state:"verified"}});
  await settle();
  assert.deepEqual(callbacks,[]);
  assert.deepEqual(runtime.snapshot().receipts,[]);
});
