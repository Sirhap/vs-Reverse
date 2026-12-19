// Requires verified j-chain preview, Chromium and Playwright.
// BVN_PREVIEW_URL=http://127.0.0.1:8765/html5/?mode=j-chain \
// CHROMIUM_PATH=/path/to/chromium node play/html5/tests/stock-j-chain.browser.mjs
// Set BVN_REQUIRE_SECOND_J_CONTACT=1 to require actual K2 damage as well as
// authoring. Optional BVN_J_CHAIN_SCREENSHOT_DIR captures only true K2 contact.
// Use BVN_J_CHAIN_SCENARIO=guard (or all) for genuine held Naruto S + Ichigo J.
// Optionally set BVN_J_GUARD_SCREENSHOT_DIR for verified normal block captures.
// BVN_REQUIRE_GUARD_FX=1 also checks actual original #571 painting and
// native WebAudio source starts #73 then #14, without changing their output.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";

const rawUrl = process.argv.slice(2).find(arg => arg !== "--") || process.env.BVN_PREVIEW_URL;
if (!rawUrl) throw new Error("Set BVN_PREVIEW_URL to the verified native chain preview URL.");
const target = new URL(rawUrl);
assert(["http:", "https:"].includes(target.protocol) && !target.username && !target.password && !target.hash,
  "The preview URL must be HTTP(S) with no embedded credentials or fragment.");
const modes = target.searchParams.getAll("mode");
assert(modes.length === 0 || (modes.length === 1 && modes[0] === "j-chain"), "The preview must use mode=j-chain.");
target.searchParams.set("mode", "j-chain");
const strictContact = process.env.BVN_REQUIRE_SECOND_J_CONTACT === "1";
const shotDir = process.env.BVN_J_CHAIN_SCREENSHOT_DIR ? resolve(process.env.BVN_J_CHAIN_SCREENSHOT_DIR) : null;
assert(!shotDir || strictContact, "K2 contact screenshots require BVN_REQUIRE_SECOND_J_CONTACT=1.");
const exerciseMode = process.env.BVN_J_CHAIN_SCENARIO || "chain";
assert(["chain", "guard", "all"].includes(exerciseMode), "Unknown j-chain test scenario.");
const guardShotDir = process.env.BVN_J_GUARD_SCREENSHOT_DIR ? resolve(process.env.BVN_J_GUARD_SCREENSHOT_DIR) : null;
const requireGuardFx = process.env.BVN_REQUIRE_GUARD_FX === "1";
assert(!(guardShotDir || requireGuardFx) || exerciseMode !== "chain",
  "Guard captures or FX assertions require BVN_J_CHAIN_SCENARIO=guard or all.");
assert(!shotDir || exerciseMode !== "guard", "K2 captures require a chain exercise.");
const timeout = Number(process.env.BVN_PREVIEW_TIMEOUT_MS || "10000");
assert(Number.isInteger(timeout) && timeout >= 1000 && timeout <= 120000, "Invalid preview timeout.");
const { chromium } = createRequire(import.meta.url)("playwright");

const F = Object.freeze({
  idle: 1, j1: 127, j1Active: 131, j1ActiveEnd: 132, beforeGrant: 133,
  j1Grant: 135, j1End: 138, j2: 144, j2Active: 148, j2ActiveEnd: 149, j2End: 161,
  guardStart: 1015, guardStable: 1018, guardRecover: 1021, hurtStart: 1033, hurtHold: 1040,
});
const profiles = [
  { name: "desktop-keyboard", width: 1280, height: 900, mobile: false },
  { name: "portrait-touch", width: 390, height: 844, mobile: true },
  { name: "landscape-touch", width: 844, height: 390, mobile: true },
];
const near = (actual, expected, context) => assert(Math.abs(actual - expected) <= 1e-6,
  context + ": " + actual + " !== " + expected);
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");

function sourceRequest(raw) {
  try {
    const url = new URL(raw);
    return url.origin === target.origin && !/(?:\.(?:swf|spl)(?:\/|$)|ruffle|swfobject|shockwave)/i.test(decodeURIComponent(url.pathname));
  } catch {
    return false;
  }
}

