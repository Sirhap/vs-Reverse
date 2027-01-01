// No real playback. BVN_CORE/BVN_CITY can point to an isolated signed workspace.
// Default execution uses the adjacent project source and the registered city asset.
import assert from "node:assert/strict";
import test from "node:test";
import {readFile} from "node:fs/promises";
import {dirname,resolve} from "node:path";
import {fileURLToPath,pathToFileURL} from "node:url";
const core=process.env.BVN_CORE?pathToFileURL(resolve(process.env.BVN_CORE)+"/"):new URL("../core/",import.meta.url);
const city=process.env.BVN_CITY??new URL("../assets/fight-bgm/city.mp3",import.meta.url);
const {createStockTrainingFightMusic}=await import(new URL("stock-training-fight-audio.mjs",core));
const {createStockCharacterSelectAudio}=await import(new URL("stock-character-select-audio.mjs",core));
const {loadOriginalFightBgmTrack,isVerifiedOriginalFightBgmTrack}=await import(new URL("original-stock-fight-bgm.mjs",core));
const {loadOriginalStockPracticePauseAudio}=await import(new URL("original-stock-practice-pause-audio.mjs",core));
const {createLocalRoundAudio}=await import(new URL("local-round-audio.mjs",core));
const bytes=await readFile(city);
const selection=resolve(dirname(typeof city==="string"?city:fileURLToPath(city)),"../selection-audio");
const menuBytes=Object.fromEntries(await Promise.all(["selection-audio.json","focus.wav","confirm.wav"].map(async file=>[file,await readFile(resolve(selection,file))])));
globalThis.location={origin:"null"};
globalThis.fetch=async url=>{
  const file=url.pathname.split("/").at(-1),isMap=url.pathname.endsWith("/assets/fight-bgm/city.mp3");
  assert(isMap||url.pathname.includes("/assets/selection-audio/")&&menuBytes[file]);
  const mime=isMap?"audio/mpeg":file.endsWith(".json")?"application/json":"audio/wav";
  const reply=new Response(isMap?bytes:menuBytes[file],{headers:{"Content-Type":mime}});
  Object.defineProperty(reply,"url",{value:url.href});return reply;
};
// Stub the browser decoder's metadata only; real authorized bytes still
// pass the production SHA admission. No audio samples are created or played.
const mapBuffer={kind:"city-map",sampleRate:16000,numberOfChannels:2,length:479808};
globalThis.OfflineAudioContext=class {async decodeAudioData(data){
  if(data.byteLength===bytes.length)return mapBuffer;
  if(data.byteLength===menuBytes["focus.wav"].length)return {kind:"focus",sampleRate:22050,numberOfChannels:1,length:6341};
  if(data.byteLength===menuBytes["confirm.wav"].length)return {kind:"confirm",sampleRate:22050,numberOfChannels:1,length:13750};
  throw new Error("Unexpected signed asset byte length");
}};
const pack=await loadOriginalFightBgmTrack({id:"map",url:"assets/bgm/city.mp3",rate:1});
assert(isVerifiedOriginalFightBgmTrack(pack),"Original map source must pass the real signed loader");
const signedPause=await loadOriginalStockPracticePauseAudio();
assert(signedPause,"Original pause cues must pass the real signed loader");

const events=[];
class Audio {
  static instances=[];static pending=false;
  constructor(){this.id=Audio.instances.length+1;this.state=Audio.pending?"suspended":"running";
    this.voices=[];this.closes=0;this.resumes=0;Audio.instances.push(this);}
  resume(){
    this.resumes++;
    if(!Audio.pending)return Promise.resolve();
    return new Promise((resolve,reject)=>{this.complete=()=>{if(this.state!=="closed")this.state="running";resolve();};this.reject=reject;});
  }
  createBufferSource(){
    const owner=this;
    const voice={loop:false,buffer:null,onended:null,
      connect:gain=>gain,disconnect(){},start(){events.push(["start",this.buffer.kind,owner.id]);},
      stop(){events.push(["stop",this.buffer.kind,owner.id]);},finish(){this.onended?.();}};
    this.voices.push(voice);return voice;
  }
  createGain(){return {gain:{value:0},connect:()=>{},disconnect(){}};}
  close(){this.closes++;this.state="closed";events.push(["close",this.id]);return Promise.resolve();}
}
globalThis.AudioContext=Audio;
const reset=()=>{Audio.instances=[];Audio.pending=false;events.length=0;};
const newOwner=()=>createStockCharacterSelectAudio({music:{kind:"op"},...signedPause.audio});
const newMap=owner=>createStockTrainingFightMusic(owner?{sharedAudio:owner}:{});
const playback=()=>events.filter(e=>e[0]==="start"||e[0]==="stop");

