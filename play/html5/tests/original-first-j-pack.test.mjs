import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "../core/original-pack.mjs";
import {
  findOriginalFirstJCell, isVerifiedOriginalFirstJPack, loadOriginalFirstJPack, ORIGINAL_FIRST_J_PACK_SCHEMA,
} from "../core/original-first-j-pack.mjs";

const baseURL = "https://private.test/html5/original-assets/";
const pageURL = "https://private.test/html5/";
const sha = (data) => createHash("sha256").update(data).digest("hex");
const specs = {
  ichigo: { start: 127, role: "attack", width: 102, height: 291,
    sh: 47, sw: 100, dy: -45.2, scaled: 47,
    slots: [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 4, 4], x: [-53, -53, -56, -60, -62.25] },
  naruto: { start: 1033, role: "hurt", width: 52, height: 160,
    sh: 52, sw: 50, dy: -49.56800384521485, scaled: 52.0364990234375,
    slots: [0, 0, 1, 1, 2, 2, 2, 2], x: [-26.3, -26.3, -26.3] },
};
function mockHeader(width, height) {
  // This fixture is only a PNG header; the injected decoder does not create art.
  const png = Buffer.alloc(33);
  png.set([137, 80, 78, 71, 13, 10, 26, 10]);
  png.writeUInt32BE(13, 8);
  png.write("IHDR", 12);
  png.writeUInt32BE(width, 16);
  png.writeUInt32BE(height, 20);
  return png;
}
function fixture() {
  const files = new Map();
  const assets = {};
  const fighters = {};
  for (const [id, spec] of Object.entries(specs)) {
    const { width, height, slots, start, sw, sh, x, dy, scaled, role } = spec;
    const path = `first-j/${id}.png`;
    const bitmap = mockHeader(width, height);
    files.set(path, bitmap);
    assets[id] = { path, width, height, sha256: sha(bitmap) };
    fighters[id] = { [role]: slots.map((slot, i) => ({
      frame: start + i, child: 0, sx: 1, sy: slot * (sh + 1) + 1, sw, sh,
      x: x[slot], y: dy, width: sw, height: scaled,
    })) };
  }
  return { files, data: { schema: ORIGINAL_FIRST_J_PACK_SCHEMA, gameVersion: "3.3", scene: ORIGINAL_PACK_SCENE,
    sourceSha256: ORIGINAL_PACK_SOURCE_SHA256, assets, layout: { fighters } } };
}
function input(f = fixture(), edits = () => ({})) {
  const requests = [], decodes = [], closed = [];
  const manifest = Buffer.from(JSON.stringify(f.data));
  const fetchImpl = async (url, request) => {
    assert(url.startsWith(baseURL));
    assert.equal(request.mode, "same-origin");
    assert.equal(request.redirect, "error");
    assert.equal(request.credentials, "omit");
    const path = url.slice(baseURL.length);
    requests.push(path);
    const isManifest = path === "first-j/manifest.json";
    const change = edits(path);
    const body = Object.hasOwn(change, "body") ? change.body : isManifest ? manifest : f.files.get(path);
    const response = new Response(body, {
      status: change.status ?? (body ? 200 : 404),
      headers: { "content-type": change.type ?? (isManifest ? "application/json" : "image/png") },
    });
    Object.defineProperties(response, { url: { value: change.url ?? url },
      redirected: { value: change.redirected ?? false } });
    return response;
  };
  const decodeImage = async (_, id) => {
    decodes.push(id);
    const { width, height } = specs[id];
    return { width, height, close() { closed.push(id); } };
  };
  return { options: { baseURL, pageURL, expectedManifestSha256: sha(manifest), fetchImpl, decodeImage },
    requests, decodes, closed };
}

test("the narrow combat pack admits authentic attacker and victim frame ranges only", async () => {
  const f = input();
  const pack = await loadOriginalFirstJPack(f.options);
  assert.equal(pack.state, "verified");
  assert(isVerifiedOriginalFirstJPack(pack));
  assert(!isVerifiedOriginalFirstJPack({ ...pack }));
  assert.deepEqual(f.requests, ["first-j/manifest.json", "first-j/ichigo.png", "first-j/naruto.png"]);
  assert.equal(findOriginalFirstJCell(pack, "ichigo", "attack", 131).sy, 97);
  assert.equal(findOriginalFirstJCell(pack, "naruto", "hurt", 1040).sy, 107);
  assert.equal(findOriginalFirstJCell(pack, "naruto", "hurt", 1033).height, 52.0364990234375);
  assert.equal(findOriginalFirstJCell(pack, "ichigo", "attack", 139), null);
  assert.equal(findOriginalFirstJCell(pack, "ichigo", "hurt", 777), null);
  assert.equal(findOriginalFirstJCell(pack, "naruto", "attack", 132), null);
  assert.equal(findOriginalFirstJCell(pack, "naruto", "hurt", 1040, 1), null);
  assert(Object.isFrozen(pack.layout.fighters.naruto.hurt[0]));
  pack.dispose();
  pack.dispose();
  assert.deepEqual(f.closed, ["ichigo", "naruto"]);
  assert.equal(findOriginalFirstJCell(pack, "ichigo", "attack", 131), null);
});