async function readRows(page, scenario) {
  const witness = await page.evaluate(() => {
    const state = window.bvnJChainEvidence;
    if (!state) return null;
    const d = Object.getOwnPropertyDescriptor(window, "bvnJChainEvidence");
    return {
      scope: state.scope, scenario: state.scenario, actor: state.actor, target: state.target, rows: state.rows,
      readOnly: d?.configurable === false && (d.writable === false || (typeof d.get === "function" && !d.set)),
      frozen: Object.isFrozen(state) && Array.isArray(state.rows) && Object.isFrozen(state.rows)
        && state.rows.every(r => Object.isFrozen(r) && (!r.contact
          || (Object.isFrozen(r.contact) && (!r.contact.hitRect || Object.isFrozen(r.contact.hitRect))))),
    };
  });
  if (!witness) return null;
  assert.equal(witness.scope, "stock-first-second-j");
  assert.equal(witness.actor, "ichigo");
  assert.equal(witness.target, "naruto");
  assert.equal(witness.scenario, scenario, "The preview gave evidence for a different scenario.");
  assert(witness.readOnly && witness.frozen && witness.rows.length <= 480, "Expected a bounded immutable witness.");
  const { rows } = witness;
  for (const [i, row] of rows.entries()) {
    assert(Number.isSafeInteger(row.tick) && row.tick >= 0, "Invalid world tick.");
    if (i) assert.equal(row.tick, rows[i - 1].tick + 1, "Missing or repeated world steps.");
    for (const key of ["animation", "j", "s", "frozen"]) assert.equal(typeof row[key], "boolean", "Missing " + key + " witness.");
    assert([row.attackerFrame, row.targetFrame].every(n => Number.isInteger(n) && n > 0), "Invalid source frame.");
    assert([row.attackerX, row.attackerY, row.targetX, row.targetY].every(Number.isFinite), "Invalid actor coordinate.");
    assert(Number.isInteger(row.targetHp) && row.targetHp > 0 && row.targetHp <= 1000, "Invalid target raw HP.");
    assert([null, F.j1, F.j2].includes(row.admitted), "Unexpected or unsupported J admission.");
    assert([null, "砍1", "砍2", "砍3"].includes(row.grant), "Invalid source J grant.");
    if (row.targetHitGap !== undefined) assert(Number.isInteger(row.targetHitGap) && row.targetHitGap >= 0,
      "Invalid target receive-hit gap.");
    if (scenario === "guard") {
      assert(Number.isFinite(row.targetEnergy) && row.targetEnergy >= 0 && row.targetEnergy <= 100,
        "Invalid target energy witness.");
      assert.equal(typeof row.targetGuardActive, "boolean", "Missing actual source guard activation.");
      assert(Number.isInteger(row.targetActionState), "Missing target action state.");
    }
    if (row.contact !== null) {
      assert(row.contact && typeof row.contact === "object", "Invalid contact witness.");
      if (row.contact.hitRect) assert(["x", "y", "width", "height"].every(k => Number.isFinite(row.contact.hitRect[k])),
        "Non-finite contact bounds.");
    }
  }
  return rows;
}

async function pump(page, scenario, test, label) {
  const deadline = performance.now() + timeout;
  do {
    const rows = await readRows(page, scenario);
    if (rows && test(rows)) return rows;
    // The browser scheduling clock is stepped, but the only gameplay input
    // comes from a real browser keyboard event or Chromium CDP touch.
    await page.clock.runFor(8);
    await delay(4);
  } while (performance.now() < deadline);
  throw new Error(label + ": no matching verified chain trace.");
}

function inputAdapter(page, cdp, profile) {
  const { name, width, height, mobile } = profile;
  const held = new Map();
  let nextId = 1;
  return {
    async down(letter) {
      const key = letter.toLowerCase();
      assert(!held.has(key), name + ": test input already held.");
      if (!mobile) {
        held.set(key, null);
        return page.keyboard.down(key);
      }
      const control = page.locator('[data-key="Key' + letter.toUpperCase() + '"]:visible');
      const box = await control.boundingBox({ timeout });
      assert(box && box.width >= 36 && box.height >= 36, name + ": missing or undersized " + letter + " touch control.");
      const x = Math.round(box.x + box.width / 2), y = Math.round(box.y + box.height / 2);
      assert(x > 0 && x < width && y > 0 && y < height, name + ": touch control outside viewport.");
      held.set(key, { id: nextId++, x, y, radiusX: 5, radiusY: 5 });
      return cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [...held.values()] });
    },
    async up() {
      if (!held.size) return;
      try {
        if (mobile) await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
        else for (const key of [...held.keys()].reverse()) await page.keyboard.up(key);
      } finally {
        held.clear();
      }
    },
  };
}

