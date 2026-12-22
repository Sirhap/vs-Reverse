import { matchesOriginalAssetMime } from "./original-asset-mime.mjs";
// Separate source announcer pack for https/localhost browser use.
// Loading decodes buffers only; the host owns user gesture and cue playback.
export const ORIGINAL_ROUND_AUDIO_SCHEMA = "bvn33-round-opening-audio/v1";
export const ORIGINAL_ROUND_AUDIO_MANIFEST_SHA256 =
  "2c5352740fe7385fcefab82ca314f606b7cd8a76db6bbf8ff800e240913a8997";
const manifestPath = "round-opening-audio/round-opening-audio.json";
const rate = 11025;
const separation = "round-opening-audio/";
export const ORIGINAL_ROUND_AUDIO_SOURCE = Object.freeze({
  "mainSha256": "5ddf9410af93872c2b988af81e2580d466cc0f87d5e885198687f129cc00ba3e",
  "fightUiSha256": "5f0f85cb7ef3b7b03864c316e4522a42e14164457e07785ed671c4777239e010",
  "binarySymbol": 226,
  "rootSymbol": 194,
  "numberSymbol": 162
});
export const ORIGINAL_ROUND_AUDIO_TIMING = Object.freeze({
  "nativeStageFpsDefault": 60,
  "rootUiFpsDefault": 30,
  "normalEntry": 10,
  "finalEntry": 95,
  "numberPlayAtRoot": 27,
  "numberResetAtRoot": 28,
  "finalGotoAtRoot": 140,
  "finalGotoTarget": 55,
  "fightSignalAtRoot": 58,
  "completeAtRoot": 88,
  "defaultSoundGain": 0.7
});
const cueRows = [
  ["round","round.wav",143,6656,"4c2b46df9619fe655806e4b317d7a691925311f299f177d9246bd82029a69d27",{"track":"root","sourceFrame":12,"path":"normal","uiAdvancesFromLabel":2}],
  ["round-1","round-1.wav",150,5984,"04cb9520bc879e22dcf4d6d7d7d448ab751813046db8ea44699746f261dc68db",{"track":"number","sourceFrame":16,"round":1,"childStart":10,"nativeAdvancesFromReset":6}],
  ["round-2","round-2.wav",153,6320,"48a10230b2e9d383938db64040c113aded7f69839aaa4f70d7cfba4433f03dda",{"track":"number","sourceFrame":33,"round":2,"childStart":27,"nativeAdvancesFromReset":6}],
  ["round-3","round-3.wav",156,7312,"d4f93166619d9103ff252e1f3f6fdb87a60a25dcc7746a26613560fbd8956351",{"track":"number","sourceFrame":50,"round":3,"childStart":44,"nativeAdvancesFromReset":6}],
  ["round-4","round-4.wav",159,5328,"990ee495cd432f4ec4e9a17d042529e04c19244eae06fb96f09d00b2ff01f903",{"track":"number","sourceFrame":66,"round":4,"childStart":61,"nativeAdvancesFromReset":5}],
  ["fight","fight.wav",165,7984,"15e3fbde15c74f9d5f5f5e6e48b9e0bb08953b237a753cccbdc71488e36568c5",{"track":"root","sourceFrame":58,"path":"both","normalUiAdvancesFromLabel":48,"finalUiAdvancesFromLabel":49}],
  ["final-round","final-round.wav",172,13296,"380fe3420ffbe1c417813cf034beb8ccc0737d26b68f3d3d3367ac81f425d8e4",{"track":"root","sourceFrame":97,"path":"final","uiAdvancesFromLabel":2}],
];

export const ORIGINAL_ROUND_AUDIO_CUES = Object.freeze(
  cueRows.map(([key, file, soundId, pcmFrames, sourceMp3Sha256, trigger]) => Object.freeze({
    key, file, soundId, mimeType: "audio/wav", rate, channels: 1, pcmFrames,
    swfSeekSamples: 1661, sourceMp3Sha256, byteLength: 44 + pcmFrames * 2,
    trigger: Object.freeze(trigger),
  })),
);
const locationBase = new URL("../original-assets/", import.meta.url);
const validHash = (value) => typeof value === "string" && /^[0-9a-f]{64}$/.test(value);
const ownedPacks = new WeakSet();

