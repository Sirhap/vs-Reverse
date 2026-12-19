import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import {
  isVerifiedOriginalRoundAudio, loadOriginalRoundAudio, ORIGINAL_ROUND_AUDIO_CUES, ORIGINAL_ROUND_AUDIO_SCHEMA,
  ORIGINAL_ROUND_AUDIO_SOURCE, ORIGINAL_ROUND_AUDIO_TIMING,
} from "../core/original-round-audio.mjs";

const baseURL = "https://private.test/html5/original-assets/";
const pageURL = "https://private.test/html5/";
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
function silentWave(cue) {
  const data = Buffer.alloc(44 + 2 * cue.pcmFrames);
  data.write("RIFF", 0);
  data.writeUInt32LE(data.length - 8, 4);
  data.write("WAVEfmt ", 8);
  data.writeUInt32LE(16, 16);
  data.writeUInt16LE(1, 20);
  data.writeUInt16LE(1, 22);
  data.writeUInt32LE(11025, 24);
  data.writeUInt32LE(22050, 28);
  data.writeUInt16LE(2, 32);
  data.writeUInt16LE(16, 34);
  data.write("data", 36);
  data.writeUInt32LE(data.length - 44, 40);
  return data;
}
function fixture() {
  const files = new Map();
  const cues = ORIGINAL_ROUND_AUDIO_CUES.map((cue) => {
    const bytes = silentWave(cue);
    files.set("round-opening-audio/" + cue.file, bytes);
    return { ...structuredClone(cue), sha256: sha(bytes) };
  });
  return { files, manifest: { schema: ORIGINAL_ROUND_AUDIO_SCHEMA, source: { ...ORIGINAL_ROUND_AUDIO_SOURCE },
    timing: { ...ORIGINAL_ROUND_AUDIO_TIMING }, cues } };
}
function setup(f = fixture(), patch = () => ({})) {
  const requests = [], decoded = [];
  const manifest = Buffer.from(JSON.stringify(f.manifest));
  const fetchImpl = async (url, request) => {
    assert(url.startsWith(baseURL));
    assert.equal(request.mode, "same-origin");
    assert.equal(request.redirect, "error");
    assert.equal(request.credentials, "omit");
    const path = url.slice(baseURL.length);
    requests.push(path);
    const json = path.endsWith("/round-opening-audio.json");
    const opts = patch(path);
    const body = Object.hasOwn(opts, "body") ? opts.body : json ? manifest : f.files.get(path);
    const r = new Response(body, {
      status: opts.status ?? (body ? 200 : 404),
      headers: { "content-type": opts.type ?? (json ? "application/json" : "audio/wav") },
    });
    Object.defineProperties(r, { url: { value: opts.url ?? url }, redirected: { value: opts.redirected ?? false } });
    return r;
  };
  const decodeAudio = async (_, cue) => {
    decoded.push(cue.soundId);
    return { numberOfChannels: cue.channels, sampleRate: cue.rate, length: cue.pcmFrames };
  };
  return { options: { baseURL, pageURL, expectedManifestSha256: sha(manifest), fetchImpl, decodeAudio },
    requests, decoded };
}

test("strict round audio pack exposes seven exact stable sound IDs and no inferred numbered variant", async () => {
  const f = setup();
  const pack = await loadOriginalRoundAudio(f.options);
  assert.equal(pack.state, "verified");
  assert(isVerifiedOriginalRoundAudio(pack));
  assert(!isVerifiedOriginalRoundAudio({ ...pack }));
  assert.deepEqual(Object.keys(pack.audio).map(Number), [143, 150, 153, 156, 159, 165, 172]);
  assert.deepEqual(Object.values(pack.audio).map((a) => a.length), [6656, 5984, 6320, 7312, 5328, 7984, 13296]);
  assert(Object.values(pack.audio).every((a) => a.sampleRate === 11025 && a.numberOfChannels === 1));
  assert.equal(pack.audio[161], undefined);
  assert.equal(pack.audio["round-5"], undefined);
  assert(Object.isFrozen(pack.audio));
  assert.deepEqual(f.decoded, [143, 150, 153, 156, 159, 165, 172]);
  assert.equal(f.requests.length, 8);
  assert.equal(new Set(f.requests).size, 8);
});