async function observeGuardRenderAndSound(page) {
  await page.addInitScript(() => {
    const draws = [], audio = [];
    const draw = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, "drawImage");
    const start = Object.getOwnPropertyDescriptor(AudioBufferSourceNode.prototype, "start");
    Object.defineProperty(CanvasRenderingContext2D.prototype, "drawImage", {
      ...draw,
      value(image, ...args) {
        const result = Reflect.apply(draw.value, this, [image, ...args]);
        const atlas = image?.width === 52 && image?.height === 462 ? 571
          : image?.width === 116 && image?.height === 605 ? 519 : null;
        if (this.canvas.id === "duel" && atlas && args.length === 8) {
          const t = this.getTransform();
          draws.push({ atlas, args, blend: this.globalCompositeOperation, a: t.a, b: t.b, c: t.c, d: t.d });
        }
        return result;
      },
    });
    Object.defineProperty(AudioBufferSourceNode.prototype, "start", {
      ...start,
      value(...args) {
        const result = Reflect.apply(start.value, this, args);
        const buffer = this.buffer;
        audio.push({
          sampleRate: buffer?.sampleRate ?? null, samples: buffer?.length ?? null,
          channels: buffer?.numberOfChannels ?? null, state: this.context.state,
        });
        return result;
      },
    });
    Object.defineProperty(window, "__bvnGuardBrowserObservation", {
      configurable: false, get: () => ({ draws: [...draws], audio: [...audio] }),
    });
  });
}

const getGuardMedia = page => page.evaluate(() => window.__bvnGuardBrowserObservation);

function verifyGuardFirstDraw(draws, label) {
  assert(draws.length > 0, label + ": #571 marked but not actually drawn to the verified canvas.");
  const d = draws[0];
  assert.equal(d.atlas, 571, label + ": ordinary guard did not use original #571.");
  assert.deepEqual(d.args, [1, 1, 35, 86, -18.799601745605468, -41.498043823242185, 35, 86],
    label + ": actual guard draw did not start at the canonical F1 crop.");
  assert.equal(d.blend, "lighter", label + ": original guard effect did not use additive blending.");
  assert(d.a > 0 && d.d > 0, label + ": front-facing eastward effect did not match the attacker.");
  near(d.b, 0, label + " original guard rotation B");
  near(d.c, 0, label + " original guard rotation C");
}

async function verifyGuardFx(page, rows, contact, label) {
  const start = rows.findIndex(r => r.tick === contact.tick);
  assert(rows.slice(0, start).every(r => r.fx === null), label + ": guard effect appeared before block contact.");
  let age = 0;
  for (const row of rows.slice(start)) {
    if (row.tick > contact.tick && row.animation) age++;
    assert.deepEqual(row.fx, age <= 8 ? { source: 571, frame: Math.max(1, age), rotation: 0 } : null,
      label + ": wrong original #571 F1–F8/retirement at tick " + row.tick);
  }
  assert(age > 8, label + ": did not observe retirement of guard effect.");
  const expected = [
    { sampleRate: 44100, samples: 8064, channels: 1, state: "running" },
    { sampleRate: 22050, samples: 13824, channels: 1, state: "running" },
  ];
  const deadline = performance.now() + Math.min(2500, timeout);
  let observed;
  do {
    observed = await getGuardMedia(page);
    if (observed.audio.length >= expected.length) break;
    await delay(25); // Chromium audio scheduling remains real while world time is stepped.
  } while (performance.now() < deadline);
  assert.deepEqual(observed.audio, expected, label + ": expected actual running #73 and #14 starts only, never #27.");
  verifyGuardFirstDraw(observed.draws, label);
  assert(observed.draws.every(d => d.atlas === 571 && d.blend === "lighter"),
    label + ": guard painted the ordinary #519 hurt effect or a non-additive draw.");
  return { source: 571, frame: 1, visibleFrames: 8, blend: "lighter",
    audioStarts: expected.map((a, i) => ({ source: i === 0 ? 73 : 14, ...a })) };
}

