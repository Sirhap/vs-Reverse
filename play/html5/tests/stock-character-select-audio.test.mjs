import assert from "node:assert/strict";
import {test} from "node:test";
import {createStockCharacterSelectAudio} from "../core/stock-character-select-audio.mjs";

function setup(t, options) {
  let context;
  const buffers = {music: {}, 223: {}, 224: {}};
  class TestContext {
    constructor() {
      context = this;
      this.state = "suspended";
      this.history = [];
      this.destination = {};
    }
    resume() {
      return new Promise(resolve => {
        this.completeResume = () => {
          if (this.state !== "closed") this.state = "running";
          resolve();
        };
      });
    }
    close() { this.state = "closed"; return Promise.resolve(); }
    createBufferSource() {
      const owner = this;
      return {
        connect(gain) { this.gain = gain; return gain; },
        disconnect() { this.disconnected = true; },
        start() { owner.history.push(this); },
        stop() { this.stopped = true; },
      };
    }
    createGain() { return {gain: {value: 1}, connect() {}, disconnect() { this.disconnected = true; }}; }
  }
  const original = Object.getOwnPropertyDescriptor(globalThis, "AudioContext");
  Object.defineProperty(globalThis, "AudioContext", {value: TestContext, configurable: true});
  t.after(() => original ? Object.defineProperty(globalThis, "AudioContext", original) : delete globalThis.AudioContext);
  return {buffers, bus: createStockCharacterSelectAudio(buffers, options), context: () => context};
}

test("trusted unlock does not start music; true entry loops once, and UI cues use .7", async t => {
  const {buffers, bus, context} = setup(t);
  bus.play(223);
  const unlocked = bus.unlock();
  context().completeResume();
  assert.equal(await unlocked, true);
  assert.equal(context().history.length, 0);
  bus.start();
  bus.start();
  bus.play(999);
  bus.play(223);
  bus.play(224);
  const [music, focus, confirm] = context().history;
  assert.equal(context().history.length, 3);
  assert.equal(music.buffer, buffers.music);
  assert.equal(focus.buffer, buffers[223]);
  assert.equal(confirm.buffer, buffers[224]);
  assert.deepEqual([music.loop, focus.loop, confirm.loop], [true, false, false]);
  for (const node of [music, focus, confirm]) assert.equal(node.gain.gain.value, 0.7);
  focus.onended();
  assert.equal(focus.disconnected, true);
  bus.stop();
  assert.deepEqual([music.stopped, confirm.stopped], [true, true]);
  assert.equal(focus.stopped, undefined);
  bus.play(223);
  assert.equal(context().history.length, 3);
  bus.start();
  assert.equal(context().history.length, 4);
  bus.destroy();
  assert.equal(context().history[3].stopped, true);
  assert.equal(context().state, "closed");
});

test("pending unlock cannot replay abandoned cues, yet a live entry resumes in authored order", async t => {
  const {buffers, bus, context} = setup(t);
  const pending = bus.unlock();
  bus.start();
  bus.play(223);
  bus.stop();
  bus.start();
  bus.play(224);
  assert.equal(context().history.length, 0);
  context().completeResume();
  assert.equal(await pending, true);
  assert.deepEqual(context().history.map(node => node.buffer), [buffers.music, buffers[224]]);
  bus.destroy();
});

test("loading handoff stops only music; natural one-shot tail drains the retired selection context", async t => {
  const {bus,context}=setup(t);
  const unlocked=bus.unlock();context().completeResume();await unlocked;
  bus.start();bus.play(224);
  const [music,confirm]=context().history;
  bus.stopMusic();
  bus.play(223);
  assert.equal(context().history.length,2);
  assert.equal(music.stopped,true);
  assert.equal(confirm.stopped,undefined);
  bus.destroy({preserveCues:true});
  bus.start();
  assert.equal(context().state,"running");
  confirm.onended();
  assert.equal(confirm.stopped,undefined);
  assert.equal(confirm.disconnected,true);
  assert.equal(context().state,"closed");
});

test("selector gain keeps the loop source and retains event-time gain for queued one-shots", async t => {
  const {bus, context} = setup(t, {musicGain: 0.5, sfxGain: 0});
  const pending = bus.unlock();
  bus.start();
  bus.play(223);
  bus.setSfxGain(0.3);
  bus.play(224);
  bus.setMusicGain(0.1);
  bus.setSfxGain(0.7);
  context().completeResume();
  assert.equal(await pending, true);
  const [music, focus, confirm] = context().history;
  assert.deepEqual([music, focus, confirm].map(node => node.gain.gain.value), [0.1, 0, 0.3]);
  bus.setMusicGain(0);
  bus.play(223);
  assert.equal(context().history.length, 4);
  assert.strictEqual(context().history[0], music);
  assert.equal(music.stopped, undefined);
  assert.deepEqual(context().history.map(node => node.gain.gain.value), [0, 0, 0.3, 0.7]);
  assert.throws(() => bus.setMusicGain(NaN), RangeError);
  assert.throws(() => bus.setSfxGain(-1), RangeError);
  bus.destroy();
});
