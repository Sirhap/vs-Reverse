// Playable original grounded J1 KO: real start and 25 separate physical attacks,
// from stock 1000 HP, never a zero-HP seed, teleport or game state injection.
// BVN_PREVIEW_URL=http://127.0.0.1:8765/html5/ CHROMIUM_PATH=/path/to/chromium \
//   node play/html5/tests/stock-local-ground-j-ko.browser.mjs
// BVN_KO_VIEWPORT=desktop|portrait|landscape (default landscape).
// BVN_KO_NONLETHAL_TRIAL=1 runs the first 24 real attacks (target still at 40).
// BVN_KO_SCREENSHOT_DIR retains a real card image only after a complete KO.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";

const rawUrl = process.argv.slice(2).find(arg => arg !== "--") || process.env.BVN_PREVIEW_URL;
if (!rawUrl) throw new Error("Set BVN_PREVIEW_URL to the signed local playable KO preview.");
const target = new URL(rawUrl);
assert(["http:", "https:"].includes(target.protocol) && !target.username && !target.password && !target.hash,
  "Preview URL must be HTTP(S) with no embedded credentials or fragment.");
for (const [key, value] of [["mode", "local-duel"], ["opening", "original"], ["result", "original"], ["ko", "original"]]) {
  const found = target.searchParams.getAll(key);
  assert(!found.length || (found.length === 1 && found[0] === value), "Unexpected " + key + " query.");
  target.searchParams.set(key, value);
}
const trial = process.env.BVN_KO_NONLETHAL_TRIAL === "1";
if (trial) target.searchParams.delete("ko"); // A baseline recovery rehearsal never elects the signed lethal route.
const shotDir = process.env.BVN_KO_SCREENSHOT_DIR ? resolve(process.env.BVN_KO_SCREENSHOT_DIR) : null;
assert(!trial || !shotDir, "A surviving nonlethal trial cannot output a KO capture.");
const timeout = Number(process.env.BVN_KO_TIMEOUT_MS || "300000");
assert(Number.isInteger(timeout) && timeout >= 1000 && timeout <= 600000, "Invalid KO build/test deadline.");
const profile = process.env.BVN_KO_VIEWPORT || "landscape";
const profiles = {
  desktop: { width: 1280, height: 900, mobile: false },
  portrait: { width: 390, height: 844, mobile: true },
  landscape: { width: 844, height: 390, mobile: true },
};
assert(Object.hasOwn(profiles, profile), "Unsupported KO viewport.");
const { width, height, mobile } = profiles[profile];
const { chromium } = createRequire(import.meta.url)("playwright");
const startHp = 1000, damage = 40, expectedAttacks = trial ? 24 : 25;
const near = (a, b, label) => assert(Math.abs(a - b) < 1e-6, label + ": " + a + " !== " + b);
const sha = bytes => createHash("sha256").update(bytes).digest("hex");

function allowedRequest(raw) {
  try {
    const m = new URL(raw);
    return m.origin === target.origin && !/(?:\.(?:swf|spl)(?:\/|$)|ruffle|swfobject|shockwave)/i.test(decodeURIComponent(m.pathname));
  } catch { return false; }
}

async function observeCanvas(page) {
  await page.addInitScript(() => {
    let layer = [];
    const p = CanvasRenderingContext2D.prototype;
    const clear = Object.getOwnPropertyDescriptor(p, "clearRect");
    const draw = Object.getOwnPropertyDescriptor(p, "drawImage");
    Object.defineProperty(p, "clearRect", {
      ...clear,
      value(...args) {
        const result = Reflect.apply(clear.value, this, args);
        if (this.canvas.id === "duel" && args[0] === 0 && args[1] === 0
          && args[2] === this.canvas.width && args[3] === this.canvas.height) layer = [];
        return result;
      },
    });
    Object.defineProperty(p, "drawImage", {
      ...draw,
      value(image, ...args) {
        const result = Reflect.apply(draw.value, this, [image, ...args]);
        if (this.canvas.id === "duel" && layer.length < 2000) {
          const w = image?.naturalWidth ?? image?.width, h = image?.naturalHeight ?? image?.height;
          layer.push([w, h, ...(args.length === 8 ? args.slice(0, 4) : [0, 0, w, h])]);
        }
        return result;
      },
    });
    Object.defineProperty(window, "__bvnKoActualDraws", { configurable: false, get: () => layer.map(r => [...r]) });
  });
}

