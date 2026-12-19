import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "./original-pack.mjs";

export const ORIGINAL_ROUND_OPENING_SCHEMA = "bvn33-original-round-opening/v1";
export const ORIGINAL_ROUND_OPENING_MANIFEST_SHA256 =
  "076f44bed4df3b8859f79622d75ad022ff824fda010d744007d0d0021542bbec";
export const ORIGINAL_ROUND_OPENING_ATLAS = "round-opening/round-opening.png";
export const ORIGINAL_ROUND_OPENING_SOURCE = Object.freeze({
  mainSha256: ORIGINAL_PACK_SOURCE_SHA256,
  game: "BVN 3.3",
  sha256: "5f0f85cb7ef3b7b03864c316e4522a42e14164457e07785ed671c4777239e010",
  mainBinaryId: 226, actorId: 194, digitsId: 162, fps: 30, numberFps: 60,
  rootLabels: Object.freeze({ 10: "start", 55: "fight", 88: "stop", 95: "start_final", 140: "go:fight" }),
  rootY: -50, uniqueVisibleCels: 104,
  ffdecJarSha256: "3f1b1993a8ab34d4910192931236074d2c69db23e23d69cd16848c851b1995c3",
});
const rowsPin = "32ec2436173e039feef1c6fe56c84b0a521cc372c7f7a3d47f15f85d9f652d8a";
const width = 2047, height = 2519;
const span = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => i + a);
const common = [...span(10, 26), ...span(55, 88), ...span(95, 140)];
const glyphRoots = span(27, 54);
const keys = [
  ...common.map((frame) => [0, frame]),
  ...span(1, 4).flatMap((round) => glyphRoots.map((frame) => [round, frame])),
];
const selectorsByPack = new WeakMap();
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
  require(reply.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() === expectedMime, "asset-type");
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



async function parse(bytes) {
  let manifest;
  try {
    manifest = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new PackError("manifest-json");
  }
  const expected = ORIGINAL_ROUND_OPENING_SOURCE;
  require(shape(manifest, ["schema", "gameVersion", "scene", "source", "asset", "rows"]) &&
    manifest.schema === ORIGINAL_ROUND_OPENING_SCHEMA && manifest.gameVersion === "3.3" &&
    manifest.scene === ORIGINAL_PACK_SCENE && shape(manifest.source, Object.keys(expected)), "manifest-identity");
  const labels = expected.rootLabels;
  require(Object.entries(expected).every(([key, value]) => key === "rootLabels"
    ? shape(manifest.source[key], Object.keys(labels)) &&
      Object.entries(labels).every(([frame, label]) => manifest.source[key][frame] === label)
    : manifest.source[key] === value), "manifest-identity");
  const { asset, rows } = manifest;
  require(shape(asset, ["path", "sha256", "width", "height", "byteLength"]) &&
    asset.path === ORIGINAL_ROUND_OPENING_ATLAS && validHash(asset.sha256), "asset-allowlist");
  require(asset.width === width && asset.height === height && Number.isInteger(asset.byteLength) &&
    asset.byteLength >= 33 && asset.byteLength <= 8 * 1024 * 1024, "asset-size");
  require(Array.isArray(rows) && rows.length === keys.length, "opening-rows");
  const regions = new Set();
  const selector = new Map();
  for (const [i, row] of rows.entries()) {
    const [round, frame] = keys[i];
    require(row && row.round === round && row.frame === frame, "opening-selector");
    if (round === 0 && (frame === 88 || frame === 140)) {
      require(shape(row, ["round", "frame", "blank"]) && row.blank === true, "opening-blank");
    } else {
      require(shape(row, ["round", "frame", "sx", "sy", "sw", "sh", "x", "y", "width", "height"]),
        "opening-crop");
      const { sx, sy, sw, sh, x, y } = row;
      require([sx, sy, sw, sh].every(Number.isInteger) &&
        sx >= 1 && sy >= 1 && sw > 0 && sh > 0 && sx + sw < width && sy + sh < height &&
        row.width === sw && row.height === sh && Number.isFinite(x) && Number.isFinite(y) &&
        x >= 0 && y >= 0 && x + sw <= 800 && y + sh <= 600, "opening-crop");
      regions.add(`${sx},${sy},${sw},${sh}`);
    }
    selector.set(`${round}:${frame}`, Object.freeze(row));
  }
  require(regions.size === 104 && await hash(new TextEncoder().encode(JSON.stringify(rows))) === rowsPin,
    "opening-registration");
  return { asset, rows: Object.freeze(rows), selector };
}

export function isVerifiedOriginalRoundOpening(value) {
  return ownedPacks.has(value);
}

/**
 * Common roots are displayed identically for all supported rounds. Numbered
 * roots require the exact 1–4 round glyph. F88/F140 are real blank descriptors
 * rather than a not-found result (which is null).
 */
export function findOriginalRoundOpeningRow(pack, frame, round = 0) {
  if (!isVerifiedOriginalRoundOpening(pack) || !Number.isInteger(frame) ||
    !Number.isInteger(round) || round < 0) return null;
  const variant = frame >= 27 && frame <= 54 ? round : 0;
  return selectorsByPack.get(pack).get(`${variant}:${frame}`) ?? null;
}

export async function loadOriginalRoundOpening({
  expectedManifestSha256, baseURL = locationBase, pageURL, fetchImpl = globalThis.fetch,
  decodeImage = decodePng, signal,
} = {}) {
  if (expectedManifestSha256 == null) return failure("unavailable", "no-manifest-pin");
  if (!validHash(expectedManifestSha256)) return failure("rejected", "manifest-pin");
  if (signal?.aborted) return failure("unavailable", "aborted");
  if (typeof fetchImpl !== "function" || !globalThis.crypto?.subtle) {
    return failure("unavailable", "platform-verification");
  }
  let atlas;
  try {
    const base = resourceBase(baseURL, pageURL);
    const raw = await resourceBytes(base, "round-opening/manifest.json", "application/json", 64 * 1024, fetchImpl, signal);
    require(await hash(raw) === expectedManifestSha256, "manifest-digest");
    const { asset, rows, selector } = await parse(raw);
    const bytes = await resourceBytes(base, ORIGINAL_ROUND_OPENING_ATLAS, "image/png", asset.byteLength,
      fetchImpl, signal);
    require(bytes.byteLength === asset.byteLength, "asset-size");
    require(await hash(bytes) === asset.sha256, "asset-digest");
    require(headerMatches(bytes, width, height), "png-header");
    abortIfRequested(signal);
    try {
      atlas = await decodeImage(bytes);
    } catch (err) {
      if (err instanceof PackError) throw err;
      throw new PackError("image-decode");
    }
    require(atlas && (atlas.naturalWidth ?? atlas.width) === width &&
      (atlas.naturalHeight ?? atlas.height) === height, "decoded-size");
    abortIfRequested(signal);
    const pack = Object.freeze({
      state: "verified", atlas, rows,
      dispose() {
        if (ownedPacks.delete(pack)) {
          selectorsByPack.delete(pack);
          releaseImage(atlas);
        }
      },
    });
    selectorsByPack.set(pack, selector);
    ownedPacks.add(pack);
    return pack;
  } catch (err) {
    releaseImage(atlas);
    if (signal?.aborted) return failure("unavailable", "aborted");
    if (err instanceof PackError) return failure(err.state, err.reason);
    return failure("rejected", "verification");
  }
}