async function withPreview(browser, profile, scenario, test) {
  const { name, width, height, mobile } = profile;
  const context = await browser.newContext({
    viewport: { width, height }, screen: { width, height }, isMobile: mobile, hasTouch: mobile,
    deviceScaleFactor: 1, serviceWorkers: "block", acceptDownloads: false,
  });
  try {
    const problems = new Set();
    await context.route("**/*", async route => {
      if (sourceRequest(route.request().url())) return route.continue();
      problems.add("Flash/Ruffle or off-origin request");
      await route.abort("blockedbyclient");
    });
    const page = await context.newPage();
    if (scenario === "guard" && requireGuardFx) await observeGuardRenderAndSound(page);
    page.on("request", request => { if (!sourceRequest(request.url())) problems.add("Flash/Ruffle or off-origin request"); });
    page.on("response", response => {
      if (/(?:shockwave-flash|futuresplash)/i.test(response.headers()["content-type"] || "")) problems.add("Flash response MIME");
      const path = new URL(response.url()).pathname;
      if (response.status() >= 400 && path !== "/favicon.ico") problems.add("HTTP " + response.status() + " " + path);
    });
    page.on("pageerror", error => problems.add("Unhandled page error: " + error.name));
    page.on("websocket", () => problems.add("Unexpected WebSocket"));
    const t = Date.UTC(2026, 0, 1);
    await page.clock.install({ time: t });
    await page.clock.pauseAt(t + 1000);
    const url = new URL(target);
    url.searchParams.set("scenario", scenario);
    assert((await page.goto(url.toString(), { waitUntil: "load", timeout }))?.ok(), name + ": preview navigation failed.");

    const bind = (predicate, label) => pump(page, scenario, predicate, name + " " + label);
    const quiet = r => !r.j && !r.s && r.admitted === null && r.contact === null && !r.frozen
      && r.attackerFrame === F.idle && r.targetFrame === F.idle && r.targetHp === 1000;
    const begin = (await bind(rows => rows.length >= 2 && rows.slice(-2).every(quiet),
      "verified " + scenario + " preview missing or not at clean opening")).at(-1);
    const layout = await page.evaluate(() => ({
      viewport: [innerWidth, innerHeight], touch: navigator.maxTouchPoints > 0,
      native: document.querySelector("#duel")?.dataset.assetState === "ready"
        && document.querySelector("#duel")?.dataset.renderer === "native-html5"
        && window.bvnPreviewEvidence?.renderer === "canvas2d" && window.bvnPreviewEvidence?.scene === "xianshi"
        && window.bvnPreviewEvidence?.reference === "BVN 3.3",
      plugin: Boolean(document.querySelector("object,embed,applet"))
        || Boolean(window.RufflePlayer || window.swfobject) || window.frames.length > 0,
    }));
    assert.deepEqual(layout.viewport, [width, height], name + ": wrong viewport.");
    assert.equal(layout.touch, mobile, name + ": wrong input emulation.");
    assert(layout.native && !layout.plugin, name + ": not the verified native Xianshi preview.");
    const cdp = mobile ? await context.newCDPSession(page) : null;
    const input = inputAdapter(page, cdp, profile);

    const record = await test({ page, begin, bind, input, scenario, profile });
    assert.deepEqual([...problems], [], name + ": preview resource or runtime errors.");
    return { profile: name, viewport: [width, height], input: mobile ? "Chromium simulated touch" : "browser keyboard", ...record };
  } finally {
    await context.close();
  }
}

