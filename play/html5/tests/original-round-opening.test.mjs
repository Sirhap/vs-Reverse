import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { ORIGINAL_PACK_SCENE } from "../core/original-pack.mjs";
import {
  findOriginalRoundOpeningRow, isVerifiedOriginalRoundOpening, loadOriginalRoundOpening,
  ORIGINAL_ROUND_OPENING_ATLAS, ORIGINAL_ROUND_OPENING_SCHEMA, ORIGINAL_ROUND_OPENING_SOURCE,
} from "../core/original-round-opening.mjs";

// Source registration coordinates only; no original image pixels are carried by tests.
const auditedRows = [
  [0,10,1,1,83,19,180.0,285.1],
  [0,11,85,1,123,90,180.0,214.1],
  [0,12,209,1,165,161,180.0,143.1],
  [0,13,375,1,208,149,180.0,155.1],
  [0,14,584,1,250,138,180.0,166.1],
  [0,15,835,1,250,126,180.0,178.1],
  [0,16,1086,1,250,130,180.0,174.1],
  [0,17,1337,1,250,121,180.0,183.1],
  [0,18,1588,1,250,114,180.0,190.1],
  [0,19,1,163,250,114,180.0,190.1],
  [0,20,252,163,250,114,180.0,190.1],
  [0,21,503,163,250,114,180.0,190.1],
  [0,22,754,163,250,114,180.0,190.1],
  [0,23,1005,163,250,114,180.0,190.1],
  [0,24,1256,163,250,114,180.0,190.1],
  [0,25,1507,163,250,114,180.0,190.1],
  [0,26,1507,163,250,114,180.0,190.1],
  [0,55,1758,163,96,41,343.0,239.1],
  [0,56,1855,163,191,82,300.0,215.1],
  [0,57,1,278,288,124,256.0,190.1],
  [0,58,290,278,242,104,282.0,200.1],
  [0,59,1,278,288,124,256.0,190.1],
  [0,60,533,278,288,124,256.0,190.1],
  [0,61,822,278,288,124,256.0,190.1],
  [0,62,1111,278,288,124,256.0,190.1],
  [0,63,1400,278,288,124,256.0,190.1],
  [0,64,1689,278,288,124,256.0,190.1],
  [0,65,1,403,288,124,256.0,190.1],
  [0,66,1,403,288,124,256.0,190.1],
  [0,67,1,403,288,124,256.0,190.1],
  [0,68,1,403,288,124,256.0,190.1],
  [0,69,1,403,288,124,256.0,190.1],
  [0,70,1,403,288,124,256.0,190.1],
  [0,71,1,403,288,124,256.0,190.1],
  [0,72,1,403,288,124,256.0,190.1],
  [0,73,1,403,288,124,256.0,190.1],
  [0,74,1,403,288,124,256.0,190.1],
  [0,75,1,403,288,124,256.0,190.1],
  [0,76,1,403,288,124,256.0,190.1],
  [0,77,1,403,288,124,256.0,190.1],
  [0,78,1,403,288,124,256.0,190.1],
  [0,79,1,403,288,124,256.0,190.1],
  [0,80,1,403,288,124,256.0,190.1],
  [0,81,1,403,288,124,256.0,190.1],
  [0,82,1,403,288,124,256.0,190.1],
  [0,83,1,403,288,124,256.0,190.1],
  [0,84,1,403,288,124,256.0,190.1],
  [0,85,290,403,288,85,256.0,210.1],
  [0,86,579,403,288,46,256.0,229.1],
  [0,87,868,403,288,8,256.0,248.1],
  [0,88],
  [0,95,1157,403,73,19,152.0,285.1],
  [0,96,1231,403,102,89,152.0,216.1],
  [0,97,1334,403,149,161,152.0,146.1],
  [0,98,1484,403,196,149,152.0,157.1],
  [0,99,1681,403,236,137,152.0,169.1],
  [0,100,1,565,236,125,152.0,181.1],
  [0,101,238,565,236,162,152.0,144.1],
  [0,102,475,565,236,150,152.0,156.1],
  [0,103,712,565,236,138,152.0,168.1],
  [0,104,949,565,236,127,152.0,179.1],
  [0,105,1186,565,236,115,152.0,191.1],
  [0,106,1423,565,236,115,152.0,191.1],
  [0,107,1660,565,236,115,152.0,191.1],
  [0,108,1,728,236,115,152.0,191.1],
  [0,109,238,728,236,115,152.0,191.1],
  [0,110,475,728,339,115,152.0,191.1],
  [0,111,815,728,379,115,152.0,191.1],
  [0,112,1195,728,422,161,152.0,145.1],
  [0,113,1,890,465,149,152.0,157.1],
  [0,114,467,890,507,138,152.0,168.1],
  [0,115,975,890,507,126,152.0,180.1],
  [0,116,1483,890,507,131,152.0,175.1],
  [0,117,1,1040,507,121,152.0,185.1],
  [0,118,509,1040,507,115,152.0,191.1],
  [0,119,1017,1040,507,115,152.0,191.1],
  [0,120,1525,1040,507,115,152.0,191.1],
  [0,121,1,1162,507,115,152.0,191.1],
  [0,122,509,1162,507,115,152.0,191.1],
  [0,123,1017,1162,507,115,152.0,191.1],
  [0,124,1525,1162,507,115,152.0,191.1],
  [0,125,1,1278,507,115,152.0,191.1],
  [0,126,1,1278,507,115,152.0,191.1],
  [0,127,1,1278,507,115,152.0,191.1],
  [0,128,1,1278,507,115,152.0,191.1],
  [0,129,1,1278,507,115,152.0,191.1],
  [0,130,1,1278,507,115,152.0,191.1],
  [0,131,1,1278,507,115,152.0,191.1],
  [0,132,1,1278,507,115,152.0,191.1],
  [0,133,1,1278,507,115,152.0,191.1],
  [0,134,1,1278,507,115,152.0,191.1],
  [0,135,1,1278,507,115,152.0,191.1],
  [0,136,1,1278,507,115,152.0,191.1],
  [0,137,1,1278,507,115,152.0,191.1],
  [0,138,1,1278,507,115,152.0,191.1],
  [0,139,1,1278,507,115,152.0,191.1],
  [0,140],
  [1,27,509,1278,330,114,180.0,190.1],
  [1,28,840,1278,330,114,180.0,190.1],
  [1,29,1171,1278,330,156,180.0,148.1],
  [1,30,1502,1278,330,142,180.0,162.1],
  [1,31,1,1435,330,129,180.0,175.1],
  [1,32,332,1435,330,115,180.0,189.1],
  [1,33,663,1435,330,115,180.0,189.1],
  [1,34,994,1435,330,115,180.0,189.1],
  [1,35,1325,1435,330,115,180.0,189.1],
  [1,36,1656,1435,330,115,180.0,189.1],
  [1,37,1,1565,330,115,180.0,189.1],
  [1,38,1,1565,330,115,180.0,189.1],
  [1,39,1,1565,330,115,180.0,189.1],
  [1,40,1,1565,330,115,180.0,189.1],
  [1,41,1,1565,330,115,180.0,189.1],
  [1,42,1,1565,330,115,180.0,189.1],
  [1,43,1,1565,330,115,180.0,189.1],
  [1,44,1,1565,330,115,180.0,189.1],
  [1,45,1,1565,330,115,180.0,189.1],
  [1,46,1,1565,330,115,180.0,189.1],
  [1,47,1,1565,330,115,180.0,189.1],
  [1,48,1,1565,330,115,180.0,189.1],
  [1,49,1,1565,330,115,180.0,189.1],
  [1,50,1,1565,330,115,180.0,189.1],
  [1,51,1,1565,330,115,180.0,189.1],
  [1,52,1,1565,330,115,180.0,189.1],
  [1,53,1,1565,330,115,180.0,189.1],
  [1,54,1,1565,330,115,180.0,189.1],
  [2,27,332,1565,340,114,180.0,190.1],
  [2,28,673,1565,340,114,180.0,190.1],
  [2,29,1014,1565,340,156,180.0,148.1],
  [2,30,1355,1565,340,142,180.0,162.1],
  [2,31,1696,1565,340,129,180.0,175.1],
  [2,32,1,1722,340,115,180.0,189.1],
  [2,33,342,1722,340,115,180.0,189.1],
  [2,34,683,1722,340,115,180.0,189.1],
  [2,35,1024,1722,340,115,180.0,189.1],
  [2,36,1365,1722,340,115,180.0,189.1],
  [2,37,1706,1722,340,115,180.0,189.1],
  [2,38,1706,1722,340,115,180.0,189.1],
  [2,39,1706,1722,340,115,180.0,189.1],
  [2,40,1706,1722,340,115,180.0,189.1],
  [2,41,1706,1722,340,115,180.0,189.1],
  [2,42,1706,1722,340,115,180.0,189.1],
  [2,43,1706,1722,340,115,180.0,189.1],
  [2,44,1706,1722,340,115,180.0,189.1],
  [2,45,1706,1722,340,115,180.0,189.1],
  [2,46,1706,1722,340,115,180.0,189.1],
  [2,47,1706,1722,340,115,180.0,189.1],
  [2,48,1706,1722,340,115,180.0,189.1],
  [2,49,1706,1722,340,115,180.0,189.1],
  [2,50,1706,1722,340,115,180.0,189.1],
  [2,51,1706,1722,340,115,180.0,189.1],
  [2,52,1706,1722,340,115,180.0,189.1],
  [2,53,1706,1722,340,115,180.0,189.1],
  [2,54,1706,1722,340,115,180.0,189.1],
  [3,27,1,1838,342,114,180.0,190.1],
  [3,28,344,1838,342,115,180.0,190.1],
  [3,29,687,1838,342,159,180.0,148.1],
  [3,30,1030,1838,342,145,180.0,162.1],
  [3,31,1373,1838,342,131,180.0,175.1],
  [3,32,1,1998,342,117,180.0,189.1],
  [3,33,344,1998,342,117,180.0,189.1],
  [3,34,687,1998,342,117,180.0,189.1],
  [3,35,1030,1998,342,117,180.0,189.1],
  [3,36,1373,1998,342,117,180.0,189.1],
  [3,37,1,2116,342,117,180.0,189.1],
  [3,38,1,2116,342,117,180.0,189.1],
  [3,39,1,2116,342,117,180.0,189.1],
  [3,40,1,2116,342,117,180.0,189.1],
  [3,41,1,2116,342,117,180.0,189.1],
  [3,42,1,2116,342,117,180.0,189.1],
  [3,43,1,2116,342,117,180.0,189.1],
  [3,44,1,2116,342,117,180.0,189.1],
  [3,45,1,2116,342,117,180.0,189.1],
  [3,46,1,2116,342,117,180.0,189.1],
  [3,47,1,2116,342,117,180.0,189.1],
  [3,48,1,2116,342,117,180.0,189.1],
  [3,49,1,2116,342,117,180.0,189.1],
  [3,50,1,2116,342,117,180.0,189.1],
  [3,51,1,2116,342,117,180.0,189.1],
  [3,52,1,2116,342,117,180.0,189.1],
  [3,53,1,2116,342,117,180.0,189.1],
  [3,54,1,2116,342,117,180.0,189.1],
  [4,27,344,2116,344,114,180.0,190.1],
  [4,28,689,2116,344,114,180.0,190.1],
  [4,29,1034,2116,344,156,180.0,148.1],
  [4,30,1379,2116,344,142,180.0,162.1],
  [4,31,1,2273,344,129,180.0,175.1],
  [4,32,346,2273,344,115,180.0,189.1],
  [4,33,691,2273,344,115,180.0,189.1],
  [4,34,1036,2273,344,115,180.0,189.1],
  [4,35,1381,2273,344,115,180.0,189.1],
  [4,36,1,2403,344,115,180.0,189.1],
  [4,37,346,2403,344,115,180.0,189.1],
  [4,38,346,2403,344,115,180.0,189.1],
  [4,39,346,2403,344,115,180.0,189.1],
  [4,40,346,2403,344,115,180.0,189.1],
  [4,41,346,2403,344,115,180.0,189.1],
  [4,42,346,2403,344,115,180.0,189.1],
  [4,43,346,2403,344,115,180.0,189.1],
  [4,44,346,2403,344,115,180.0,189.1],
  [4,45,346,2403,344,115,180.0,189.1],
  [4,46,346,2403,344,115,180.0,189.1],
  [4,47,346,2403,344,115,180.0,189.1],
  [4,48,346,2403,344,115,180.0,189.1],
  [4,49,346,2403,344,115,180.0,189.1],
  [4,50,346,2403,344,115,180.0,189.1],
  [4,51,346,2403,344,115,180.0,189.1],
  [4,52,346,2403,344,115,180.0,189.1],
  [4,53,346,2403,344,115,180.0,189.1],
  [4,54,346,2403,344,115,180.0,189.1],
];
const baseURL = "https://private.test/html5/original-assets/";
const pageURL = "https://private.test/html5/";
const sha = (data) => createHash("sha256").update(data).digest("hex");
function mockPng(width = 2047, height = 2519) {
  // Test doubles provide decoder metadata only, never a fabricated opening card.
  const bytes = Buffer.alloc(33);
  bytes.set([137, 80, 78, 71, 13, 10, 26, 10]);
  bytes.writeUInt32BE(13, 8);
  bytes.write("IHDR", 12);
  bytes.writeUInt32BE(width, 16);
  bytes.writeUInt32BE(height, 20);
  return bytes;
}
function fixture() {
  const atlas = mockPng();
  return { atlas, manifest: {
    schema: ORIGINAL_ROUND_OPENING_SCHEMA, gameVersion: "3.3", scene: ORIGINAL_PACK_SCENE,
    source: structuredClone(ORIGINAL_ROUND_OPENING_SOURCE),
    asset: { path: ORIGINAL_ROUND_OPENING_ATLAS, sha256: sha(atlas),
      width: 2047, height: 2519, byteLength: atlas.length },
    rows: auditedRows.map(([round, frame, sx, sy, sw, sh, x, y]) => sx === undefined
      ? { round, frame, blank: true }
      : { round, frame, sx, sy, sw, sh, x, y, width: sw, height: sh }),
  } };
}
function setup(bundle = fixture(), edit = () => ({})) {
  const requests = [];
  let closed = 0;
  const encoded = Buffer.from(JSON.stringify(bundle.manifest));
  const fetchImpl = async (url, request) => {
    assert(url.startsWith(baseURL));
    assert.equal(request.redirect, "error");
    assert.equal(request.mode, "same-origin");
    assert.equal(request.credentials, "omit");
    const path = url.slice(baseURL.length);
    requests.push(path);
    const json = path === "round-opening/manifest.json";
    const change = edit(path);
    const body = Object.hasOwn(change, "body") ? change.body : json ? encoded : bundle.atlas;
    const r = new Response(body, { status: change.status ?? (body ? 200 : 404),
      headers: { "content-type": change.mime ?? (json ? "application/json" : "image/png") } });
    Object.defineProperties(r, { url: { value: change.url ?? url }, redirected: { value: change.redirected ?? false } });
    return r;
  };
  const decodeImage = async () => ({ width: 2047, height: 2519, close() { closed++; } });
  return { options: { baseURL, pageURL, expectedManifestSha256: sha(encoded), fetchImpl, decodeImage },
    requests, closed: () => closed };
}

