import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
const base=new URL("../assets/stock-rukia-ground-bisha-audio/",import.meta.url);
const sha=b=>createHash("sha256").update(b).digest("hex");
test("canonical Rukia #499 F554/F592 original stereo PCM, explicit out-point clips exactly 96 frames",async()=>{
  const raw=await readFile(new URL("manifest.json",base)),m=JSON.parse(raw);
  assert.equal(sha(raw),"128a1e591b10baf61db71d92094c7bf6a649e5f1e0dfb669bc158c36166d67c8");
  assert.deepEqual(m.events,[[554,15,"1c0100"],[592,15,"1d0102a0bc0000"],[593,15,"520001f00a0000"]]);
  for(const [i,r] of m.rows.entries()){
    const b=await readFile(new URL(r.name,base));
    assert.equal(sha(b),r.sha256);assert.equal(b.toString("ascii",0,4),"RIFF");assert.equal(b.toString("ascii",8,12),"WAVE");
    assert.deepEqual([b.readUInt16LE(20),b.readUInt16LE(22),b.readUInt32LE(24),b.readUInt16LE(34)],[1,2,44100,16]);
    assert.equal(b.readUInt32LE(40),[55296,48288][i]*4);assert.equal(b.length,44+b.readUInt32LE(40));assert.equal(r.sourceSamples-r.count,i?96:0);
  }
});
