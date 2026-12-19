import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { ORIGINAL_PACK_SCENE } from "../core/original-pack.mjs";
import {
  findOriginalRoundResultRow, isVerifiedOriginalRoundResult, loadOriginalRoundResult,
  ORIGINAL_ROUND_RESULT_ATLAS, ORIGINAL_ROUND_RESULT_SCHEMA, ORIGINAL_ROUND_RESULT_SOURCE,
} from "../core/original-round-result.mjs";

// Audited alpha-bound registration metadata only. No original pixels in tests.
const geometry = {
  timeOver: [
    [220,1,1,279,96,260.0,-100.9],
    [221,281,1,279,75,260.0,16.1],
    [222,561,1,279,56,260.0,132.1],
    [223,841,1,279,36,260.0,249.1],
    [224,1121,1,279,60,260.0,217.1],
    [225,1401,1,279,84,260.0,185.1],
    [226,1681,1,279,108,260.0,153.1],
    [227,1,110,279,103,260.0,162.1],
    [228,281,110,279,100,260.0,170.1],
    [229,561,110,279,96,260.0,179.1],
    [230,841,110,279,96,260.0,179.1],
    [231,1121,110,279,96,260.0,179.1],
    [232,1401,110,279,96,260.0,179.1],
    [233,1681,110,279,96,260.0,179.1],
    [234,1,214,279,96,260.0,179.1],
    [235,281,214,279,96,260.0,179.1],
    [236,561,214,279,96,260.0,179.1],
    [237,561,214,279,96,260.0,179.1],
    [238,561,214,279,96,260.0,179.1],
    [239,561,214,279,96,260.0,179.1],
    [240,561,214,279,96,260.0,179.1],
    [241,561,214,279,96,260.0,179.1],
    [242,561,214,279,96,260.0,179.1],
    [243,561,214,279,96,260.0,179.1],
    [244,561,214,279,96,260.0,179.1],
    [245,561,214,279,96,260.0,179.1],
    [246,561,214,279,96,260.0,179.1],
    [247,561,214,279,96,260.0,179.1],
    [248,561,214,279,96,260.0,179.1],
    [249,561,214,279,96,260.0,179.1],
    [250,561,214,279,96,260.0,179.1],
    [251,561,214,279,96,260.0,179.1],
    [252,561,214,279,96,260.0,179.1],
    [253,561,214,279,96,260.0,179.1],
    [254,561,214,279,96,260.0,179.1],
    [255,561,214,279,96,260.0,179.1],
    [256,561,214,279,96,260.0,179.1],
    [257,561,214,279,96,260.0,179.1],
    [258,841,214,279,93,260.0,182.1],
    [259,1121,214,279,84,260.0,190.1],
    [260,1401,214,279,71,260.0,203.1],
    [261,1681,214,279,50,260.0,223.1],
    [262,1,311,279,25,260.0,247.1],
    [263],
  ],
  draw: [
    [267],
    [268,281,311,316,22,242.0,252.1],
    [269,598,311,316,68,242.0,207.1],
    [270,915,311,316,113,242.0,162.1],
    [271,1232,311,316,160,242.0,116.1],
    [272,1549,311,316,133,242.0,143.1],
    [273,1,472,316,104,242.0,171.1],
    [274,318,472,316,77,242.0,198.1],
    [275,635,472,316,82,242.0,193.1],
    [276,952,472,316,86,242.0,189.1],
    [277,1269,472,316,89,242.0,186.1],
    [278,1586,472,316,91,242.0,184.1],
    [279,1,577,316,93,242.0,182.1],
    [280,318,577,316,94,242.0,181.1],
    [281,635,577,316,95,242.0,180.1],
    [282,635,577,316,95,242.0,180.1],
    [283,635,577,316,95,242.0,180.1],
    [284,635,577,316,95,242.0,180.1],
    [285,635,577,316,95,242.0,180.1],
    [286,635,577,316,95,242.0,180.1],
    [287,635,577,316,95,242.0,180.1],
    [288,635,577,316,95,242.0,180.1],
    [289,635,577,316,95,242.0,180.1],
    [290,635,577,316,95,242.0,180.1],
    [291,635,577,316,95,242.0,180.1],
    [292,635,577,316,95,242.0,180.1],
    [293,635,577,316,95,242.0,180.1],
    [294,635,577,316,95,242.0,180.1],
    [295,635,577,316,95,242.0,180.1],
    [296,635,577,316,95,242.0,180.1],
    [297,635,577,316,95,242.0,180.1],
    [298,635,577,316,95,242.0,180.1],
    [299,635,577,316,95,242.0,180.1],
    [300,635,577,316,95,242.0,180.1],
    [301,635,577,316,95,242.0,180.1],
    [302,635,577,316,95,242.0,180.1],
    [303,635,577,316,95,242.0,180.1],
    [304,952,577,316,92,242.0,183.1],
    [305,1269,577,316,83,242.0,192.1],
    [306,1586,577,316,69,242.0,206.1],
    [307,1,673,316,48,242.0,226.1],
    [308,318,673,316,22,242.0,252.1],
    [309],
  ],
  winner: [
    [1,635,673,192,82,15.95,6.3],
    [2,828,673,238,101,-7.05,-2.7],
    [3,1067,673,284,120,-30.05,-12.7],
    [4,1352,673,264,112,-20.05,-8.7],
    [5,1617,673,244,103,-10.05,-3.7],
    [6,1,794,224,94,-0.05,0.3],
    [7,226,794,224,94,-0.05,0.3],
    [8,451,794,224,94,-0.05,0.3],
    [9,676,794,224,94,-0.05,0.3],
    [10,901,794,224,94,-0.05,0.3],
    [11,1126,794,224,94,-0.05,0.3],
    [12,1126,794,224,94,-0.05,0.3],
    [13,1126,794,224,94,-0.05,0.3],
    [14,1126,794,224,94,-0.05,0.3],
    [15,1126,794,224,94,-0.05,0.3],
    [16,1126,794,224,94,-0.05,0.3],
    [17,1126,794,224,94,-0.05,0.3],
    [18,1126,794,224,94,-0.05,0.3],
    [19,1126,794,224,94,-0.05,0.3],
    [20,1126,794,224,94,-0.05,0.3],
    [21,1126,794,224,94,-0.05,0.3],
    [22,1126,794,224,94,-0.05,0.3],
    [23,1126,794,224,94,-0.05,0.3],
    [24,1126,794,224,94,-0.05,0.3],
    [25,1126,794,224,94,-0.05,0.3],
    [26,1126,794,224,94,-0.05,0.3],
    [27,1126,794,224,94,-0.05,0.3],
    [28,1126,794,224,94,-0.05,0.3],
    [29,1126,794,224,94,-0.05,0.3],
    [30,1126,794,224,94,-0.05,0.3],
    [31,1351,794,235,100,-6.05,-2.7],
    [32,1587,794,246,104,-11.05,-4.7],
    [33,1,899,258,110,-17.05,-7.7],
    [34,260,899,243,141,-10.05,-3.7],
    [35,504,899,232,182,-4.05,-1.7],
    [36,737,899,226,224,-1.05,-0.7],
    [37,964,899,224,219,-0.05,0.3],
    [38,1189,899,224,215,-0.05,0.3],
    [39,1414,899,224,211,-0.05,0.3],
    [40,1639,899,224,210,-0.05,0.3],
    [41,1,1124,224,209,-0.05,0.3],
    [42,226,1124,224,208,-0.05,0.3],
    [43,451,1124,224,208,-0.05,0.3],
    [44,451,1124,224,208,-0.05,0.3],
    [45,451,1124,224,208,-0.05,0.3],
    [46,451,1124,224,208,-0.05,0.3],
    [47,451,1124,224,208,-0.05,0.3],
    [48,451,1124,224,208,-0.05,0.3],
    [49,451,1124,224,208,-0.05,0.3],
    [50,451,1124,224,208,-0.05,0.3],
    [51,451,1124,224,208,-0.05,0.3],
    [52,451,1124,224,208,-0.05,0.3],
    [53,451,1124,224,208,-0.05,0.3],
    [54,451,1124,224,208,-0.05,0.3],
    [55,451,1124,224,208,-0.05,0.3],
    [56,451,1124,224,208,-0.05,0.3],
  ],
};
const baseURL = "https://private.test/html5/original-assets/";
const pageURL = "https://private.test/html5/";
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");
function imageHeader(width = 1961, height = 1334) {
  const bytes = Buffer.alloc(33); // Metadata fixture; no raster substitutions.
  bytes.set([137, 80, 78, 71, 13, 10, 26, 10]);
  bytes.writeUInt32BE(13, 8);
  bytes.write("IHDR", 12);
  bytes.writeUInt32BE(width, 16);
  bytes.writeUInt32BE(height, 20);
  return bytes;
}
function fixture() {
  const atlas = imageHeader();
  const layout = Object.fromEntries(Object.entries(geometry).map(([kind, rows]) => [kind,
    rows.map(([frame, sx, sy, sw, sh, x, y]) => sx === undefined ? { frame, blank: true } :
      { frame, sx, sy, sw, sh, x, y, width: sw, height: sh })]));
  return { atlas, manifest: {
    schema: ORIGINAL_ROUND_RESULT_SCHEMA, gameVersion: "3.3", scene: ORIGINAL_PACK_SCENE,
    source: structuredClone(ORIGINAL_ROUND_RESULT_SOURCE),
    asset: { path: ORIGINAL_ROUND_RESULT_ATLAS, sha256: sha(atlas), width: 1961, height: 1334, byteLength: atlas.length },
    layout,
  } };
}
function setup(f = fixture(), edit = () => ({})) {
  const requests = [];
  let closed = 0;
  const manifest = Buffer.from(JSON.stringify(f.manifest));
  const fetchImpl = async (url, opts) => {
    assert(url.startsWith(baseURL));
    assert.equal(opts.mode, "same-origin");
    assert.equal(opts.redirect, "error");
    assert.equal(opts.credentials, "omit");
    const path = url.slice(baseURL.length);
    requests.push(path);
    const json = path.endsWith("/manifest.json");
    const patch = edit(path);
    const body = Object.hasOwn(patch, "body") ? patch.body : json ? manifest : f.atlas;
    const response = new Response(body, { status: patch.status ?? (body ? 200 : 404),
      headers: { "content-type": patch.mime ?? (json ? "application/json" : "image/png") } });
    Object.defineProperties(response, { url: { value: patch.url ?? url }, redirected: { value: patch.redirected ?? false } });
    return response;
  };
  const decodeImage = async () => ({ width: 1961, height: 1334, close() { closed++; } });
  return { options: { baseURL, pageURL, expectedManifestSha256: sha(manifest), fetchImpl, decodeImage },
    requests, closed: () => closed };
}

