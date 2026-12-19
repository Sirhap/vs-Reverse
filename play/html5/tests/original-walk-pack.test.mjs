import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "../core/original-pack.mjs";
import {
  findOriginalWalkCell, isVerifiedOriginalWalkPack, loadOriginalWalkPack,
  ORIGINAL_WALK_ASSETS, ORIGINAL_WALK_FIGHTERS, ORIGINAL_WALK_PACK_SCHEMA,
} from "../core/original-walk-pack.mjs";

const baseURL = "https://private.test/html5/original-assets/";
const pageURL = "https://private.test/html5/";
const sha = (value) => createHash("sha256").update(value).digest("hex");
const pngHead = (w, h) => {
  const bytes = Buffer.alloc(33);
  bytes.set([137, 80, 78, 71, 13, 10, 26, 10]);
  bytes.writeUInt32BE(13, 8);
  bytes.write("IHDR", 12);
  bytes.writeUInt32BE(w, 16);
  bytes.writeUInt32BE(h, 20);
  return bytes;
};
const geometry = {
  ichigo: { stand: [71, 49, -29, -47.2], walk: [95, 47, -48.75, -44.7], scaleY: 1 },
  naruto: { stand: [39, 54, -21.65, -51.76954803466797],
    walk: [42, 50, -17.65, -47.5666000366211], scaleY: 65582 / 65536 },
};
function fixture() {
  const bodies = new Map();
  const ids = Object.keys(ORIGINAL_WALK_ASSETS);
  const assets = Object.fromEntries(ids.map((id) => {
    const { atlasWidth: width, atlasHeight: height } = ORIGINAL_WALK_FIGHTERS[id];
    const path = ORIGINAL_WALK_ASSETS[id];
    const bytes = pngHead(width, height);
    bodies.set(path, bytes);
    return [id, { path, width, height, sha256: sha(bytes) }];
  }));
  const fighters = Object.fromEntries(ids.map((id) => {
    const f = ORIGINAL_WALK_FIGHTERS[id], g = geometry[id];
    function row(action, frame) {
      const [sw, sh, x, y] = g[action];
      return { frame, sx: 1, sy: action === "stand" ? 1 : g.stand[1] + 2,
        sw, sh, x, y, width: sw, height: sh * g.scaleY };
    }
    return [id, {
      stand: Array.from({ length: 12 }, (_, i) => row("stand", i + 1)),
      walk: Array.from({ length: f.last - f.first + 1 }, (_, i) => row("walk", i + f.first)),
    }];
  }));
  const data = { schema: ORIGINAL_WALK_PACK_SCHEMA, gameVersion: "3.3",
    scene: ORIGINAL_PACK_SCENE, sourceSha256: ORIGINAL_PACK_SOURCE_SHA256, assets, layout: { fighters } };
  return { data, bodies };
}
function optionsFrom(input = fixture(), changes = () => ({})) {
  const requests = [], decoded = [], closed = [];
  const manifest = Buffer.from(JSON.stringify(input.data));
  const fetchImpl = async (url, opts) => {
    assert.deepEqual(opts, { method: "GET", mode: "same-origin", credentials: "omit", redirect: "error",
      cache: "no-store", signal: undefined });
    assert(url.startsWith(baseURL));
    const path = url.slice(baseURL.length);
    requests.push(path);
    const original = path === "walk/manifest.json" ? manifest : input.bodies.get(path);
    const edits = changes(path, original);
    const body = Object.hasOwn(edits, "body") ? edits.body : original;
    const mime = path === "walk/manifest.json" ? "application/json" : "image/png";
    const response = new Response(body, {
      status: edits.status ?? (body ? 200 : 404),
      headers: { "content-type": edits.mime ?? mime },
    });
    Object.defineProperties(response, {
      url: { value: edits.url ?? url }, redirected: { value: edits.redirected ?? false },
    });
    return response;
  };
  const decodeImage = async (_, id) => {
    decoded.push(id);
    const { atlasWidth: width, atlasHeight: height } = ORIGINAL_WALK_FIGHTERS[id];
    return { width, height, close() { closed.push(id); } };
  };
  return { options: { baseURL, pageURL, fetchImpl, decodeImage, expectedManifestSha256: sha(manifest) },
    requests, decoded, closed };
}

