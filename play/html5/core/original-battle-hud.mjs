import { ORIGINAL_PACK_SOURCE_SHA256 } from "./original-pack.mjs";

export const ORIGINAL_BATTLE_HUD_SCHEMA = "bvn33-battle-hud/v1";
export const ORIGINAL_BATTLE_HUD_MANIFEST_SHA256 =
  "a3778de776b32709684d7bcaa5175fd7d7e4d0741920a696f5f4e633f8119961";
const layoutPin = "40eb8ccc39a4de25ba0d08539e523bf7fb197cf901fcc91edaacdb07d112b553";
export const ORIGINAL_BATTLE_HUD_SOURCE = Object.freeze({
  mainSha256: ORIGINAL_PACK_SOURCE_SHA256,
  battleUiSha256: "5f0f85cb7ef3b7b03864c316e4522a42e14164457e07785ed671c4777239e010",
  binarySymbol: 226,
  rasterizer: "FFDec 26.6.0",
});
// Source asset id, symbol, selected frame, dimensions, raw registration bounds.
// The last two IDs are the original ZIP222 portrait members, not HUD symbols.
const symbolRows = [
  ["hp-track",103,null,268,19,[30,20,5390,400]],
  ["hp-border",111,null,271,23,[0,0,5420,460]],
  ["portrait-mask",113,null,100,59,[-3,77,1988,1242]],
  ["portrait-back",114,null,105,63,[-19,17,2072,1262]],
  ["portrait-edge",116,null,102,64,[0,0,2040,1280]],
  ["timer-wing",126,null,33,31,[-240,-310,420,310]],
  ["timer-back",128,null,75,54,[-750,-540,750,540]],
  ["qi-track",32,null,160,19,[198,17,3382,397]],
  ["qi-border",56,null,191,23,[0,0,3820,460]],
  ["assist-track",59,null,64,45,[0,0,1280,900]],
  ["assist-border",64,null,66,47,[0,0,1320,940]],
  ["assist-face-back",67,null,55,39,[11,0,1111,780]],
  ["assist-face-mask",68,null,54,37,[10,20,1088,750]],
  ["assist-face-edge",71,null,55,37,[0,20,1100,760]],
  ["energy-track",92,null,127,7,[-1255,-60,1285,80]],
  ["energy-border",99,null,140,10,[-1400,-100,1400,100]],
  ["digit-0",5,null,25,31,[0,0,500,620]],
  ["digit-1",7,null,19,30,[70,0,450,600]],
  ["digit-2",9,null,25,30,[0,0,500,600]],
  ["digit-3",11,null,24,31,[0,0,480,620]],
  ["digit-4",13,null,25,30,[0,0,500,600]],
  ["digit-5",15,null,26,31,[0,0,520,620]],
  ["digit-6",17,null,25,31,[0,0,500,620]],
  ["digit-7",19,null,26,30,[0,0,520,600]],
  ["digit-8",21,null,25,31,[0,0,500,620]],
  ["digit-9",23,null,26,30,[0,0,520,600]],
  ["hp-trailing",106,1,260,15,[-5200,0,0,300]],
  ["hp-live",109,1,260,15,[-5200,0,0,300]],
  ["timer-infinite",131,1,43,27,[-860,0,0,540]],
  ["score-caption",135,1,62,14,[0,0,1231,280]],
  ["win-bleach",123,20,31,32,[-70,-20,550,620]],
  ["win-naruto",123,40,31,32,[-70,-20,550,620]],
  ["qi-segment-1",35,1,139,12,[0,0,2780,240]],
  ["qi-segment-2",38,1,139,12,[0,0,2780,240]],
  ["qi-segment-3",41,1,140,12,[0,0,2800,240]],
  ["qi-full-overlay-1",44,1,140,12,[0,0,2800,240]],
  ["qi-full-overlay-2",44,2,140,12,[0,0,2800,240]],
  ["qi-full-overlay-3",44,3,140,12,[0,0,2800,240]],
  ["qi-full-overlay-4",44,4,140,12,[0,0,2800,240]],
  ["qi-full-overlay-5",44,5,140,12,[0,0,2800,240]],
  ["qi-full-overlay-6",44,6,140,12,[0,0,2800,240]],
  ["qi-full-overlay-7",44,7,140,12,[0,0,2800,240]],
  ["qi-full-overlay-8",44,8,140,12,[0,0,2800,240]],
  ["qi-full-overlay-9",44,9,140,12,[0,0,2800,240]],
  ["qi-full-overlay-10",44,10,140,12,[0,0,2800,240]],
  ["qi-full-overlay-11",44,11,140,12,[0,0,2800,240]],
  ["qi-full-overlay-12",44,12,140,12,[0,0,2800,240]],
  ["qi-full-overlay-13",44,13,140,12,[0,0,2800,240]],
  ["qi-full-overlay-14",44,14,140,12,[0,0,2800,240]],
  ["qi-label-1",54,1,11,14,[-110,-140,110,140]],
  ["qi-label-2",54,2,11,14,[-110,-140,110,140]],
  ["qi-label-3",54,3,11,14,[-110,-140,110,140]],
  ["qi-label-4",54,4,11,14,[-110,-140,110,140]],
  ["assist-fill",62,1,64,45,[0,0,1280,900]],
  ["energy-caption-1",90,1,59,13,[-581,-120,580,121]],
  ["energy-caption-2",90,2,59,13,[-581,-120,580,121]],
  ["energy-fill-1",97,1,124,5,[-2430,0,31,100]],
  ["energy-fill-2",97,2,124,5,[-2430,0,31,100]],
];
export const ORIGINAL_BATTLE_HUD_ASSET_SPECS = Object.freeze([
  ...symbolRows.map(([id, symbol, frame, width, height, bounds]) => Object.freeze({
    id, symbol, frame, width, height, boundsTwips: Object.freeze(bounds),
    origin: Object.freeze({ x: bounds[0] / 20, y: bounds[1] / 20 }),
  })),
  Object.freeze({ id: "portrait-ichigo", width: 102, height: 64, origin: Object.freeze({ x: 0, y: 0 }),
    member: "assets/face/ichigo_m.png", comicType: 0 }),
  Object.freeze({ id: "portrait-naruto", width: 102, height: 64, origin: Object.freeze({ x: 0, y: 0 }),
    member: "assets/face/naruto_m.png", comicType: 1 }),
]);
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


