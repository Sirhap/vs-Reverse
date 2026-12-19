import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "./original-pack.mjs";

export const ORIGINAL_JUMP_PACK_SCHEMA = "bvn33-original-jump/v1";
export const ORIGINAL_JUMP_ASSETS = Object.freeze({
  ichigo: "jump/ichigo.png",
  naruto: "jump/naruto.png",
});
export const ORIGINAL_JUMP_ROOT_FRAMES = Object.freeze([54, 59, 64, 69, 74, 75, 76, 77, 78]);
export const ORIGINAL_JUMP_FIGHTERS = Object.freeze({
  ichigo: Object.freeze({
    symbol: 642, sourceSha256: "8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2",
    children: Object.freeze({ 59: 4, 69: 4 }), scaleY: 1,
    celWidth: 70, celHeight: 109, atlasWidth: 72, atlasHeight: 881,
  }),
  naruto: Object.freeze({
    symbol: 737, sourceSha256: "73028bffff2e9c13be50da985ee7372e060f0343903356984891b35409bb79ad",
    children: Object.freeze({ 59: 4, 64: 4, 69: 4 }), scaleY: 65582 / 65536,
    celWidth: 45, celHeight: 73, atlasWidth: 47, atlasHeight: 519,
  }),
});
// Each variant records the authored source shape index and placement origin.
// Dynamic children have two consecutive frames per original visible shape.
const jumpGeometry = {
  ichigo: {
    54: [[0, -37, -107.2]], 59: [[1, -37, -75.45], [2, -37, -91.45]],
    64: [[3, -36.5, -56.45]], 69: [[4, -37, -75.45], [5, -37, -91.45]],
    74: [[6, -37.25, -106.95]], 75: [[7, -37.25, -106.95]],
    76: [[7, -37.25, -106.95]], 77: [[6, -37.25, -106.95]], 78: [[6, -37.25, -106.95]],
  },
  naruto: {
    54: [[0, -22.65, -71.08309478759766]],
    59: [[1, -22.65, -60.57572479248047], [2, -22.65, -50.068354797363284]],
    64: [[3, -22.65, -49.56800384521485], [4, -22.65, -59.07467193603516]],
    69: [[3, -22.65, -49.56800384521485], [4, -22.65, -59.07467193603516]],
    74: [[5, -22.65, -71.08309478759766]], 75: [[5, -22.65, -71.08309478759766]],
    76: [[6, -22.65, -71.08309478759766]], 77: [[6, -22.65, -71.08309478759766]],
    78: [[0, -22.65, -71.08309478759766]],
  },
};
const ids = Object.keys(ORIGINAL_JUMP_ASSETS);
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

function selectors(profile) {
  return ORIGINAL_JUMP_ROOT_FRAMES.flatMap((frame) => profile.children[frame]
    ? Array.from({ length: profile.children[frame] }, (_, j) => [frame, j + 1])
    : [[frame, 0]]);
}
function parse(bytes) {
  let data;
  try {
    data = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new PackError("manifest-json");
  }
  require(shape(data, ["schema", "gameVersion", "scene", "sourceSha256", "assets", "layout"]) &&
    data.schema === ORIGINAL_JUMP_PACK_SCHEMA && data.gameVersion === "3.3" &&
    data.scene === ORIGINAL_PACK_SCENE && data.sourceSha256 === ORIGINAL_PACK_SOURCE_SHA256, "manifest-identity");
  require(shape(data.assets, ids), "asset-allowlist");
  require(shape(data.layout, ["fighters"]) && shape(data.layout.fighters, ids), "layout");
  for (const id of ids) {
    const atlas = data.assets[id];
    const profile = ORIGINAL_JUMP_FIGHTERS[id];
    require(shape(atlas, ["path", "sha256", "width", "height"]) &&
      atlas.path === ORIGINAL_JUMP_ASSETS[id] && validHash(atlas.sha256), "asset-allowlist");
    require(atlas.width === profile.atlasWidth && atlas.height === profile.atlasHeight, "asset-size");
    const action = data.layout.fighters[id];
    require(shape(action, ["jump"]) && Array.isArray(action.jump), "fighter-layout");
    validateCells(action.jump, profile, jumpGeometry[id]);
    Object.freeze(action);
  }
  Object.freeze(data.layout.fighters);
  Object.freeze(data.layout);
  return data;
}
function validateCells(rows, profile, geometry) {
  const expected = selectors(profile);
  require(rows.length === expected.length, "fighter-timeline");
  for (const [index, cell] of rows.entries()) {
    const [frame, child] = expected[index];
    require(shape(cell, ["frame", "child", "sx", "sy", "sw", "sh", "x", "y", "width", "height"]) &&
      cell.frame === frame && cell.child === child, "fighter-timeline");
    const { sx, sy, sw, sh, x, y, width, height } = cell;
    const [celIndex, originX, originY] = geometry[frame][child > 2 ? 1 : 0];
    require(sx === 1 && sy === 1 + celIndex * (profile.celHeight + 1) &&
      sw === profile.celWidth && sh === profile.celHeight, "atlas-cell");
    require(x === originX && y === originY && width === sw && height === sh * profile.scaleY, "fighter-geometry");
    Object.freeze(cell);
  }
  Object.freeze(rows);
}

export function isVerifiedOriginalJumpPack(value) {
  return ownedPacks.has(value);
}

/** Return one exact asset cut; do not fall back for an unsupported child or root frame. */
export function findOriginalJumpCell(pack, id, rootFrame, childFrame = 0) {
  if (!isVerifiedOriginalJumpPack(pack) || !Object.hasOwn(ORIGINAL_JUMP_FIGHTERS, id) ||
    !Number.isInteger(rootFrame) || !Number.isInteger(childFrame)) return null;
  return pack.layout.fighters[id].jump.find((cell) => cell.frame === rootFrame && cell.child === childFrame) ?? null;
}

/** The independently audited manifest SHA is a release input, never a URL option. */
export async function loadOriginalJumpPack({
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
    const manifest = await resourceBytes(root, "jump/manifest.json", "application/json",
      64 * 1024, fetchImpl, signal);
    require(await hash(manifest) === expectedManifestSha256, "manifest-digest");
    const { layout, assets } = parse(manifest);
    for (const [id, path] of Object.entries(ORIGINAL_JUMP_ASSETS)) {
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