test("the pinned independent add-on exposes the exact standing and walk spans as branded closed data", async () => {
  const { options, requests, decoded, closed } = optionsFrom();
  const pack = await loadOriginalWalkPack(options);
  assert.equal(pack.state, "verified");
  assert(isVerifiedOriginalWalkPack(pack));
  assert(!isVerifiedOriginalWalkPack({ ...pack }));
  assert.deepEqual(requests, ["walk/manifest.json", "walk/ichigo.png", "walk/naruto.png"]);
  assert.deepEqual(decoded, ["ichigo", "naruto"]);
  assert.equal(findOriginalWalkCell(pack, "ichigo", "stand", 2).frame, 2);
  assert.equal(findOriginalWalkCell(pack, "ichigo", "walk", 25).frame, 25);
  assert.equal(findOriginalWalkCell(pack, "naruto", "walk", 23).frame, 23);
  assert.equal(findOriginalWalkCell(pack, "naruto", "walk", 24), null);
  assert.equal(findOriginalWalkCell(pack, "ice", "walk", 10), null);
  assert.equal(findOriginalWalkCell(pack, "ichigo", "foo", 10), null);
  assert.equal(findOriginalWalkCell({ ...pack }, "ichigo", "walk", 10), null);
  assert(Object.isFrozen(pack.layout.fighters.ichigo.walk[0]));
  pack.dispose();
  pack.dispose();
  assert.deepEqual(closed, ["ichigo", "naruto"]);
  assert.equal(findOriginalWalkCell(pack, "ichigo", "walk", 10), null);
});

test("missing pin and wrong origin never fetch; proper local manifest digest failure fetches nothing else", async () => {
  const { options, requests } = optionsFrom();
  assert.deepEqual(await loadOriginalWalkPack({ ...options, expectedManifestSha256: null }),
    { state: "unavailable", reason: "no-manifest-pin" });
  assert.deepEqual(await loadOriginalWalkPack({ ...options, expectedManifestSha256: "not-pin" }),
    { state: "rejected", reason: "manifest-pin" });
  assert.deepEqual(await loadOriginalWalkPack({ ...options, pageURL: "https://different.test/html5/" }),
    { state: "rejected", reason: "base-origin" });
  assert.deepEqual(await loadOriginalWalkPack({ ...options, signal: AbortSignal.abort() }),
    { state: "unavailable", reason: "aborted" });
  assert.deepEqual(requests, []);
  assert.deepEqual(await loadOriginalWalkPack({ ...options, expectedManifestSha256: "0".repeat(64) }),
    { state: "rejected", reason: "manifest-digest" });
  assert.deepEqual(requests, ["walk/manifest.json"]);
});

test("a matching hash does not admit wrong identity, atlas paths, dimensions or layout shape", async () => {
  for (const [mutate, reason] of [
    [(m) => { m.schema = "bvn33-original-pack/v1"; }, "manifest-identity"],
    [(m) => { m.scene = "another-scene"; }, "manifest-identity"],
    [(m) => { m.sourceSha256 = "0".repeat(64); }, "manifest-identity"],
    [(m) => { m.assets.ichigo.path = "walk/../walk/ichigo.png"; }, "asset-allowlist"],
    [(m) => { m.assets.ichigo.path = "https://private.test/walk/ichigo.png"; }, "asset-allowlist"],
    [(m) => { m.assets.naruto.path = "walk/ichigo.png"; }, "asset-allowlist"],
    [(m) => { m.assets.naruto.width++; }, "asset-size"],
    [(m) => { m.layout.fighters.naruto.run = []; }, "fighter-layout"],
  ]) {
    const input = fixture();
    mutate(input.data);
    const { options, requests } = optionsFrom(input);
    assert.deepEqual(await loadOriginalWalkPack(options), { state: "rejected", reason });
    assert.deepEqual(requests, ["walk/manifest.json"]);
  }
});