async function read(page) {
  const e = await page.evaluate(() => {
    const v = window.bvnLocalDuelEvidence;
    if (!v) return null;
    const p = Object.getOwnPropertyDescriptor(window, "bvnLocalDuelEvidence");
    const latest = v.rows?.slice(-128) ?? [];
    const frozen = value => !value || typeof value !== "object"
      || (Object.isFrozen(value) && Object.values(value).every(frozen));
    return { scope: v.scope, mode: v.mode, scene: v.scene, hud: v.hud, capabilities: v.capabilities, ko: v.ko,
      rows: latest, immutable: p?.configurable === false && (p.writable === false || (typeof p.get === "function" && !p.set))
        && Object.isFrozen(v) && Object.isFrozen(v.rows) && latest.every(frozen) && frozen(v.ko) };
  });
  if (!e) return null;
  assert(e.immutable && e.mode === 21 && e.scene === "xianshi" && e.scope === "stock-local-duel",
    "Expected immutable source local-mode evidence.");
  assert(e.hud?.verified && e.hud.source === "BVN 3.3", "Missing signed original battle HUD.");
  assert(e.capabilities?.p1?.includes("ground-j1") && e.capabilities.p1.includes("walk"),
    "This playable match does not admit authentic P1 walk/J1.");
  for (const [i, r] of e.rows.entries()) {
    assert(Number.isSafeInteger(r.tick) && r.tick >= 0, "Missing actual source world tick.");
    if (i) assert.equal(r.tick, e.rows[i - 1].tick + 1, "Missing or duplicated actual world steps.");
    assert.equal(r.p1?.id, "ichigo");
    assert.equal(r.p2?.id, "naruto");
    assert(Array.isArray(r.contacts), "Missing opposing contacts trace.");
    for (const actor of [r.p1, r.p2]) {
      assert([actor.x, actor.y, actor.hp, actor.frame].every(Number.isFinite), "Bad source fighter snapshot.");
      assert(actor.facing === 1 || actor.facing === -1, "Missing original facing.");
      assert(typeof actor.inAir === "boolean" && typeof actor.j === "boolean", "Missing actual move or J state.");
      if (!trial && e.capabilities?.ko?.includes?.("normal-ground-j"))
        assert(typeof actor.alive === "boolean" && Number.isInteger(actor.hitGap),
        "Signed KO trace lacks original actor alive / receive gap state.");
    }
  }
  return e;
}

function crop(d) {
  assert([d.atlasWidth, d.atlasHeight, d.sw, d.sh].every(n => Number.isInteger(n) && n > 0), "Invalid original KO crop dimensions.");
  assert(Number.isInteger(d.sx) && Number.isInteger(d.sy) && d.sx >= 0 && d.sy >= 0
    && d.sx + d.sw <= d.atlasWidth && d.sy + d.sh <= d.atlasHeight, "Invalid original KO crop.");
  return [d.atlasWidth, d.atlasHeight, d.sx, d.sy, d.sw, d.sh].join(",");
}

