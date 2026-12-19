import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "../core/original-pack.mjs";
import {
  findOriginalLocal2pCell, isVerifiedOriginalLocal2pPack, loadOriginalLocal2pPack, ORIGINAL_LOCAL_2P_PACK_SCHEMA,
} from "../core/original-local-2p-pack.mjs";

const baseURL = "https://private.test/html5/original-assets/";
const pageURL = "https://private.test/html5/";
const sha = (data) => createHash("sha256").update(data).digest("hex");
function mockPng(width, height) {
  // Format bytes for an injected decoder, never substitute displayed art.
  const bytes = Buffer.alloc(33);
  bytes.set([137, 80, 78, 71, 13, 10, 26, 10]);
  bytes.writeUInt32BE(13, 8);
  bytes.write("IHDR", 12);
  bytes.writeUInt32BE(width, 16);
  bytes.writeUInt32BE(height, 20);
  return bytes;
}
function fixture() {
  const files = new Map();
  const assets = {};
  for (const [id, width, height] of [["naruto", 54, 223], ["ichigo", 77, 269]]) {
    const bytes = mockPng(width, height);
    const path = `local-2p/${id}.png`;
    files.set(path, bytes);
    assets[id] = { path, width, height, sha256: sha(bytes) };
  }
  const rows = (frames, ys, picture) => frames.map((frame, i) => {
    const [w, h, x, y, height] = picture(i);
    return { frame, child: 0, sx: 1, sy: ys[i], sw: w, sh: h, x, y, width: w, height };
  });
  const fighters = {
    naruto: { attack: rows(Array.from({ length: 12 }, (_, i) => 128 + i),
      [1, 1, 58, 58, 115, 115, 115, 115, 115, 172, 172, 172], (i) => i < 9
        ? [52, 56, -17.3, -54.57151336669922, 56.039306640625]
        : [35, 50, -13.8, -49.56800384521485, 50.03509521484375]) },
    ichigo: { hurt: rows(Array.from({ length: 8 }, (_, i) => 777 + i),
      [1, 1, 51, 51, 101, 101, 101, 101], () => [75, 49, -39.75, -46.95, 49]),
    guard: rows([753, 754, 755, 756, 759], [151, 151, 210, 210, 151],
      () => [62, 58, -26, -55.95, 58]) },
  };
  return { files, manifest: { schema: ORIGINAL_LOCAL_2P_PACK_SCHEMA, gameVersion: "3.3",
    scene: ORIGINAL_PACK_SCENE, sourceSha256: ORIGINAL_PACK_SOURCE_SHA256, assets, layout: { fighters } } };
}
function setup(f = fixture(), change = () => ({})) {
  const requests = [], closed = [], decoded = [];
  const manifest = Buffer.from(JSON.stringify(f.manifest));
  const fetchImpl = async (url, request) => {
    assert(url.startsWith(baseURL));
    assert.equal(request.mode, "same-origin");
    assert.equal(request.redirect, "error");
    assert.equal(request.credentials, "omit");
    const path = url.slice(baseURL.length);
    requests.push(path);
    const isManifest = path === "local-2p/manifest.json";
    const edits = change(path);
    const body = Object.hasOwn(edits, "body") ? edits.body : isManifest ? manifest : f.files.get(path);
    const r = new Response(body, { status: edits.status ?? (body ? 200 : 404),
      headers: { "content-type": edits.mime ?? (isManifest ? "application/json" : "image/png") } });
    Object.defineProperties(r, { url: { value: edits.url ?? url }, redirected: { value: edits.redirected ?? false } });
    return r;
  };
  const decodeImage = async (_, id) => {
    decoded.push(id);
    return { width: f.manifest.assets[id].width, height: f.manifest.assets[id].height,
      close() { closed.push(id); } };
  };
  return { options: { baseURL, pageURL, expectedManifestSha256: sha(manifest), fetchImpl, decodeImage },
    requests, closed, decoded };
}

test("the reciprocal pack only exposes Naruto first J, Ichigo ordinary grounded hurt and Ichigo guard", async () => {
  const f = setup();
  const pack = await loadOriginalLocal2pPack(f.options);
  assert.equal(pack.state, "verified");
  assert(isVerifiedOriginalLocal2pPack(pack));
  assert(!isVerifiedOriginalLocal2pPack({ ...pack }));
  assert.deepEqual(f.requests, ["local-2p/manifest.json", "local-2p/naruto.png", "local-2p/ichigo.png"]);
  const lookup = (id, role, frame, child) => findOriginalLocal2pCell(pack, id, role, frame, child);
  assert.equal(lookup("naruto", "attack", 132).sy, 115);
  assert.equal(lookup("naruto", "attack", 138).sw, 35);
  assert.equal(lookup("ichigo", "hurt", 784).sy, 101);
  assert.equal(lookup("ichigo", "guard", 759).sy, 151);
  assert.equal(lookup("naruto", "attack", 140), null);
  assert.equal(lookup("naruto", "guard", 1015), null);
  assert.equal(lookup("ichigo", "attack", 131), null);
  assert.equal(lookup("ichigo", "guard", 757), null);
  assert.equal(lookup("ichigo", "hurt", 785), null);
  assert.equal(lookup("ichigo", "hurt", 777, 1), null);
  assert(Object.isFrozen(pack.layout.fighters.ichigo.guard));
  assert(Object.isFrozen(pack.layout.fighters.naruto.attack[0]));
  pack.dispose();
  pack.dispose();
  assert.deepEqual(f.closed, ["naruto", "ichigo"]);
  assert.equal(lookup("ichigo", "hurt", 777), null);
});

