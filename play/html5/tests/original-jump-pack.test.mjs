import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { ORIGINAL_PACK_SCENE, ORIGINAL_PACK_SOURCE_SHA256 } from "../core/original-pack.mjs";
import {
  findOriginalJumpCell, isVerifiedOriginalJumpPack, loadOriginalJumpPack, ORIGINAL_JUMP_PACK_SCHEMA,
} from "../core/original-jump-pack.mjs";

const baseURL = "https://private.test/html5/original-assets/";
const pageURL = "https://private.test/html5/";
const sha = (data) => createHash("sha256").update(data).digest("hex");
const scaleY = 65582 / 65536;
const dataByFighter = {
  ichigo: {
    sizes: [70, 109, 72, 881, 1],
    positions: {
      54: [[0, -37, -107.2]], 59: [[1, -37, -75.45], [2, -37, -91.45]],
      64: [[3, -36.5, -56.45]], 69: [[4, -37, -75.45], [5, -37, -91.45]],
      74: [[6, -37.25, -106.95]], 75: [[7, -37.25, -106.95]], 76: [[7, -37.25, -106.95]],
      77: [[6, -37.25, -106.95]], 78: [[6, -37.25, -106.95]],
    },
  },
  naruto: {
    sizes: [45, 73, 47, 519, scaleY],
    positions: {
      54: [[0, -22.65, -71.08309478759766]],
      59: [[1, -22.65, -60.57572479248047], [2, -22.65, -50.068354797363284]],
      64: [[3, -22.65, -49.56800384521485], [4, -22.65, -59.07467193603516]],
      69: [[3, -22.65, -49.56800384521485], [4, -22.65, -59.07467193603516]],
      74: [[5, -22.65, -71.08309478759766]], 75: [[5, -22.65, -71.08309478759766]],
      76: [[6, -22.65, -71.08309478759766]], 77: [[6, -22.65, -71.08309478759766]],
      78: [[0, -22.65, -71.08309478759766]],
    },
  },
};
function fakeHeader(width, height) {
  // Header only. Decoder stubs in these unit tests do not create substitute art.
  const png = Buffer.alloc(33);
  png.set([137, 80, 78, 71, 13, 10, 26, 10]);
  png.writeUInt32BE(13, 8);
  png.write("IHDR", 12);
  png.writeUInt32BE(width, 16);
  png.writeUInt32BE(height, 20);
  return png;
}
function fixture() {
  const assets = {};
  const files = new Map();
  const fighters = {};
  for (const [id, f] of Object.entries(dataByFighter)) {
    const [sw, sh, width, height, vertical] = f.sizes;
    const path = `jump/${id}.png`;
    const png = fakeHeader(width, height);
    assets[id] = { path, width, height, sha256: sha(png) };
    files.set(path, png);
    const jump = [];
    for (const [frameKey, variants] of Object.entries(f.positions)) {
      const frame = Number(frameKey);
      for (const [i, [slot, x, y]] of variants.entries()) {
        const cuts = variants.length === 1 ? [0] : [i * 2 + 1, i * 2 + 2];
        for (const child of cuts) {
          jump.push({ frame, child, sx: 1, sy: 1 + slot * (1 + sh), sw, sh, x, y,
            width: sw, height: sh * vertical });
        }
      }
    }
    fighters[id] = { jump };
  }
  return { files, manifest: { schema: ORIGINAL_JUMP_PACK_SCHEMA, gameVersion: "3.3",
    scene: ORIGINAL_PACK_SCENE, sourceSha256: ORIGINAL_PACK_SOURCE_SHA256, assets, layout: { fighters } } };
}
function asInput(bundle = fixture(), intercept = () => ({})) {
  const requests = [], decoded = [], closed = [];
  const encoded = Buffer.from(JSON.stringify(bundle.manifest));
  const fetchImpl = async (url, opts) => {
    assert.equal(opts.mode, "same-origin");
    assert.equal(opts.redirect, "error");
    assert.equal(opts.credentials, "omit");
    assert(url.startsWith(baseURL));
    const path = url.slice(baseURL.length);
    const isManifest = path === "jump/manifest.json";
    requests.push(path);
    const replacement = intercept(path);
    const body = Object.hasOwn(replacement, "body") ? replacement.body : isManifest ? encoded : bundle.files.get(path);
    const response = new Response(body, {
      status: replacement.status ?? (body ? 200 : 404),
      headers: { "content-type": replacement.mime ?? (isManifest ? "application/json" : "image/png") },
    });
    Object.defineProperties(response, { url: { value: replacement.url ?? url },
      redirected: { value: replacement.redirected ?? false } });
    return response;
  };
  const decodeImage = async (_, id) => {
    decoded.push(id);
    const [, , width, height] = dataByFighter[id].sizes;
    return { width, height, close() { closed.push(id); } };
  };
  return { options: { baseURL, pageURL, fetchImpl, decodeImage, expectedManifestSha256: sha(encoded) },
    requests, decoded, closed };
}

