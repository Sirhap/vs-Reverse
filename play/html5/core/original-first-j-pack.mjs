import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "./original-pack.mjs";

export const ORIGINAL_FIRST_J_PACK_SCHEMA = "bvn33-original-first-j/v1";
export const ORIGINAL_FIRST_J_ASSETS = Object.freeze({
  ichigo: "first-j/ichigo.png",
  naruto: "first-j/naruto.png",
});
export const ORIGINAL_FIRST_J_FIGHTERS = Object.freeze({
  ichigo: Object.freeze({
    symbol: 642, sourceSha256: "8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2",
    action: "attack", first: 127, last: 138, scaleY: 1,
    celWidth: 100, celHeight: 47, atlasWidth: 102, atlasHeight: 291,
  }),
  naruto: Object.freeze({
    symbol: 737, sourceSha256: "73028bffff2e9c13be50da985ee7372e060f0343903356984891b35409bb79ad",
    action: "hurt", first: 1033, last: 1040, scaleY: 65582 / 65536,
    celWidth: 50, celHeight: 52, atlasWidth: 52, atlasHeight: 160,
  }),
});
const authoredCuts = {
  // Five original depth-23 shapes. The last one holds F135–138.
  ichigo: [
    [0, -53], [0, -53], [1, -53], [1, -53], [2, -56], [2, -56],
    [3, -60], [3, -60], [4, -62.25], [4, -62.25], [4, -62.25], [4, -62.25],
  ],
  // Grounded 被打 entry followed by seven 30 Hz callbacks; F1040 holds.
  naruto: [[0, -26.3], [0, -26.3], [1, -26.3], [1, -26.3],
    [2, -26.3], [2, -26.3], [2, -26.3], [2, -26.3]],
};
const originY = { ichigo: -45.2, naruto: -49.56800384521485 };
const ids = Object.keys(ORIGINAL_FIRST_J_ASSETS);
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

function parse(bytes) {
  let data;
  try {
    data = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new PackError("manifest-json");
  }
  require(shape(data, ["schema", "gameVersion", "scene", "sourceSha256", "assets", "layout"]) &&
    data.schema === ORIGINAL_FIRST_J_PACK_SCHEMA && data.gameVersion === "3.3" &&
    data.scene === ORIGINAL_PACK_SCENE && data.sourceSha256 === ORIGINAL_PACK_SOURCE_SHA256, "manifest-identity");
  require(shape(data.assets, ids), "asset-allowlist");
  require(shape(data.layout, ["fighters"]) && shape(data.layout.fighters, ids), "layout");
  for (const id of ids) {
    const atlas = data.assets[id];
    const profile = ORIGINAL_FIRST_J_FIGHTERS[id];
    require(shape(atlas, ["path", "sha256", "width", "height"]) &&
      atlas.path === ORIGINAL_FIRST_J_ASSETS[id] && validHash(atlas.sha256), "asset-allowlist");
    require(atlas.width === profile.atlasWidth && atlas.height === profile.atlasHeight, "asset-size");
    const actor = data.layout.fighters[id];
    require(shape(actor, [profile.action]) && Array.isArray(actor[profile.action]), "fighter-layout");
    const rows = actor[profile.action];
    require(rows.length === profile.last - profile.first + 1, "fighter-timeline");
    for (const [index, row] of rows.entries()) {
      require(shape(row, ["frame", "child", "sx", "sy", "sw", "sh", "x", "y", "width", "height"]) &&
        row.frame === profile.first + index && row.child === 0, "fighter-timeline");
      const { sx, sy, sw, sh, x, y, width, height } = row;
      const [indexInAtlas, expectedX] = authoredCuts[id][index];
      require(sx === 1 && sy === 1 + indexInAtlas * (1 + profile.celHeight) &&
        sw === profile.celWidth && sh === profile.celHeight, "atlas-cell");
      require(x === expectedX && y === originY[id] && width === sw &&
        height === sh * profile.scaleY, "fighter-geometry");
      Object.freeze(row);
    }
    Object.freeze(rows);
    Object.freeze(actor);
  }
  Object.freeze(data.layout.fighters);
  Object.freeze(data.layout);
  return data;
}

export function isVerifiedOriginalFirstJPack(value) {
  return ownedPacks.has(value);
}

/** Authored attack or hurt only. No unrelated frame or synthetic cel is substituted. */
export function findOriginalFirstJCell(pack, id, action, frame, child = 0) {
  if (!isVerifiedOriginalFirstJPack(pack) || !Object.hasOwn(ORIGINAL_FIRST_J_FIGHTERS, id) ||
    !Number.isInteger(frame) || child !== 0) return null;
  const profile = ORIGINAL_FIRST_J_FIGHTERS[id];
  if (action !== profile.action) return null;
  return pack.layout.fighters[id][action][frame - profile.first] ?? null;
}

/** The independently audited manifest SHA is a release input, never a URL option. */
export async function loadOriginalFirstJPack({
  expectedManifestSha256,
  baseURL = locationBase,
  pageURL,
  fetchImpl = globalThis.fetch,
  decodeImage = decodePng,
  signal,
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
    const manifest = await resourceBytes(root, "first-j/manifest.json", "application/json",
      64 * 1024, fetchImpl, signal);
    require(await hash(manifest) === expectedManifestSha256, "manifest-digest");
    const { layout, assets } = parse(manifest);
    for (const [id, path] of Object.entries(ORIGINAL_FIRST_J_ASSETS)) {
      const atlas = assets[id];
      const bytes = await resourceBytes(root, path, "image/png", 8 * 1024 * 1024, fetchImpl, signal);
      require(await hash(bytes) === atlas.sha256, "asset-digest");
      require(headerMatches(bytes, atlas.width, atlas.height), "png-header");
      abortIfRequested(signal);
      let image;
      try {
        image = await decodeImage(bytes, id);
      } catch (error) {
        if (error instanceof PackError) throw error;
        throw new PackError("image-decode");
      }
      images[id] = image;
      require(image && (image.naturalWidth ?? image.width) === atlas.width &&
        (image.naturalHeight ?? image.height) === atlas.height, "decoded-size");
    }
    abortIfRequested(signal);
    const pack = Object.freeze({
      state: "verified", scene: ORIGINAL_PACK_SCENE,
      images: Object.freeze(images), layout,
      dispose() {
        if (!ownedPacks.delete(pack)) return;
        for (const image of Object.values(images)) releaseImage(image);
      },
    });
    ownedPacks.add(pack);
    return pack;
  } catch (error) {
    for (const image of Object.values(images)) releaseImage(image);
    if (signal?.aborted) return failure("unavailable", "aborted");
    if (error instanceof PackError) return failure(error.state, error.reason);
    return failure("rejected", "verification");
  }
}
