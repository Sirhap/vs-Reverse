import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "../core/original-pack.mjs";
import {
  findOriginalNarutoGuardCell, isVerifiedOriginalNarutoGuardPack, loadOriginalNarutoGuardPack,
  ORIGINAL_NARUTO_GUARD_PATHS, ORIGINAL_NARUTO_GUARD_SCHEMA, ORIGINAL_NARUTO_GUARD_SOUND,
  ORIGINAL_NARUTO_GUARD_SOURCES,
} from "../core/original-naruto-guard-pack.mjs";

const baseURL = "https://private.test/html5/original-assets/";
const pageURL = "https://private.test/html5/";
const sha = (data) => createHash("sha256").update(data).digest("hex");
function pngHeader(width, height) {
  // Only format bytes; test decode injection must not produce synthetic game art.
  const png = Buffer.alloc(33);
  png.set([137, 80, 78, 71, 13, 10, 26, 10]);
  png.writeUInt32BE(13, 8);
  png.write("IHDR", 12);
  png.writeUInt32BE(width, 16);
  png.writeUInt32BE(height, 20);
  return png;
}
function pcmHeader() {
  const size = 13824 * 2;
  const pcm = Buffer.alloc(44 + size);
  pcm.write("RIFF", 0);
  pcm.writeUInt32LE(pcm.length - 8, 4);
  pcm.write("WAVEfmt ", 8);
  pcm.writeUInt32LE(16, 16);
  pcm.writeUInt16LE(1, 20);
  pcm.writeUInt16LE(1, 22);
  pcm.writeUInt32LE(22050, 24);
  pcm.writeUInt32LE(44100, 28);
  pcm.writeUInt16LE(2, 32);
  pcm.writeUInt16LE(16, 34);
  pcm.write("data", 36);
  pcm.writeUInt32LE(size, 40);
  return pcm;
}
function fixture() {
  const files = new Map(), assets = {};
  for (const [id, dims] of [["naruto", [38, 107]], ["contact", [52, 462]]]) {
    const [width, height] = dims;
    const path = ORIGINAL_NARUTO_GUARD_PATHS[id];
    const bytes = pngHeader(width, height);
    files.set(path, bytes);
    assets[id] = { path, sha256: sha(bytes), width, height };
  }
  const sound = pcmHeader();
  const path = ORIGINAL_NARUTO_GUARD_PATHS.sound;
  files.set(path, sound);
  assets.sound = { path, sha256: sha(sound), ...ORIGINAL_NARUTO_GUARD_SOUND };
  const rows = [1015, 1016, 1017, 1018, 1021].map((frame) => ({
    frame, child: 0, sx: 1, sy: frame === 1017 || frame === 1018 ? 54 : 1,
    sw: 36, sh: 52, x: -19.7, y: -49.56800384521485, width: 36, height: 52.0364990234375,
  }));
  const variants = [
    [1, 35, 86, -18.799601745605468, -41.498043823242185],
    [89, 50, 119, -24.772091674804688, -59.478085327148435],
    [210, 50, 125, -25.05, -62.55], [337, 50, 124, -24.772091674804688, -61.86735229492187],
  ];
  const contact = variants.flatMap(([sy, width, height, x, y], i) => [1, 2].map((phase) => ({
    frame: i * 2 + phase, sx: 1, sy, sw: width, sh: height, x, y, width, height,
  })));
  return { files, manifest: {
    schema: ORIGINAL_NARUTO_GUARD_SCHEMA, gameVersion: "3.3", scene: ORIGINAL_PACK_SCENE,
    sourceSha256: ORIGINAL_PACK_SOURCE_SHA256, sources: { ...ORIGINAL_NARUTO_GUARD_SOURCES }, assets,
    layout: { fighters: { naruto: { guard: rows } }, contact },
  } };
}
function input(f = fixture(), change = () => ({})) {
  const requests = [], decoded = [], closed = [], sounds = [];
  const manifest = Buffer.from(JSON.stringify(f.manifest));
  const fetchImpl = async (url, request) => {
    assert(url.startsWith(baseURL));
    assert.equal(request.mode, "same-origin");
    assert.equal(request.redirect, "error");
    assert.equal(request.credentials, "omit");
    const path = url.slice(baseURL.length);
    requests.push(path);
    const isManifest = path === "guard/manifest.json";
    const edits = change(path);
    const body = Object.hasOwn(edits, "body") ? edits.body : isManifest ? manifest : f.files.get(path);
    const type = isManifest ? "application/json" : path.endsWith(".wav") ? "audio/wav" : "image/png";
    const r = new Response(body, { status: edits.status ?? (body ? 200 : 404),
      headers: { "content-type": edits.mime ?? type } });
    Object.defineProperties(r, { url: { value: edits.url ?? url }, redirected: { value: edits.redirected ?? false } });
    return r;
  };
  const decodeImage = async (_, id) => {
    decoded.push(id);
    return { width: f.manifest.assets[id].width, height: f.manifest.assets[id].height, close() { closed.push(id); } };
  };
  const decodeAudio = async (_, cue) => {
    sounds.push(cue.symbolId);
    return { numberOfChannels: cue.channels, length: cue.samples, sampleRate: cue.sampleRate };
  };
  return { options: { baseURL, pageURL, expectedManifestSha256: sha(manifest), fetchImpl, decodeImage, decodeAudio },
    requests, decoded, closed, sounds };
}