test("admits both original fighter profiles, exact root+child selectors, and no fallback", async () => {
  const example = asInput();
  const pack = await loadOriginalJumpPack(example.options);
  assert.equal(pack.state, "verified");
  assert(isVerifiedOriginalJumpPack(pack));
  assert(!isVerifiedOriginalJumpPack({ ...pack }));
  assert.deepEqual(example.requests, ["jump/manifest.json", "jump/ichigo.png", "jump/naruto.png"]);
  assert.deepEqual(pack.layout.fighters.ichigo.jump.length, 15);
  assert.deepEqual(pack.layout.fighters.naruto.jump.length, 18);
  const initial = findOriginalJumpCell(pack, "ichigo", 54);
  const rise = findOriginalJumpCell(pack, "ichigo", 59, 2);
  const riseLater = findOriginalJumpCell(pack, "ichigo", 59, 3);
  assert.equal(initial.y, -107.2);
  assert.equal(rise.sy, 111);
  assert.equal(riseLater.sy, 221);
  assert.deepEqual(findOriginalJumpCell(pack, "naruto", 64, 4).sy,
    findOriginalJumpCell(pack, "naruto", 69, 4).sy);
  assert.equal(findOriginalJumpCell(pack, "ichigo", 59), null);
  assert.equal(findOriginalJumpCell(pack, "ichigo", 79), null);
  assert.equal(findOriginalJumpCell({ ...pack }, "ichigo", 54), null);
  assert(Object.isFrozen(rise));
  pack.dispose();
  pack.dispose();
  assert.deepEqual(example.closed, ["ichigo", "naruto"]);
  assert.equal(findOriginalJumpCell(pack, "ichigo", 54), null);
});

test("no manifest pin, wrong web origin or cancelled action cannot request private art", async () => {
  const { options, requests } = asInput();
  assert.deepEqual(await loadOriginalJumpPack({ ...options, expectedManifestSha256: undefined }),
    { state: "unavailable", reason: "no-manifest-pin" });
  assert.deepEqual(await loadOriginalJumpPack({ ...options, expectedManifestSha256: "bogus" }),
    { state: "rejected", reason: "manifest-pin" });
  assert.deepEqual(await loadOriginalJumpPack({ ...options, pageURL: "https://outside.test/html5/" }),
    { state: "rejected", reason: "base-origin" });
  assert.deepEqual(await loadOriginalJumpPack({ ...options, signal: AbortSignal.abort() }),
    { state: "unavailable", reason: "aborted" });
  assert.deepEqual(requests, []);
});

test("unsigned manifest bytes and exact identity mismatches cannot reach image fetching", async () => {
  const base = asInput();
  assert.deepEqual(await loadOriginalJumpPack({ ...base.options, expectedManifestSha256: "0".repeat(64) }),
    { state: "rejected", reason: "manifest-digest" });
  assert.deepEqual(base.requests, ["jump/manifest.json"]);
  for (const [field, bad] of [["schema", "bvn33-original-walk/v1"], ["gameVersion", "3.7"],
    ["scene", "none"], ["sourceSha256", "0".repeat(64)]]) {
    const bundle = fixture();
    bundle.manifest[field] = bad;
    const { options, requests } = asInput(bundle);
    assert.deepEqual(await loadOriginalJumpPack(options), { state: "rejected", reason: "manifest-identity" });
    assert.deepEqual(requests, ["jump/manifest.json"]);
  }
});

test("even a matching manifest pin rejects a new path, wrong dimensions, missing or swapped child, and altered crop", async () => {
  for (const [edit, reason] of [
    [(m) => { m.assets.naruto.path = "jump/../fighters/naruto.png"; }, "asset-allowlist"],
    [(m) => { m.assets.naruto.path = "jump/ichigo.png"; }, "asset-allowlist"],
    [(m) => { m.assets.naruto.width++; }, "asset-size"],
    [(m) => { m.layout.fighters.naruto.jump.pop(); }, "fighter-timeline"],
    [(m) => { m.layout.fighters.ichigo.jump[2].child = 1; }, "fighter-timeline"],
    [(m) => { m.layout.fighters.ichigo.jump[2].sy++; }, "atlas-cell"],
    [(m) => { m.layout.fighters.ichigo.jump[2].y += 1; }, "fighter-geometry"],
  ]) {
    const bundle = fixture();
    edit(bundle.manifest);
    const { options, requests } = asInput(bundle);
    assert.deepEqual(await loadOriginalJumpPack(options), { state: "rejected", reason });
    assert.deepEqual(requests, ["jump/manifest.json"]);
  }
});

test("late 404, changed bytes, arbitrary final redirect and wrong MIME do not expose first image", async () => {
  for (const [modification, state, reason] of [
    [{ body: null }, "unavailable", "asset-missing"],
    [{ body: fakeHeader(47, 518) }, "rejected", "asset-digest"],
    [{ redirected: true }, "rejected", "asset-origin"],
    [{ url: baseURL + "jump/other.png" }, "rejected", "asset-origin"],
    [{ mime: "text/html" }, "rejected", "asset-type"],
  ]) {
    const { options, decoded, closed } = asInput(fixture(), (path) => path === "jump/naruto.png" ? modification : {});
    const result = await loadOriginalJumpPack(options);
    assert.deepEqual(result, { state, reason });
    assert.equal(result.images, undefined);
    assert.deepEqual(decoded, ["ichigo"]);
    assert.deepEqual(closed, ["ichigo"]);
  }
});

test("PNG IHDR and decoded intrinsic dimensions are independently verified", async () => {
  const bundle = fixture();
  const bytes = fakeHeader(47, 518);
  bundle.files.set("jump/naruto.png", bytes);
  bundle.manifest.assets.naruto.sha256 = sha(bytes);
  assert.deepEqual(await loadOriginalJumpPack(asInput(bundle).options), { state: "rejected", reason: "png-header" });
  const d = asInput();
  const decode = d.options.decodeImage;
  d.options.decodeImage = async (bytes, id) => {
    const image = await decode(bytes, id);
    if (id === "naruto") image.naturalWidth = 46;
    return image;
  };
  assert.deepEqual(await loadOriginalJumpPack(d.options), { state: "rejected", reason: "decoded-size" });
  assert.deepEqual(d.closed, ["ichigo", "naruto"]);
});
