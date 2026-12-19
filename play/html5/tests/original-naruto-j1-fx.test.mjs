import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "../core/original-pack.mjs";
import {
  isVerifiedOriginalNarutoJ1Fx, loadOriginalNarutoJ1Fx, ORIGINAL_NARUTO_J1_FX_CUES,
  ORIGINAL_NARUTO_J1_FX_PATHS, ORIGINAL_NARUTO_J1_FX_SCHEMA, ORIGINAL_NARUTO_J1_FX_SOURCES,
} from "../core/original-naruto-j1-fx.mjs";

const root = "https://private.test/html5/original-assets/";
const page = "https://private.test/html5/";
const sha = (data) => createHash("sha256").update(data).digest("hex");
function pngHeader(width, height) {
  // No substitute art: unit tests exercise receipt verification with an injected decoder.
  const png = Buffer.alloc(33);
  png.set([137, 80, 78, 71, 13, 10, 26, 10]);
  png.writeUInt32BE(13, 8);
  png.write("IHDR", 12);
  png.writeUInt32BE(width, 16);
  png.writeUInt32BE(height, 20);
  return png;
}
function silentWav(cue) {
  const dataLength = cue.samples * 2;
  const wav = Buffer.alloc(44 + dataLength);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(wav.length - 8, 4);
  wav.write("WAVEfmt ", 8);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(cue.channels, 22);
  wav.writeUInt32LE(cue.sampleRate, 24);
  wav.writeUInt32LE(cue.sampleRate * 2, 28);
  wav.writeUInt16LE(2, 32);
  wav.writeUInt16LE(cue.bits, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(dataLength, 40);
  return wav;
}
function makeFixture() {
  const files = new Map();
  const png = pngHeader(59, 184);
  const assets = {
    atlas: { path: ORIGINAL_NARUTO_J1_FX_PATHS.atlas, sha256: sha(png), width: 59, height: 184 },
  };
  files.set(assets.atlas.path, png);
  for (const [id, cue] of Object.entries(ORIGINAL_NARUTO_J1_FX_CUES)) {
    const wav = silentWav(cue);
    const path = ORIGINAL_NARUTO_J1_FX_PATHS[id];
    assets[id] = { path, sha256: sha(wav), ...cue };
    files.set(path, wav);
  }
  const cut = [
    [1, 37, 30, -16.450538635253906, -12.860621643066406],
    [33, 57, 53, -26.057289123535156, -24.566004943847656],
    [88, 45, 30, -21.24878692626953, -15.413703918457031],
    [120, 44, 30, -20.798988342285156, -15.713417053222656],
    [152, 42, 31, -19.749305725097656, -16.162757873535156],
  ];
  const manifest = {
    schema: ORIGINAL_NARUTO_J1_FX_SCHEMA, gameVersion: "3.3", scene: ORIGINAL_PACK_SCENE,
    sourceSha256: ORIGINAL_PACK_SOURCE_SHA256, sources: { ...ORIGINAL_NARUTO_J1_FX_SOURCES }, assets,
    frames: cut.flatMap(([sy, width, height, x, y], i) => [1, 2].map((delta) => ({
      frame: 2 * i + delta, sx: 1, sy, sw: width, sh: height, x, y, width, height,
    }))),
  };
  return { files, manifest };
}
function setup(f = makeFixture(), edits = () => ({})) {
  const requested = [];
  const audioDecodes = [];
  let surfaceClosed = 0;
  const encoded = Buffer.from(JSON.stringify(f.manifest));
  const fetchImpl = async (url, options) => {
    assert.equal(options.redirect, "error");
    assert.equal(options.mode, "same-origin");
    assert.equal(options.credentials, "omit");
    assert(url.startsWith(root));
    const path = url.slice(root.length);
    requested.push(path);
    const override = edits(path);
    const isManifest = path === "effects/naruto-first-j-manifest.json";
    const mime = isManifest ? "application/json" : path.endsWith(".wav") ? "audio/wav" : "image/png";
    const body = Object.hasOwn(override, "body") ? override.body : isManifest ? encoded : f.files.get(path);
    const r = new Response(body, { status: override.status ?? (body ? 200 : 404),
      headers: { "content-type": override.mime ?? mime } });
    Object.defineProperties(r, { url: { value: override.url ?? url }, redirected: { value: override.redirected ?? false } });
    return r;
  };
  const decodeImage = async () => ({ width: 59, height: 184, close() { surfaceClosed++; } });
  const decodeAudio = async (_, cue) => {
    audioDecodes.push(cue.symbolId);
    return { sampleRate: cue.sampleRate, numberOfChannels: cue.channels, length: cue.samples };
  };
  return { options: { expectedManifestSha256: sha(encoded), baseURL: root, pageURL: page, fetchImpl, decodeImage, decodeAudio },
    requested, audioDecodes, closes: () => surfaceClosed };
}

test("verified pack yields exact ten visible rows and two independent PCM buffers", async () => {
  const s = setup();
  const pack = await loadOriginalNarutoJ1Fx(s.options);
  assert.equal(pack.state, "verified");
  assert(isVerifiedOriginalNarutoJ1Fx(pack));
  assert(!isVerifiedOriginalNarutoJ1Fx({ ...pack }));
  assert.deepEqual(s.requested, ["effects/naruto-first-j-manifest.json", "effects/naruto-j-hit.png",
    "effects/naruto-j-swing.wav", "effects/naruto-j-hit.wav"]);
  assert.deepEqual(s.audioDecodes, [58, 3]);
  assert.deepEqual(pack.frames.map((f) => f.sy), [1, 1, 33, 33, 88, 88, 120, 120, 152, 152]);
  assert.deepEqual(pack.frames.map((f) => f.frame), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(pack.audio.swing.sampleRate, 44100);
  assert.equal(pack.audio.swing.length, 8064);
  assert.equal(pack.audio.hit.sampleRate, 22050);
  assert.equal(pack.audio.hit.length, 16128);
  assert(Object.isFrozen(pack.frames[0]));
  assert(Object.isFrozen(pack.audio));
  pack.dispose();
  pack.dispose();
  assert.equal(s.closes(), 1);
  assert(!isVerifiedOriginalNarutoJ1Fx(pack));
});

test("no trusted pin, wrong origin and unavailable manifest do not request FX or audio", async () => {
  const s = setup();
  assert.deepEqual(await loadOriginalNarutoJ1Fx({ ...s.options, expectedManifestSha256: undefined }),
    { state: "unavailable", reason: "no-manifest-pin" });
  assert.deepEqual(await loadOriginalNarutoJ1Fx({ ...s.options, pageURL: "https://other.test/html5/" }),
    { state: "rejected", reason: "base-origin" });
  assert.deepEqual(s.requested, []);
  const altered = await loadOriginalNarutoJ1Fx({ ...s.options, expectedManifestSha256: "0".repeat(64) });
  assert.deepEqual(altered, { state: "rejected", reason: "manifest-digest" });
  assert.deepEqual(s.requested, ["effects/naruto-first-j-manifest.json"]);
  const missing = setup(makeFixture(), () => ({ body: null }));
  assert.deepEqual(await loadOriginalNarutoJ1Fx(missing.options),
    { state: "unavailable", reason: "manifest-missing" });
  assert.deepEqual(missing.requested, ["effects/naruto-first-j-manifest.json"]);
});

test("exact identities, audio metadata and F11 removal cannot be changed even with a matching manifest pin", async () => {
  for (const [alter, reason] of [
    [(m) => { m.gameVersion = "3.4"; }, "manifest-identity"],
    [(m) => { m.sourceSha256 = "0".repeat(64); }, "manifest-identity"],
    [(m) => { m.sources.effectSha256 = "0".repeat(64); }, "manifest-identity"],
    [(m) => { m.assets.atlas.height = 185; }, "atlas-metadata"],
    [(m) => { m.assets.swing.symbolId = 27; }, "audio-metadata"],
    [(m) => { m.assets.hit.sampleRate = 44100; }, "audio-metadata"],
    [(m) => { m.assets.hit.path = "effects/../effects/naruto-j-hit.wav"; }, "asset-allowlist"],
    [(m) => { m.frames[3].sy = 242; }, "effect-frames"],
    [(m) => { m.frames[0].x = -56.7; }, "effect-frames"],
    [(m) => { m.frames.push({ ...m.frames[9], frame: 11 }); }, "effect-frames"],
  ]) {
    const f = makeFixture();
    alter(f.manifest);
    const s = setup(f);
    assert.deepEqual(await loadOriginalNarutoJ1Fx(s.options), { state: "rejected", reason });
    assert.deepEqual(s.requested, ["effects/naruto-first-j-manifest.json"]);
  }
});

test("HTTP failure, wrong MIME, redirect and same-size WAV corruption fail without partial audio", async () => {
  const corrupt = silentWav(ORIGINAL_NARUTO_J1_FX_CUES.hit);
  corrupt[corrupt.length - 1] = 1;
  for (const [patch, state, reason] of [
    [{ body: null }, "unavailable", "asset-missing"],
    [{ body: corrupt }, "rejected", "asset-digest"],
    [{ mime: "application/octet-stream" }, "rejected", "asset-type"],
    [{ url: "https://other.test/private.wav" }, "rejected", "asset-origin"],
    [{ redirected: true }, "rejected", "asset-origin"],
  ]) {
    const s = setup(makeFixture(), (p) => p === ORIGINAL_NARUTO_J1_FX_PATHS.hit ? patch : {});
    const result = await loadOriginalNarutoJ1Fx(s.options);
    assert.deepEqual(result, { state, reason });
    assert.equal(result.audio, undefined);
    assert.equal(result.atlas, undefined);
    assert.deepEqual(s.audioDecodes, [58]);
    assert.equal(s.closes(), 1);
  }
});

test("RIFF data is checked even when SHA matches; decoder output must retain exact native sample rate/count", async () => {
  const f = makeFixture();
  const wav = silentWav(ORIGINAL_NARUTO_J1_FX_CUES.hit);
  wav.writeUInt32LE(44100, 24);
  f.manifest.assets.hit.sha256 = sha(wav);
  f.files.set(ORIGINAL_NARUTO_J1_FX_PATHS.hit, wav);
  const s = setup(f);
  assert.deepEqual(await loadOriginalNarutoJ1Fx(s.options), { state: "rejected", reason: "wav-header" });
  assert.deepEqual(s.audioDecodes, [58]);
  assert.equal(s.closes(), 1);

  const d = setup();
  const decode = d.options.decodeAudio;
  d.options.decodeAudio = async (bytes, cue) => {
    const actual = await decode(bytes, cue);
    if (cue.symbolId === 3) actual.length--;
    return actual;
  };
  assert.deepEqual(await loadOriginalNarutoJ1Fx(d.options), { state: "rejected", reason: "decoded-audio-size" });
  assert.deepEqual(d.audioDecodes, [58, 3]);
  assert.equal(d.closes(), 1);
});

test("a genuine-looking atlas must also satisfy PNG IHDR and actual decoder dimensions", async () => {
  const f = makeFixture();
  const image = pngHeader(59, 183);
  f.manifest.assets.atlas.sha256 = sha(image);
  f.files.set(ORIGINAL_NARUTO_J1_FX_PATHS.atlas, image);
  const s = setup(f);
  assert.deepEqual(await loadOriginalNarutoJ1Fx(s.options), { state: "rejected", reason: "png-header" });
  assert.deepEqual(s.audioDecodes, []);
  const d = setup();
  const decode = d.options.decodeImage;
  d.options.decodeImage = async (bytes) => Object.assign(await decode(bytes), { naturalHeight: 183 });
  assert.deepEqual(await loadOriginalNarutoJ1Fx(d.options), { state: "rejected", reason: "decoded-size" });
  assert.equal(d.closes(), 1);
});
