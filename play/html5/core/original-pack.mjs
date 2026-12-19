// Missing or rejected originals are a visible host state, never substitute art.
export const ORIGINAL_PACK_SCHEMA = "bvn33-original-pack/v1";
export const ORIGINAL_PACK_SCENE = "xianshi-ichigo-naruto";
export const ORIGINAL_PACK_SOURCE_SHA256 =
  "5ddf9410af93872c2b988af81e2580d466cc0f87d5e885198687f129cc00ba3e";
export const ORIGINAL_PACK_PATHS = Object.freeze({
  "stage-bg": "xianshi/bg.png",
  "stage-map": "xianshi/map.png",
  "stage-front-post": "xianshi/front-post.png",
  "stage-front-panel": "xianshi/front-panel.png",
  ichigo: "fighters/ichigo.png",
  naruto: "fighters/naruto.png",
});

const base = new URL("../original-assets/", import.meta.url);
const sha256Pattern = /^[a-f0-9]{64}$/;
const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];
const verifiedPacks = new WeakSet();
const maxManifestBytes = 64 * 1024;
const maxAssetBytes = 16 * 1024 * 1024;
const maxDimension = 4096;
const maxPackPixels = 32 * 1024 * 1024;
// Source-proven actor-facing-right crop registration relative to ground x/y.
const fighterGeometry = Object.freeze({
  ichigo: Object.freeze({ x: -29, y: -47.2, width: 71, height: 49, pixels: [71, 49] }),
  naruto: Object.freeze({ x: -21.65, y: -23.9 - 27.85 * (65582 / 65536),
    width: 39, height: 54 * (65582 / 65536), pixels: [39, 54] }),
});
const stagePixels = Object.freeze({
  "stage-bg": Object.freeze([800, 600]),
  "stage-map": Object.freeze([1000, 397]),
  "stage-front-post": Object.freeze([30, 229]),
  "stage-front-panel": Object.freeze([79, 48]),
});
const stageWorldScaleX = 65539 / 65536;