test("true blanks, ordinary and Perfect child stops, and both source seat offsets are distinct exact selectors", async () => {
  const f = setup();
  const pack = await loadOriginalRoundResult(f.options);
  assert.equal(pack.state, "verified");
  assert(isVerifiedOriginalRoundResult(pack));
  assert(!isVerifiedOriginalRoundResult({ ...pack }));
  assert.deepEqual(f.requests, ["round-result/manifest.json", "round-result/round-result.png"]);
  assert.deepEqual(Object.values(pack.layout).map(r => r.length), [44, 43, 56]);
  const find = (kind, frame, opts) => findOriginalRoundResultRow(pack, kind, frame, opts);
  assert.deepEqual(find("timeOver", 263), { frame: 263, blank: true });
  assert.deepEqual(find("draw", 267), { frame: 267, blank: true });
  assert.deepEqual(find("draw", 309), { frame: 309, blank: true });
  assert.equal(find("timeOver", 264), null);
  assert.equal(find("draw", 266), null);
  assert.equal(find("winner", 200, { seat: 1 }), null);
  assert.equal(find("winner", 30, { seat: 1, perfect: false }), null);
  assert.equal(find("winner", 57, { seat: 2, perfect: true }), null);
  assert.equal(find("winner", 29, { seat: 3 }), null);
  assert.equal(find("winner", 29), null);
  for (const perfect of [false, true]) {
    const frame = perfect ? 56 : 29;
    const a = find("winner", frame, { seat: 1, perfect });
    const b = find("winner", frame, { seat: 2, perfect });
    const child = pack.layout.winner[frame - 1];
    assert.equal(a.x, child.x + 30);
    assert.equal(a.y, child.y + 120);
    assert.equal(b.x - a.x, 516);
    assert.equal(b.y, a.y);
    assert.equal(a.sw, child.sw);
    assert.equal(a.sh, perfect ? 208 : 94);
    assert.equal(a.sx, b.sx);
    assert.equal(a.sy, b.sy);
    assert(Object.isFrozen(a));
  }
  pack.dispose();
  pack.dispose();
  assert.equal(f.closed(), 1);
  assert.equal(find("timeOver", 220), null);
});