function deepFreeze(obj) {
  for (const value of Object.values(obj)) {
    if (value != null && typeof value === "object") deepFreeze(value);
  }
  return Object.freeze(obj);
}
async function parse(bytes) {
  let manifest;
  try {
    manifest = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
  } catch {
    throw new PackError("manifest-json");
  }
  const source = ORIGINAL_BATTLE_HUD_SOURCE;
  require(shape(manifest, ["schema", "source", "layout", "assets"]) &&
    manifest.schema === ORIGINAL_BATTLE_HUD_SCHEMA &&
    shape(manifest.source, Object.keys(source)) &&
    Object.entries(source).every(([key, value]) => manifest.source[key] === value), "manifest-identity");
  require(manifest.layout && typeof manifest.layout === "object" &&
    await hash(new TextEncoder().encode(JSON.stringify(manifest.layout))) === layoutPin, "hud-layout");
  require(Array.isArray(manifest.assets) && manifest.assets.length === ORIGINAL_BATTLE_HUD_ASSET_SPECS.length,
    "asset-allowlist");

  for (const [index, entry] of manifest.assets.entries()) {
    const spec = ORIGINAL_BATTLE_HUD_ASSET_SPECS[index];
    const common = ["id", "file", "width", "height", "origin", "byteLength", "sha256"];
    const specific = Object.hasOwn(spec, "symbol") ? ["symbol", "frame", "boundsTwips"] : ["member", "comicType"];
    require(shape(entry, [...common, ...specific]) &&
      entry.id === spec.id && entry.file === spec.id + ".png" && validHash(entry.sha256), "asset-allowlist");
    require(entry.width === spec.width && entry.height === spec.height &&
      Number.isInteger(entry.byteLength) && entry.byteLength >= 33 && entry.byteLength <= 256 * 1024, "asset-size");
    require(shape(entry.origin, ["x", "y"]) &&
      entry.origin.x === spec.origin.x && entry.origin.y === spec.origin.y, "asset-registration");
    if (Object.hasOwn(spec, "symbol")) {
      require(entry.symbol === spec.symbol && entry.frame === spec.frame &&
        Array.isArray(entry.boundsTwips) && entry.boundsTwips.length === 4 &&
        entry.boundsTwips.every((value, i) => value === spec.boundsTwips[i]), "asset-registration");
    } else {
      require(entry.member === spec.member && entry.comicType === spec.comicType, "asset-registration");
    }
  }
  return deepFreeze(manifest);
}

export function isVerifiedOriginalBattleHud(value) {
  return ownedPacks.has(value);
}

/** All 60 registrations and images must verify, even if the renderer uses a smaller subset. */
export async function loadOriginalBattleHud({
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
    const base = resourceBase(baseURL, pageURL);
    const bytes = await resourceBytes(base, "battle-hud/battle-hud.json", "application/json", 64 * 1024,
      fetchImpl, signal);
    require(await hash(bytes) === expectedManifestSha256, "manifest-digest");
    const manifest = await parse(bytes);
    for (const asset of manifest.assets) {
      const id = asset.id;
      // Never fetch a path read from JSON; this basename has been checked against a closed source ID set.
      const png = await resourceBytes(base, `battle-hud/${id}.png`, "image/png", asset.byteLength, fetchImpl, signal);
      require(png.byteLength === asset.byteLength, "asset-size");
      require(await hash(png) === asset.sha256, "asset-digest");
      require(headerMatches(png, asset.width, asset.height), "png-header");
      abortIfRequested(signal);
      try {
        images[id] = await decodeImage(png, id);
      } catch (err) {
        if (err instanceof PackError) throw err;
        throw new PackError("image-decode");
      }
      const image = images[id];
      require(image && (image.naturalWidth ?? image.width) === asset.width &&
        (image.naturalHeight ?? image.height) === asset.height, "decoded-size");
    }
    abortIfRequested(signal);
    const pack = Object.freeze({
      state: "verified", manifest, images: Object.freeze(images),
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
