// Exact source dispatch and cold-refusal tests for Full-Hollow F5.
// No successful fake media, stage receipt or battle outcome is created.
import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {loadOriginalArcadeSecondFighter,isOriginalArcadeSecondFighter} from "../core/original-arcade-second-stage.mjs";
import {loadOriginalArcadeCandidateDash,isOriginalArcadeCandidateDash} from "../core/original-arcade-candidate-dash.mjs";
import {loadOriginalFightBgmTrack,isVerifiedOriginalFightBgmTrack} from "../core/original-stock-fight-bgm.mjs";
import {ICHIGO_XUHUA_SOURCE,loadOriginalIchigoXuhuaMotion,isOriginalIchigoXuhuaMotion} from "../core/original-stock-ichigo-xuhua.mjs";
const assets=new URL("../assets/",import.meta.url),id="ichigo_xuhua";
async function cold(run){
 const keys=["location","OfflineAudioContext","fetch"],before=new Map(keys.map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)])),paths=[];
 try{
  globalThis.location={origin:assets.origin};
  // No decoding occurs. Every requested actual path is refused before bytes.
  globalThis.OfflineAudioContext=class {decodeAudioData(){throw Error("cold source must not decode");}};
  globalThis.fetch=async url=>{assert(url.href.startsWith(assets.href));paths.push(url.href.slice(assets.href.length));throw Error("cold source unavailable");};
  await run(paths);
 }finally{for(const [k,d] of before)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
}
const manifest=group=>"stock-ichigo-xuhua-"+group+"/manifest.json";

test("R5 exact F5 source factory attempts its four own packs; cold refusal never substitutes/remaps a fighter",async()=>{
 await cold(async paths=>{
  const aborted=AbortSignal.abort();
  assert.equal(await loadOriginalArcadeSecondFighter({id,seat:1}),null);
  assert.equal(await loadOriginalArcadeSecondFighter({id,seat:2,signal:aborted}),null);
  assert.deepEqual(paths,[]);
  const coldPack=await loadOriginalArcadeSecondFighter({id,seat:2});
  assert.equal(coldPack,null);assert.equal(isOriginalArcadeSecondFighter(coldPack,id),false);
  assert.deepEqual(paths.filter(p=>p.startsWith("stock-ichigo")).sort(),["motion","dash","j1","encounter"].map(manifest).sort());
  assert(paths.includes("stock-ground-dash-fx/manifest.json"));
  assert.equal(isOriginalArcadeSecondFighter({id,start:982,idle:1040},id),false);
 });
});

test("R5 canonical Dash attempts only F5 and existing shared clip; no cold signed approximation",async()=>{
 await cold(async paths=>{
  assert.equal(await loadOriginalArcadeCandidateDash({id,signal:AbortSignal.abort()}),null);
  assert.deepEqual(paths,[]);
  const p=await loadOriginalArcadeCandidateDash({id});
  assert.equal(p,null);assert.equal(isOriginalArcadeCandidateDash(p,id),false);
  assert.deepEqual(paths.sort(),[manifest("dash"),"stock-ground-dash-fx/manifest.json"].sort());
  assert.equal(isOriginalArcadeCandidateDash({id,first:30,launch:31,brake:36,idle:39},id),false);
 });
});

test("R5 fighter BGM is original exact ichigo.mp3 rate 1; invalid alias/rates and missing bytes get no signed track",async()=>{
 await cold(async paths=>{
  const f={id,url:"assets/bgm/ichigo.mp3",rate:1};
  for(const wrong of [{...f,rate:.7},{...f,url:"assets/bgm/bleach.mp3"},{...f,id:"ichigo_xuhua_fake"}]){
   assert.equal((await loadOriginalFightBgmTrack(wrong)).state,"unavailable");
  }
  assert.deepEqual(paths,[]);
  const p=await loadOriginalFightBgmTrack(f);
  assert.equal(p.state,"unavailable");assert.equal(isVerifiedOriginalFightBgmTrack(p),false);
  assert.deepEqual(paths,["fight-bgm/ichigo.mp3"]);
 });
});