function contactProof(row, hpBefore, lethal) {
  assert.equal(row.contacts.length, 1, "Trades or concurrent unrelated contacts are outside the normal-J1 KO lane.");
  const c = row.contacts[0];
  assert.deepEqual([c.attacker, c.target, c.id, c.kind], ["p1", "p2", "k1", lethal ? "ko" : "hit"]);
  assert([131, 132].includes(c.sourceFrame) && c.sourceFrame === row.p1.frame, "Damage outside original P1 J1 F131–132.");
  assert.equal(c.rawDamage ?? c.hitVO?.power, damage, "Original neutral grounded J1 has raw power 40.");
  assert.deepEqual([c.hpBefore, c.hpAfter, row.p2.hp], [hpBefore, hpBefore - damage, hpBefore - damage],
    "Unexpected actual raw HP change.");
  assert(row.p1.hp === startHp && !row.p2.inAir && c.hitRect?.width > 0 && c.hitRect.height > 0,
    "KO proof must come from an original positive overlap against grounded Naruto, without trades.");
  return { tick: row.tick, frame: c.sourceFrame, kind: c.kind, hpBefore: c.hpBefore, hpAfter: c.hpAfter,
    gapAtContact: c.gapBefore ?? null, distance: Math.abs(row.p2.x - row.p1.x) };
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
let report, image;
try {
  const context = await browser.newContext({
    viewport: { width, height }, screen: { width, height }, isMobile: mobile, hasTouch: mobile,
    deviceScaleFactor: 1, serviceWorkers: "block", acceptDownloads: false,
  });
  const problems = new Set();
  await context.route("**/*", r => allowedRequest(r.request().url()) ? r.continue() : r.abort("blockedbyclient"));
  const page = await context.newPage();
  if (!trial) await observeCanvas(page);
  page.on("request", r => { if (!allowedRequest(r.url())) problems.add("Flash/Ruffle or off-origin request"); });
  page.on("response", r => {
    if (r.status() >= 400 && new URL(r.url()).pathname !== "/favicon.ico") problems.add("HTTP " + r.status() + " " + new URL(r.url()).pathname);
    if (/(?:shockwave-flash|futuresplash)/i.test(r.headers()["content-type"] || "")) problems.add("Flash response MIME");
  });
  page.on("pageerror", e => problems.add("Unhandled page error: " + e.message));
  page.on("websocket", () => problems.add("Unexpected WebSocket"));

  const fake = Date.UTC(2026, 0, 1);
  await page.clock.install({ time: fake });
  await page.clock.pauseAt(fake + 1000);
  assert((await page.goto(target.toString(), { waitUntil: "load", timeout: 20000 }))?.ok(), "Native KO preview navigation failed.");
  const deadline = performance.now() + timeout;
  const observed = new Map();
  let virtual = 0, chronology = null, lastReady = null;
  async function sample() {
    const e = await read(page);
    if (e) {
      for (const row of e.rows) observed.set(row.tick, row);
      lastReady = e;
    }
    return e;
  }
  async function advance(ms) {
    if (performance.now() >= deadline) throw new Error("The browser's real wall budget elapsed during the playable KO proof.");
    virtual += ms;
    assert(virtual < 69000, "The KO route did not finish within one natural local battle clock plus its presentation.");
    await page.clock.runFor(ms); // executes callbacks; never fake-fastForward or a game-state write
    return sample();
  }
  async function until(test, step, label, { walls } = {}) {
    let e = await sample();
    const initially = e?.rows.at(-1)?.tick ?? 0;
    while (!e || !test(e)) {
      if (walls && e?.rows.at(-1)?.tick - initially > walls) {
        throw new Error(label + " did not occur after " + walls + " actual world walls: " + JSON.stringify(e.rows.slice(-8).map(r => ({
          tick: r.tick, p1: [r.p1.x, r.p1.y, r.p1.frame, r.p1.j, r.p1.admitted],
          p2: [r.p2.x, r.p2.y, r.p2.frame, r.p2.hp], clock: r.clockTime, phase: r.gamePhase, ko: r.ko,
        }))));
      }
      if (e?.rows.at(-1)?.clockTime === 0) throw new Error(label + ": the original clock reached TIME OVER, not a grounded J KO.");
      e = await advance(step);
    }
    return e;
  }

  const ready = page.locator("[data-round-start]:visible");
  const loadingEnd = performance.now() + Math.min(15000, timeout);
  while (!(await ready.isVisible()) && performance.now() < loadingEnd) {
    await page.clock.runFor(16);
    await delay(5);
  }
  assert(await ready.isVisible(), "The actual signed KO route did not expose its trusted start gesture.");
  const standby = await sample();
  if (!trial) assert(standby?.ko?.verified === true && standby?.capabilities?.ko?.includes?.("normal-ground-j"),
    "Signed grounded J KO capability is absent; refusing to test the dormant baseline.");
  const surface = await page.evaluate(() => ({
    viewport: [innerWidth, innerHeight], touch: navigator.maxTouchPoints > 0,
    native: document.querySelector("#duel")?.dataset.renderer === "native-html5",
    plugin: Boolean(document.querySelector("object,embed,applet")) || Boolean(window.RufflePlayer || window.swfobject),
  }));
  assert.deepEqual(surface.viewport, [width, height]);
  assert(surface.native && !surface.plugin && surface.touch === mobile, "Not the intended signed native viewport.");

  const cdp = mobile ? await context.newCDPSession(page) : null;
  async function point(locator) {
    const b = await locator.boundingBox();
    assert(b && b.width >= 30 && b.height >= 30, "Missing physical stage/touch control.");
    const x = Math.round(b.x + b.width / 2), y = Math.round(b.y + b.height / 2);
    assert(x >= 0 && x < width && y >= 0 && y < height, "Clipped physical button.");
    return { x, y };
  }
  async function touchDown(locator, id) {
    const p = await point(locator);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ id, ...p }] });
  }
  const touchUp = () => cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  if (mobile) {
    await touchDown(ready, 1);
    await touchUp();
  } else {
    const p = await point(ready);
    await page.mouse.click(p.x, p.y);
  }

  const keyCodes = { a: "KeyA", d: "KeyD", j: "KeyJ" };
  let held = null, nextPointer = 2;
  async function down(key) {
    assert(held === null, "Already holding an unrelated P1 input.");
    held = key;
    if (mobile) await touchDown(page.locator('[data-key="' + keyCodes[key] + '"]:visible'), nextPointer++);
    else await page.keyboard.down(key);
  }
  async function up() {
    if (held === null) return;
    const key = held;
    held = null;
    if (mobile) await touchUp();
    else await page.keyboard.up(key);
  }

  const active = await until(e => e.rows.some(r => r.opening?.actionEnabled && r.clockTime === 60),
    100, "Original round never opened");
  const opened = active.rows.find(r => r.opening?.actionEnabled && r.clockTime === 60);
  assert.deepEqual([opened.p1.hp, opened.p2.hp, opened.round], [1000, 1000, 1], "Not an untouched stock playable match.");
  assert.deepEqual([opened.p1.j, opened.p2.j, opened.contacts.length], [false, false, 0], "Unexpected initial attack.");
  const neutral = r => r.p1.frame === 1 && r.p2.frame === 1 && r.p1.actionState === 0 && r.p2.actionState === 0
    && !r.frozen && !r.p1.inAir && !r.p2.inAir && !r.p1.j && !r.p1.left && !r.p1.right;
  const gap = r => r.p2.x - r.p1.x;
  const safe = r => gap(r) >= 22 && gap(r) <= 47 && r.p1.facing === 1 && r.p2.facing === -1;

  async function pursue() {
    let current = (await until(e => neutral(e.rows.at(-1)), 40, "Both actors did not reach a real idle/grounded gate",
      { walls: 96 })).rows.at(-1);
    if (gap(current) > 90) {
      try {
        await down("d");
        await until(e => gap(e.rows.at(-1)) <= 90, 160, "Physical P1 pursuit failed to close distance", { walls: 180 });
      } finally { await up(); }
      current = (await until(e => neutral(e.rows.at(-1)), 24, "P1 did not stop after pursuit", { walls: 30 })).rows.at(-1);
    }
    for (let i = 0; !safe(current) && i < 16; ++i) {
      const dir = gap(current) < 22 ? "a" : "d";
      try {
        await down(dir);
        await advance(gap(current) > 57 ? 92 : 35);
      } finally { await up(); }
      current = (await until(e => neutral(e.rows.at(-1)), 24, "Physical range correction did not settle",
        { walls: 30 })).rows.at(-1);
    }
    assert(safe(current), "Actual P1 could not pursue the target into the conservative source range: " + JSON.stringify({
      gap: gap(current), x: [current.p1.x, current.p2.x], facing: [current.p1.facing, current.p2.facing],
    }));
    near(current.p1.y, 570, "Attacker main-floor Y");
    near(current.p2.y, 570, "Target main-floor Y");
    return current;
  }

  const hits = [];
  for (let i = 0; i < expectedAttacks; ++i) {
    const expectedBefore = startHp - damage * i;
    const before = await pursue();
    assert.deepEqual([before.p1.hp, before.p2.hp, before.round], [startHp, expectedBefore, 1],
      "HP/round changed without this forthcoming physical input.");
    let admission;
    try {
      await down("j");
      const saw = e => e.rows.find(r => r.tick > before.tick && r.p1.j && r.p1.admitted === 127);
      admission = saw(await until(saw, 8, "Physical J did not reach original F127", { walls: 12 }));
    } finally {
      await up(); // Do not allow a source-authorized held F135 to chain K2.
    }
    const lethal = !trial && i === expectedAttacks - 1;
    const sawContact = e => e.rows.find(r => r.tick >= admission.tick && r.contacts.length > 0);
    const row = sawContact(await until(sawContact, 20, "Actual grounded P1 J1 failed to hit at iteration " + (i + 1),
      { walls: 26 }));
    hits.push(contactProof(row, expectedBefore, lethal));
    assert(!row.p1.j && !row.p2.j && row.clockTime > 0, "No held-K2 shortcut or timer-zero pseudo-KO.");
    if (lethal) chronology = row;

    if (i % 5 === 4 || lethal) process.stderr.write(
      "Physical J1 hit " + (i + 1) + ": HP " + row.p2.hp + ", original clock " + row.clockTime + ", tick " + row.tick + "\n");
  }

  if (trial) {
    const living = (await until(e => neutral(e.rows.at(-1)), 36, "Nonlethal Naruto did not recover", { walls: 96 })).rows.at(-1);
    assert.deepEqual([living.p1.hp, living.p2.hp, living.round], [1000, 40, 1]);
    assert(living.clockTime > 0 && !living.ko, "A nonlethal trial unexpectedly became KO/TIME OVER.");
    report = { result: "pass-nonlethal-only", profile, viewport: [width, height], physicalHits: hits.length,
      hp: [1000, 40], clockTime: living.clockTime, hits };
  } else {
    assert(chronology && chronology.p2.hp === 0 && chronology.p2.alive === false
      && chronology.p1.alive === true, "Real grounded lethal J did not dispatch a native death and retain the winner.");
    assert.equal(chronology.gamePhase, "ko-result", "Fatal contact did not move into the native KO phase.");
    assert(chronology.ko?.cause === "ko" && chronology.ko.impactTick === chronology.tick
      && chronology.ko.uiPhase === "delay" && chronology.ko.phase === "beaten",
    "Missing native KO result cause/impact receipt, not merely a zero HP number.");
    assert.equal(chronology.ko.seat, 2, "The original KO focus must identify the Naruto loser seat.");
    assert.deepEqual([chronology.p2.actionState, chronology.p2.frame], [21, 1033],
      "Grounded lethal P1 J must begin Naruto's original earned hurt pose.");

    const firstCard = await until(e => e.rows.some(r => r.tick >= chronology.tick && r.ko?.sourceFrame === 145)
      && e.ko?.draw?.frame === 145, 8, "Original ordinary KO card F145 missing", { walls: 76 });
    const card = firstCard.rows.find(r => r.tick >= chronology.tick && r.ko?.sourceFrame === 145);
    assert(card.tick > chronology.tick + 26 && card.tick < chronology.tick + 35,
      "Normal KO card did not respect the signed separate 500ms source delay.");
    const actualCrop = crop(firstCard.ko.draw);
    const drawKeys = await page.evaluate(() => window.__bvnKoActualDraws.map(r => r.join(",")));
    assert(drawKeys.includes(actualCrop), "Claimed signed normal KO crop did not actually draw to the battle Canvas.");
    assert.equal(firstCard.hud.p2Hp, 0, "Original HUD did not display the committed raw-zero KO.");
    if (shotDir) {
      const photoFrame = 155;
      const at = await until(e => e.ko?.draw?.frame === photoFrame, 8,
        "Visible original KO card F155 missing from the actual KO", { walls: 30 });
      const photoKeys = await page.evaluate(() => window.__bvnKoActualDraws.map(r => r.join(",")));
      assert(photoKeys.includes(crop(at.ko.draw)) && at.hud.p2Hp === 0, "No physical signed KO card/HUD paint for screenshot.");
      const png = await page.screenshot({ animations: "disabled", fullPage: false, timeout: 20000 });
      const recheck = await sample();
      assert(recheck.ko?.draw?.frame === photoFrame, "KO card screenshot left its actual signed paint.");
      image = { png, sha256: sha(png), frame: photoFrame, tick: at.rows.at(-1).tick };
    }

    await until(e => e.rows.some(r => r.tick > card.tick && r.ko?.sourceFrame === 190),
      44, "Original F190 KO thaw/callback missing", { walls: 128 });
    const finished = await until(e => e.rows.some(r => r.tick > card.tick && r.p2.actionState === 30 && r.p2.frame === 1070),
      32, "Original grounded Naruto bounce/down/dead sequence missing", { walls: 100 });
    const post = [...observed.values()].filter(r => r.tick >= chronology.tick).sort((a, b) => a.tick - b.tick);
    const thaw = post.find(r => r.ko?.sourceFrame === 190);
    const bounce = post.find(r => r.tick >= thaw.tick && r.p2.frame === 1061);
    const downPose = post.find(r => r.tick > (bounce?.tick ?? Infinity) && r.p2.frame === 1070 && r.p2.actionState === 23);
    const dead = finished.rows.find(r => r.tick > (downPose?.tick ?? Infinity) && r.p2.frame === 1070 && r.p2.actionState === 30);
    assert(bounce && downPose && dead, "Missing signed normal grounded Naruto F1061 → F1070 → dead timeline.");
    assert(post.every(r => r.clockTime === chronology.clockTime && r.p2.hp === 0 && r.p2.frame !== 1228),
      "Survivor recovery, result time loss or unsupported lose pose entered grounded KO.");
    report = { result: "pass", profile, viewport: [width, height], physicalHits: hits.length,
      hp: [1000, 0], stoppedClock: chronology.clockTime, hits,
      actualKo: { impactTick: chronology.tick, sourceFrame: chronology.p1.frame, hurtEntry: chronology.p2.frame,
        cardTick: card.tick, thawTick: thaw.tick, bounceTick: bounce.tick, downTick: downPose.tick, deadTick: dead.tick } };
  }

  const ledger = [...observed.values()].sort((a, b) => a.tick - b.tick);
  for (let i = 1; i < ledger.length; i++) assert.equal(ledger[i].tick, ledger[i - 1].tick + 1, "Missing measured world rows at pursuit/attack boundaries.");
  const physicalEntries = ledger.filter(r => r.p1.admitted === 127);
  assert.equal(physicalEntries.length, expectedAttacks, "The measured match contained excess attacks or reset its source ledger.");
  assert(physicalEntries.every(r => r.p1.j), "A purported J1 did not come from held physical J on its admission wall.");
  assert.equal(ledger.flatMap(r => r.contacts).length, expectedAttacks, "Extra/uncontrolled HP receipts occurred.");
  assert(ledger.every(r => r.p1.hp === 1000 && !r.p2.j && !r.p2.s && !r.p2.k && !r.p2.left && !r.p2.right
    && r.p1.admitted !== 144), "Unexpected second-player input, trade, or automatic held J2.");
  assert.deepEqual([...problems], [], "Native KO preview made prohibited/failed resource requests or hit a page error.");
  await context.close();
} finally {
  await browser.close();
}

if (shotDir) {
  assert(image && report.result === "pass", "No authentic fully accepted KO capture.");
  await mkdir(shotDir, { recursive: true });
  const out = await mkdtemp(resolve(shotDir, "bvn33-playable-ground-j-ko-"));
  try {
    const { png, ...e } = image;
    await writeFile(resolve(out, "ko.png"), png, { flag: "wx" });
    report.captureDirectory = out;
    report.screenshot = e;
    await writeFile(resolve(out, "evidence.json"), JSON.stringify(report, null, 2) + "\n", { flag: "wx" });
  } catch (error) {
    await rm(out, { force: true, recursive: true });
    throw error;
  }
}
console.log(JSON.stringify({ ...report, clock: "actual Chromium scheduling stepped; no game-state mutation" }, null, 2));
