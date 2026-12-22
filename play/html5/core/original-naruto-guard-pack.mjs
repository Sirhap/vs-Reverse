import { matchesOriginalAssetMime } from "./original-asset-mime.mjs";
import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "./original-pack.mjs";

export const ORIGINAL_NARUTO_GUARD_SCHEMA = "bvn33-original-naruto-guard/v1";
export const ORIGINAL_NARUTO_GUARD_PATHS = Object.freeze({
  naruto: "guard/naruto.png",
  contact: "guard/naruto-guard-contact.png",
  sound: "guard/naruto-guard-contact.wav",
});
export const ORIGINAL_NARUTO_GUARD_SOURCES = Object.freeze({
  narutoSha256: "73028bffff2e9c13be50da985ee7372e060f0343903356984891b35409bb79ad",
  effectSha256: "4aadb18ae015df5907876504f6b61c108ea8c401c1c4fb48b3ebe813ba05a2cc",
});
export const ORIGINAL_NARUTO_GUARD_SOUND = Object.freeze({
  symbolId: 14, sampleRate: 22050, samples: 13824, channels: 1, bits: 16,
});
export const ORIGINAL_NARUTO_GUARD_ACTOR = Object.freeze({
  symbol: 737, frames: Object.freeze([1015, 1016, 1017, 1018, 1021]),
  atlasWidth: 38, atlasHeight: 107, celWidth: 36, celHeight: 52, scaleY: 65582 / 65536,
});
const guardCropsY = [1, 1, 54, 54, 1];
// Source #571 changes getBounds at each distinct two-frame effect cell.
// x and y are in stage pixels at the true contact center before attacker-facing mirror.
const effectCuts = [
  [1, 35, 86, -18.799601745605468, -41.498043823242185],
  [89, 50, 119, -24.772091674804688, -59.478085327148435],
  [210, 50, 125, -25.05, -62.55],
  [337, 50, 124, -24.772091674804688, -61.86735229492187],
];
const effectAtlasWidth = 52, effectAtlasHeight = 462, effectVisibleFrames = 8;
const assetIds = Object.keys(ORIGINAL_NARUTO_GUARD_PATHS);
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
  let manifest;
  try {
    manifest = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new PackError("manifest-json");
  }
  const src = ORIGINAL_NARUTO_GUARD_SOURCES;
  require(shape(manifest, ["schema", "gameVersion", "scene", "sourceSha256", "sources", "assets", "layout"]) &&
    manifest.schema === ORIGINAL_NARUTO_GUARD_SCHEMA && manifest.gameVersion === "3.3" &&
    manifest.scene === ORIGINAL_PACK_SCENE && manifest.sourceSha256 === ORIGINAL_PACK_SOURCE_SHA256 &&
    shape(manifest.sources, Object.keys(src)) &&
    Object.entries(src).every(([key, hash]) => manifest.sources[key] === hash), "manifest-identity");
  require(shape(manifest.assets, assetIds), "asset-allowlist");
  const { naruto, contact, sound } = manifest.assets;
  for (const [id, path] of Object.entries(ORIGINAL_NARUTO_GUARD_PATHS)) {
    require(manifest.assets[id]?.path === path && validHash(manifest.assets[id]?.sha256), "asset-allowlist");
  }
  const act = ORIGINAL_NARUTO_GUARD_ACTOR;
  for (const [asset, w, h] of [[naruto, act.atlasWidth, act.atlasHeight], [contact, effectAtlasWidth, effectAtlasHeight]]) {
    require(shape(asset, ["path", "sha256", "width", "height"]) && asset.width === w && asset.height === h,
    "atlas-metadata");
  }
  const cue = ORIGINAL_NARUTO_GUARD_SOUND;
  require(shape(sound, ["path", "sha256", ...Object.keys(cue)]) &&
    Object.entries(cue).every(([key, value]) => sound[key] === value), "audio-metadata");
  const { layout } = manifest;
  require(shape(layout, ["fighters", "contact"]) && shape(layout.fighters, ["naruto"]) &&
    shape(layout.fighters.naruto, ["guard"]), "layout");
  const rows = layout.fighters.naruto.guard;
  require(Array.isArray(rows) && rows.length === act.frames.length, "guard-frames");
  const fields = ["frame", "sx", "sy", "sw", "sh", "x", "y", "width", "height"];
  for (const [index, row] of rows.entries()) {
    require(shape(row, [...fields, "child"]) && row.frame === act.frames[index] && row.child === 0 &&
      row.sx === 1 && row.sy === guardCropsY[index] && row.sw === act.celWidth && row.sh === act.celHeight &&
      row.x === -19.7 && row.y === -49.56800384521485 &&
      row.width === act.celWidth && row.height === act.celHeight * act.scaleY, "guard-frames");
    Object.freeze(row);
  }
  require(Array.isArray(layout.contact) && layout.contact.length === effectVisibleFrames, "effect-frames");
  for (const [index, row] of layout.contact.entries()) {
    const [sy, w, h, x, y] = effectCuts[Math.floor(index / 2)];
    require(shape(row, fields) && row.frame === index + 1 && row.sx === 1 && row.sy === sy &&
      row.sw === w && row.sh === h && row.x === x && row.y === y &&
      row.width === w && row.height === h, "effect-frames");
    Object.freeze(row);
  }
  Object.freeze(rows);
  Object.freeze(layout.fighters.naruto);
  Object.freeze(layout.fighters);
  Object.freeze(layout.contact);
  return { assets: manifest.assets, layout: Object.freeze(layout) };
}