class AdmissionError extends Error {
  constructor(reason, state = "rejected") {
    super(reason);
    this.reason = reason;
    this.state = state;
  }
}
function require(condition, reason) {
  if (!condition) throw new AdmissionError(reason);
}
function ownShape(value, fields) {
  return value !== null && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).length === fields.length && fields.every((key) => Object.hasOwn(value, key));
}
function validateRect({ x, y, width, height }, allowEmpty = false) {
  return Number.isFinite(x) && Math.abs(x) <= maxDimension &&
    Number.isFinite(y) && Math.abs(y) <= maxDimension &&
    Number.isFinite(width) && width <= maxDimension && (allowEmpty ? width >= 0 : width > 0) &&
    Number.isFinite(height) && height <= maxDimension && (allowEmpty ? height >= 0 : height > 0);
}
function validateLayout(layout) {
  require(ownShape(layout, ["stage", "fighters"]), "layout");
  const { stage, fighters } = layout;
  require(Array.isArray(stage) && stage.length === 14, "stage-layout");
  for (const [index, row] of stage.entries()) {
    const expected = index === 0 ? ["bg", "screen", "stage-bg"] :
      index === 1 ? ["map", "world", "stage-map"] :
        ["front", "world", index < 4 ? "stage-front-post" : "stage-front-panel"];
    const isFront = index >= 2;
    const id = isFront ? `front-${String(2 * index - 3).padStart(2, "0")}` : expected[0];
    const [width, height] = stagePixels[expected[2]];
    const fields = ["assetId", "id", "plane", "space", "x", "y", "width", "height"];
    if (isFront) fields.push("opticalBounds");
    require(ownShape(row, fields) && row.id === id && row.plane === expected[0] &&
      row.space === expected[1] && row.assetId === expected[2] &&
      row.width === width * (index === 0 ? 1 : stageWorldScaleX) &&
      row.height === height && validateRect(row),
    "stage-layout");
    if (index === 0) require(row.x === 0 && row.y === 0, "stage-layout");
    if (isFront) {
      require(ownShape(row.opticalBounds, ["x", "y", "width", "height"]) &&
        validateRect(row.opticalBounds, true), "stage-layout");
      Object.freeze(row.opticalBounds);
    }
    Object.freeze(row);
  }
  require(ownShape(fighters, ["ichigo", "naruto"]), "fighter-layout");
  for (const [id, geometry] of Object.entries(fighterGeometry)) {
    const row = fighters[id];
    const position = ["x", "y", "width", "height"];
    require(ownShape(row, ["assetId", ...position]) && row.assetId === id &&
      position.every((key) => row[key] === geometry[key]), "fighter-layout");
    Object.freeze(row);
  }
  Object.freeze(stage);
  Object.freeze(fighters);
  return Object.freeze(layout);
}
function parseManifest(bytes) {
  let data;
  try {
    data = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new AdmissionError("manifest-json");
  }
  require(ownShape(data, ["schema", "gameVersion", "scene", "sourceSha256", "assets", "layout"]) &&
    data.schema === ORIGINAL_PACK_SCHEMA && data.gameVersion === "3.3" &&
    data.scene === ORIGINAL_PACK_SCENE && data.sourceSha256 === ORIGINAL_PACK_SOURCE_SHA256,
  "manifest-identity");
  require(ownShape(data.assets, Object.keys(ORIGINAL_PACK_PATHS)), "asset-allowlist");
  let pixels = 0;
  for (const [id, allowedPath] of Object.entries(ORIGINAL_PACK_PATHS)) {
    const { [id]: entry } = data.assets;
    require(ownShape(entry, ["path", "sha256", "width", "height"]) && entry.path === allowedPath &&
      typeof entry.sha256 === "string" && sha256Pattern.test(entry.sha256), "asset-allowlist");
    require(Number.isInteger(entry.width) && entry.width > 0 && entry.width <= maxDimension &&
      Number.isInteger(entry.height) && entry.height > 0 && entry.height <= maxDimension, "asset-size");
    const intrinsic = stagePixels[id] ?? fighterGeometry[id].pixels;
    require(entry.width === intrinsic[0] && entry.height === intrinsic[1], "asset-size");
    pixels += entry.width * entry.height;
  }
  require(pixels <= maxPackPixels, "asset-size");
  validateLayout(data.layout);
  return data;
}

function trustedBase(baseURL, pageURL) {
  let root, page;
  try {
    root = new URL(baseURL);
    page = new URL(globalThis.location?.href ?? pageURL);
  } catch {
    throw new AdmissionError("base-origin");
  }
  require((root.protocol === "https:" || root.protocol === "http:") && root.origin === page.origin &&
    !root.username && !root.password && !root.search && !root.hash &&
    /^(?:\/[a-zA-Z0-9_-]+)*\/original-assets\/$/.test(root.pathname), "base-origin");
  return root;
}

async function fetchBytes(url, subtype, limit, fetchImpl, signal, isManifest = false) {
  let reply;
  try {
    reply = await fetchImpl(url.href, { method: "GET", mode: "same-origin", credentials: "omit",
      redirect: "error", cache: "no-store", signal });
  } catch {
    throw new AdmissionError("asset-request");
  }
  require(reply && reply.url === url.href && !reply.redirected, "asset-origin");
  if (reply.status === 404) {
    throw new AdmissionError(isManifest ? "manifest-missing" : "asset-missing", "unavailable");
  }
  require(reply.status === 200, "asset-response");
  const mime = (reply.headers.get("content-type") ?? "").split(";", 1)[0].trim().toLowerCase();
  require(mime === subtype, "asset-type");
  const length = reply.headers.get("content-length");
  require(length == null || (/^[0-9]+$/.test(length) && Number(length) <= limit), "asset-size");
  require(reply.body && typeof reply.body.getReader === "function", "asset-response");

  const reader = reply.body.getReader();
  const chunks = [];
  let total = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limit) {
        try { await reader.cancel(); } catch {} // Still reject the oversized byte stream.
        throw new AdmissionError("asset-size");
      }
      chunks.push(value);
    }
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

