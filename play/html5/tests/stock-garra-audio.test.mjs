import assert from "node:assert/strict";
import {test} from "node:test";
import {createStockGarraAudio,garraAuthoredAudioId} from "../core/stock-garra-audio.mjs";

test("Gaara audio gate rejects a Kon portal and invented/clipped root sounds",()=>{
  const p={type:"garra-portal",frame:2,phase:"enter",soundId:10,symbolId:776};
  assert.equal(garraAuthoredAudioId(p),10);
  for(const error of [{soundId:20},{symbolId:336},{frame:85},{phase:"exit"}])
    assert.equal(garraAuthoredAudioId({...p,...error}),null);
  assert.equal(garraAuthoredAudioId({type:"garra-source-sound",frame:47,soundId:53}),53);
  assert.equal(garraAuthoredAudioId({type:"garra-source-sound",frame:47,soundId:53,outPoint44100:1}),null);
  assert.equal(garraAuthoredAudioId({type:"garra-detach",frame:44,soundId:27}),null);
  assert.throws(()=>createStockGarraAudio({state:"verified"}),TypeError);
});
