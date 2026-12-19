import test from "node:test";
import assert from "node:assert/strict";
import {createLocalRoundAudio} from "../core/local-round-audio.mjs";
import {createFirstJAudio} from "../core/first-j-fx-playback.mjs";

test("retiring for a new selector lets authored one-shot audio drain; hard exit closes now",async()=>{
  const before=globalThis.AudioContext,created=[];
  class Context {
    state="running";
    voices=[];
    closes=0;
    constructor(){created.push(this);}
    resume(){return Promise.resolve();}
    close(){this.closes++;this.state="closed";return Promise.resolve();}
    createGain(){return {gain:{},connect(){},disconnect(){}};}
    createBufferSource(){
      const voice={connect(gain){return gain;},disconnect(){},start(){},stop(){throw new Error("sound tail was cut");}};
      this.voices.push(voice);
      return voice;
    }
  }
  globalThis.AudioContext=Context;
  try{
    const round=createLocalRoundAudio({190:{}},[190]);
    round.unlock();await new Promise(setImmediate);
    round.play(190);round.play(190);
    round.retire();round.play(190);
    assert.equal(created[0].voices.length,2);
    assert.equal(created[0].closes,0);
    for(const voice of created[0].voices)voice.onended();
    assert.equal(created[0].closes,1);
    round.destroy();assert.equal(created[0].closes,1);

    let listener,signal;
    const input={addEventListener(_type,fn,opts){listener=fn;signal=opts.signal;}};
    const first=createFirstJAudio({swing:{},hit:{}},[[input,"pointerdown"]]);
    listener({type:"pointerdown",isTrusted:true});
    first.play("swing");first.retire();first.play("hit");
    assert(signal.aborted);
    assert.equal(created[1].voices.length,1);
    assert.equal(created[1].closes,0);
    created[1].voices[0].onended();
    assert.equal(created[1].closes,1);

    const direct=createLocalRoundAudio({535:{}},[535]);
    direct.unlock();direct.play(535);direct.destroy();
    assert.equal(created[2].closes,1);
    await Promise.resolve();
  }finally{
    if(before===undefined)delete globalThis.AudioContext;else globalThis.AudioContext=before;
  }
});

test("first-J audio captures zero and nonzero event gains while context resumes",async()=>{
  const previous=globalThis.AudioContext, gains=[];
  let resume, unlock, volume=0;
  class Context {
    state="suspended";
    resume(){return new Promise(resolve=>{resume=()=>{this.state="running";resolve();};});}
    close(){this.state="closed";return Promise.resolve();}
    createBufferSource(){return {connect(node){return node;},start(){},disconnect(){}};}
    createGain(){const gain={value:-1};gains.push(gain);return {gain,connect(){},disconnect(){}};}
  }
  globalThis.AudioContext=Context;
  try{
    const input={addEventListener(_type,handler){unlock=handler;}};
    const first=createFirstJAudio({swing:{},hit:{}},[[input,"pointerdown"]],["KeyJ"],{getSfxGain:()=>volume});
    unlock({type:"pointerdown",isTrusted:true});
    first.play("swing");volume=0.3;first.play("hit");volume=1;
    resume();await new Promise(setImmediate);
    assert.deepEqual(gains.map(g=>g.value),[0,0.3]);
    first.play("swing");volume=NaN;first.play("hit");
    assert.deepEqual(gains.map(g=>g.value),[0,0.3,1,0.7]);
    first.destroy();
  }finally{
    if(previous===undefined)delete globalThis.AudioContext;else globalThis.AudioContext=previous;
  }
});