async function hashHex(bytes) {
  const hash = new Uint8Array(await globalThis.crypto.subtle.digest("SHA-256", bytes));
  return Array.from(hash, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function hasExpectedPngSize(bytes, { width, height }) {
  if (bytes.length < 33 || !pngSignature.every((byte, i) => bytes[i] === byte)) return false;
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  return data.getUint32(8) === 13 && data.getUint32(12) === 0x49484452 &&
    data.getUint32(16) === width && data.getUint32(20) === height;
}

async function browserDecodePng(bytes) {
  const blob = new Blob([bytes], { type: "image/png" });
  if (typeof globalThis.createImageBitmap === "function") {
    return globalThis.createImageBitmap(blob, { imageOrientation: "none", colorSpaceConversion: "none" });
  }
  // Safari without createImageBitmap: measure the natural decoded size.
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
  throw new AdmissionError("image-decoder", "unavailable");
}

function closeImage(image) {
  try { image?.close?.(); } catch {} // A failed close must not change the verification state.
}
function failure(state, reason) {
  return Object.freeze({ state, reason });
}

export function isVerifiedOriginalPack(value) {
  return verifiedPacks.has(value);
}

/**
 * Pass the expected manifest SHA-256 from a trusted application release/build.
 * Do not take it from a query, this manifest, a sibling file, or user input.
 * The underlying browser's page origin wins over the optional test pageURL.
 * The returned pinned layout references asset IDs, never addresses.
 */
export async function loadOriginalAssetPack({
  expectedManifestSha256,
  baseURL = base,
  pageURL,
  fetchImpl = globalThis.fetch,
  decodeImage = browserDecodePng,
  signal,
} = {}) {
  if (expectedManifestSha256 == null) return failure("unavailable", "no-manifest-pin");
  if (typeof expectedManifestSha256 !== "string" || !sha256Pattern.test(expectedManifestSha256)) {
    return failure("rejected", "manifest-pin");
  }
  if (signal?.aborted) return failure("unavailable", "aborted");
  if (typeof fetchImpl !== "function" || !globalThis.crypto?.subtle) {
    return failure("unavailable", "platform-verification");
  }
  const images = Object.create(null);
  try {
    const root = trustedBase(baseURL, pageURL);
    const manifestURL = new URL("manifest.json", root);
    const bytes = await fetchBytes(manifestURL, "application/json", maxManifestBytes, fetchImpl, signal, true);
    require(await hashHex(bytes) === expectedManifestSha256, "manifest-digest");
    const { assets, layout } = parseManifest(bytes);
    for (const [id, allowedPath] of Object.entries(ORIGINAL_PACK_PATHS)) {
      if (signal?.aborted) throw new AdmissionError("aborted", "unavailable");
      const entry = assets[id];
      const bytes = await fetchBytes(new URL(allowedPath, root), "image/png", maxAssetBytes, fetchImpl, signal);
      require(await hashHex(bytes) === entry.sha256, "asset-digest");
      require(hasExpectedPngSize(bytes, entry), "png-header");
      let image;
      try {
        image = await decodeImage(bytes, id);
      } catch (error) {
        if (error instanceof AdmissionError) throw error;
        throw new AdmissionError("image-decode");
      }
      // Keep the partial image in the cleanup set even if its size is incorrect.
      images[id] = image;
      require(image && (image.naturalWidth ?? image.width) === entry.width &&
        (image.naturalHeight ?? image.height) === entry.height, "decoded-size");
    }
    if (signal?.aborted) throw new AdmissionError("aborted", "unavailable");
    const pack = Object.freeze({
      state: "verified",
      scene: ORIGINAL_PACK_SCENE,
      images: Object.freeze(images),
      layout,
      dispose() {
        if (!verifiedPacks.delete(pack)) return;
        for (const image of Object.values(images)) closeImage(image);
      },
    });
    verifiedPacks.add(pack);
    return pack;
  } catch (error) {
    for (const image of Object.values(images)) closeImage(image);
    if (signal?.aborted) return failure("unavailable", "aborted");
    if (error instanceof AdmissionError) return failure(error.state, error.reason);
    return failure("rejected", "verification");
  }
}
