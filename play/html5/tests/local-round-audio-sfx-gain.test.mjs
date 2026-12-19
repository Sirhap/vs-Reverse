import assert from "node:assert/strict";
import test from "node:test";
import {createLocalRoundAudio} from "../core/local-round-audio.mjs";

test("round cues snapshot valid SOUND at the event, including mute and pending unlock", async () => {
  const previous=Object.getOwnPropertyDescriptor(globalThis,"AudioContext");
  const starts=[];
  let resume,volume=.4;
  class Audio {
    state="suspended";
    resume(){return new Promise(resolve=>{resume=()=>{this.state="running";resolve();};});}
    createBufferSource(){return {connect(gain){this.gain=gain;return gain;},start(){starts.push(this.gain);}};}
    createGain(){return {gain:{value:1},connect(){}};}
    async close(){this.state="closed";}
  }
  Object.defineProperty(globalThis,"AudioContext",{configurable:true,value:Audio});
  try {
    const audio=createLocalRoundAudio({143:{}},[143],{getSfxGain:()=>volume});
    audio.unlock();
    audio.play(143);
    volume=0;
    audio.play(143);
    volume=.9;
    resume();
    await Promise.resolve();
    await Promise.resolve();
    await Promise.resolve();
    audio.play(143);
    volume=NaN;
    audio.play(143);
    assert.deepEqual(starts.map(node=>node.gain.value),[.4,0,.9,.7]);
    audio.destroy();
  } finally {
    if(previous)Object.defineProperty(globalThis,"AudioContext",previous);
    else delete globalThis.AudioContext;
  }
});