test("standing and walk must both have all original numbered frames and cannot invent windows", async () => {
  const input = fixture();
  input.data.layout.fighters.naruto.walk[13].frame = 24;
  const { options, requests } = optionsFrom(input);
  assert.deepEqual(await loadOriginalWalkPack(options), { state: "rejected", reason: "fighter-timeline" });
  assert.deepEqual(requests, ["walk/manifest.json"]);
  const noStand = fixture();
  noStand.data.layout.fighters.ichigo.stand.pop();
  assert.deepEqual(await loadOriginalWalkPack(optionsFrom(noStand).options),
    { state: "rejected", reason: "fighter-timeline" });
});

test("an atlas cel must fit gutters, not intersect a distinct crop, and carry authored render scale", async () => {
  for (const [edit, reason] of [
    [{ sx: 0 }, "atlas-cell"],
    [{ sy: 575 }, "atlas-cell"],
    [{ sy: 2 }, "atlas-cell-overlap"],
    [{ sy: 50 }, "atlas-cell-overlap"], // touching the prior cel without a gutter
    [{ y: -43 }, "fighter-geometry"],
    [{ height: 48 }, "fighter-geometry"],
  ]) {
    const input = fixture();
    Object.assign(input.data.layout.fighters.ichigo.walk[0], edit);
    const { options, requests } = optionsFrom(input);
    assert.deepEqual(await loadOriginalWalkPack(options), { state: "rejected", reason });
    assert.deepEqual(requests, ["walk/manifest.json"]);
  }
});

test("HTTPS redirected response and wrong PNG digest are rejected without exposing decoded atlases", async () => {
  for (const [edit, reason] of [
    [{ url: "https://private.test/redirected.png" }, "asset-origin"],
    [{ redirected: true }, "asset-origin"],
    [{ mime: "text/html" }, "asset-type"],
    [{ body: pngHead(97, 586) }, "asset-digest"],
  ]) {
    const { options, decoded, closed } = optionsFrom(fixture(), (path) => path === "walk/naruto.png" ? edit : {});
    assert.deepEqual(await loadOriginalWalkPack(options), { state: "rejected", reason });
    assert.deepEqual(decoded, ["ichigo"]);
    assert.deepEqual(closed, ["ichigo"]);
  }
});

test("matching bad PNG header, unavailable late image, and decoded size mismatch fail independently", async () => {
  const input = fixture();
  const badPng = pngHead(44, 577);
  input.bodies.set("walk/naruto.png", badPng);
  input.data.assets.naruto.sha256 = sha(badPng);
  assert.deepEqual(await loadOriginalWalkPack(optionsFrom(input).options),
    { state: "rejected", reason: "png-header" });

  const unavailable = optionsFrom(fixture(), (path) => path === "walk/naruto.png" ? { body: null } : {});
  assert.deepEqual(await loadOriginalWalkPack(unavailable.options), { state: "unavailable", reason: "asset-missing" });
  assert.deepEqual(unavailable.decoded, unavailable.closed);

  const wrongDecode = optionsFrom();
  const decode = wrongDecode.options.decodeImage;
  wrongDecode.options.decodeImage = async (bytes, id) => {
    const image = await decode(bytes, id);
    if (id === "naruto") image.naturalHeight = 123;
    return image;
  };
  assert.deepEqual(await loadOriginalWalkPack(wrongDecode.options), { state: "rejected", reason: "decoded-size" });
  assert.deepEqual(wrongDecode.closed, ["ichigo", "naruto"]);
});