function verifyAttackContacts(rows, requireSecond) {
  const hitRows = rows.filter(r => r.contact !== null);
  assert(hitRows.length >= 1 && hitRows.length <= 2, "Expected one K1 contact and at most one real K2 contact.");
  if (requireSecond) assert.equal(hitRows.length, 2, "The verified K2 contact did not occur in this controlled setup.");
  const [one, two] = hitRows;
  function hit(row, id, start, end, hpBefore, hpAfter) {
    assert(row.animation && row.attackerFrame >= start && row.attackerFrame <= end, "Damage outside the original animation hit window.");
    const c = row.contact;
    assert.equal(c.id, id);
    assert.equal(c.hitType, 1);
    assert.equal(c.rawDamage, hpBefore - hpAfter);
    assert.equal(c.hpBefore, hpBefore);
    assert.equal(c.hpAfter, hpAfter);
    assert.equal(row.targetHp, hpAfter);
    assert.equal(row.targetFrame, F.hurtStart, "Actual normal contact did not restart Naruto's source hurt pose.");
    assert(c.hitRect?.width > 0 && c.hitRect.height > 0, "True source collision requires positive-area overlap.");
  }
  hit(one, "k1", F.j1Active, F.j1ActiveEnd, 1000, 960);
  if (two) {
    hit(two, "k2", F.j2Active, F.j2ActiveEnd, 960, 910);
    assert(two.tick > one.tick + 4, "K2 occurred before the original receive-hit gap could expire.");
    if (requireSecond) {
      assert.equal(two.contact.gapBefore, 0, "K2 contact must explicitly record a re-opened source receive-hit gate.");
      assert.equal(rows.find(r => r.tick === two.tick - 1)?.targetFrame, F.hurtHold,
        "The strict K2 must hit Naruto's real prior hurt pose, not a substituted standing actor.");
      assert(one.targetHitGap > 0 && two.targetHitGap > 0,
        "Both separate admitted contacts must start an actual source receive-hit gap.");
      const between = rows.filter(r => r.tick > one.tick && r.tick < two.tick);
      assert(between.some(r => r.targetHitGap > 0), "K1's source receive-hit gap was not observed.");
      assert(between.some(r => r.targetHitGap === 0), "K2 did not follow a clearly re-opened receive-hit gate.");
    }
  }
  for (const row of rows) {
    const expectedHp = row.tick < one.tick ? 1000 : (!two || row.tick < two.tick) ? 960 : 910;
    assert.equal(row.targetHp, expectedHp, "Raw damage without a unique recorded source contact.");
  }
  return hitRows.map(r => ({
    tick: r.tick, frame: r.attackerFrame, id: r.contact.id, hp: r.targetHp,
    targetFrameBefore: rows.find(prior => prior.tick === r.tick - 1)?.targetFrame ?? null,
    targetFrameAfter: r.targetFrame, gapBefore: r.contact.gapBefore, gapAfter: r.targetHitGap,
  }));
}

async function heldChain({ page, begin, bind, input, profile }) {
  const admission = (rows, start) => rows.find(r => r.tick > begin.tick && r.admitted === start);
  let k2;
  const readCanvas = () => page.locator("#duel").evaluate(canvas => canvas.toDataURL("image/png"));
  const idlePng = shotDir ? await readCanvas() : null;
  try {
    await input.down("j");
    const accepted = await bind(rows => admission(rows, F.j1) && admission(rows, F.j2), "held J never reached source K2 admission");
    k2 = admission(accepted, F.j2);
  } finally {
    await input.up();
  }

  let screenshot = null;
  if (shotDir) {
    const actualK2 = rows => rows.find(r => r.tick > k2.tick && r.contact?.id === "k2");
    const rows = await bind(actualK2, "second contact frame missing for capture");
    const landed = actualK2(rows);
    assert.equal(rows.at(-1).tick, landed.tick, "The actual K2 contact paint was not captured.");
    assert(landed.attackerFrame >= F.j2Active && landed.attackerFrame <= F.j2ActiveEnd
      && landed.targetHp === 910, "No K2 raw-damage render evidence for capture.");
    const bitmap = await readCanvas();
    assert(bitmap.startsWith("data:image/png;base64,") && bitmap !== idlePng, "Verified K2 frame did not change the canvas.");
    const png = await page.screenshot({ animations: "disabled", fullPage: false, timeout });
    assert.equal((await readRows(page, "chain")).at(-1).tick, landed.tick, "K2 screenshot escaped its actual render callback.");
    screenshot = { tick: landed.tick, frame: landed.attackerFrame, sha256: sha256(png), png };
  }

  const rows = await bind(r => r.length >= 6 && r.at(-6).tick > k2.tick + 25
    && r.slice(-6).every(x => x.attackerFrame === F.idle && x.targetFrame === F.idle && !x.j && x.contact === null),
  "K2 did not complete and return to neutral");
  const first = admission(rows, F.j1);
  assert(first && rows[rows.indexOf(first) - 1]?.attackerFrame === F.idle, "Missing clean first-J entry.");
  const actual = rows.filter(r => r.tick >= first.tick);
  const admitted = actual.filter(r => r.admitted !== null);
  assert.deepEqual(admitted.map(r => r.admitted), [F.j1, F.j2], "Wrong number of original J actions.");
  assert(admitted.every(r => r.j), "Each J action must read a currently held J.");
  assert([F.j1, F.j1 + Number(first.animation)].includes(first.attackerFrame), "Unexpected first visible J1 frame.");
  assert([F.j2, F.j2 + Number(k2.animation)].includes(k2.attackerFrame), "Unexpected first visible J2 frame.");

  const granted = actual.find(r => r.grant === "砍2");
  assert(granted && granted.attackerFrame === F.j1Grant && granted.animation,
    "Only the original F135 animation callback may grant K2.");
  assert(granted.j && granted.admitted === null, "F135 must grant only; same-world consumption is too early.");
  assert.equal(k2.tick, granted.tick + 1, "Held J must be read on the next world after actual F135.");
  assert(actual.filter(r => r.tick >= first.tick && r.tick <= k2.tick).every(r => r.j),
    "Input was not actually held continuously until K2 admission.");
  assert(actual.filter(r => r.tick > k2.tick + 1).every(r => !r.j), "J stayed held past the intended K2 action.");
  assert(actual.some(r => r.attackerFrame === F.j2Active) && actual.some(r => r.attackerFrame === F.j2ActiveEnd),
    "K2 did not visit both original active frames.");
  assert(actual.some(r => r.attackerFrame === F.j2End), "K2 did not complete the original visible tail.");
  for (const row of actual) {
    near(row.attackerY, begin.attackerY, profile.name + " grounded attacker");
    near(row.targetY, begin.targetY, profile.name + " grounded target");
  }
  return { exercise: "held-j1-to-j2", firstTick: first.tick, grantTick: granted.tick, consumedTick: k2.tick,
    contacts: verifyAttackContacts(actual, strictContact), screenshot };
}