test("strictly admits original 209 roots including two true blanks and four numbered variants", async () => {
  const f = setup();
  const pack = await loadOriginalRoundOpening(f.options);
  assert.equal(pack.state, "verified");
  assert(isVerifiedOriginalRoundOpening(pack));
  assert(!isVerifiedOriginalRoundOpening({ ...pack }));
  assert.deepEqual(f.requests, ["round-opening/manifest.json", "round-opening/round-opening.png"]);
  assert.equal(pack.rows.length, 209);
  assert.deepEqual(pack.rows.filter((row) => row.blank).map((row) => row.frame), [88, 140]);
  const find = (frame, round) => findOriginalRoundOpeningRow(pack, frame, round);
  assert.equal(find(88, 4).blank, true);
  assert.equal(find(140, 5).blank, true);
  assert.equal(find(58, 5).x, 282);
  assert.equal(find(58, 5).y, 200.1);
  assert.equal(find(54, 3).round, 3);
  assert.equal(new Set([1, 2, 3, 4].map((round) => find(54, round).sy + ":" + find(54, round).sx)).size, 4);
  assert.equal(find(54, 5), null);
  assert.equal(find(54), null);
  assert.equal(find(94, 3), null);
  assert.equal(find(141, 5), null);
  assert(Object.isFrozen(find(88, 1)));
  assert(Object.isFrozen(pack.rows));
  pack.dispose();
  pack.dispose();
  assert.equal(f.closed(), 1);
  assert.equal(find(58, 1), null);
});