test("no trusted pin, wrong origin, missing bundle or changed manifest remain unauthenticated", async () => {
  const f = input();
  assert.deepEqual(await loadOriginalFirstJPack({ ...f.options, expectedManifestSha256: undefined }),
    { state: "unavailable", reason: "no-manifest-pin" });
  assert.deepEqual(await loadOriginalFirstJPack({ ...f.options, pageURL: "https://outside.test/html5/" }),
    { state: "rejected", reason: "base-origin" });
  assert.deepEqual(f.requests, []);
  assert.deepEqual(await loadOriginalFirstJPack({ ...f.options, expectedManifestSha256: "0".repeat(64) }),
    { state: "rejected", reason: "manifest-digest" });
  assert.deepEqual(f.requests, ["first-j/manifest.json"]);
  const absent = input(fixture(), () => ({ body: null }));
  assert.deepEqual(await loadOriginalFirstJPack(absent.options),
    { state: "unavailable", reason: "manifest-missing" });
  assert.deepEqual(absent.requests, ["first-j/manifest.json"]);
});

test("identity, role, frame order, source crop, authored placement, and resource addresses are strict even with a matching pin", async () => {
  for (const [alter, reason] of [
    [(m) => { m.schema = "bvn33-original-jump/v1"; }, "manifest-identity"],
    [(m) => { m.gameVersion = "3.4"; }, "manifest-identity"],
    [(m) => { m.scene = "foreign"; }, "manifest-identity"],
    [(m) => { m.sourceSha256 = "0".repeat(64); }, "manifest-identity"],
    [(m) => { m.assets.naruto.path = "first-j/../fighters/naruto.png"; }, "asset-allowlist"],
    [(m) => { m.assets.naruto.path = "https://outside.test/naruto.png"; }, "asset-allowlist"],
    [(m) => { m.assets.naruto.width = 51; }, "asset-size"],
    [(m) => { m.layout.fighters.ichigo.hurt = []; }, "fighter-layout"],
    [(m) => { m.layout.fighters.naruto.hurt[0].child = 1; }, "fighter-timeline"],
    [(m) => { m.layout.fighters.naruto.hurt.pop(); }, "fighter-timeline"],
    [(m) => { m.layout.fighters.ichigo.attack[4].sy = 98; }, "atlas-cell"],
    [(m) => { m.layout.fighters.ichigo.attack[4].x = -55; }, "fighter-geometry"],
  ]) {
    const f = fixture();
    alter(f.data);
    const { options, requests } = input(f);
    assert.deepEqual(await loadOriginalFirstJPack(options), { state: "rejected", reason });
    assert.deepEqual(requests, ["first-j/manifest.json"]);
  }
});

test("late victim rejection closes the already decoded attacker and exposes no partial pack", async () => {
  for (const [patch, state, reason] of [
    [{ body: null }, "unavailable", "asset-missing"],
    [{ body: mockHeader(52, 159) }, "rejected", "asset-digest"],
    [{ type: "text/html" }, "rejected", "asset-type"],
    [{ redirected: true }, "rejected", "asset-origin"],
    [{ url: baseURL + "first-j/fallback.png" }, "rejected", "asset-origin"],
  ]) {
    const { options, decodes, closed } = input(fixture(), (p) => p.endsWith("/naruto.png") ? patch : {});
    const result = await loadOriginalFirstJPack(options);
    assert.deepEqual(result, { state, reason });
    assert.equal(result.images, undefined);
    assert.deepEqual(decodes, ["ichigo"]);
    assert.deepEqual(closed, ["ichigo"]);
  }
});

test("IHDR and decoded dimensions independently control admission", async () => {
  const f = fixture();
  const bytes = mockHeader(52, 159);
  f.files.set("first-j/naruto.png", bytes);
  f.data.assets.naruto.sha256 = sha(bytes);
  assert.deepEqual(await loadOriginalFirstJPack(input(f).options), { state: "rejected", reason: "png-header" });
  const g = input();
  const decode = g.options.decodeImage;
  g.options.decodeImage = async (data, id) => {
    const image = await decode(data, id);
    if (id === "naruto") image.naturalHeight = 159;
    return image;
  };
  assert.deepEqual(await loadOriginalFirstJPack(g.options), { state: "rejected", reason: "decoded-size" });
  assert.deepEqual(g.closed, ["ichigo", "naruto"]);
});