async function earlyTap({ begin, bind, input }) {
  const findEntry = rows => rows.find(r => r.tick > begin.tick && r.admitted === F.j1);
  let start;
  try {
    await input.down("j");
    start = findEntry(await bind(findEntry, "first J physical input did not reach authored entry"));
  } finally {
    await input.up();
  }
  const pre = await bind(rows => rows.at(-1).attackerFrame === F.beforeGrant && !rows.at(-1).j
    && rows.at(-1).grant !== "砍2", "did not reach a genuine released pre-grant F133 window");
  const at = pre.at(-1).tick;
  const acceptedEarly = rows => rows.find(r => r.tick > at && r.j && r.attackerFrame < F.j1Grant);
  let tapped;
  try {
    await input.down("j");
    tapped = acceptedEarly(await bind(acceptedEarly, "early physical J tap was not sampled at F133/F134"));
  } finally {
    await input.up();
  }
  const all = await bind(rows => rows.length >= 6 && rows.at(-6).tick > tapped.tick + 12
    && rows.slice(-6).every(r => r.attackerFrame === F.idle && r.targetFrame === F.idle && !r.j && r.contact === null),
  "early input and first action did not finish cleanly");
  const trace = all.filter(r => r.tick >= start.tick);
  assert(tapped.attackerFrame >= F.beforeGrant && tapped.attackerFrame < F.j1Grant && tapped.admitted === null,
    "The early tap must be received before the combo grant without being admitted.");
  assert(tapped.grant !== "砍2", "The early tap was not early.");
  const granted = trace.find(r => r.grant === "砍2");
  assert(granted && granted.animation && granted.attackerFrame === F.j1Grant && granted.tick > tapped.tick && !granted.j,
    "The early re-press was not released before the actual F135 grant.");
  assert.deepEqual(trace.filter(r => r.admitted !== null).map(r => r.admitted), [F.j1],
    "A released early J tap was incorrectly buffered into the next combo.");
  assert(trace.some(r => r.attackerFrame === F.j1End) && trace.every(r => r.attackerFrame < F.j2),
    "The one-tap branch failed to finish J1 at F138 or entered J2.");
  assert.equal(trace.filter(r => r.contact !== null).length, 1, "An early tap added spurious contact.");
  return { exercise: "early-tap-not-buffered", firstTick: start.tick, earlyTapTick: tapped.tick,
    earlyTapFrame: tapped.attackerFrame, grantTick: granted.tick,
    contacts: verifyAttackContacts(trace, false), screenshot: null };
}