class PackError extends Error {
  constructor(reason, state = "rejected") {
    super(reason);
    this.reason = reason;
    this.state = state;
  }
}
function require(condition, reason) {
  if (!condition) throw new PackError(reason);
}
function shape(value, keys) {
  return value !== null && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
}
const failure = (state, reason) => Object.freeze({ state, reason });
function abortIfRequested(signal) {
  if (signal?.aborted) throw new PackError("aborted", "unavailable");
}
function resourceBase(baseURL, pageURL) {
  let root, page;
  try {
    root = new URL(baseURL);
    page = new URL(globalThis.location?.href ?? pageURL);
  } catch {
    throw new PackError("base-origin");
  }
  require(["https:", "http:"].includes(root.protocol) && root.origin === page.origin &&
    !root.username && !root.password && !root.search && !root.hash &&
    /^(?:\/[a-zA-Z0-9_-]+)*\/original-assets\/$/.test(root.pathname), "base-origin");
  return root;
}
async function resourceBytes(base, path, expectedMime, maxBytes, fetchImpl, signal) {
  abortIfRequested(signal);
  const expected = new URL(path, base).href;
  let reply;
  try {
    reply = await fetchImpl(expected, { method: "GET", mode: "same-origin", credentials: "omit",
      redirect: "error", cache: "no-store", signal });
  } catch {
    abortIfRequested(signal);
    throw new PackError("asset-request");
  }
  require(reply?.url === expected && !reply.redirected, "asset-origin");
  if (reply.status === 404) throw new PackError(path.endsWith(".json") ? "manifest-missing" : "asset-missing", "unavailable");
  require(reply.status === 200 && typeof reply.body?.getReader === "function", "asset-response");
  require(matchesOriginalAssetMime(reply.headers.get("content-type"), expectedMime), "asset-type");
  const length = reply.headers.get("content-length");
  require(length === null || (/^\d+$/.test(length) && Number(length) <= maxBytes), "asset-size");
  const reader = reply.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    for (;;) {
      abortIfRequested(signal);
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      require(total <= maxBytes, "asset-size");
      chunks.push(value);
    }
  } catch (err) {
    try { await reader.cancel(); } catch {} // The original failure remains authoritative.
    throw err;
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}
async function hash(bytes) {
  return Array.from(new Uint8Array(await globalThis.crypto.subtle.digest("SHA-256", bytes)),
    (b) => b.toString(16).padStart(2, "0")).join("");
}
function wavMatches(bytes, cue) {
  // The offline exporter writes canonical uncompressed little-endian PCM.
  // No extended headers, unknown chunks, extra samples, or hidden metadata.
  const align = cue.channels * 2;
  if (bytes.byteLength !== 44 + align * cue.pcmFrames) return false;
  const wav = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return wav.getUint32(0) === 0x52494646 && wav.getUint32(4, true) === bytes.byteLength - 8 &&
    wav.getUint32(8) === 0x57415645 && wav.getUint32(12) === 0x666d7420 &&
    wav.getUint32(16, true) === 16 && wav.getUint16(20, true) === 1 &&
    wav.getUint16(22, true) === cue.channels && wav.getUint32(24, true) === cue.rate &&
    wav.getUint32(28, true) === cue.rate * align && wav.getUint16(32, true) === align &&
    wav.getUint16(34, true) === 16 && wav.getUint32(36) === 0x64617461 &&
    wav.getUint32(40, true) === cue.pcmFrames * align;
}

