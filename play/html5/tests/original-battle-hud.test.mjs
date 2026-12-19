import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import {
  isVerifiedOriginalBattleHud, loadOriginalBattleHud, ORIGINAL_BATTLE_HUD_ASSET_SPECS,
  ORIGINAL_BATTLE_HUD_SCHEMA, ORIGINAL_BATTLE_HUD_SOURCE,
} from "../core/original-battle-hud.mjs";

// Numeric registration only: this fixture contains no game art.
const auditedLayout = {
  "screen": {"width":800,"height":600},
  "uiSymbol": 195,
  "hpbarSymbol": 136,
  "stableHpbarFrame": 25,
  "topAnchor": {"x":399.75,"y":45.6},
  "bitmapUiDefault": true,
  "qiBarModeDefault": 0,
  "mode": 21,
  "health": {"anchors":[{"x":100.1,"y":31.1,"scaleX":1},{"x":698.0,"y":31.1,"scaleX":-1}],"fillOffset":{"x":263.95,"y":4.35},"layerOrder":["hp-track","hp-trailing","hp-live","hp-border"],"liveFallBlend":0.4,"liveRiseBlend":0.04,"snapThreshold":0.01,"trailingFallBlend":0.1,"trailingRiseBlend":0.02},
  "portraits": {"anchors":[{"x":0.15,"y":5.6,"scaleX":1},{"x":798.0,"y":5.6,"scaleX":-1}],"width":102,"height":64,"maskedLayers":["portrait-back","fighter-portrait"],"mask":"portrait-mask","unmaskedTopLayer":"portrait-edge","teamStandbySlotsOmitted":true},
  "timer": {"anchor":{"x":399.5,"y":45.6},"back":"timer-back","wings":[{"x":366.0,"y":49.8,"scaleX":1},{"x":433.0,"y":49.8,"scaleX":-1}],"digits":["digit-0","digit-1","digit-2","digit-3","digit-4","digit-5","digit-6","digit-7","digit-8","digit-9"],"firstDigit":{"x":377.5,"y":30.6},"advance":20,"minDigits":2,"infiniteOffset":{"x":22.0,"y":-13.0}},
  "energy": {"anchors":[{"x":374.7,"y":54.8,"scaleX":1},{"x":424.2,"y":54.8,"scaleX":-1}],"barOffset":{"x":-70.0,"y":5.0},"fillOffset":{"x":60.5,"y":-1.95},"captionOffset":{"x":-170.95,"y":5.1},"p2UnmirrorCaption":true,"layerOrder":["energy-track","energy-fill","energy-border"]},
  "qi": {"symbol":78,"stableFrame":15,"anchors":[{"x":48.0,"y":534.1,"scaleX":1},{"x":749.0,"y":535.1,"scaleX":-1}],"barOffset":{"x":35.95,"y":24.45},"barBorderOffset":{"x":0.0,"y":-0.45},"fillOffset":{"x":9.7,"y":5.65},"captionOffset":{"x":161.3,"y":11.25},"p2UnmirrorCaption":true,"assistGaugeOffset":{"x":-15.0,"y":1.05},"assistGaugeBackOffset":{"x":1.0,"y":1.0},"assistGaugeFillInitialOffset":{"x":0.2,"y":0.8},"assistFaceOffset":{"x":-10.55,"y":5.0},"assistReadymcNotExported":true,"processMaximum":3,"blend":0.4},
  "wins": {"holderSymbol":124,"tokenSymbol":123,"holderAnchors":[{"x":307.5,"y":80.9},{"x":439.5,"y":80.9}],"winsBySeat":[[{"x":337.0,"y":72.9},{"x":307.0,"y":72.9}],[{"x":439.0,"y":72.9},{"x":469.0,"y":72.9}]],"terminalFrames":{"bleach":20,"naruto":40},"animationAdmissionFrames":{"bleach":10,"naruto":30},"exportsTerminalOnly":true},
  "scoreCaptionAnchor": {"x":531.5,"y":10.1},
  "scope": "steady battle HUD art/registration; no fight/KO cards, win entrance or helper effects"
};
const baseURL = "https://private.test/html5/original-assets/";
const pageURL = "https://private.test/html5/";
const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");

