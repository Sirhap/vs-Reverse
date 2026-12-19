import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "../core/original-pack.mjs";
import {
  findOriginalSecondJCell, isVerifiedOriginalSecondJPack, loadOriginalSecondJPack, ORIGINAL_SECOND_J_PACK_SCHEMA,
} from "../core/original-second-j-pack.mjs";

const baseURL = "https://private.test/html5/original-assets/";
const pageURL = "https://private.test/html5/";
const sha = (data) => createHash("sha256").update(data).digest("hex");
const pathname = "second-j/ichigo.png";
function mockPng(width, height) {
  // Header-only fixture. Tests inject decoder metadata without a substitute sprite.
  const bytes = Buffer.alloc(33);
  bytes.set([137, 80, 78, 71, 13, 10, 26, 10]);
  bytes.writeUInt32BE(13, 8);
  bytes.write("IHDR", 12);
  bytes.writeUInt32BE(width, 16);
  bytes.writeUInt32BE(height, 20);
  return bytes;
}
function makeBundle() {
  const image = mockPng(132, 499);
  const cuts = [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 4, 4, 4, 4, 4, 5, 5, 5];
  const xs = [-47, -62.5, -64.75, -64.75, -64.75, -55.75];
  const rows = cuts.map((c, i) => ({
    frame: 144 + i, child: 0, sx: 1, sy: 1 + 83 * c, sw: 130, sh: 82,
    x: xs[c], y: c === 5 ? -79.7 : -80.2, width: 130, height: 82,
  }));
  return { image, manifest: {
    schema: ORIGINAL_SECOND_J_PACK_SCHEMA, gameVersion: "3.3", scene: ORIGINAL_PACK_SCENE,
    sourceSha256: ORIGINAL_PACK_SOURCE_SHA256,
    assets: { ichigo: { path: pathname, width: 132, height: 499, sha256: sha(image) } },
    layout: { fighters: { ichigo: { attack: rows } } },
  } };
}
function input(bundle = makeBundle(), update = () => ({})) {
  const encoded = Buffer.from(JSON.stringify(bundle.manifest));
  const requests = [], closed = [];
  const fetchImpl = async (url, request) => {
    assert(url.startsWith(baseURL));
    assert.equal(request.mode, "same-origin");
    assert.equal(request.redirect, "error");
    assert.equal(request.credentials, "omit");
    const path = url.slice(baseURL.length);
    const isManifest = path === "second-j/manifest.json";
    requests.push(path);
    const edit = update(path);
    const body = Object.hasOwn(edit, "body") ? edit.body : isManifest ? encoded : bundle.image;
    const response = new Response(body, {
      status: edit.status ?? (body ? 200 : 404),
      headers: { "content-type": edit.type ?? (isManifest ? "application/json" : "image/png") },
    });
    Object.defineProperties(response, { url: { value: edit.url ?? url },
      redirected: { value: edit.redirected ?? false } });
    return response;
  };
  const decodeImage = async () => ({ width: 132, height: 499, close() { closed.push("ichigo"); } });
  return { options: { baseURL, pageURL, expectedManifestSha256: sha(encoded), fetchImpl, decodeImage },
    requests, closed };
}

test("an authenticated J2 atlas exposes six source cels with exact 18 frames, no other actor or fallback", async () => {
  const f = input();
  const pack = await loadOriginalSecondJPack(f.options);
  assert.equal(pack.state, "verified");
  assert(isVerifiedOriginalSecondJPack(pack));
  assert(!isVerifiedOriginalSecondJPack({ ...pack }));
  assert.deepEqual(f.requests, ["second-j/manifest.json", pathname]);
  assert.equal(pack.layout.fighters.ichigo.attack.length, 18);
  assert.deepEqual([...new Set(pack.layout.fighters.ichigo.attack.map((cell) => cell.sy))],
    [1, 84, 167, 250, 333, 416]);
  assert.equal(findOriginalSecondJCell(pack, "ichigo", 148).x, -64.75);
  assert.equal(findOriginalSecondJCell(pack, "ichigo", 158).sy, 333);
  assert.equal(findOriginalSecondJCell(pack, "ichigo", 159).y, -79.7);
  assert.equal(findOriginalSecondJCell(pack, "ichigo", 127), null); // separate first J
  assert.equal(findOriginalSecondJCell(pack, "ichigo", 162), null); // return-to-idle callback
  assert.equal(findOriginalSecondJCell(pack, "ichigo", 144, 1), null);
  assert.equal(findOriginalSecondJCell(pack, "naruto", 148), null);
  assert(Object.isFrozen(pack.layout.fighters.ichigo.attack[0]));
  pack.dispose();
  pack.dispose();
  assert.deepEqual(f.closed, ["ichigo"]);
  assert.equal(findOriginalSecondJCell(pack, "ichigo", 148), null);
});