test("no pin or off-origin base never fetches; bad or missing pinned manifest cannot request the atlas", async () => {
  const f = setup();
  assert.deepEqual(await loadOriginalRoundOpening({ ...f.options, expectedManifestSha256: null }),
    { state: "unavailable", reason: "no-manifest-pin" });
  assert.deepEqual(await loadOriginalRoundOpening({ ...f.options, pageURL: "https://outside.test/" }),
    { state: "rejected", reason: "base-origin" });
  assert.deepEqual(f.requests, []);
  assert.deepEqual(await loadOriginalRoundOpening({ ...f.options, expectedManifestSha256: "0".repeat(64) }),
    { state: "rejected", reason: "manifest-digest" });
  assert.deepEqual(f.requests, ["round-opening/manifest.json"]);
  const missing = setup(fixture(), () => ({ body: null }));
  assert.deepEqual(await loadOriginalRoundOpening(missing.options), { state: "unavailable", reason: "manifest-missing" });
  assert.equal(missing.requests.length, 1);
});

test("raw frame identity rejects missing glyph variants, nonblank F88/F140, wrong crops and shifted registration", async () => {
  for (const [mutate, reason] of [
    [(m) => { m.source.actorId = 195; }, "manifest-identity"],
    [(m) => { m.source.rootLabels["140"] = "stop"; }, "manifest-identity"],
    [(m) => { m.asset.path = "../round-opening/round-opening.png"; }, "asset-allowlist"],
    [(m) => { m.asset.width = 2048; }, "asset-size"],
    [(m) => { m.rows.pop(); }, "opening-rows"],
    [(m) => { m.rows.at(-1).round = 5; }, "opening-selector"],
    [(m) => { m.rows.find((row) => row.frame === 88).blank = false; }, "opening-blank"],
    [(m) => { m.rows.find((row) => row.frame === 140).sw = 1; }, "opening-blank"],
    [(m) => { m.rows[0].sx = 0; }, "opening-crop"],
    [(m) => { m.rows[0].x += 1; }, "opening-registration"],
    [(m) => { m.rows.find((r) => r.round === 4 && r.frame === 54).y += 1; }, "opening-registration"],
  ]) {
    const bundle = fixture();
    mutate(bundle.manifest);
    const f = setup(bundle);
    assert.deepEqual(await loadOriginalRoundOpening(f.options), { state: "rejected", reason });
    assert.deepEqual(f.requests, ["round-opening/manifest.json"]);
  }
});

