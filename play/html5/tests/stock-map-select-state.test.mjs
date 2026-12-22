import assert from "node:assert/strict";
import test from "node:test";
import {createStockMapSelect,stockMapSelectEntrance,updateStockMapSelect} from "../core/stock-map-select-state.mjs";

const maps="random xianshi liuhunjie jingyantin shuangji shihunjietongdao jianchang zoulang muyecun wenquan pubu louding yuzhibocun senlin wuyingcun"
  .split(" ").map(id=>({id,random:id==="random"}));
const fighters=["ichigo","naruto"],assists=["kon","garra"],now=2000;
function run(options={}){
  let s=createStockMapSelect(maps,{fighters,assists,now,...options});
  return {read:()=>s,step:(elapsed,o={})=>s=updateStockMapSelect(s,{now:now+elapsed,animation:true,...o})};
}
const controls=(p1={},p2={})=>({inputs:[p1,p2]});
const pointer=(kind,target)=>({animation:false,pointer:{kind,target}});

test("Mode40 handoff starts random, uses P1 and retains mode provenance through the Xianshi choice",()=>{
  const {step}=run({mode:40,assists:["yoruichi","yoruichi"]});
  assert.deepEqual(step(300,controls({}, {right:true,confirm:true})).events,[{type:"map-input-ready",mode:40,seat:1}]);
  assert.equal(step(334,controls({right:true})).mapId,"xianshi");
  const result=step(368,controls({confirm:true}));
  assert.deepEqual(result.events,[{type:"map-confirm",via:"keyboard",soundId:224,mapId:"xianshi",previewId:"xianshi",
    fighters,assists:["yoruichi","yoruichi"],randomDraws:0,mode:40}]);
  assert.equal(result.phase,"loading-pending");
});

test("Back.easeOut timing, original random preview, gated pointer and strict P1-only input",()=>{
  const {read,step}=run();
  assert.equal(stockMapSelectEntrance(-1),0);
  assert.equal(stockMapSelectEntrance(0),0);
  assert.ok(stockMapSelectEntrance(150)>1);
  assert.equal(stockMapSelectEntrance(300),1);
  assert.equal(stockMapSelectEntrance(999),1);
  assert.equal(read().mapId,"random");
  assert.deepEqual(step(299,pointer("click","right")).events,[]);
  assert.deepEqual(step(300,controls({}, {right:true,confirm:true})).events,[{type:"map-input-ready",mode:21,seat:1}]);
  assert.equal(read().index,0);
  assert.equal(read().selected,null);
});

test("source keyboard ordering left→right→confirm, wrap and held latch transfer",()=>{
  const {read,step}=run({latches:[{left:true,confirm:true},{}]});
  step(300,controls({left:true,confirm:true}));
  assert.equal(read().mapId,"random");
  step(334,controls());
  const wrap=step(368,controls({left:true}));
  assert.equal(wrap.index,14);
  assert.equal(wrap.mapId,"wuyingcun");
  assert.equal(wrap.events[0].soundId,223);
  assert.deepEqual(step(402,controls({left:true})).events,[]);
  step(436);
  const ordered=step(470,controls({left:true,right:true,confirm:true}));
  assert.deepEqual(ordered.events.map(e=>[e.mapId,e.soundId]),[["senlin",223],["wuyingcun",223],["wuyingcun",224]]);
  assert.equal(ordered.phase,"loading-pending");
  assert.equal(ordered.selected,"wuyingcun");
  assert.deepEqual(step(504,pointer("click","right")).events,[]);
});

test("hover only cues #223; genuine arrow click or touch uses #224 with no synthetic hover",()=>{
  const {step}=run();
  step(300);
  assert.deepEqual(step(301,pointer("mouse","left")).events,[{type:"menu-focus",via:"mouse",target:"left",soundId:223}]);
  assert.deepEqual(step(302,pointer("click","off-panel")).events,[]);
  assert.equal(step(303,pointer("click","left")).events[0].soundId,224);
  assert.equal(step(304,pointer("touch","right")).mapId,"random");
  const direct=step(305,pointer("touch","right"));
  assert.deepEqual(direct.events,[{type:"map-change",via:"touch",target:"right",index:1,mapId:"xianshi",soundId:224}]);
  const locked=step(306,{...pointer("touch","center"),random:()=>assert.fail("explicit map needs no RNG")});
  assert.deepEqual(locked.events,[{type:"map-confirm",via:"touch",soundId:224,mapId:"xianshi",previewId:"xianshi",fighters,assists,randomDraws:0}]);
});

test("random maps reroll only index 0 using the full XML array, then retain the random preview",()=>{
  const {step}=run(), draws=[0,.06,.999];
  step(300);
  const locked=step(301,{...pointer("click","center"),random:()=>draws.shift()});
  assert.deepEqual(draws,[]);
  assert.equal(locked.index,0);
  assert.equal(locked.mapId,"random");
  assert.equal(locked.selected,"wuyingcun");
  assert.deepEqual(locked.events,[{type:"map-confirm",via:"click",soundId:224,mapId:"wuyingcun",previewId:"random",fighters,assists,randomDraws:3}]);
});

test("bad injected random values and an all-zero tape fail closed without a fake load",()=>{
  const {step}=run();
  step(300);
  let attempts=0;
  const stuck=step(301,{...pointer("click","center"),random:()=>{attempts++;return 0;}});
  assert.equal(attempts,32);
  assert.deepEqual(stuck.events,[]);
  assert.equal(stuck.phase,"map");
  assert.equal(stuck.selected,null);
  for(const bad of [1,-.5,Infinity,NaN,undefined]){
    const invalid=step(302,{...pointer("click","center"),random:()=>bad});
    assert.deepEqual(invalid.events,[]);
    assert.equal(invalid.phase,"map");
  }
  const retry=step(303,{...pointer("click","center"),random:()=>1/15});
  assert.equal(retry.selected,"xianshi");
});

test("rejects wrong XML order or missing paired fighter/assist choices",()=>{
  assert.throws(()=>createStockMapSelect(maps.slice().reverse(),{fighters,assists}),TypeError);
  assert.throws(()=>createStockMapSelect(maps,{fighters,assists:["kon"]}),TypeError);
});

test("home map admission checks the rolled XML member exactly once, never filters the pool or promotes a missing stage",()=>{
 for(const mode of [21,22,40])for(let n=1;n<maps.length;n++){
  const {step}=run({mode}),samples=[0,(n+.5)/15],seen=[];step(300);
  const s=step(301,{...pointer("touch","center"),random:()=>samples.shift(),admitChoice:({id})=>{seen.push(id);return id==="xianshi";}});
  assert.deepEqual(samples,[]);assert.deepEqual(seen,[maps[n].id]);assert.equal(s.mapId,"random");
  if(n===1){assert.equal(s.phase,"loading-pending");assert.equal(s.selected,"xianshi");assert.equal(s.events[0].randomDraws,2);}
  else {assert.equal(s.phase,"map");assert.equal(s.selected,null);
    assert.deepEqual(s.events,[{type:"selection-boundary",seat:1,id:maps[n].id,name:maps[n].name,previewId:"random",randomDraws:2}]);}
 }
});

test("32 random-self picks yield without losing the same click; next update finishes this one lock",()=>{
 const {step}=run();step(300);let n=0;
 const rng=()=>++n<=34?0:.1;
 const pending=step(301,{...pointer("click","center"),random:rng});assert.equal(pending.selected,null);
 const ready=step(317,{random:rng});assert.equal(ready.selected,"xianshi");assert.equal(ready.events[0].via,"click");assert.equal(ready.events[0].randomDraws,35);
});