test("no pin, wrong origin or missing manifest rejects without exposure or fallback", async () => {
  const f = setup();
  assert.deepEqual(await loadOriginalRoundResult({ ...f.options, expectedManifestSha256: undefined }),
    { state: "unavailable", reason: "no-manifest-pin" });
  assert.deepEqual(await loadOriginalRoundResult({ ...f.options, pageURL: "https://outside.test/" }),
    { state: "rejected", reason: "base-origin" });
  assert.deepEqual(f.requests, []);
  assert.deepEqual(await loadOriginalRoundResult({ ...f.options, expectedManifestSha256: "0".repeat(64) }),
    { state: "rejected", reason: "manifest-digest" });
  assert.deepEqual(f.requests, ["round-result/manifest.json"]);
  const missing = setup(fixture(), () => ({ body: null }));
  assert.deepEqual(await loadOriginalRoundResult(missing.options), { state: "unavailable", reason: "manifest-missing" });
});

test("closed atlas, source timing, per-seat registration, contributor pixels and blank flags cannot be replaced", async () => {
  for (const [mutate, reason] of [
    [(m) => { m.schema = "bvn33-original-round-opening/v1"; }, "manifest-identity"],
    [(m) => { m.source.winnerId = 194; }, "manifest-identity"],
    [(m) => { m.source.perfectFirstVisibleFrame = 30; }, "manifest-identity"],
    [(m) => { m.source.winnerSeats.p2.x = 545; }, "manifest-identity"],
    [(m) => { m.source.winnerSeats.p2.scaleX = -1; }, "manifest-identity"],
    [(m) => { m.asset.path = "../round-result/round-result.png"; }, "asset-allowlist"],
    [(m) => { m.asset.height = 1333; }, "asset-size"],
    [(m) => { m.layout.winner.pop(); }, "result-rows"],
    [(m) => { m.layout.timeOver[0].frame = 221; }, "result-selector"],
    [(m) => { m.layout.draw[0].blank = false; }, "result-blank"],
    [(m) => { m.layout.timeOver.at(-1).sx = 12; }, "result-blank"],
    [(m) => { m.layout.timeOver[0].sx = 0; }, "result-crop"],
    [(m) => { m.layout.winner[28].x += 0.05; }, "result-registration"],
  ]) {
    const bundle = fixture();
    mutate(bundle.manifest);
    const f = setup(bundle);
    assert.deepEqual(await loadOriginalRoundResult(f.options), { state: "rejected", reason });
    assert.deepEqual(f.requests, ["round-result/manifest.json"]);
  }
});

