import assert from "node:assert/strict";
import test from "node:test";
import {createStockInitialLoading,isStockMode40InitialLoadingState,isStockMode40LoadingReady,updateStockInitialLoading}
  from "../core/stock-initial-loading-state.mjs";

const fighterModel={
  ichigo:{name:"黑崎·一护",bgm:"assets/bgm/ichigo.mp3",bgmRate:1},
  naruto:{name:"漩涡·鸣人",bgm:"assets/bgm/minren.mp3",bgmRate:1},
  orihime:{name:"井上·织姬",bgm:"assets/bgm/bleach.mp3",bgmRate:.7},
};
const mapModel={xianshi:{name:"现世",bgm:"assets/bgm/city.mp3"}};
const original={fighters:["ichigo","naruto"],assists:["kon","garra"],mapId:"xianshi",fighterModel,mapModel};
const make=(selection={},options={})=>{
  let s=createStockInitialLoading({...original,...selection},{now:0,barScale:0,panelY:343,...options});
  const step=(now,opts={})=>s=updateStockInitialLoading(s,{now,...opts});
  return {
    read:()=>s,step,
    callback:(now,type,extra={},job=s.activeJob)=>step(now,{callback:{type,job,...extra}}),
  };
};

test("fixed queue and exact loading labels start on the original +1000ms, progress counts the active job",()=>{
  const {read,step,callback}=make({assists:["kon","orihime"]});
  const labels=["正在加载角色：黑崎·一护","正在加载角色：漩涡·鸣人","正在加载辅助角色：kon","正在加载辅助角色：井上·织姬","正在加载场景：现世","正在加载BGM"];
  assert.deepEqual(read().queue.map(x=>x.label),labels);
  assert.equal(read().activeJob,null);
  assert.deepEqual(step(999).events,[]);
  for(let i=0;i<labels.length;i++){
    const r=i===0?step(1000):callback(1000+i*10,"complete");
    const started=r.events.at(-1);
    assert.equal(started.type,"load-job");
    assert.equal(started.message,`${labels[i]}(${i+1}/6)`);
    assert.equal(started.job,r.activeJob);
    assert.equal(r.index,i);
    assert.equal(r.completed,i);
  }
  assert.equal(read().phase,"loading");
  assert.deepEqual(read().activeJob.tracks,[
    {id:"ichigo",url:"assets/bgm/ichigo.mp3",rate:1},
    {id:"naruto",url:"assets/bgm/minren.mp3",rate:1},
    {id:"map",url:"assets/bgm/city.mp3",rate:1},
  ]);
});

test("time alone cannot complete a load job; only exact active progress callbacks update the original bar",()=>{
  const {read,step,callback}=make();
  const first=step(1000).activeJob;
  assert.equal(step(99_999).completed,0);
  assert.equal(read().phase,"loading");
  assert.equal(callback(100_000,"progress",{value:.72},{...first}).barScale,0);
  assert.equal(callback(100_001,"progress",{value:NaN}).barScale,0);
  assert.equal(callback(100_002,"progress",{value:.72}).barScale,.72);
  assert.equal(callback(100_003,"complete").barScale,.72);
  assert.equal(callback(100_004,"progress",{value:1},first).barScale,.72);
  assert.equal(callback(100_005,"progress",{value:.2}).barScale,.2);
  const map=callback(100_008,"complete"); // P2 fighter success only; two assists remain.
  assert.equal(map.activeJob.kind,"assist");
  callback(100_009,"complete");
  const stage=callback(100_010,"complete");
  assert.equal(stage.activeJob.kind,"map");
  assert.equal(stage.activeJob.hasProgress,false);
  assert.equal(callback(100_011,"progress",{value:.99}).barScale,.2);
  assert.equal(callback(100_012,"complete").barScale,.2);
});

test("map-only BGM is appended after its callback, but cannot manufacture a sixth job",()=>{
  const {step,callback,read}=make({fighterModel:{ichigo:{name:"黑崎·一护"},naruto:{name:"漩涡·鸣人"}}});
  assert.equal(read().total,5);
  step(1000);
  for(let i=0;i<4;i++)callback(1001+i,"complete");
  assert.equal(read().activeJob.kind,"map");
  assert.deepEqual(read().bgmTracks,[]);
  const ended=callback(1005,"complete");
  assert.equal(ended.phase,"panel-in");
  assert.deepEqual(ended.bgmTracks,[{id:"map",url:"assets/bgm/city.mp3",rate:1}]);
  assert.equal(ended.activeJob,null);
});

test("mirrored fighters stay independent jobs and retain original duplicate music entries",()=>{
  const {step,callback,read}=make({fighters:["ichigo","ichigo"]});
  const first=step(1000).activeJob;
  const second=callback(1010,"complete").activeJob;
  assert.equal(first.id,second.id);
  assert.notEqual(first,second);
  assert.deepEqual([first.seat,second.seat],[1,2]);
  assert.equal(callback(1011,"complete",{},first).activeJob,second);
  assert.equal(read().completed,1);
  for(let i=0;i<4;i++)callback(1020+i,"complete");
  assert.deepEqual(read().activeJob.tracks.map(x=>x.id),["ichigo","ichigo","map"]);
});

