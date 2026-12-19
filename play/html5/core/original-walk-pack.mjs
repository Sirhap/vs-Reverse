import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "./original-pack.mjs";

export const ORIGINAL_WALK_PACK_SCHEMA = "bvn33-original-walk/v1";
export const ORIGINAL_WALK_ASSETS = Object.freeze({
  ichigo: "walk/ichigo.png",
  naruto: "walk/naruto.png",
});
export const ORIGINAL_WALK_FIGHTERS = Object.freeze({
  ichigo: Object.freeze({
    symbol: 642, first: 10, last: 25, atlasWidth: 97, atlasHeight: 585,
    sourceSha256: "8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2",
  }),
  naruto: Object.freeze({
    symbol: 737, first: 10, last: 23, atlasWidth: 44, atlasHeight: 578,
    sourceSha256: "73028bffff2e9c13be50da985ee7372e060f0343903356984891b35409bb79ad",
  }),
});

const digestPattern = /^[0-9a-f]{64}$/;
const initialBase = new URL("../original-assets/", import.meta.url);
const maxManifestBytes = 64 * 1024;
const maxAtlasBytes = 8 * 1024 * 1024;
const pngMagic = [137, 80, 78, 71, 13, 10, 26, 10];
const admitted = new WeakSet();
// Source crop sizes and ground-relative registration are constant within
// each fore-facing action. Naruto's outer F2 matrix scales source Y only.
const authoredPose = {
  ichigo: { stand: [71, 49, -29, -47.2], walk: [95, 47, -48.75, -44.7], scaleY: 1 },
  naruto: { stand: [39, 54, -21.65, -51.76954803466797],
    walk: [42, 50, -17.65, -47.5666000366211], scaleY: 65582 / 65536 },
};

class PackError extends Error {
  constructor(reason, state = "rejected") {
    super(reason);
    this.reason = reason;
    this.state = state;
  }
}
function check(condition, reason) {
  if (!condition) throw new PackError(reason);
}
function hasKeys(value, names) {
  return value !== null && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).length === names.length && names.every((name) => Object.hasOwn(value, name));
}
function matchesDigest(value) {
  return typeof value === "string" && digestPattern.test(value);
}
function canonicalBase(baseURL, pageURL) {
  let root, page;
  try {
    root = new URL(baseURL);
    page = new URL(globalThis.location?.href ?? pageURL);
  } catch {
    throw new PackError("base-origin");
  }
  check((root.protocol === "https:" || root.protocol === "http:") &&
    root.origin === page.origin && !root.username && !root.password &&
    !root.search && !root.hash &&
    /^(?:\/[a-zA-Z0-9_-]+)*\/original-assets\/$/.test(root.pathname), "base-origin");
  return root;
}
function checkAbort(signal) {
  if (signal?.aborted) throw new PackError("aborted", "unavailable");
}

async function readResource(root, pathname, contentType, limit, fetchImpl, signal) {
  checkAbort(signal);
  const url = new URL(pathname, root).href;
  let response;
  try {
    response = await fetchImpl(url, { method: "GET", mode: "same-origin", credentials: "omit",
      redirect: "error", cache: "no-store", signal });
  } catch {
    checkAbort(signal);
    throw new PackError("asset-request");
  }
  check(response?.url === url && !response.redirected, "asset-origin");
  if (response.status === 404) {
    throw new PackError(pathname === "walk/manifest.json" ? "manifest-missing" : "asset-missing", "unavailable");
  }
  check(response.status === 200, "asset-response");
  const type = response.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
  check(type === contentType, "asset-type");
  const length = response.headers.get("content-length");
  check(length === null || (/^[0-9]+$/.test(length) && Number(length) <= limit), "asset-size");
  check(typeof response.body?.getReader === "function", "asset-response");
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      checkAbort(signal);
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        try { await reader.cancel(); } catch {} // Still reject oversized streamed data.
        throw new PackError("asset-size");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}
async function hash(bytes) {
  const digest = new Uint8Array(await globalThis.crypto.subtle.digest("SHA-256", bytes));
  return Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
}
function pngHeaderMatches(bytes, atlas) {
  if (bytes.byteLength < 33 || !pngMagic.every((byte, i) => bytes[i] === byte)) return false;
  const head = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return head.getUint32(8) === 13 && head.getUint32(12) === 0x49484452 &&
    head.getUint32(16) === atlas.width && head.getUint32(20) === atlas.height;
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
  try { image?.close?.(); } catch {} // Closure cannot change verification state.
}
function failure(state, reason) {
  return Object.freeze({ state, reason });
}

function parse(bytes) {
  let manifest;
  try {
    manifest = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new PackError("manifest-json");
  }
  const ids = Object.keys(ORIGINAL_WALK_ASSETS);
  check(hasKeys(manifest, ["schema", "gameVersion", "scene", "sourceSha256", "assets", "layout"]) &&
    manifest.schema === ORIGINAL_WALK_PACK_SCHEMA && manifest.gameVersion === "3.3" &&
    manifest.scene === ORIGINAL_PACK_SCENE && manifest.sourceSha256 === ORIGINAL_PACK_SOURCE_SHA256,
  "manifest-identity");
  check(hasKeys(manifest.assets, ids), "asset-allowlist");
  check(hasKeys(manifest.layout, ["fighters"]) && hasKeys(manifest.layout.fighters, ids), "layout");
  for (const [id, path] of Object.entries(ORIGINAL_WALK_ASSETS)) {
    const asset = manifest.assets[id];
    const fighter = ORIGINAL_WALK_FIGHTERS[id];
    check(hasKeys(asset, ["path", "sha256", "width", "height"]) &&
      asset.path === path && matchesDigest(asset.sha256), "asset-allowlist");
    check(asset.width === fighter.atlasWidth && asset.height === fighter.atlasHeight, "asset-size");
    const poses = manifest.layout.fighters[id];
    check(hasKeys(poses, ["stand", "walk"]), "fighter-layout");
    const crops = [];
    validateCells(poses.stand, 1, 12, asset, authoredPose[id], "stand", crops);
    validateCells(poses.walk, fighter.first, fighter.last, asset, authoredPose[id], "walk", crops);
    Object.freeze(poses);
  }
  Object.freeze(manifest.layout.fighters);
  Object.freeze(manifest.layout);
  return manifest;
}