async function decodeWav(bytes, cue) {
  // Decode at the source rate; a live ctx usually resamples on decode,
  // obscuring exact sample counts. Offline decoding starts no audible output.
  const Context = globalThis.OfflineAudioContext ?? globalThis.webkitOfflineAudioContext;
  if (typeof Context !== "function") throw new PackError("audio-decoder", "unavailable");
  const ctx = new Context(cue.channels, 1, cue.rate);
  return ctx.decodeAudioData(bytes.slice().buffer);
}


function matchesRecord(observed, expected) {
  return shape(observed, Object.keys(expected)) && Object.entries(expected).every(([key, value]) =>
    value !== null && typeof value === "object" ? matchesRecord(observed[key], value) : observed[key] === value);
}
function parse(bytes) {
  let manifest;
  try {
    manifest = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new PackError("manifest-json");
  }
  require(shape(manifest, ["schema", "source", "timing", "cues"]) &&
    manifest.schema === ORIGINAL_ROUND_AUDIO_SCHEMA &&
    matchesRecord(manifest.source, ORIGINAL_ROUND_AUDIO_SOURCE) &&
    matchesRecord(manifest.timing, ORIGINAL_ROUND_AUDIO_TIMING), "manifest-identity");
  const { cues } = manifest;
  require(Array.isArray(cues) && cues.length === ORIGINAL_ROUND_AUDIO_CUES.length, "audio-allowlist");
  for (const [i, cue] of cues.entries()) {
    const expected = ORIGINAL_ROUND_AUDIO_CUES[i];
    require(shape(cue, [...Object.keys(expected), "sha256"]) && validHash(cue.sha256), "audio-allowlist");
    require(Object.entries(expected).every(([key, value]) =>
      value !== null && typeof value === "object" ? matchesRecord(cue[key], value) : cue[key] === value),
    "audio-source");
  }
  return cues;
}

export function isVerifiedOriginalRoundAudio(value) {
  return ownedPacks.has(value);
}

export async function loadOriginalRoundAudio({
  expectedManifestSha256, baseURL = locationBase, pageURL, fetchImpl = globalThis.fetch,
  decodeAudio = decodeWav, signal,
} = {}) {
  if (expectedManifestSha256 == null) return failure("unavailable", "no-manifest-pin");
  if (!validHash(expectedManifestSha256)) return failure("rejected", "manifest-pin");
  if (signal?.aborted) return failure("unavailable", "aborted");
  if (typeof fetchImpl !== "function" || !globalThis.crypto?.subtle) {
    return failure("unavailable", "platform-verification");
  }
  try {
    const base = resourceBase(baseURL, pageURL);
    const bytes = await resourceBytes(base, manifestPath, "application/json", 32 * 1024, fetchImpl, signal);
    require(await hash(bytes) === expectedManifestSha256, "manifest-digest");
    const cues = parse(bytes);
    const audio = Object.create(null);
    for (const [i, cue] of cues.entries()) {
      // Request the closed path from source code, not the manifest wire value.
      const expected = ORIGINAL_ROUND_AUDIO_CUES[i];
      const wave = await resourceBytes(base, separation + expected.file, "audio/wav",
        expected.byteLength, fetchImpl, signal);
      require(await hash(wave) === cue.sha256, "asset-digest");
      require(wavMatches(wave, expected), "wav-header");
      abortIfRequested(signal);
      let value;
      try {
        value = await decodeAudio(wave, expected);
      } catch (err) {
        if (err instanceof PackError) throw err;
        throw new PackError("audio-decode");
      }
      require(value && value.numberOfChannels === expected.channels && value.sampleRate === expected.rate &&
        value.length === expected.pcmFrames, "decoded-audio-size");
      audio[expected.soundId] = value;
    }
    abortIfRequested(signal);
    const pack = Object.freeze({ state: "verified", audio: Object.freeze(audio) });
    ownedPacks.add(pack);
    return pack;
  } catch (err) {
    if (signal?.aborted) return failure("unavailable", "aborted");
    if (err instanceof PackError) return failure(err.state, err.reason);
    return failure("rejected", "verification");
  }
}