test("missing, changed, redirected or mislabelled result atlas does not expose any of the audited rows", async () => {
  for (const [change, state, reason] of [
    [{ body: null }, "unavailable", "asset-missing"],
    [{ body: imageHeader(1961, 1333) }, "rejected", "asset-digest"],
    [{ redirected: true }, "rejected", "asset-origin"],
    [{ url: "https://outside.test/result.png" }, "rejected", "asset-origin"],
    [{ mime: "text/html" }, "rejected", "asset-type"],
  ]) {
    const f = setup(fixture(), (path) => path === ORIGINAL_ROUND_RESULT_ATLAS ? change : {});
    const pack = await loadOriginalRoundResult(f.options);
    assert.deepEqual(pack, { state, reason });
    assert.equal(pack.layout, undefined);
    assert.equal(findOriginalRoundResultRow(pack, "draw", 267), null);
  }
});

test("the pinned result PNG must also have proper IHDR and decoded size", async () => {
  const fixtureData = fixture();
  fixtureData.atlas = imageHeader(1961, 1333);
  fixtureData.manifest.asset.sha256 = sha(fixtureData.atlas);
  assert.deepEqual(await loadOriginalRoundResult(setup(fixtureData).options), { state: "rejected", reason: "png-header" });
  const g = setup();
  const decode = g.options.decodeImage;
  g.options.decodeImage = async (bytes) => Object.assign(await decode(bytes), { naturalHeight: 1333 });
  assert.deepEqual(await loadOriginalRoundResult(g.options), { state: "rejected", reason: "decoded-size" });
  assert.equal(g.closed(), 1);
});