function validateCells(rows, first, last, atlas, geometry, action, crops) {
  check(Array.isArray(rows) && rows.length === last - first + 1, "fighter-timeline");
  const [intrinsicWidth, intrinsicHeight, dx, dy] = geometry[action];
  for (const [index, cell] of rows.entries()) {
    check(hasKeys(cell, ["frame", "sx", "sy", "sw", "sh", "x", "y", "width", "height"]) &&
      cell.frame === first + index, "fighter-timeline");
    const { sx, sy, sw, sh, x, y, width, height } = cell;
    check([sx, sy, sw, sh].every(Number.isInteger) && sx >= 1 && sy >= 1 && sw > 0 && sh > 0 &&
      sx + sw < atlas.width && sy + sh < atlas.height, "atlas-cell");
    check(sw === intrinsicWidth && sh === intrinsicHeight && x === dx && y === dy &&
      width === sw && height === sh * geometry.scaleY, "fighter-geometry");
    for (const old of crops) {
      // Two source frames can genuinely share a cel, but they cannot intersect
      // different cel cells: that would mix unrelated raster pixels.
      const same = sx === old.sx && sy === old.sy && sw === old.sw && sh === old.sh;
      const separated = sx + sw < old.sx || old.sx + old.sw < sx ||
        sy + sh < old.sy || old.sy + old.sh < sy;
      check(same || separated, "atlas-cell-overlap");
    }
    crops.push(cell);
    Object.freeze(cell);
  }
  Object.freeze(rows);
}

export function isVerifiedOriginalWalkPack(pack) {
  return admitted.has(pack);
}

/**
 * Stand frame indexes refer to the 12-frame nested original idle sprite;
 * walk frame indexes refer to the original fighter action frame labels.
 */
export function findOriginalWalkCell(pack, id, action, frame) {
  if (!isVerifiedOriginalWalkPack(pack) || !Object.hasOwn(ORIGINAL_WALK_FIGHTERS, id) ||
    (action !== "stand" && action !== "walk") || !Number.isInteger(frame)) return null;
  const first = action === "stand" ? 1 : ORIGINAL_WALK_FIGHTERS[id].first;
  return pack.layout.fighters[id][action][frame - first] ?? null;
}

/**
 * Artwork add-on only. Pass the manifest SHA-256 from an audited release, not
 * from query strings or untrusted files. No original static pack changes when
 * this add-on's verification is disabled, missing, or rejected.
 */
export async function loadOriginalWalkPack({
  expectedManifestSha256,
  baseURL = initialBase,
  pageURL,
  fetchImpl = globalThis.fetch,
  decodeImage = decodePng,
  signal,
} = {}) {
  if (expectedManifestSha256 == null) return failure("unavailable", "no-manifest-pin");
  if (!matchesDigest(expectedManifestSha256)) return failure("rejected", "manifest-pin");
  if (signal?.aborted) return failure("unavailable", "aborted");
  if (typeof fetchImpl !== "function" || !globalThis.crypto?.subtle) {
    return failure("unavailable", "platform-verification");
  }
  const images = Object.create(null);
  try {
    const root = canonicalBase(baseURL, pageURL);
    const input = await readResource(root, "walk/manifest.json", "application/json",
      maxManifestBytes, fetchImpl, signal);
    check(await hash(input) === expectedManifestSha256, "manifest-digest");
    const { layout, assets } = parse(input);
    for (const [id, path] of Object.entries(ORIGINAL_WALK_ASSETS)) {
      const atlas = assets[id];
      const bytes = await readResource(root, path, "image/png", maxAtlasBytes, fetchImpl, signal);
      check(await hash(bytes) === atlas.sha256, "asset-digest");
      check(pngHeaderMatches(bytes, atlas), "png-header");
      checkAbort(signal);
      let image;
      try {
        image = await decodeImage(bytes, id);
      } catch (error) {
        if (error instanceof PackError) throw error;
        throw new PackError("image-decode");
      }
      images[id] = image;
      check(image && (image.naturalWidth ?? image.width) === atlas.width &&
        (image.naturalHeight ?? image.height) === atlas.height, "decoded-size");
    }
    checkAbort(signal);
    const pack = Object.freeze({
      state: "verified",
      scene: ORIGINAL_PACK_SCENE,
      images: Object.freeze(images),
      layout,
      dispose() {
        if (!admitted.delete(pack)) return;
        for (const image of Object.values(images)) releaseImage(image);
      },
    });
    admitted.add(pack);
    return pack;
  } catch (error) {
    for (const image of Object.values(images)) releaseImage(image);
    if (signal?.aborted) return failure("unavailable", "aborted");
    if (error instanceof PackError) return failure(error.state, error.reason);
    return failure("rejected", "verification");
  }
}