test("Mode40 base and Rukia unlock the same single return audio owner",async()=>{
  reset();const owner=newOwner(),base=newMap(owner),rukia=newMap(owner);
  await Promise.all([base.unlock(),rukia.unlock()]);
  assert.equal(Audio.instances.length,1,"two alternative preview routes must not reserve two extra contexts");
  base.dispose();rukia.dispose();assert.equal(Audio.instances[0].closes,0,"borrowers cannot close");
  owner.destroy();assert.equal(Audio.instances[0].closes,1);
});

test("NO/continue does not restart or stop city loop or consume title ownership; full cancellation closes once",async()=>{
  reset();const owner=newOwner(),base=newMap(owner);
  await base.unlock();assert(base.startMap(pack));
  owner.playDetachedCue(223);owner.playDetachedCue(224);
  assert.deepEqual(playback(),[["start","city-map",1],["start","focus",1],["start","confirm",1]]);
  assert.equal(Audio.instances[0].closes,0);
  base.dispose();base.dispose();assert.deepEqual(playback().at(-1),["stop","city-map",1]);
  assert.equal(Audio.instances[0].closes,0);
  owner.destroy();owner.destroy();assert.equal(Audio.instances[0].closes,1);
});

test("YES stops old map, then starts OP then confirm tail; next training owns fresh context",async()=>{
  reset();const owner=newOwner(),base=newMap(owner);
  await base.unlock();assert(base.startMap(pack));owner.playDetachedCue(223);
  // Matches training pause controller: dispatch return callback, then #224.
  base.dispose();owner.start();owner.play(224);
  assert.deepEqual(playback(),[
    ["start","city-map",1],["start","focus",1],["stop","city-map",1],
    ["start","op",1],["start","confirm",1]
  ]);
  assert.equal(Audio.instances[0].closes,0);
  // Fresh title selects a new route, preserve accepted cue tails.
  owner.destroy({preserveCues:true});
  assert.equal(Audio.instances[0].closes,0);
  for(const voice of Audio.instances[0].voices.filter(v=>["focus","confirm"].includes(v.buffer.kind)))voice.finish();
  assert.equal(Audio.instances[0].closes,1);
  const next=newOwner(),rukia=newMap(next);await rukia.unlock();assert(rukia.startMap(pack));
  assert.deepEqual(playback().at(-1),["start","city-map",2]);
  rukia.dispose();next.destroy();assert.equal(Audio.instances[1].closes,1);
});

test("shared pending resume is coalesced across alternative routes, with no additional context",async()=>{
  reset();Audio.pending=true;const owner=newOwner(),base=newMap(owner),rukia=newMap(owner);
  const first=base.unlock(),second=rukia.unlock();
  assert.equal(Audio.instances.length,1);assert.equal(Audio.instances[0].resumes,1);
  assert.equal(base.startMap(pack),false,"cannot play without running shared context");
  Audio.instances[0].complete();assert.deepEqual(await Promise.all([first,second]),[true,true]);
  assert(base.startMap(pack));base.dispose();rukia.dispose();owner.destroy();
  assert.equal(Audio.instances[0].closes,1);
});

test("ordinary standalone map owner still closes, and unsigned map remains rejected",async()=>{
  reset();const standalone=newMap();
  await standalone.unlock();assert.equal(standalone.startMap({id:"map",rate:1}),false);
  assert(standalone.startMap(pack));standalone.dispose();standalone.dispose();
  assert.deepEqual(events,[["start","city-map",1],["stop","city-map",1],["close",1]]);
});

test("cancelling shared pending resume stops no invented voice and closes only once",async()=>{
  reset();Audio.pending=true;const owner=newOwner(),base=newMap(owner);
  const unlocked=base.unlock();
  assert.equal(Audio.instances.length,1);
  base.dispose();owner.destroy();base.dispose();owner.destroy();
  assert.equal(Audio.instances[0].closes,1);
  Audio.instances[0].complete();
  assert.equal(await unlocked,false);
  assert.equal(base.startMap(pack),false);
  assert.deepEqual(events,[["close",1]]);
});

test("original signed pause queue accepts #224 until its pending resume finishes",async()=>{
  reset();Audio.pending=true;
  const old=createLocalRoundAudio(signedPause.audio,[223,224]);old.unlock();old.play(224);
  assert.deepEqual(playback(),[]);
  Audio.instances[0].complete();await new Promise(setImmediate);
  assert.deepEqual(playback(),[["start","confirm",1]]);old.destroy();
});

