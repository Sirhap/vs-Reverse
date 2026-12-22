import { matchesOriginalAssetMime } from "./original-asset-mime.mjs";
import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "./original-pack.mjs";

export const ORIGINAL_FIRST_J_FX_SCHEMA = "bvn33-original-first-j-fx/v1";
export const ORIGINAL_FIRST_J_FX_PATHS = Object.freeze({
  atlas: "effects/ichigo-j-hit.png",
  swing: "effects/ichigo-j-swing.wav",
  hit: "effects/ichigo-j-hit.wav",
});
export const ORIGINAL_FIRST_J_FX_SOURCES = Object.freeze({
  ichigoSha256: "8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2",
  effectSha256: "4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc",
});
export const ORIGINAL_FIRST_J_FX_CUES = Object.freeze({
  swing: Object.freeze({ symbolId: 73, sampleRate: 44100, samples: 8064, channels: 1, bits: 16 }),
  hit: Object.freeze({ symbolId: 27, sampleRate: 22050, samples: 7423, channels: 1, bits: 16 }),
});
const visibleCells = [0, 1, 1, 2, 2, 3, 3, 4];
const atlasWidth = 116, atlasHeight = 605, cellWidth = 114, cellHeight = 119;
const ids = Object.keys(ORIGINAL_FIRST_J_FX_PATHS);
const locationBase = new URL("../original-assets/", import.meta.url);
const validHash = (value) => typeof value === "string" && /^[0-9a-f]{64}$/.test(value);
const ownedPacks = new WeakSet();
const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];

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
function headerMatches(bytes, width, height) {
  if (bytes.byteLength < 33 || !pngSignature.every((value, i) => bytes[i] === value)) return false;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return view.getUint32(8) === 13 && view.getUint32(12) === 0x49484452 &&
    view.getUint32(16) === width && view.getUint32(20) === height;
}
async function decodePng(bytes) {
  const blob = new Blob([bytes], { type: "image/png" });
  if (typeof globalThis.createImageBitmap === "function") {
    return globalThis.createImageBitmap(blob, { imageOrientation: "none", colorSpaceConversion: "none" });
  }
  if (typeof globalThis.Image === "function") {
    const url = URL.createObjectURL(blob);
    try {
      const image = new globalThis.Image();
      image.src = url;
      await image.decode();
      return image;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  throw new PackError("image-decoder", "unavailable");
}
function releaseImage(image) {
  try { image?.close?.(); } catch {}
}


function parse(bytes) {
  let data;
  try {
    data = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new PackError("manifest-json");
  }
  require(shape(data, ["schema", "gameVersion", "scene", "sourceSha256", "sources", "assets", "frames"]) &&
    data.schema === ORIGINAL_FIRST_J_FX_SCHEMA && data.gameVersion === "3.3" &&
    data.scene === ORIGINAL_PACK_SCENE && data.sourceSha256 === ORIGINAL_PACK_SOURCE_SHA256 &&
    shape(data.sources, Object.keys(ORIGINAL_FIRST_J_FX_SOURCES)) &&
    Object.entries(ORIGINAL_FIRST_J_FX_SOURCES).every(([key, hash]) => data.sources[key] === hash),
  "manifest-identity");
  require(shape(data.assets, ids), "asset-allowlist");
  require(shape(data.assets.atlas, ["path", "sha256", "width", "height"]) &&
    data.assets.atlas.width === atlasWidth && data.assets.atlas.height === atlasHeight, "atlas-metadata");
  for (const [id, cue] of Object.entries(ORIGINAL_FIRST_J_FX_CUES)) {
    const entry = data.assets[id];
    require(shape(entry, ["path", "sha256", ...Object.keys(cue)]) &&
      Object.entries(cue).every(([key, value]) => entry[key] === value), "audio-metadata");
  }
  for (const [id, path] of Object.entries(ORIGINAL_FIRST_J_FX_PATHS)) {
    require(data.assets[id].path === path && validHash(data.assets[id].sha256), "asset-allowlist");
  }
  require(Array.isArray(data.frames) && data.frames.length === visibleCells.length, "effect-frames");
  for (const [i, row] of data.frames.entries()) {
    require(shape(row, ["frame", "sx", "sy", "sw", "sh", "x", "y", "width", "height"]) &&
      row.frame === i + 1 && row.sx === 1 && row.sy === 1 + visibleCells[i] * (cellHeight + 2) &&
      row.sw === cellWidth && row.sh === cellHeight &&
      row.x === -1154 / 20 && row.y === -1073 / 20 && row.width === cellWidth && row.height === cellHeight,
    "effect-frames");
    Object.freeze(row);
  }
  return { assets: data.assets, frames: Object.freeze(data.frames) };
}

function wavMatches(bytes, cue) {
  // The offline exporter writes canonical uncompressed little-endian PCM.
  // No extended headers, unknown chunks, extra samples, or hidden metadata.
  const align = cue.channels * cue.bits / 8;
  if (bytes.byteLength !== 44 + align * cue.samples) return false;
  const wav = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return wav.getUint32(0) === 0x52494646 && wav.getUint32(4, true) === bytes.byteLength - 8 &&
    wav.getUint32(8) === 0x57415645 && wav.getUint32(12) === 0x666d7420 &&
    wav.getUint32(16, true) === 16 && wav.getUint16(20, true) === 1 &&
    wav.getUint16(22, true) === cue.channels && wav.getUint32(24, true) === cue.sampleRate &&
    wav.getUint32(28, true) === cue.sampleRate * align && wav.getUint16(32, true) === align &&
    wav.getUint16(34, true) === cue.bits && wav.getUint32(36) === 0x64617461 &&
    wav.getUint32(40, true) === cue.samples * align;
}

async function decodeWav(bytes, cue) {
  // Decode at the source rate; a live ctx usually resamples on decode,
  // obscuring exact sample counts. Offline decoding starts no audible output.
  const Context = globalThis.OfflineAudioContext ?? globalThis.webkitOfflineAudioContext;
  if (typeof Context !== "function") throw new PackError("audio-decoder", "unavailable");
  const ctx = new Context(cue.channels, 1, cue.sampleRate);
  return ctx.decodeAudioData(bytes.slice().buffer);
}

export function isVerifiedOriginalFirstJFx(value) {
  return ownedPacks.has(value);
}

/** Genuine effects add-on only. This never creates audio sources or plays sounds. */
export async function loadOriginalFirstJFx({
  expectedManifestSha256,
  baseURL = locationBase,
  pageURL,
  fetchImpl = globalThis.fetch,
  decodeImage = decodePng,
  decodeAudio = decodeWav,
  signal,
} = {}) {
  if (expectedManifestSha256 == null) return failure("unavailable", "no-manifest-pin");
  if (!validHash(expectedManifestSha256)) return failure("rejected", "manifest-pin");
  if (signal?.aborted) return failure("unavailable", "aborted");
  if (typeof fetchImpl !== "function" || !globalThis.crypto?.subtle) {
    return failure("unavailable", "platform-verification");
  }
  let atlas;
  try {
    const root = resourceBase(baseURL, pageURL);
    const input = await resourceBytes(root, "effects/first-j-manifest.json", "application/json",
      64 * 1024, fetchImpl, signal);
    require(await hash(input) === expectedManifestSha256, "manifest-digest");
    const { assets, frames } = parse(input);
    const atlasBytes = await resourceBytes(root, ORIGINAL_FIRST_J_FX_PATHS.atlas, "image/png",
      1024 * 1024, fetchImpl, signal);
    require(await hash(atlasBytes) === assets.atlas.sha256, "asset-digest");
    require(headerMatches(atlasBytes, atlasWidth, atlasHeight), "png-header");
    abortIfRequested(signal);
    try {
      atlas = await decodeImage(atlasBytes);
    } catch (err) {
      if (err instanceof PackError) throw err;
      throw new PackError("image-decode");
    }
    require(atlas && (atlas.naturalWidth ?? atlas.width) === atlasWidth &&
      (atlas.naturalHeight ?? atlas.height) === atlasHeight, "decoded-size");
    const audio = {};
    for (const [id, cue] of Object.entries(ORIGINAL_FIRST_J_FX_CUES)) {
      const bytes = await resourceBytes(root, ORIGINAL_FIRST_J_FX_PATHS[id], "audio/wav",
        64 * 1024, fetchImpl, signal);
      require(await hash(bytes) === assets[id].sha256, "asset-digest");
      require(wavMatches(bytes, cue), "wav-header");
      abortIfRequested(signal);
      let decoded;
      try {
        decoded = await decodeAudio(bytes, cue);
      } catch (err) {
        if (err instanceof PackError) throw err;
        throw new PackError("audio-decode");
      }
      require(decoded && decoded.numberOfChannels === cue.channels && decoded.sampleRate === cue.sampleRate &&
        decoded.length === cue.samples, "decoded-audio-size");
      audio[id] = decoded;
    }
    abortIfRequested(signal);
    const pack = Object.freeze({
      state: "verified", atlas, frames, audio: Object.freeze(audio),
      dispose() {
        if (ownedPacks.delete(pack)) releaseImage(atlas);
      },
    });
    ownedPacks.add(pack);
    return pack;
  } catch (err) {
    releaseImage(atlas);
    if (signal?.aborted) return failure("unavailable", "aborted");
    if (err instanceof PackError) return failure(err.state, err.reason);
    return failure("rejected", "verification");
  }
}
