import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import {
  isVerifiedOriginalPack, loadOriginalAssetPack, ORIGINAL_PACK_PATHS,
  ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SCHEMA, ORIGINAL_PACK_SOURCE_SHA256,
} from "../core/original-pack.mjs";

const baseURL = "https://private.test/html5/original-assets/";
const pageURL = "https://private.test/html5/index.html";
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
const dims = {
  "stage-bg": [800, 600], "stage-map": [1000, 397],
  "stage-front-post": [30, 229], "stage-front-panel": [79, 48],
  ichigo: [71, 49], naruto: [39, 54],
};
const scaleX = 65539 / 65536;
const narutoScaleY = 65582 / 65536;

// Header-only fixture; the deterministic injected decoder below is not a
// real image decoder and deliberately supplies no game/raster pixels.
function pngHeader(width, height) {
  const bytes = Buffer.alloc(33);
  bytes.set([137, 80, 78, 71, 13, 10, 26, 10]);
  bytes.writeUInt32BE(13, 8);
  bytes.write("IHDR", 12);
  bytes.writeUInt32BE(width, 16);
  bytes.writeUInt32BE(height, 20);
  return bytes;
}
function buildFixture() {
  const files = new Map();
  const entries = Object.entries(ORIGINAL_PACK_PATHS).map(([id, path]) => {
    const [width, height] = dims[id];
    const bytes = pngHeader(width, height);
    files.set(path, bytes);
    return [id, { path, width, height, sha256: sha(bytes) }];
  });
  const layout = {
    stage: [
      { id: "bg", plane: "bg", space: "screen", assetId: "stage-bg", x: 0, y: 0, width: 800, height: 600 },
      { id: "map", plane: "map", space: "world", assetId: "stage-map", x: 0, y: 203.65,
        width: 1000 * scaleX, height: 397 },
      ...Array.from({ length: 12 }, (_, i) => {
        const assetId = i < 2 ? "stage-front-post" : "stage-front-panel";
        const [width, height] = dims[assetId];
        return { id: `front-${String(2 * i + 1).padStart(2, "0")}`,
          plane: "front", space: "world", assetId, x: i * 10, y: 552.95, width: width * scaleX,
          height, opticalBounds: { x: i * 10, y: 552.95, width, height } };
      }),
    ],
    fighters: {
      ichigo: { assetId: "ichigo", x: -29, y: -47.2, width: 71, height: 49 },
      naruto: { assetId: "naruto", x: -21.65, y: -23.9 - 27.85 * narutoScaleY,
        width: 39, height: 54 * narutoScaleY },
    },
  };
  return {
    data: { schema: ORIGINAL_PACK_SCHEMA, gameVersion: "3.3",
      scene: ORIGINAL_PACK_SCENE, sourceSha256: ORIGINAL_PACK_SOURCE_SHA256,
      assets: Object.fromEntries(entries), layout },
    files,
  };
}
function makeFixtureOptions(fixture = buildFixture(), replyEdits = () => ({})) {
  const requests = [], decoded = [], closed = [];
  const manifest = Buffer.from(JSON.stringify(fixture.data));
  const decodeImage = async (bytes, id) => {
    assert.equal(sha(bytes), sha(fixture.files.get(ORIGINAL_PACK_PATHS[id])));
    decoded.push(id);
    const [width, height] = dims[id];
    return { width, height, close() { closed.push(id); } };
  };
  const fetchImpl = async (href, options) => {
    requests.push(href);
    assert.equal(options.mode, "same-origin");
    assert.equal(options.redirect, "error");
    assert.equal(options.credentials, "omit");
    assert.equal(options.method, "GET");
    const path = href.slice(baseURL.length);
    const bytes = path === "manifest.json" ? manifest : fixture.files.get(path);
    const mime = path === "manifest.json" ? "application/json; charset=utf-8" : "image/png";
    const edits = replyEdits(path, bytes, href);
    const body = Object.hasOwn(edits, "body") ? edits.body : bytes;
    const reply = new Response(body, {
      status: edits.status ?? (body ? 200 : 404),
      headers: { "content-type": edits.mime ?? mime, ...edits.headers },
    });
    Object.defineProperties(reply, {
      url: { value: edits.url ?? href },
      redirected: { value: edits.redirected ?? false },
    });
    return reply;
  };
  return { options: { baseURL, pageURL, fetchImpl, decodeImage, expectedManifestSha256: sha(manifest) },
    requests, decoded, closed };
}

