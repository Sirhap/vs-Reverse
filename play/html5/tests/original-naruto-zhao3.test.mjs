import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
const base=new URL("../assets/naruto-zhao3/",import.meta.url);
const bytes=path=>readFile(new URL(path,base));
const digest=v=>createHash("sha256").update(v).digest("hex");
test("first-form Naruto 招3: 21 actual art frames, two separate attack windows, four timed sounds",async()=>{
  const m=JSON.parse(await bytes("manifest.json"));
  assert.equal(m.source.fighterSha256,"73028bffff2e9c13be50da985ee7372e060f0343903356984891b35409bb79ad");
  assert.deepEqual(m.frames.map(r=>r.frame),Array.from({length:21},(_,i)=>490+i));
  assert.equal(new Set(m.frames.map(r=>r.shape)).size,10);
  assert.deepEqual(m.frames.filter(r=>r.hit).map(r=>[r.frame,r.hit.id]),
    [[496,"zh3"],[497,"zh3"],[498,"zh3"],[504,"zh32"],[505,"zh32"]]);
  assert.deepEqual(m.sounds.map(c=>[c.frame,c.id]),[[494,84],[495,58],[503,84],[505,115]]);
  const png=await bytes("naruto.png");assert.equal(digest(png),m.atlas.sha256);
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[m.atlas.width,m.atlas.height]);
  for(const [id,rate,channels,samples] of [[84,22050,2,8064],[58,44100,1,8064],[115,22050,1,8261]]){
    const spec=m.audio[id],wav=await bytes(spec.file);
    assert.equal(digest(wav),spec.sha256);assert.equal(wav.toString("ascii",0,4),"RIFF");
    assert.deepEqual([wav.readUInt32LE(24),wav.readUInt16LE(22),wav.readUInt32LE(40)/(channels*2)],[rate,channels,samples]);
  }
  assert.deepEqual(m.actions,{"491":{"addQi":5,"steel":true},"496":{"steel":false,"movePercent":[2,-2.4],"dampingPercent":[.05,.1]},"511":{"idle":true}});
});