function pngHeader(width, height) {
  // The injected unit decoder consumes format metadata only.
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
  const assets = ORIGINAL_BATTLE_HUD_ASSET_SPECS.map((spec) => {
    const bytes = pngHeader(spec.width, spec.height);
    const file = spec.id + ".png";
    files.set("battle-hud/" + file, bytes);
    return { ...structuredClone(spec), file, byteLength: bytes.length, sha256: sha(bytes) };
  });
  return { files, manifest: {
    schema: ORIGINAL_BATTLE_HUD_SCHEMA, source: { ...ORIGINAL_BATTLE_HUD_SOURCE },
    layout: structuredClone(auditedLayout), assets,
  } };
}
function opts(f = fixture(), modify = () => ({})) {
  const requested = [], decoded = [], closed = [];
  const bytes = Buffer.from(JSON.stringify(f.manifest));
  const fetchImpl = async (url, options) => {
    assert(url.startsWith(baseURL));
    assert.equal(options.mode, "same-origin");
    assert.equal(options.redirect, "error");
    assert.equal(options.credentials, "omit");
    const path = url.slice(baseURL.length);
    requested.push(path);
    const isManifest = path === "battle-hud/battle-hud.json";
    const change = modify(path);
    const body = Object.hasOwn(change, "body") ? change.body : isManifest ? bytes : f.files.get(path);
    const reply = new Response(body, { status: change.status ?? (body ? 200 : 404),
      headers: { "content-type": change.mime ?? (isManifest ? "application/json" : "image/png") } });
    Object.defineProperties(reply, { url: { value: change.url ?? url }, redirected: { value: change.redirected ?? false } });
    return reply;
  };
  const decodeImage = async (_, id) => {
    decoded.push(id);
    const spec = ORIGINAL_BATTLE_HUD_ASSET_SPECS.find((row) => row.id === id);
    return { width: spec.width, height: spec.height, close() { closed.push(id); } };
  };
  return { options: { baseURL, pageURL, expectedManifestSha256: sha(bytes), fetchImpl, decodeImage },
    requested, decoded, closed };
}

test("all audited 60 assets and exact source layout are delivered together, brand revokes on dispose", async () => {
  const f = opts();
  const hud = await loadOriginalBattleHud(f.options);
  assert.equal(hud.state, "verified");
  assert(isVerifiedOriginalBattleHud(hud));
  assert(!isVerifiedOriginalBattleHud({ ...hud }));
  assert.equal(f.requested.length, 61);
  assert.equal(f.requested[0], "battle-hud/battle-hud.json");
  assert.equal(new Set(f.requested).size, 61);
  assert.deepEqual(Object.keys(hud.images), ORIGINAL_BATTLE_HUD_ASSET_SPECS.map((r) => r.id));
  assert(hud.manifest.layout.health.layerOrder.every((id) => hud.images[id]));
  assert(hud.manifest.layout.timer.digits.every((id) => hud.images[id]));
  assert(Object.isFrozen(hud.manifest.layout.health.anchors[0]));
  assert(Object.isFrozen(hud.manifest.assets[0].boundsTwips));
  assert(Object.isFrozen(hud.images));
  hud.dispose();
  hud.dispose();
  assert.deepEqual(f.closed, f.decoded);
  assert.equal(f.closed.length, 60);
  assert(!isVerifiedOriginalBattleHud(hud));
});

test("no pin or forbidden origin does no I/O; wrong manifest pin forbids all picture reads", async () => {
  const f = opts();
  assert.deepEqual(await loadOriginalBattleHud({ ...f.options, expectedManifestSha256: undefined }),
    { state: "unavailable", reason: "no-manifest-pin" });
  assert.deepEqual(await loadOriginalBattleHud({ ...f.options, expectedManifestSha256: "not-sha" }),
    { state: "rejected", reason: "manifest-pin" });
  assert.deepEqual(await loadOriginalBattleHud({ ...f.options, pageURL: "https://outside.test/" }),
    { state: "rejected", reason: "base-origin" });
  assert.deepEqual(f.requested, []);
  assert.deepEqual(await loadOriginalBattleHud({ ...f.options, expectedManifestSha256: "0".repeat(64) }),
    { state: "rejected", reason: "manifest-digest" });
  assert.deepEqual(f.requested, ["battle-hud/battle-hud.json"]);
  const missing = opts(fixture(), () => ({ body: null }));
  assert.deepEqual(await loadOriginalBattleHud(missing.options), { state: "unavailable", reason: "manifest-missing" });
});