async function normalGuard({ begin, bind, input, page, profile }) {
  const label = profile.name + " guard";
  assert(begin.targetEnergy === 100 && begin.targetActionState === 0 && !begin.targetGuardActive,
    label + ": starting target is not fresh and unguarded.");
  const readCanvas = () => page.locator("#duel").evaluate(canvas => canvas.toDataURL("image/png"));
  const idleBitmap = guardShotDir ? await readCanvas() : null;
  if (requireGuardFx) assert.deepEqual(await getGuardMedia(page), { draws: [], audio: [] },
    label + ": idle unexpectedly drew a contact effect or started sound.");
  let stable;
  let guardedHit;
  let screenshot = null;
  try {
    await input.down("s"); // One real input on Naruto, not an app state mutation.
    const steady = r => r.s && !r.j && r.targetGuardActive && r.targetActionState === 20
      && r.targetFrame === F.guardStable && r.targetHp === 1000 && r.targetEnergy === 100;
    stable = (await bind(rows => rows.length >= 2 && rows.slice(-2).every(steady),
      "Naruto S never reached an active original F1018 guard")).at(-1);
    await input.down("j"); // The independent Ichigo J is a physical second input.
    const blocked = rows => rows.find(r => r.tick > stable.tick && r.contact?.kind === "block");
    const seen = await bind(blocked, "source-verified J1 was not blocked by held S");
    guardedHit = blocked(seen);
    const c = guardedHit.contact;
    assert(guardedHit.j && guardedHit.s && guardedHit.targetGuardActive && guardedHit.targetActionState === 20,
      label + ": the actual block was not against concurrently held source guarding.");
    assert(guardedHit.animation && guardedHit.attackerFrame >= F.j1Active && guardedHit.attackerFrame <= F.j1ActiveEnd
      && guardedHit.targetFrame === F.guardStable, label + ": block was not a true active attack against a verified guard cel.");
    assert.equal(c.id, "k1", label + ": unsupported guard contact.");
    assert.deepEqual([c.hpBefore, c.hpAfter, c.energyBefore, c.energyAfter], [1000, 998, 100, 92],
      label + ": source raw chip and stamina costs differ.");
    assert.deepEqual([guardedHit.targetHp, guardedHit.targetEnergy], [998, 92], label + ": guard receipt was not applied.");
    assert(c.hitRect?.width > 0 && c.hitRect.height > 0, label + ": block lacks positive overlap.");
    if (requireGuardFx) {
      assert(guardedHit.fx?.source === 571 && guardedHit.fx.frame === 1,
        label + ": original block effect was not started on the actual contact frame.");
      verifyGuardFirstDraw((await getGuardMedia(page)).draws, label);
    } else if (guardedHit.fx) assert(guardedHit.fx.source === 571 && guardedHit.fx.frame === 1,
      label + ": a normal guarded contact cannot reuse the hurt spark.");
    if (guardShotDir) {
      assert.equal(seen.at(-1).tick, guardedHit.tick, label + ": guard screenshot missed the actual block paint.");
      const bitmap = await readCanvas();
      assert(bitmap.startsWith("data:image/png;base64,") && bitmap !== idleBitmap, label + ": block art did not change the canvas.");
      const png = await page.screenshot({ animations: "disabled", fullPage: false, timeout });
      assert.equal((await readRows(page, "guard")).at(-1).tick, guardedHit.tick, label + ": screenshot escaped the guard-contact world.");
      screenshot = { tick: guardedHit.tick, attackerFrame: guardedHit.attackerFrame,
        targetFrame: guardedHit.targetFrame, guardEffect: guardedHit.fx?.source ?? null, sha256: sha256(png), png };
    }
  } finally {
    await input.up();
  }

  const settled = r => r.tick > guardedHit.tick + 8 && !r.s && !r.j && !r.targetGuardActive
    && r.targetFrame === F.idle && r.targetActionState === 0 && r.attackerFrame === F.idle && r.targetHp === 998;
  const all = await bind(rows => rows.length >= 6 && rows.slice(-6).every(settled),
    "released Naruto S did not recover and return to idle");
  const guardRows = all.filter(r => r.tick > begin.tick);
  const firstS = guardRows.find(r => r.s);
  assert(firstS && firstS.tick < stable.tick
    && firstS.targetFrame >= F.guardStart && firstS.targetFrame <= F.guardStable,
  label + ": source guard startup was not observable before stable guard.");
  const attackEntry = guardRows.filter(r => r.admitted !== null);
  assert.deepEqual(attackEntry.map(r => r.admitted), [F.j1], label + ": unexpected repeat or second J.");
  assert(attackEntry[0].j && attackEntry[0].s && attackEntry[0].tick > stable.tick,
    label + ": Ichigo attacked before Naruto had actually established guard.");
  assert.deepEqual(guardRows.filter(r => r.contact !== null).map(r => r.tick), [guardedHit.tick],
    label + ": multiple contacts during one guard.");
  const recovery = guardRows.find(r => r.tick > guardedHit.tick && r.targetFrame === F.guardRecover);
  assert(recovery && !recovery.s, label + ": missing original released-S F1021 recovery.");
  const postReentry = guardRows.find(r => r.tick > recovery.tick && r.targetFrame === F.idle);
  assert(postReentry && guardRows.filter(r => r.tick >= postReentry.tick).every(r => r.targetFrame === F.idle && !r.targetGuardActive),
    label + ": the defender did not stay neutral after authentic recovery.");
  for (const r of guardRows) {
    assert(r.targetFrame === F.idle || (r.targetFrame >= F.guardStart && r.targetFrame <= F.guardStable)
      || r.targetFrame === F.guardRecover, label + ": victim displayed an unsupported or unguarded hurt frame.");
    assert.equal(r.targetHp, r.tick < guardedHit.tick ? 1000 : 998, label + ": HP changed outside the sole block event.");
    near(r.attackerY, begin.attackerY, label + " grounded attacker");
    near(r.targetY, begin.targetY, label + " grounded defender");
  }
  const verifiedGuardFx = requireGuardFx ? await verifyGuardFx(page, guardRows, guardedHit, label) : null;
  return { exercise: "physical-naruto-s-guard", guardInputTick: firstS.tick, stableGuardTick: stable.tick,
    blockedTick: guardedHit.tick, blockFrame: guardedHit.attackerFrame, guardedFrame: guardedHit.targetFrame,
    recoveryTick: recovery.tick, recoveryFrame: recovery.targetFrame, targetHp: guardedHit.targetHp,
    targetEnergyAtBlock: guardedHit.targetEnergy, guardEffect: guardedHit.fx?.source ?? null, screenshot,
    ...(verifiedGuardFx ? { verifiedGuardFx } : {}) };
}

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
const passed = [];
try {
  for (const profile of profiles) {
    if (exerciseMode !== "guard") {
      passed.push(await withPreview(browser, profile, "chain", heldChain));
      passed.push(await withPreview(browser, profile, "chain", earlyTap));
    }
    if (exerciseMode !== "chain") passed.push(await withPreview(browser, profile, "guard", normalGuard));
  }
} finally {
  await browser.close();
}