test("missing, changed or redirected atlas never exposes row selection or placeholders", async () => {
  for (const [change, state, reason] of [
    [{ body: null }, "unavailable", "asset-missing"],
    [{ body: mockPng(2047, 2518) }, "rejected", "asset-digest"],
    [{ redirected: true }, "rejected", "asset-origin"],
    [{ url: baseURL + "round-opening/substitute.png" }, "rejected", "asset-origin"],
    [{ mime: "text/html" }, "rejected", "asset-type"],
  ]) {
    const f = setup(fixture(), (path) => path === ORIGINAL_ROUND_OPENING_ATLAS ? change : {});
    const pack = await loadOriginalRoundOpening(f.options);
    assert.deepEqual(pack, { state, reason });
    assert.equal(pack.rows, undefined);
    assert.equal(findOriginalRoundOpeningRow(pack, 88), null);
  }
});

test("image header and actual decoder size must both match the atlas before any scene can use it", async () => {
  const f = fixture();
  f.atlas = mockPng(2047, 2518);
  f.manifest.asset.sha256 = sha(f.atlas);
  assert.deepEqual(await loadOriginalRoundOpening(setup(f).options), { state: "rejected", reason: "png-header" });
  const g = setup();
  const decode = g.options.decodeImage;
  g.options.decodeImage = async (bytes) => Object.assign(await decode(bytes), { naturalHeight: 2518 });
  assert.deepEqual(await loadOriginalRoundOpening(g.options), { state: "rejected", reason: "decoded-size" });
  assert.equal(g.closed(), 1);
});