export function isVerifiedOriginalNarutoGuardPack(value) {
  return ownedPacks.has(value);
}

/** Ordinary ground hold/release only, not hurt, guard-break or an air pose. */
export function findOriginalNarutoGuardCell(pack, frame, child = 0) {
  if (!isVerifiedOriginalNarutoGuardPack(pack) || !Number.isInteger(frame) || child !== 0) return null;
  return pack.layout.fighters.naruto.guard.find((row) => row.frame === frame) ?? null;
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


/** Pinned successful Naruto ground guard media only. Does not play sound, consume RNG or alter gameplay. */
export async function loadOriginalNarutoGuardPack({
  expectedManifestSha256, baseURL = locationBase, pageURL, fetchImpl = globalThis.fetch,
  decodeImage = decodePng, decodeAudio = decodeWav, signal,
} = {}) {
  if (expectedManifestSha256 == null) return failure("unavailable", "no-manifest-pin");
  if (!validHash(expectedManifestSha256)) return failure("rejected", "manifest-pin");
  if (signal?.aborted) return failure("unavailable", "aborted");
  if (typeof fetchImpl !== "function" || !globalThis.crypto?.subtle) {
    return failure("unavailable", "platform-verification");
  }
  const images = Object.create(null);
  try {
    const root = resourceBase(baseURL, pageURL);
    const bytes = await resourceBytes(root, "guard/manifest.json", "application/json", 64 * 1024, fetchImpl, signal);
    require(await hash(bytes) === expectedManifestSha256, "manifest-digest");
    const { assets, layout } = parse(bytes);
    for (const id of ["naruto", "contact"]) {
      const a = assets[id];
      const png = await resourceBytes(root, ORIGINAL_NARUTO_GUARD_PATHS[id], "image/png",
        1024 * 1024, fetchImpl, signal);
      require(await hash(png) === a.sha256, "asset-digest");
      require(headerMatches(png, a.width, a.height), "png-header");
      abortIfRequested(signal);
      try {
        images[id] = await decodeImage(png, id);
      } catch (err) {
        if (err instanceof PackError) throw err;
        throw new PackError("image-decode");
      }
      const image = images[id];
      require(image && (image.naturalWidth ?? image.width) === a.width &&
        (image.naturalHeight ?? image.height) === a.height, "decoded-size");
    }
    const cue = ORIGINAL_NARUTO_GUARD_SOUND;
    const wave = await resourceBytes(root, ORIGINAL_NARUTO_GUARD_PATHS.sound, "audio/wav",
      64 * 1024, fetchImpl, signal);
    require(await hash(wave) === assets.sound.sha256, "asset-digest");
    require(wavMatches(wave, cue), "wav-header");
    abortIfRequested(signal);
    let decoded;
    try {
      decoded = await decodeAudio(wave, cue);
    } catch (err) {
      if (err instanceof PackError) throw err;
      throw new PackError("audio-decode");
    }
    require(decoded && decoded.numberOfChannels === cue.channels && decoded.sampleRate === cue.sampleRate &&
      decoded.length === cue.samples, "decoded-audio-size");
    abortIfRequested(signal);
    const pack = Object.freeze({
      state: "verified", images: Object.freeze(images), layout, audio: Object.freeze({ contact: decoded }),
      dispose() {
        if (!ownedPacks.delete(pack)) return;
        for (const image of Object.values(images)) releaseImage(image);
      },
    });
    ownedPacks.add(pack);
    return pack;
  } catch (err) {
    for (const image of Object.values(images)) releaseImage(image);
    if (signal?.aborted) return failure("unavailable", "aborted");
    if (err instanceof PackError) return failure(err.state, err.reason);
    return failure("rejected", "verification");
  }
}