const report = {
  result: "pass", exerciseMode,
  scope: "controlled first-form Ichigo J chain and/or Naruto normal ground guard as selected",
  requiredSecondContact: exerciseMode !== "guard" && strictContact,
  requiredGuardFx: requireGuardFx,
  profiles: passed.map(({ screenshot, ...record }) => {
    if (!screenshot) return record;
    const { png: _png, ...position } = screenshot;
    return { ...record, screenshot: position };
  }),
};
async function writeAcceptedShots(root, exercise, prefix) {
  const active = passed.filter(p => p.exercise === exercise);
  assert(active.length === profiles.length && active.every(r => r.screenshot), "Incomplete verified visual captures.");
  await mkdir(root, { recursive: true });
  const runDir = await mkdtemp(resolve(root, prefix));
  try {
    for (const r of active) await writeFile(resolve(runDir, r.profile + ".png"), r.screenshot.png, { flag: "wx" });
    await writeFile(resolve(runDir, "evidence.json"),
      JSON.stringify({ ...report, captureDirectory: runDir }, null, 2) + "\n", { flag: "wx" });
  } catch (error) {
    await rm(runDir, { force: true, recursive: true });
    throw error;
  }
  return runDir;
}
if (shotDir) report.captureDirectory = await writeAcceptedShots(shotDir, "held-j1-to-j2", "bvn33-stock-j-chain-");
if (guardShotDir) report.guardCaptureDirectory = await writeAcceptedShots(guardShotDir, "physical-naruto-s-guard", "bvn33-stock-guard-");
console.log(JSON.stringify(report, null, 2));