test("one fully verified pack exposes only the allowed keys and frozen layout; dispose revokes its brand", async () => {
  const { options, requests, decoded, closed } = makeFixtureOptions();
  const pack = await loadOriginalAssetPack(options);
  assert.equal(pack.state, "verified");
  assert(isVerifiedOriginalPack(pack));
  assert(!isVerifiedOriginalPack({ ...pack }));
  assert.deepEqual(Object.keys(pack.images), Object.keys(ORIGINAL_PACK_PATHS));
  assert.deepEqual(decoded, Object.keys(ORIGINAL_PACK_PATHS));
  assert.deepEqual(requests, ["manifest.json", ...Object.values(ORIGINAL_PACK_PATHS)].map((p) => baseURL + p));
  assert.equal(pack.layout.stage.length, 14);
  assert.equal(pack.layout.stage[3].id, "front-03");
  assert.equal(pack.layout.fighters.naruto.height, 54 * narutoScaleY);
  assert(Object.isFrozen(pack.layout.stage[2].opticalBounds));
  assert(Object.isFrozen(pack.layout.fighters.naruto));
  assert(Object.isFrozen(pack.images));
  pack.dispose();
  pack.dispose();
  assert(!isVerifiedOriginalPack(pack));
  assert.deepEqual(closed, decoded);
});

test("missing or malformed trusted pin, forbidden base URLs, and abort cause no requests", async () => {
  const { options, requests } = makeFixtureOptions();
  assert.deepEqual(await loadOriginalAssetPack({ ...options, expectedManifestSha256: undefined }),
    { state: "unavailable", reason: "no-manifest-pin" });
  assert.deepEqual(await loadOriginalAssetPack({ ...options, expectedManifestSha256: "candidate" }),
    { state: "rejected", reason: "manifest-pin" });
  for (const candidate of ["https://outside.test/html5/original-assets/", "file:///original-assets/",
    "https://private.test/html5/original-assets/?pin=outside", "https://user@private.test/original-assets/",
    "https://private.test/assets/", "https://private.test/%2foriginal-assets/"]) {
    assert.deepEqual(await loadOriginalAssetPack({ ...options, baseURL: candidate }),
      { state: "rejected", reason: "base-origin" });
  }
  assert.deepEqual(await loadOriginalAssetPack({ ...options, signal: AbortSignal.abort() }),
    { state: "unavailable", reason: "aborted" });
  assert.deepEqual(requests, []);
});

test("manifest bytes must match an independently supplied raw hash before any image fetch", async () => {
  const { options, requests } = makeFixtureOptions();
  const reply = await loadOriginalAssetPack({ ...options, expectedManifestSha256: "0".repeat(64) });
  assert.deepEqual(reply, { state: "rejected", reason: "manifest-digest" });
  assert.deepEqual(requests, [baseURL + "manifest.json"]);
  assert(!isVerifiedOriginalPack(reply));
});

test("even a separately pinned manifest must have the exact schema/version/scene/source tuple", async () => {
  for (const [field, invalid] of [
    ["schema", "bvn33-original-pack/v2"], ["gameVersion", "3.4"], ["scene", "lutown"],
    ["sourceSha256", "0".repeat(64)], ["extra", true],
  ]) {
    const fixture = buildFixture();
    fixture.data[field] = invalid;
    const { options, requests } = makeFixtureOptions(fixture);
    assert.deepEqual(await loadOriginalAssetPack(options), { state: "rejected", reason: "manifest-identity" });
    assert.equal(requests.length, 1);
  }
});

test("reject old paths, protocol-relative URLs, dot and encoded traversal, redirects disguised as paths, and extra images", async () => {
  for (const path of ["https://outside.test/fighters/naruto.png", "//private.test/fighters/naruto.png",
    "fighters/../fighters/naruto.png", "fighters/%6earuto.png", "fighters\\naruto.png",
    "fighters/naruto.png?fallback=1", "/html5/original-assets/fighters/naruto.png",
    "xianshi/map.png", "fighters/naruto.swf"]) {
    const fixture = buildFixture();
    fixture.data.assets.naruto.path = path;
    const { options, requests } = makeFixtureOptions(fixture);
    assert.deepEqual(await loadOriginalAssetPack(options), { state: "rejected", reason: "asset-allowlist" });
    assert.equal(requests.length, 1);
  }
  const fixture = buildFixture();
  fixture.data.assets.sakura = fixture.data.assets.naruto;
  assert.deepEqual(await loadOriginalAssetPack(makeFixtureOptions(fixture).options),
    { state: "rejected", reason: "asset-allowlist" });
});