test("source F5 actual original manifest and catalog are not F4; original two frame990 cues have distinct pinned bytes",async()=>{
 const s=ICHIGO_XUHUA_SOURCE;
 assert.deepEqual([s.id,s.actor,s.outerFrame,s.speed,s.idleChildren,s.opening.start,s.opening.idle,s.opening.shake],[id,2310,5,14,12,982,1040,989]);
 assert.deepEqual(s.dash,{start:30,launch:31,brake:36,idle:39,multiplier:4,shadow:[-200,-200,-200]});
 const m=JSON.parse(await readFile(new URL(manifest("motion"),assets))),dash=JSON.parse(await readFile(new URL(manifest("dash"),assets)));
 assert.equal(m.actor,2310);assert.equal(dash.actor,2310);
 assert.equal(dash.children["1864"].length,12);for(const f of [37,38])assert.equal(dash.rows[f][0][0][0],1864);
 const cues=Object.entries(m.audio).filter(([f])=>f.startsWith("990-"));
 assert.deepEqual(cues.map(([_,v])=>[v.id,v.count,v.hz]),[[1028,27445,22050],[2213,31505,22050]]);
 assert.notEqual(cues[0][1].sha256,cues[1][1].sha256);
 for(const [,a] of cues){const raw=await readFile(new URL("stock-ichigo-xuhua-motion/"+a.path,assets));assert.equal(createHash("sha256").update(raw).digest("hex"),a.sha256);}
 const catalog=JSON.parse(await readFile(new URL("loading-model/catalog.json",assets)));
 assert.deepEqual([catalog.fighterModel[id].bgm,catalog.fighterModel[id].bgmRate],[s.bgm.url,s.bgm.rate]);
});


test("cold second F990 cue fails the whole signed motion, after authentic pinned first-cue bytes",async()=>{
 const stem="stock-ichigo-xuhua-motion/",m=JSON.parse(await readFile(new URL(manifest("motion"),assets)));
 const keys=["location","OfflineAudioContext","fetch","createImageBitmap"],before=new Map(keys.map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));
 const paths=[],metadata=[],closed=[];
 try{
  globalThis.location={origin:assets.origin};
  globalThis.fetch=async url=>{
   assert(url.href.startsWith(new URL(stem,assets).href));const name=url.href.slice(assets.href.length);paths.push(name);
   if(name.endsWith("/sound-2213.wav"))throw Error("one exact authorized source cue unavailable");
   const bytes=await readFile(url),mime=name.endsWith(".json")?"application/json":name.endsWith(".png")?"image/png":"audio/wav";
   const r=new Response(bytes,{headers:{"content-type":mime}});Object.defineProperty(r,"url",{value:url.href});return r;
  };
  // Stub native raster/decoder interfaces only for this refusal test. Feed
  // authentic local pinned bytes, read WAV/PNG headers, and do not create
  // decoded playback media or a successful signed motion record.
  globalThis.createImageBitmap=async blob=>{const b=Buffer.from(await blob.arrayBuffer()),token={width:b.readUInt32BE(16),height:b.readUInt32BE(20),close(){closed.push(token);}};return token;};
  globalThis.OfflineAudioContext=class {async decodeAudioData(bytes){const b=Buffer.from(bytes),info={sampleRate:b.readUInt32LE(24),numberOfChannels:b.readUInt16LE(22),length:(b.length-44)/2};metadata.push(info);return info;}};
  const p=await loadOriginalIchigoXuhuaMotion();
  assert.equal(p,null);assert.equal(isOriginalIchigoXuhuaMotion(p),false);
  assert(paths.includes(stem+"sound-1028.wav")&&paths.includes(stem+"sound-2213.wav"));
  assert.deepEqual(metadata,[{sampleRate:22050,numberOfChannels:1,length:27445}]);
  assert.equal(closed.length,Object.keys({actor:m.atlas,...m.faces}).length);
 }finally{for(const [k,d] of before)d?Object.defineProperty(globalThis,k,d):delete globalThis[k];}
});