test("final genuine completion opens exactly a one-second eased panel plus two-second hold, never starts battle",()=>{
  const {step,callback}=make({}, {panelY:480,barScale:.35});
  step(1000);
  for(let i=1;i<6;i++)callback(1000+i,"complete");
  const final=callback(2000,"complete");
  assert.equal(final.phase,"panel-in");
  assert.equal(final.panelY,480);
  assert.equal(final.completed,6);
  assert.equal(final.barScale,.35);
  assert.equal(step(2500).panelY,180); // Quadratic easeOut at 0.5 is 0.75.
  assert.equal(step(2999).phase,"panel-in");
  assert.deepEqual(step(3000).events,[{type:"loading-panel-hold",at:3000}]);
  assert.equal(step(4999).phase,"hold");
  const boundary=step(5000);
  assert.equal(boundary.phase,"ready-boundary");
  assert.equal(boundary.panelY,80);
  assert.deepEqual(boundary.events,[{type:"loading-ready-boundary",at:5000}]);
  assert.deepEqual(step(5001).events,[]);
});

test("failed or cancelled active jobs never advance to the finish clock, including stale completions",()=>{
  const {step,callback}=make();
  const active=step(1000).activeJob;
  const failed=callback(1001,"fail",{error:"resource verification failed"});
  assert.equal(failed.phase,"failed");
  assert.equal(failed.completed,0);
  assert.deepEqual(failed.events,[{type:"load-failed",job:active,error:"resource verification failed"}]);
  assert.equal(callback(9999,"complete",{},active).phase,"failed");
  const cancelled=make();
  const old=cancelled.step(1000).activeJob;
  assert.equal(cancelled.step(1001,{cancel:true}).phase,"cancelled");
  assert.equal(cancelled.callback(9999,"complete",{},old).phase,"cancelled");
});

test("allows no random placeholders or missing mode21 pairs, and keeps unavailable initial art unasserted",()=>{
  assert.throws(()=>createStockInitialLoading({...original,assists:["kon"]}),TypeError);
  assert.throws(()=>createStockInitialLoading({...original,mapId:"random"}),TypeError);
  assert.throws(()=>createStockInitialLoading({...original,fighters:["random_bleach","naruto"]}),TypeError);
  const s=createStockInitialLoading(original);
  assert.equal(s.barScale,null);
  assert.equal(s.panelY,null);
  assert.throws(()=>updateStockInitialLoading(s,{now:-1}),TypeError);
});

test("Mode22 shares exact slot labels and queue order but is a distinct loading state",()=>{
  const a=make().read(),b=make({}, {mode:22}).read();
  assert.equal(a.mode,21);
  assert.equal(b.mode,22);
  assert.deepEqual(b.queue,a.queue);
  assert.throws(()=>make({}, {mode:23}),TypeError);
});

test("Mode40 signed execution receives exact six job identities, with independent real evidence ledger and no time-only finish",()=>{
  const h=make({assists:["yoruichi","yoruichi"]},{mode:40});
  const initial=h.read();
  assert(isStockMode40InitialLoadingState(initial));
  assert(!isStockMode40InitialLoadingState({...initial}));
  assert.throws(()=>updateStockInitialLoading({...initial},{now:1000}),TypeError);
  assert.equal(h.step(999).activeJob,null);
  h.step(1000);
  const receipts=[],jobs=[];
  for(let i=0;i<6;i++){
    const job=h.read().activeJob,receipt=Object.freeze({testResource:i});
    assert.equal(h.callback(3000+i*2,"complete",{receipt},{...job}).activeJob,job);
    h.callback(3001+i*2,"complete",{receipt},job);
    jobs.push(job);receipts.push(receipt);
  }
  const {phase,completedJobs,completedReceipts}=h.read();
  assert.equal(phase,"panel-in");
  assert.deepEqual(jobs.map(j=>[j.kind,j.id,j.seat]),[
    ["fighter","ichigo",1],["fighter","naruto",2],["assist","yoruichi",1],["assist","yoruichi",2],
    ["map","xianshi",null],["fight-bgm",null,null],
  ]);
  assert(Object.isFrozen(completedJobs));assert(Object.isFrozen(completedReceipts));
  assert(jobs.every((job,i)=>job===completedJobs[i]&&receipts[i]===completedReceipts[i]));
  assert.equal(jobs[5].tracks.at(-1).url,"assets/bgm/city.mp3");
  assert.equal(h.step(4010).phase,"panel-in");
  assert.equal(h.step(4011).phase,"hold");
  assert(!isStockMode40LoadingReady(h.step(6010)));
  const terminal=h.step(6011);
  assert(isStockMode40LoadingReady(terminal));
  assert(!isStockMode40LoadingReady({...terminal}));
  assert.deepEqual(terminal.events,[{type:"loading-ready-boundary",at:6011}]);
  assert.deepEqual(h.step(6012).events,[]);
});
