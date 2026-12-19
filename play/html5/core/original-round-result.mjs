import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "./original-pack.mjs";

export const ORIGINAL_ROUND_RESULT_SCHEMA = "bvn33-original-round-result/v1";
export const ORIGINAL_ROUND_RESULT_MANIFEST_SHA256 =
  "4e3277583d9edba8f36e55c2e001e5fba05b0055da4479bd8909039f34317569";
export const ORIGINAL_ROUND_RESULT_ATLAS = "round-result/round-result.png";
const layoutPin = "3472cc331688b4db935d95ae05915ab7ce212c432c16187a961c9fdfd631b1d4";
const atlasWidth = 1961, atlasHeight = 1334, visibleCels = 65;
export const ORIGINAL_ROUND_RESULT_SOURCE = Object.freeze({
  mainSha256: ORIGINAL_PACK_SOURCE_SHA256,
  game: "BVN 3.3",
  sha256: "5f0f85cb7ef3b7b03864c316e4522a42e14164457e07785ed671c4777239e010",
  mainBinaryId: 226, actorId: 194, winnerId: 187, fps: 30, winnerFps: 60,
  winnerSeats: Object.freeze({ p1: Object.freeze({ x: 30, y: 120 }),
    p2: Object.freeze({ x: 546, y: 120 }) }),
  winnerRootStart: 200, winnerRootStop: 210, winnerNormalStop: 29, winnerPerfectStop: 56,
  perfectFirstVisibleFrame: 33, resultRootY: 0, uniqueVisibleCels: visibleCels,
  ffdecJarSha256: "3f1b1993a8ab34d4910192931236074d2c69db23e23d69cd16848c851b1995c3",
});
const spans = { timeOver: [220, 263], draw: [267, 309], winner: [1, 56] };
const blank = { timeOver: new Set([263]), draw: new Set([267, 309]), winner: new Set() };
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




function matchesRecord(observed, expected) {
  return shape(observed, Object.keys(expected)) && Object.entries(expected).every(([key, value]) =>
    value !== null && typeof value === "object" ? matchesRecord(observed[key], value) : observed[key] === value);
}
async function parse(bytes) {
  let manifest;
  try {
    manifest = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new PackError("manifest-json");
  }
  require(shape(manifest, ["schema", "gameVersion", "scene", "source", "asset", "layout"]) &&
    manifest.schema === ORIGINAL_ROUND_RESULT_SCHEMA && manifest.gameVersion === "3.3" &&
    manifest.scene === ORIGINAL_PACK_SCENE && matchesRecord(manifest.source, ORIGINAL_ROUND_RESULT_SOURCE),
  "manifest-identity");
  const { asset, layout } = manifest;
  require(shape(asset, ["path", "sha256", "width", "height", "byteLength"]) &&
    asset.path === ORIGINAL_ROUND_RESULT_ATLAS && validHash(asset.sha256), "asset-allowlist");
  require(asset.width === atlasWidth && asset.height === atlasHeight && Number.isInteger(asset.byteLength) &&
    asset.byteLength >= 33 && asset.byteLength <= 8 * 1024 * 1024, "asset-size");
  require(shape(layout, Object.keys(spans)), "result-layout");
  const regions = new Set();
  for (const [kind, [start, end]] of Object.entries(spans)) {
    const rows = layout[kind];
    require(Array.isArray(rows) && rows.length === end - start + 1, "result-rows");
    for (const [i, row] of rows.entries()) {
      const frame = start + i;
      require(row && row.frame === frame, "result-selector");
      if (blank[kind].has(frame)) {
        require(shape(row, ["frame", "blank"]) && row.blank === true, "result-blank");
      } else {
        require(shape(row, ["frame", "sx", "sy", "sw", "sh", "x", "y", "width", "height"]), "result-crop");
        const { sx, sy, sw, sh, x, y, width, height } = row;
        require([sx, sy, sw, sh].every(Number.isInteger) && sx >= 1 && sy >= 1 &&
          sw > 0 && sh > 0 && sx + sw < atlasWidth && sy + sh < atlasHeight &&
          width === sw && height === sh && Number.isFinite(x) && Number.isFinite(y), "result-crop");
        regions.add(`${sx},${sy},${sw},${sh}`);
      }
      Object.freeze(row);
    }
    Object.freeze(rows);
  }
  require(regions.size === visibleCels &&
    await hash(new TextEncoder().encode(JSON.stringify(layout))) === layoutPin, "result-registration");
  return { asset, layout: Object.freeze(layout) };
}

export function isVerifiedOriginalRoundResult(value) {
  return ownedPacks.has(value);
}

/**
 * TIME OVER and DRAW rows have registered screen positions at root y=0.
 * Winner rows store source child-local alpha bounds; this accessor adds an
 * exact original seat placement, no mirror/tint/extra alpha. The caller
 * supplies the actual normal/perfect child frame, not the root's F200–210.
 */
export function findOriginalRoundResultRow(pack, kind, frame, { seat, perfect = false } = {}) {
  if (!isVerifiedOriginalRoundResult(pack) || !Object.hasOwn(spans, kind) ||
    !Number.isInteger(frame)) return null;
  const [first, last] = spans[kind];
  if (frame < first || frame > last) return null;
  const row = pack.layout[kind][frame - first];
  if (kind !== "winner") return row;
  if ((seat !== 1 && seat !== 2) || typeof perfect !== "boolean" ||
    (!perfect && frame > ORIGINAL_ROUND_RESULT_SOURCE.winnerNormalStop)) return null;
  const anchor = ORIGINAL_ROUND_RESULT_SOURCE.winnerSeats["p" + seat];
  return Object.freeze({ ...row, x: row.x + anchor.x, y: row.y + anchor.y });
}

export async function loadOriginalRoundResult({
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
    const manifest = await resourceBytes(base, "round-result/manifest.json", "application/json",
      64 * 1024, fetchImpl, signal);
    require(await hash(manifest) === expectedManifestSha256, "manifest-digest");
    const { asset, layout } = await parse(manifest);
    const bytes = await resourceBytes(base, ORIGINAL_ROUND_RESULT_ATLAS, "image/png", asset.byteLength, fetchImpl, signal);
    require(bytes.byteLength === asset.byteLength, "asset-size");
    require(await hash(bytes) === asset.sha256, "asset-digest");
    require(headerMatches(bytes, atlasWidth, atlasHeight), "png-header");
    abortIfRequested(signal);
    try {
      atlas = await decodeImage(bytes);
    } catch (err) {
      if (err instanceof PackError) throw err;
      throw new PackError("image-decode");
    }
    require(atlas && (atlas.naturalWidth ?? atlas.width) === atlasWidth &&
      (atlas.naturalHeight ?? atlas.height) === atlasHeight, "decoded-size");
    abortIfRequested(signal);
    const pack = Object.freeze({
      state: "verified", atlas, layout, source: ORIGINAL_ROUND_RESULT_SOURCE,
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