test("without correct independent trust pin or local page origin no atlas is requested", async () => {
  const f = input();
  assert.deepEqual(await loadOriginalSecondJPack({ ...f.options, expectedManifestSha256: null }),
    { state: "unavailable", reason: "no-manifest-pin" });
  assert.deepEqual(await loadOriginalSecondJPack({ ...f.options, pageURL: "https://outsider.test/" }),
    { state: "rejected", reason: "base-origin" });
  assert.deepEqual(f.requests, []);
  assert.deepEqual(await loadOriginalSecondJPack({ ...f.options, expectedManifestSha256: "0".repeat(64) }),
    { state: "rejected", reason: "manifest-digest" });
  assert.deepEqual(f.requests, ["second-j/manifest.json"]);
  const missing = input(makeBundle(), () => ({ body: null }));
  assert.deepEqual(await loadOriginalSecondJPack(missing.options),
    { state: "unavailable", reason: "manifest-missing" });
  assert.deepEqual(missing.requests, ["second-j/manifest.json"]);
});

test("admission is closed for identity, PNG address and dimensions, frame order, raw crop, transform, and actor roles", async () => {
  for (const [mutate, reason] of [
    [(m) => { m.schema = "bvn33-original-first-j/v1"; }, "manifest-identity"],
    [(m) => { m.gameVersion = "3.7"; }, "manifest-identity"],
    [(m) => { m.sourceSha256 = "0".repeat(64); }, "manifest-identity"],
    [(m) => { m.assets.ichigo.path = "second-j/../second-j/ichigo.png"; }, "asset-allowlist"],
    [(m) => { m.assets.ichigo.path = "https://outsider.test/second-j/ichigo.png"; }, "asset-allowlist"],
    [(m) => { m.assets.ichigo.height = 498; }, "asset-size"],
    [(m) => { m.layout.fighters.naruto = {}; }, "fighter-layout"],
    [(m) => { m.layout.fighters.ichigo.hurt = []; }, "fighter-layout"],
    [(m) => { m.layout.fighters.ichigo.attack[17].frame = 162; }, "fighter-timeline"],
    [(m) => { m.layout.fighters.ichigo.attack[17].child = 1; }, "fighter-timeline"],
    [(m) => { m.layout.fighters.ichigo.attack[8].sy = 334; }, "atlas-cell"],
    [(m) => { m.layout.fighters.ichigo.attack[15].y = -80.2; }, "fighter-geometry"],
  ]) {
    const original = makeBundle();
    mutate(original.manifest);
    const f = input(original);
    assert.deepEqual(await loadOriginalSecondJPack(f.options), { state: "rejected", reason });
    assert.deepEqual(f.requests, ["second-j/manifest.json"]);
  }
});

test("missing atlas, foreign response, redirected response, non-PNG, and changed atlas bytes fail closed", async () => {
  for (const [edit, state, reason] of [
    [{ body: null }, "unavailable", "asset-missing"],
    [{ url: "https://outsider.test/atlas.png" }, "rejected", "asset-origin"],
    [{ redirected: true }, "rejected", "asset-origin"],
    [{ type: "text/html" }, "rejected", "asset-type"],
    [{ body: mockPng(132, 498) }, "rejected", "asset-digest"],
  ]) {
    const f = input(makeBundle(), (p) => p === pathname ? edit : {});
    const result = await loadOriginalSecondJPack(f.options);
    assert.deepEqual(result, { state, reason });
    assert.equal(result.images, undefined);
    assert.deepEqual(f.closed, []);
  }
});

test("even pinned bytes require both the correct IHDR and exact intrinsic decoded dimensions", async () => {
  const bundle = makeBundle();
  bundle.image = mockPng(132, 498);
  bundle.manifest.assets.ichigo.sha256 = sha(bundle.image);
  assert.deepEqual(await loadOriginalSecondJPack(input(bundle).options), { state: "rejected", reason: "png-header" });
  const f = input();
  const decode = f.options.decodeImage;
  f.options.decodeImage = async () => Object.assign(await decode(), { naturalHeight: 498 });
  assert.deepEqual(await loadOriginalSecondJPack(f.options), { state: "rejected", reason: "decoded-size" });
  assert.deepEqual(f.closed, ["ichigo"]);
});