test("no pin, invalid page origin, missing manifest and wrong raw digest leave the old mode independent", async () => {
  const f = setup();
  assert.deepEqual(await loadOriginalLocal2pPack({ ...f.options, expectedManifestSha256: undefined }),
    { state: "unavailable", reason: "no-manifest-pin" });
  assert.deepEqual(await loadOriginalLocal2pPack({ ...f.options, pageURL: "https://different.test/" }),
    { state: "rejected", reason: "base-origin" });
  assert.deepEqual(f.requests, []);
  assert.deepEqual(await loadOriginalLocal2pPack({ ...f.options, expectedManifestSha256: "0".repeat(64) }),
    { state: "rejected", reason: "manifest-digest" });
  assert.deepEqual(f.requests, ["local-2p/manifest.json"]);
  const missed = setup(fixture(), () => ({ body: null }));
  assert.deepEqual(await loadOriginalLocal2pPack(missed.options), { state: "unavailable", reason: "manifest-missing" });
});

test("even a securely pinned manifest rejects new identities, role swaps, unsupported guard files and altered geometry", async () => {
  for (const [mutate, reason] of [
    [(m) => { m.schema = "bvn33-original-first-j/v1"; }, "manifest-identity"],
    [(m) => { m.sourceSha256 = "0".repeat(64); }, "manifest-identity"],
    [(m) => { m.assets.ichigo.path = "first-j/ichigo.png"; }, "asset-allowlist"],
    [(m) => { m.assets.ichigo.path = "local-2p/../local-2p/ichigo.png"; }, "asset-allowlist"],
    [(m) => { m.assets.ichigo.width = 78; }, "asset-size"],
    [(m) => { m.layout.fighters.naruto.guard = []; }, "fighter-layout"],
    [(m) => { delete m.layout.fighters.ichigo.guard; }, "fighter-layout"],
    [(m) => { m.layout.fighters.ichigo.guard[4].frame = 757; }, "fighter-timeline"],
    [(m) => { m.layout.fighters.ichigo.guard[4].child = 12; }, "fighter-timeline"],
    [(m) => { m.layout.fighters.naruto.attack[4].sy = 116; }, "atlas-cell"],
    [(m) => { m.layout.fighters.naruto.attack[11].y = -49.56; }, "fighter-geometry"],
  ]) {
    const f = fixture();
    mutate(f.manifest);
    const r = setup(f);
    assert.deepEqual(await loadOriginalLocal2pPack(r.options), { state: "rejected", reason });
    assert.deepEqual(r.requests, ["local-2p/manifest.json"]);
  }
});

test("a withheld or changed Ichigo atlas does not admit Naruto partial artwork", async () => {
  for (const [edits, state, reason] of [
    [{ body: null }, "unavailable", "asset-missing"],
    [{ body: mockPng(77, 268) }, "rejected", "asset-digest"],
    [{ redirected: true }, "rejected", "asset-origin"],
    [{ url: baseURL + "local-2p/substitute.png" }, "rejected", "asset-origin"],
    [{ mime: "text/html" }, "rejected", "asset-type"],
  ]) {
    const f = setup(fixture(), (path) => path === "local-2p/ichigo.png" ? edits : {});
    const result = await loadOriginalLocal2pPack(f.options);
    assert.deepEqual(result, { state, reason });
    assert.equal(result.images, undefined);
    assert.deepEqual(f.decoded, ["naruto"]);
    assert.deepEqual(f.closed, ["naruto"]);
  }
});

test("atlas IHDR and real decode size are independent of pinned bytes", async () => {
  const bundle = fixture();
  const png = mockPng(77, 268);
  bundle.files.set("local-2p/ichigo.png", png);
  bundle.manifest.assets.ichigo.sha256 = sha(png);
  assert.deepEqual(await loadOriginalLocal2pPack(setup(bundle).options), { state: "rejected", reason: "png-header" });
  const f = setup();
  const decode = f.options.decodeImage;
  f.options.decodeImage = async (bytes, id) => Object.assign(await decode(bytes, id), {
    naturalHeight: id === "ichigo" ? 268 : 223,
  });
  assert.deepEqual(await loadOriginalLocal2pPack(f.options), { state: "rejected", reason: "decoded-size" });
  assert.deepEqual(f.closed, ["naruto", "ichigo"]);
});