test("even separately pinned raw manifests must have exact source identity, layout and closed asset registrations", async () => {
  for (const [mutate, reason] of [
    [(m) => { m.source.binarySymbol = 227; }, "manifest-identity"],
    [(m) => { m.source.battleUiSha256 = "0".repeat(64); }, "manifest-identity"],
    [(m) => { m.layout.health.anchors[0].x += 1; }, "hud-layout"],
    [(m) => { m.layout.timer.digits.reverse(); }, "hud-layout"],
    [(m) => { m.assets.pop(); }, "asset-allowlist"],
    [(m) => { [m.assets[0], m.assets[1]] = [m.assets[1], m.assets[0]]; }, "asset-allowlist"],
    [(m) => { m.assets[1].file = "../hp-track.png"; }, "asset-allowlist"],
    [(m) => { m.assets[1].file = "https://outside.test/hp-border.png"; }, "asset-allowlist"],
    [(m) => { m.assets[1].width++; }, "asset-size"],
    [(m) => { m.assets[1].byteLength = 0; }, "asset-size"],
    [(m) => { m.assets[1].symbol = 103; }, "asset-registration"],
    [(m) => { m.assets[1].boundsTwips[0] = 1; }, "asset-registration"],
    [(m) => { m.assets[1].origin.x = -1; }, "asset-registration"],
    [(m) => { m.assets[59].member = "assets/face/sakura_m.png"; }, "asset-registration"],
  ]) {
    const bundle = fixture();
    mutate(bundle.manifest);
    const f = opts(bundle);
    assert.deepEqual(await loadOriginalBattleHud(f.options), { state: "rejected", reason });
    assert.deepEqual(f.requested, ["battle-hud/battle-hud.json"]);
  }
});

test("optional-looking final portrait is still essential: exact digest or HTTP failure discards all images", async () => {
  const changed = pngHeader(102, 63);
  for (const [update, state, reason] of [
    [{ body: null }, "unavailable", "asset-missing"],
    [{ body: changed }, "rejected", "asset-digest"],
    [{ redirected: true }, "rejected", "asset-origin"],
    [{ url: baseURL + "battle-hud/other.png" }, "rejected", "asset-origin"],
    [{ mime: "text/html" }, "rejected", "asset-type"],
    [{ body: Uint8Array.of(0) }, "rejected", "asset-size"],
  ]) {
    const f = opts(fixture(), (path) => path.endsWith("/portrait-naruto.png") ? update : {});
    const result = await loadOriginalBattleHud(f.options);
    assert.deepEqual(result, { state, reason });
    assert.equal(result.images, undefined);
    assert.equal(f.closed.length, 59);
    assert.deepEqual(f.closed, f.decoded);
  }
});

test("matching digest cannot excuse wrong PNG intrinsic header or actual decoder dimensions", async () => {
  const bundle = fixture();
  const bytes = pngHeader(268, 20);
  bundle.files.set("battle-hud/hp-track.png", bytes);
  bundle.manifest.assets[0].sha256 = sha(bytes);
  const f = opts(bundle);
  assert.deepEqual(await loadOriginalBattleHud(f.options), { state: "rejected", reason: "png-header" });
  assert.deepEqual(f.decoded, []);
  const g = opts();
  const decode = g.options.decodeImage;
  g.options.decodeImage = async (data, id) => Object.assign(await decode(data, id), { naturalHeight: 20 });
  assert.deepEqual(await loadOriginalBattleHud(g.options), { state: "rejected", reason: "decoded-size" });
  assert.deepEqual(g.closed, ["hp-track"]);
});
