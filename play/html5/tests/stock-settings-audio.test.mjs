import assert from "node:assert/strict";
import test from "node:test";
import {createStockSettingsAudio} from "../core/stock-settings-audio.mjs";

const buffers = {op:"op", back:"back", menu:"menu", 223:"focus", 224:"confirm"};
const trusted = {isTrusted:true};

function setup() {
  const log = [], sources = [];
  let resolve;
  const context = {
    state:"suspended", destination:{},
    createGain() {
      return {gain:{value:1}, connect() {}, disconnect() {}};
    },
    createBufferSource() {
      const source = {
        connect(gain) { this.gain = gain; return gain; }, disconnect() {},
        start() { log.push(["start", this.buffer, this.loop, this.gain.gain.value]); },
        stop() { log.push(["stop", this.buffer]); },
      };
      sources.push(source);
      return source;
    },
    resume() {
      log.push(["resume"]);
      return new Promise(done => {
        resolve = () => { if (this.state !== "closed") this.state = "running"; done(); };
      });
    },
    async close() { this.state = "closed"; log.push(["close"]); },
  };
  const audio = createStockSettingsAudio(buffers,{createContext:() => context});
  return {audio, log, sources, context, resolveResume:() => resolve()};
}

test("trusted unlock coalesces with latest music owner and queued cue volume", async () => {
  const {audio,log,resolveResume} = setup();
  audio.switchMusic("op");
  audio.play(224);
  assert.equal(await audio.unlock({isTrusted:false}),false);
  assert.deepEqual(log,[]);
  const first = audio.unlock(trusted);
  assert.equal(audio.unlock(trusted), first);
  audio.play(223);
  audio.setSfxGain(.3);
  audio.play(224);
  audio.switchMusic("back");
  audio.setMusicGain(.4);
  resolveResume();
  assert.equal(await first,true);
  assert.deepEqual(log,[["resume"],["start","back",true,.4],["start","focus",false,.7],["start","confirm",false,.3]]);
});

test("focus precedes back; APPLY music precedes confirm; gains do not recreate voices", async () => {
  const {audio,log,sources,resolveResume} = setup();
  const opening = audio.unlock(trusted); resolveResume(); await opening;
  audio.switchMusic("op");
  audio.play(224);
  audio.play(223);
  audio.switchMusic("back");
  audio.switchMusic("back");
  audio.setMusicGain(.1);
  audio.setSfxGain(.3);
  assert.equal(sources[1].gain.gain.value,.7);
  assert.equal(sources[3].gain.gain.value,.1);
  audio.switchMusic("op");
  audio.play(224);
  assert.deepEqual(log,[
    ["resume"],["start","op",true,.7],["start","confirm",false,.7],["start","focus",false,.7],
    ["stop","op"],["start","back",true,.7],["stop","back"],["start","op",true,.1],
    ["start","confirm",false,.3],
  ]);
  audio.dispose(); audio.dispose();
  assert.deepEqual(log.slice(-5),[["stop","op"],["stop","confirm"],["stop","focus"],["stop","confirm"],["close"]]);
});

test("dispose makes a late trusted resume inert", async () => {
  const {audio,log,resolveResume} = setup();
  audio.switchMusic("back");
  const pending = audio.unlock(trusted);
  audio.play(223);
  audio.dispose();
  resolveResume();
  assert.equal(await pending,false);
  assert.deepEqual(log,[["resume"],["close"]]);
});