test("HTTP redirects (even same-origin), unexpected final URL, non-PNG, and truncated server fallback fail closed", async () => {
  for (const [edits, reason] of [[{ redirected: true }, "asset-origin"],
    [{ url: "https://outside.test/bg.png" }, "asset-origin"],
    [{ url: baseURL + "different.png" }, "asset-origin"],
    [{ mime: "text/html" }, "asset-type"], [{ status: 206 }, "asset-response"]]) {
    const { options, requests, decoded } = makeFixtureOptions(buildFixture(),
      (path) => path === "xianshi/bg.png" ? edits : {});
    assert.deepEqual(await loadOriginalAssetPack(options), { state: "rejected", reason });
    assert.equal(requests.length, 2);
    assert.deepEqual(decoded, []);
  }
});

test("assets independently match the pinned digest, declared intrinsic size, and browser-decoded size", async () => {
  const a = makeFixtureOptions(buildFixture(), (path) => path === "xianshi/bg.png" ?
    { body: pngHeader(800, 601) } : {});
  assert.deepEqual(await loadOriginalAssetPack(a.options), { state: "rejected", reason: "asset-digest" });
  assert.deepEqual(a.decoded, []);

  const wrongIntrinsic = buildFixture();
  wrongIntrinsic.data.assets["stage-bg"].width = 801;
  const b = makeFixtureOptions(wrongIntrinsic);
  assert.deepEqual(await loadOriginalAssetPack(b.options), { state: "rejected", reason: "asset-size" });
  assert.equal(b.requests.length, 1);

  const wrongPng = buildFixture();
  const bytes = pngHeader(800, 601);
  wrongPng.files.set("xianshi/bg.png", bytes);
  wrongPng.data.assets["stage-bg"].sha256 = sha(bytes);
  const c = makeFixtureOptions(wrongPng);
  assert.deepEqual(await loadOriginalAssetPack(c.options), { state: "rejected", reason: "png-header" });
  assert.deepEqual(c.decoded, []);

  const d = makeFixtureOptions();
  const decode = d.options.decodeImage;
  d.options.decodeImage = async (bytes, id) => {
    const value = await decode(bytes, id);
    if (id === "stage-map") value.naturalHeight = 1; // must not trust the element's declared CSS dimension
    return value;
  };
  const failed = await loadOriginalAssetPack(d.options);
  assert.deepEqual(failed, { state: "rejected", reason: "decoded-size" });
  assert.deepEqual(d.closed, ["stage-bg", "stage-map"]);
  assert.equal(failed.images, undefined);
});

test("reject reordered depths, wrong optical bounds, rendered-size changes, and per-fighter offsets", async () => {
  const mutations = [
    (layout) => { [layout.stage[2], layout.stage[3]] = [layout.stage[3], layout.stage[2]]; },
    (layout) => { delete layout.stage[2].opticalBounds; },
    (layout) => { layout.stage[2].opticalBounds.width = -1; },
    (layout) => { layout.stage[2].width = 30; },
    (layout) => { layout.stage[2].url = "https://outside.test/fake.png"; },
    (layout) => { layout.stage[0].x = 1; },
  ];
  for (const mutate of mutations) {
    const fixture = buildFixture();
    mutate(fixture.data.layout);
    const { options, requests } = makeFixtureOptions(fixture);
    assert.deepEqual(await loadOriginalAssetPack(options), { state: "rejected", reason: "stage-layout" });
    assert.equal(requests.length, 1);
  }
  const fighter = buildFixture();
  fighter.data.layout.fighters.naruto.height = 54;
  assert.deepEqual(await loadOriginalAssetPack(makeFixtureOptions(fighter).options),
    { state: "rejected", reason: "fighter-layout" });
});

test("404 leaves nothing verified, and late missing file closes every previously decoded image", async () => {
  const fixture = buildFixture();
  const missingManifest = makeFixtureOptions(fixture,
    (path) => path === "manifest.json" ? { body: null, status: 404 } : {});
  assert.deepEqual(await loadOriginalAssetPack(missingManifest.options),
    { state: "unavailable", reason: "manifest-missing" });
  fixture.files.delete("fighters/naruto.png");
  const incomplete = makeFixtureOptions(fixture);
  assert.deepEqual(await loadOriginalAssetPack(incomplete.options),
    { state: "unavailable", reason: "asset-missing" });
  assert.deepEqual(incomplete.decoded, incomplete.closed);
  assert.equal(incomplete.closed.length, 5);
});

test("overlong manifest declared size and streamed payload are both rejected", async () => {
  for (const edits of [{ headers: { "content-length": "66000" } }, { body: new Uint8Array(66000) }]) {
    const { options, requests } = makeFixtureOptions(buildFixture(),
      (path) => path === "manifest.json" ? edits : {});
    assert.deepEqual(await loadOriginalAssetPack(options), { state: "rejected", reason: "asset-size" });
    assert.equal(requests.length, 1);
  }
});
