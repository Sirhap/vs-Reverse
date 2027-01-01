import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {ghostStepSourceFrame,readGhostStepPcm16,createStockGhostStepFx,isOriginalStockGhostStepFx} from "../core/stock-ghost-step-fx.mjs";
test("original EffectVO F1..15 cache, initial F1 repeated and terminal cache removed without painting",()=>{
  assert.deepEqual(Array.from({length:16},(_,age)=>ghostStepSourceFrame(age)),[1,1,2,3,4,5,6,7,8,9,10,11,12,13,14,null]);
  for(const age of [-1,1.5,NaN])assert.equal(ghostStepSourceFrame(age),null);
  assert(!isOriginalStockGhostStepFx({audio:{21:{}}}));
  assert.throws(()=>createStockGhostStepFx({audio:{21:{}}},()=>{}),TypeError);
});
test("literal signed original PCM samples survive float round trip exactly; wrong source headers fail",()=>{
  const raw=readFileSync(new URL("../assets/stock-ghost-step-fx/ghost-step.wav",import.meta.url));
  assert.equal(createHash("sha256").update(raw).digest("hex"),"f3d2101ecb5001ff8ae8da886a2502b88d546291c0063c045f8b8c46142d0df7");
  const audio=readGhostStepPcm16(raw),pcm=Buffer.alloc(audio.length*2);
  assert.equal(audio.length,15968);
  for(let i=0;i<audio.length;i++)pcm.writeInt16LE(Math.round(audio[i]*32768),2*i);
  assert(pcm.equals(raw.subarray(44)));
  assert.equal(createHash("sha256").update(pcm).digest("hex"),"6b63eaadc98b3331a3e1cae4b378bd7f1a3695c7650d30efa665dc70d805a4af");
  const corrupt=Buffer.from(raw);corrupt[22]=2;assert.throws(()=>readGhostStepPcm16(corrupt));
  assert.throws(()=>readGhostStepPcm16(raw.subarray(0,raw.length-1)));
});