test("shared signed detached #223/#224 queue until resume once, without starting OP",async()=>{
  reset();Audio.pending=true;const owner=newOwner(),map=newMap(owner);
  const unlocked=map.unlock();
  owner.playDetachedCue(223);owner.playDetachedCue(224);
  assert.deepEqual(playback(),[]);
  Audio.instances[0].complete();assert.equal(await unlocked,true);
  assert.deepEqual(playback(),[["start","focus",1],["start","confirm",1]]);
  await owner.unlock();assert.deepEqual(playback(),[["start","focus",1],["start","confirm",1]]);
  map.dispose();owner.destroy();
});

test("destroying an inactive shared owner discards pending signed detached cue",async()=>{
  reset();Audio.pending=true;const owner=newOwner(),map=newMap(owner);
  const unlocked=map.unlock();owner.playDetachedCue(224);
  map.dispose();owner.destroy();
  Audio.instances[0].complete();assert.equal(await unlocked,false);
  assert.deepEqual(events,[["close",1]]);
});

test("rejected detached resume does not replay stale signed #224 after a fresh gesture",async()=>{
  reset();Audio.pending=true;const owner=newOwner(),map=newMap(owner);
  const first=map.unlock();owner.playDetachedCue(224);
  Audio.instances[0].reject(Error("transient resume rejection"));
  assert.equal(await first,false);assert.deepEqual(playback(),[]);
  const fresh=map.unlock();owner.playDetachedCue(223);
  Audio.instances[0].complete();assert.equal(await fresh,true);
  assert.deepEqual(playback(),[["start","focus",1]]);
  owner.playDetachedCue(224);await owner.unlock();
  assert.deepEqual(playback(),[["start","focus",1],["start","confirm",1]]);
  map.dispose();owner.destroy();
});

test("rejected resume retains existing active title queue, only discards detached pending cue",async()=>{
  reset();Audio.pending=true;const owner=newOwner(),map=newMap(owner);
  const first=map.unlock();owner.start();owner.play(224);owner.playDetachedCue(223);
  Audio.instances[0].reject(Error("transient resume rejection"));
  assert.equal(await first,false);assert.deepEqual(playback(),[]);
  const fresh=map.unlock();Audio.instances[0].complete();assert.equal(await fresh,true);
  assert.deepEqual(playback(),[["start","op",1],["start","confirm",1]]);
  map.dispose();owner.destroy();
});

test("borrowed local original cues share the prepared owner, isolate gain and stop only their own voices",async()=>{
  reset();const owner=newOwner(),map=newMap(owner);
  await map.unlock();assert(map.startMap(pack));
  const cues=createLocalRoundAudio(signedPause.audio,[223,224],{sharedAudio:owner});
  cues.unlock();cues.play(223);owner.playDetachedCue(224);
  assert.equal(Audio.instances.length,1);
  assert(cues.isPlaying(223));
  cues.destroy();assert(!cues.isPlaying(223));
  assert.deepEqual(playback(),[["start","city-map",1],["start","focus",1],["start","confirm",1],["stop","focus",1]]);
  assert.equal(Audio.instances[0].closes,0);
  map.dispose();owner.destroy();assert.equal(Audio.instances[0].closes,1);
});

test("borrowed local cue pending resume coalesces, retirement lets that voice drain without closing its owner",async()=>{
  reset();Audio.pending=true;const owner=newOwner(),map=newMap(owner);
  const unlocking=map.unlock();
  const cues=createLocalRoundAudio(signedPause.audio,[223,224],{sharedAudio:owner});
  cues.unlock();cues.play(223);assert(cues.isPlaying(223));
  assert.equal(Audio.instances.length,1);assert.equal(Audio.instances[0].resumes,1);
  Audio.instances[0].complete();await unlocking;await new Promise(setImmediate);
  assert.deepEqual(playback(),[["start","focus",1]]);
  cues.retire();cues.play(224);assert(cues.isPlaying(223));
  Audio.instances[0].voices[0].finish();assert(!cues.isPlaying(223));
  assert.equal(Audio.instances[0].closes,0);
  assert(map.startMap(pack));map.dispose();owner.destroy();assert.equal(Audio.instances[0].closes,1);
});

test("destroying a borrower before shared resume discards pending local cues but not the owner",async()=>{
  reset();Audio.pending=true;const owner=newOwner(),map=newMap(owner);
  const unlocking=map.unlock();
  const cues=createLocalRoundAudio(signedPause.audio,[223],{sharedAudio:owner});
  cues.unlock();cues.play(223);cues.destroy();
  Audio.instances[0].complete();await unlocking;await new Promise(setImmediate);
  assert.deepEqual(playback(),[]);assert(map.startMap(pack));
  map.dispose();owner.destroy();assert.equal(Audio.instances[0].closes,1);
});
