import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "./original-pack.mjs";

export const ORIGINAL_SECOND_J_PACK_SCHEMA = "bvn33-original-second-j/v1";
export const ORIGINAL_SECOND_J_ASSETS = Object.freeze({ ichigo: "second-j/ichigo.png" });
export const ORIGINAL_SECOND_J_FIGHTER = Object.freeze({
  symbol: 642, sourceSha256: "8c5f966b54c4f666b0faa193754e851079fcc6cc5ae67b332af7de17dfdddcb2",
  first: 144, last: 161, celWidth: 130, celHeight: 82, atlasWidth: 132, atlasHeight: 499,
});
// Exact original depth-23 shape, including held recovery and the final three roots.
// F162 processes the return to standing and is never an admitted attack cel.
const originalCutIndices = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5];
const groundOffsets = [[-47, -80.2], [-62.5, -80.2], [-64.75, -80.2],
  [-64.75, -80.2], [-64.75, -80.2], [-55.75, -79.7]];
const ids = Object.keys(ORIGINAL_SECOND_J_ASSETS);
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
    data.schema === ORIGINAL_SECOND_J_PACK_SCHEMA && data.gameVersion === "3.3" &&
    data.scene === ORIGINAL_PACK_SCENE && data.sourceSha256 === ORIGINAL_PACK_SOURCE_SHA256, "manifest-identity");
  require(shape(data.assets, ids), "asset-allowlist");
  const atlas = data.assets.ichigo;
  require(shape(atlas, ["path", "sha256", "width", "height"]) &&
    atlas.path === ORIGINAL_SECOND_J_ASSETS.ichigo && validHash(atlas.sha256), "asset-allowlist");
  const profile = ORIGINAL_SECOND_J_FIGHTER;
  require(atlas.width === profile.atlasWidth && atlas.height === profile.atlasHeight, "asset-size");
  require(shape(data.layout, ["fighters"]) && shape(data.layout.fighters, ids) &&
    shape(data.layout.fighters.ichigo, ["attack"]), "fighter-layout");
  const rows = data.layout.fighters.ichigo.attack;
  require(Array.isArray(rows) && rows.length === profile.last - profile.first + 1, "fighter-timeline");
  for (const [index, row] of rows.entries()) {
    require(shape(row, ["frame", "child", "sx", "sy", "sw", "sh", "x", "y", "width", "height"]) &&
      row.frame === profile.first + index && row.child === 0, "fighter-timeline");
    const { sx, sy, sw, sh, x, y, width, height } = row;
    const cut = originalCutIndices[index];
    const [dx, dy] = groundOffsets[cut];
    require(sx === 1 && sy === 1 + cut * (1 + profile.celHeight) &&
      sw === profile.celWidth && sh === profile.celHeight, "atlas-cell");
    require(x === dx && y === dy && width === sw && height === sh, "fighter-geometry");
    Object.freeze(row);
  }
  Object.freeze(rows);
  Object.freeze(data.layout.fighters.ichigo);
  Object.freeze(data.layout.fighters);
  Object.freeze(data.layout);
  return data;
}

export function isVerifiedOriginalSecondJPack(value) {
  return ownedPacks.has(value);
}

/** Only authored Ichigo second-J root frames; do not substitute another pose. */
export function findOriginalSecondJCell(pack, id, frame, child = 0) {
  if (!isVerifiedOriginalSecondJPack(pack) || id !== "ichigo" ||
    !Number.isInteger(frame) || child !== 0) return null;
  return pack.layout.fighters.ichigo.attack[frame - ORIGINAL_SECOND_J_FIGHTER.first] ?? null;
}

/** The independently audited manifest SHA is a release input, never a URL option. */
export async function loadOriginalSecondJPack({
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
    const manifest = await resourceBytes(root, "second-j/manifest.json", "application/json",
      64 * 1024, fetchImpl, signal);
    require(await hash(manifest) === expectedManifestSha256, "manifest-digest");
    const { layout, assets } = parse(manifest);
    for (const [id, path] of Object.entries(ORIGINAL_SECOND_J_ASSETS)) {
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