test("missing pin/origin and wrong manifest digest never request any cue", async () => {
  const f = setup();
  assert.deepEqual(await loadOriginalRoundAudio({ ...f.options, expectedManifestSha256: undefined }),
    { state: "unavailable", reason: "no-manifest-pin" });
  assert.deepEqual(await loadOriginalRoundAudio({ ...f.options, pageURL: "https://outside.test/" }),
    { state: "rejected", reason: "base-origin" });
  assert.deepEqual(f.requests, []);
  assert.deepEqual(await loadOriginalRoundAudio({ ...f.options, expectedManifestSha256: "0".repeat(64) }),
    { state: "rejected", reason: "manifest-digest" });
  assert.deepEqual(f.requests, ["round-opening-audio/round-opening-audio.json"]);
  const missing = setup(fixture(), () => ({ body: null }));
  assert.deepEqual(await loadOriginalRoundAudio(missing.options), { state: "unavailable", reason: "manifest-missing" });
});

test("even a matching manifest pin cannot alter source, cue IDs, native timing, or original relative paths", async () => {
  for (const [edit, reason] of [
    [(m) => { m.source.rootSymbol = 195; }, "manifest-identity"],
    [(m) => { m.source.mainSha256 = "0".repeat(64); }, "manifest-identity"],
    [(m) => { m.timing.fightSignalAtRoot = 59; }, "manifest-identity"],
    [(m) => { m.timing.defaultSoundGain = 1; }, "manifest-identity"],
    [(m) => { m.cues.pop(); }, "audio-allowlist"],
    [(m) => { m.cues[0].file = "../round-opening-audio/round.wav"; }, "audio-source"],
    [(m) => { m.cues[0].file = "round-5.wav"; }, "audio-source"],
    [(m) => { m.cues[0].swfSeekSamples = 0; }, "audio-source"],
    [(m) => { m.cues[4].trigger.nativeAdvancesFromReset = 6; }, "audio-source"],
    [(m) => { m.cues[5].trigger.finalUiAdvancesFromLabel = 48; }, "audio-source"],
    [(m) => { m.cues[6].trigger.path = "both"; }, "audio-source"],
  ]) {
    const original = fixture();
    edit(original.manifest);
    const f = setup(original);
    assert.deepEqual(await loadOriginalRoundAudio(f.options), { state: "rejected", reason });
    assert.deepEqual(f.requests, ["round-opening-audio/round-opening-audio.json"]);
  }
});

test("corrupted, missing or redirected last source cue refuses the whole set with no partial AudioBuffers", async () => {
  const corrupt = silentWave(ORIGINAL_ROUND_AUDIO_CUES.at(-1));
  corrupt[corrupt.length - 1] = 1;
  for (const [change, state, reason] of [
    [{ body: null }, "unavailable", "asset-missing"],
    [{ body: corrupt }, "rejected", "asset-digest"],
    [{ type: "text/html" }, "rejected", "asset-type"],
    [{ redirected: true }, "rejected", "asset-origin"],
    [{ url: "https://outsider.test/final-round.wav" }, "rejected", "asset-origin"],
  ]) {
    const f = setup(fixture(), (path) => path.endsWith("/final-round.wav") ? change : {});
    const result = await loadOriginalRoundAudio(f.options);
    assert.deepEqual(result, { state, reason });
    assert.equal(result.audio, undefined);
    assert.deepEqual(f.decoded, [143, 150, 153, 156, 159, 165]);
  }
});

test("canonical WAV header and actual decoded native sample rate are separately validated", async () => {
  const bundle = fixture();
  const wrong = silentWave(ORIGINAL_ROUND_AUDIO_CUES[0]);
  wrong.writeUInt32LE(22050, 24);
  bundle.manifest.cues[0].sha256 = sha(wrong);
  bundle.files.set("round-opening-audio/round.wav", wrong);
  const f = setup(bundle);
  assert.deepEqual(await loadOriginalRoundAudio(f.options), { state: "rejected", reason: "wav-header" });
  assert.deepEqual(f.decoded, []);
  const g = setup();
  const nativeDecode = g.options.decodeAudio;
  g.options.decodeAudio = async (bytes, cue) => Object.assign(await nativeDecode(bytes, cue), { length: 1 });
  assert.deepEqual(await loadOriginalRoundAudio(g.options), { state: "rejected", reason: "decoded-audio-size" });
  assert.deepEqual(g.decoded, [143]);
});
