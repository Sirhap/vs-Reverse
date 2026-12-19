import test from "node:test";
import assert from "node:assert/strict";
import {createLocalKoRuntime} from "../core/local-duel-ko-runtime.mjs";

test("a stale KO card delay cannot open a new bout's KO card",()=>{
  const sounds=[],callbacks=[];
  const runtime=createLocalKoRuntime({fx:{},cardArt:{},audio:{play:id=>sounds.push(id)},
    schedule:(fn,ms)=>callbacks.push({fn,ms})});
  const start=tick=>runtime.begin({phase:"ko-result",outerTick:tick,
    ko:{result:{loser:2},phase:"beaten",frame:1033},p2:{x:411,y:570}});
  start(12);
  assert.equal(runtime.witness().uiPhase,"delay");
  runtime.reset();
  start(33);
  assert.deepEqual(callbacks.map(x=>x.ms),[500,500]);
  callbacks[0].fn();
  assert.equal(runtime.witness().uiPhase,"delay");
  assert.equal(runtime.witness().impactTick,33);
  callbacks[1].fn();
  assert.equal(runtime.witness().sourceFrame,145);
  assert.deepEqual(sounds,[2218,2218,2216]);
});
