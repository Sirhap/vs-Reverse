import test from "node:test";
import assert from "node:assert/strict";
import {
  advanceStockSelectionLoadingTransfer as step,
  beginStockSelectionLoadingTransfer as begin,
  completeStockSelectionLoadingBuild as built,
  createStockSelectionLoadingTransfer as create,
  isStockMode40LoadingChoice,
} from "../core/stock-selection-loading-transfer.mjs";
import {createStockMapSelect,updateStockMapSelect} from "../core/stock-map-select-state.mjs";

const cue = () => ({ type: "map-confirm", mapId: "xianshi",
  fighters: ["ichigo", "naruto"], assists: ["kon", "garra"] });
const tick = state => step(state, { uiAnimation: true });

test("map confirm places original F10 synchronously; F26 remains before the following 30 Hz load-game callback", () => {
  const source = cue();
  const initial = create();
  assert.equal(initial.overlay.fps, 30);
  let state = begin(initial, source).state;
  assert.equal(state.phase, "to-loading");
  assert.equal(state.overlay.frame, 10);
  assert.equal(state.overlay.attached, true);
  assert.equal(built(state).state, state);
  source.fighters[0] = "changed";
  for (let frame = 11; frame <= 26; ++frame) {
    assert.equal(step(state, { uiAnimation: false }).state, state);
    const next = tick(state);
    assert.deepEqual(next.events, []);
    state = next.state;
    assert.equal(state.overlay.frame, frame);
    assert.equal(state.overlay.callbackPending, true);
  }
  const completed = tick(state);
  state = completed.state;
  assert.deepEqual(completed.events, [{ type: "load-game", choice: { mapId: "xianshi",
    fighters: ["ichigo", "naruto"], assists: ["kon", "garra"] } }]);
  assert.equal(state.phase, "awaiting-loading-build");
  assert.equal(state.overlay.frame, 26);
  assert.equal(state.overlay.attached, true);
  const afterNoBuild = tick(state);
  assert.equal(afterNoBuild.state.overlay.running, false);
  assert.equal(afterNoBuild.state.overlay.attached, true);
  assert.deepEqual(afterNoBuild.events, []);
  assert.equal(tick(afterNoBuild.state).state, afterNoBuild.state);
});

test("successful loading build uses same retained overlay at original F45, detaching after F61 callback", () => {
  let state = begin(create(), cue()).state;
  for (let i = 0; i < 17; ++i) state = tick(state).state;
  const outgoing = built(state);
  assert.deepEqual(outgoing.events, []);
  state = outgoing.state;
  assert.equal(state.phase, "loading-out");
  assert.equal(state.overlay.frame, 45);
  assert.equal(state.overlay.attached, true);
  assert.equal(built(state).state, state);
  for (let frame = 46; frame <= 61; ++frame) {
    const next = tick(state);
    assert.deepEqual(next.events, []);
    state = next.state;
    assert.equal(state.overlay.frame, frame);
    assert.equal(state.overlay.attached, true);
  }
  const final = tick(state);
  assert.equal(final.state.phase, "loading");
  assert.equal(final.state.overlay.frame, 61);
  assert.equal(final.state.overlay.attached, false);
  assert.deepEqual(final.events, [{ type: "detach-loading-transition" }]);
  assert.equal(tick(final.state).state.overlay.running, false);
});

test("map transfer rejects incomplete or still-random selection, unrelated and repeated cues", () => {
  const initial = create();
  for (const patch of [{type:"map-change"}, {mapId:"random"}, {mapId:"../xianshi"}, {fighters:["ichigo"]}, {assists:[null,null]}]) {
    assert.equal(begin(initial, { ...cue(), ...patch }).state, initial);
  }
  const active = begin(initial,cue()).state;
  assert.equal(begin(active,cue()).state, active);
  assert.equal(tick(initial).state, initial);
});

test("an explicitly Mode22 transfer never starts from a legacy Mode21 map choice",()=>{
  const different=create(22);
  const cue={type:"map-confirm",mapId:"xianshi",fighters:["ichigo","naruto"],assists:["kon","garra"]};
  assert.equal(begin(different,cue).state,different);
  assert.equal(begin(different,{...cue,mode:22}).state.phase,"to-loading");
  assert.throws(()=>create(23),TypeError);
});

test("Mode40 transfers only the originating map confirmation through the 30Hz transition",()=>{
  const maps="random xianshi liuhunjie jingyantin shuangji shihunjietongdao jianchang zoulang muyecun wenquan pubu louding yuzhibocun senlin wuyingcun"
    .split(" ").map(id=>({id,random:id==="random"}));
  let map=createStockMapSelect(maps,{mode:40,fighters:["ichigo","naruto"],assists:["yoruichi","yoruichi"]});
  assert.throws(()=>updateStockMapSelect({...map},{now:300}),TypeError);
  map=updateStockMapSelect(map,{now:300,animation:true,inputs:[{right:true}]});
  map=updateStockMapSelect(map,{now:334,animation:true,inputs:[{confirm:true}]});
  const confirm=map.events.find(e=>e.type==="map-confirm");
  assert(confirm);
  const start=create(40);
  for(const stale of [cue(),{...confirm},{...confirm,mode:22}])assert.equal(begin(start,stale).state,start);
  let next=begin(start,confirm),s=next.state;
  assert.equal(s.overlay.frame,10);
  assert(isStockMode40LoadingChoice(s.choice));
  assert(!isStockMode40LoadingChoice({...s.choice}));
  for(let i=0;i<17;i++){next=tick(s);s=next.state;}
  assert.deepEqual(next.events,[{type:"load-game",choice:s.choice}]);
  assert.equal(s.mode,40);
  s=built(s).state;
  for(let i=0;i<17;i++)s=tick(s).state;
  assert.equal(s.phase,"loading");
  assert.equal(s.overlay.attached,false);
});