test("ordinary ground guard opens only its five poses, eight FX rows and one branded contact PCM", async () => {
  const f = input();
  const pack = await loadOriginalNarutoGuardPack(f.options);
  assert.equal(pack.state, "verified");
  assert(isVerifiedOriginalNarutoGuardPack(pack));
  assert(!isVerifiedOriginalNarutoGuardPack({ ...pack }));
  assert.deepEqual(f.requests, ["guard/manifest.json", "guard/naruto.png",
    "guard/naruto-guard-contact.png", "guard/naruto-guard-contact.wav"]);
  assert.deepEqual(pack.layout.fighters.naruto.guard.map((row) => row.frame), [1015, 1016, 1017, 1018, 1021]);
  assert.equal(findOriginalNarutoGuardCell(pack, 1018).sy, 54);
  assert.equal(findOriginalNarutoGuardCell(pack, 1021).sy, 1);
  assert.equal(findOriginalNarutoGuardCell(pack, 1033), null); // other pack's hurt art
  assert.equal(findOriginalNarutoGuardCell(pack, 1019), null);
  assert.equal(findOriginalNarutoGuardCell(pack, 1021, 1), null);
  assert.deepEqual(pack.layout.contact.map((row) => row.sy), [1, 1, 89, 89, 210, 210, 337, 337]);
  assert.deepEqual(pack.layout.contact.map((row) => row.frame), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(f.sounds, [14]);
  assert.equal(pack.audio.contact.sampleRate, 22050);
  assert.equal(pack.audio.contact.length, 13824);
  assert(Object.isFrozen(pack.layout.contact[0]));
  pack.dispose();
  pack.dispose();
  assert.deepEqual(f.closed, ["naruto", "contact"]);
  assert.equal(findOriginalNarutoGuardCell(pack, 1015), null);
});

test("no trusted manifest pin or same-origin base cannot request or decode guard media", async () => {
  const f = input();
  assert.deepEqual(await loadOriginalNarutoGuardPack({ ...f.options, expectedManifestSha256: undefined }),
    { state: "unavailable", reason: "no-manifest-pin" });
  assert.deepEqual(await loadOriginalNarutoGuardPack({ ...f.options, pageURL: "https://outside.test/" }),
    { state: "rejected", reason: "base-origin" });
  assert.deepEqual(f.requests, []);
  assert.deepEqual(await loadOriginalNarutoGuardPack({ ...f.options, expectedManifestSha256: "0".repeat(64) }),
    { state: "rejected", reason: "manifest-digest" });
  assert.deepEqual(f.requests, ["guard/manifest.json"]);
  assert.deepEqual(f.decoded, []);
});

test("strict guard identity prevents normal hit fallback, a break frame, an F9 effect or a changed origin", async () => {
  for (const [alter, reason] of [
    [(m) => { m.schema = "bvn33-original-first-j-fx/v1"; }, "manifest-identity"],
    [(m) => { m.sources.effectSha256 = "0".repeat(64); }, "manifest-identity"],
    [(m) => { m.assets.contact.path = "effects/ichigo-j-hit.png"; }, "asset-allowlist"],
    [(m) => { m.assets.sound.path = "effects/ichigo-j-hit.wav"; }, "asset-allowlist"],
    [(m) => { m.assets.sound.symbolId = 27; }, "audio-metadata"],
    [(m) => { m.assets.contact.height = 461; }, "atlas-metadata"],
    [(m) => { m.layout.fighters.naruto.guard[4].frame = 1033; }, "guard-frames"],
    [(m) => { m.layout.contact[7].frame = 9; }, "effect-frames"],
    [(m) => { m.layout.contact[0].x = -18.75; }, "effect-frames"],
    [(m) => { m.layout.contact[2].sw = 49; }, "effect-frames"],
  ]) {
    const bundle = fixture();
    alter(bundle.manifest);
    const f = input(bundle);
    assert.deepEqual(await loadOriginalNarutoGuardPack(f.options), { state: "rejected", reason });
    assert.deepEqual(f.requests, ["guard/manifest.json"]);
  }
});

test("late missing, changed, redirected or mislabelled WAV closes both PNGs rather than displaying part of the pack", async () => {
  const changed = pcmHeader();
  changed[changed.length - 1] = 1;
  for (const [override, state, reason] of [
    [{ body: null }, "unavailable", "asset-missing"],
    [{ body: changed }, "rejected", "asset-digest"],
    [{ redirected: true }, "rejected", "asset-origin"],
    [{ url: baseURL + "different.wav" }, "rejected", "asset-origin"],
    [{ mime: "text/html" }, "rejected", "asset-type"],
  ]) {
    const f = input(fixture(), (path) => path === ORIGINAL_NARUTO_GUARD_PATHS.sound ? override : {});
    const result = await loadOriginalNarutoGuardPack(f.options);
    assert.deepEqual(result, { state, reason });
    assert.equal(result.images, undefined);
    assert.equal(result.audio, undefined);
    assert.deepEqual(f.closed, ["naruto", "contact"]);
    assert.deepEqual(f.sounds, []);
  }
});

test("independently checks RIFF audio format, WAV decode and browser intrinsic atlas decode", async () => {
  const malformed = pcmHeader();
  malformed.writeUInt16LE(2, 22); // Not the one physical channel.
  const bundle = fixture();
  bundle.files.set(ORIGINAL_NARUTO_GUARD_PATHS.sound, malformed);
  bundle.manifest.assets.sound.sha256 = sha(malformed);
  assert.deepEqual(await loadOriginalNarutoGuardPack(input(bundle).options), { state: "rejected", reason: "wav-header" });

  const f = input();
  const audio = f.options.decodeAudio;
  f.options.decodeAudio = async (bytes, cue) => Object.assign(await audio(bytes, cue), { sampleRate: 44100 });
  assert.deepEqual(await loadOriginalNarutoGuardPack(f.options), { state: "rejected", reason: "decoded-audio-size" });
  assert.deepEqual(f.closed, ["naruto", "contact"]);

  const g = input();
  const image = g.options.decodeImage;
  g.options.decodeImage = async (bytes, id) => Object.assign(await image(bytes, id), {
    naturalHeight: id === "contact" ? 461 : 107,
  });
  assert.deepEqual(await loadOriginalNarutoGuardPack(g.options), { state: "rejected", reason: "decoded-size" });
  assert.deepEqual(g.closed, ["naruto", "contact"]);
  assert.deepEqual(g.sounds, []);
});
