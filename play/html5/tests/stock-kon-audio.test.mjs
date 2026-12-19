import assert from "node:assert/strict";
import {test} from "node:test";
import {advanceStockKonAssist,createStockKonAssist} from "../core/stock-kon-assist-state.mjs";
import {createStockKonAudio,konAuthoredAudioId} from "../core/stock-kon-audio.mjs";

test("Kon's original root and effect audio cues follow the actual timeline exactly",()=>{
  let s=createStockKonAssist({ownerId:"p1",x:400,y:570,direct:-1});
  const emitted=[];
  for(;;){
    for(const event of s.events){const id=konAuthoredAudioId(event);if(id!==null)emitted.push([event.frame,id]);}
    if(!s.active)break;
    s=advanceStockKonAssist(s,{animation:true,source:s.cinematic?"effect":"world"});
  }
  assert.deepEqual(emitted,[[2,20],[15,8],[37,19],[62,44],[101,20]]);
});

test("reject substitute rush, wrong event, wrong OutPoint, and unbranded audio",()=>{
  assert.equal(konAuthoredAudioId({type:"kon-portal",phase:"enter",frame:2,symbolId:336,soundId:18}),null);
  assert.equal(konAuthoredAudioId({type:"kon-portal",phase:"exit",frame:67,symbolId:336,soundId:20}),null);
  assert.equal(konAuthoredAudioId({type:"kon-source-sound",frame:62,soundId:44}),null);
  assert.equal(konAuthoredAudioId({type:"kon-source-sound",frame:62,soundId:44,outPoint44100:70421}),null);
  assert.equal(konAuthoredAudioId({type:"kon-source-sound",frame:37,soundId:44}),null);
  assert.throws(()=>createStockKonAudio({state:"verified"}),TypeError);
});
